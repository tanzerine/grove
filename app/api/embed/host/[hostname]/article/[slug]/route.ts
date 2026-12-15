/**
 * Returns one article's full body + SEO meta, keyed by customer hostname
 * and post slug. This is the data the customer's site fetches to render
 * the article under their own URL (so Google credits THEIR domain for SEO).
 */
import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { mdToHtml, extractToc } from '@/lib/markdown';
import { stripLeadingH1, stripLeadingCoverImage } from '@/lib/article-body';
import { genreFor, authorFor, authorIsOrg } from '@/lib/blog-genre';
import { languageForDomain, contentLength, type Language } from '@/lib/language';
import { pickRelated } from '@/lib/related-posts';
import { sanitizeEmbedHost, buildArticleGraph, canonicalBaseFor } from '@/lib/seo';
import { sameAsFor } from '@/lib/org-identity';
import { crawlableArticleUrl } from '@/lib/embed-seo';
import { extractFaq } from '@/lib/faq';
import { embedTheme, brandingPayload, resolveBranding, type EmbedTheme } from '@/lib/blog-theme';
import { resolveBlogDomain } from '@/lib/blog-domain';
import { findRedirectTarget } from '@/lib/post-redirect';

export async function GET(_req: Request, ctx: { params: Promise<{ hostname: string; slug: string }> }) {
  const { hostname: raw, slug } = await ctx.params;
  // Strict hostname shape: malformed encoding must not 500, and the value is
  // interpolated into the .or() filter below — commas would inject conditions.
  const host = sanitizeEmbedHost(raw);
  if (!host) {
    return NextResponse.json(
      { error: 'no grove blog for this domain' },
      { status: 404, headers: { 'access-control-allow-origin': '*' } }
    );
  }
  const apex = host.replace(/^www\./, '');

  const sb = supabaseAdmin();
  // A hostname can have more than one domain row (e.g. a stale, empty, unverified
  // duplicate). resolveBlogDomain prefers the row that actually owns published
  // content, so we never look the article up under an empty duplicate and 404 a
  // post that's actually published — this MUST match the list endpoint's
  // resolution or the list and articles disagree.
  const domain = await resolveBlogDomain(sb, apex);

  if (!domain) {
    return NextResponse.json(
      { error: 'no grove blog for this domain' },
      { status: 404, headers: { 'access-control-allow-origin': '*' } }
    );
  }

  const { data: post } = await sb
    .from('posts')
    .select('id,slug,title,body_md,meta_title,meta_description,published_at,updated_at,cover_image_url,cover_image_credit,format:research->brief->>format')
    .eq('domain_id', domain.id)
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (!post) {
    // A retired duplicate (migration 0047) names the post it was merged into,
    // so the customer's page can 301 there. Still a 404 for consumers that
    // don't read `moved_to`, so nothing that worked before changes.
    const movedTo = await findRedirectTarget(sb, domain.id, slug);
    return NextResponse.json(
      movedTo
        ? { error: 'article moved', moved_to: movedTo }
        : { error: 'article not found or not published' },
      { status: 404, headers: { 'access-control-allow-origin': '*' } }
    );
  }

  // NOTE: `reads` is NOT incremented here. This endpoint is fetched server-to-
  // server on every SSR/ISR render of the customer's blog page (and by any bot
  // crawling their site), with no way to tell a human from a machine — it used
  // to inflate reads badly. The article payload returns post_id/domain_id so the
  // customer's page fires the client 'view' beacon instead, which is the single
  // honest, per-session-deduped writer of posts.reads (lib/analytics/track.ts).

  // Enrich the payload so the TOC + "Try {business}" CTA show on the customer's
  // own site (which renders what we return here, not Grove's hosted page).
  // Everything this route hands back — the CTA copy, the TOC heading, the
  // chrome inside `html` — is chrome the customer renders verbatim, so it has
  // to speak the language the article is written in.
  const lg = languageForDomain(domain);
  const business = (domain as any).site_profile?.business ?? null;
  const businessName: string = business?.name || domain.hostname.replace(/^www\./, '');
  const subline: string = business?.value_props?.[0] || business?.description || '';
  const homeUrl = `https://${domain.hostname.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  // Owner-adjustable banner target (domains.cta_url); homepage when unset.
  const ctaUrl: string = (domain as any).cta_url || homeUrl;
  // Palette for the CTA + TOC we return — a manual override wins over the
  // colors crawled from the homepage; Grove greens only when neither is set.
  const branding = resolveBranding(domain);
  const theme = embedTheme(branding);

  // The response carries `title` separately and every consumer renders it in
  // its own chrome, so the body's leading `# Title` is dropped once here —
  // otherwise raw-markdown consumers print the title twice. TOC ids are
  // computed from the same stripped body so anchors match the rendered html.
  // Same for the injected cover: the response carries cover_image_url and
  // embed.js renders it as its own element, so the body copy would dupe it.
  const rawBody = stripLeadingCoverImage(
    stripLeadingH1(post.body_md ?? ''),
    post.cover_image_url,
  );
  const toc = extractToc(rawBody);
  const cta = { headline: lg.ui.tryBusiness(businessName), subline, url: ctaUrl };

  // Siblings for "Keep reading" — returned as structured data so the customer
  // can link to their own article URLs rather than grove's hosted pages.
  const { data: siblings } = await sb
    .from('posts')
    .select('slug,title,meta_description,cover_image_url,published_at')
    .eq('domain_id', domain.id)
    .eq('status', 'published')
    .neq('slug', slug)
    .order('published_at', { ascending: false })
    .limit(24);
  const related = pickRelated({ slug, title: post.title }, siblings ?? [], 3);

  // body_md: floated-TOC + CTA injected, so sites rendering raw markdown still
  // show them (fallback). html: a self-contained, responsive 2-column layout
  // (article + sticky right rail + polished CTA) — render THIS field to get the
  // true sidebar with no CSS work on the customer's side.
  const enrichedBody = enrichBody(rawBody, { toc, cta, businessName, theme, lang: lg });
  const html = buildHtmlField(rawBody, toc, cta, businessName, theme, lg);

  // The head signals for the in-page hash reader. A fragment can never be its
  // own indexable URL, so when embed.js opens an article it points rel=canonical
  // at the crawlable copy (the customer's own base when they have one, grove's
  // mirror otherwise) and injects the same Article @graph the hosted page emits.
  // It's the one piece of SEO a script CAN deliver, and it costs one field here.
  const author = authorFor((domain as any).site_profile, domain.hostname, lg.code);
  const genre = genreFor((post as any).format, post.title, lg.code);
  const canonicalUrl = crawlableArticleUrl(domain, post.slug);
  const jsonLd = buildArticleGraph({
    hostname: domain.hostname,
    blogSlug: domain.blog_slug ?? '',
    postSlug: post.slug,
    title: post.title ?? '',
    description: post.meta_description,
    image: post.cover_image_url,
    publishedAt: post.published_at,
    updatedAt: (post as any).updated_at,
    businessName,
    homeUrl,
    sameAs: sameAsFor((domain as any).site_profile),
    authorName: author,
    authorIsOrg: authorIsOrg((domain as any).site_profile),
    genreLabel: genre.label,
    wordCount: contentLength(post.body_md ?? '', lg),
    inLanguage: lg.tag,
    faqs: extractFaq(post.body_md ?? ''),
    canonicalBase: canonicalBaseFor(domain),
  });

  return NextResponse.json({
    domain: domain.hostname,
    language: lg.tag,               // BCP-47 — set it on the element you render `html` into
    article: {
      post_id: post.id,                  // for first-party analytics beacons
      domain_id: domain.id,              // (pairs with post_id when posting to /api/track)
      slug: post.slug,
      title: post.title,
      meta_title: post.meta_title,
      meta_description: post.meta_description,
      genre: genre.label,
      author,
      canonical_url: canonicalUrl,   // rel=canonical for the in-page reader
      json_ld: jsonLd,               // Article @graph — same shape the hosted page emits
      body_md: enrichedBody,             // fallback: floated TOC + CTA inline
      html,                              // RECOMMENDED: full 2-col article + right-rail TOC + CTA
      toc,                               // [{ id, text, level }] — build your own rail if you prefer
      cta,                               // { headline, subline, url } — place the banner yourself
      branding: brandingPayload(branding), // customer palette — theme your own layout with it
      related,                           // [{ slug, title, meta_description, cover_image_url }] — "Keep reading"
      published_at: post.published_at,
      cover_image_url: post.cover_image_url ?? null,
      cover_image_credit: post.cover_image_credit ?? null,
    },
  }, {
    headers: {
      'access-control-allow-origin': '*',
      'cache-control': 'public, s-maxage=60, stale-while-revalidate=600',
    },
  });
}

