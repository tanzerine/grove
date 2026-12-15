import { describe, it, expect } from 'vitest';
import { followRedirects, MAX_REDIRECT_HOPS, type RedirectRow } from '../lib/post-redirect';

const table = (rows: Record<string, RedirectRow>) => async (s: string) => rows[s] ?? null;

describe('followRedirects', () => {
  it('sends a retired post to the published one it was merged into', async () => {
    const lookup = table({
      old: { status: 'retired', redirect_to: 'kept' },
      kept: { status: 'published', redirect_to: null },
    });
    expect(await followRedirects('old', lookup)).toBe('kept');
  });

  it('accepts /slug and /blog/slug spellings of the target', async () => {
    const kept = { status: 'published', redirect_to: null };
    expect(await followRedirects('a', table({ a: { status: 'retired', redirect_to: '/kept' }, kept }))).toBe('kept');
    expect(await followRedirects('a', table({ a: { status: 'retired', redirect_to: '/blog/kept/' }, kept }))).toBe('kept');
  });

  it('follows a short chain', async () => {
    const lookup = table({
      a: { status: 'retired', redirect_to: 'b' },
      b: { status: 'retired', redirect_to: 'c' },
      c: { status: 'published', redirect_to: null },
    });
    expect(await followRedirects('a', lookup)).toBe('c');
  });

  it('gives up on loops, long chains and unpublished targets', async () => {
    expect(await followRedirects('a', table({
      a: { status: 'retired', redirect_to: 'b' },
      b: { status: 'retired', redirect_to: 'a' },
    }))).toBeNull();

    const long: Record<string, RedirectRow> = {};
    for (let i = 0; i <= MAX_REDIRECT_HOPS + 1; i++) long[`p${i}`] = { status: 'retired', redirect_to: `p${i + 1}` };
    long[`p${MAX_REDIRECT_HOPS + 2}`] = { status: 'published', redirect_to: null };
    expect(await followRedirects('p0', table(long))).toBeNull();

    expect(await followRedirects('a', table({
      a: { status: 'retired', redirect_to: 'gone' },
    }))).toBeNull();
    expect(await followRedirects('a', table({
      a: { status: 'retired', redirect_to: 'draft' },
      draft: { status: 'review', redirect_to: null },
    }))).toBeNull();
  });

  it('never redirects a post that is not retired', async () => {
    expect(await followRedirects('a', table({ a: { status: 'published', redirect_to: 'b' }, b: { status: 'published', redirect_to: null } }))).toBeNull();
    expect(await followRedirects('a', table({ a: { status: 'failed', redirect_to: 'b' }, b: { status: 'published', redirect_to: null } }))).toBeNull();
    expect(await followRedirects('missing', table({}))).toBeNull();
    expect(await followRedirects('a', table({ a: { status: 'retired', redirect_to: 'x/y' } }))).toBeNull();
  });
});
