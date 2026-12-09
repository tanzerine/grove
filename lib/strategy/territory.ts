/**
 * Territories: which parts of the market this domain can win, and where the
 * month's slots go because of it.
 *
 * ── Why this exists ────────────────────────────────────────────────────────
 * On 2026-12-07 the same pipeline, same writer, same gate and the same
 * planning model had earned oveners.com 111 clicks in 28 days and
 * trygroveai.com 2. The difference was never article quality. It was WHERE
 * the articles were aimed:
 *
 *   - oveners' winners were "best figma plugins for images", "3d icon pack
 *     apk", a Photoshop background-removal how-to, "midjourney vs comfyui" —
 *     the customer's OTHER work, next to the product, in results pages that
 *     tutorials and small blogs can still enter.
 *   - grove's own posts aimed at its category ("how to get cited by chatgpt",
 *     "keyword clustering tools", "ai blog writer") and sat at positions
 *     35-60, under the companies that sell SEO and write about it for a
 *     living.
 *
 * Nothing in the loop could tell those two situations apart, because every
 * seed came from "what does the customer call the problem we solve" — which
 * by construction lands inside the category. The customer profile now carries
 * an attention map (lib/strategy/icp.ts: category_terms, adjacent), and this
 * module does the rest:
 *
 *   1. tag every seed, keyword and cluster with its TERRITORY — the category
 *      itself, the customer's problem, the buyer's comparisons ("money"), or
 *      the customer's adjacent work;
 *   2. judge each territory open / contested / closed for THIS domain, from
 *      what the domain has already been shown for (seen) and, failing that,
 *      from who holds the top 10 (tool);
 *   3. split the month's slots by those verdicts, and hold the plan to it.
 *
 * ── What the verdict deliberately does NOT read ─────────────────────────────
 * Domain authority. #294 built a difficulty from the top 10's average domain
 * rank and it predicted rankings the WRONG way on oveners (AUC 0.31; see
 * lib/keywords/serp-evidence.ts): the household names there were Adobe's
 * docs and YouTube on "how to X in Photoshop", where a specific tutorial
 * still gets in at 7-10. So the SERP half here reads PAGE TYPE and
 * RECURRENCE instead: a results page full of tool homepages is the wrong
 * page type for an article, and the same handful of sites holding articles
 * across every search in a territory is what a crowded market looks like —
 * the category's own vendors writing about their category. Docs, video,
 * forums and marketplaces never count as incumbents.
 *
 * The thresholds are structural priors, stated so they can be argued with,
 * not fitted (four clicks platform-wide when this was designed is no
 * training set). A closed territory is never emptied — it keeps a probe slot
 * so next month's bets can see it open up.
 */
import { clusterTokens, overlap, type KeywordCluster } from '../keywords/cluster';
import type { SerpSlot, SlotSnapshot } from '../keywords/serp-evidence';

export type Territory = 'category' | 'problem' | 'money' | 'adjacent';
export const TERRITORIES: Territory[] = ['category', 'problem', 'money', 'adjacent'];

/** One line each, for the planner and the dashboard. */
export const TERRITORY_LABEL: Record<Territory, string> = {
  category: 'what people call this kind of product',
  problem: "the customer's problem, in their words",
  money: 'buyers comparing options (alternatives, vs, use cases)',
  adjacent: "the customer's other work, next to the product",
};

/** A research seed and the territory it was drawn from. Search Console seeds
 *  carry null: they are real, but nobody chose which territory they sit in. */
export type TerritorySeed = { seed: string; territory: Territory | null };

export type SeedGroup = { territory: Territory | null; seeds: string[]; reserve: number };

