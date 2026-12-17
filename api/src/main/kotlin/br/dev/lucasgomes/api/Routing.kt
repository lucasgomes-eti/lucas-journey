package br.dev.lucasgomes.api

import io.ktor.server.application.Application
import io.ktor.server.response.respond
import io.ktor.server.routing.get
import io.ktor.server.routing.routing
import kotlinx.serialization.Serializable

@Serializable
data class HealthResponse(
    val status: String,
)

fun Application.configureRouting() {
    routing {
        // Railway's health check and uptime monitors call this; keep it free of I/O.
        get("/health") {
            call.respond(HealthResponse(status = "ok"))
        }
    }
}
