# Lucas's Journey: API

A small Kotlin + [Ktor](https://ktor.io) service for lucasgomes.dev.br, deployed to
[Railway](https://railway.com) at https://api.lucasgomes.dev.br.

In Phase 1 it has one route. The contact endpoint arrives in Phase 5 (see
[`docs/plan.md`](../docs/plan.md)).

| Method | Path      | Response                     |
| ------ | --------- | ---------------------------- |
| GET    | `/health` | `200` with `{"status":"ok"}` |

## Requirements

- JDK 21. If it isn't installed, Gradle downloads it automatically (foojay toolchain resolver).
- Docker, only to build or run the container image.

There's no need to install Gradle: use the wrapper (`./gradlew`).

## Configuration

All configuration comes from environment variables; see [`.env.example`](.env.example).

| Variable | Default | Notes                                        |
| -------- | ------- | -------------------------------------------- |
| `PORT`   | `8080`  | Railway sets it. Invalid values stop startup |

## Commands

Run from `api/`:

```sh
./gradlew run            # start on http://localhost:8080
./gradlew test           # unit and route tests (JUnit 6, Ktor testApplication)
./gradlew ktlintCheck    # lint (ktlint)
./gradlew ktlintFormat   # fix formatting
./gradlew build          # compile, test, lint and package (what CI runs)
./gradlew buildFatJar    # build/libs/api.jar
```

Container:

```sh
docker build -t lucas-journey-api .
docker run --rm -e PORT=8080 -p 8080:8080 lucas-journey-api
curl http://localhost:8080/health
```

## Deployment

Railway builds `api/Dockerfile` from this repo (service root directory `api/`, watch path
`/api/**`), checks `/health` before switching traffic to a new deploy, and serves the custom
domain `api.lucasgomes.dev.br`. Those settings live in the Railway dashboard.
Secrets, when they arrive in Phase 5, will live only in Railway variables.
