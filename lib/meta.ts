/**
 * Meta-description selection. The model usually returns a meta_description, but
 * when it's missing or too thin we want a strong fallback — and we always want
 * to cap length so Google doesn't truncate mid-word. The best standalone line
 * an article already has is its first Key Takeaway, so we reach for that before
 * the brief's promise or the opening paragraph.
 *
 * Pure (reads only its inputs) so it's easy to unit-test.
 */
import { extractTakeaways } from './takeaways';

const MAX = 160;

function clean(s?: string | null): string {
  return (s ?? '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // links → text
    .replace(/[*_`#>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** A cut shorter than this reads as a fragment, so a sentence boundary
 *  before it is not used — the word-boundary cut with an ellipsis wins. */
const MIN_SENTENCE = 70;

/**
 * Longest run of whole sentences in `s` that fits in `max`, or '' when none is
 * at least MIN_SENTENCE long. Handles Latin (. ! ?) and CJK (。！？) stops.
 */
function wholeSentences(s: string, max = MAX): string {
  const head = s.slice(0, max + 1);
  let best = '';
  const re = /[.!?。！？](?=\s|$)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(head))) {
    const cut = head.slice(0, m.index + 1).trim();
    if (cut.length <= max) best = cut;
  }
  return best.length >= MIN_SENTENCE ? best : '';
}

/**
 * Cap at MAX. Prefer ending on a full sentence: 57 of grove's own 65 published
 * posts shipped a description that stopped mid-clause with "…", which is what
 * a searcher reads in the result before deciding whether to click.
 */
function cap(s: string): string {
  if (s.length <= MAX) return s;
  const whole = wholeSentences(s);
  if (whole) return whole;
  return s.slice(0, MAX - 1).replace(/\s+\S*$/, '').trimEnd() + '…';
}

/** A complete standalone line from the body that fits uncut, or ''. */
function fittingTakeaway(body?: string | null): string {
  for (const t of extractTakeaways(body ?? '')) {
    const c = clean(t);
    if (c.length >= 50 && c.length <= MAX) return c;
  }
  return '';
}

/**
 * Cap a post title at a word boundary. Titles are stored verbatim as the H1 and
 * <title>, so a hard character slice ships mid-word truncations ("…Designers
 * Swi") to the live blog — 10 of the first 28 published posts did exactly that.
 * The limit is a runaway guard, not a display target (Google truncates long
 * titles visually on its own); at 140 it should almost never fire.
 */
export function capTitle(s: string, max = 140): string {
  const t = (s ?? '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max).replace(/\s+\S*$/, '').trimEnd();
  return (cut || t.slice(0, max).trimEnd()) + '…';
}

export function deriveMetaDescription(opts: {
  modelMeta?: string | null;
  body?: string | null;
  promise?: string | null;
}): string {
  const m = clean(opts.modelMeta);
  if (m.length >= 50) {
    // Model gave us a usable description. If it only fits by being cut
    // mid-clause, a whole Key Takeaway is the better snippet.
    if (m.length <= MAX) return m;
    return wholeSentences(m) || fittingTakeaway(opts.body) || cap(m);
  }

  // too short / empty → build from the strongest standalone line available
  const takeaway = clean(extractTakeaways(opts.body ?? '')[0]);
  const promise = clean(opts.promise);
  const firstPara = clean(
    (opts.body ?? '').split('\n').find((l) => {
      const t = l.trim();
      return !!t && !t.startsWith('#') && !t.startsWith('>') && !/^(\*\*|__)?key takeaways/i.test(t);
    }) ?? '',
  );
  return cap(takeaway || promise || firstPara || m);
}

/**
 * Repair a STORED description that an earlier cap() truncated mid-clause
 * (ends in "…"). The original text is gone, so: keep its whole sentences if
 * they say enough, else use a Key Takeaway that fits uncut, else leave it.
 * Returns the input unchanged when it isn't truncated.
 */
export function repairMetaDescription(stored: string | null | undefined, body?: string | null): string {
  const s = (stored ?? '').trim();
  if (!s.endsWith('…')) return s;
  return wholeSentences(s.slice(0, -1)) || fittingTakeaway(body) || s;
}
