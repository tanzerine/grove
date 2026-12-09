-- The territory check each monthly plan was built on (lib/strategy/territory.ts):
-- { at, verdicts: [{ territory, status, evidence, reasons, clusters, serp,
-- observed, avgKd }], budget: { slots: { category, problem, money, adjacent },
-- short } }. Which parts of the market this domain can win — the category,
-- the customer's problem, buyers' comparisons, the customer's adjacent work —
-- and how the month's slots were split because of it. Nullable and written in
-- a separate, fail-soft update after the insert, so the code tolerates this
-- column being absent until the migration lands.
alter table public.strategies
  add column if not exists territories jsonb;

comment on column public.strategies.territories is
  'Territory verdicts (open/contested/closed per category/problem/money/adjacent) and the slot budget this plan was routed by.';
