# CLAUDE.md

Guidance for Claude Code (and humans) working in this repo. Read `docs/design.md` (what the
site is) and `docs/plan.md` (phases and decisions) before larger changes. Work one phase at a
time, as the plan describes.

## Layout

- `web/`: Astro 7 static site. TypeScript strict, plain CSS with custom properties, npm.
  - `src/pages/`, `src/layouts/`, `src/components/`: markup, with styles scoped per component.
  - `src/styles/tokens.css`: every colour, size and spacing value, for both themes. Components
    read tokens only; dark is the default and `[data-theme='light']` on `<html>` switches.
  - `src/data/`: page copy (`copy.ts`) and the section list (`sections.ts`).
  - `src/lib/`: pure logic (geometry, theme), unit-tested.
  - `src/scripts/`: browser behaviour (nav frame, theme toggle, hover fill, scroll spy).
  - Tests: `tests/unit/` (Vitest) and `tests/e2e/` (Playwright).
- `api/`: Kotlin + Ktor on JDK 21, Gradle Kotlin DSL with a version catalog
  (`gradle/libs.versions.toml`). Deployed to Railway from `api/Dockerfile`.
- `docs/`: design doc and phased plan. Update `docs/plan.md` when a decision changes.

## Commands

Web (from `web/`; needs Node 26, see `.nvmrc`):

```sh
npm ci
npm run dev | build | preview
npm run lint        # ESLint + Prettier check
npm run format      # auto-fix formatting and lint
npm run check       # astro check (types)
npm test            # Vitest
npm run test:e2e    # Playwright: builds, then tests against astro preview on port 4329
                    # projects: chromium, webkit, phone, reduced-motion (--project=<name>)
```

API (from `api/`):

```sh
./gradlew build     # compile, tests, ktlint, fat JAR (what CI runs)
./gradlew test
./gradlew ktlintCheck | ktlintFormat
./gradlew run       # http://localhost:8080/health
```

Before you call work done, run in `web/`: `npm run lint && npm run check && npm test && npm run test:e2e`.
In `api/`: `./gradlew build`.

## Conventions

- **Decided, don't revisit:** one repo (`web/` + `api/`); Astro static on GitHub Pages
  (deployed by Actions, no CNAME file); Ktor on Railway via Dockerfile; plain CSS; Vitest +
  Playwright; ESLint + Prettier + `astro check`; ktlint for Kotlin; MIT code, all-rights-reserved
  content.
- **Versions:** use current stable releases, checked with the package manager (`npm view`,
  Maven Central), never assumed. Pin exact versions in `web/package.json` (`--save-exact`) and in
  the Gradle version catalog. TypeScript stays on 6.x until `@astrojs/check` and
  `typescript-eslint` support 7.
- **Commits:** small Conventional Commits (`feat(web):`, `fix(api):`, `ci:`, `docs:`) on a
  branch, merged to `main` through a pull request with CI green. Never push to `main`.
- **Tests:** test logic with Vitest or Ktor `testApplication`, and flows with Playwright. E2E
  tests wait on `data-*` or ARIA state (`aria-current`, `data-theme`, `data-index`), never on
  sleeps. Retrying assertions can hide a brief wrong state: record it in the page (for example
  with a MutationObserver) when the glitch itself is what you're testing.
- **Motion:** every animation has a reduced-motion path (instant or none), and every hover effect
  is skipped on touch.
- **Fonts and assets:** self-host them (Fontsource); no runtime calls to Google Fonts or CDNs.

## Secrets and personal data (the repo is public)

- Never commit secrets or personal data: phone numbers, private emails, keys, tokens, street
  addresses. That includes tests, fixtures, commit messages, screenshots and logs. Fixtures use
  `example.com`.
- All configuration comes from environment variables. Each app commits a `.env.example` with
  dummy values and a comment per variable; every `.env` is git-ignored.
- `PUBLIC_*` variables end up in the browser bundle, so they must never hold a secret.
- Secrets live only in Railway variables (API) and GitHub Actions secrets.
- gitleaks runs as a pre-commit hook (`git config core.hooksPath .githooks`) and in CI. Never
  bypass it with `--no-verify`; if it flags a false positive, add a narrow allowlist entry to
  `.gitleaks.toml` and explain why in the commit.

## Gotchas

- Astro 7 moves `astro dev` / `astro preview` to the background when it detects an AI agent.
  Pass `--ignore-lock` to keep a one-off server in the foreground (the Playwright config already
  does). Stop stray servers with `npx astro preview stop` / `npx astro dev stop`.
- `astro.config.mjs` runs before Astro loads `.env`, so it reads variables with Vite's
  `loadEnv`.
- During a View Transition the browser's overlay covers the page, so it fires `pointerleave` on
  the element under the pointer although the pointer hasn't moved. Pointer handlers must ignore
  events while `<html>` has the `theme-swap` class (see `src/scripts/motion.ts`).
- The inline `<head>` scripts are `initTheme` and `initLayout` serialised with `toString()`:
  keep those functions self-contained (no imports or outer variables).
- Give every animated property one GSAP owner (the rocket has a wrapper per timeline), so a
  timeline can jump to its end without undoing another. GSAP reads a CSS `translate*(%)` back
  as pixels: set start transforms in GSAP, not CSS.
- After a View Transition, WebKit can keep a stale `:hover` and skip `pointerleave`. Check the
  pointer's position instead (see `src/scripts/hover-fill.ts`).
- WebKit may not start locally on some Linux distros (missing system libraries). Run it in
  Playwright's Docker image instead (see the README).
- Railway's `railway.json` (Config as Code) is deprecated and stops working on 2027-01-01, so
  Railway service settings live in its dashboard.
