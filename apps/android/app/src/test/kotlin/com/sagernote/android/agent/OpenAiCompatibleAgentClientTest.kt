package com.sagernote.android.agent

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import com.sagernote.android.data.AgentApiCredentials
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.net.URL
import java.security.cert.Certificate
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import javax.net.ssl.HttpsURLConnection
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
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
    fun sendsSelectionWithBearerKeyAndDisablesRedirects() = runBlocking {
        val selection = """{"board_id":"board","cards":[{"id":"selected","text":"selected only"}],"targets":["selected"]}"""
        val patch = """{"format":"sagernote.selection-edit","version":1,"board_id":"board","changes":[]}"""
        val fake = FakeHttpsURLConnection(
            URL("https://provider.example/v1/chat/completions"),
            200,
            chatCompletion(JsonPrimitive(patch).toString()).toByteArray(Charsets.UTF_8)
        )

        val result = OpenAiCompatibleAgentClient.request(
            AgentApiCredentials("https://provider.example/v1/chat/completions", "fixture-model", "fixture-key"),
            selection
        ) { fake }

        val sent = json.parseToJsonElement(fake.requestBody).jsonObject
        val messages = sent["messages"]!!.jsonArray
        assertEquals(selection, messages[1].jsonObject["content"]!!.jsonPrimitive.content)
        assertEquals("Bearer fixture-key", fake.getRequestProperty("Authorization"))
        assertEquals("POST", fake.requestMethod)
        assertFalse(fake.instanceFollowRedirects)
        assertTrue(result.contains("sagernote.selection-edit"))
        assertTrue(fake.disconnected)
    }

    @Test
    fun rejectsRedirectResponsesWithoutFollowingOrEchoingProviderBody() {
        val fake = FakeHttpsURLConnection(
            URL("https://provider.example/v1/chat/completions"),
            302,
            """{"error":{"message":"private-provider-detail"}}""".toByteArray(Charsets.UTF_8)
        )

        val error = assertThrows(IllegalStateException::class.java) {
            runBlocking {
                OpenAiCompatibleAgentClient.request(
                    AgentApiCredentials("https://provider.example/v1/chat/completions", "fixture-model", "fixture-key"),
                    """{"targets":["selected"]}"""
                ) { fake }
            }
        }

        assertTrue(error.message.orEmpty().contains("HTTP 302"))
        assertFalse(error.message.orEmpty().contains("private-provider-detail"))
        assertFalse(fake.instanceFollowRedirects)
        assertTrue(fake.disconnected)
    }

    @Test
    fun cancellationInterruptsPendingResponseAndDisconnectsConnection() = runBlocking {
        val reading = CountDownLatch(1)
        val blockedBody = object : InputStream() {
            override fun read(): Int {
                reading.countDown()
                while (true) {
                    if (Thread.currentThread().isInterrupted) {
                        throw InterruptedException("request cancelled")
                    }
                    try {
                        Thread.sleep(10)
                    } catch (_: InterruptedException) {
                        throw InterruptedException("request cancelled")
                    }
                }
            }

            override fun read(buffer: ByteArray, offset: Int, length: Int): Int = read()
        }
        val fake = FakeHttpsURLConnection(
            URL("https://provider.example/v1/chat/completions"),
            200,
            byteArrayOf(),
            blockedBody
        )
        val task = launch(Dispatchers.Default) {
            OpenAiCompatibleAgentClient.request(
                AgentApiCredentials("https://provider.example/v1/chat/completions", "fixture-model", "fixture-key"),
                """{"targets":["selected"]}"""
            ) { fake }
        }

        assertTrue("request should reach the response stream", reading.await(2, TimeUnit.SECONDS))
        task.cancelAndJoin()
        assertTrue(fake.disconnected)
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


private class FakeHttpsURLConnection(
    url: URL,
    private val status: Int,
    private val body: ByteArray,
    private val responseStream: InputStream? = null
) : HttpsURLConnection(url) {
    private val outgoing = ByteArrayOutputStream()
    var disconnected = false
        private set

    val requestBody: String
        get() = outgoing.toString(Charsets.UTF_8.name())

    override fun connect() = Unit

    override fun disconnect() {
        disconnected = true
    }

    override fun usingProxy(): Boolean = false

    override fun getCipherSuite(): String = "TLS_TEST"

    override fun getLocalCertificates(): Array<Certificate>? = null

    override fun getServerCertificates(): Array<Certificate> = emptyArray()

    override fun getResponseCode(): Int = status

    override fun getOutputStream(): ByteArrayOutputStream = outgoing

    override fun getInputStream(): InputStream =
        responseStream ?: ByteArrayInputStream(body)
}
