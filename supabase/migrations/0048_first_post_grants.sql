-- One free first article per verified site, no card needed.
--
-- WHY. Generation is paid-only (lib/billing, #93), so an account that never
-- checked out could not produce a single article, while the pricing section
-- promised "no card needed to see your first post". No outside sign-up had ever
-- seen Grove write for them. A first article costs about $0.12 plus a cover.
--
-- THE RULE. A grant is created when a site is verified (DNS, meta tag or file,
-- so the owner has proved control) by an account that is not otherwise entitled
-- to generate. It covers exactly one article, drained by the scheduler from the
-- intro topic provisioning queues. It is limited on BOTH axes, and the database
-- enforces it, not the code:
--   * one grant per account   (unique user_id)
--   * one grant per site      (unique host_key: the hostname, lowercased,
--                              without a leading "www."), across all accounts,
--                              for ever. A new account for the same site, or the
--                              same site deleted and re-added, gets nothing.
--
-- user_id and domain_id are ON DELETE SET NULL, not cascade, so that deleting
-- the account or the domain does not free the host_key for another try.
--
-- RLS: owners read their own row (the dashboard banner); every write goes
-- through the service role (verify route, scheduler).
--
-- Safe on arrival and safe to re-run. lib/first-post.ts fails CLOSED when this
-- table is absent: no grant, nothing generated, exactly the behaviour before.
create table if not exists public.first_post_grants (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  domain_id   uuid references public.domains(id) on delete set null,
  host_key    text not null,
  post_id     uuid references public.posts(id) on delete set null,
  granted_at  timestamptz not null default now(),
  -- Set when the scheduler claims the article; cleared again if that run fails,
  -- so a provider outage doesn't burn the grant.
  used_at     timestamptz
);

create unique index if not exists first_post_grants_user_uidx on public.first_post_grants (user_id);
create unique index if not exists first_post_grants_host_uidx on public.first_post_grants (host_key);
create index if not exists first_post_grants_domain_idx on public.first_post_grants (domain_id) where used_at is null;

alter table public.first_post_grants enable row level security;

drop policy if exists first_post_grants_select_own on public.first_post_grants;
create policy first_post_grants_select_own on public.first_post_grants
  for select using (auth.uid() = user_id);

comment on table public.first_post_grants is
  'One free article per verified site (unique host_key) and per account (unique user_id). See 0048.';