const norm = (s: string) => (s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

/**
 * Merge the seed groups under one cap, guaranteeing each group its reserve.
 * Pure.
 *
 * The old assembly was one ordered list cut at 24, which is the right rule
 * when every seed answers the same question and the wrong one here: the
 * adjacent seeds are the model's guesses, so a priority order puts them last
 * and the cap deletes the whole territory before it is ever measured. First
 * pass takes each group's reserve in group order; second pass fills what is
 * left in the same order. A seed in two groups keeps the first group's tag.
 */
export function allocateSeeds(groups: SeedGroup[], cap: number): TerritorySeed[] {
  const out: TerritorySeed[] = [];
  const seen = new Set<string>();
  const taken = groups.map(() => 0);
  const take = (gi: number, limit: number) => {
    const g = groups[gi];
    for (const raw of g.seeds) {
      if (out.length >= cap || taken[gi] >= limit) return;
      const s = norm(raw);
      if (!s || seen.has(s)) continue;
      seen.add(s);
      out.push({ seed: s, territory: g.territory });
      taken[gi]++;
    }
  };
  groups.forEach((g, i) => take(i, Math.max(0, g.reserve)));
  groups.forEach((_, i) => take(i, Infinity));
  return out;
}

/**
 * The territory a keyword was found in: the longest tagged seed it contains.
 * Pure.
 *
 * Labs is called with exact_match, so every phrase it returns contains its
 * seed in order — containment recovers the seed without threading it through
 * the API layer, and works the same for Korean, where there are no word
 * boundaries to match on. The longest match wins so "figma plugins for
 * images" belongs to the seed "figma plugins for images" rather than to a
 * broader "figma" in another territory. Null when no tagged seed matches
 * (Search Console seeds, ledger candidates from earlier months).
 */
export function territoryOf(keyword: string, seeds: TerritorySeed[]): Territory | null {
  const k = norm(keyword);
  let best: TerritorySeed | null = null;
  for (const s of seeds) {
    if (!s.territory || !s.seed || !k.includes(s.seed)) continue;
    if (!best || s.seed.length > best.seed.length) best = s;
  }
  return best?.territory ?? null;
}

/** Tag clusters by their pillar, falling back to the first tagged member.
 *  Pure; returns new objects and leaves an existing tag alone. */
export function tagClusters(clusters: KeywordCluster[], seeds: TerritorySeed[]): KeywordCluster[] {
  return clusters.map((c) => {
    if (c.territory) return c;
    const t = territoryOf(c.pillar.keyword, seeds)
      ?? c.members.map((m) => territoryOf(m.keyword, seeds)).find(Boolean)
      ?? null;
    return t ? { ...c, territory: t } : c;
  });
}

// ── what kind of page holds each of the ten ───────────────────────────────

export type PageClass =
  | 'forum'        // reddit, quora, stack exchange, indie hackers, community.*
  | 'ugc'          // medium, dev.to, substack, linkedin: anyone can post
  | 'video'
  | 'marketplace'  // app stores, plugin stores, asset marketplaces
  | 'directory'    // g2, capterra, alternativeto, product hunt: get LISTED, not outranked
  | 'reference'    // wikipedia, docs, help centres, .gov/.edu
  | 'tool'         // a product's homepage or landing page
  | 'article'      // a post, guide, list or comparison
  | 'page';        // could not tell

const suffix = (host: string, d: string) => host === d || host.endsWith(`.${d}`);

const FORUM = ['reddit.com', 'quora.com', 'stackoverflow.com', 'stackexchange.com', 'indiehackers.com',
  'news.ycombinator.com', 'discord.com', 'discourse.org', 'discourse.group', 'tistory.com', 'kin.naver.com'];
const UGC = ['medium.com', 'dev.to', 'substack.com', 'linkedin.com', 'hashnode.dev', 'hashnode.com',
  'tumblr.com', 'blogspot.com', 'wordpress.com', 'notion.site', 'x.com', 'twitter.com', 'facebook.com',
  'threads.net', 'velog.io', 'brunch.co.kr', 'blog.naver.com', 'cafe.naver.com'];
const VIDEO = ['youtube.com', 'youtu.be', 'vimeo.com', 'tiktok.com'];
const MARKETPLACE = ['play.google.com', 'apps.apple.com', 'chromewebstore.google.com', 'chrome.google.com',
  'microsoftedge.microsoft.com', 'apps.shopify.com', 'wordpress.org', 'flaticon.com', 'iconscout.com',
  'freepik.com', 'etsy.com', 'ui8.net', 'creativemarket.com', 'gumroad.com', 'envato.com', 'fiverr.com',
  'upwork.com', 'amazon.com', 'npmjs.com', 'github.com', 'huggingface.co'];
const DIRECTORY = ['g2.com', 'capterra.com', 'getapp.com', 'softwareadvice.com', 'alternativeto.net',
  'saasworthy.com', 'trustpilot.com', 'producthunt.com', 'theresanaiforthat.com', 'futurepedia.io',
  'toolify.ai', 'trustradius.com', 'slashdot.org', 'sourceforge.net'];
const REFERENCE = ['wikipedia.org', 'developers.google.com', 'support.google.com', 'learn.microsoft.com',
  'developer.mozilla.org', 'help.figma.com'];
const REFERENCE_PREFIX = /^(docs|developers?|support|help|helpx|learn|kb|knowledge|api)\./;
const FORUM_PREFIX = /^(community|forums?|discuss|discussions|answers)\./;
const ARTICLE_SEGMENT = new Set(['blog', 'blogs', 'guide', 'guides', 'learn', 'resources', 'resource', 'articles',
  'article', 'post', 'posts', 'news', 'insights', 'academy', 'library', 'tutorials', 'tutorial', 'magazine',
  'hub', 'knowledge', 'stories', 'journal', 'glossary', 'compare', 'comparisons', 'alternatives', 'vs']);
const ARTICLE_TITLE = /\b(how to|guide|tutorial|best|top \d+|\d+ (ways|tips|tools|best)|vs\.?|versus|alternatives?|review|what is|why)\b|방법|추천|비교/i;

/**
 * What kind of page a result is, from its host, path and title. Pure.
 *
 * Host lists first, because a reddit thread or a Play Store listing is what
 * it is whatever its path looks like. Then the path: a bare domain or a short
 * landing slug is a product page; a /blog/ segment or a long hyphenated slug
 * is an article. The title breaks ties.
 */
export function classifyResult(slot: Pick<SerpSlot, 'host' | 'url' | 'title'>): PageClass {
  const host = (slot.host ?? '').toLowerCase().replace(/^www\./, '');
  let path = '/';
  try { if (slot.url) path = new URL(slot.url).pathname || '/'; } catch { /* keep "/" */ }

  if (suffix(host, 'figma.com') && path.startsWith('/community')) return 'marketplace';
  if (FORUM.some((d) => suffix(host, d)) || FORUM_PREFIX.test(host)) return 'forum';
  if (UGC.some((d) => suffix(host, d))) return 'ugc';
  if (VIDEO.some((d) => suffix(host, d))) return 'video';
  if (MARKETPLACE.some((d) => suffix(host, d)) || /(^|\.)amazon\.[a-z.]+$/.test(host)) return 'marketplace';
  if (DIRECTORY.some((d) => suffix(host, d))) return 'directory';
  if (REFERENCE.some((d) => suffix(host, d)) || REFERENCE_PREFIX.test(host) || /\.(gov|edu)(\.[a-z]{2})?$/.test(host)) {
    return 'reference';
  }

  const segs = path.split('/').filter(Boolean);
  if (!segs.length) return 'tool';
  if (segs.some((s) => ARTICLE_SEGMENT.has(s.toLowerCase()))) return 'article';
  const last = decodeURIComponent(segs[segs.length - 1]).replace(/\.(html?|php|aspx?)$/, '');
  const words = last.split(/[-_]/).filter(Boolean).length;
  if (words >= 4) return 'article';
  if (ARTICLE_TITLE.test(slot.title ?? '')) return 'article';
  if (segs.length <= 2 && words <= 3) return 'tool';
  return 'page';
}

// ── one territory's results pages, summarised ─────────────────────────────

export type SerpSummary = {
  /** Keywords whose top 10 was read. */
  sampled: string[];
  slots: number;
  share: Record<PageClass, number>;
  /** Sites holding articles or product pages in at least half of the sampled
   *  results (and at least two): the territory's incumbents. */
  incumbents: string[];
  /** Share of all sampled slots the incumbents hold. */
  incumbentShare: number;
  /** Best rank this domain itself holds in any sampled result, or null. */
  ownBest: number | null;
  /** Places to be present rather than outrank: forum threads, user-post
   *  platforms, directories, and "best X" lists by sites that are not
   *  incumbents. Recorded for off-site work; nothing drafts from it yet. */
  openings: { keyword: string; url: string; kind: PageClass }[];
};

const EMPTY_SHARE = (): Record<PageClass, number> => ({
  forum: 0, ugc: 0, video: 0, marketplace: 0, directory: 0, reference: 0, tool: 0, article: 0, page: 0,
});

/** Pure. `ownHost` without www; a subdomain of it counts as the domain. */
export function summariseSerps(
  snaps: { keyword: string; snap: SlotSnapshot }[],
  ownHost?: string | null,
): SerpSummary | null {
  const usable = snaps.filter((s) => s.snap?.slots?.length);
  if (!usable.length) return null;
  const own = (ownHost ?? '').toLowerCase().replace(/^www\./, '');
  const isOwn = (h: string) => !!own && (h === own || h.endsWith(`.${own}`) || own.endsWith(`.${h}`));

  const counts = EMPTY_SHARE();
  const contentHosts = new Map<string, Set<string>>();   // host → keywords it holds content in
  let slots = 0;
  let ownBest: number | null = null;
  const classed: { keyword: string; slot: SerpSlot; kind: PageClass }[] = [];
  for (const { keyword, snap } of usable) {
    for (const slot of snap.slots) {
      slots++;
      const kind = classifyResult(slot);
      counts[kind]++;
      classed.push({ keyword, slot, kind });
      if (isOwn(slot.host)) {
        ownBest = ownBest == null ? slot.rank : Math.min(ownBest, slot.rank);
        continue;
      }
      if (kind === 'article' || kind === 'tool' || kind === 'page') {
        const set = contentHosts.get(slot.host) ?? new Set<string>();
        set.add(keyword);
        contentHosts.set(slot.host, set);
      }
    }
  }
  const need = Math.max(2, Math.ceil(usable.length / 2));
  const incumbents = [...contentHosts.entries()]
    .filter(([, kws]) => kws.size >= need)
    .sort((a, b) => b[1].size - a[1].size)
    .map(([h]) => h);
  const incSet = new Set(incumbents);
  const incumbentSlots = classed.filter((c) => incSet.has(c.slot.host)).length;

  const openings: SerpSummary['openings'] = [];
  for (const c of classed) {
    if (!c.slot.url || isOwn(c.slot.host)) continue;
    const listicle = c.kind === 'article' && !incSet.has(c.slot.host)
      && /\b(best|top \d+|alternatives?|vs\.?)\b/i.test(c.slot.title ?? '');
    if (c.kind === 'forum' || c.kind === 'ugc' || c.kind === 'directory' || listicle) {
      if (!openings.some((o) => o.url === c.slot.url)) openings.push({ keyword: c.keyword, url: c.slot.url, kind: c.kind });
    }
  }

  const share = EMPTY_SHARE();
  for (const k of Object.keys(share) as PageClass[]) share[k] = slots ? counts[k] / slots : 0;
  return {
    sampled: usable.map((s) => s.keyword),
    slots,
    share,
    incumbents,
    incumbentShare: slots ? incumbentSlots / slots : 0,
    ownBest,
    openings: openings.slice(0, 12),
  };
}

// ── the verdict ───────────────────────────────────────────────────────────

export type TerritoryStatus = 'open' | 'contested' | 'closed' | 'unknown';

export type TerritoryVerdict = {
  territory: Territory;
  status: TerritoryStatus;
  /** seen = this domain's own Search Console; tool = the top 10 / KD;
   *  none = no evidence either way. */
  evidence: 'seen' | 'tool' | 'none';
  reasons: string[];
  /** Clusters available in this territory after screening. */
  clusters: number;
  serp?: SerpSummary | null;
  observed?: { queries: number; impressions: number; position: number } | null;
  avgKd?: number | null;
};

/** The priors, named so a future calibration changes numbers, not logic. */
export const TERRITORY_RULES = {
  /** Search Console: enough to trust the domain's own position. */
  seenMinImpressions: 100,
  seenMinQueries: 3,
  seenOpenPosition: 15,
  seenClosedPosition: 30,
  /** Results pages: product pages / marketplace listings at or above this
   *  share make an article the wrong page type. */
  mismatchClosed: 0.6,
  /** Incumbents holding this share, with forums nearly absent, is a closed
   *  market for a small site. */
  incumbentClosed: 0.4,
  incumbentClosedMaxUgc: 0.1,
  /** Forums and user posts at this share mean Google is short of good pages. */
  ugcOpen: 0.2,
  /** KD is the one difficulty signal that graded right (AUC 0.61). */
  kdClosed: 40,
  kdContested: 25,
  kdOpen: 15,
  incumbentOpenMax: 0.2,
} as const;

export type ObservedQuery = {
  query: string;
  impressions: number;
  position: number;
  /** Placed by the relevance screen; null = it said none of the four.
   *  Undefined falls back to seed matching (territoryOf). */
  territory?: Territory | null;
};

/**
 * Judge one territory. Pure.
 *
 * The domain's own Search Console outranks everything: a territory where it
 * is already shown at position 12 is open to IT, whatever the top 10 looks
 * like, and one where 40 queries average position 48 is closed to it however
 * small the competitors seem. Only without that does the results-page reading
 * decide, and only with at least two results pages read.
 */
export function judgeTerritory(input: {
  territory: Territory;
  clusters: number;
  observed: ObservedQuery[];
  serp: SerpSummary | null;
  kds: number[];
}): TerritoryVerdict {
  const R = TERRITORY_RULES;
  const base = { territory: input.territory, clusters: input.clusters, serp: input.serp ?? null };
  const kds = input.kds.filter((k) => Number.isFinite(k));
  const avgKd = kds.length ? Math.round(kds.reduce((a, b) => a + b, 0) / kds.length) : null;
  const pct = (x: number) => `${Math.round(x * 100)}%`;

  const shown = input.observed.filter((q) => q.impressions > 0 && q.position > 0);
  const impressions = shown.reduce((a, q) => a + q.impressions, 0);
  if (impressions >= R.seenMinImpressions && shown.length >= R.seenMinQueries) {
    const position = Math.round((shown.reduce((a, q) => a + q.position * q.impressions, 0) / impressions) * 10) / 10;
    const observed = { queries: shown.length, impressions, position };
    const top = [...shown].sort((a, b) => b.impressions - a.impressions).slice(0, 3)
      .map((q) => `"${q.query}" #${Math.round(q.position)}`).join(', ');
    const said = `Search Console: ${shown.length} queries, ${impressions} impressions, average position ${position} (${top})`;
    const status: TerritoryStatus = position <= R.seenOpenPosition ? 'open'
      : position <= R.seenClosedPosition ? 'contested' : 'closed';
    return { ...base, status, evidence: 'seen', reasons: [said], observed, avgKd };
  }

  const s = input.serp;
  if (s && s.sampled.length >= 2) {
    const ugc = s.share.forum + s.share.ugc;
    const mismatch = s.share.tool + s.share.marketplace;
    const inc = s.incumbents.slice(0, 4).join(', ');
    const reasons: string[] = [];
    let status: TerritoryStatus = 'contested';
    if (s.ownBest != null && s.ownBest <= 10) {
      status = 'open';
      reasons.push(`this site already holds #${s.ownBest} in one of these results`);
    } else if (mismatch >= R.mismatchClosed) {
      status = 'closed';
      reasons.push(`${pct(mismatch)} of the top 10 are product pages or store listings — an article is the wrong page type`);
    } else if (s.incumbentShare >= R.incumbentClosed && ugc < R.incumbentClosedMaxUgc) {
      status = 'closed';
      reasons.push(`the same ${s.incumbents.length} sites hold ${pct(s.incumbentShare)} of the top 10 across these searches (${inc})`);
    } else if (avgKd != null && avgKd >= R.kdClosed) {
      status = 'closed';
      reasons.push(`average KD ${avgKd}`);
    } else if (ugc >= R.ugcOpen) {
      status = 'open';
      reasons.push(`forums and user posts hold ${pct(ugc)} of the top 10 — Google is short of good pages`);
    } else if (s.incumbentShare < R.incumbentOpenMax && (avgKd == null || avgKd <= R.kdOpen)) {
      status = 'open';
      reasons.push(`no site recurs across these results${avgKd != null ? ` and average KD is ${avgKd}` : ''}`);
    } else {
      reasons.push(s.incumbents.length
        ? `${s.incumbents.length} recurring sites (${inc}) hold ${pct(s.incumbentShare)}${avgKd != null ? `, average KD ${avgKd}` : ''}`
        : `mixed results${avgKd != null ? `, average KD ${avgKd}` : ''}`);
      if (avgKd != null && avgKd < R.kdContested && s.incumbentShare < R.incumbentClosed / 2) status = 'open';
    }
    reasons.push(`read ${s.sampled.length} results pages: ${s.sampled.map((k) => `"${k}"`).join(', ')}`);
    return { ...base, status, evidence: 'tool', reasons, observed: null, avgKd };
  }

  return {
    ...base,
    status: 'unknown',
    evidence: 'none',
    reasons: [input.clusters ? 'no results pages read and too little Search Console data' : 'no clusters survived research'],
    observed: null,
    avgKd,
  };
}

// ── step 3: the month's slots, by territory ──────────────────────────────

const WEIGHT: Record<TerritoryStatus, number> = { open: 3, contested: 2, unknown: 1.5, closed: 0 };

export type SlotBudget = {
  /** Slots per territory. Sums to at most the month's total. */
  slots: Record<Territory, number>;
  /** True when the open and contested territories ran out of clusters and the
   *  rest of the month had to go to closed ones. */
  short: boolean;
};

/**
 * Split `total` slots across territories. Pure.
 *
 * A closed territory gets one probe slot (when the month has room for it and
 * the territory has a cluster), never zero: the bet ledger can only notice a
 * territory opening up if something is still aimed at it. Everything else is
 * shared in proportion to the verdict weights, capped by how many clusters
 * each territory actually has, with overflow passed on. If the winnable
 * territories run dry the remainder goes back to the closed ones and the
 * budget says so — the owner still gets the month they pay for, and the
 * planner is told those are the weakest bets.
 */
export function allocateSlots(verdicts: TerritoryVerdict[], total: number): SlotBudget {
  const slots: Record<Territory, number> = { category: 0, problem: 0, money: 0, adjacent: 0 };
  const avail = (t: Territory) => verdicts.find((v) => v.territory === t)?.clusters ?? 0;
  const status = (t: Territory) => verdicts.find((v) => v.territory === t)?.status ?? 'unknown';
  let left = Math.max(0, total);

  for (const t of TERRITORIES) {
    if (status(t) === 'closed' && avail(t) > 0 && total >= 3 && left > 0) { slots[t] = 1; left--; }
  }

  const fill = (pool: Territory[], weightOf: (t: Territory) => number) => {
    // Largest remainder, repeated while capacity frees up.
    for (let guard = 0; guard < 8 && left > 0; guard++) {
      const open = pool.filter((t) => slots[t] < avail(t) && weightOf(t) > 0);
      if (!open.length) return;
      const w = open.reduce((a, t) => a + weightOf(t), 0);
      const want = open.map((t) => ({ t, exact: (left * weightOf(t)) / w }));
      const given = want.map((x) => ({ ...x, n: Math.min(Math.floor(x.exact), avail(x.t) - slots[x.t]) }));
      let spent = 0;
      for (const g of given) { slots[g.t] += g.n; spent += g.n; }
      left -= spent;
      const rest = given
        .filter((g) => slots[g.t] < avail(g.t))
        .sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)) || weightOf(b.t) - weightOf(a.t));
      for (const g of rest) {
        if (left <= 0) break;
        slots[g.t]++; left--;
      }
      if (spent === 0 && !rest.length) return;
    }
  };

  fill(TERRITORIES.filter((t) => status(t) !== 'closed'), (t) => WEIGHT[status(t)]);
  const short = left > 0 && TERRITORIES.some((t) => status(t) === 'closed' && slots[t] < avail(t));
  if (left > 0) fill(TERRITORIES.filter((t) => status(t) === 'closed'), () => 1);
  return { slots, short };
}

