package br.dev.lucasgomes.api

import io.ktor.client.request.get
import io.ktor.client.statement.bodyAsText
import io.ktor.http.ContentType
import io.ktor.http.HttpStatusCode
import io.ktor.http.contentType
import io.ktor.server.testing.testApplication
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertTrue

class HealthRouteTest {
    @Test
    fun `GET health returns 200 with status ok as JSON`() =
        testApplication {
            application { module() }

            val response = client.get("/health")

            assertEquals(HttpStatusCode.OK, response.status)
            assertTrue(response.contentType()?.match(ContentType.Application.Json) == true)
            assertEquals("""{"status":"ok"}""", response.bodyAsText())
        }

    @Test
    fun `unknown routes return 404`() =
        testApplication {
            application { module() }

            assertEquals(HttpStatusCode.NotFound, client.get("/nope").status)
        }
}
