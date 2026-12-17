# syntax=docker/dockerfile:1

# ---- Build: compile and package a single runnable JAR -------------------------
FROM eclipse-temurin:25-jdk AS build
WORKDIR /src

# Wrapper and build scripts first, so the dependency layer is cached between builds.
COPY gradlew settings.gradle.kts build.gradle.kts gradle.properties ./
COPY gradle ./gradle
RUN ./gradlew --no-daemon --quiet dependencies > /dev/null

COPY src ./src
# Tests and ktlint run in CI; the image build only packages.
RUN ./gradlew --no-daemon --quiet buildFatJar

# ---- Run: JRE only, as an unprivileged user -----------------------------------
FROM eclipse-temurin:25-jre
RUN groupadd --system app && useradd --system --gid app --uid 10001 --no-create-home app
WORKDIR /app
COPY --from=build /src/build/libs/api.jar ./api.jar
USER app

# Railway injects PORT at runtime; 8080 is the local default.
ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/api.jar"]
