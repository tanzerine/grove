import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import { getActiveDomain } from '@/lib/active-domain';
import { getBriefStats, composeBrief, type BriefStats } from '@/lib/agent-brief';
import { latestSnapshot } from '@/lib/search-console/sync';
import { summarize as gscSummarize } from '@/lib/search-console/insights';
import Icon from './gv-icons';
import { DashHeader } from './gv-chrome';
import OverviewPipeline, { type OvRow } from './OverviewPipeline';
import AskAgent from './AskAgent';
import AgentInsight from './AgentInsight';
import { clusterSeedFromTitle } from '@/lib/cluster-seed';
import GhostPipeline from './GhostPipeline';
import OverviewCalendar, { type CalDay } from './OverviewCalendar';
import { unmaterializedSlots } from '@/lib/strategy/materialize';
import DashSearch from './DashSearch';
import type { SearchablePost } from '@/lib/post-search';
import { getEntitlement } from '@/lib/billing';
import { myFirstPost } from '@/lib/first-post';
import { shareOutcome, latestChannelErrors, type ShareRecord } from '@/lib/social/health';
import { useT } from './i18n';
import { getT } from '@/lib/i18n/server';
import { intlLocale, type T } from '@/lib/i18n';
import { msg } from '@/lib/i18n';

// ACCENT is the lime fill/border; ACCENT_INK is the olive to use whenever the
// accent has to read as text (lime is ~1.1:1 on the white canvas).
const ACCENT = 'var(--gv-accent)';
const ACCENT_INK = 'var(--gv-accent-ink)';
const SAGE = '#9aa094';
const SAGE_DOT = '#93998f';

// Calendar event categories (matches the design's ES map).
// Grayscale calendar: scheduled/review/draft share the muted grey tier, so
// border-style (solid/dashed/dotted/double — the original design comp's own
// scheme) plus chip darkness carries the distinction instead of hue.
// `name` holds the English SOURCE string; the render site puts it through `t`.
// A module-level constant is evaluated once per process, so translating here
// would serve whichever locale happened to load the module first to everyone.
const ES: Record<string, { color: string; chipBg: string; name: string; line: React.CSSProperties['borderStyle'] }> = {
  published: { color: SAGE, chipBg: 'rgba(255,255,255,0.05)', name: msg('Published'), line: 'solid' },
  scheduled: { color: 'var(--gv-blue)', chipBg: 'rgba(255,255,255,0.09)', name: msg('Scheduled'), line: 'dashed' },
  review: { color: 'var(--gv-amber)', chipBg: 'rgba(255,255,255,0.12)', name: msg('In review'), line: 'dotted' },
  draft: { color: 'var(--gv-sky)', chipBg: 'rgba(255,255,255,0.06)', name: msg('Draft'), line: 'double' },
  // Matches the calendar page's own 'planned' tier — a slot the agent intends
  // to write but hasn't started, so it reads as the faintest thing on the grid.
  planned: { color: 'var(--gv-fainter)', chipBg: 'transparent', name: msg('Planned'), line: 'dashed' },
};

function categoryFor(status: string): keyof typeof ES {
  if (status === 'published') return 'published';
  if (status === 'scheduled') return 'scheduled';
  if (status === 'review') return 'review';
  return 'draft';
}

