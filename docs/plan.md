# Lucas's Journey — development plan

Dec 15, 2026 · @Lucas

## Overview

Lucas's Journey (repo `lucas-journey`) turns the portfolio design doc and the scroll prototype into an open source Astro site at lucasgomes.dev.br, with a small Kotlin contact API on Railway. The work runs in ten phases. Phase 1 ships a "Hello world" to the real domain and an API health check to Railway, so every later phase lands on live, tested pipelines. The site launches after Phase 7; the mini-game, WhatsApp forwarding and Portuguese follow.

| Phase | Goal | Ends when |
| --- | --- | --- |
| 1. Setup | Repo, tooling, CI, both deploys, domains | "Hello world" is live at https://lucasgomes.dev.br and /health answers at api.lucasgomes.dev.br, both from `main` |
| 2. Design system and shell | Tokens, fonts, themes, gable nav, five empty sections | The shell matches the prototype in both themes |
| 3. Rocket and flight | Rocket SVG and the scroll-driven flight | Lift-off to landing works both ways; phone layout chosen |
| 4. Content sections | Projects, Skills graph, Experience from Markdown | Real content, no sample labels |
| 5. Contact API | Ktor service and the live form | A message from production reaches your inbox |
| 6. Easter egg handoff | Bubble, capsule to disc, game window | The handoff matches the prototype |
| 7. Polish and launch | SEO, performance, accessibility, CV, 404 | Public launch |
| 8. Mini-game | The Galaga-style shooter | Playable on desktop and touch |
| 9. WhatsApp forwarding | Contact messages also reach WhatsApp | Forwarding works without exposing your number |
| 10. Portuguese | `/pt/` version | Both languages live |

