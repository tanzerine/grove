/**
 * Contextual in-body internal links — the part of SEO interlinking the
 * "Keep reading" block can't do.
 *
 * At render time we scan the article body for phrases that match a sibling
 * post's title and turn the first clean occurrence into a markdown link.
 * Render time (not persist time) on purpose: every already-published post
 * benefits immediately, and links keep appearing as the blog grows.
 *
 * Safety rules — we never touch:
 *   - fenced code blocks, headings, blockquotes, table rows
 *   - text inside existing links/images
 *   - posts the body already links to
 * and we add at most `maxLinks` per article, one per target.
 */
import { STOP } from './related-posts';

export type LinkTarget = { slug: string; title: string | null };

const tokenize = (s: string) =>
  s.toLowerCase().split(/[\s,.;:!?()[\]{}"'`~/\\|—–\-·]+/).map((t) => t.trim()).filter(Boolean);

/**
 * Candidate phrases from a title: contiguous runs of non-stopword tokens,
 * expanded into sub-phrases (longest first). "How to Brew Filter Coffee"
 * → ["brew filter coffee", "brew filter", "filter coffee"].
 */
export function keyphrases(title: string | null | undefined): string[] {
  if (!title) return [];
  const runs: string[][] = [];
  let cur: string[] = [];
  for (const t of tokenize(title)) {
    if (STOP.has(t) || /^\d+$/.test(t)) {
      if (cur.length) runs.push(cur);
      cur = [];
    } else {
      cur.push(t);
    }
  }
  if (cur.length) runs.push(cur);

  const phrases = new Set<string>();
  for (const run of runs) {
    for (let len = run.length; len >= 2; len--) {
      for (let i = 0; i + len <= run.length; i++) {
        phrases.add(run.slice(i, i + len).join(' '));
      }
    }
    // single CJK tokens carry a whole word ("보관법") — allow when long enough
    if (run.length === 1 && run[0].length >= 4) phrases.add(run[0]);
  }
  return Array.from(phrases).sort((a, b) => b.length - a.length);
}

const isWordChar = (c: string | undefined) => !!c && /[a-z0-9가-힣぀-ヿ一-鿿]/i.test(c);

/** Find a phrase occurrence at word boundaries, outside protected spans
 *  (existing links/images, inline code). Skips protected occurrences and
 *  keeps searching — a mention inside `code` must not block a clean prose
 *  mention later on the same line. */
function findInSegment(line: string, phrase: string, spans: Array<[number, number]>): number {
  const hay = line.toLowerCase();
  let from = 0;
  while (true) {
    const i = hay.indexOf(phrase, from);
    if (i === -1) return -1;
    const ok = !isWordChar(line[i - 1]) && !isWordChar(line[i + phrase.length]);
    if (ok && !insideAny(i, phrase.length, spans)) return i;
    from = i + 1;
  }
}

// spans we must not link inside: existing links/images ![alt](url) / [text](url)
// and inline code `...` (a phrase in code would render as literal brackets).
const LINK_SPAN = /!?\[[^\]]*\]\([^)]*\)|`[^`\n]*`/g;

function linkSpans(line: string): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  for (const m of line.matchAll(LINK_SPAN)) spans.push([m.index!, m.index! + m[0].length]);
  return spans;
}

const insideAny = (i: number, len: number, spans: Array<[number, number]>) =>
  spans.some(([a, b]) => i < b && i + len > a);

export function injectInternalLinks(
  bodyMd: string,
  targets: LinkTarget[],
  basePath: string,
  maxLinks = 3,
): { body: string; added: Array<{ slug: string; phrase: string }> } {
  const added: Array<{ slug: string; phrase: string }> = [];
  if (!bodyMd || !targets.length) return { body: bodyMd, added };

  const lines = bodyMd.split('\n');
  const candidates = targets
    .filter((t) => t.slug && t.title && !bodyMd.includes(`/${t.slug})`))
    .map((t) => ({ slug: t.slug, phrases: keyphrases(t.title) }))
    .filter((t) => t.phrases.length);

  let inFence = false;
  for (let li = 0; li < lines.length && added.length < maxLinks; li++) {
    const line = lines[li];
    if (/^\s*```/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    if (/^\s*(#|>|\||!\[)/.test(line)) continue;     // heading / quote / table / image line
    if (!line.trim()) continue;

    const spans = linkSpans(line);
    for (const cand of candidates) {
      if (added.length >= maxLinks) break;
      if (added.some((a) => a.slug === cand.slug)) continue;
      for (const phrase of cand.phrases) {
        const idx = findInSegment(line, phrase, spans);
        if (idx === -1) continue;
        const original = line.slice(idx, idx + phrase.length);
        lines[li] =
          line.slice(0, idx) +
          `[${original}](${basePath}/${cand.slug})` +
          line.slice(idx + phrase.length);
        added.push({ slug: cand.slug, phrase: original });
        break;
      }
      if (added.some((a) => a.slug === cand.slug)) break; // line changed; re-evaluate next line
    }
  }

  return { body: lines.join('\n'), added };
}

