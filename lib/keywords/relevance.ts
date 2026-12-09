/**
 * Step 4½: is this phrase about the customer's problem at all?
 *
 * ── The plan that made this necessary ──────────────────────────────────────
 * trygroveai.com, 2026-09-13 11:46Z, the first build with the customer
 * profile working and DataForSEO live. Seeds were right ("publish blog
 * posts", "content marketing", "embed blog no cms"). Five of nine slots came
 * back targeting "dog with the blog cast" (33,100/mo, KD 6 — a Disney
 * series), "blog the dog" (60,500/mo), "harriet the spy: blog wars movie",
 * "the food lab blog" and "unscramble words 1-11 to complete the blog". The
 * strategist, told not to invent keywords while clusters were listed, wrote
 * article topics around every one of them.
 *
 * Nothing in the pipeline had asked the only question that mattered. Labs
 * expansion returns any high-volume phrase that shares a word with the seed;
 * `selectKeywords` ranks on volume × win probability; `buildClusters` groups
 * by token overlap. All three are arithmetic, and arithmetic cannot tell a
 * founder's problem from a sitcom — "blog" is a token in both.
 *
 * ── What this does ─────────────────────────────────────────────────────────
 * One workhorse-model call per plan, over the CLUSTERS (a few dozen, not the
 * several hundred raw candidates): for each pillar phrase, would a person in
 * this customer profile search it while dealing with the problem the
 * business solves? Verdicts are per cluster, so a partial answer degrades to
 * "keep the ones it didn't rule on" rather than to dropping the plan's
 * demand on the floor. The dropped phrases go to the ledger as `rejected`
 * with reason `off_topic`, which is what lets the owner see WHY "blog the
 * dog" was passed over — and keeps it from being proposed again next month.
 *
 * Fail-soft, and loud: a failed call keeps every cluster (the pre-existing
 * behaviour) and warns, because the planner's own rule against off-topic
 * clusters is the second layer, not this one.
 */
import { llmCall, extractJson } from '../llm';
import type { KeywordCluster } from './cluster';
import type { CustomerProfile } from '../strategy/icp';
import { TERRITORIES, type Territory } from '../strategy/territory';

export type RelevanceContext = {
  business: { name: string; description?: string; products_services?: string[] };
  icp?: CustomerProfile | null;
  /** The domain's own top Search Console queries (brand removed), for the
   *  model to place in a territory. Seed matching cannot: "how to get cited
   *  by chatgpt" contains no seed phrase, so grove's whole record of ranking
   *  at position 60 in its own category was invisible to the check. */
  observed?: { query: string; impressions: number; position: number }[];
};

export type Screened = {
  kept: KeywordCluster[];
  dropped: { cluster: KeywordCluster; why: string }[];
  /** True when the model could not be consulted and everything was kept. */
  failed: boolean;
  /** Where the model placed each observed query; null = none of the four
   *  (brand, unrelated). Absent queries were not placed. */
  placed?: Map<string, Territory | null>;
};

/** One line per cluster for the prompt: the pillar, its territory when the
 *  build tagged one, then up to four members. */
export function describeClusters(clusters: KeywordCluster[]): string {
  return clusters
    .map((c, i) => {
      const also = c.members.slice(0, 4).map((m) => m.keyword).join(', ');
      return `C${i + 1}. "${c.pillar.keyword}"${c.territory ? ` [${c.territory}]` : ''}${also ? ` — also: ${also}` : ''}`;
    })
    .join('\n');
}

/**
 * Step 4 of the territory work: the bridge test.
 *
 * An adjacent cluster is a search the customer makes while doing something
 * OTHER than shopping for this product — "product hunt launch checklist" for
 * an autoblog, "midjourney vs comfyui" for a 3D icon tool. That is the whole
 * point of it, and also its risk: an article that brings readers who never
 * need the business is traffic for nothing. So an adjacent cluster survives
 * only with a bridge — one sentence naming the moment, in that reader's
 * task, where this business is the natural next step — and the bridge
 * travels with the slot into the article brief, so the product enters at
 * that moment rather than in the title.
 *
 * Pure. Returns, per 1-based cluster number, the bridge the model wrote (null
 * when it explicitly wrote none) and whether it judged the cluster adjacent.
 * Clusters it said nothing about are absent from the map.
 */
