/**
 * One free article per verified site, no card needed (migration 0048).
 *
 * Generation is otherwise paid-only (lib/billing). An account that never
 * checked out gets exactly one article, for one site it has verified, and that
 * site never gets another free one whoever signs up for it. The database holds
 * both limits (unique user_id, unique host_key); this file only asks.
 *
 * Every database helper FAILS CLOSED: if 0048 is missing or a query errors, no
 * grant exists and nothing is generated — the behaviour before this feature.
 *
 * Deliberately NOT part of entitlementFrom: a grant is one article, drained by
 * the scheduler from the intro topic provisioning queues. It does not unlock
 * strategy builds, pSEO, rewrites, chat or anything else entitlement gates.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabaseAdmin } from './supabase/admin';
import { normalizeHost } from './verify-domain';
import { getEntitlement } from './billing';

/** The key a site is limited by: hostname without scheme, path, case or a
 *  leading "www.", so acme.com and www.acme.com are one site. Subdomains other
 *  than www stay distinct (blog.acme.com is its own site). */
export function hostKey(hostname: string): string {
  return normalizeHost(hostname).replace(/^www\./, '');
}

export type GrantOutcome = 'granted' | 'already_entitled' | 'account_used' | 'site_used' | 'unavailable';

/** Map an insert error to an outcome. Exported for tests. */
export function outcomeFromInsertError(err: { code?: string; message?: string } | null): GrantOutcome {
  if (!err) return 'granted';
  if (err.code === '23505') {
    // Postgres names the violated index in the message.
    return /host/i.test(err.message ?? '') ? 'site_used' : 'account_used';
  }
  return 'unavailable';
}

/**
 * Called once, right after a site is verified. Creates the grant when the owner
 * isn't already entitled and neither the account nor the site has had one.
 */
export async function grantFirstPost(
  userId: string,
  domain: { id: string; hostname: string },
  client?: SupabaseClient,
): Promise<GrantOutcome> {
  try {
    const ent = await getEntitlement(userId);
    if (ent.canGenerate) return 'already_entitled';
    const sb = client ?? supabaseAdmin();
    const { error } = await sb.from('first_post_grants').insert({
      user_id: userId,
      domain_id: domain.id,
      host_key: hostKey(domain.hostname),
    });
    return outcomeFromInsertError(error);
  } catch {
    return 'unavailable';
  }
}

/** Domain ids (of those given) holding an unused grant. */
export async function domainsWithFreePost(domainIds: string[]): Promise<Set<string>> {
  const ids = [...new Set(domainIds)].filter(Boolean);
  if (!ids.length) return new Set();
  try {
    const { data, error } = await supabaseAdmin()
      .from('first_post_grants')
      .select('domain_id')
      .in('domain_id', ids)
      .is('used_at', null);
    if (error) return new Set();
    return new Set((data ?? []).map((r: any) => r.domain_id as string));
  } catch {
    return new Set();
  }
}

/** One queued post per free domain: its oldest, which is the intro topic. */
export function firstPostCandidates<T extends { id: string; domain_id: string; created_at: string }>(
  queued: T[],
  freeDomainIds: Set<string>,
): T[] {
  const out = new Map<string, T>();
  for (const p of queued) {
    if (!freeDomainIds.has(p.domain_id)) continue;
    const cur = out.get(p.domain_id);
    if (!cur || p.created_at < cur.created_at) out.set(p.domain_id, p);
  }
  return [...out.values()];
}

/** Claim the grant for this post. Compare-and-swap on used_at, so two ticks
 *  can't both spend one grant. False = someone else has it (or no table). */
export async function claimFirstPost(domainId: string, postId: string): Promise<boolean> {
  try {
    const { data, error } = await supabaseAdmin()
      .from('first_post_grants')
      .update({ used_at: new Date().toISOString(), post_id: postId })
      .eq('domain_id', domainId)
      .is('used_at', null)
      .select('id')
      .maybeSingle();
    return !error && !!data;
  } catch {
    return false;
  }
}

/** Hand the grant back after a failed run: the owner got nothing. */
export async function releaseFirstPost(domainId: string, postId: string): Promise<void> {
  try {
    await supabaseAdmin()
      .from('first_post_grants')
      .update({ used_at: null })
      .eq('domain_id', domainId)
      .eq('post_id', postId);
  } catch { /* never mask the caller's real error */ }
}

/** The owner's grant, for the dashboard. Read through RLS. */
export async function myFirstPost(
  sb: SupabaseClient,
): Promise<{ domain_id: string | null; post_id: string | null; used_at: string | null } | null> {
  try {
    const { data, error } = await sb
      .from('first_post_grants')
      .select('domain_id, post_id, used_at')
      .maybeSingle();
    return error ? null : (data as any) ?? null;
  } catch {
    return null;
  }
}