type Toc = { id: string; text: string; level: 2 | 3 };

function esc(s: string): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Floated-right TOC rail as a single self-contained, inline-styled HTML block.
 * float:right makes it sit beside the body without needing the host page's CSS;
 * the article text wraps to its left — matching Grove's hosted layout.
 *
 * Colors go through --gv-* with the original literal as the fallback, for the
 * same reason every rule in embed.js does. This block is injected INSIDE the
 * embed's mount root, where embed.js has already resolved those properties
 * against the page it measured — so on a dark site the card follows instead of
 * pasting a light grey panel into a black article. A customer rendering this
 * string on their own page without embed.js resolves the fallbacks and sees
 * exactly what they see today.
 */
function tocHtml(toc: Toc[], lang: Language): string {
  const items = toc.map((t) =>
    `<li style="margin:${t.level === 3 ? '3px 0 3px 18px' : '5px 0'}">` +
    `<a href="#${esc(t.id)}" style="color:var(--gv-ink,#3a4a3f);text-decoration:none">${esc(t.text)}</a></li>`,
  ).join('');
  // A tidy full-width "Table of contents" card at the top of the article body
  // (not a cramped right-float, which reads badly inside a narrow content column).
  // --gv-surface, not --gv-raise: only the surface properties are themed by
  // data-theme alone; --gv-raise exists only once embed.js has measured a page.
  return `<div style="margin:10px 0 30px;padding:22px 26px;border:1px solid var(--gv-line,#e6e2d6);border-radius:var(--gv-radius,14px);background:var(--gv-surface,#faf9f5)">` +
    `<div style="font-family:var(--gv-label-font,ui-monospace,monospace);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--gv-muted,#7a8a7d);margin-bottom:12px">${esc(lang.ui.tableOfContents)}</div>` +
    `<ol style="margin:0;padding-left:20px;font-size:15px;line-height:1.6;color:var(--gv-ink,#3a4a3f)">${items}</ol></div>`;
}

