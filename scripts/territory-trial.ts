/**
 * Dry run of the territory check (lib/strategy/territory.ts) against a real
 * domain: which parts of its market it can win, how the month's slots would
 * split, and what that would have done to the plan it actually has.
 *
 * Reads production, writes nothing. Live DataForSEO calls: Labs suggestions
 * for the attention map's seeds only (everything else comes from the
 * domain's own keyword ledger, which earlier builds already paid for), and
 * one historical SERP per probed cluster.
 *
 * What it can NOT run: the two model steps. The attention map (adjacent
 * jobs, category terms) is written by the workhorse model in a real build,
 * and the bridge screen is a model call too; neither runs without
 * REPLICATE_API_TOKEN. So the map comes from --map <json> (a hand-written
 * stand-in, labelled as such in the output) and the screen is skipped, which
 * means off-topic clusters a real build would drop can still appear here —
 * unless --screen <json> supplies a stand-in for the screen's answer:
 *   { "drop": [pillar…], "clusters": { pillar: territory }, "queries": { query: territory | "other" } }
 * --wide researches every adjacent seed, as the widening round would when
 * the screened pool is thinner than the month.
 *
 *   npx vite-node scripts/territory-trial.ts -- --domain <uuid> --map scripts/out/map.json
 */
import './_env';
import { readFileSync } from 'node:fs';
import { supabaseAdmin } from '../lib/supabase/admin';
import { latestSnapshot } from '../lib/search-console/sync';
import { gscResearchPlan } from '../lib/keywords/gsc-seeds';
import { gatherLabsDemand, serpSnapshot } from '../lib/keywords/dataforseo';
import { candidatePool, mergePool, excludedKeywords } from '../lib/strategy/candidate-store';
import { selectKeywords } from '../lib/keywords/opportunity';
import { buildClusters } from '../lib/keywords/cluster';
import { demandFloor } from '../lib/keywords/demand-floor';
import { isBrandTerm, isBrandQuery, hostLabel } from '../lib/strategy/seeds';
import {
  normalizeIcp, icpSeeds, buyerIntentSeeds, adjacentSeeds, categorySeeds, type CustomerProfile,
} from '../lib/strategy/icp';
import {
  allocateSeeds, tagClusters, checkTerritories, territoryOf, routeSlots, pickClustersForPrompt, TERRITORIES,
  type Territory, type ObservedQuery,
} from '../lib/strategy/territory';
import type { PostSlot } from '../lib/strategy/build';

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};

