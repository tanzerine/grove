import { supabaseAdmin } from '@/lib/supabase/admin';
import { mdToHtml, extractToc } from '@/lib/markdown';
import { rewriteImgsToCdn } from '@/lib/image-cdn';
import Image from 'next/image';
import { stripLeadingH1, stripLeadingCoverImage } from '@/lib/article-body';
import { extractFaq } from '@/lib/faq';
import { jsonLdScript, blogHomeUrl, blogPostUrl, blogLinkBase, canonicalBaseFor, servedBlogBaseFor, buildArticleGraph, appBase } from '@/lib/seo';
import { pickRelated } from '@/lib/related-posts';
import { injectInternalLinks, repairInternalLinks } from '@/lib/internal-links';
import { genreFor, authorFor, authorIsOrg } from '@/lib/blog-genre';
import { sameAsFor } from '@/lib/org-identity';
import { languageForDomain, readMinutes, contentLength } from '@/lib/language';
import { blogThemeVars, resolveBranding } from '@/lib/blog-theme';
import { notFound } from 'next/navigation';

/**
 * Articles are cacheable now that nothing here reads the request.
 *
 * There was no `revalidate` on this route at all — the value CLAUDE.md
 * describes lives on other blog surfaces — and it would not have applied
 * anyway while the layout and this page both called headers(). Five minutes
 * matches what the rest of the public blog assumes, and a publish or refresh
 * is visible within one window.
 */
export const revalidate = 300;

/**
 * Empty on purpose, and NOT optional — this export is what makes `revalidate`
 * above do anything at all.
 *
 * Removing the request reads was necessary but not sufficient. A dynamic-param
 * route with no `generateStaticParams` is classified `ƒ` and served from
 * scratch on every request no matter what `revalidate` says; measured against a
 * pure route with no data access and no dynamic APIs, `revalidate = 300` alone
 * still returned:
 *
 *   cache-control: private, no-cache, no-store, max-age=0, must-revalidate
 *
 * on every hit — byte-identical to the headers this whole change set out to
 * remove. Adding this export (returning `[]`) flips the route to `●` and the
 * same request returns `s-maxage=300, stale-while-revalidate` with
 * `x-nextjs-cache: MISS` then `HIT`.
 *
 * It returns nothing because there is nothing worth prerendering at build time:
 * articles belong to every customer's domain, they are published continuously,
 * and enumerating them would put a DB read in the build and be stale by deploy.
 * `dynamicParams` defaults to true, so an article not in this list renders on
 * its first request and is cached from then on — which is exactly what we want.
 *
 * One consequence to know: 404s cache for the same window, so a slug hit BEFORE
 * it exists stays 404 for up to five minutes. postSlug() embeds the post id, so
 * in practice only a crawler following a stale link can do that.
 */
