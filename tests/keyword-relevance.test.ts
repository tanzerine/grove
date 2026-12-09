import { describe, it, expect, vi, afterEach } from 'vitest';

/**
 * The screen exists because a plan for grove's own blog came back targeting
 * "dog with the blog cast" and "blog the dog" — the highest-volume phrases
 * sharing a word with the seeds. These fixtures are that plan's clusters, so
 * the test asks the exact question production failed to.
 */
vi.mock('../lib/llm', () => ({
  llmCall: vi.fn(),
  extractJson: (text: string) => JSON.parse(text),
}));
import { llmCall } from '../lib/llm';
import { describeClusters, parseVerdicts, applyVerdicts, parseBridges, applyBridges, parseClusterTerritories, parsePlaced, screenClusters } from '../lib/keywords/relevance';
import type { KeywordCluster } from '../lib/keywords/cluster';

const kw = (keyword: string, volume: number, difficulty: number): KeywordCluster['pillar'] =>
  ({ keyword, volume, difficulty, intent: 'informational', source: 'dataforseo' });

const cluster = (pillar: string, volume: number, kd: number, members: string[] = []): KeywordCluster => ({
  pillar: kw(pillar, volume, kd),
  members: members.map((m) => kw(m, 100, kd)),
  totalVolume: volume + members.length * 100,
  difficulty: kd,
  score: volume,
});

const CLUSTERS: KeywordCluster[] = [
  cluster('blog the dog', 60500, 9, ['dog and the blog', 'dog on the blog']),
  cluster('content marketing agency', 3600, 15, ['agency content marketing', 'content marketing agencies']),
  cluster('dog with the blog cast', 33100, 6, ['cast of dog with the blog', 'what is the blog']),
  cluster('content marketing for b2b', 1900, 18),
  cluster('harriet the spy: blog wars movie', 1900, 3),
];

const BIZ = { name: 'Grove', description: 'An agentic SEO blog for small SaaS companies.', products_services: ['Autonomous AI blog writing'] };

describe('describeClusters', () => {
  it('numbers the clusters from 1 and shows at most four members', () => {
    const lines = describeClusters([cluster('a', 1, 1, ['m1', 'm2', 'm3', 'm4', 'm5']), cluster('b', 1, 1)]).split('\n');
    expect(lines[0]).toBe('C1. "a" — also: m1, m2, m3, m4');
    expect(lines[1]).toBe('C2. "b"');
  });
});

describe('parseVerdicts', () => {
  it('drops only on an explicit relevant:false, and carries the reason', () => {
    const drop = parseVerdicts({ verdicts: [
      { c: 1, relevant: false, why: 'a Disney series' },
      { c: 2, relevant: true },
      { c: 3 },                              // no verdict → keep
      { c: 4, relevant: 'no' },              // not a boolean false → keep
    ] }, 5);
    expect([...drop.entries()]).toEqual([[1, 'a Disney series']]);
  });

  it('tolerates a bare array, string numbers and alternate keys', () => {
    const drop = parseVerdicts([{ cluster: '2', relevant: false }, { id: 3, relevant: false, why: '' }], 3);
    expect(drop.get(2)).toBe('off topic');
    expect(drop.get(3)).toBe('off topic');
  });

  it('ignores out-of-range and malformed entries rather than dropping the wrong cluster', () => {
    const drop = parseVerdicts({ verdicts: [{ c: 0, relevant: false }, { c: 9, relevant: false }, null, 'x', { c: 'two', relevant: false }] }, 3);
    expect(drop.size).toBe(0);
  });

  it('keeps everything for an unparseable answer', () => {
    expect(parseVerdicts('nonsense', 3).size).toBe(0);
    expect(parseVerdicts(null, 3).size).toBe(0);
  });
});

describe('applyVerdicts', () => {
  it('splits by 1-based cluster number and preserves order', () => {
    const out = applyVerdicts(CLUSTERS, new Map([[1, 'tv'], [3, 'tv'], [5, 'film']]));
    expect(out.kept.map((c) => c.pillar.keyword)).toEqual(['content marketing agency', 'content marketing for b2b']);
    expect(out.dropped.map((d) => `${d.cluster.pillar.keyword}:${d.why}`)).toEqual(['blog the dog:tv', 'dog with the blog cast:tv', 'harriet the spy: blog wars movie:film']);
  });
});

