package com.sagernote.android.data

import org.junit.Assert.assertThrows
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AgentConnectionRulesTest {
    @Test
    fun savedKeyCanOnlyBeReusedWithTheSameEndpoint() {
        assertTrue(AgentConnectionRules.canReuseApiKey(
            "https://api.example.com/v1/chat/completions",
            "https://api.example.com/v1/chat/completions"
        ))
        assertFalse(AgentConnectionRules.canReuseApiKey(
            "https://api.example.com/v1/chat/completions",
            "https://api.example.com:8443/v1/chat/completions"
        ))
        assertFalse(AgentConnectionRules.canReuseApiKey(
            "https://api.example.com/v1/chat/completions",
            "https://other.example.com/v1/chat/completions"
        ))
    }

    @Test
    fun acceptsHttpsEndpointWithPathAndPort() {
        AgentConnectionRules.validateEndpoint("https://api.example.com:8443/v1/chat/completions")
    }

    @Test
    fun rejectsHttpAndMissingHost() {
        assertThrows(IllegalArgumentException::class.java) {
            AgentConnectionRules.validateEndpoint("http://api.example.com/v1/chat/completions")
        }
        assertThrows(IllegalArgumentException::class.java) {
            AgentConnectionRules.validateEndpoint("https:///v1/chat/completions")
        }
    }

    @Test
    fun rejectsCredentialsQueryAndFragmentInEndpoint() {
        listOf(
            "https://user:password@api.example.com/v1/chat/completions",
            "https://api.example.com/v1/chat/completions?api_key=secret",
            "https://api.example.com/v1/chat/completions#token"
        ).forEach { endpoint ->
            assertThrows(IllegalArgumentException::class.java) {
                AgentConnectionRules.validateEndpoint(endpoint)
            }
        }
    }
}
