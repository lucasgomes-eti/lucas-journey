package br.dev.lucasgomes.api

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith

class PortTest {
    @Test
    fun `missing or blank PORT falls back to the default`() {
        assertEquals(DEFAULT_PORT, portFrom(null))
        assertEquals(DEFAULT_PORT, portFrom("  "))
    }

    @Test
    fun `valid PORT is used`() {
        assertEquals(3000, portFrom("3000"))
    }

    @Test
    fun `invalid PORT fails fast`() {
        assertFailsWith<IllegalArgumentException> { portFrom("abc") }
        assertFailsWith<IllegalArgumentException> { portFrom("0") }
        assertFailsWith<IllegalArgumentException> { portFrom("70000") }
    }
}
