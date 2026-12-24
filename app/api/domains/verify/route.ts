import { NextResponse, after } from 'next/server';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { verifyDomainOwnership } from '@/lib/verify-domain';
import { provisionDomain } from '@/lib/pipeline/provisioning';
import { grantFirstPost } from '@/lib/first-post';
import { captureServer } from '@/lib/analytics/capture-server';

/** Covers the site crawl that runs in after(). */
export const maxDuration = 300;

const body = z.object({ id: z.string().uuid() });

export async function POST(req: Request) {
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const { id } = body.parse(await req.json());
  const { data: domain, error } = await sb.from('domains').select('*').eq('id', id).eq('user_id', user.id).single();
  if (error || !domain) return NextResponse.json({ error: 'not found' }, { status: 404 });
  if (domain.verified_at) return NextResponse.json({ ok: true, already: true });

  const result = await verifyDomainOwnership(domain.hostname, domain.verify_token);
  if (!result.ok) return NextResponse.json({ ok: false, reason: result.reason });

  await sb.from('domains').update({ verified_at: new Date().toISOString() }).eq('id', domain.id);
  // One free article for this site if the account has no plan (0048). Before
  // provisioning, so the intro topic it queues is drained on the next tick.
  // Fail-closed: any error means no grant, never a failed verification.
  const firstPost = await grantFirstPost(user.id, domain);
  if (firstPost !== 'already_entitled') {
    await captureServer(user.id, 'first_post_granted', { outcome: firstPost }).catch(() => {});
  }
  // after(), not a bare timer: Vercel may freeze the function once the response
  // is sent, and the crawl + first queued topic would never happen.
  after(() => provisionDomain(domain.id).catch((e) => console.error('[provision]', domain.id, e)));
  return NextResponse.json({ ok: true, via: result.via, first_post: firstPost === 'granted' });
}
