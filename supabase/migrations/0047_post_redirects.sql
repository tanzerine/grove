-- Retiring a post into another one (duplicate consolidation).
--
-- When two articles compete for the same searches, the weaker one is retired
-- and its URL 301s to the one that is kept, so links and search history carry
-- over instead of hitting a 404. A retired post keeps its row, body and slug;
-- it just stops being published:
--
--   update posts set status = 'retired', redirect_to = '<kept post slug>'
--    where domain_id = … and slug = '<old slug>';
--
-- redirect_to is a slug in the same domain. The hosted article route and the
-- embed article API follow it (up to a few hops) to a published post; if the
-- target is not published, the old URL 404s as before. Undo by setting the
-- status back to 'published' and redirect_to to null.
--
-- Safe on arrival and safe to re-run. The code reads redirect_to fail-soft, so
-- it tolerates this migration being absent.
alter type public.post_status add value if not exists 'retired';

alter table public.posts
  add column if not exists redirect_to text;

comment on column public.posts.redirect_to is
  'Slug (same domain) that this retired post 301s to. Only followed when status = retired.';

create index if not exists posts_retired_slug_idx
  on public.posts (domain_id, slug) where redirect_to is not null;