export async function generateStaticParams(): Promise<{ slug: string; post: string }[]> {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; post: string }> }) {
  const { slug, post } = await params;
  const sb = supabaseAdmin();
  // select('*') on purpose: canonical_blog_base ships ahead of migration 0018
  // — naming a not-yet-applied column would error and 404 the whole blog.
  const { data: domain } = await sb.from('domains').select('*').eq('blog_slug', slug).single();
  if (!domain) return {};
  const { data: p } = await sb
    .from('posts')
    .select('title,meta_title,meta_description,cover_image_url,published_at')
    .eq('domain_id', domain.id).eq('slug', post).eq('status', 'published').single();
  if (!p) return {};

  // When the customer owns a blog surface — a self-served article base or a
  // CNAME'd hostname we serve for them — THAT page is the canonical and this
  // hosted copy is a mirror; equity flows to them.
  const url = blogPostUrl(slug, post, canonicalBaseFor(domain));
  const title = p.meta_title || p.title || undefined;
  const description = p.meta_description ?? undefined;
  // Real cover wins; otherwise a branded card generated at {post}/og so every
  // share still gets a rich preview instead of a bare link. The /og route only
  // exists on the hosted origin, so never build it from the canonical base.
  const ogImage = p.cover_image_url || `${blogPostUrl(slug, post)}/og`;
  return {
    title,
    description,
    alternates: {
      canonical: url,
      // feed alternate must resolve on an origin GROVE serves (hosted or the
      // CNAME'd host) — a customer-rendered canonical base has no rss.xml.
      types: { 'application/rss+xml': `${blogHomeUrl(slug, servedBlogBaseFor(domain))}/rss.xml` },
    },
    openGraph: {
      title,
      description,
      url,
      type: 'article',
      siteName: domain.hostname,
      publishedTime: p.published_at ?? undefined,
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string; post: string }> }) {
  const { slug, post } = await params;
  const sb = supabaseAdmin();
  const { data: domain } = await sb.from('domains').select('*').eq('blog_slug', slug).single(); // '*': survives pre-0018 DB
  if (!domain) notFound();
  const { data: p } = await sb
    .from('posts').select('title,body_md,published_at,updated_at,meta_description,id,cover_image_url,cover_image_credit,format:research->brief->>format')
    .eq('domain_id', domain.id).eq('slug', post).eq('status', 'published').single();
  if (!p) notFound();

  // NOTE: `reads` is NOT incremented here. A server render fires for bots and
  // Next.js RSC prefetches too, which used to inflate the metric several-fold.
  // The one honest writer of posts.reads is the client 'view' beacon, deduped
  // per session in lib/analytics/track.ts ingestEvent().

  // Where in-blog links point. Read off the domain row, not the Host header —
  // see blogLinkBase. Reading headers() here made every article dynamic.
  const prefix = blogLinkBase(domain, slug);

  // Siblings power both retention features: contextual in-body links and the
  // "Keep reading" block. Injection happens at render time so every existing
  // post gains links as the blog grows.
  const { data: siblings } = await sb
    .from('posts').select('slug,title,meta_description,cover_image_url,published_at')
    .eq('domain_id', domain.id).eq('status', 'published').neq('id', p.id)
    .order('published_at', { ascending: false }).limit(24);
  const related = pickRelated({ slug: post, title: p.title }, siblings ?? [], 3);

  // The page renders p.title in its own <h1>, so the body's leading H1 is
  // dropped (or the title prints twice). ToC ids come from the same stripped
  // body so anchors line up with the rendered html.
  // This page renders the cover in its own <figure>, so the copy the pipeline
  // injected into the body would show twice.
  const bodyMd = stripLeadingCoverImage(stripLeadingH1(p.body_md ?? ''), p.cover_image_url);
  // Every published slug (not just the 24 siblings above), so a link the
  // writer made up for an older post can be pointed at the real one. Without
  // this, invented addresses like /how-to-cite-chatgpt rendered as 404s.
  const { data: allPublished } = await sb
    .from('posts').select('slug,title')
    .eq('domain_id', domain.id).eq('status', 'published')
    .order('published_at', { ascending: false }).limit(2000);
  const { body: repairedMd } = repairInternalLinks(bodyMd, allPublished ?? [], prefix, [appBase()]);
  const { body: linkedMd } = injectInternalLinks(repairedMd, siblings ?? [], prefix);
  // Body images (injected cover + inline illustrations) are Supabase Storage
  // URLs; rewrite them through Vercel's image CDN so pageviews don't drain
  // Supabase egress. Runs AFTER sanitization (mdToHtml) on our own origin only.
  const html = rewriteImgsToCdn(mdToHtml(linkedMd));
  const toc = extractToc(bodyMd);

  // CTA banner: "Try {business}" → the owner's chosen page (domains.cta_url,
  // e.g. a signup or pricing page), defaulting to their homepage. Counts as a
  // conversion either way.
  const profile = (domain as any).site_profile ?? null;
  const business = profile?.business ?? null;
  const businessName: string = business?.name || domain.hostname.replace(/^www\./, '');
  const subline: string = business?.value_props?.[0] || business?.description || '';
  const homeUrl = `https://${domain.hostname.replace(/^https?:\/\//, '').replace(/\/$/, '')}`;
  const ctaUrl: string = (domain as any).cta_url || homeUrl;

  // Brand palette (manual override wins over the crawled colors) — applied as
  // CSS custom properties on the page root, so the banner AND everything hanging
  // off --moss (TOC, genre tag, read-progress, card hovers) pick up the palette.
  const branding = resolveBranding(domain);
  // The captured colors are passed so the accent is corrected against the page
  // it sits on (see blog-theme accentOn) and the banner is built from the
  // site's own surface. This inline style wins over the layout's :root inside
  // <main>, so it has to agree with it — pass the same thing the layout does.
  const themeStyle = blogThemeVars(branding, (domain as any)?.site_profile?.design?.colors) as React.CSSProperties | undefined;

  // Canonical article URL — the customer's own surface when one is configured.
  // Share buttons and JSON-LD must spread THAT url, not the mirror's.
  const pageUrl = blogPostUrl(slug, post, canonicalBaseFor(domain));
  const credit = (p as any).cover_image_credit as { name?: string; profile_url?: string } | null;
  // Publication language: the byline, the genre chip, every piece of chrome
  // below, the reading time (characters per minute, not words, for CJK) and
  // the lang attribute on <main> all come from it.
  const lg = languageForDomain(domain);
  const t = lg.ui;
  const author = authorFor(profile, domain.hostname, lg.code);
  const genre = genreFor((p as any).format, p.title, lg.code);
  const readMin = readMinutes(p.body_md ?? '', lg);
  // A refresh rewrites the article at the same URL and keeps published_at
  // pointing at first publication, so this byline is the only place a reader
  // can see the facts were brought up to date. Suppressed when it lands on the
  // publish date itself, where it would just repeat the line before it.
  const updatedAt = (p as any).updated_at as string | null;
  const updatedLabel = updatedAt && updatedAt.slice(0, 10) !== (p.published_at ?? '').slice(0, 10)
    ? t.updated(new Date(updatedAt).toLocaleDateString(lg.locale))
    : '';
  const shareX = `https://twitter.com/intent/tweet?text=${encodeURIComponent(p.title ?? '')}&url=${encodeURIComponent(pageUrl)}`;
  const shareLi = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`;
  // One linked @graph (Organization → WebSite → WebPage → Article + Breadcrumb
  // + FAQ) instead of disconnected scripts — read as a single entity by search
  // and answer engines. FAQPage is included only when a real FAQ is present.
  const faqs = extractFaq(p.body_md ?? '');
  const graphLd = buildArticleGraph({
    hostname: domain.hostname,
    blogSlug: slug,
    postSlug: post,
    title: p.title ?? '',
    description: p.meta_description,
    image: p.cover_image_url,
    publishedAt: p.published_at,
    updatedAt: (p as any).updated_at,
    businessName,
    homeUrl,
    sameAs: sameAsFor(profile),
    authorName: author,
    authorIsOrg: authorIsOrg(profile),
    genreLabel: genre.label,
    wordCount: contentLength(p.body_md ?? '', lg),
    inLanguage: lg.tag,
    faqs,
    canonicalBase: canonicalBaseFor(domain),
  });

  return (
    <main className="post-shell" lang={lg.tag} style={themeStyle}>
      <div id="rp" className="read-progress" aria-hidden />
      {/* Was `← {hostname}`, which was this page's only navigation and pointed
          at the blog index while being labelled with the site — the nav in the
          layout now carries the way back to the site itself, so this can say
          what it actually does. */}
      <a href={prefix || '/'} className="mono" style={{ fontSize: 12, color: 'var(--moss)' }}>{t.allArticles}</a>

      <div className="post-grid" style={{ marginTop: 18 }}>
        <div className="post-main">
          <h1 className="display" style={{ fontSize: 'clamp(29px, 6.5vw, 46px)' }}>{p.title}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="mono" style={{ fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--moss)', background: 'var(--accent-soft, rgba(89,148,94,0.10))', borderRadius: 999, padding: '3px 10px' }}>
              {genre.label}
            </span>
            <p className="mono" style={{ color: 'var(--clay)', fontSize: 12, margin: 0 }}>
              {t.by(author)} · {new Date(p.published_at!).toLocaleDateString(lg.locale)}{updatedLabel} · {t.readTime(readMin)}
            </p>
          </div>

          {p.cover_image_url && (
            <figure style={{ margin: '26px 0 0' }}>
              <Image
                src={p.cover_image_url}
                alt={p.title ?? ''}
                width={1200}
                height={800}
                sizes="(max-width: 860px) 100vw, 760px"
                priority
                style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 14, border: '1px solid var(--line)' }}
              />
              {credit?.name && (
                <figcaption className="mono" style={{ fontSize: 11, color: 'var(--clay)', marginTop: 6 }}>
                  {t.imageCredit}: {credit.profile_url
                    ? <a href={credit.profile_url} target="_blank" rel="noopener noreferrer">{credit.name}</a>
                    : credit.name}
                </figcaption>
              )}
            </figure>
          )}

          <article
            className="prose"
            // background/radius read tokens rather than literals so the
            // captured palette reaches the article card too — an inline
            // `white` here outranks any stylesheet and was the single most
            // visible piece of grove showing through on a customer's blog.
            style={{ marginTop: 30, padding: 'clamp(22px, 5vw, 44px) clamp(16px, 4.5vw, 40px)', background: 'var(--surface, white)', border: '1px solid var(--line)', borderRadius: 'var(--r-lg, 18px)', boxShadow: 'var(--sh-md)', maxWidth: 'none' }}
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {/* "Try {business}" banner — links where the owner points it, tracked as a conversion */}
          <aside className="cta-banner">
            <div className="cta-kicker">{t.poweredBy(businessName)}</div>
            <h3>{t.tryBusiness(businessName)}</h3>
            {subline && <p>{subline}</p>}
            <a className="cta-btn" href={ctaUrl} target="_blank" rel="noopener noreferrer" data-conv>
              {t.visitBusiness(businessName)}
            </a>
          </aside>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 26, flexWrap: 'wrap' }}>
            <span className="mono" style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--clay)' }}>{t.share}</span>
            <a className="share-btn" href={shareX} target="_blank" rel="noopener noreferrer">X / Twitter</a>
            <a className="share-btn" href={shareLi} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <button className="share-btn" id="cpy" data-url={pageUrl} data-copied={t.copied} type="button">{t.copyLink}</button>
          </div>

          {related.length > 0 && (
            <section style={{ marginTop: 36 }} aria-label="Related articles">
              <div className="mono" style={{ fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--clay)', marginBottom: 12 }}>
                {t.keepReading}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                {related.map((rp) => (
                  <a key={rp.slug} href={`${prefix}/${rp.slug}`} className="bi-card">
                    {rp.cover_image_url && (
                      <Image src={rp.cover_image_url} alt="" width={640} height={427} sizes="(max-width: 640px) 100vw, 300px" className="bi-cover" style={{ height: 110 }} />
                    )}
                    <div style={{ padding: '12px 14px 14px' }}>
                      <div style={{ fontFamily: 'Inter', fontSize: 16, lineHeight: 1.3 }}>{rp.title}</div>
                      {rp.meta_description && (
                        <p style={{ fontSize: 12.5, color: 'var(--clay)', margin: '6px 0 0', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {rp.meta_description}
                        </p>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>

        {toc.length >= 2 && (
          <aside className="toc-rail" aria-label="Table of contents">
            <div className="toc-title">{t.onThisPage}</div>
            <ol>
              {toc.map((item, i) => (
                <li key={`${item.id}-${i}`} className={item.level === 3 ? 'lvl3' : undefined}>
                  <a href={`#${item.id}`}>{item.text}</a>
                </li>
              ))}
            </ol>
          </aside>
        )}
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(graphLd) }} />
      <script
        dangerouslySetInnerHTML={{
          __html: buildTrackerScript({ postId: p.id, domainId: domain.id, hostname: domain.hostname }),
        }}
      />
      <script
        dangerouslySetInnerHTML={{
          __html:
            `(function(){var b=document.getElementById('rp');if(b){addEventListener('scroll',function(){var h=document.documentElement;var m=h.scrollHeight-h.clientHeight;b.style.width=(m>0?h.scrollTop/m*100:0)+'%';},{passive:true});}` +
            `var c=document.getElementById('cpy');if(c){c.addEventListener('click',function(){if(!navigator.clipboard)return;navigator.clipboard.writeText(c.getAttribute('data-url')).then(function(){var t=c.textContent;c.textContent=c.getAttribute('data-copied')||'Copied';setTimeout(function(){c.textContent=t;},1600);});});}})();`,
        }}
      />
    </main>
  );
}