export function parseBridges(raw: unknown, n: number): Map<number, { bridge: string | null; adjacent: boolean }> {
  const out = new Map<number, { bridge: string | null; adjacent: boolean }>();
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as any).verdicts)
      ? (raw as any).verdicts
      : [];
  for (const v of list) {
    if (!v || typeof v !== 'object') continue;
    const c = Number((v as any).c ?? (v as any).cluster ?? (v as any).id);
    if (!Number.isInteger(c) || c < 1 || c > n) continue;
    const has = Object.prototype.hasOwnProperty.call(v, 'bridge');
    const b = (v as any).bridge;
    const bridge = typeof b === 'string' && b.trim().length >= 12 ? b.trim() : null;
    const adjacent = (v as any).adjacent === true;
    if (has || adjacent) out.set(c, { bridge, adjacent });
  }
  return out;
}

const isTerritory = (t: unknown): t is Territory => typeof t === 'string' && (TERRITORIES as readonly string[]).includes(t);

/**
 * The territory the model gave a cluster: one research could not tag (no
 * seed phrase inside it), or one whose seed-derived tag was wrong. Pure.
 * 1-based cluster numbers.
 */
export function parseClusterTerritories(raw: unknown, n: number): Map<number, Territory> {
  const out = new Map<number, Territory>();
  const list = Array.isArray(raw) ? raw : Array.isArray((raw as any)?.verdicts) ? (raw as any).verdicts : [];
  for (const v of list) {
    const c = Number(v?.c ?? v?.cluster ?? v?.id);
    if (!Number.isInteger(c) || c < 1 || c > n) continue;
    if (isTerritory(v?.territory)) out.set(c, v.territory);
  }
  return out;
}

/**
 * Where the model placed each observed query. Pure. "other" (or any value
 * that isn't a territory but is present) is recorded as null — an explicit
 * "none of these", which is different from not placed.
 */
export function parsePlaced(raw: unknown, queries: string[]): Map<string, Territory | null> {
  const out = new Map<string, Territory | null>();
  const list = Array.isArray((raw as any)?.queries) ? (raw as any).queries : [];
  for (const v of list) {
    const q = Number(v?.q ?? v?.query ?? v?.id);
    if (!Number.isInteger(q) || q < 1 || q > queries.length) continue;
    if (!v || !Object.prototype.hasOwnProperty.call(v, 'territory')) continue;
    out.set(queries[q - 1], isTerritory(v.territory) ? v.territory : null);
  }
  return out;
}

/**
 * Apply the bridge verdicts to clusters that passed relevance. Pure.
 *
 * A cluster the build tagged adjacent, or one the model judged adjacent, is
 * kept only with a bridge. Every other cluster keeps its place whatever the
 * model wrote about bridges — a cluster about the customer's own problem
 * needs none — and gains the bridge if one was written.
 */
export function applyBridges(
  clusters: KeywordCluster[],
  bridges: Map<number, { bridge: string | null; adjacent: boolean }>,
  indexOf: (c: KeywordCluster) => number,
): { kept: KeywordCluster[]; dropped: { cluster: KeywordCluster; why: string }[] } {
  const kept: KeywordCluster[] = [];
  const dropped: { cluster: KeywordCluster; why: string }[] = [];
  for (const c of clusters) {
    const b = bridges.get(indexOf(c));
    const adjacent = c.territory === 'adjacent' || !!b?.adjacent;
    if (adjacent && !b?.bridge) {
      dropped.push({ cluster: c, why: 'adjacent topic with no honest bridge to the business' });
      continue;
    }
    const territory: Territory | undefined = c.territory ?? (b?.adjacent ? 'adjacent' : undefined);
    kept.push({ ...c, ...(territory ? { territory } : {}), ...(b?.bridge ? { bridge: b.bridge } : {}) });
  }
  return { kept, dropped };
}

