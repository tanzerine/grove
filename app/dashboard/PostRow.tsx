'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import LocalTime from './LocalTime';
import Icon from './gv-icons';
import { useT } from './i18n';

const ACCENT = 'var(--gv-accent)';
const ACCENT_INK = 'var(--gv-accent-ink)';

// posts in-flight > STUCK_MIN minutes are almost certainly stuck
// (Vercel function ceiling is 300s; if it's been > 3 min something died)
const STUCK_MIN = 3;
const IN_FLIGHT = new Set(['queued', 'researching', 'writing']);

// icon + accent treatment per status
function visuals(status: string, stuck: boolean) {
  if (stuck || status === 'failed') return { icon: 'alert', accent: false, danger: true };
  if (status === 'published') return { icon: 'globe', accent: true, danger: false };
  if (status === 'review') return { icon: 'eye', accent: false, danger: false };
  if (status === 'scheduled') return { icon: 'doc', accent: false, danger: false };
  if (status === 'writing') return { icon: 'pen', accent: true, danger: false };
  return { icon: 'search2', accent: true, danger: false };
}

/* `blogBase` is the article's reader-facing home, already resolved by the
   server through lib/seo (customer's own base when they have one, /b/{slug}
   otherwise). It arrives pre-built rather than as a blog_slug this component
   interpolates, because only the server has the domain row the precedence
   depends on — the old blogSlug prop could only ever produce the mirror URL. */
