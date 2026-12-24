import { describe, it, expect } from 'vitest';
import { hostKey, outcomeFromInsertError, firstPostCandidates } from '@/lib/first-post';

describe('first post: host key', () => {
  it('treats www and the bare domain, pasted any way, as one site', () => {
    for (const s of ['acme.com', 'www.acme.com', 'https://WWW.Acme.com/blog', ' acme.com. ']) {
      expect(hostKey(s), s).toBe('acme.com');
    }
  });
  it('keeps other subdomains distinct', () => {
    expect(hostKey('blog.acme.com')).toBe('blog.acme.com');
  });
});

describe('first post: grant outcome', () => {
  it('reads which limit a unique violation hit', () => {
    expect(outcomeFromInsertError(null)).toBe('granted');
    expect(outcomeFromInsertError({ code: '23505', message: 'duplicate key value violates unique constraint "first_post_grants_host_uidx"' })).toBe('site_used');
    expect(outcomeFromInsertError({ code: '23505', message: 'duplicate key value violates unique constraint "first_post_grants_user_uidx"' })).toBe('account_used');
  });
  it('fails closed when the table is missing or anything else goes wrong', () => {
    expect(outcomeFromInsertError({ code: '42P01', message: 'relation "first_post_grants" does not exist' })).toBe('unavailable');
  });
});

describe('first post: scheduler candidates', () => {
  const q = [
    { id: 'a2', domain_id: 'A', created_at: '2026-12-02T00:00:00Z' },
    { id: 'a1', domain_id: 'A', created_at: '2026-12-01T00:00:00Z' },
    { id: 'b1', domain_id: 'B', created_at: '2026-12-01T00:00:00Z' },
  ];
  it('takes only the oldest queued post of each free site', () => {
    expect(firstPostCandidates(q, new Set(['A'])).map((p) => p.id)).toEqual(['a1']);
  });
  it('takes nothing for sites without a grant', () => {
    expect(firstPostCandidates(q, new Set())).toEqual([]);
  });
});
