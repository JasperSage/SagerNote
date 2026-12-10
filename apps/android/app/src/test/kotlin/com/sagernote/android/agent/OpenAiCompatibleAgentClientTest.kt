package com.sagernote.android.agent

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

class OpenAiCompatibleAgentClientTest {
    private val json = Json

    @Test
    fun buildsNonStreamingJsonModeRequestWithSelectionContext() {
        val selection = """{"format":"sagernote.selection","targets":["card-1"]}"""

        val request = json.parseToJsonElement(
            OpenAiCompatibleAgentClient.buildRequestBody("model-test", selection)
        ).jsonObject

        assertEquals("model-test", request["model"]?.jsonPrimitive?.content)
        assertEquals(false, request["stream"]?.jsonPrimitive?.content?.toBoolean())
        assertEquals("json_object", request["response_format"]?.jsonObject?.get("type")?.jsonPrimitive?.content)
        val messages = request["messages"]?.jsonArray ?: error("messages missing")
        assertEquals("system", messages[0].jsonObject["role"]?.jsonPrimitive?.content)
        assertEquals(selection, messages[1].jsonObject["content"]?.jsonPrimitive?.content)
    }

    @Test
    fun extractsStructuredPatchFromChatCompletion() {
        val patch = """{"format":"sagernote.selection-edit","version":1,"board_id":"board-1","changes":[]}"""
        val response = chatCompletion(JsonPrimitive(patch).toString())

        val result = json.parseToJsonElement(OpenAiCompatibleAgentClient.parseResponse(response)).jsonObject

        assertEquals("sagernote.selection-edit", result["format"]?.jsonPrimitive?.content)
        assertEquals("1", result["version"]?.jsonPrimitive?.content)
        assertEquals("board-1", result["board_id"]?.jsonPrimitive?.content)
    }

    @Test
    fun acceptsJsonInsideMarkdownFenceForProviderCompatibility() {
        val patch = """{"format":"sagernote.selection-edit","version":1,"changes":[]}"""
        val response = chatCompletion(JsonPrimitive("```json\n$patch\n```").toString())

        assertTrue(OpenAiCompatibleAgentClient.parseResponse(response).contains("sagernote.selection-edit"))
    }

    @Test
    fun acceptsMultipartTextContent() {
        val patch = """{"format":"sagernote.selection-edit","version":1,"changes":[]}"""
        val content = JsonArray(listOf(
            json.parseToJsonElement("""{"type":"text","text":${JsonPrimitive(patch)}}""")
        )).toString()
        val response = """{"choices":[{"message":{"content":$content}}]}"""

        assertTrue(OpenAiCompatibleAgentClient.parseResponse(response).contains("sagernote.selection-edit"))
    }

    @Test
    fun rejectsWrongPatchFormatAndVersion() {
        val wrongFormat = """{"format":"other","version":1,"changes":[]}"""
        val wrongVersion = """{"format":"sagernote.selection-edit","version":2,"changes":[]}"""

        assertThrows(IllegalArgumentException::class.java) {
            OpenAiCompatibleAgentClient.parseResponse(chatCompletion(JsonPrimitive(wrongFormat).toString()))
        }
        assertThrows(IllegalArgumentException::class.java) {
            OpenAiCompatibleAgentClient.parseResponse(chatCompletion(JsonPrimitive(wrongVersion).toString()))
        }
    }

    @Test
    fun rejectsInvalidJsonAndProviderErrorWithoutEchoingProviderBody() {
        assertThrows(IllegalArgumentException::class.java) {
            OpenAiCompatibleAgentClient.parseResponse(chatCompletion(JsonPrimitive("not json").toString()))
        }

        val error = assertThrows(IllegalStateException::class.java) {
            OpenAiCompatibleAgentClient.parseResponse("""{"error":{"message":"private-provider-detail"}}""")
        }
        assertTrue(error.message.orEmpty().contains("模型服务"))
        assertTrue(!error.message.orEmpty().contains("private-provider-detail"))
    }

    @Test
    fun responseReaderAcceptsExactLimitAndReadsOnlyOneBytePastLimit() {
        val limit = 1_024
        val exact = ByteArray(limit) { 0x61.toByte() }
        assertEquals(
            "a".repeat(limit),
            OpenAiCompatibleAgentClient.readLimited(java.io.ByteArrayInputStream(exact), limit)
        )

        val oversized = java.io.ByteArrayInputStream(ByteArray(limit * 4) { 0x61.toByte() })
        val error = assertThrows(IllegalArgumentException::class.java) {
            OpenAiCompatibleAgentClient.readLimited(oversized, limit)
        }
        assertTrue(error.message.orEmpty().contains("超过大小限制"))
        assertEquals(limit * 3 - 1, oversized.available())
    }

    @Test
    fun rejectsOversizedSelectionBeforeBuildingRequest() {
        val error = assertThrows(IllegalArgumentException::class.java) {
            OpenAiCompatibleAgentClient.buildRequestBody("model-test", "x".repeat(250_001))
        }

        assertTrue(error.message.orEmpty().contains("减少卡片"))
    }

    private fun chatCompletion(content: String): String =
        """{"choices":[{"message":{"content":$content}}]}"""
}