async function main() {
  const domainId = arg('domain');
  const mapPath = arg('map');
  if (!domainId || !mapPath) throw new Error('usage: --domain <uuid> --map <json>');
  const standIn = JSON.parse(readFileSync(mapPath, 'utf8')) as Pick<CustomerProfile, 'adjacent' | 'category_terms'>;
  const screenPath = arg('screen');
  const screen = screenPath
    ? JSON.parse(readFileSync(screenPath, 'utf8')) as { drop?: string[]; clusters?: Record<string, Territory>; queries?: Record<string, string> }
    : null;

  const sb = supabaseAdmin();
  const { data: domain } = await sb.from('domains').select('id, hostname, language, site_profile').eq('id', domainId).single();
  const { data: strat } = await sb.from('strategies')
    .select('id, month, customer_profile, publishing_plan')
    .eq('domain_id', domainId).order('created_at', { ascending: false }).limit(1).single();
  const lang = (domain as any).language ?? 'en';
  const brand = (domain as any).site_profile?.business?.name ?? hostLabel((domain as any).hostname);
  const brands = [brand, hostLabel((domain as any).hostname)].filter(Boolean);
  const icp = normalizeIcp({ ...(strat as any).customer_profile, ...standIn });
  const plan = ((strat as any).publishing_plan ?? []) as PostSlot[];

  console.log(`\n=== ${(domain as any).hostname} — plan for ${(strat as any).month}, ${plan.length} slots ===`);
  console.log(`attention map: HAND-WRITTEN STAND-IN for the model (${icp.adjacent?.length ?? 0} adjacent jobs, ${icp.category_terms?.length ?? 0} category terms)`);

  // Seeds, exactly as build.ts assembles them.
  const snap = await latestSnapshot(domainId);
  const rows = (snap.queries ?? []).map((r: any) => ({
    query: String(r.key ?? ''), impressions: Number(r.impressions ?? 0), clicks: Number(r.clicks ?? 0), position: Number(r.position ?? 0),
  }));
  const problemSeeds = icpSeeds(icp, { limit: 8, brand });
  const gsc = gscResearchPlan(rows, { lang, brand, vocab: [...problemSeeds, ...(icp.vocabulary ?? [])], days: 28 });
  const buyer = buyerIntentSeeds(icp, { lang, brand, knownCompetitors: gsc.competitors, limit: 10 });
  const workarounds = new Set((icp.workarounds ?? []).map((w) => w.toLowerCase().replace(/\s+/g, ' ').trim()));
  const near = adjacentSeeds(icp, { limit: 12, brand });
  const head = categorySeeds(icp, { limit: 6, brand });
  const groups = (wide: boolean) => [
    { territory: null, seeds: gsc.seeds, reserve: 8 },
    { territory: 'money' as Territory, seeds: buyer.filter((b) => !workarounds.has(b)), reserve: 5 },
    { territory: 'problem' as Territory, seeds: [...buyer.filter((b) => workarounds.has(b)), ...problemSeeds], reserve: 5 },
    { territory: 'adjacent' as Territory, seeds: wide ? near : near.slice(0, 6), reserve: 6 },
    { territory: 'category' as Territory, seeds: wide ? head : head.slice(0, 3), reserve: 2 },
  ];
  const tagged = allocateSeeds(groups(true), Infinity);
  const chosen = allocateSeeds(groups(false), 28);
  console.log(`seeds (${chosen.length}): ` + TERRITORIES.map((t) => `${t} ${chosen.filter((s) => s.territory === t).length}`).join(', ') +
    `, gsc ${chosen.filter((s) => !s.territory).length}`);

  if (process.argv.includes('--verbose')) {
    for (const t of [...TERRITORIES, null]) console.log(`  ${t ?? 'gsc'} seeds: ${chosen.filter((s) => s.territory === t).map((s) => s.seed).join(' | ')}`);
    const top = [...rows].sort((a, b) => b.impressions - a.impressions).slice(0, 15);
    for (const r of top) console.log(`  gsc: "${r.query}" ${r.impressions} impr, pos ${r.position.toFixed(1)} → ${territoryOf(r.query, tagged) ?? '—'}`);
  }

  // Fresh research only for the seeds no earlier build had: the map's.
  const fresh = [...new Set([
    ...chosen.filter((s) => s.territory === 'adjacent' || s.territory === 'category').map((s) => s.seed),
    ...(process.argv.includes('--wide') ? near : []),
  ])];
  const labs = (await gatherLabsDemand(fresh, lang, { perSeed: 150 })) ?? [];
  console.log(`Labs: ${labs.length} keywords from ${fresh.length} new seeds`);
  let pool = mergePool(labs, await candidatePool(domainId, lang)).filter((k) => !isBrandTerm(k.keyword, brand));
  // Keep this month's planned keywords in, so the existing plan can be routed.
  const planned = new Set(plan.map((s) => (s.target_keyword ?? '').toLowerCase()));
  const excluded = new Set((await excludedKeywords(domainId)).map((k) => k.toLowerCase()).filter((k) => !planned.has(k)));
  pool = pool.filter((k) => !excluded.has(k.keyword.toLowerCase()));

  const selection = selectKeywords(pool, { limit: 150 });
  let clusters = tagClusters(
    buildClusters(selection.chosen, { membersOnly: selection.longTail })
      .filter((c) => demandFloor(c.totalVolume, c.pillar.keyword) != null)
      .slice(0, 80),
    tagged,
  );
  if (process.argv.includes('--list')) {
    for (const c of clusters) console.log(`  cluster [${c.territory ?? '—'}] ${c.pillar.keyword} (${c.totalVolume}/mo, KD ${c.difficulty ?? '?'})`);
    for (const r of rows.filter((r) => r.impressions >= 10 && !isBrandQuery(r.query, brands)).sort((a, b) => b.impressions - a.impressions).slice(0, 15)) {
      console.log(`  query "${r.query}" ${r.impressions} impr, pos ${r.position.toFixed(1)}`);
    }
  }
  if (screen) {
    // STAND-IN for the model's screen: drop, place untagged, and give an
    // adjacent cluster the bridge of the job whose phrase seeded it.
    const drop = new Set((screen.drop ?? []).map((k) => k.toLowerCase()));
    clusters = clusters
      .filter((c) => !drop.has(c.pillar.keyword.toLowerCase()))
      .map((c) => (screen.clusters?.[c.pillar.keyword] ? { ...c, territory: screen.clusters[c.pillar.keyword] } : c))
      .map((c) => {
        if (c.territory !== 'adjacent') return c;
        const job = (icp.adjacent ?? []).find((a) => a.phrases.some((p) => c.pillar.keyword.includes(p.toLowerCase()) || c.members.some((m) => m.keyword.includes(p.toLowerCase()))));
        return job ? { ...c, bridge: job.bridge } : c;
      });
  }
  console.log(`clusters: ${clusters.length} — ` + TERRITORIES.map((t) => `${t} ${clusters.filter((c) => c.territory === t).length}`).join(', ') +
    `, untagged ${clusters.filter((c) => !c.territory).length}   ` +
    (screen ? '(screen: HAND-WRITTEN STAND-IN for the model)' : '(relevance + bridge screen NOT run: needs the model)'));

  const observed: ObservedQuery[] = rows.filter((r) => r.query && !isBrandQuery(r.query, brands))
    .map((r) => {
      const t = screen?.queries?.[r.query];
      return { query: r.query, impressions: r.impressions, position: r.position, ...(t ? { territory: (TERRITORIES as readonly string[]).includes(t) ? t as Territory : null } : {}) };
    });
  const report = await checkTerritories({
    clusters, observed, seeds: tagged, ownHost: (domain as any).hostname, totalSlots: plan.length,
    fetchSerp: (kw) => serpSnapshot(kw, lang, { timeoutMs: 10_000 }), timeoutMs: 30_000,
  });

  for (const v of report.verdicts) {
    console.log(`\n[${v.territory}] ${v.status.toUpperCase()} (evidence: ${v.evidence}) — ${v.clusters} clusters` +
      (report.budget ? `, budget ${report.budget.slots[v.territory]}` : ''));
    for (const r of v.reasons) console.log(`   · ${r}`);
    if (v.serp) {
      console.log(`   probed: ${v.serp.sampled.join(' | ')}`);
      if (v.serp.incumbents.length) console.log(`   incumbents: ${v.serp.incumbents.join(', ')} (${Math.round(v.serp.incumbentShare * 100)}% of seats)`);
      const mix = Object.entries(v.serp.share).filter(([, n]) => n > 0).map(([k, n]) => `${k} ${Math.round(n * 100)}%`).join(', ');
      console.log(`   page mix: ${mix}${v.serp.ownBest ? `; this domain at #${v.serp.ownBest}` : ''}`);
    }
    if (v.observed) console.log(`   own GSC: ${v.observed.queries} queries, ${v.observed.impressions} impr, avg pos ${v.observed.position.toFixed(1)}`);
    const top = clusters.filter((c) => c.territory === v.territory).slice(0, 5)
      .map((c) => `${c.pillar.keyword} (${c.totalVolume}/mo, KD ${c.difficulty ?? '?'})`);
    if (top.length) console.log(`   top clusters: ${top.join('; ')}`);
  }
  if (report.budget?.short) console.log('\n(budget short: winnable territories had too few clusters to fill the month)');

  const shown = pickClustersForPrompt(clusters, report.budget, Math.max(plan.length * 2, 12),
    report.verdicts.filter((v) => v.status === 'closed').map((v) => v.territory));
  console.log(`\nplanner would see ${shown.length} clusters: ` + TERRITORIES.map((t) => `${t} ${shown.filter((c) => c.territory === t).length}`).join(', '));

  const routed = routeSlots(plan, clusters, report.verdicts, report.budget ?? { slots: { category: 0, problem: 0, money: 0, adjacent: 0 }, short: false }, tagged);
  console.log(`\nthe CURRENT plan, routed (${routed.changes.length} changes):`);
  routed.slots.forEach((s, i) => {
    const was = plan[i].target_keyword;
    console.log(`  ${String(i + 1).padStart(2)}. [${s.territory ?? '—'}] ${s.target_keyword}${was !== s.target_keyword ? `   ← was "${was}"` : ''}`);
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