type Cta = { headline: string; subline: string; url: string };

/** Polished, self-contained CTA box (dark gradient card + pill button), inline-styled. */
function ctaHtml(cta: Cta, name: string, theme: EmbedTheme, lang: Language): string {
  return `<div style="clear:both;margin:48px 0 8px;padding:40px 36px;border-radius:18px;background:linear-gradient(135deg,${theme.bannerFrom},${theme.bannerTo});color:${theme.bannerText};text-align:center;box-shadow:0 12px 40px rgba(20,20,20,.18)">` +
    `<div style="font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${theme.bannerMuted}">${esc(lang.ui.poweredBy(name))}</div>` +
    `<div style="font-size:27px;font-weight:700;line-height:1.2;margin:10px 0 8px;color:${theme.bannerText}">${esc(cta.headline)}</div>` +
    (cta.subline ? `<p style="color:${theme.bannerMuted};font-size:15.5px;line-height:1.6;margin:0 auto 22px;max-width:48ch">${esc(cta.subline)}</p>` : '') +
    `<a href="${esc(cta.url)}" data-conv style="display:inline-block;background:${theme.btn};color:${theme.btnText};text-decoration:none;padding:14px 30px;border-radius:999px;font-weight:700;font-size:15px;box-shadow:0 6px 18px rgba(20,20,20,.25)">${esc(lang.ui.visitBusiness(name))}</a></div>`;
}

/**
 * The recommended `html` field: a self-contained, responsive two-column article
 * — body left, sticky TOC rail right, polished CTA below — with a scoped
 * <style> block so it needs ZERO CSS on the customer's page. They just render
 * this string. Collapses to one column under 820px.
 *
 * Self-contained is not the same as fixed. Every neutral here resolves through
 * a --gv-* property with its old literal as the fallback: rendered inside the
 * embed the chrome follows the page embed.js measured, and rendered anywhere
 * else the fallbacks make it byte-identical to what it was. The `theme` colors
 * stay as those fallbacks — they're derived to read on white (accentForText),
 * which is the right assumption for a consumer with no measured page and the
 * wrong one everywhere embed.js has already done better.
 */
