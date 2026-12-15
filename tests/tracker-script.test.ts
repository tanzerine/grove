import { describe, it, expect } from 'vitest';
import vm from 'node:vm';
import { buildTrackerScript, ownHostsFor } from '../lib/analytics/tracker-script';

type Sent = { type: string; outbound_url?: string };

/** Run the inline tracker in a sandbox with just enough of a browser, then
 *  click a link and return the events it beaconed (the initial view dropped). */
function clickOn(opts: {
  pageUrl: string;
  hostname: string;
  ctaUrl?: string | null;
  blogBase?: string | null;
  href: string;
  dataConv?: boolean;
}): Sent[] {
  const sent: Sent[] = [];
  const docListeners: Record<string, (e: any) => void> = {};
  const loc = new URL(opts.pageUrl);
  const store: Record<string, string> = {};
  const ctx = {
    URL,
    JSON,
    Math,
    Date,
    String,
    Object,
    location: loc,
    sessionStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; } },
    navigator: { sendBeacon: (_: string, blob: { body: string }) => { sent.push(JSON.parse(blob.body)); return true; } },
    Blob: class { body: string; constructor(parts: string[]) { this.body = parts.join(''); } },
    document: {
      referrer: '',
      visibilityState: 'visible',
      documentElement: { scrollTop: 0, clientHeight: 100, scrollHeight: 1000 },
      addEventListener: (t: string, fn: (e: any) => void) => { docListeners[t] = fn; },
    },
    window: { addEventListener: () => {} },
    setInterval: () => 0,
  };
  vm.runInNewContext(
    buildTrackerScript({ postId: 'p1', domainId: 'd1', hostname: opts.hostname, ctaUrl: opts.ctaUrl, blogBase: opts.blogBase }),
    ctx,
  );
  const anchor = {
    tagName: 'A',
    href: new URL(opts.href, loc).href,
    hasAttribute: (n: string) => n === 'data-conv' && !!opts.dataConv,
    parentElement: null,
  };
  docListeners.click({ target: anchor });
  return sent.filter((e) => e.type !== 'view');
}

describe('article tracker click classification', () => {
  const oveners = { pageUrl: 'https://blog.oveners.com/some-post', hostname: 'www.oveners.com', blogBase: 'https://blog.oveners.com' };
  const grove = { pageUrl: 'https://trygroveai.com/blog/some-post', hostname: 'trygroveai.com', blogBase: '/blog' };

  it('counts the brand link inside the article body as a conversion (CNAME blog)', () => {
    expect(clickOn({ ...oveners, href: 'https://www.oveners.com' })).toEqual([
      expect.objectContaining({ type: 'conversion', outbound_url: 'https://www.oveners.com/' }),
    ]);
  });

  it('counts the brand link as a conversion when the blog lives on the business host', () => {
    expect(clickOn({ ...grove, href: 'https://trygroveai.com/' })).toEqual([
      expect.objectContaining({ type: 'conversion' }),
    ]);
  });

  it('counts subdomains of the business and the owner CTA host as conversions', () => {
    expect(clickOn({ ...oveners, href: 'https://app.oveners.com/signup' })[0]?.type).toBe('conversion');
    expect(clickOn({ ...oveners, ctaUrl: 'https://get.example.io/start', href: 'https://get.example.io/start' })[0]?.type).toBe('conversion');
  });

  it('still counts the data-conv banner exactly once', () => {
    const ev = clickOn({ ...oveners, href: 'https://www.oveners.com', dataConv: true });
    expect(ev.map((e) => e.type)).toEqual(['conversion']);
  });

  it('records nothing for links that stay inside the blog', () => {
    expect(clickOn({ ...oveners, href: '/another-post' })).toEqual([]);
    expect(clickOn({ ...oveners, href: '#section-2' })).toEqual([]);
    expect(clickOn({ ...grove, href: '/blog/another-post' })).toEqual([]);
  });

  it('keeps third-party links as outbound, not conversions', () => {
    expect(clickOn({ ...oveners, href: 'https://www.remove.bg/tool' })).toEqual([
      expect.objectContaining({ type: 'outbound' }),
    ]);
  });

  it('treats same-host links on the hosted mirror as in-blog', () => {
    expect(clickOn({ pageUrl: 'https://trygroveai.com/b/oveners-com-85lu/x', hostname: 'www.oveners.com', blogBase: 'https://blog.oveners.com', href: '/b/oveners-com-85lu/y' })).toEqual([]);
  });

  it('ignores mailto and similar links', () => {
    expect(clickOn({ ...oveners, href: 'mailto:hi@oveners.com' })).toEqual([]);
  });
});

describe('ownHostsFor', () => {
  it('strips www and adds the CTA host', () => {
    expect(ownHostsFor({ hostname: 'www.oveners.com', ctaUrl: 'https://app.oveners.com/x' })).toEqual(['oveners.com', 'app.oveners.com']);
    expect(ownHostsFor({ hostname: 'trygroveai.com', ctaUrl: 'not a url' })).toEqual(['trygroveai.com']);
  });
});
