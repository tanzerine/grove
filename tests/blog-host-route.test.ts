/**
 * blogHostRoute: what a blog host ({slug}.{root}, or a customer CNAME such as
 * blog.oveners.com) does with each path. The app's own assets pass through,
 * old /blog/{post} links 301 to the root-level post, the rest is the blog.
 */
import { describe, it, expect } from 'vitest';
import { blogHostRoute } from '../lib/seo';

const SLUG = 'oveners-com-85lu';

describe('blogHostRoute', () => {
  it('passes the app’s own requests through untouched', () => {
    for (const p of [
      '/ingest/flags/', '/ingest/static/exception-autocapture.js', '/ingest/e/',
      '/fonts/GTWalsheim-Medium.otf', '/icon.svg', '/apple-icon.png',
      '/brand/logo.svg', '/landing/hero.png',
      '/api/track', '/_next/data/x.json', '/favicon.ico', '/embed.js',
    ]) {
      expect(blogHostRoute(p, SLUG)).toEqual({ action: 'pass' });
    }
  });

  it('301s /blog/{post} to /{post}', () => {
    expect(blogHostRoute('/blog/my-post', SLUG)).toEqual({ action: 'redirect', pathname: '/my-post' });
    expect(blogHostRoute('/blog/my-post/', SLUG)).toEqual({ action: 'redirect', pathname: '/my-post' });
    expect(blogHostRoute('/blog/', SLUG)).toEqual({ action: 'redirect', pathname: '/' });
  });

  it('leaves a bare /blog to the blog (it can be a post slug)', () => {
    expect(blogHostRoute('/blog', SLUG)).toEqual({ action: 'rewrite', pathname: `/b/${SLUG}/blog` });
  });

  it('still canonicalizes the internal /b/{slug} shape', () => {
    expect(blogHostRoute(`/b/${SLUG}`, SLUG)).toEqual({ action: 'redirect', pathname: '/' });
    expect(blogHostRoute(`/b/${SLUG}/my-post`, SLUG)).toEqual({ action: 'redirect', pathname: '/my-post' });
  });

  it('rewrites blog pages onto /b/{slug}', () => {
    expect(blogHostRoute('/', SLUG)).toEqual({ action: 'rewrite', pathname: `/b/${SLUG}` });
    expect(blogHostRoute('/my-post', SLUG)).toEqual({ action: 'rewrite', pathname: `/b/${SLUG}/my-post` });
    expect(blogHostRoute('/sitemap.xml', SLUG)).toEqual({ action: 'rewrite', pathname: `/b/${SLUG}/sitemap.xml` });
    expect(blogHostRoute('/robots.txt', SLUG)).toEqual({ action: 'rewrite', pathname: `/b/${SLUG}/robots.txt` });
    // a post whose slug merely starts with an app prefix word is still a post
    expect(blogHostRoute('/fonts-for-designers', SLUG)).toEqual({ action: 'rewrite', pathname: `/b/${SLUG}/fonts-for-designers` });
    expect(blogHostRoute('/blogging-tips', SLUG)).toEqual({ action: 'rewrite', pathname: `/b/${SLUG}/blogging-tips` });
  });
});
