import { describe, it, expect } from 'vitest';
import {
  allocateSeeds, territoryOf, tagClusters, classifyResult, summariseSerps, judgeTerritory, allocateSlots,
  routeSlots, pickClustersForPrompt, formatTerritoriesForPrompt, checkTerritories,
  type TerritorySeed, type TerritoryVerdict, type Territory,
} from '../lib/strategy/territory';
import type { KeywordCluster } from '../lib/keywords/cluster';
import type { SlotSnapshot } from '../lib/keywords/serp-evidence';

/**
 * The fixtures are the two domains the territory work came from: grove's own
 * blog, whose category posts sat at positions 35-60 under the companies that
 * sell SEO, and oveners.com, whose winners were adjacent tutorials in results
 * pages held by Adobe's docs and YouTube — the case #294's authority veto got
 * backwards. The check has to call the first closed and NOT the second.
 */

const kw = (keyword: string, volume = 100, difficulty: number | null = 10): KeywordCluster['pillar'] =>
  ({ keyword, volume, difficulty, intent: 'informational', source: 'dataforseo' });

const cluster = (pillar: string, territory?: Territory, opts: { kd?: number; members?: string[]; bridge?: string } = {}): KeywordCluster => ({
  pillar: kw(pillar, 500, opts.kd ?? 10),
  members: (opts.members ?? []).map((m) => kw(m)),
  totalVolume: 500,
  difficulty: opts.kd ?? 10,
  score: 500,
  ...(territory ? { territory } : {}),
  ...(opts.bridge ? { bridge: opts.bridge } : {}),
});

const snap = (rows: [host: string, url: string, title?: string][]): SlotSnapshot => ({
  at: '2026-11-30T00:00:00.000Z',
  slots: rows.map(([host, url, title], i) => ({ rank: i + 1, host, domainRank: null, pageRank: null, url, title })),
});

// Grove's category: the same SEO vendors' blogs, query after query.
const GROVE_CATEGORY = [
  snap([
    ['semrush.com', 'https://www.semrush.com/blog/get-cited-by-chatgpt/'],
    ['ahrefs.com', 'https://ahrefs.com/blog/chatgpt-citations/'],
    ['hubspot.com', 'https://blog.hubspot.com/marketing/get-cited-chatgpt'],
    ['searchengineland.com', 'https://searchengineland.com/how-to-get-cited-by-chatgpt-guide-123'],
    ['backlinko.com', 'https://backlinko.com/chatgpt-citations'],
    ['moz.com', 'https://moz.com/blog/llm-citations'],
    ['neilpatel.com', 'https://neilpatel.com/blog/chatgpt-seo/'],
    ['semrush.com', 'https://www.semrush.com/kb/ai-toolkit'],
    ['ahrefs.com', 'https://ahrefs.com/brand-radar'],
    ['surferseo.com', 'https://surferseo.com/blog/ai-citations/'],
  ]),
  snap([
    ['semrush.com', 'https://www.semrush.com/blog/keyword-clustering/'],
    ['ahrefs.com', 'https://ahrefs.com/blog/keyword-clustering/'],
    ['surferseo.com', 'https://surferseo.com/blog/keyword-clustering-tools/'],
    ['backlinko.com', 'https://backlinko.com/keyword-clustering'],
    ['moz.com', 'https://moz.com/blog/keyword-clustering-guide'],
    ['hubspot.com', 'https://blog.hubspot.com/marketing/keyword-clusters'],
    ['neilpatel.com', 'https://neilpatel.com/blog/keyword-clustering/'],
    ['searchengineland.com', 'https://searchengineland.com/keyword-clustering-seo-guide-456'],
    ['keyword.com', 'https://keyword.com/keyword-clustering-tool/'],
    ['seranking.com', 'https://seranking.com/keyword-grouper.html'],
  ]),
  snap([
    ['jasper.ai', 'https://www.jasper.ai/'],
    ['semrush.com', 'https://www.semrush.com/blog/ai-writing-tools/'],
    ['ahrefs.com', 'https://ahrefs.com/writing-tools/blog-post-generator'],
    ['hubspot.com', 'https://www.hubspot.com/products/content/ai-blog-writer'],
    ['surferseo.com', 'https://surferseo.com/ai-blog-writer/'],
    ['backlinko.com', 'https://backlinko.com/ai-writing-tools'],
    ['moz.com', 'https://moz.com/blog/ai-blog-writers'],
    ['neilpatel.com', 'https://neilpatel.com/blog/ai-blog-writer/'],
    ['copy.ai', 'https://www.copy.ai/tools/blog-post-generator'],
    ['writesonic.com', 'https://writesonic.com/ai-article-writer'],
  ]),
];