export type RoutableSlot = {
  topic: string;
  target_keyword?: string;
  secondary_keywords?: string[];
  notes?: string;
  territory?: Territory;
  bridge?: string;
};

/**
 * Hold the plan to the budget. Pure.
 *
 * Every slot is stamped with its cluster's territory and bridge (the bridge
 * travels to the article brief — lib/pipeline/topic-refiner.ts). Then only
 * the CLOSED territories are enforced: a slot past a closed territory's
 * budget is rewritten onto the best unused cluster in a territory still
 * under its budget, open before contested, the same way gateSlots rewrites a
 * slot that fails the demand floor. The planner keeps its judgement between
 * winnable territories; what it may not do is spend the month where this
 * domain has been shown not to rank. With no spare cluster the slot stands.
 */
export function routeSlots<T extends RoutableSlot>(
  slots: T[],
  clusters: KeywordCluster[],
  verdicts: TerritoryVerdict[],
  budget: SlotBudget,
  /** Fallback for a slot whose keyword is in no cluster (the planner
   *  rephrased it): tag it by the seed it contains, as tagClusters does. */
  seeds: TerritorySeed[] = [],
): { slots: T[]; changes: string[] } {
  // A slot may target a cluster's member rather than its pillar — the
  // planner is free to lead with either — so both point at the cluster.
  const byKw = new Map<string, KeywordCluster>();
  for (const c of clusters) {
    for (const m of c.members) if (!byKw.has(norm(m.keyword))) byKw.set(norm(m.keyword), c);
  }
  for (const c of clusters) byKw.set(norm(c.pillar.keyword), c);
  const status = (t?: Territory) => (t ? verdicts.find((v) => v.territory === t)?.status ?? 'unknown' : 'unknown');
  const used = new Set(slots.map((s) => norm(s.target_keyword ?? '')).filter(Boolean));
  const count: Record<Territory, number> = { category: 0, problem: 0, money: 0, adjacent: 0 };
  const changes: string[] = [];

  // A slot whose keyword is in no cluster takes the territory of the
  // cluster it most resembles before falling back to seeds: the screen may
  // have corrected "ai marketing tool" from problem to category, and an
  // "ai marketing agencies" slot tagged problem by its seed would then be
  // "routed" onto the same topic under the other label.
  const tagged = clusters.filter((c) => c.territory).map((c) => ({ c, tokens: clusterTokens(c.pillar.keyword) }));
  const nearest = (kw: string): KeywordCluster | null => {
    const t = clusterTokens(kw);
    let best: { c: KeywordCluster; o: number } | null = null;
    for (const x of tagged) {
      const shared = [...t].filter((w) => x.tokens.has(w)).length;
      const o = overlap(t, x.tokens);
      if (shared >= 2 && o >= 0.6 && (!best || o > best.o)) best = { c: x.c, o };
    }
    return best?.c ?? null;
  };
  const stamped = slots.map((s) => {
    const c = byKw.get(norm(s.target_keyword ?? ''));
    if (c?.territory) return { ...s, territory: c.territory, ...(c.bridge ? { bridge: c.bridge } : {}) };
    if (!s.target_keyword) return s;
    const t = nearest(s.target_keyword)?.territory ?? territoryOf(s.target_keyword, seeds);
    return t ? { ...s, territory: t } : s;
  });
  for (const s of stamped) if (s.territory) count[s.territory]++;

  const rank = (t: Territory) => ({ open: 0, contested: 1, unknown: 2, closed: 3 })[status(t)];
  const spare = clusters
    .filter((c) => c.territory && status(c.territory) !== 'closed' && !used.has(norm(c.pillar.keyword)))
    .sort((a, b) => rank(a.territory!) - rank(b.territory!));   // stable: score order within a status

  const out: T[] = [];
  const seenInTerritory: Record<Territory, number> = { category: 0, problem: 0, money: 0, adjacent: 0 };
  for (const s of stamped) {
    const t = s.territory;
    if (!t || status(t) !== 'closed') { out.push(s); continue; }
    seenInTerritory[t]++;
    if (seenInTerritory[t] <= budget.slots[t]) { out.push(s); continue; }
    const i = spare.findIndex((c) => count[c.territory!] < budget.slots[c.territory!]);
    if (i < 0) { out.push(s); changes.push(`kept "${s.target_keyword}" in closed ${t} — no unused cluster in a winnable territory`); continue; }
    const next = spare.splice(i, 1)[0];
    count[next.territory!]++;
    count[t]--;
    changes.push(`moved "${s.target_keyword}" (closed ${t}) to "${next.pillar.keyword}" (${status(next.territory)} ${next.territory})`);
    out.push({
      ...s,
      topic: next.pillar.keyword,
      target_keyword: next.pillar.keyword,
      secondary_keywords: next.members.map((m) => m.keyword),
      notes: undefined,
      territory: next.territory,
      ...(next.bridge ? { bridge: next.bridge } : { bridge: undefined }),
    });
  }
  return { slots: out, changes };
}