function fmtNum(n: number): string {
  if (n >= 10000) return `${(n / 1000).toFixed(0)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(Math.round(n));
}

function greeting(t: T): string {
  const h = new Date().getHours();
  if (h < 12) return t('Good morning');
  if (h < 18) return t('Good afternoon');
  return t('Good evening');
}

function relTime(iso: string, t: T): string {
  const ms = Date.now() - new Date(iso).getTime();
  const m = ms / 60000;
  if (m < 1) return t('just now');
  if (m < 60) return t('{n} min ago', { n: Math.round(m) });
  const h = m / 60;
  if (h < 24) return Math.round(h) === 1 ? t('1 hour ago') : t('{n} hours ago', { n: Math.round(h) });
  const d = h / 24;
  if (d < 2) return t('Yesterday');
  if (d < 7) return t('{n}d ago', { n: Math.round(d) });
  return new Date(iso).toLocaleDateString(intlLocale(t.locale));
}

function schedLabel(p: any, t: T): string {
  if (p.status === 'published' && p.published_at) return relTime(p.published_at, t);
  if (p.status === 'scheduled' && p.scheduled_at) {
    const ms = new Date(p.scheduled_at).getTime() - Date.now();
    if (ms > 0 && ms < 86400000) return t('in {n}h', { n: Math.max(1, Math.round(ms / 3600000)) });
    return new Date(p.scheduled_at).toLocaleDateString(intlLocale(t.locale), { weekday: 'short' });
  }
  if (p.status === 'review') return t('Hold');
  return '—';
}

export default async function OverviewPage() {
  const t = await getT();
  const sb = await supabaseServer();
  const domain = await getActiveDomain(sb);
  // Entitlement drives the tease: Free / lapsed accounts see a locked preview
  // pipeline instead of the live one. Backend still 402s independently.
  const { data: { user } } = await sb.auth.getUser();
  const entitled = user ? (await getEntitlement(user.id, sb)).canGenerate : false;
  // The one free article for a verified site (0048). null when there's none.
  const freePost = !entitled && user ? await myFirstPost(sb) : null;
  const { data: posts } = await sb
    .from('posts').select('*').eq('domain_id', domain?.id).order('created_at', { ascending: false }).limit(60);
  const all = posts ?? [];

  // The calendar needs a different slice than the rest of this page. `all` is
  // the 60 most recent posts BY CREATION, which is the right input for the
  // pipeline and the stats but the wrong one for a month grid: a post carries
  // a date it was not created on. Read what actually has a date, plus the plan
  // slots that haven't become posts yet — see the calendar block below.
  const { data: datedPosts } = await sb
    .from('posts')
    .select('id, title, topic, status, scheduled_at, published_at, slot_id')
    .eq('domain_id', domain?.id)
    .or('scheduled_at.not.is.null,published_at.not.is.null');
  const { data: livePlan } = await sb
    .from('strategies')
    .select('publishing_plan')
    .eq('domain_id', domain?.id)
    .eq('active', true)
    .order('month', { ascending: false })
    .limit(1)
    .maybeSingle();

  // Seed for the search bar: the recent slice, minus body_md and the other
  // heavy columns — never ship whole articles to the client for a typeahead.
  const searchSeed: SearchablePost[] = all.map((p) => ({
    id: p.id, title: p.title, topic: p.topic, slug: p.slug,
    meta_description: p.meta_description, status: p.status,
    published_at: p.published_at, scheduled_at: p.scheduled_at, created_at: p.created_at,
  }));

  let brief: BriefStats | null = null;
  if (domain) { try { brief = await getBriefStats(domain.id, domain.hostname); } catch { /* optional */ } }

  const published = all.filter((p) => p.status === 'published');
  const inReview = all.filter((p) => p.status === 'review');
  const inPipeline = all.filter((p) => !['published', 'failed', 'archived'].includes(p.status));

  // ---- Search Console visibility (real ranking + click data once connected) ----
  let gscVis: ReturnType<typeof gscSummarize> | null = null;
  if (domain) {
    try {
      const snap = await latestSnapshot(domain.id);
      if (snap.date) gscVis = gscSummarize(snap.pages, snap.queries);
    } catch { /* GSC optional */ }
  }

  // ---- stat cards (all real; zeros/empty for a brand-new account) ----
  const totalReads = published.reduce((a, p) => a + (p.reads ?? 0), 0);
  const organicClicks = gscVis?.clicks ?? totalReads;
  const readsDelta = brief && brief.readsLastWeek > 0
    ? Math.round(((brief.readsThisWeek - brief.readsLastWeek) / brief.readsLastWeek) * 100) : null;
  const publishedCount = brief?.totalPublished ?? published.length;
  const stats = [
    {
      icon: 'rankings', label: gscVis ? t('Search clicks') : t('Total reads'), value: fmtNum(organicClicks),
      delta: readsDelta !== null && Math.abs(readsDelta) >= 1 ? `${readsDelta >= 0 ? '▲' : '▼'} ${Math.abs(readsDelta)}%` : '',
      deltaColor: (readsDelta ?? 0) >= 0 ? ACCENT_INK : 'var(--gv-red-text)',
      sub: brief && brief.readsThisWeek ? `${brief.readsThisWeek} read${brief.readsThisWeek === 1 ? '' : 's'} this week` : organicClicks ? 'all time' : 'no reads yet',
    },
    {
      icon: 'published', label: t('Posts published'), value: String(publishedCount),
      delta: brief?.publishedThisWeek ? `+${brief.publishedThisWeek}` : '', deltaColor: ACCENT_INK,
      sub: domain ? `${domain.posts_per_week ?? 4} / week on autopilot` : '—',
    },
    {
      icon: 'pipeline', label: t('In pipeline'), value: String(inPipeline.length),
      delta: inPipeline.length ? 'live' : '', deltaColor: 'var(--gv-dim)',
      sub: inReview.length ? `${inReview.length} awaiting review` : inPipeline.length ? 'running on schedule' : 'queue a topic to begin',
    },
    {
      icon: 'clock', label: t('Awaiting review'), value: String(inReview.length),
      delta: inReview.length ? 'action' : 'clear', deltaColor: inReview.length ? 'var(--gv-amber)' : 'var(--gv-dim)',
      sub: inReview.length ? 'approve to publish' : 'nothing waiting on you',
    },
  ];

  // ---- compact publishing calendar (current month, real events) ----
  const now = new Date();
  const calYear = now.getFullYear(), calMonthIdx = now.getMonth(), todayNum = now.getDate();
  const calMonth = now.toLocaleString(undefined, { month: 'long', year: 'numeric' });
  const calLegend = (['published', 'scheduled', 'review', 'draft', 'planned'] as const).map((k) => ({ label: t(ES[k].name), color: ES[k].color, line: ES[k].line }));

  const eventsByDay: Record<number, { id: string; s: keyof typeof ES; label: string }[]> = {};
  for (const p of datedPosts ?? []) {
    const iso = p.published_at ?? p.scheduled_at;
    if (!iso) continue;
    const d = new Date(iso);
    if (d.getFullYear() !== calYear || d.getMonth() !== calMonthIdx) continue;
    const day = d.getDate();
    (eventsByDay[day] ??= []).push({ id: p.id, s: categoryFor(p.status), label: p.title ?? p.topic ?? 'Post' });
  }
  // Plan slots that haven't become posts yet. Slots materialize only ~72h
  // before their date, so for most of a month most of the calendar lives ONLY
  // in the plan — drawing this card from posts alone showed a near-empty month
  // and read as "the agent has nothing planned", while the calendar page (which
  // already merged these) showed a full one. Same data, two answers.
  for (const slot of unmaterializedSlots(
    (livePlan as any)?.publishing_plan,
    (datedPosts ?? []).map((p: any) => p.slot_id),
  )) {
    const d = new Date(slot.publish_date!);
    if (d.getFullYear() !== calYear || d.getMonth() !== calMonthIdx) continue;
    (eventsByDay[d.getDate()] ??= []).push({
      id: `slot-${slot.id}`, s: 'planned', label: slot.topic ?? t('Planned post'),
    });
  }

  const firstWeekday = new Date(calYear, calMonthIdx, 1).getDay();
  const daysInMonth = new Date(calYear, calMonthIdx + 1, 0).getDate();
  const prevDays = new Date(calYear, calMonthIdx, 0).getDate();
  const cells: { num: number; out: boolean }[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push({ num: prevDays - firstWeekday + 1 + i, out: true });
  for (let d = 1; d <= daysInMonth; d++) cells.push({ num: d, out: false });
  while (cells.length % 7 !== 0) cells.push({ num: cells.length - (firstWeekday + daysInMonth) + 1, out: true });
  const calDays: CalDay[] = cells.map((c) => {
    const isToday = !c.out && c.num === todayNum;
    const when = c.out ? '' : new Date(calYear, calMonthIdx, c.num).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const evs = (!c.out && eventsByDay[c.num]) ? eventsByDay[c.num].map((e) => ({ id: e.id, label: e.label, status: t(ES[e.s].name), when, color: ES[e.s].color, chipBg: ES[e.s].chipBg, line: ES[e.s].line })) : [];
    return {
      num: c.num,
      // Today is marked by the lime tint + an olive outline; the numeral itself
      // is olive, because lime on the pale-lime cell measures 1.2:1.
      // Adjacent-month days stay ghosted, but light enough to still be seen.
      numColor: c.out ? '#a1a39e' : isToday ? ACCENT_INK : 'var(--gv-dim)',
      bg: c.out ? 'transparent' : isToday ? 'rgba(162,255,1,0.1)' : 'rgba(255,255,255,0.02)',
      border: c.out ? 'transparent' : isToday ? 'rgba(75,92,20,0.5)' : 'rgba(255,255,255,0.06)',
      events: evs,
    };
  });

  // ---- agent panel ----
  const agentSummary = brief ? composeBrief(brief, t).slice(0, 2).join(' ')
    : all.length
    ? t('I’m working through your plan — researching, drafting, and holding finished drafts for your sign-off.')
    : t('Ready to go. Queue your first topic (or flip on autopilot) and I’ll start researching and drafting right away.');
  // Real insight from the data we have (top performer / review backlog) — or null.
  // Each variant carries the action it promises: the cluster line is only shown
  // when we can actually build one (seed + domain), so the CTA is never a claim
  // the panel can't honour.
  const hub = brief?.topPost ? all.find((p) => p.id === brief!.topPost!.id) : null;
  const clusterSeed = brief?.topPost
    ? clusterSeedFromTitle(hub?.topic || brief.topPost.title)
    : '';
  const cluster = domain && brief?.topPost && clusterSeed
    ? { domainId: domain.id, seed: clusterSeed, hubTitle: brief.topPost.title }
    : null;
  const agentInsight = brief?.topPost
    ? `“${brief.topPost.title}” is your top performer with ${brief.topPost.views} read${brief.topPost.views === 1 ? '' : 's'}${cluster ? ' — grove can build a content cluster around it.' : ' — worth doubling down on in this month’s plan.'}`
    : inReview.length
    ? (inReview.length === 1
      ? t('1 draft is ready — approving keeps your publishing cadence on track.')
      : t('{n} drafts are ready — approving keeps your publishing cadence on track.', { n: inReview.length }))
    : null;
  const insightAction = !cluster && inReview.length
    ? {
        label: inReview.length === 1
          ? t('Review 1 draft →')
          : t('Review {n} drafts →', { n: inReview.length }),
        href: '/dashboard/pipeline',
      }
    : undefined;
  const flight = inPipeline.filter((p) => ['queued', 'researching', 'writing'].includes(p.status));
  const agentItems: { icon: string; title: string; detail: string; attn: boolean; action?: { label: string; href: string } }[] = [];
  if (inReview.length) agentItems.push({ icon: 'eye', title: inReview.length === 1 ? t('1 draft needs review') : t('{n} drafts need review', { n: inReview.length }), detail: t('Approve to let autopilot publish them'), attn: true, action: { label: t('Review'), href: '/dashboard/pipeline' } });
  // A cross-post channel that has stopped working is invisible everywhere else:
  // the connection still reads "Connected", and nothing would give the owner a
  // reason to open Social settings and look. `all` is newest-first, so a later
  // success clears the warning on its own once the channel is fixed.
  const brokenChannels = Object.keys(latestChannelErrors(published as any[]));
  if (brokenChannels.length) {
    const names = brokenChannels.map((c) => (c === 'x' ? 'X' : c === 'linkedin' ? t('LinkedIn') : c)).join(' and ');
    agentItems.push({
      icon: 'alert',
      title: t('{channels} cross-posting stopped', { channels: names }),
      detail: t('The last share failed — check the connection'),
      attn: true,
      action: { label: t('Fix'), href: '/dashboard/connections' },
    });
  }
  if (flight[0]) agentItems.push({ icon: 'search2', title: flight[0].status === 'writing' ? t('Drafting in your voice') : t('Researching live SERP'), detail: `“${flight[0].title ?? flight[0].topic}”`, attn: false });
  if (flight[1]) agentItems.push({ icon: 'check', title: t('Next in the queue'), detail: `“${flight[1].title ?? flight[1].topic}”`, attn: false });
  while (agentItems.length < 1) agentItems.push({ icon: 'check', title: t('All caught up'), detail: t('No drafts in flight right now'), attn: false });

  // ---- content pipeline table groups ----
  const toRow = (p: any): OvRow => {
    const s: OvRow['s'] = p.status === 'published' ? 'live' : p.status === 'review' ? 'review' : p.status === 'scheduled' ? 'publishing' : p.status === 'failed' ? 'failed' : 'writing';
    const accentIcon = s === 'publishing' || s === 'live';
    const icon = s === 'live' ? 'published' : s === 'review' ? 'eye' : s === 'failed' ? 'doc' : p.status === 'writing' ? 'pen' : 'doc';
    const reads = typeof p.reads === 'number' ? `${fmtNum(p.reads)} reads` : '';
    const meta = p.status === 'published' ? [reads].filter(Boolean).join(' · ') || 'live on your blog'
      : p.status === 'review' ? 'awaiting your approval'
      : p.status === 'scheduled' ? 'queued to publish'
      : p.status === 'failed' ? 'generation failed — retry'
      : (p.validation?.stats?.word_count ? 'draft in progress' : 'in the writer');
    return {
      id: p.id, icon, accentIcon, title: p.title ?? p.topic ?? '(untitled)', meta,
      keyword: p.topic ?? '—', words: p.validation?.stats?.word_count ? Number(p.validation.stats.word_count).toLocaleString() : '—',
      s, schedule: schedLabel(p, t),
    };
  };
  // Recent = the 5 newest posts in any state (drafting, review, scheduled,
  // published…) so the table always shows activity; the other tabs filter by stage.
  const groups: Record<string, OvRow[]> = {
    Recent: all.filter((p) => p.status !== 'archived').slice(0, 5).map(toRow),
    Pipeline: inPipeline.filter((p) => p.status !== 'review').slice(0, 5).map(toRow),
    'In review': inReview.slice(0, 5).map(toRow),
    Published: published.slice(0, 5).map(toRow),
  };

  // ---- channels (real cross-post state of the latest published post) ----
  //
  // A FAILED share is also a record, so testing the key for truthiness reported
  // a dead channel as a green "Posted" — the one state worse than saying
  // nothing, because it tells the owner cross-posting is working while their
  // token is revoked. shareOutcome demands an id (or a 2xx) before it says so.
  const latestPub = published[0];
  const pubSocial = (latestPub?.social_published ?? {}) as Record<string, ShareRecord>;
  const chState = (key: string) => {
    switch (shareOutcome(pubSocial[key])) {
      case 'posted': return { state: 'Posted', color: ACCENT_INK, dot: ACCENT_INK };
      case 'dry_run': return { state: t('Dry run'), color: 'var(--gv-dim)', dot: SAGE_DOT };
      case 'failed': return { state: t('Failed'), color: 'var(--gv-red-text)', dot: 'var(--gv-red)' };
      default: return domain?.auto_social
        ? { state: t('Queued'), color: 'var(--gv-dim)', dot: SAGE_DOT }
        : { state: t('Off'), color: 'var(--gv-faint)', dot: 'var(--gv-fainter)' };
    }
  };
  const channels = latestPub
    ? [
        { name: t('Blog post'), dot: ACCENT_INK, color: ACCENT_INK, state: t('Published') },
        { name: t('X thread'), ...chState('x') },
        { name: t('LinkedIn'), ...chState('linkedin') },
      ]
    : [];

  // ---- top queries (real Search Console data; empty until GSC is connected) ----
  const topQueries = (gscVis?.topQueries ?? [])
    .slice(0, 5)
    .map((q) => ({ term: q.query, pos: Math.round(q.position), clicks: q.clicks }));

  // ---- recent activity (from real posts, newest first) ----
  const activityRows: { text: string; time: string; dot: string; ring: string }[] = [];
  for (const p of all.slice(0, 8)) {
    if (p.status === 'published' && p.published_at) {
      activityRows.push({ text: `Published “${(p.title ?? p.topic ?? '').slice(0, 38)}…”`, time: relTime(p.published_at, t), dot: ACCENT_INK, ring: 'rgba(75,92,20,0.28)' });
    } else if (p.status === 'review') {
      activityRows.push({ text: `Draft ready for review · “${(p.title ?? p.topic ?? '').slice(0, 30)}”`, time: relTime(p.created_at, t), dot: 'var(--gv-amber)', ring: 'rgba(255,255,255,0.3)' });
    } else if (['writing', 'researching', 'queued'].includes(p.status)) {
      activityRows.push({ text: `Started “${(p.title ?? p.topic ?? '').slice(0, 34)}”`, time: relTime(p.created_at, t), dot: 'var(--gv-sky)', ring: 'rgba(255,255,255,0.3)' });
    }
    if (activityRows.length >= 5) break;
  }
  if (activityRows.length === 0) {
    activityRows.push({ text: t('Your agent is ready — queue a topic to begin'), time: t('now'), dot: SAGE_DOT, ring: 'rgba(124,136,128,0.3)' });
  }

  const shippedRecently = brief?.publishedThisWeek ?? published.length;

  return (
    <>
      <DashHeader title={t('Overview')} subtitle={`${domain?.hostname ?? 'grove.ai'} · ${domain?.auto_publish ? 'autopilot active' : 'manual mode'}`} />

      <div className="gv-body" style={{ maxWidth: 1680 }}>
        {/* search — relocated out of the nav bar. The recent posts this page
            already loaded seed instant local matches; the bar queries the full
            archive over /api/posts/search as you type. */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <DashSearch seed={searchSeed} />
        </div>
        {/* greeting */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 22 }}>
          <div>
            {/* The one big title on the dashboard's home page — GT Walsheim,
                matching every other page's single hero title. Weight 500,
                not 700: Walsheim only ships that one weight. */}
            <h1 style={{ fontSize: 26, fontWeight: 500, letterSpacing: '-0.025em', margin: 0, fontFamily: "'GT Walsheim', 'Inter', sans-serif" }}>{greeting(t)}</h1>
            <p style={{ fontSize: 14, color: 'var(--gv-dim)', margin: '6px 0 0' }}>
              {shippedRecently > 0
                ? <>{t('grove shipped')} <span style={{ color: 'var(--gv-ink)', fontWeight: 600 }}>{shippedRecently} post{shippedRecently === 1 ? '' : 's'}</span> {t('this week.')}{inReview.length ? <> {inReview.length} {inReview.length === 1 ? 'draft is' : 'drafts are'} waiting on you.</> : ' Everything is on schedule.'}</>
                : <>{t('Your agent is running. Queue a topic and the pipeline starts immediately.')}</>}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 9 }}>
            <Link href="/dashboard/pipeline" className="gv-ghost" style={{ border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.02)', color: 'var(--gv-soft)', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, padding: '10px 16px', borderRadius: 10, cursor: 'pointer', textDecoration: 'none' }}>Review queue ({inReview.length})</Link>
            <Link href="/dashboard/write" className="gv-btn" style={{ border: 'none', background: 'var(--gv-ink)', color: 'var(--gv-on-accent)', fontFamily: 'inherit', fontSize: 13, fontWeight: 700, padding: '10px 18px', borderRadius: 10, cursor: 'pointer', textDecoration: 'none' }}>{t('Write')}</Link>
          </div>
        </div>

        {/* Free / lapsed: the locked preview pipeline sits up top, above the
            (empty) real stats — real, personalized bait that routes to billing. */}
        {freePost && freePost.domain_id === domain?.id && (
          <div className="gv-card" style={{ background: 'var(--gv-card)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '16px 20px', marginBottom: 14, fontSize: 14, color: 'var(--gv-soft)', lineHeight: 1.6 }}>
            {freePost.used_at && all.some((p: any) => p.id === freePost.post_id && ['review', 'scheduled', 'published'].includes(p.status))
              ? <>{t('Your free first article is ready.')} <Link href="/dashboard/pipeline" style={{ color: ACCENT_INK, textDecoration: 'underline' }}>{t('Read it in the review queue')}</Link></>
              : t('Grove is writing your free first article for this site. It usually appears in the review queue within an hour, and no card is needed.')}
          </div>
        )}

        {!entitled && <GhostPipeline domainId={domain?.id} hostname={domain?.hostname ?? 'your site'} />}

        {/* stat cards */}
        <div className="gv-grid4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 14 }}>
          {stats.map((s, i) => (
            <div key={i} className="gv-card" style={{ background: 'var(--gv-card)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, color: 'var(--gv-dim)', fontSize: 12.5 }}>
                <span style={{ display: 'flex', color: SAGE }}><Icon name={s.icon} /></span>{s.label}
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 9, marginTop: 14 }}>
                <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1 }}>{s.value}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 600, color: s.deltaColor, paddingBottom: 3 }}>{s.delta}</span>
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--gv-faint)', marginTop: 8 }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* calendar + agent */}
        <div className="gv-2col-wide" style={{ display: 'grid', gridTemplateColumns: '1.85fr 1fr', gap: 14, marginBottom: 14 }}>
          {/* publishing calendar */}
          <div className="gv-card" style={{ background: 'var(--gv-card)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '22px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.01em' }}>{t('Publishing calendar')}</div>
                <div style={{ fontSize: 12.5, color: 'var(--gv-faint)', marginTop: 3 }}>{t('When each post goes live, and where it is now')}</div>
              </div>
              <Link href="/dashboard/calendar" style={{ fontSize: 12.5, color: 'var(--gv-dim)', textDecoration: 'none', fontWeight: 600 }}>{t('Open calendar →')}</Link>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, margin: '16px 0 14px' }}>
              {calLegend.map((l) => (
                <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, color: 'var(--gv-dim)' }}>
                  <span style={{ width: 18, height: 10, borderRadius: 3, background: 'transparent', borderStyle: l.line, borderWidth: l.line === 'double' ? 3 : 2, borderColor: l.color }} />{l.label}
                </div>
              ))}
              <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 600 }}>{calMonth}</span>
            </div>

            <OverviewCalendar days={calDays} />
          </div>

          {/* agent panel — stretches to the calendar's height (the grid row
              sets it), so the two cards in this row bottom out together. The
              "ask" buttons are pushed to the bottom with margin-top:auto so the
              slack lands as breathing room, not a ragged edge. */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="gv-card" style={{ background: 'var(--gv-card)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '20px 22px', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 30, height: 30, borderRadius: 9, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gv-ink)' }}><Icon name="leaf" /></span>
                  <div style={{ lineHeight: 1.2 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{t('Your marketing agent')}</div>
                    <div style={{ fontSize: 11, color: 'var(--gv-faint)' }}>{t('autonomous · loop running')}</div>
                  </div>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, color: SAGE, fontWeight: 600 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: ACCENT_INK, animation: 'gvPulse 1.8s ease-in-out infinite' }} />working
                </span>
              </div>

              <div style={{ fontSize: 13, color: 'var(--gv-soft)', lineHeight: 1.6, margin: '16px 0 16px' }}>{agentSummary}</div>

              <div style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gv-fainter)', marginBottom: 9 }}>{t('Working on now')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {agentItems.map((a, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px', borderRadius: 10, background: a.attn ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.025)', border: `1px solid ${a.attn ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.06)'}` }}>
                    <span style={{ display: 'flex', color: a.attn ? 'var(--gv-amber)' : SAGE, flexShrink: 0, marginTop: 1 }}><Icon name={a.icon} /></span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ display: 'block', fontSize: 12.5, fontWeight: 600, color: 'var(--gv-ink)' }}>{a.title}</span>
                      {/* attn rows sit on a darker ink tint (0.1 vs 0.025 alpha),
                          which pulls --gv-faint below AA there — --gv-soft covers it. */}
                      <span style={{ display: 'block', fontSize: 11.5, color: a.attn ? 'var(--gv-soft)' : 'var(--gv-faint)', marginTop: 1, lineHeight: 1.4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.detail}</span>
                    </span>
                    {a.action && (
                      <Link href={a.action.href} className="gv-btn" style={{ border: '1px solid rgba(255,255,255,0.16)', background: 'rgba(255,255,255,0.06)', color: 'var(--gv-ink)', fontFamily: 'inherit', fontSize: 11.5, fontWeight: 600, padding: '5px 11px', borderRadius: 8, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0, textDecoration: 'none' }}>{a.action.label}</Link>
                    )}
                  </div>
                ))}
              </div>

              {agentInsight && (
                <AgentInsight text={agentInsight} cluster={cluster} action={insightAction} />
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 16, flexWrap: 'wrap' }}>
                <AskAgent prompt="Why is this month lacking new viewers?" label="Ask about my numbers" light />
                <AskAgent prompt="Improve my low-CTR titles" label="Fix weak titles" light />
              </div>
            </div>
          </div>
        </div>

        {/* content pipeline table */}
        <OverviewPipeline groups={groups} />

        {/* bottom row */}
        <div className="gv-grid3" style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 1fr', gap: 14 }}>
          {/* channels */}
          <div className="gv-card" style={{ background: 'var(--gv-card)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '20px 22px' }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{t('Cross-post queue')}</div>
            <div style={{ fontSize: 12, color: 'var(--gv-faint)', marginBottom: 18 }}>{t('One brief, every channel')}</div>
            {channels.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--gv-faint)', lineHeight: 1.6 }}>
                {t('Once your first post publishes, its X / LinkedIn variants show up here.')}{' '}
                <Link href="/dashboard/connections" style={{ color: 'var(--gv-dim)', textDecoration: 'underline' }}>{t('Connect channels →')}</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {channels.map((c) => (
                  <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 13px', borderRadius: 11, background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: c.dot }} />
                    <span style={{ fontSize: 13, color: 'var(--gv-soft)' }}>{c.name}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, color: c.color }}>{c.state}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* top movers */}
          <div className="gv-card" style={{ background: 'var(--gv-card)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{t('Top queries')}</div>
              <span style={{ fontSize: 11.5, color: 'var(--gv-faint)' }}>{t('position · clicks')}</span>
            </div>
            {topQueries.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--gv-faint)', lineHeight: 1.6 }}>
                {t('The search queries you rank for appear here once Search Console is connected.')}{' '}
                <Link href="/dashboard/analytics" style={{ color: 'var(--gv-dim)', textDecoration: 'underline' }}>{t('Connect Search Console →')}</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {topQueries.map((k) => (
                  <div key={k.term} className="gv-row" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 10px', borderRadius: 9, transition: 'background .15s' }}>
                    <span style={{ fontSize: 13, color: 'var(--gv-soft)', flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{k.term}</span>
                    <span style={{ fontSize: 12, color: 'var(--gv-faint)', fontVariantNumeric: 'tabular-nums' }}>#{k.pos}</span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: ACCENT_INK, width: 52, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{k.clicks}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* activity */}
          <div className="gv-card" style={{ background: 'var(--gv-card)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 18, padding: '20px 22px' }}>
            <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 18 }}>{t('Recent activity')}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {activityRows.map((a, i) => (
                <div key={i} style={{ display: 'flex', gap: 13, paddingBottom: 16 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: a.dot, border: '2px solid var(--gv-card)', boxShadow: `0 0 0 1px ${a.ring}` }} />
                    {i < activityRows.length - 1 && <span style={{ flex: 1, width: 1, background: 'rgba(255,255,255,0.08)', marginTop: 4 }} />}
                  </div>
                  <div style={{ marginTop: -3 }}>
                    <div style={{ fontSize: 12.5, color: 'var(--gv-soft)', lineHeight: 1.45 }}>{a.text}</div>
                    <div style={{ fontSize: 11, color: 'var(--gv-fainter)', marginTop: 3 }}>{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