describe('screenClusters', () => {
  afterEach(() => vi.restoreAllMocks());

  it('removes the sitcom and keeps the customer\'s problem, whatever the volume', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(llmCall).mockResolvedValueOnce({
      text: JSON.stringify({ verdicts: [
        { c: 1, relevant: false, why: 'dog with a blog, the TV series' },
        { c: 2, relevant: true },
        { c: 3, relevant: false, why: 'the TV series cast' },
        { c: 4, relevant: true },
        { c: 5, relevant: false, why: 'a film' },
      ] }),
      usage: {} as any,
    });
    const out = await screenClusters(CLUSTERS, { business: BIZ, icp: null });
    expect(out.failed).toBe(false);
    expect(out.kept.map((c) => c.pillar.keyword)).toEqual(['content marketing agency', 'content marketing for b2b']);
    expect(out.dropped).toHaveLength(3);
    // The reasons reach the log — that is how "why was this passed over" gets answered.
    expect(String(warn.mock.calls[0][0])).toMatch(/dropped 3 of 5.*blog the dog.*TV series/);
    // The model sees the business and every cluster, numbered.
    const call = vi.mocked(llmCall).mock.calls[0][0];
    expect(call.user).toContain('Grove');
    expect(call.user).toContain('C3. "dog with the blog cast"');
  });

  it('keeps every cluster and says so when the model cannot be consulted', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(llmCall).mockRejectedValueOnce(new Error('timeout'));
    const out = await screenClusters(CLUSTERS, { business: BIZ, icp: null });
    expect(out.failed).toBe(true);
    expect(out.kept).toHaveLength(5);
    expect(out.dropped).toEqual([]);
    expect(String(warn.mock.calls[0][0])).toMatch(/screen failed.*keeping every cluster.*timeout/);
  });

  it('does nothing for an empty pool', async () => {
    const out = await screenClusters([], { business: BIZ });
    expect(out).toEqual({ kept: [], dropped: [], failed: false });
    expect(llmCall).not.toHaveBeenCalled();
  });
});

/**
 * The bridge test: an adjacent cluster is a search the customer makes while
 * doing other work, and it earns a slot only with an honest moment where the
 * business becomes the next step. Without one it is traffic for nothing.
 */
describe('bridge test', () => {
  const ADJ: KeywordCluster[] = [
    { ...cluster('product hunt launch checklist', 900, 8), territory: 'adjacent' },
    { ...cluster('framer vs webflow', 2400, 20), territory: 'adjacent' },
    { ...cluster('content marketing for b2b', 1900, 18), territory: 'problem' },
    cluster('how to price a saas', 700, 12),
  ];

  it('parses bridges, treating an empty or too-short sentence as none', () => {
    const b = parseBridges({ verdicts: [
      { c: 1, relevant: true, bridge: 'after launch day the landing page needs to be found' },
      { c: 2, relevant: true, bridge: null },
      { c: 3, relevant: true },
      { c: 4, relevant: true, adjacent: true, bridge: 'ok' },
      { c: 9, bridge: 'out of range sentence here' },
    ] }, 4);
    expect(b.get(1)).toEqual({ bridge: 'after launch day the landing page needs to be found', adjacent: false });
    expect(b.get(2)).toEqual({ bridge: null, adjacent: false });
    expect(b.has(3)).toBe(false);
    expect(b.get(4)).toEqual({ bridge: null, adjacent: true });
    expect(b.has(9)).toBe(false);
  });

  it('drops adjacent clusters without a bridge, and tags the ones the model found adjacent', () => {
    const idx = new Map(ADJ.map((c, i) => [c, i + 1]));
    const out = applyBridges(ADJ, new Map([
      [1, { bridge: 'after launch day the landing page needs to be found', adjacent: false }],
      [2, { bridge: null, adjacent: false }],
      [4, { bridge: 'the pricing page is the first page that has to rank', adjacent: true }],
    ]), (c) => idx.get(c) ?? 0);
    expect(out.kept.map((c) => c.pillar.keyword)).toEqual(['product hunt launch checklist', 'content marketing for b2b', 'how to price a saas']);
    expect(out.kept[0].bridge).toMatch(/after launch day/);
    expect(out.kept[2]).toMatchObject({ territory: 'adjacent', bridge: 'the pricing page is the first page that has to rank' });
    expect(out.dropped).toEqual([{ cluster: ADJ[1], why: 'adjacent topic with no honest bridge to the business' }]);
  });

  it('screens relevance and bridges in one call, and shows the model the customer\'s other work', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.mocked(llmCall).mockResolvedValueOnce({
      text: JSON.stringify({ verdicts: [
        { c: 1, relevant: true, bridge: 'after launch day the landing page needs to be found' },
        { c: 2, relevant: true, bridge: null },
        { c: 3, relevant: true },
        { c: 4, relevant: false, why: 'not this customer' },
      ] }),
      usage: {} as any,
    });
    const icpWithWeek = {
      segments: [{ name: 'solo founder', situation: 'ships alone' }], jobs: [], pains: [], triggers: [], vocabulary: [], objections: [],
      adjacent: [{ job: 'launching on product hunt', phrases: ['product hunt launch checklist'], bridge: 'the page needs to be found' }],
    };
    const out = await screenClusters(ADJ, { business: BIZ, icp: icpWithWeek });
    expect(out.kept.map((c) => c.pillar.keyword)).toEqual(['product hunt launch checklist', 'content marketing for b2b']);
    expect(out.dropped.map((d) => d.why)).toEqual(['not this customer', 'adjacent topic with no honest bridge to the business']);
    const call = vi.mocked(llmCall).mock.calls.at(-1)![0];
    expect(call.user).toContain('C1. "product hunt launch checklist" [adjacent]');
    expect(call.user).toContain('launching on product hunt — leads to the business when: the page needs to be found');
    expect(call.system).toMatch(/bridge/);
  });

  it('drops adjacent clusters when the screen is unavailable — no bridge was checked', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(llmCall).mockRejectedValueOnce(new Error('timeout'));
    const out = await screenClusters(ADJ, { business: BIZ, icp: null });
    expect(out.failed).toBe(true);
    expect(out.kept.map((c) => c.pillar.keyword)).toEqual(['content marketing for b2b', 'how to price a saas']);
  });
});