/**
 * Parse the model's verdicts into the set of 1-based cluster numbers to DROP.
 *
 * Pure. Tolerant of the ways a model mangles a list — string numbers, a bare
 * array, a `c` outside the range, a duplicate — and strict about the one
 * thing that matters: a cluster is dropped only on an explicit
 * `relevant: false`. Anything ambiguous keeps the cluster.
 */
export function parseVerdicts(raw: unknown, n: number): Map<number, string> {
  const drop = new Map<number, string>();
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as any).verdicts)
      ? (raw as any).verdicts
      : [];
  for (const v of list) {
    if (!v || typeof v !== 'object') continue;
    const c = Number((v as any).c ?? (v as any).cluster ?? (v as any).id);
    if (!Number.isInteger(c) || c < 1 || c > n) continue;
    if ((v as any).relevant === false) {
      const why = typeof (v as any).why === 'string' ? (v as any).why.trim() : '';
      drop.set(c, why || 'off topic');
    }
  }
  return drop;
}

/** Split clusters by a drop set. Pure; exported for the tests. */
export function applyVerdicts(clusters: KeywordCluster[], drop: Map<number, string>): Omit<Screened, 'failed'> {
  const kept: KeywordCluster[] = [];
  const dropped: Screened['dropped'] = [];
  clusters.forEach((c, i) => {
    const why = drop.get(i + 1);
    if (why != null) dropped.push({ cluster: c, why });
    else kept.push(c);
  });
  return { kept, dropped };
}