/**
 * Inline first-party tracker — emits view / dwell / scroll / outbound / exit
 * events to /api/track. No external script, no cookies, no fingerprinting.
 * Session id is per-tab (sessionStorage), so refreshes count as new sessions
 * which keeps dwell math honest.
 */
function buildTrackerScript({ postId, domainId, hostname }: { postId: string; domainId: string; hostname: string }) {
  const endpoint = '/api/track';
  const host = hostname.replace(/^www\./, '');
  return `(function(){
try{
var s=sessionStorage.getItem('g_sid');
if(!s){s=Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem('g_sid',s);}
var u=new URL(location.href);
var utm={utm_source:u.searchParams.get('utm_source')||undefined,utm_medium:u.searchParams.get('utm_medium')||undefined,utm_campaign:u.searchParams.get('utm_campaign')||undefined,query:u.searchParams.get('q')||undefined};
var post=function(extra){
  try{
    var body=JSON.stringify(Object.assign({post_id:${JSON.stringify(postId)},domain_id:${JSON.stringify(domainId)},session_id:s,referrer:document.referrer||undefined},utm,extra));
    if(navigator.sendBeacon){navigator.sendBeacon(${JSON.stringify(endpoint)},new Blob([body],{type:'application/json'}));}
    else{fetch(${JSON.stringify(endpoint)},{method:'POST',headers:{'content-type':'application/json'},body:body,keepalive:true}).catch(function(){});}
  }catch(e){}
};
post({type:'view'});
var start=Date.now(),dwell=0,active=true,sentDepths={};
document.addEventListener('visibilitychange',function(){active=document.visibilityState==='visible';start=Date.now();});
setInterval(function(){if(active){dwell+=15000;post({type:'dwell',dwell_ms:dwell});}},15000);
window.addEventListener('scroll',function(){
  var h=document.documentElement;var max=(h.scrollTop+h.clientHeight)/h.scrollHeight*100;
  [25,50,75,100].forEach(function(d){if(max>=d&&!sentDepths[d]){sentDepths[d]=1;post({type:'scroll',scroll_depth:d});}});
},{passive:true});
document.addEventListener('click',function(e){
  var t=e.target;while(t&&t.tagName!=='A')t=t.parentElement;
  if(!t||!t.href)return;
  try{var h=new URL(t.href).hostname.replace(/^www\\./,'');if(h&&h!==${JSON.stringify(host)})post({type:'outbound',outbound_url:t.href});}catch(_){}
  if(t.hasAttribute('data-conv'))post({type:'conversion',outbound_url:t.href});
},true);
window.addEventListener('pagehide',function(){post({type:'exit',dwell_ms:dwell});});
}catch(e){}})();`;
}