/**
 * Placing what seeds cannot: grove's own Search Console was all natural-
 * language queries ("how to get cited by chatgpt", 542 impressions at
 * position 62) that contain no seed phrase, so the territory check never saw
 * the one piece of evidence that its category was closed.
 */
describe('territory placement', () => {
  it('reads cluster territories and ignores values that are not territories', () => {
    const m = parseClusterTerritories({ verdicts: [
      { c: 1, territory: 'money' }, { c: 2, territory: 'nonsense' }, { c: 9, territory: 'problem' }, { c: 3 },
    ] }, 3);
    expect([...m.entries()]).toEqual([[1, 'money']]);
  });

  it('records "other" as an explicit null, distinct from not placed', () => {
    const m = parsePlaced({ queries: [{ q: 1, territory: 'problem' }, { q: 2, territory: 'other' }, { q: 7, territory: 'money' }] }, ['a', 'b', 'c']);
    expect(m.get('a')).toBe('problem');
    expect(m.get('b')).toBeNull();
    expect(m.has('c')).toBe(false);
  });

  it('shows the model the domain\'s top queries, places them, and tags untagged clusters before the bridge test', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.mocked(llmCall).mockResolvedValueOnce({
      text: JSON.stringify({
        verdicts: [
          { c: 1, relevant: true, territory: 'money' },
          { c: 2, relevant: true, territory: 'adjacent', bridge: null },
        ],
        queries: [{ q: 1, territory: 'problem' }, { q: 2, territory: 'other' }],
      }),
      usage: {} as any,
    });
    const out = await screenClusters(
      [cluster('jasper alternative', 900, 10), cluster('framer vs webflow', 600, 9)],
      {
        business: BIZ, icp: null,
        observed: [
          { query: 'grove ai', impressions: 105, position: 21.9 },
          { query: 'how to get cited by chatgpt', impressions: 542, position: 62.1 },
        ],
      },
    );
    expect(out.kept).toHaveLength(1);
    expect(out.kept[0]).toMatchObject({ territory: 'money' });
    expect(out.dropped[0].why).toMatch(/no honest bridge/);       // adjacent by the model's word, so bridged or gone
    // Sorted by impressions, so Q1 is the 542-impression query.
    expect(out.placed?.get('how to get cited by chatgpt')).toBe('problem');
    expect(out.placed?.get('grove ai')).toBeNull();
    const call = vi.mocked(llmCall).mock.calls.at(-1)![0];
    expect(call.user).toContain('Q1. "how to get cited by chatgpt" — 542 impressions, position 62');
  });

  it('lets the model correct a seed\'s guess — the category head found by a problem seed', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.mocked(llmCall).mockResolvedValueOnce({
      text: JSON.stringify({ verdicts: [{ c: 1, relevant: true, territory: 'category' }, { c: 2, relevant: true }] }),
      usage: {} as any,
    });
    const out = await screenClusters(
      [{ ...cluster('ai marketing tool', 12460, 2), territory: 'problem' }, { ...cluster('ai seo content', 300, 8), territory: 'problem' }],
      { business: BIZ, icp: null },
    );
    expect(out.kept.map((c) => c.territory)).toEqual(['category', 'problem']);
  });
});