export async function screenClusters(
  clusters: KeywordCluster[],
  ctx: RelevanceContext,
  opts: { timeoutMs?: number } = {},
): Promise<Screened> {
  if (!clusters.length) return { kept: [], dropped: [], failed: false };

  const icp = ctx.icp;
  const who = icp && icp.segments.length
    ? icp.segments.map((s) => `- ${s.name}${s.situation ? ` — ${s.situation}` : ''}`).join('\n')
    : '(no customer profile — judge from the business alone)';
  const pains = icp?.pains?.length ? `\nWhat hurts them: ${icp.pains.slice(0, 5).join(' · ')}` : '';

  const adjacentJobs = icp?.adjacent?.length
    ? `\nTheir other work (ADJACENT — not this business's category):\n` +
      icp.adjacent.slice(0, 6).map((a) => `- ${a.job} — leads to the business when: ${a.bridge}`).join('\n')
    : '';

  // At most 15, by impressions: enough to judge a territory by the domain's
  // own positions, few enough that the verdicts above stay the bulk of it.
  const queries = (ctx.observed ?? [])
    .filter((q) => q.query?.trim() && q.impressions > 0)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 15);
  const queryBlock = queries.length
    ? `\nSEARCH CONSOLE — queries this domain already appears for\n` +
      queries.map((q, i) => `Q${i + 1}. "${q.query}" — ${q.impressions} impressions, position ${q.position.toFixed(0)}`).join('\n') + '\n'
    : '';

  const system = `You screen keyword clusters for a business blog. For each cluster you decide
two things.

1. relevant — would a person in this customer profile search the pillar
phrase, EITHER while dealing with the problem this business solves, OR while
doing the other work listed under "their other work" (jobs these people do
that are not this business's category)?

Mark relevant: false when the phrase is
- a different meaning of the same words (a TV show, film, book, recipe blog,
  game, place, person, product with an unrelated purpose),
- a job-seeker, student or trivia query (salary, internship, course, quiz,
  "unscramble", "cast", "characters", "season"),
- a competitor or third-party brand name on its own,
- searched by people who are not this customer at all.

2. bridge — for a cluster tagged [adjacent], and for any relevant cluster
that is about the reader's other work rather than the problem this business
solves (mark those "adjacent": true): one sentence naming the moment, inside
what that reader is doing, where this business becomes the natural next
step. Concrete, honest, from the reader's side ("once the launch date is set,
the landing page needs to be found — that is where a blog that writes itself
starts paying"). Write "bridge": null when there is no honest moment; that
cluster is then dropped, because an article that brings readers who will
never need the business is traffic for nothing. Clusters about the business's
own problem need no bridge.

3. territory — for every search-console query Q, for every cluster shown
WITHOUT a [tag], and for any cluster whose [tag] is wrong (a tag is
research's guess from the seed phrase that found it — "ai marketing tool"
found by a problem seed is still the category's name): which part of the
market it belongs to.
- category: the names this kind of product goes by, or the general field it
  competes in ("ai seo tool", "keyword clustering software").
- problem: the problem the business solves, in the customer's words, as a
  how-to or question ("how to get cited by chatgpt", "blog gets no traffic").
- money: choosing between products — alternatives, "vs", "best X", pricing.
- adjacent: the customer's other work, listed under "their other work".
- other: none of these (the business's own brand, unrelated meanings).

Volume is NOT a reason to keep a cluster. A phrase searched by a million
people who will never need this business is worth nothing to it. When unsure
about relevance, keep it — the planner decides what to write; you only remove
what is clearly about something else.`;

  const user = `BUSINESS
${ctx.business.name}: ${ctx.business.description ?? ''}
Sells: ${(ctx.business.products_services ?? []).join(', ') || 'unknown'}

CUSTOMER
${who}${pains}${adjacentJobs}

CLUSTERS
${describeClusters(clusters)}
${queryBlock}
Return JSON only, one verdict per cluster${queries.length ? ' and one per query' : ''}:
{ "verdicts": [
  { "c": 1, "relevant": true },
  { "c": 2, "relevant": false, "why": "a Disney series, not a business problem" },
  { "c": 3, "relevant": true, "adjacent": true, "bridge": "the moment this reader needs the business" },
  { "c": 4, "relevant": true, "adjacent": true, "bridge": null },
  { "c": 5, "relevant": true, "territory": "money" }
]${queries.length ? `,
  "queries": [ { "q": 1, "territory": "problem" }, { "q": 2, "territory": "other" } ]` : ''} }`;

  try {
    // Eighty verdicts with reasons is ~2k tokens of output; a ceiling under
    // that truncates the JSON and every cluster past the cut is silently kept.
    // 4000, not 3000: bridges are a sentence each, on top of the verdicts.
    // 5000: bridges and territory corrections ride on top of the verdicts.
    const { text } = await llmCall({ system, user, maxTokens: 5000, timeoutMs: opts.timeoutMs ?? 60_000 });
    const raw = extractJson<unknown>(text);
    const drop = parseVerdicts(raw, clusters.length);
    // Territory first — filling a missing tag or correcting a seed's guess —
    // so a cluster the model calls adjacent then faces the bridge test like
    // any other adjacent cluster.
    const given = parseClusterTerritories(raw, clusters.length);
    const placedClusters = clusters.map((c, i) => (given.has(i + 1) ? { ...c, territory: given.get(i + 1) } : c));
    const relevant = applyVerdicts(placedClusters, drop);
    const index = new Map(placedClusters.map((c, i) => [c, i + 1]));
    const bridged = applyBridges(relevant.kept, parseBridges(raw, clusters.length), (c) => index.get(c) ?? 0);
    const out = { kept: bridged.kept, dropped: [...relevant.dropped, ...bridged.dropped] };
    if (out.dropped.length) {
      console.warn(`[relevance] dropped ${out.dropped.length} of ${clusters.length} clusters for ${ctx.business.name}: ` +
        out.dropped.map((d) => `"${d.cluster.pillar.keyword}" (${d.why})`).join('; '));
    }
    const withBridge = out.kept.filter((c) => c.bridge).length;
    if (withBridge) console.log(`[relevance] ${withBridge} adjacent clusters kept with a bridge for ${ctx.business.name}`);
    return { ...out, failed: false, placed: parsePlaced(raw, queries.map((q) => q.query)) };
  } catch (err) {
    // Keep everything — except adjacent clusters, which are only worth a slot
    // with a bridge, and no bridge was written.
    console.warn(`[relevance] screen failed for ${ctx.business.name}, keeping every cluster but the adjacent ones: ${String((err as any)?.message ?? err)}`);
    return {
      kept: clusters.filter((c) => c.territory !== 'adjacent'),
      dropped: clusters.filter((c) => c.territory === 'adjacent').map((cluster) => ({ cluster, why: 'adjacent topic, screen unavailable to check the bridge' })),
      failed: true,
    };
  }
}
