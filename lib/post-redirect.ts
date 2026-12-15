/**
 * Retired posts (status 'retired', posts.redirect_to — migration 0047).
 *
 * A duplicate article is retired into the one that is kept; its URL must then
 * 301 to the kept post instead of 404ing. Both surfaces that serve a single
 * article — the hosted route (/b/[slug]/[post]) and the embed article API the
 * customer's own site renders from — ask this module where an unpublished slug
 * went.
 *
 * `followRedirects` is the pure walk (unit-tested); `findRedirectTarget` wires
 * it to Supabase and never throws: before the migration lands the column does
 * not exist, the query errors, and the answer is simply "no redirect".
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export const MAX_REDIRECT_HOPS = 3;

export type RedirectRow = { status: string; redirect_to: string | null };

/**
 * Walk from a requested slug to the published post it now lives at.
 * Returns the target slug, or null when the slug was never retired, the chain
 * ends on something unpublished, loops, or runs past MAX_REDIRECT_HOPS.
 */
export async function followRedirects(
  start: string,
  lookup: (slug: string) => Promise<RedirectRow | null>,
): Promise<string | null> {
  const seen = new Set<string>([start]);
  let current = await lookup(start);
  if (!current || current.status !== 'retired' || !current.redirect_to) return null;
  for (let hop = 0; hop < MAX_REDIRECT_HOPS; hop++) {
    const next = normalizeSlug(current.redirect_to);
    if (!next || seen.has(next)) return null;
    seen.add(next);
    const row = await lookup(next);
    if (!row) return null;
    if (row.status === 'published') return next;
    if (row.status !== 'retired' || !row.redirect_to) return null;
    current = row;
  }
  return null;
}

/** Accept "slug", "/slug" or "/blog/slug"; anything else with a slash is not a slug. */
function normalizeSlug(raw: string | null): string | null {
  if (!raw) return null;
  const s = raw.trim().replace(/^\/+(blog\/)?/, '').replace(/\/+$/, '');
  return s && !s.includes('/') ? s : null;
}

/** Where an unpublished slug in this domain should 301 to, or null. Never throws. */
export async function findRedirectTarget(
  sb: SupabaseClient,
  domainId: string,
  slug: string,
): Promise<string | null> {
  try {
    return await followRedirects(slug, async (s) => {
      const { data, error } = await sb
        .from('posts')
        .select('status,redirect_to')
        .eq('domain_id', domainId)
        .eq('slug', s)
        .in('status', ['published', 'retired'])
        .limit(1)
        .maybeSingle();
      if (error || !data) return null;
      return data as RedirectRow;
    });
  } catch {
    return null;
  }
}
