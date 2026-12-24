# CLAUDE.md — Grove

Onboarding for a new session. Read this first.

## What Grove is

Grove is an **agentic SEO autoblog SaaS**. A customer connects their domain; Grove
researches, writes, quality-gates, and publishes blog posts on autopilot, then
reports outcomes (reads, conversions, search share) back in plain language. The
product pitch is **retention + exposure for the customer's own domain** — it must
feel like an agentic marketing teammate, not a CMS.

Stack: Next.js 15 (App Router, RSC), React 19, TypeScript, Supabase (Postgres +
Auth + Storage + RLS), Tailwind, Replicate (LLM + image gen), Vitest. Deployed on
Vercel. Design system: paper/ink/moss palette, Clash Display + General Sans + DM
Mono, defined in `app/globals.css` (`--ink #1a2e1f`, `--moss #4e9e6a`,
`--clay`, `--paper`, `--line`).

## The two repos — DO NOT CONFUSE THEM

1. **grove** (this repo, `github.com/tanzerine/grove`, clone at `~/Downloads/grove`)
   — the SaaS: dashboard, pipeline, APIs, hosted blog at `/b/[slug]`, embed.js.

2. **ovenai** (`github.com/tanzerine/ovenai`, clone at `~/Downloads/ovenai` on `main`)
   — a *customer's* marketing site (Oven AI, oveners.com). Separate Next.js app.
   It consumes Grove's embed API and renders its own `/blog`. **When a user reports
   a bug on `oveners.com/blog`, it is almost always THIS repo, not grove** — the
   recurring "shows 6 / says AI / no author" issues all lived here.

   **oveners.com does NOT load embed.js at all** (an earlier version of this file
   claimed the list had moved to `#grove-blog`; verified false on 2026-08-02 —
   the live HTML has ovenai's own `m-blog-featured` markup and no embed script).
   Both blog surfaces are ovenai's own server-rendered React, fed by grove's
   embed *API*:
   - `/blog` (list) — `components/blog/BlogContent.tsx` + `lib/grove.ts`, which
     pages `/api/embed/host/oveners.com` server-side and draws its own cards,
     search, genre chips and pagination. **This duplicates embed.js's list
     logic**, so a list-level fix has to be made in both places — that's the
     cost of the current setup, not a bug to "fix" by assuming the embed is there.
   - `/blog/[slug]` (article) — renders the API's **`html`** field (ovenai#8,
     2026-08-02), so the sticky TOC rail, the CTA and the article chrome all come
     from grove and an upstream fix lands on oveners.com automatically. It maps
     grove's `--gv-*` properties onto its own tokens and scopes its prose CSS to
     `.grv-body`. Before that it rendered the `body_md` fallback, which is why
     the same post had a boxy inline TOC there and a sidebar on grove's copy.
     If you change the shape of `html`, check that page.

## Architecture (grove)

Four-layer agent loop (see `ARCHITECTURE.md` for detail):
`STRATEGY → GENERATION → MANAGER → ANALYTICS`, looping monthly.

- **Strategy** (`lib/strategy/`) — monthly plan per domain (goals, pillars, KPIs,
  publishing plan). `build.ts` (inferred) + `interview.ts` (owner input).
- **Generation** (`lib/pipeline/generate.ts`) — 5-step pipeline: site-profile →
  research (Tavily) → topic-refiner → writer → manager gate. Logs to
  `posts.generation_log` for the live UI timeline.
- **Manager** (`lib/pipeline/manager.ts`) — LLM evaluator, scores 0–100 across
  strategic_fit / marketing / craft / safety, action = approve|rewrite|reject.
  Never deletes a finished draft. Persists to `post_evaluations`.
  **Autopilot has no `review` state** (`routeDraft`): a draft the gate would
  hold gets ONE repair rewrite aimed at the manager's issues + the validator's
  blocking flags (`composeRepairInstructions`), then ships either way; only a
  draft still in the wrong language fails. Without autopilot every draft waits
  in `review`. Old autopilot review backlogs are released by the scheduler
  (step 3b) from leftover drain time, no quota, spread at the domain's cadence
  (`autopilotPublishAt`). MCP `create_draft` posts (no saved research) are
  never released — they stay the owner's to publish.
- **Analytics** (`lib/analytics/`) — first-party event stream (`post_events`),
  no third-party JS. `lib/strategy/review.ts` aggregates it into the monthly report.

**Throughput / capacity** (`lib/pipeline/capacity.ts`) — platform generation
capacity is `ticks per day × posts per tick`. Ticks/day is parsed from the
scheduler's schedule in `vercel.json` (its only source of truth); posts/tick is
whatever fits the invocation's wall-clock budget at the *measured* p80 cost of
recent generations (read back from `posts.generation_log`). **To raise
throughput, change the cron schedule — not the code.** Every figure follows
automatically, including the oversold-capacity flag on the admin overview
(`lib/anomaly.ts`), which compares sold plan quota against deliverable capacity.
Set `GROVE_TICK_BUDGET_MS` when the plan's real function ceiling is below the
route's declared `maxDuration` (Vercel Hobby caps at 60s regardless; on the
current Pro account the declared 300s is honoured, so leave it unset).

The account is on **Vercel Pro**, so sub-daily crons are allowed. Three hourly
300s functions, offset so they never fire together: the scheduler at :00,
`/api/cron/images` at :30, `/api/cron/strategy` at :45. Phases that don't need
every tick opt out — the Search Console sync runs on one tick a day
(`shouldSyncGsc`), handing its reserve back to generation on the other 23. If
you ever need more, `*/15 * * * *` is the next step and every figure follows.