function buildHtmlField(rawBody: string, toc: Toc[], cta: Cta, name: string, theme: EmbedTheme, lang: Language): string {
  // rawBody already has its leading H1 stripped — the customer's page renders
  // the title from the `title` field.
  const article = mdToHtml(rawBody);
  const hasToc = toc.length >= 2;
  const tocAside = hasToc
    ? `<aside class="grv-toc"><div class="grv-toc-t">${esc(lang.ui.onThisPage)}</div><ol>` +
      toc.map((t) => `<li class="${t.level === 3 ? 'grv-l3' : ''}"><a href="#${esc(t.id)}">${esc(t.text)}</a></li>`).join('') +
      `</ol></aside>`
    : '';
  const style =
    `<style>` +
    `.grv-root{box-sizing:border-box}` +
    `.grv-wrap{display:grid;grid-template-columns:minmax(0,1fr)${hasToc ? ' 240px' : ''};gap:44px;align-items:start}` +
    `.grv-toc{position:sticky;top:24px;font-size:14px;line-height:1.5}` +
    `.grv-toc-t{font-family:var(--gv-label-font,ui-monospace,monospace);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--gv-muted,#7a8a7d);margin-bottom:10px}` +
    `.grv-toc ol{list-style:none;margin:0;padding:0}` +
    `.grv-toc a{display:block;color:var(--gv-muted,#7a8a7d);text-decoration:none;padding:5px 0 5px 14px;border-left:2px solid var(--gv-line,#e6e2d6)}` +
    `.grv-toc a:hover{color:var(--gv-ink,#1a2e1f);border-left-color:var(--gv-accent,${theme.accent})}` +
    `.grv-toc li.grv-l3 a{padding-left:26px;font-size:13px}` +
    `.grv-cta{margin:48px 0 8px;padding:40px 36px;border-radius:18px;background:linear-gradient(135deg,${theme.bannerFrom},${theme.bannerTo});color:${theme.bannerText};text-align:center;box-shadow:0 12px 40px rgba(20,20,20,.18)}` +
    `.grv-cta .k{font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:${theme.bannerMuted}}` +
    `.grv-cta h3{font-size:27px;font-weight:700;line-height:1.2;margin:10px 0 8px;color:${theme.bannerText}}` +
    `.grv-cta p{color:${theme.bannerMuted};font-size:15.5px;line-height:1.6;margin:0 auto 22px;max-width:48ch}` +
    `.grv-cta a{display:inline-block;background:${theme.btn};color:${theme.btnText};text-decoration:none;padding:14px 30px;border-radius:999px;font-weight:700;font-size:15px}` +
    `@media(max-width:820px){.grv-wrap{grid-template-columns:1fr}.grv-toc{display:none}}` +
    `</style>`;
  const ctaBox =
    `<div class="grv-cta"><div class="k">${esc(lang.ui.poweredBy(name))}</div><h3>${esc(cta.headline)}</h3>` +
    (cta.subline ? `<p>${esc(cta.subline)}</p>` : '') +
    `<a href="${esc(cta.url)}" data-conv>${esc(lang.ui.visitBusiness(name))}</a></div>`;
  return `<div class="grv-root">${style}<div class="grv-wrap"><div class="grv-body">${article}</div>${tocAside}</div>${ctaBox}</div>`;
}

/**
 * Insert the floated TOC after the hero (H1 + cover) and append the CTA box.
 * Both are single-line inline-styled HTML blocks so markdown renderers pass
 * them straight through (no internal blank lines that would re-trigger md parsing).
 */
function enrichBody(
  bodyMd: string,
  opts: { toc: Toc[]; cta: { headline: string; subline: string; url: string }; businessName: string; theme: EmbedTheme; lang: Language },
): string {
  const { toc, cta, businessName, theme, lang } = opts;
  let body = bodyMd;

  if (toc.length >= 2) {
    const block = tocHtml(toc, lang);
    const lines = body.split('\n');
    let at = 0;
    const h1 = lines.findIndex((l) => /^#\s/.test(l));
    if (h1 >= 0) {
      at = h1 + 1;
      while (at < lines.length && (lines[at].trim() === '' || /^!\[.*\]\(.*\)/.test(lines[at].trim()))) at++;
    }
    lines.splice(at, 0, '', block, '');
    body = lines.join('\n');
  }

  return `${body}\n\n${ctaHtml(cta, businessName, theme, lang)}\n`;
}