// Oveners' adjacent tutorials: Adobe's docs, YouTube, and a spread of small sites.
const OVENERS_ADJACENT = [
  snap([
    ['helpx.adobe.com', 'https://helpx.adobe.com/photoshop/using/remove-background.html'],
    ['youtube.com', 'https://www.youtube.com/watch?v=abc'],
    ['adobe.com', 'https://www.adobe.com/products/photoshop/remove-background.html'],
    ['reddit.com', 'https://www.reddit.com/r/photoshop/comments/x/white_edges/'],
    ['photoshopcafe.com', 'https://photoshopcafe.com/how-to-remove-white-edges-cutout-photoshop/'],
    ['youtube.com', 'https://www.youtube.com/watch?v=def'],
    ['phlearn.com', 'https://phlearn.com/tutorial/remove-fringe-edges/'],
    ['blog.naver.com', 'https://blog.naver.com/someone/223'],
    ['oveners.com', 'https://blog.oveners.com/photoshop-white-edge'],
    ['clippingpathstudio.com', 'https://clippingpathstudio.com/blog/remove-white-halo/'],
  ]),
  snap([
    ['figma.com', 'https://www.figma.com/community/plugins'],
    ['reddit.com', 'https://www.reddit.com/r/FigmaDesign/comments/y/best_plugins_for_images/'],
    ['uxdesign.cc', 'https://uxdesign.cc/the-best-figma-plugins-for-images-in-2026-abc'],
    ['youtube.com', 'https://www.youtube.com/watch?v=ghi'],
    ['medium.com', 'https://medium.com/@someone/figma-image-plugins-xyz'],
    ['designmodo.com', 'https://designmodo.com/figma-plugins-images/'],
    ['help.figma.com', 'https://help.figma.com/hc/en-us/articles/plugins'],
    ['figma.com', 'https://www.figma.com/community/plugin/123/unsplash'],
    ['toolfolio.io', 'https://toolfolio.io/best-figma-plugins-for-images'],
    ['uxpilot.ai', 'https://uxpilot.ai/blogs/figma-image-plugins'],
  ]),
];

describe('allocateSeeds', () => {
  it('guarantees each group its reserve before filling by order — the adjacent guesses survive the cap', () => {
    const out = allocateSeeds([
      { territory: null, seeds: ['g1', 'g2', 'g3', 'g4'], reserve: 2 },
      { territory: 'problem', seeds: ['p1', 'p2', 'p3'], reserve: 1 },
      { territory: 'adjacent', seeds: ['a1', 'a2'], reserve: 2 },
    ], 6);
    expect(out.map((s) => s.seed)).toEqual(['g1', 'g2', 'p1', 'a1', 'a2', 'g3']);
    expect(out.find((s) => s.seed === 'a1')?.territory).toBe('adjacent');
  });

  it('keeps the first group\'s tag for a seed in two groups, and normalises', () => {
    const out = allocateSeeds([
      { territory: 'money', seeds: ['Jasper  Alternative'], reserve: 1 },
      { territory: 'problem', seeds: ['jasper alternative', 'write faster'], reserve: 2 },
    ], Infinity);
    expect(out).toEqual([
      { seed: 'jasper alternative', territory: 'money' },
      { seed: 'write faster', territory: 'problem' },
    ]);
  });
});