// ── the report, and how the planner reads it ──────────────────────────────

export type TerritoryReport = {
  at: string;
  verdicts: TerritoryVerdict[];
  budget: SlotBudget | null;
};

/** The planner's block. Empty when nothing was judged — routing is then off. */
export function formatTerritoriesForPrompt(report: TerritoryReport | null | undefined): string {
  if (!report || !report.budget || report.verdicts.every((v) => v.status === 'unknown')) return '';
  const lines = [
    'WHERE THIS DOMAIN CAN WIN — the territory check (read before choosing clusters)',
  ];
  for (const v of report.verdicts) {
    const n = report.budget.slots[v.territory];
    const evidence = v.evidence === 'seen' ? 'from this site\'s own Search Console'
      : v.evidence === 'tool' ? 'from the current top 10' : 'no evidence';
    lines.push(`- ${v.territory} (${TERRITORY_LABEL[v.territory]}): ${v.status.toUpperCase()}, ${evidence}. ` +
      `${v.reasons[0] ?? ''} → budget ${n} slot${n === 1 ? '' : 's'}${v.status === 'closed' && n === 1 ? ' (a probe)' : ''}.`);
  }
  lines.push('');
  lines.push('Clusters below are tagged with their territory. Spend the month\'s slots by this budget; ' +
    'a slot past a CLOSED territory\'s budget will be moved to a winnable cluster after you answer.');
  lines.push('An [adjacent] cluster is something the reader searches while doing other work. Its article must ' +
    'answer that search completely, as a stranger would want it answered; the product enters once, at the ' +
    '"bridge to the product" moment given under the cluster, never in the title.');
  if (report.budget.short) {
    lines.push('Winnable territories ran out of clusters, so some of the budget is in closed territories — ' +
      'those are this month\'s weakest bets; say so in the notes.');
  }
  return lines.join('\n');
}