Reference: the [design doc](https://claude.ai/artifact/UT4zvBZRE4USG3miALv4Xy) and the [scroll prototype](https://claude.ai/artifact/BLCrPEUUDV4hqZyCc7XCaQ).

## Technical decisions

Lucas chose the first seven rows on 15 Dec 2026. The rest are defaults picked to match those choices. On 16 Dec 2026 the runtime changed to Node 26 LTS and npm.

| Area | Choice | Why |
| --- | --- | --- |
| Site framework | Astro, static output, TypeScript strict | Markdown content collections, islands for the rocket, graph and game, built-in i18n for Portuguese later |
| Hosting | GitHub Pages for the site; Railway for the API at `api.lucasgomes.dev.br` | Free static hosting from the repo; Railway is already your home for services |
| Tests | Vitest (unit) and Playwright (end-to-end) | Both run locally and in CI |
| Contact | Own API from the start, Kotlin + Ktor | Secrets stay server-side; WhatsApp forwarding plugs in later |
| Repo | One repo, `web/` and `api/` | One place for code, docs and issues; separate CI jobs and deploys |
| Styles | Plain CSS with design tokens (custom properties) | Matches the prototype; both themes from one set of variables |
| DNS | Registro.br | Where lucasgomes.dev.br is registered |
| Runtime | Node 26 LTS, npm (bundled with Node) | The current Active LTS, supported until April 2029; Astro 7 needs Node 22.23.4 or later. Changed from Node 22 and pnpm on 16 Dec 2026 |
| Animation | GSAP with ScrollTrigger and ScrollToPlugin | Proven in the prototype; free, plugins included |
| Graph | force-graph | Proven in the prototype |
| Icons and fonts | Lucide, Simple Icons (GitHub); Didact Gothic and Grenze Gotisch via Fontsource | Self-hosted, no runtime calls to Google |
| Spam protection | Cloudflare Turnstile | Free; public site key in the page, secret key only in the API |
| API build | Gradle (Kotlin DSL), JDK 21, Docker image on Railway | Standard Ktor setup |
| API tests | Ktor `testApplication` with JUnit 5 | The Kotlin counterpart of Vitest |
| Linting | ESLint + Prettier and `astro check` (web); ktlint (api) | Consistent style for contributors |
| Code licence | MIT | Common for portfolio code; content (texts, images, CV) is all rights reserved |

## Architecture

*Diagram: The site is static; only the contact form talks to a server (architecture · static site, one API, three outside services)*

GitHub Pages serves everything the visitor sees; the browser only calls the API when the contact form is sent, and only the API holds secrets.

**Repo layout**

```text
lucas-journey/
├─ docs/                 design.md, plan.md
├─ web/                  Astro site
│  ├─ src/
│  │  ├─ components/     Nav, Rocket, ThemeToggle, sections…
│  │  ├─ content/        projects/, skills/, timeline/ (Markdown)
│  │  ├─ scripts/        motion, graph, game modules (TypeScript)
│  │  ├─ styles/         tokens.css, global.css
│  │  └─ pages/          index.astro, 404.astro
│  ├─ tests/            unit/ (Vitest), e2e/ (Playwright)
│  └─ .env.example
├─ api/                  Ktor service (Phase 5)
│  ├─ src/main/kotlin/  routes, validation, sinks
│  ├─ src/test/kotlin/
│  ├─ Dockerfile
│  └─ .env.example
├─ .github/             workflows/ (ci.yml, deploy-web.yml), dependabot.yml
├─ .githooks/           pre-commit (gitleaks)
├─ .gitleaks.toml
├─ CLAUDE.md
├─ LICENSE
└─ README.md
```

## Open source and secrets

Everything in the repo is public, so nothing personal or secret is ever committed. Configuration comes from environment variables. One catch with Astro: any variable prefixed `PUBLIC_` is baked into the page every visitor downloads, so it must never hold a secret.

**Rules**

- `.env` files are git-ignored; each app commits a `.env.example` with dummy values and a comment per variable.
- Secrets live in exactly two places: Railway variables (API) and GitHub Actions secrets (only if a workflow needs one).
- The phone number, private email and any API keys never appear in code, content, tests, commit messages, screenshots or logs.
- Test fixtures use `example.com` addresses and Cloudflare's published Turnstile test keys.
- The API never logs message bodies or sender emails, only a request id and the outcome.
- Images are stripped of EXIF data; the CV PDF has no phone number or street address.
- Guards: gitleaks in CI and as a pre-commit hook; GitHub secret scanning with push protection; Dependabot; `main` protected and merged only through pull requests with CI green.

**Environment variables**

| Variable | App | Public? | Holds |
| --- | --- | --- | --- |
| `PUBLIC_SITE_URL` | web | Yes | `https://lucasgomes.dev.br` |
| `PUBLIC_API_URL` | web | Yes | `https://api.lucasgomes.dev.br` |
| `PUBLIC_TURNSTILE_SITE_KEY` | web | Yes | Turnstile site key (public by design) |
| `PUBLIC_CONTACT_EMAIL` | web | Yes | Address shown in the contact section and the failed-send banner |
| `ALLOWED_ORIGINS` | api | No | Origins allowed by CORS, e.g. the site URL |
| `TURNSTILE_SECRET_KEY` | api | Secret | Validates the Turnstile token server-side |
| `MAIL_API_KEY` | api | Secret | Email provider key (provider chosen in Phase 5) |
| `MAIL_FROM` / `MAIL_TO` | api | Secret | Sender address and your private inbox |
| `RATE_LIMIT_PER_HOUR` | api | No | Messages allowed per IP per hour |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TO`, `WHATSAPP_TEMPLATE` | api | Secret | Phase 9 only; `WHATSAPP_TO` is your number |

The GitHub Pages deploy needs no stored secret: it authenticates with the workflow's built-in token. Railway deploys the API straight from the repo.

## Phases in detail

Each phase is one or more pull requests into `main`. A phase is done only when its tests pass in CI and its result is live.

### Phase 1 — Setup and hello world

A public repo with the full toolchain, deploying a one-page "Hello world" to https://lucasgomes.dev.br and a bare API health check to https://api.lucasgomes.dev.br.

- **Repo:** `lucas-journey`, public, MIT `LICENSE` for the code (texts, images and the CV stay all rights reserved, stated in the README), `README` (what it is, how to run it), `.gitignore`, `.editorconfig`, `.nvmrc` (22), `CLAUDE.md` with project conventions, and `docs/` holding the design doc and this plan as Markdown.
- **web/:** Astro with TypeScript strict and npm. One page that says "Hello world" in Didact Gothic, `site` set to `https://lucasgomes.dev.br`, a `.env.example`.
- **api/:** a bare Kotlin + Ktor service (Gradle Kotlin DSL, JDK 21) with one route, `GET /health`, returning `{"status":"ok"}`. It reads only Railway's `PORT`, so it needs no secrets; the contact endpoint arrives in Phase 5.
- **API deploy:** a Dockerfile in `api/`; a Railway service watching `api/`, with `/health` as its health check path; custom domain `api.lucasgomes.dev.br` with a CNAME at Registro.br.
- **Quality:** ESLint, Prettier and `astro check`; one sample Vitest test; one Ktor `testApplication` test that `/health` returns 200; one Playwright test that the page loads with the right title, run against `astro preview`.
- **CI** (`.github/workflows/ci.yml`, on every pull request and push): install, lint, type-check, unit tests, build, Playwright, gitleaks; for api/, a Gradle build and test run.
- **Deploy** (`.github/workflows/deploy-web.yml`, on push to `main` touching `web/`): build with the official Astro action and publish with GitHub's Pages deploy action. Pages source set to "GitHub Actions"; with that source, no `CNAME` file is needed ([GitHub docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)).
- **Domain (manual, at Registro.br and GitHub):** verify lucasgomes.dev.br in your GitHub account settings first (a TXT record; this stops anyone else claiming it). Then add four A records for the apex (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153), the four matching AAAA records, and a `www` CNAME to `<github-user>.github.io`. Set the custom domain in the repo's Pages settings and turn on "Enforce HTTPS" once the certificate is issued.
- **Repo settings (manual):** secret scanning with push protection, Dependabot alerts and updates, branch protection on `main` requiring CI.

**Done when:** https://lucasgomes.dev.br shows "Hello world" over HTTPS, `www` redirects to the apex, https://api.lucasgomes.dev.br/health returns 200 over HTTPS, a test pull request runs CI green, and the README's local steps work on a clean clone.

**Outcome (done 17 Dec 2026, PR #1).** Built as described, with these changes and details:

- **Runtime:** Node 26 LTS with npm instead of Node 22 and pnpm. `.nvmrc` says `26`, `engines` plus `engine-strict` reject older Node versions, and the lockfile is `web/package-lock.json`.
- **Versions in use:** Astro 7.5.2 (the current major; this plan originally said 6), TypeScript 6.0.3, Vitest 5.1.2, Playwright 1.66.0, ESLint 10 with typescript-eslint 8.76 and eslint-plugin-astro 3.2, Prettier 3.10; Kotlin 2.5.0, Ktor 3.6.2, Gradle 9.9.4, JUnit 6.1.3, ktlint 1.8.0. Versions are pinned exactly (`--save-exact`; Gradle version catalog).
- **TypeScript 7 is on hold:** `@astrojs/check` and `typescript-eslint` don't support it yet.
- **Astro 7 and agents:** Astro moves `astro dev` / `astro preview` to the background when it detects an AI agent. The Playwright web server passes `--ignore-lock` to stay in the foreground.
- **Playwright:** Chromium only for now. WebKit, a phone viewport and a reduced-motion run arrive in Phase 2, as planned.
- **Railway is configured in its dashboard, not in code.** `railway.json` (Config as Code) is deprecated: new services can't use it, and it stops working on 2027-01-01. Railway's replacement (`.railway/railway.ts`) can be considered later.
- **Railway service settings:** service `api`, root directory `/api`, branch `main`, Dockerfile builder, watch path `/api/**`, health check `/health`, no variables (Railway sets `PORT`). The domain `api.lucasgomes.dev.br` is a CNAME at Registro.br pointing to the Railway target.
- **API container:** multi-stage Dockerfile (JDK 21 to build a fat JAR, JRE 21 to run) as a non-root user. An invalid `PORT` stops startup.
- **CI:** runs on pull requests and on pushes to `main` only, so feature-branch pushes aren't scanned twice. Three jobs: web, api, and gitleaks (binary pinned to 8.30.1, PR comments off, so the job stays read-only).
- **Dependabot:** `.github/dependabot.yml` updates npm, Gradle, Docker and Actions weekly; alerts and security updates are on in the repo settings.
- **Branch protection:** a ruleset on `main` blocks deletion and force pushes, requires a pull request (0 approvals) and requires the three CI checks.
- **Domain timing:** after the custom domain was saved, HTTPS on the apex worked within minutes. Plain `http://` on the apex answered "Site not found" (404) for more than 30 minutes before it began redirecting to HTTPS. If it happens again, wait before changing anything.
- **Pre-commit hook:** a plain git hook in `.githooks/`, enabled with `git config core.hooksPath .githooks`. It needs the gitleaks binary and warns (without blocking) if gitleaks is missing.

### Phase 2 — Design system and page shell

The frame of the site, matching the prototype, with no rocket yet.

- **Tokens:** `tokens.css` with the colour roles for both themes from the design doc, type scale, spacing and radii. Fonts self-hosted with Fontsource: Didact Gothic for text, Grenze Gotisch for section titles.
- **Theme:** follows the visitor's OS setting, remembers their choice, and never flashes the wrong theme on load (a tiny inline script in `<head>`). The toggle uses the light-source reveal: light grows out of the button, darkness pulls it back in (View Transitions API, instant fallback).
- **Nav:** the lancet window with gable roof, crockets, finials and roses on desktop, and the slim version on phones, drawn by a script that redraws on resize. Pills follow the scroll (scroll spy), link to section anchors, and scroll inside the window on phones.
- **Hover fill:** the circle that grows from the pointer, on pills and buttons.
- **Layout:** five empty sections (`#liftoff`, `#projects`, `#skills`, `#experience`, `#arrival`), the rocket column sized to the rocket, reduced-motion rules everywhere.
- **Tests:** Vitest for the arch and gable geometry functions; Playwright for theme persistence, scroll spy, keyboard reachability of every control, and no motion with reduced motion emulated.

**Done when:** the shell looks like the prototype in both themes on desktop and phone.

**Outcome (built 17 Dec 2026).** Built as described, with these details:

- **New dependencies:** gsap 3.15.1, @fontsource/grenze-gotisch 5.3.1 (weight 700 only, the one the prototype uses), and @lucide/astro 1.94.0, imported one icon at a time and rendered at build time.
- **Hero:** uses the prototype's copy for now (name, rotating titles, intro, both buttons, scroll cue). It lives in `web/src/data/copy.ts` for Lucas to edit. The rotating word is hidden from screen readers, which hear every title once instead.
- **Star field and backdrops:** moved to Phase 3. The Phase 2 dark theme is plain `--bg`.
- **Theme:** `initTheme` is unit-tested and serialised into the inline `<head>` script, so the tested code is the code that runs. The toggle's label names the theme it switches to.
- **Bug fixed from the prototype:** during the theme reveal, the View Transition overlay fires a pointer-leave on the toggle. The hover fill then emptied it and its icon went invisible for about half a second. Hover fill now ignores pointer events during a theme switch, and a regression test records the fill while the switch runs.
- **Accessibility beyond the prototype:** a skip link; `aria-current="location"` on the active pill (tests read it instead of a CSS class); named landmarks; the logo link labelled "Lucas Gomes, back to the top".
- **Playwright** runs four projects: Chromium, WebKit, Pixel 7 and reduced motion. WebKit needs system libraries that Debian 13 lacks, so locally it runs in Playwright's Docker image; CI installs them. The CI browser cache key now names the browsers.
- **Dependabot:** major TypeScript updates are ignored until `@astrojs/check` and `typescript-eslint` support TypeScript 7. PR #5 was closed.

### Phase 3 — Rocket and flight

The rocket and the scroll story from lift-off to landing.

- **Rocket:** the layered SVG as an Astro component, inlined so theme variables reach it, with the same part ids as the prototype.
- **Motion modules:** lift-off on load, then cruise; 1st-stage separation scrubbed between LiftOff and Projects; landing scrubbed into Arrival (surface rises, legs deploy, engine cuts, dust). Backdrops per section: ground and pad, meteors, planets, nebula, planet surface.
- **Prototype lessons to keep:** set GSAP start offsets in GSAP, not CSS; compute positions from layout sizes, not transformed rectangles.
- **Phone layouts:** build variant A (rocket at the right, about 20% width) and variant B (rocket behind content), switchable with `?layout=b`, then pick one and delete the other.
- **Testability:** the rocket exposes its stage as `data-stage` (`pad`, `cruise`, `separated`, `landed`) so tests don't depend on animation timing.
- **Tests:** Playwright scrolls to each section and checks `data-stage`, both directions; Vitest for the landing-distance maths.

**Done when:** the flight works scrolling down and back up, in both themes, with reduced motion, and the phone layout is chosen.

**Outcome (built 17 Dec 2026, phone layout still to choose).** Built as described, with these details:

- **No new dependencies:** GSAP and ScrollTrigger came in Phase 2.
- **One owner per property:** lift-off, landing, bob and separation each move their own wrapper (`[data-rocket-lift]`, `[data-rocket-land]`, `[data-rocket-bob]`, the SVG). In the prototype, lift-off and landing both moved `.lift`, so finishing one could undo the other. Now any timeline can jump to its end safely.
- **Long jumps** (decided): a link to a section two or more away fades the rocket, ground and surface out while the page scrolls. At the destination, every scrubbed timeline is set to its trigger's progress, then they fade back in. The jump ends only once the scroll position holds still for two frames, because WebKit leaves gaps in scroll events. A link to the next section plays the flight as usual.
- **Deep links and reloads** below LiftOff skip the lift-off, so the rocket never rises from the pad offset at Arrival.
- **Reduced motion:** one still pose per section; the ground is hidden past LiftOff; meteors rest mid-sky. A test checks that nothing in the rocket changes style for half a second at each section.
- **GSAP and CSS transforms:** the surface starts off screen with `translateY(110%)` in CSS. GSAP reads that back as pixels, so the script sets `y: 0` and `yPercent` itself.
- **Phone variants:** an inline `<head>` script (`initLayout`, serialised like `initTheme`) sets `data-layout` on `<html>` from `?layout=b` before first paint. Variant A is the default.
- **Hover fill fix (WebKit):** after a theme switch WebKit sometimes loses track of what's under the pointer, so `:hover` is wrong and `pointerleave` never comes. The fill now checks the pointer's last position and empties on `pointermove` when the pointer is outside. This flaked once in 16 runs on `main` before the fix.
- **`css-what` alerts** (decided): three moderate Dependabot alerts for `css-what` 7, used by `svgo` 4.1 (via Astro) at build time only. Left open until `svgo` moves to `css-select` 7, rather than forcing a major version under it.

### Phase 4 — Content sections

Projects, Skills and Experience, all driven by Markdown files so adding content needs no code.

- **Content collections with schemas:** `projects` (title, description up to 140 characters, image, tags, status, links), `timeline` (type work / education / certification, title, organisation, dates, summary, tags, credential link) and `skills` (one note per skill, area in frontmatter, connections as `[[wikilinks]]`).
- **Projects:** card grid that fills the width, status badges, translucent panel over the meteors.
- **Skills graph:** a build step parses the skill notes into nodes, tree links and cross links. The graph loads as an island when it scrolls into view, with the prototype's hover, note drawer, Ctrl/⌘ zoom, label halos and the phone list. Prototype lessons: idle with `autoPauseRedraw`, never `pauseAnimation`; keep links out of hit-testing.
- **Experience:** the timeline with alternating cards, markers per type, filters and the scroll-filled rail.
- **Real content:** projects, skill notes and timeline entries written in English; images optimised with Astro's image pipeline.
- **Tests:** Vitest for the wikilink parser and graph builder (a link to a missing note fails the build), date sorting and schema rules; Playwright for card links, hovering and clicking every graph node, the note drawer, and timeline filters.

**Done when:** every section shows real content and no "sample" labels remain.

### Phase 5 — Contact API and live form

The form sends real messages through your own service.

- **api/:** Kotlin + Ktor. `POST /contact` (name optional, email, message up to 1,000 characters, spam-trap field, Turnstile token), beside the `GET /health` route from Phase 1. Validation, Turnstile check, per-IP rate limit, CORS limited to `ALLOWED_ORIGINS`, request size limit, and logs without message content.
- **Delivery:** behind a small `MessageSink` interface, with email as the first sink, so WhatsApp can be added in Phase 9 without touching the endpoint. Pick the email provider at the start of this phase.
- **Deploy:** the Railway service and domain from Phase 1 stay; this phase adds the secrets as Railway variables.
- **Web:** the form posts to `PUBLIC_API_URL` with the Turnstile widget; sending, sent and failed states from the prototype; the prototype's preview row is removed.
- **Tests:** Ktor `testApplication` tests for validation, Turnstile failure, rate limiting, CORS and the sink being called; Playwright for each form state with the API mocked.

**Done when:** a message sent from the live site arrives in your inbox, and the repo contains no secret.

### Phase 6 — Easter egg handoff

The transition into the game, with the game still a placeholder.

- The "help!" bubble after landing; clicking the bubble or the capsule turns the capsule into the disc; the disc hovers while the stage and ground slide away; the game window opens below the form at full width; the disc flies into it; close reverses everything.
- Game window shell: hearts, score, best score, close, start card with "Play (coming soon)".
- **Tests:** Playwright for open, close, Esc, keyboard access to the bubble, and reset when scrolling away mid-sequence.

**Done when:** the handoff matches the prototype on desktop and phone.

### Phase 7 — Polish and launch

Everything a public site needs before you share the link.

- **SEO and sharing:** title and description per language-ready layout, Open Graph image (the rocket in both themes), sitemap, `robots.txt`, canonical URLs.
- **Assets:** favicon and app icons from the "LG" mark, a "lost in space" 404 page, the CV PDF (no phone or address).
- **Performance:** a budget for the first load (fonts subset, rocket inline, graph and game loaded only when needed), checked with Lighthouse on desktop and a mid-range phone profile.
- **Accessibility pass:** keyboard-only run through every section, screen-reader check of the nav, form and timeline, contrast check of both themes, reduced motion.
- **Analytics:** decide whether to add a cookie-free tool or none.
- **Content review:** typos, links, dates, and a last check that nothing personal slipped in.

**Done when:** you are happy to share lucasgomes.dev.br publicly.

### Phase 8 — Mini-game

The Galaga-style shooter behind the "Play" button.

- Canvas 2D game in TypeScript, loaded only when the game window opens; game logic (movement, shooting, collisions, scoring, difficulty) kept in pure modules separate from drawing.
- Controls: arrows or A/D and Space on keyboard; drag with auto-fire on touch; pause when the tab is hidden; sound off by default with a mute toggle.
- Three lives, rising difficulty, best score saved in the visitor's browser.
- **Tests:** Vitest for the logic modules; Playwright for start, game over, play again and close.

**Done when:** the game is playable on desktop and touch at a smooth frame rate.

### Phase 9 — WhatsApp forwarding

Contact messages also reach your WhatsApp, and your number stays private.

- A `WhatsAppSink` in the API using the WhatsApp Business Cloud API, sending from a separate business number to your personal number (`WHATSAPP_TO`, a Railway secret).
- Outside a 24-hour window opened by your own message, WhatsApp only allows pre-approved template messages, so the notification goes out as an approved template ([Meta docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages)).
- Start with a short spike: set up the business number and template, and confirm the setup cost and effort before building.
- **Tests:** the sink tested with the WhatsApp API mocked; email delivery keeps working if WhatsApp fails.

**Done when:** a test message from the live form reaches your WhatsApp.

### Phase 10 — Portuguese

Added once you are happy with the English site.

- Astro i18n routes (`/` English, `/pt/` Portuguese), language from the browser on first visit, an EN / PT switch in the nav, a Portuguese copy of every content file with English as fallback.
- Decide then whether nav labels like LiftOff and Arrival stay in English; check the blackletter font covers ã, ç, õ and é.

**Done when:** both languages are live and switchable.

## Testing strategy

Logic is tested fast with unit tests; flows and animation states are tested in a real browser. Everything runs with one command locally and on every pull request.

| Layer | Tool | Covers | Runs |
| --- | --- | --- | --- |
| Web logic | Vitest | Geometry (arches, gable, landing distance), wikilink parser and graph builder, content schemas, form validation, game logic | `npm test` locally; every PR |
| Web flows | Playwright | Page load, nav and scroll spy, theme switch and persistence, rocket `data-stage` per section, graph clicks, timeline filters, form states (API mocked), easter egg | `npm run test:e2e` against `astro preview`; every PR |
| API | Ktor `testApplication` + JUnit 5 | Validation, Turnstile, rate limit, CORS, sinks | `./gradlew test`; every PR touching `api/` |
| Secrets | gitleaks | Keys and tokens in commits | Pre-commit and every PR |

- **Playwright projects:** desktop Chromium, desktop WebKit (Safari engine), a phone viewport, and a reduced-motion run.
- **Animation-proof tests:** tests read `data-*` states and wait for them instead of sleeping, the lesson from the prototype's hover-testing.
- **Later, if wanted:** visual snapshots and automated accessibility checks (axe) slot into the same Playwright setup.

## Claude Code starter prompt

Kept as it was used for Phase 1. Where it differs from the Phase 1 outcome above (Node 22 and pnpm), the outcome wins.

Before running it: create the empty public repo `lucas-journey` on GitHub, clone it, and export the design doc and this plan as Markdown into `docs/design.md` and `docs/plan.md`. Then start Claude Code in the repo folder and paste:

```text
You're helping me build "Lucas's Journey", the open source portfolio site for lucasgomes.dev.br. Read docs/design.md (design) and docs/plan.md (phased plan) first. We're doing Phase 1 only: setup, a "Hello world" deployed to https://lucasgomes.dev.br, and a bare API health check deployed to https://api.lucasgomes.dev.br.

Decisions (already made, don't revisit):
- One repo: web/ is an Astro site (static output, TypeScript strict, pnpm, Node 22 LTS); api/ is a Kotlin + Ktor service (Gradle Kotlin DSL, JDK 21) deployed to Railway from a Dockerfile; in Phase 1 it only has GET /health.
- Hosting: GitHub Pages, deployed by GitHub Actions (Pages source = "GitHub Actions").
- Styles: plain CSS with custom properties. Tests: Vitest (unit) and Playwright (end-to-end, run against `astro preview`).
- Lint/format: ESLint + Prettier + `astro check`. Licence: MIT for code; content (texts, images, CV) is all rights reserved.
- Use the current stable versions; check them with the package manager instead of assuming.

The repo is public. Never commit secrets or personal data (phone numbers, private emails, keys). All configuration comes from environment variables: commit a .env.example with dummy values and a comment per variable, git-ignore every .env. Variables prefixed PUBLIC_ end up in the browser, so they must never hold secrets. Add gitleaks to CI and as a pre-commit hook.

Phase 1 deliverables:
1. Root: README (what the project is, local setup, scripts, and a licence note: code is MIT, texts, images and CV are all rights reserved), MIT LICENSE, .gitignore, .editorconfig, .nvmrc (22), CLAUDE.md with the conventions above and how to run everything.
2. web/: Astro project with one page that says "Hello world" in Didact Gothic (self-hosted via Fontsource), site set to https://lucasgomes.dev.br, PUBLIC_SITE_URL in .env.example.
3. Tests: one Vitest unit test and one Playwright test that the page loads with the expected title; scripts `pnpm test` and `pnpm test:e2e`.
4. .github/workflows/ci.yml on pull requests and pushes: install with cache, lint, type-check, unit tests, build, Playwright (cache browsers), gitleaks, and for api/ a Gradle build and test run (cache Gradle).
5. .github/workflows/deploy-web.yml on push to main when web/ changes: build with the official Astro GitHub Action (path: web) and deploy with actions/deploy-pages. No CNAME file (not needed with an Actions deploy).
6. api/: a Ktor service with one route, GET /health, returning {"status":"ok"}; port from the PORT variable; a Dockerfile; a testApplication test for /health; a README and an .env.example. No secrets yet; the contact endpoint arrives in Phase 5.

Work in small commits on a branch and open a pull request. Before writing code, show me your plan and the exact versions you'll use, and wait for my OK.

Some steps need me in a browser. When you reach them, stop and give me exact instructions, then wait:
- Verifying lucasgomes.dev.br in my GitHub account settings (a TXT record at Registro.br).
- DNS at Registro.br: the four GitHub Pages A records and four AAAA records for the apex, plus a www CNAME to my github.io host.
- Repo settings: Pages source, custom domain, Enforce HTTPS, secret scanning with push protection, Dependabot, branch protection on main requiring CI.
- Railway: a service from this repo with root directory api/, health check path /health, and the custom domain api.lucasgomes.dev.br (a CNAME at Registro.br).

Phase 1 is done when https://lucasgomes.dev.br shows "Hello world" over HTTPS, www redirects to the apex, https://api.lucasgomes.dev.br/health returns 200, a test pull request runs CI green, and the README steps work on a fresh clone. Finish by updating docs/plan.md with anything that changed.
```

## Open questions

| Question | Needed by | Note |
| --- | --- | --- |
| Licence for content (texts, images, CV) | Phase 1 | Decided: all rights reserved; MIT covers code only |
| Your GitHub username or organisation | Phase 1 | Decided: `lucasgomes-eti` (`www` CNAME to `lucasgomes-eti.github.io`) |
| Phone layout: variant A or B | End of Phase 3 | Decided by comparing both builds |
| Email provider for the API | Start of Phase 5 | Any transactional email service with an API key works behind `MessageSink` |
| Analytics: a cookie-free tool or none | Phase 7 | Affects the privacy note on the site |
| WhatsApp business number and template cost | Phase 9 spike | Decides whether forwarding goes ahead |