describe('territoryOf / tagClusters', () => {
  const seeds: TerritorySeed[] = [
    { seed: 'figma', territory: 'category' },
    { seed: 'figma plugins for images', territory: 'adjacent' },
    { seed: '누끼', territory: 'adjacent' },
    { seed: 'from gsc', territory: null },
  ];
  it('takes the longest tagged seed the keyword contains', () => {
    expect(territoryOf('best figma plugins for images 2026', seeds)).toBe('adjacent');
    expect(territoryOf('figma pricing', seeds)).toBe('category');
  });
  it('matches Korean by containment, where there are no word boundaries', () => {
    expect(territoryOf('포토샵 누끼 따기', seeds)).toBe('adjacent');
  });
  it('is null for untagged seeds and for nothing at all', () => {
    expect(territoryOf('something from gsc', seeds)).toBeNull();
    expect(territoryOf('unrelated', seeds)).toBeNull();
  });
  it('tags by pillar, then by the first tagged member, and leaves an existing tag alone', () => {
    const out = tagClusters([
      cluster('figma pricing'),
      cluster('unrelated', undefined, { members: ['figma plugins for images free'] }),
      cluster('figma plugins for images', 'money'),
      cluster('nothing'),
    ], seeds);
    expect(out.map((c) => c.territory)).toEqual(['category', 'adjacent', 'money', undefined]);
  });
});

describe('classifyResult', () => {
  const c = (host: string, url: string, title?: string) => classifyResult({ host, url, title });
  it('reads platforms by host', () => {
    expect(c('reddit.com', 'https://www.reddit.com/r/x/comments/1/y/')).toBe('forum');
    expect(c('community.shopify.com', 'https://community.shopify.com/t/1')).toBe('forum');
    expect(c('medium.com', 'https://medium.com/@a/b')).toBe('ugc');
    expect(c('youtube.com', 'https://www.youtube.com/watch?v=1')).toBe('video');
    expect(c('play.google.com', 'https://play.google.com/store/apps/details?id=x')).toBe('marketplace');
    expect(c('figma.com', 'https://www.figma.com/community/plugin/1/x')).toBe('marketplace');
    expect(c('g2.com', 'https://www.g2.com/categories/seo')).toBe('directory');
    expect(c('helpx.adobe.com', 'https://helpx.adobe.com/photoshop/using/x.html')).toBe('reference');
    expect(c('en.wikipedia.org', 'https://en.wikipedia.org/wiki/SEO')).toBe('reference');
  });
  it('tells a product page from an article by path, then title', () => {
    expect(c('jasper.ai', 'https://www.jasper.ai/')).toBe('tool');
    expect(c('surferseo.com', 'https://surferseo.com/ai-blog-writer/')).toBe('tool');
    expect(c('semrush.com', 'https://www.semrush.com/blog/x/')).toBe('article');
    expect(c('photoshopcafe.com', 'https://photoshopcafe.com/how-to-remove-white-edges-cutout/')).toBe('article');
    expect(c('backlinko.com', 'https://backlinko.com/keyword-clustering', 'Keyword Clustering: The Definitive Guide')).toBe('article');
  });
});

describe('summariseSerps', () => {
  it('finds the sites that recur across a territory, and only content pages count', () => {
    const s = summariseSerps(GROVE_CATEGORY.map((snap, i) => ({ keyword: `k${i}`, snap })), 'trygroveai.com')!;
    expect(s.incumbents).toEqual(expect.arrayContaining(['semrush.com', 'ahrefs.com', 'hubspot.com', 'backlinko.com', 'moz.com']));
    expect(s.incumbentShare).toBeGreaterThan(0.6);
    expect(s.ownBest).toBeNull();
  });
  it('does not count docs, video and forums as incumbents, and sees the domain\'s own seat', () => {
    const s = summariseSerps(OVENERS_ADJACENT.map((snap, i) => ({ keyword: `k${i}`, snap })), 'www.oveners.com')!;
    expect(s.incumbents).not.toContain('youtube.com');
    expect(s.incumbents).not.toContain('reddit.com');
    expect(s.incumbents).not.toContain('helpx.adobe.com');
    expect(s.ownBest).toBe(9);
    expect(s.share.forum + s.share.ugc).toBeGreaterThanOrEqual(0.2);
    expect(s.openings.some((o) => o.kind === 'forum')).toBe(true);
  });
  it('is null with nothing to read', () => {
    expect(summariseSerps([], 'x.com')).toBeNull();
  });
});