/**
 * Steps 2-3 end to end: read up to `perTerritory` results pages per territory,
 * judge each territory, split the month. The network is injected so the whole
 * thing runs in tests; a fetch that fails or times out reads as no snapshot.
 */
export async function checkTerritories(input: {
  clusters: KeywordCluster[];
  observed: ObservedQuery[];
  seeds: TerritorySeed[];
  ownHost: string | null;
  totalSlots: number;
  fetchSerp: (keyword: string) => Promise<SlotSnapshot | null>;
  perTerritory?: number;
  timeoutMs?: number;
}): Promise<TerritoryReport> {
  const per = input.perTerritory ?? 3;
  // Two spares per territory: the provider has no snapshot for some
  // keywords (grove's top category cluster came back empty), and a verdict
  // read from two pages instead of three is a weaker one.
  const picks: { territory: Territory; keyword: string; order: number }[] = [];
  for (const t of TERRITORIES) {
    const top = input.clusters.filter((c) => c.territory === t).slice(0, per + 2);
    top.forEach((c, order) => picks.push({ territory: t, keyword: c.pillar.keyword, order }));
  }

  // One deadline for the whole batch, cleared after: a stray timer would hold
  // a serverless invocation (and a test run) open for its full length.
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<null>((r) => { timer = setTimeout(() => r(null), input.timeoutMs ?? 20_000); });
  const fetched = await Promise.all(picks.map(async (p) => {
    const snap = await Promise.race([input.fetchSerp(p.keyword).catch(() => null), deadline]);
    return { ...p, snap };
  }));
  if (timer) clearTimeout(timer);

  const verdicts = TERRITORIES.map((t) => {
    const inT = input.clusters.filter((c) => c.territory === t);
    const snaps = fetched
      .filter((f) => f.territory === t && f.snap)
      .sort((a, b) => a.order - b.order)
      .slice(0, per)
      .map((f) => ({ keyword: f.keyword, snap: f.snap! }));
    return judgeTerritory({
      territory: t,
      clusters: inT.length,
      observed: input.observed.filter((q) => (q.territory !== undefined ? q.territory : territoryOf(q.query, input.seeds)) === t),
      serp: summariseSerps(snaps, input.ownHost),
      kds: inT.slice(0, per).map((c) => c.difficulty).filter((d): d is number => d != null),
    });
  });

  const judged = verdicts.some((v) => v.status !== 'unknown');
  return {
    at: new Date().toISOString(),
    verdicts,
    budget: judged ? allocateSlots(verdicts, input.totalSlots) : null,
  };
}