export default function PostRow({ p, score, blogBase }: { p: any; score?: { overall: number; action: string } | null; blogBase?: string | null }) {
  const t = useT();
  const r = useRouter();
  const [busy, setBusy] = useState<null | 'retry' | 'delete' | 'regen' | 'approve'>(null);
  const errorMsg = p.status === 'failed' ? (p.validation?.error ?? t('Unknown error')) : null;
  const failedAt = p.validation?.failed_at;

  const ageMin = (Date.now() - new Date(p.created_at).getTime()) / 60_000;
  const stuck = IN_FLIGHT.has(p.status) && ageMin > STUCK_MIN;
  const v = visuals(p.status, stuck);

  const STEP_LABELS: Record<string, string> = {
    site_profile: t('Crawling your site…'),
    research: t('Searching the web…'),
    topic_refiner: t('Picking an angle…'),
    writer: t('Drafting the article…'),
    persist: t('Saving draft…'),
    cover_image: t('Finding cover image…'),
  };
  const log = (p.generation_log ?? []) as { step: string; event: string; message?: string }[];
  const latest = log.length ? log[log.length - 1] : null;
  const currentStep = IN_FLIGHT.has(p.status) && latest && latest.event === 'start'
    ? STEP_LABELS[latest.step] ?? latest.step : null;
  const inFlight = IN_FLIGHT.has(p.status) && !stuck;

  async function retry() {
    if (busy) return; setBusy('retry');
    const res = await fetch(`/api/posts/${p.id}/retry`, { method: 'POST' });
    setBusy(null);
    if (!res.ok) { const j = await res.json().catch(() => ({})); alert(`Retry failed: ${j.error ?? 'unknown'}`); }
    r.refresh();
  }
  async function del() {
    if (busy) return; if (!confirm(t('Delete this post?'))) return; setBusy('delete');
    await fetch(`/api/posts/${p.id}`, { method: 'DELETE' }); setBusy(null); r.refresh();
  }
  async function regenerate() {
    if (busy) return; if (!confirm(t('Rewrite this article from scratch? This replaces the current draft.'))) return; setBusy('regen');
    // mode:'fresh' is what makes this a rewrite — without it the pipeline
    // reuses the persisted draft and re-scores the same words (see regrade).
    const res = await fetch(`/api/posts/${p.id}/retry`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ mode: 'fresh' }),
    });
    setBusy(null);
    if (!res.ok) { const j = await res.json().catch(() => ({})); alert(`Regenerate failed: ${j.error ?? 'unknown'}`); }
    r.refresh();
  }
  // Re-run only the quality check. The pipeline reuses the persisted research +
  // draft (reuseDraft), so this re-grades the SAME article — no re-drafting —
  // which is the right recovery when the manager hit a transient error.
  async function regrade() {
    if (busy) return; setBusy('regen');
    const res = await fetch(`/api/posts/${p.id}/retry`, { method: 'POST' });
    setBusy(null);
    if (!res.ok) { const j = await res.json().catch(() => ({})); alert(`Re-run failed: ${j.error ?? 'unknown'}`); }
    r.refresh();
  }
  async function approve() {
    if (busy) return; setBusy('approve');
    await fetch(`/api/posts/${p.id}/approve`, { method: 'POST' }); setBusy(null); r.refresh();
  }

  // Text, not a fill — ACCENT_INK not ACCENT (raw lime is ~1.1:1 on white).
  const scoreColor = !score ? 'var(--gv-faint)' : score.overall >= 70 ? ACCENT_INK : score.overall >= 40 ? 'var(--gv-amber)' : 'var(--gv-red)';
  const metaColor = v.danger ? 'var(--gv-red-soft)' : 'var(--gv-dim)';

  // A post that reached a post-manager stage but has no evaluation means the
  // gate didn't run — that's WHY it's held for review, so make it legible
  // instead of showing a blank where a score goes. Distinguish a hard failure
  // (the manager step errored, e.g. a transient provider blip) from a benign
  // "never graded": the former is retryable and worth flagging louder.
  const mgrEvents = ((p.generation_log ?? []) as { step: string; event: string }[]).filter((e) => e.step === 'manager');
  const managerFailed = mgrEvents.length > 0 && mgrEvents[mgrEvents.length - 1].event === 'fail';
  const ungraded = !score && ['review', 'scheduled', 'published'].includes(p.status);
  // review posts held only because grading didn't complete → offer a cheap
  // re-grade instead of the scary "rewrite from scratch" regenerate.
  const needsRegrade = p.status === 'review' && ungraded;

  const showRetry = p.status === 'failed' || stuck;
  const showDelete = p.status === 'failed' || stuck;
  const showRegen = ['review', 'scheduled', 'published'].includes(p.status) && !needsRegrade;

  const meta: React.ReactNode =
    p.status === 'published' ? <>Live{p.published_at ? <> · <LocalTime iso={p.published_at} withTime={false} /></> : ''}{typeof p.reads === 'number' ? ` · ${p.reads} reads` : ''}</> :
    p.status === 'scheduled' ? (p.scheduled_at ? <>{t('Publishes')} <LocalTime iso={p.scheduled_at} /></> : 'Scheduled') :
    p.status === 'review' ? <>{p.validation?.stats?.word_count ?? '—'} words · ready for you</> :
    p.status === 'retired' ? (p.redirect_to ? `Merged into /${p.redirect_to}` : 'Retired') :
    stuck ? `Stuck at ${p.status} for ${Math.round(ageMin)}m — click Retry` :
    p.status === 'failed' ? `Failed${failedAt ? ` at ${failedAt}` : ''}: ${String(errorMsg).slice(0, 60)}` :
    currentStep ? currentStep :
    p.status === 'writing' ? 'Drafting…' : p.status === 'researching' ? t('Gathering sources…') : (p.topic ?? t('Queued'));

  const btn = (label: string, onClick: () => void, primary = false, key?: string) => (
    <button key={key} className="gv-btn" onClick={onClick} disabled={!!busy}
      style={{ border: `1px solid ${primary ? ACCENT : 'rgba(255,255,255,0.12)'}`, background: primary ? ACCENT : 'rgba(255,255,255,0.03)', color: primary ? 'var(--gv-on-accent)' : 'var(--gv-soft)', fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, padding: '7px 15px', borderRadius: 9, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
      {label}
    </button>
  );

  return (
    <div className="gv-prow" style={{ background: 'var(--gv-card)', border: '1px solid var(--gv-line)', borderRadius: 14, padding: '14px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
        <span style={{ width: 38, height: 38, borderRadius: 10, background: v.accent ? 'rgba(162,255,1,0.1)' : 'rgba(255,255,255,0.04)', border: `1px solid ${v.accent ? 'rgba(162,255,1,0.2)' : 'var(--gv-line)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: v.danger ? 'var(--gv-red)' : v.accent ? ACCENT_INK : 'var(--gv-dim)', flexShrink: 0 }}>
          <Icon name={v.icon} size={18} />
        </span>
        <Link href={`/dashboard/posts/${p.id}`} style={{ flex: 1, minWidth: 0, textDecoration: 'none', color: 'inherit' }}>
          <div style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingRight: 8 }}>{p.title ?? p.topic ?? '(no title yet)'}</div>
          <div style={{ fontSize: 12, color: metaColor, marginTop: 3, display: 'flex', alignItems: 'center', gap: 6 }}>
            {inFlight && <span style={{ width: 6, height: 6, borderRadius: '50%', background: ACCENT_INK, flexShrink: 0, animation: 'gvPulse 1.8s ease-in-out infinite' }} />}
            {meta}
          </div>
        </Link>

        {score ? (
          <span title={t('Manager quality score · last decision: {action}', { action: score.action })} style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2, flexShrink: 0, fontVariantNumeric: 'tabular-nums', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '4px 9px' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: scoreColor }}>{score.overall}</span>
            <span style={{ fontSize: 9, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gv-fainter)' }}>score</span>
          </span>
        ) : managerFailed ? (
          <span title={t("The quality check hit an error (often a temporary provider outage) and didn't finish. Your draft is safe — use “Re-run check” to grade it.")} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0, border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.08)', borderRadius: 8, padding: '4px 9px' }}>
            <span style={{ color: 'var(--gv-amber)', display: 'flex' }}><Icon name="alert" size={11} /></span>
            <span style={{ fontSize: 9.5, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gv-amber)' }}>{t('grading failed')}</span>
          </span>
        ) : ungraded ? (
          <span title={t("No quality score — the manager's evaluation didn't run for this draft. It's held for your review by default.")} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, flexShrink: 0, border: '1px dashed rgba(255,255,255,0.16)', borderRadius: 8, padding: '4px 9px' }}>
            <Icon name="alert" size={11} />
            <span style={{ fontSize: 9.5, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--gv-faint)' }}>ungraded</span>
          </span>
        ) : null}

        <div className="pactions" style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
          {p.status === 'review' && btn(busy === 'approve' ? '…' : t('Approve'), approve, true, 'a')}
          {needsRegrade && btn(busy === 'regen' ? '…' : t('Re-run check'), regrade, false, 'rg')}
          {showRetry && btn(busy === 'retry' ? t('Retrying…') : t('Retry'), retry, true, 'r')}
          {showRegen && btn(busy === 'regen' ? '…' : t('Regenerate'), regenerate, false, 'g')}
          {showDelete && btn(busy === 'delete' ? '…' : t('Delete'), del, false, 'd')}
          {p.status === 'published' && blogBase && p.slug && (
            <a className="gv-btn" href={`${blogBase}/${p.slug}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}
              style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.03)', color: 'var(--gv-soft)', fontSize: 12.5, fontWeight: 600, padding: '7px 15px', borderRadius: 9, textDecoration: 'none', whiteSpace: 'nowrap' }}>{t('View ↗')}</a>
          )}
        </div>
      </div>

      {inFlight && (
        <div style={{ marginTop: 13 }}>
          <div style={{ position: 'relative', height: 3, borderRadius: 99, background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <span style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '40%', borderRadius: 99, background: ACCENT, opacity: 0.55, animation: 'gvIndet 1.6s ease-in-out infinite' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginTop: 10 }}>
            <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center', flexShrink: 0 }}>
              <span className="gv-think" />
              <span className="gv-think" style={{ animationDelay: '.15s' }} />
              <span className="gv-think" style={{ animationDelay: '.3s' }} />
            </span>
            <span style={{ fontSize: 12.5, color: 'var(--gv-soft)', fontWeight: 500, flex: '1 1 auto', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {currentStep ?? (p.status === 'writing' ? t('Drafting the article…') : p.status === 'researching' ? t('Researching live SERP…') : t('Working…'))}
            </span>
            <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--gv-fainter)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
              {p.status === 'researching' || p.status === 'queued' ? 'research' : 'draft'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