describe('judgeTerritory', () => {
  const serpOf = (snaps: SlotSnapshot[], own: string) => summariseSerps(snaps.map((snap, i) => ({ keyword: `k${i}`, snap })), own);

  it('calls grove\'s category closed: the same vendors hold it everywhere', () => {
    const v = judgeTerritory({ territory: 'category', clusters: 6, observed: [], serp: serpOf(GROVE_CATEGORY, 'trygroveai.com'), kds: [17, 15, 27] });
    expect(v.status).toBe('closed');
    expect(v.evidence).toBe('tool');
    expect(v.reasons[0]).toMatch(/same \d+ sites hold/);
  });

  it('does NOT call oveners\' Adobe-and-YouTube tutorials closed — the #294 trap', () => {
    const v = judgeTerritory({ territory: 'adjacent', clusters: 5, observed: [], serp: serpOf(OVENERS_ADJACENT, 'oveners.com'), kds: [0, 4] });
    expect(v.status).toBe('open');
  });

  it('lets the domain\'s own Search Console overrule the results page', () => {
    const observed = [
      { query: 'how to get cited by chatgpt', impressions: 591, position: 63.8 },
      { query: 'get cited by chatgpt', impressions: 64, position: 69.3 },
      { query: 'how to get cited in chatgpt', impressions: 39, position: 59.9 },
    ];
    const closed = judgeTerritory({ territory: 'category', clusters: 3, observed, serp: null, kds: [] });
    expect(closed).toMatchObject({ status: 'closed', evidence: 'seen' });
    expect(closed.observed?.position).toBeGreaterThan(60);
    const open = judgeTerritory({
      territory: 'adjacent', clusters: 3, serp: serpOf(GROVE_CATEGORY, 'x.com'), kds: [],
      observed: [{ query: 'a', impressions: 900, position: 8 }, { query: 'b', impressions: 60, position: 12 }, { query: 'c', impressions: 40, position: 6 }],
    });
    expect(open).toMatchObject({ status: 'open', evidence: 'seen' });
  });

  it('calls a results page of product homepages the wrong page type', () => {
    const tools = [0, 1].map(() => snap(Array.from({ length: 10 }, (_, i) => [`tool${i}.com`, `https://tool${i}.com/`] as [string, string])));
    const v = judgeTerritory({ territory: 'category', clusters: 2, observed: [], serp: serpOf(tools, 'x.com'), kds: [] });
    expect(v.status).toBe('closed');
    expect(v.reasons[0]).toMatch(/wrong page type/);
  });

  it('is unknown with one results page and thin Search Console', () => {
    const v = judgeTerritory({ territory: 'money', clusters: 2, observed: [{ query: 'a', impressions: 5, position: 3 }], serp: serpOf([GROVE_CATEGORY[0]], 'x.com'), kds: [] });
    expect(v).toMatchObject({ status: 'unknown', evidence: 'none' });
  });
});

const verdict = (territory: Territory, status: TerritoryVerdict['status'], clusters: number): TerritoryVerdict =>
  ({ territory, status, evidence: status === 'unknown' ? 'none' : 'tool', reasons: [`${status} because`], clusters });

describe('allocateSlots', () => {
  it('gives a closed territory one probe and the rest by weight', () => {
    const b = allocateSlots([
      verdict('category', 'closed', 8), verdict('problem', 'contested', 6),
      verdict('money', 'open', 3), verdict('adjacent', 'open', 10),
    ], 12);
    expect(b.slots.category).toBe(1);
    expect(b.slots.money).toBe(3);                                  // capped by its clusters
    expect(b.slots.adjacent).toBeGreaterThan(b.slots.problem);
    expect(Object.values(b.slots).reduce((a, n) => a + n, 0)).toBe(12);
    expect(b.short).toBe(false);
  });

  it('hands the remainder back to closed territories when the winnable ones run dry, and says so', () => {
    const b = allocateSlots([
      verdict('category', 'closed', 10), verdict('problem', 'open', 2),
      verdict('money', 'closed', 0), verdict('adjacent', 'open', 1),
    ], 8);
    expect(b.slots.problem).toBe(2);
    expect(b.slots.adjacent).toBe(1);
    expect(b.slots.category).toBe(5);
    expect(b.slots.money).toBe(0);
    expect(b.short).toBe(true);
  });

  it('gives no probe in a month too small to spare one', () => {
    const b = allocateSlots([verdict('category', 'closed', 5), verdict('adjacent', 'open', 5)], 2);
    expect(b.slots).toMatchObject({ category: 0, adjacent: 2 });
  });
});