**Real throughput is ~1 article per tick, so ~24/day (~720/month) — NOT the
~47/day this file used to claim.** Measured generation is ~138s p80, which does
leave room for two in a 300s tick on paper, but the drain also takes the fresh
draft's cover inline when it fits (`COVER_COST_MS`, 75s): 138 + ~60 = ~198s
elapsed, and 198 + 138 overruns 300, so the second article never starts.
`postsPerTick(300s, 138s)` reports the same 1. Size plans against 720/month —
50 customers fit on Starter (12/mo → 600) and do **not** fit on Growth
(40/mo → 2,000). The dial is the cron schedule, not the code.

**Work that needs a big uninterrupted slice gets its own cron.** Both images and
strategy were starved when they shared a tick with the generation drain, and
strategy's failure was silent: squeezed into 120s, it sat under
`strategyLlmCall`'s minimum budget and every automated plan was quietly built by
the cheap workhorse instead of the strategy model. If you add a step that needs
minutes rather than seconds, give it a route, not a slice.

**Free beta + feedback funnel** (0033/0034) — `lib/beta.ts` is the pure grant
logic and settles the precedence every reader follows: **comped > live Stripe >
beta grant > plan catalogue**. A beta grant is deliberately *not* `comped`: it is
bounded on both axes (`beta_posts_quota` posts/month, expiring at
`beta_expires_at`) because platform capacity is a fixed ~720 posts/month and an
unmetered guest spends a paying customer's share. `/dashboard/admin/beta` shows
what share of capacity is being given away. Codes live in `beta_coupons` (RLS on,
**no policy** — service-role reads only, so codes can't be enumerated) and
redemption is guarded by a CAS on `redeemed_count` plus `unique(user_id)` on
`beta_redemptions`. Customer→owner feedback is one table with a `kind`
discriminator (testimonial | shortcoming | complaint) — `lib/feedback.ts` for the
vocabulary, `lib/feedback-store.ts` for the queries, `/dashboard/admin/feedback`
for triage. **A testimonial reaches the landing page only when it is both
`consent_publish` and `published`**, checked on the way in (the admin PATCH) and
again on the way out (`publishedTestimonials`). The landing renders nothing when
there are no real quotes — that page has always refused invented social proof.

**Beta-tester outreach** (0035, `lib/outreach/`) — the top of that same funnel:
find Reddit posts whose author describes a problem Grove solves, and draft the
DM that offers them a beta code. `/dashboard/admin/outreach`.
- `screen.ts` (pure) — six `PainKind`s, each with patterns, a weight and, in
  `dm.ts`, its own bridge paragraph. Scoring is deliberately **asymmetric**:
  pain earns points slowly, and a `hard` blocker (`no_dm`, `competitor`,
  `for_hire`, `anti_ai`, deleted author) forces tier `skip` at any score. The
  expensive failure is never a missed prospect; it's a pitch sent to someone who
  said don't. Every verdict carries **evidence** — the author's own sentence —
  which is both what makes it auditable and what the DM's first line quotes.
- `dm.ts` (pure) — opener (their words) + bridge (per pain) + fixed spine. The
  spine is byte-identical in every variant on purpose: the honest caveat ("it
  won't get you a paying customer this month") only means something if it went
  out in every message. `personalize.ts` may rewrite **the opener and nothing
  else**, and falls back to the deterministic draft on any failure.
- **There is no send path anywhere in this feature, and adding one would be a
  mistake.** No OAuth, no Reddit write scope; drafts are copied out by a human.
  The review step between a regex score and a stranger's inbox is the product.
- `outreach_prospects` is unique on `(source, lower(author))` — that index is
  the guarantee nobody is DMed twice, including people already marked `skipped`.
- **Anonymous Reddit reads 403 from Vercel and a User-Agent does not fix it** —
  the block is on the IP range, not the client string. Confirmed in production
  on the first scan. The fix is app-only OAuth: set `GROVE_REDDIT_CLIENT_ID` /
  `GROVE_REDDIT_CLIENT_SECRET` (a "script" app at reddit.com/prefs/apps) and
  `fetchListing` reads from `oauth.reddit.com` instead, at a documented 100
  req/min. Unset → falls back to anonymous `www.reddit.com`, which works from a
  laptop. `GROVE_REDDIT_USER_AGENT` is still required either way.
  **The app-only token does not weaken the no-send rule**: `client_credentials`
  carries no user context, so it cannot message, post or vote — messaging needs
  a user-authorized write scope, which nothing here requests or stores.
  The 403 message differs depending on whether we were authenticated, because
  "get credentials" is the wrong advice for someone who already has them.

**Publication language** (0037) — `domains.language` (`en | ko | es | zh`,
default `en`) is the single input, and `lib/language.ts` is the single source
for every consequence: the writer/refiner/manager prompt fragments, the research
queries (a Korean article is researched against Korean sources), the scaffold
labels the post-processor splices in (`핵심 요약` / `## 자주 묻는 질문`, never a
translated variant — the extractors in `lib/takeaways.ts` and `lib/faq.ts` match
every language's labels so a correct article never gets a second, English
section stapled on), the fallback CTA sentence, the genre labels and byline, the
`inLanguage`/`<html lang>`/RSS `<language>` tags, and the reader chrome on the
hosted blog + `embed.js` (which gets `language` in the feed payload and mirrors
the string table itself — a static script on someone else's page can't import
`lib/`). **Length is measured in the language's own unit**: words for Latin
scripts, non-space characters for CJK, because `split(/\s+/)` reads a full
Chinese article as a few dozen "words" and a correct Korean one as thin. CJK
titles can't slugify, so the writer returns an ASCII `slug_hint` that
`postSlug(title, id, hint)` uses. The owner picks the language on
`/dashboard/voice`; existing posts are never retranslated. Adding a language is
one entry in `LANGUAGES` plus one line in the migration's CHECK — **only `en`
and `ko` have been exercised end to end**; `es`/`zh` are wired but unproven.
- **The language directive belongs in the USER prompt, first, and nowhere
  else.** The first version put it at the tail of each system prompt and all
  three models ignored it: grove's first `ko`-configured article came back
  entirely in English, having read `ko` correctly at every stage (the log said
  "3874 characters", a unit only `ko` prints). Worse, the manager — also told
  in its system prompt — read the one correct Korean sentence in the draft (the
  appended CTA) as a defect, flagged `language_consistency` at severity block,
  and had the article rewritten into English with a passing score. Same lesson
  `runSocialAdapter` already carries: this model attends to the user turn.
- **Root cause, found 2026-12-10: the workhorse never received ANY system
  prompt.** `llmCall` sent `system_prompt` / `max_tokens`; Gemini on Replicate
  takes `system_instruction` / `max_output_tokens`, and Replicate silently
  drops fields a model doesn't declare. The writer's brief, voice, samples,
  editorial rules and output delimiters all sit in its system prompt: 0 of 74
  articles in the prior 90 days opened with their brief's hook. Every "this
  model ignores the system prompt" lesson in this file was this bug.
  `replicateInput` (lib/llm) now maps fields per model family. Gemini is sent
  NO output cap on purpose: callers' caps never applied, and Gemini 3 Pro's
  always-on reasoning may count against `max_output_tokens`. Keep hard rules
  in the user prompt anyway — the user turn is still where they're safest.
- **`languageVerdict` is the check that doesn't trust a prompt.** Script-based,
  deliberately conservative (returns `unsure` rather than guessing), it drives
  one enforced redraft in `generate.ts` and then a `WRONG_LANGUAGE` validator
  flag that is **blocking** — an article in the wrong language is not a quality
  note, it's the wrong article, and nothing else in `BLOCKING_RULES` catches it
  because by every other measure the draft is fine.
- `forceCanonicalH1` stamps `brief.title` onto the H1, so a refiner that drifts
  back to English puts an English headline (and slug, and social card) on a
  correct Korean article. `pickTitle` drops the brief's title when it isn't
  native and takes the model's own.

**UI language** (`lib/i18n/`) — the language grove SPEAKS to the owner in.
**It is not a separate setting: it is the ACTIVE SITE's `domains.language`.**
One control, on `/dashboard/voice`, sets what a site publishes in and what the
dashboard speaks while you manage that site; picking it reloads and everything
changes at once, and switching sites switches the language with it.
- The first version made this a per-USER preference (auth metadata + a switcher
  in the account menu) on the theory that a Korean founder might run an English
  blog from a Korean dashboard. In practice it produced two controls that could
  disagree with no way to tell which had won: set one site to English, switch to
  it, and the dashboard stayed Korean. **If that split is ever wanted back, it
  belongs behind one explicit "dashboard language" override, not a second
  equal control.**
- `getUiLocale()` (`lib/i18n/server.ts`, wrapped in React `cache()`) resolves
  active site → `gv_lang` cookie → `en`. The cookie is only a fallback for
  surfaces with no site yet (onboarding); it is refreshed whenever the
  language is saved so it can never contradict the site.
- **The default is ENGLISH everywhere, and `Accept-Language` is never read.**
  An earlier version put the browser header between the cookie and `en` (and
  307'd `/` → `/ko` in middleware for Korean browsers), so a Korean visitor
  got a Korean landing, sign-up and onboarding without touching anything.
  That was reversed on 2026-09-12 as a product decision: every page, including
  onboarding, renders English until the visitor CHOOSES a language — the
  landing's nav switcher or `/dashboard/voice`, both of which write `gv_lang`.
  A header is not a choice. `tests/landing-locale.test.ts` greps the three
  files that resolve or route on language and fails on any header read, so
  bringing detection back has to be deliberate.
- **A route that already knows its domain uses `localeForDomain(domain)`**, not
  `getUiLocale()` — no extra query, and it cannot disagree with the row the
  route is writing to.
- **The SIGN-UP FUNNEL uses `getPublicUiLocale()` instead** — cookie → `en`,
  with the active site deliberately left out. Auth
  (`/login`, `/signup`) and every `/onboarding/*` step are translated and read
  the locale from `components/LocaleProvider` (a one-field client context;
  the dashboard's `useT` needs the whole Chrome object, which does not exist
  on a sign-up screen). Three entry points mount it: the two auth pages and
  `app/onboarding/layout.tsx`. Reading the SITE there would be wrong in the
  one case that matters — onboarding is where the owner picks what the site
  publishes in, so a Korean owner adding an English site would watch the flow
  flip language underneath them, mid-flow, with no control on screen.
- **`POST /api/domains` seeds `domains.language` from that same locale.**
  Without it the funnel dead-ends: a visitor who picked Korean in the nav →
  Korean signup → Korean onboarding → a domain defaulted to `en` → an English
  dashboard one click later. It is a starting value, changed on
  `/dashboard/voice` (still the one control), not a verdict. With no cookie
  it seeds `en`, which is the same default the rest of the funnel showed.
- **A sentence with markup inside it uses `tNodes(t('… {host} …'), {host: …})`**,
  never a t() call per fragment. Korean puts the object first and the verb
  last, so "Verify ownership of" + `<span>{host}</span>` type-checks, passes
  both guards, and renders backwards. Same lesson as the strategy hero.
- `strategyLanguageRule(pub, ui)` still takes two languages and still has a
  split-language branch. With one setting per site the two are always equal and
  it collapses to a single instruction; the branch is kept because it is pure,
  tested, and what a future "dashboard language" override would need.
- **English source strings ARE the keys** — `t('Waiting on you')`. No `en`
  catalogue to drift, conversion is a mechanical wrap, and a missing entry
  renders English instead of `dashboard.pipeline.title`. That's what makes
  shipping `es`/`zh` as scaffolds safe; `coverage()` tells the switcher how far
  along each is so nobody picks one expecting a finished translation.
- `t('Publishing|status')` disambiguates one English string that needs two
  translations; the `|context` half never reaches a reader.
- **RSC uses `await getT()`, client components `useT()`** (which reads the
  locale off the existing Chrome context — no second provider, no flash).
  `DashShell` must use `createT(chrome.locale)` because it RENDERS the provider
  and so sits outside its own context.
- **Module-level tables cannot call `t`** — they're evaluated once per process
  and would freeze whichever locale loaded the module first. They hold English
  and the render site translates; `msg('…')` marks those strings so the
  extractor still sees them.
- **TWO guards, and the second is the one that matters.**
  `tests/i18n-unwrapped.test.ts` fails on any user-facing literal that never
  reaches `t` — in the customer dashboard, in `app/onboarding/*`, and in
  `components/AuthForm.tsx`, `Landing.tsx` and `SiteNav.tsx` — the industry's
  `eslint-plugin-i18next/no-literal-string`, rebuilt as a test because this repo
  has no ESLint config and `npm test` is the gate. It exists because the
  catalogue guard below cannot see a string that was never wrapped.
  **It has been widened three times, each after a report of "still half
  English", and each miss was a SHAPE it did not scan, never a missing
  translation.** In order: JSX writes `didn&apos;t`, so a scan for `didn't`
  found nothing (68 strings); an attribute pattern forbidding both quote styles
  silently skipped every value containing an apostrophe (8); and requiring the
  text node to end at `<` missed `>Tracked by Analytics · {g.note}`, every
  `{\`… ${x} …\`}` template, and every `label:`/`unit:` in an object literal
  (74). It now scans all four shapes. **When something is still English,
  suspect the scanner's shape coverage first.** Its `isProse` check must reject
  code (`=>`, `.length`) and CSS — `>` also delimits JSX expressions, and an
  auto-fixer that mistakes `{list.map((m) => m.role === 'user' ? (` for a
  sentence rewrites working code into a string literal. That happened twice.
- **Translate whole sentences, never fragments.** `{t('Over the')} {range}, your
  content earned…` type-checks, passes both guards, and produces broken Korean,
  because the clause order differs. Fragments get rebuilt as one key with
  `{placeholders}`; `lib/strategy/brief.ts` composes the strategy hero that way.
- **A stored artifact is never retranslated.** A strategy row written before
  the language work holds English goals and slot topics forever — the page is
  translated, the CONTENT is whatever was generated. Rebuilding the plan is the
  only fix, and "the strategy page is half English" usually means exactly this.
- **`tests/i18n-coverage.test.ts` is the other guard**: it greps every `t(…)`/`msg(…)`
  in `app/`, `lib/` and `components/` and fails if Korean lacks an entry, if a
  translation invents a `{placeholder}`, or if a catalogue holds a key nothing
  uses. Adding an untranslated label to the dashboard breaks the build's tests,
  which is the only reason this stays finished.
- The agent's own replies follow the UI language too (`answerAssistant`,
  `composeBrief`) — and the language command goes FIRST IN THE USER PROMPT, for
  exactly the reason recorded under Publication language.
- **The strategy is the one artifact with TWO languages.** Pillar titles, slot
  topics and target keywords become articles, so they follow
  `domains.language`; goals, promises, notes and the strategist's replies are
  addressed to the owner, so they follow the UI language.
  `strategyLanguageRule(pub, ui)` writes the field-by-field instruction and
  collapses to one language when the two agree (the common case).
- **Keyword research was English no matter what the blog published in** — a
  planning bug, not a display one. `gatherKeywordDemand` pinned Google
  Autocomplete to `hl=en`, `variantsFor` appended "how to"/"best", and
  `classifyIntent`'s English regexes matched nothing in Korean, so every
  Korean keyword scored `informational` and the plan lost its
  commercial/transactional balance. All three are per-language now
  (`autocompleteLocale`, `keywordVariants`, `INTENT_PATTERNS`), and English
  stays a SECOND pass for intent because "best"/"vs"/product names appear
  inside non-English queries constantly.
- Topic suggestions (`/api/topics/suggest`) follow the PUBLICATION language,
  LLM path and offline templates alike: a suggestion the owner queues becomes
  an article title verbatim.
- Deliberately NOT translated: `/dashboard/admin/*` (only the operator sees
  it), and the legal pages.

**The marketing landing** (0038) is the one translated surface a SEARCH ENGINE
sees, so it is the one that does NOT resolve its language from the request.
`lib/landing-locale.ts` is the whole policy.
- **A real URL per language** — `/` and `/ko`, declared to each other by
  `alternates.languages` (`landingAlternates()`, including `x-default`) and
  both in the sitemap. Vary the language on `Accept-Language` at `/` instead
  and Googlebot — US IPs, `en` headers — only ever sees English, so the Korean
  page exists and is unfindable by search. For a product that sells SEO that
  is not a small bug. Sharing breaks the same way: a link pasted in a Korean
  group chat would render per-recipient.
- **No detection at all.** `/` is English for every first-time visitor;
  `/ko` is reached through the nav switcher or a shared link. There used to
  be a `landingRedirect()` (a one-time 307 from `/` to `/ko` for Korean
  browsers, skipped for bots and once `gv_lang` was set) — removed with the
  English-default decision above. Middleware no longer touches language.
- **`LANDING_LOCALES` is deliberately shorter than `LANG_CODES`** — `es`/`zh`
  are UI scaffolds with no landing, because a half-translated landing that
  gets INDEXED is worse than an English one. Adding a language means one entry
  plus a complete catalogue.
- The nav switcher (`components/LangSwitch.tsx`) writes `gv_lang` and does a
  full load, so picking Korean there carries into signup, onboarding and the
  dashboard. `SiteNav` takes `locale` (via `createT`, so it works in the
  server-rendered /blog and the client-rendered landing alike) and renders the
  switcher only when `langSwitch` is passed — the landing is the only page
  that exists at a URL per language.
- **`sample()` (`lib/i18n`) marks English that is English ON PURPOSE** — the
  demo customer's article titles, keywords and hostname inside the product
  mockups. grove doesn't translate customers' articles, and those panels sit
  beside PNG screenshots of the real English product. It is the mirror of
  `msg`, and it is what lets `tests/i18n-unwrapped.test.ts` scan Landing.tsx
  at all: unmarked, that file reports forty article titles and buries the one
  real finding. A test bounds it to ≤20 words so it can't become an escape
  hatch for prose.
- `lib/plans.ts` blurbs/features and `lib/site.ts` title/description are
  `msg`-marked and translated at their render sites (the pricing table, the
  billing page, `app/ko/page.tsx`). The `<title>` there needs
  `title: { absolute: … }` or the root layout appends `· grove` twice over.
- **`<html lang>` stays `en`**; the landing sets `lang` on its own wrapper.
  Changing the root attribute means reading the request in the root layout,
  which would opt every route — blog pages included — into dynamic rendering
  to change one attribute. hreflang + per-language canonical are the signals
  that actually drive language targeting.
- `UI_LANG_COOKIE` lives in `lib/i18n/index.ts`. It used to sit in a
  dependency-free `lib/i18n/detect.ts` so middleware could read it without
  pulling the catalogues into the edge bundle; with middleware out of the
  language business that file is gone. **If middleware ever needs the cookie
  name again, put the constant back in an import-free module** — `lib/i18n`
  imports all four catalogues.
- Auth and onboarding are the opposite case — unindexed, so they carry no
  switcher and stay at one URL, reading the cookie the landing's switcher (or
  Brand voice) wrote, else English.

**Keyword research** (`lib/keywords/`, `lib/strategy/icp.ts`, `build.ts` steps
2–5) — the one place the numbers were graded against a real outcome is
oveners.com (2026-09-16, GSC vs the ledger), and three lessons came out of it:
- **DataForSEO KD is a gate, not a picker.** It is a backlink count over the
  top 10, read verbatim (`parseLabsItem`), and it is blind to domain authority
  and SERP shape: `pixel 3d icon pack`, `messenger 3d icon` came back KD 0
  because the ranking pages are Play Store / Flaticon assets with no page-level
  links. A blog post does not beat those. Keep the ≤30 ceiling; don't rank by
  KD alone.
- **Ads volume undercounts the tail by 10–30x and the database is missing most
  real queries.** "3d icon generator" was 20/mo in Labs and showed oveners'
  page-2 result 627 times in 28 days; 17 of the site's top 20 queries weren't
  in Labs at all. So the 100/mo floor deleted the site's whole winning
  cluster. `ScoredKeyword.revealed` carries GSC impressions and
  `effectiveVolume` = max(bought, observed) is what the floor, the score and
  the cluster total read. Never fabricate volume from impressions; state both.
- **Search Console is a keyword SOURCE** (`lib/keywords/gsc-seeds.ts`), not
  only a report paragraph. Top-20 queries become Labs seeds (one per
  token-containment bucket), position > 20 queries become candidates with
  their impressions, and a top-10 / no-click / unknown-word query is a
  competitor name (`iconikai`, 607 impr, 0 clicks) that `buyerIntentSeeds`
  turns into `{name} alternative` / `{name} vs`. **Top-20 queries are seeds,
  never targets** — a page of ours owns them (the near-winner rule).
- The profile's buyer half — `competitors` / `workarounds` / `use_cases` —
  exists because the informational fields (`vocabulary`, `pains`) cannot
  produce "illustrator 3d logo" or "iconikai alternative", and those were the
  site's best commercial impressions. Workarounds/use cases bypass
  `seedCandidates` on purpose: it splits on "for", and "3d icons for saas
  landing page" is one query.
- Labs returns every string in a Google Ads close-variant bucket carrying the
  bucket's volume ("dog the blog" ×9 at 60,500 each). `collapseCloseVariants`
  (same content tokens + same volume) folds them before anything is summed.
  `exact_match: true` on `keyword_suggestions` is what stops a seed's single
  word matching a Disney show in the first place.

Other key surfaces:
- `lib/agent-brief.ts` — plain-English weekly brief on the dashboard home.
- `lib/seo.ts` — **single source for every public blog URL** (`blogHomeUrl`,
  `blogPostUrl`, `appBase`, `isBot`, `subdomainSlugFromHost`). Never hand-build a
  blog URL; use these so canonical/sitemap/RSS/social/webhook shapes can't diverge.
- `lib/blog-genre.ts` — `genreFor(format, title)` (maps pipeline format → reader
  genre, EN+KO heuristics), `authorFor(profile, host)` (founder name or
  "{Business} Team", never "AI").
- `lib/related-posts.ts` / `lib/internal-links.ts` — retention + in-body SEO links
  (CJK-aware tokenizer).
- `lib/social/` — OAuth posting (X/LinkedIn/IG) + outbound webhook fallback.
- `public/embed.js` — the customer-facing embed. Modes: `#grove-blog` (full blog
  SPA), `#grove-widget` (teaser), `#grove-feed` (legacy). `data-article-base`,
  `data-accent`, `data-count`, `data-blog-url`, `data-theme` (light|dark|auto),
  `data-host` (pin the domain instead of auto-detecting — previews and localhost
  don't own a blog). Every surface color must resolve through a `--gv-*`
  property or dark mode half-applies; `tests/embed-theme.test.ts` enforces it.
- **The embed's SEO hinges on one thing: does the domain have a crawlable base?**
  `lib/embed-seo.ts embedSeoStatus()` is the single answer, read by both the
  dashboard badge and the list API's `blog_base` field. With a base (subdomain
  or `canonical_blog_base`), embed.js links cards at real URLs **by default** —
  `data-article-base` is now only an override, so connecting a subdomain
  upgrades snippets already pasted on customer sites with no edit. Without one,
  articles open in the hash reader at `#grove/<slug>`, which no crawler indexes:
  the reader then injects `rel=canonical` + Article JSON-LD pointing at the
  crawlable copy and **restores the page's original canonical on the way back**
  (`tests/embed-head.test.ts` runs that round-trip against a fake DOM — an
  article canonical left on the list view is worse than none). Subfolder
  customers get proxy configs from `lib/rewrite-snippets.ts`.
- **MCP content API** (`lib/mcp/`, `app/api/mcp`, `/dashboard/mcp`) — the answer
  for a customer with a *thick* blog: they already have a content layer (MDX in
  a repo, a CMS, their own pipeline) and want grove's articles INSIDE it, not an
  embed beside it. Their coding agent connects over MCP and pulls finished
  articles already shaped for that layer. **This is a second distribution path,
  not a replacement** — embed, hosted mirror and MCP all serve the same posts.
  - Transport is Streamable HTTP, stateless, hand-rolled (no SDK): one POST of
    JSON-RPC in, one JSON response out, no session id, no SSE. `lib/mcp/protocol.ts`
    is the framing; `GET /api/mcp` is deliberately 405 (grove never pushes).
  - Auth is a per-user bearer key, `gv_mcp_…`, **stored only as sha256** and
    looked up by that digest (0036). `lib/mcp/auth.ts` is the entire security
    boundary: handlers run on the service-role client, so every query is scoped
    by hand through `resolveSite()` — a posts query without a resolved
    `domain_id` is a cross-tenant read. `mcp_keys` has RLS with **no policy**
    (service-role only, same reasoning as `beta_coupons`).
  - `create_draft` is the one tool that ADDS content, and only as a draft in
    `review` — the same queue a pipeline draft waits in, published only by the
    owner. Idempotent on (site, title); refuses a title that already exists as
    a published/scheduled article. Frontmatter and a leading H1 are stripped
    (`lib/mcp/draft.ts`) and the title becomes the H1. **Never add a publish,
    edit or delete tool** — `tests/mcp-tools.test.ts` pins the write list.
  - Connecting is keyless by default: the 401 names grove's OAuth server, so
    a client registers, opens the consent screen and keeps the token itself
    (#295). Keys are the headless fallback. `consentOriginAllowed` accepts the
    www twin of `appBase()` — production served on www once and every Allow
    click 403'd.
  - `pull_new` is the incremental sync and `mcp_deliveries` is its ledger: the
    agent records where each article went live, so the next pull returns only
    what's genuinely new and the dashboard can show what actually shipped.
  - **Two things break silently once the customer renders the articles**: the
    analytics beacon stops firing (so `reads`, the whole reporting surface and
    the monthly strategy loop go blind) and grove's mirror stays canonical. The
    `integration_guide` tool leads with both, and `set_canonical_base` writes
    the same `domains.canonical_blog_base` the dashboard form does — via
    `normalizeCanonicalBase`, never raw.
  - Formatters live in `lib/mcp/format.ts`. `mdx` escapes `{` and bare `<`
    **outside code fences**: markdown renderers tolerate them, the MDX compiler
    doesn't, and an import that breaks the customer's build is worse than no
    import at all.
- **grove's own blog is at `/blog/<slug>`** (2026-10-18), not
  `/b/trygroveai-com-o6hf/<slug>`. `lib/seo` `OWN_BLOG_SLUG` gives that one row
  the hosted path `/blog` (`hostedBlogPath`), so every builder — canonical,
  sitemap, RSS, JSON-LD, OG, in-blog links — emits it with
  `canonical_blog_base` still NULL. Middleware (`ownBlogRoute`) rewrites
  `/blog/*` onto the same `app/b/[slug]/*` routes every customer uses and 301s
  the old `/b/<own-slug>/*` URLs; other customers' `/b/<slug>` are untouched.
  `/blog` is therefore the hosted hub, not an embed page — there is no
  `app/blog/` any more, and a file added there would be shadowed by the rewrite.
- **grove eats its own dogfood**: the landing's "Our blog runs on grove"
  section mounts the customer embed via `components/GroveEmbed.tsx`, against
  grove's own `trygroveai.com` domain row.
  Deliberately no bespoke CSS there — a rendering bug is a bug in embed.js, so
  fix it upstream. NOTE: load embed.js with `next/script` (`afterInteractive`),
  never a bare `<script async>` — the bare tag can beat hydration and React
  then deletes the mounted DOM. The cards point at `/blog/<slug>`
  (`data-article-base`) so they stay crawlable.
- **www → apex is a 308 in middleware** (`wwwToApex`), pages only: `/api/*`,
  `/.well-known/*` and non-GET requests are exempt so MCP POSTs and OAuth
  discovery never see a redirect (see the #295 consent history).
- **Signup attribution**: middleware stamps a first-touch cookie `gv_ft`
  (referrer, utm_*, landing path; `lib/attribution.ts`) on a visitor's first
  page load; `AuthForm` passes it to `signUp({ options: { data } })` and
  `/auth/callback` writes it for brand-new Google accounts. It lands in
  `user_metadata.first_touch` — measured, beside the self-reported
  `referral_source`.
- `app/dashboard/QualityCharts.tsx` — ScoreRing / RubricBars / QualityColumns;
  `bandColor()` is the single source for score-band colors (≥70 moss, ≥40 amber, else red).

## Working conventions

- **Match the surrounding code.** Inline styles with CSS vars are the norm in
  dashboard/blog components; no styled-components/CSS modules. Pure logic lives in
  `lib/` and is unit-tested; React pages stay thin.
- **Verify before claiming done:** `npm test` (Vitest) AND `npm run build`. The
  build type-checks (`next.config.mjs` has `typescript.ignoreBuildErrors: false`),
  so a green build is the type gate. Tests live in `tests/*.test.ts`.
- **Write tests for pure functions** you add in `lib/` (genre, seo, related-posts,
  internal-links, agent-brief, social all have suites — follow their style).
- **PR workflow:** branch → commit → push → `gh pr create` → merge. Commit messages
  end with `Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>`. For messages
  with quotes/arrows, use `git commit -F <file>` (shell mangles `→`/quotes).
- **MERGE RULE:** grove PRs may be merged to `main` WITHOUT per-merge confirmation
  (standing user instruction). **ovenai PRs must NOT** — ask first.
- **Never `git push` straight to `main`** (the harness blocks it) and never `db push`
  to production without explicit user OK — both are guarded on purpose.

## Supabase

- Project ref `lojgijnjagaozrrpjlbj`. CLI is linked locally (no `.env` in repo —
  secrets live in Vercel). Migrations in `supabase/migrations/` (0001–0036).
- History was repaired so 0001–0009 are marked applied; `npm run db:push` applies
  only new ones. **Always run `supabase migration list` first instead of trusting
  this file** — as of 2026-08-14, **0001–0036 are all applied** (verified against
  `information_schema`, not just the migration list). 0029
  (`strategies.planned_by`) records which model built each plan; the insert in
  `lib/strategy/ensure.ts` retries without the column, so an unapplied migration
  there degrades to "no diagnostic" rather than "no plan". 0036 (`mcp_keys`,
  `mcp_deliveries`) is the newest: both tables exist, RLS on, `mcp_keys` with
  zero policies as intended.
- **Version numbers collide, because branches don't see each other's migrations.**
  0036 (`mcp_keys`) was written as 0035 on a branch cut before 0035
  (`outreach_prospects`) existed anywhere local; by push time that number was
  already applied in production, and the file had to be renumbered. Both are in
  the tree now, which is exactly what makes this easy to forget. So: **the live
  `migration list` is the only source of truth for the next free number** —
  `ls supabase/migrations/` tells you what your branch knows, which is a
  different question. A local file whose version is already applied under a
  different name is the failure to look for.
- **MERGING A MIGRATION TO `main` APPLIES IT. This is now confirmed, not
  suspected.** 0029 was live before its session ever pushed, and the guess was
  "a Supabase GitHub integration, or a concurrent session". 0043 settled it:
  merged at 12:09, and it appeared in `schema_migrations` **under its own
  repo version `0043`**, correctly keyed, with nobody running `db:push`.
  So the integration is real, it uses the filename's version, and it is the
  normal path to production. Write migrations to be safe on arrival, and
  always verify live schema state rather than assuming your own `db:push` is
  the gate.
- **After merging, WAIT AND RE-CHECK before applying anything yourself.** The
  integration takes a minute or two. 0043 was checked seconds after the merge,
  read as unapplied (`schema_migrations` still at 0042), and was then applied
  through the Supabase MCP — which landed a SECOND row under a generated
  timestamp while the integration's correct `0043` row arrived in the same
  window. The migration was `if not exists` so the schema was fine and the
  duplicate row was deleted by hand, but an irreversible migration would not
  have been fine. The check is `select max(version) from
  supabase_migrations.schema_migrations` plus the actual column in
  `information_schema`; re-run both immediately before you apply, not once.
- `domains.canonical_blog_base` makes the customer's own URLs canonical
  everywhere (rel=canonical, sitemap, RSS, social). It must also be SET per
  domain — the column existing isn't enough.
- `domains.custom_blog_hostname` (0026) — customer CNAMEs e.g. `blog.acme.com`
  at grove; middleware serves the whole blog there (zero customer code). Read it
  via `lib/seo canonicalBaseFor()/servedBlogBaseFor()`, never raw. The hostname
  must ALSO be attached to the Vercel project or Vercel won't route/TLS it —
  DNS + DB alone aren't enough. This attach is now **automated**: setting the
  hostname (settings API) attaches it to the Vercel project via
  `lib/vercel/domains.ts`, and `/api/cron/domains` (daily 02:00) re-attaches
  idempotently to self-heal transient failures. The dashboard embed page polls
  `/api/domains/hostname-status` (attach + DNS + serving probes; pure
  classification in `lib/hostname-status.ts`) so setup is a self-verifying
  checklist. Both attach paths no-op when
  `VERCEL_API_TOKEN`/`VERCEL_PROJECT_ID` are unset (manual attach is the
  fallback), so the feature still serves once the host is added by hand.
- **Applying a migration through the Supabase MCP re-keys it.** `apply_migration`
  records the row under a generated timestamp version (`20260812122243`), not the
  repo's `0035`. The CLI then reads 0035 as unapplied and `db push` re-runs the
  file — harmless when it's `if not exists` throughout, and not harmless
  otherwise. 0035 was repaired by hand (`update schema_migrations set version`),
  and 0036 hit exactly the same thing a fortnight later — assume it happens every
  time. If you apply through the MCP, check `schema_migrations` and re-key it to
  match the filename.
- `supabase/.temp/` is gitignored (CLI artifacts).

## Env vars that gate features (set in Vercel, not the repo)

- `REPLICATE_API_TOKEN` — generation. `NEXT_PUBLIC_APP_URL` — canonical origin.
- `GROVE_BLOG_ROOT_DOMAIN` — when set, blogs serve at `{slug}.{root}` (needs wildcard
  DNS + Vercel wildcard domain); unset → `/b/{slug}` paths.
- `SOCIAL_TOKEN_KEY` — AES key for stored OAuth tokens (unset = plaintext fallback,
  dev only). `X_/LINKEDIN_` client creds gate the social Connect buttons.
- `RESEND_API_KEY` — weekly digest emails (degrades gracefully if unset).
- `CRON_SECRET` — guards `/api/cron/*`.
- `VERCEL_API_TOKEN` / `VERCEL_PROJECT_ID` / `VERCEL_TEAM_ID` — auto-attach a
  customer's `custom_blog_hostname` to the Vercel project (needs a token with
  Domains scope). Unset → auto-attach no-ops, hostname must be added by hand.

## Gotchas learned

- ovenai's local `next build` fails on `/api/stripe-webhook` (`supabaseUrl is
  required`) because its env isn't in the local checkout — Vercel has it. Verify
  ovenai with `npx tsc --noEmit` instead. Its `next dev` doesn't run either:
  Clerk middleware throws `Missing publishableKey` on EVERY route, so you cannot
  render an ovenai page locally at all. To check an ovenai blog change visually,
  rebuild the page's markup + CSS in a scratch HTML file against the live
  `/api/embed/host/...` payload (CORS is open), then confirm on the Vercel
  preview or after deploy — and say which of the two you actually did.
- Public blog pages cache the feed ~5 min (`revalidate: 300` / CDN s-maxage). After
  a deploy, allow a few minutes before concluding a change didn't work.
- **`/api/track` must echo the Origin, never `*`** (`lib/analytics/cors.ts`).
  `sendBeacon` is always credentialed and browsers refuse a wildcard for that,
  so every cross-origin event (embed.js, MCP customers, oveners.com/blog) was
  dropped until 2026-12-24 while `sendBeacon` returned true. Analytics from
  before that date undercount every surface grove doesn't serve itself.
- **Onboarding order is domain → verify → about → mcp.** The survey used to come
  first; 5 of the 9 sign-ups since September finished or left it and never
  entered a domain. Keep nothing in front of the domain field.
- **One free article per verified site** (`lib/first-post.ts`, 0048). Verifying a
  site with no plan creates a grant; the scheduler drains that site's oldest queued
  post once, without quota, strategy or materialize. Limits live in the database
  (unique `user_id`, unique `host_key` = host without `www.`) and every helper
  fails closed. It is not part of `entitlementFrom`: nothing else unlocks.
- A generation that fails on a provider blip is re-queued by the scheduler up to
  `MAX_REQUEUES` times (`lib/pipeline/requeue.ts`); other errors go to `failed`.
- `reads` feeds the strategy loop, so it's incremented for humans only (bot UAs
  filtered via `lib/seo.ts isBot`).
- Social URLs come from `lib/seo` builders (and `lib/social/compose.blogUrlFor`
  delegates to them) — keep it that way.
