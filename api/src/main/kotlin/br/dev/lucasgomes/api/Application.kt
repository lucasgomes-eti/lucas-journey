package br.dev.lucasgomes.api

import io.ktor.serialization.kotlinx.json.json
import io.ktor.server.application.Application
import io.ktor.server.application.install
import io.ktor.server.engine.embeddedServer
import io.ktor.server.netty.Netty
import io.ktor.server.plugins.contentnegotiation.ContentNegotiation

const val DEFAULT_PORT = 8080

fun main() {
    embeddedServer(
        factory = Netty,
        port = portFrom(System.getenv("PORT")),
        host = "0.0.0.0",
        module = Application::module,
    ).start(wait = true)
}

/** Railway sets PORT. Unset or blank means [DEFAULT_PORT]; anything else must be a valid TCP port. */
fun portFrom(value: String?): Int {
    if (value.isNullOrBlank()) return DEFAULT_PORT
    val port = requireNotNull(value.trim().toIntOrNull()) { "PORT must be a number, got \"$value\"" }
    require(port in 1..65_535) { "PORT must be between 1 and 65535, got $port" }
    return port
}

fun Application.module() {
    install(ContentNegotiation) {
        json()
    }
    configureRouting()
}