describe('routeSlots', () => {
  const clusters = [
    cluster('how to get cited by chatgpt', 'category'),
    cluster('keyword clustering tools', 'category'),
    cluster('ai blog writer', 'category'),
    cluster('product hunt launch checklist', 'adjacent', { bridge: 'after launch day the page needs to be found' }),
    cluster('jasper alternative', 'money'),
  ];
  const verdicts = [verdict('category', 'closed', 3), verdict('adjacent', 'open', 1), verdict('money', 'contested', 1), verdict('problem', 'unknown', 0)];
  const budget = { slots: { category: 1, problem: 0, money: 1, adjacent: 1 }, short: false };
  const slot = (k: string) => ({ id: k, topic: `About ${k}`, target_keyword: k, notes: 'planner notes' });

  it('stamps territory and bridge, and moves slots past a closed territory\'s budget', () => {
    const out = routeSlots(
      [slot('how to get cited by chatgpt'), slot('keyword clustering tools'), slot('ai blog writer')],
      clusters, verdicts, budget,
    );
    expect(out.slots[0]).toMatchObject({ target_keyword: 'how to get cited by chatgpt', territory: 'category', notes: 'planner notes' });
    expect(out.slots[1]).toMatchObject({
      target_keyword: 'product hunt launch checklist', territory: 'adjacent',
      bridge: 'after launch day the page needs to be found', notes: undefined, id: 'keyword clustering tools',
    });
    expect(out.slots[2]).toMatchObject({ target_keyword: 'jasper alternative', territory: 'money' });
    expect(out.changes).toHaveLength(2);
  });

  it('keeps the slot when no winnable cluster is left, rather than emptying the month', () => {
    const out = routeSlots(
      [slot('how to get cited by chatgpt'), slot('keyword clustering tools'), slot('product hunt launch checklist'), slot('jasper alternative')],
      clusters, verdicts, budget,
    );
    expect(out.slots.map((s) => s.target_keyword)).toContain('keyword clustering tools');
    expect(out.changes[0]).toMatch(/kept "keyword clustering tools"/);
  });

  it('stamps a slot that targets a member, or a rephrasing, by its cluster or its seed', () => {
    const withMember = [...clusters, cluster('ai seo tools', 'category', { members: ['best ai seo tools'] })];
    const none = { slots: { category: 0, problem: 0, money: 0, adjacent: 0 }, short: false };
    const out = routeSlots(
      [slot('best ai seo tools'), slot('product hunt launch day tips')],
      withMember, [], none,
      [{ seed: 'product hunt', territory: 'adjacent' }],
    );
    expect(out.slots.map((s) => s.territory)).toEqual(['category', 'adjacent']);
  });

  it('tags an unmatched slot by its nearest cluster before its seed, so it is not routed onto its own topic', () => {
    const none = { slots: { category: 0, problem: 0, money: 0, adjacent: 0 }, short: false };
    const out = routeSlots(
      [slot('ai marketing agencies')],
      [cluster('ai marketing tool', 'category'), cluster('framer vs webflow', 'adjacent')],
      [], none,
      [{ seed: 'ai marketing', territory: 'problem' }],
    );
    expect(out.slots[0].territory).toBe('category');
  });

  it('only stamps when there is no budget to enforce', () => {
    const none = { slots: { category: 0, problem: 0, money: 0, adjacent: 0 }, short: false };
    const out = routeSlots([slot('how to get cited by chatgpt'), slot('keyword clustering tools')], clusters, [], none);
    expect(out.slots.map((s) => s.territory)).toEqual(['category', 'category']);
    expect(out.changes).toEqual([]);
  });
});

describe('pickClustersForPrompt', () => {
  const kept = [
    cluster('c1', 'category'), cluster('c2', 'category'), cluster('c3', 'category'), cluster('c4', 'category'),
    cluster('a1', 'adjacent'), cluster('a2', 'adjacent'), cluster('m1', 'money'),
  ];
  it('shows each territory up to twice its budget, holds closed ones there, and keeps score order', () => {
    const out = pickClustersForPrompt(kept, { slots: { category: 1, problem: 0, money: 1, adjacent: 2 }, short: false }, 12, ['category']);
    expect(out.map((c) => c.pillar.keyword)).toEqual(['c1', 'c2', 'a1', 'a2', 'm1']);
  });
  it('is the old top-N without a budget', () => {
    expect(pickClustersForPrompt(kept, null, 3).map((c) => c.pillar.keyword)).toEqual(['c1', 'c2', 'c3']);
  });
});

