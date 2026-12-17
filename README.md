# Lucas's Journey

The source of [lucasgomes.dev.br](https://lucasgomes.dev.br), Lucas Gomes's portfolio. As you
scroll, a rocket launches, flies and lands: a metaphor for shipping a product. The look is
Cybergoth (Cyberpunk meets Gothic), in a neon dark theme and an ink-on-paper light theme.

It's built in the open, in phases. **Current state: Phase 2** (design system and page shell:
both themes, the Gothic nav, five empty sections). See the [design doc](docs/design.md) and the
[development plan](docs/plan.md).

| Part   | What                                              | Where it runs                                                    |
| ------ | ------------------------------------------------- | ---------------------------------------------------------------- |
| `web/` | Astro static site (TypeScript strict, plain CSS)  | GitHub Pages, https://lucasgomes.dev.br                          |
| `api/` | Kotlin + Ktor service (contact form from Phase 5) | Railway, https://api.lucasgomes.dev.br ([README](api/README.md)) |

## Requirements

- **Node.js 26 LTS** with its bundled npm. `.nvmrc` pins the major version, so
  `fnm use` / `nvm use` picks it up.
- **JDK 21** for `api/`. If it isn't installed, Gradle downloads it automatically.
- **[gitleaks](https://github.com/gitleaks/gitleaks#installing)** for the pre-commit secret scan.
- Docker (optional), to build the API image.

## Local setup

```sh
git clone https://github.com/lucasgomes-eti/lucas-journey.git
cd lucas-journey

# Scan every commit for secrets (once per clone; needs gitleaks installed)
git config core.hooksPath .githooks

# Web
cd web
cp .env.example .env            # optional; defaults work for local development
npm ci
npx playwright install chromium webkit # once, for the end-to-end tests
npm run dev                     # http://localhost:4321

# API (from the repo root, in another terminal)
cd api
./gradlew run                   # http://localhost:8080/health
```

## Scripts

Run these from `web/`:

| Command            | What it does                                                             |
| ------------------ | ------------------------------------------------------------------------ |
| `npm run dev`      | Dev server with hot reload                                               |
| `npm run build`    | Static build into `web/dist/`                                            |
| `npm run preview`  | Serve the built site                                                     |
| `npm run lint`     | ESLint and the Prettier check                                            |
| `npm run format`   | Prettier write and `eslint --fix`                                        |
| `npm run check`    | Type-check with `astro check`                                            |
| `npm test`         | Unit tests (Vitest)                                                      |
| `npm run test:e2e` | End-to-end tests (Playwright; builds, then runs against `astro preview`) |

The end-to-end tests run four Playwright projects: desktop Chromium, desktop WebKit, a phone
viewport and a reduced-motion run. Pick one with `npm run test:e2e -- --project=chromium`. WebKit
needs some system libraries; if it won't start, run `sudo npx playwright install-deps webkit`, or
run it in Playwright's Docker image without installing anything:

```sh
docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD":/web -w /web --ipc=host \
  mcr.microsoft.com/playwright:v1.66.0-noble npx playwright test --project=webkit
```

Page copy (hero text, rotating titles) lives in `web/src/data/copy.ts`.

On phones the site has two layouts under comparison: variant A (the rocket on the right, the
default) and variant B (the rocket faded behind the text). Add `?layout=b` to the URL to see B.

Run these from `api/`: `./gradlew run`, `./gradlew test`, `./gradlew ktlintCheck`, and
`./gradlew build` (everything CI runs). See [api/README.md](api/README.md).

## Configuration and secrets

This repo is public. Configuration comes only from environment variables, and every app
commits a `.env.example` with dummy values and a comment per variable. Real `.env` files are
git-ignored. Variables prefixed `PUBLIC_` are baked into the pages visitors download, so they
must never hold a secret. Secrets live only in Railway variables (API) and GitHub Actions
secrets.

gitleaks guards this three ways: the pre-commit hook above, a CI job on every pull request,
and GitHub secret scanning with push protection.

## CI and deployment

- **CI** (`.github/workflows/ci.yml`), on pull requests and pushes to `main`: web lint,
  type-check, unit tests, build and Playwright; API build, tests and ktlint; gitleaks.
- **Web deploy** (`.github/workflows/deploy-web.yml`), on pushes to `main` that touch `web/`:
  builds with the official Astro action and publishes to GitHub Pages.
- **API deploy:** Railway builds `api/Dockerfile` on pushes to `main` that touch `api/`.

## Licence

- **Code** is released under the [MIT Licence](LICENSE).
- **Content** is © Lucas Gomes, all rights reserved. That covers the texts, images,
  illustrations, the CV and other media, including the copy in `web/src/content/` once it
  exists and everything in `docs/`. It is not covered by the MIT licence. Please don't reuse
  it without permission.
- Third-party fonts and libraries keep their own licences (for example, Didact Gothic is
  under the SIL Open Font License).