// ── repair of links the writer invented ────────────────────────────────────
//
// The writer (and later in-place rewrites) sometimes link a sibling post by an
// address it made up: a shortened slug, or the right slug without the blog
// base. Those render as 404s, and Search Console reported them for
// trygroveai.com on 2026-12-14. Nothing checks a link's target before it
// ships, so this runs at render time, next to injectInternalLinks, and fixes
// every published post — whichever step wrote the bad link.
//
// Rules, from safest to most decisive:
//   - only links that point at this blog are touched: root-relative paths,
//     and absolute URLs on one of `ownOrigins` or the blog base's own origin;
//   - a link that names a real post (with or without the blog base) is
//     rewritten to `${basePath}/${slug}`;
//   - otherwise it is matched to a post by its slug's words (a cut-short slug,
//     or every significant word found in one post's slug);
//   - a link under the blog base that matches nothing is a guaranteed 404, so
//     it is unlinked and its text kept. A root-level path that matches nothing
//     is left alone: on a customer's own host it may be one of their pages.

const MD_LINK = /(!?)\[([^\]\n]*)\]\(([^)\s]+)((?:\s+"[^"\n]*")?)\)/g;

const slugWords = (s: string) =>
  s.toLowerCase().split(/[^a-z0-9가-힣぀-ヿ一-鿿]+/).filter((t) => t && !STOP.has(t) && !/^\d+$/.test(t));

/** "cite" matches "cited", "rubric" matches "rubric"; short words must be equal. */
const wordMatches = (a: string, b: string) =>
  a === b || (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a)));

/**
 * The real post a made-up slug most likely meant, or null.
 * `targets` order breaks ties (callers pass newest first).
 */
export function resolveSlug(candidate: string, targets: LinkTarget[]): string | null {
  const c = candidate.toLowerCase().replace(/^\/+|\/+$/g, '');
  if (!c || c.includes('/')) return null;
  const slugs = targets.map((t) => t.slug).filter(Boolean);
  if (slugs.includes(c)) return c;

  // a cut-short slug: exactly one post begins with it
  const prefixed = slugs.filter((s) => s.startsWith(`${c}-`));
  if (prefixed.length === 1) return prefixed[0];

  // every significant word of the made-up slug appears in one post's slug;
  // the post with the fewest extra words wins
  const want = slugWords(c);
  if (want.length < 2) return null;
  let best: { slug: string; extra: number } | null = null;
  for (const s of slugs) {
    const have = slugWords(s);
    if (!want.every((w) => have.some((h) => wordMatches(w, h)))) continue;
    const extra = have.length - want.length;
    if (!best || extra < best.extra) best = { slug: s, extra };
  }
  return best?.slug ?? null;
}

function splitHref(href: string): { path: string; tail: string } {
  const i = href.search(/[?#]/);
  return i === -1 ? { path: href, tail: '' } : { path: href.slice(0, i), tail: href.slice(i) };
}

function originOf(u: string): string | null {
  try { return new URL(u).origin.toLowerCase(); } catch { return null; }
}

export function repairInternalLinks(
  bodyMd: string,
  targets: LinkTarget[],
  basePath: string,
  ownOrigins: string[] = [],
): { body: string; fixed: Array<{ from: string; to: string | null }> } {
  const fixed: Array<{ from: string; to: string | null }> = [];
  if (!bodyMd || !targets.length) return { body: bodyMd, fixed };

  const baseOrigin = originOf(basePath);
  const basePathname = (baseOrigin ? new URL(basePath).pathname : basePath).replace(/\/+$/, '');
  const origins = new Set(
    [...ownOrigins.map(originOf), baseOrigin]
      .filter((o): o is string => !!o)
      .flatMap((o) => [o, o.replace('://www.', '://'), o.replace('://', '://www.')]),
  );

  /** The link's path on this blog's own site, or null if it points elsewhere. */
  const ownPath = (href: string): string | null => {
    if (href.startsWith('/') && !href.startsWith('//')) return href;
    const o = originOf(href);
    if (!o || !origins.has(o)) return null;
    // absolute on our origin: keep the path; a root-relative base can't be
    // assumed for a different origin than the blog's own
    return new URL(href).pathname;
  };

  let inFence = false;
  const lines = bodyMd.split('\n').map((line) => {
    if (/^\s*```/.test(line)) { inFence = !inFence; return line; }
    if (inFence) return line;
    return line.replace(MD_LINK, (whole, bang: string, text: string, href: string, title: string) => {
      if (bang) return whole; // images
      const { path: rawPath, tail } = splitHref(href);
      const path = ownPath(rawPath)?.replace(/\/+$/, '');
      if (!path) return whole;

      const underBase = basePathname ? path.startsWith(`${basePathname}/`) : false;
      const rest = underBase ? path.slice(basePathname.length + 1) : path.slice(1);
      if (!rest || rest.includes('/')) return whole; // the index, or a deeper route

      const slug = resolveSlug(rest, targets);
      if (slug) {
        const to = `${basePath.replace(/\/+$/, '')}/${slug}${tail}`;
        if (to === href) return whole;
        // a link that already names the post under the base is fine as it is
        if (underBase && slug === rest && !baseOrigin) return whole;
        fixed.push({ from: href, to });
        return `[${text}](${to}${title})`;
      }
      if (underBase) {
        fixed.push({ from: href, to: null });
        return text;
      }
      return whole;
    });
  });

  return { body: lines.join('\n'), fixed };
}