describe('formatTerritoriesForPrompt', () => {
  it('says nothing when nothing was judged — routing is then off', () => {
    expect(formatTerritoriesForPrompt(null)).toBe('');
    expect(formatTerritoriesForPrompt({ at: 'x', verdicts: [verdict('category', 'unknown', 2)], budget: null })).toBe('');
  });
  it('states each verdict, its evidence and its budget', () => {
    const text = formatTerritoriesForPrompt({
      at: 'x',
      verdicts: [verdict('category', 'closed', 3), verdict('adjacent', 'open', 4)],
      budget: { slots: { category: 1, problem: 0, money: 0, adjacent: 4 }, short: false },
    });
    expect(text).toMatch(/category .*CLOSED.*budget 1 slot \(a probe\)/);
    expect(text).toMatch(/adjacent .*OPEN.*budget 4 slots/);
    expect(text).toMatch(/bridge to the product/);
  });
});

describe('checkTerritories', () => {
  it('reads results pages per territory, judges, and splits the month', async () => {
    const asked: string[] = [];
    const report = await checkTerritories({
      clusters: [
        cluster('how to get cited by chatgpt', 'category', { kd: 17 }),
        cluster('keyword clustering tools', 'category', { kd: 15 }),
        cluster('ai blog writer', 'category', { kd: 27 }),
        cluster('remove white edges photoshop', 'adjacent', { kd: 0 }),
        cluster('best figma plugins for images', 'adjacent', { kd: 4 }),
      ],
      observed: [],
      seeds: [],
      ownHost: 'trygroveai.com',
      totalSlots: 6,
      fetchSerp: async (k) => {
        asked.push(k);
        const i = ['how to get cited by chatgpt', 'keyword clustering tools', 'ai blog writer'].indexOf(k);
        if (i >= 0) return GROVE_CATEGORY[i];
        return k.includes('photoshop') ? OVENERS_ADJACENT[0] : k.includes('figma') ? OVENERS_ADJACENT[1] : null;
      },
    });
    expect(asked).toHaveLength(5);
    const by = Object.fromEntries(report.verdicts.map((v) => [v.territory, v.status]));
    expect(by).toMatchObject({ category: 'closed', adjacent: 'open', problem: 'unknown', money: 'unknown' });
    expect(report.budget?.slots.adjacent).toBe(2);   // capped by its two clusters
    // Two winnable clusters cannot fill six slots: the rest goes back to the
    // closed category (all three of its clusters), and the budget says so.
    expect(report.budget?.slots.category).toBe(3);
    expect(report.budget?.short).toBe(true);
  });

  it('attributes observed queries by the screen\'s placement before seed matching', async () => {
    const observed = [
      { query: 'how to get cited by chatgpt', impressions: 542, position: 62.1, territory: 'problem' as const },
      { query: 'get cited by chatgpt', impressions: 56, position: 67.8, territory: 'problem' as const },
      { query: 'how to get cited in chatgpt', impressions: 36, position: 58.9, territory: 'problem' as const },
      { query: 'grove ai', impressions: 105, position: 21.9, territory: null },
    ];
    const report = await checkTerritories({
      clusters: [cluster('ai seo content', 'problem'), cluster('framer vs webflow', 'adjacent')],
      observed, seeds: [{ seed: 'grove', territory: 'problem' }], ownHost: 'trygroveai.com', totalSlots: 4,
      fetchSerp: async () => null,
    });
    const problem = report.verdicts.find((v) => v.territory === 'problem')!;
    expect(problem).toMatchObject({ status: 'closed', evidence: 'seen' });
    expect(problem.observed?.queries).toBe(3);                    // the null-placed brand query is not seed-matched back in
  });

  it('treats a failing or slow fetch as no evidence, not as an error', async () => {
    const report = await checkTerritories({
      clusters: [cluster('a', 'category'), cluster('b', 'category')],
      observed: [], seeds: [], ownHost: null, totalSlots: 4,
      fetchSerp: (k) => (k === 'a' ? Promise.reject(new Error('boom')) : new Promise(() => {})),
      timeoutMs: 20,
    });
    expect(report.verdicts.every((v) => v.status === 'unknown')).toBe(true);
    expect(report.budget).toBeNull();
  });
});