/** Below this much wall clock left, the build skips the territory check: the
 *  workhorse planner needs ~75s plus ~20s of writeback (lib/llm), and a plan
 *  without routing beats no plan. */
export const TERRITORY_MIN_REMAINING_MS = 120_000;

/**
 * The clusters the planner is shown, chosen by the budget. Pure.
 *
 * Score order alone would show the planner the category's high-volume head
 * and almost none of the adjacent tail — which is exactly the plan routing
 * exists to stop. Each territory gets up to twice its budget (choice, not a
 * pre-decided plan), in score order; the list is then filled by score. A
 * closed territory is held to twice its probe. Without a budget it is the
 * old rule: the top `size` by score.
 */
export function pickClustersForPrompt(
  kept: KeywordCluster[],
  budget: SlotBudget | null,
  size: number,
  closed: Territory[] = [],
): KeywordCluster[] {
  if (!budget) return kept.slice(0, size);
  const chosen = new Set<KeywordCluster>();
  const inChosen = (t: Territory) => [...chosen].filter((k) => k.territory === t).length;
  for (const t of TERRITORIES) {
    for (const c of kept.filter((k) => k.territory === t).slice(0, budget.slots[t] * 2)) chosen.add(c);
  }
  for (const c of kept) {
    if (chosen.size >= size) break;
    if (chosen.has(c)) continue;
    if (c.territory && closed.includes(c.territory) && inChosen(c.territory) >= budget.slots[c.territory] * 2) continue;
    chosen.add(c);
  }
  // Back in score order, which is kept's order.
  return kept.filter((c) => chosen.has(c));
}
