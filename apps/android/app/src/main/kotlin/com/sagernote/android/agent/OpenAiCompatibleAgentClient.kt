package com.sagernote.android.agent

import com.sagernote.android.data.AgentApiCredentials
import java.io.ByteArrayOutputStream
import java.net.URL
import javax.net.ssl.HttpsURLConnection
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.runInterruptible
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put

object OpenAiCompatibleAgentClient {
    private const val CONNECT_TIMEOUT_MS = 15_000
    private const val READ_TIMEOUT_MS = 90_000
    private const val MAX_CONTEXT_CHARS = 250_000
    private const val MAX_RESPONSE_BYTES = 1_000_000

    private val json = Json { ignoreUnknownKeys = true }

    private const val SYSTEM_PROMPT =
        "You edit SagerNote cards. Read the user's SagerNote selection JSON and request. " +
            "Cards are readable references; only IDs in targets are writable. " +
            "Return exactly one JSON object in sagernote.selection-edit version 1, including " +
            "board_id copied from the selection. Preserve each target card's current rev. " +
            "Use only id, rev, title, text, and sparse values inside changes. Omit fields that " +
            "must stay unchanged; values keys set to null or an empty string clear those fields. Never change media " +
            "references or unknown existing fields. If no edit is needed, return changes: []. " +
            "Do not wrap the JSON in Markdown fences or include commentary."

    fun buildRequestBody(model: String, selection: String): String {
        require(selection.length <= MAX_CONTEXT_CHARS) { "选中内容过多，请减少卡片数量后重试。" }
        val request = buildJsonObject {
            put("model", model)
            put("stream", false)
            put("response_format", buildJsonObject { put("type", "json_object") })
            put(
                "messages",
                buildJsonArray {
                    add(message("system", SYSTEM_PROMPT))
                    add(message("user", selection))
                }
            )
        }
        return json.encodeToString(JsonObject.serializer(), request)
    }

    fun parseResponse(raw: String): String {
        val root = runCatching { json.parseToJsonElement(raw).jsonObject }
            .getOrElse { throw IllegalArgumentException("模型返回的内容不是有效 JSON。") }
        if (root["error"] != null) {
            throw IllegalStateException("模型服务没有生成修改内容，请检查 API 设置后重试。")
        }
        val message = root["choices"]?.jsonArray?.firstOrNull()?.jsonObject?.get("message")?.jsonObject
            ?: throw IllegalArgumentException("模型没有返回修改结果。")
        val content = message["content"] ?: throw IllegalArgumentException("模型返回内容为空。")
        val patchText = content.asText().trim().removeMarkdownFence()
        val patch = runCatching { json.parseToJsonElement(patchText).jsonObject }
            .getOrElse { throw IllegalArgumentException("模型没有返回 JSON 修改内容，请重试或缩小任务。") }
        require(patch["format"]?.jsonPrimitive?.content == "sagernote.selection-edit") {
            "模型返回的格式不是 SagerNote 修改格式。"
        }
        require(patch["version"]?.jsonPrimitive?.content == "1") {
            "模型返回的修改版本不受支持。"
        }
        return json.encodeToString(JsonObject.serializer(), patch)
    }

    suspend fun request(credentials: AgentApiCredentials, selection: String): String =
        request(credentials, selection) { url ->
            url.openConnection() as? HttpsURLConnection
                ?: throw IllegalArgumentException("只支持 HTTPS API 地址。")
        }

    internal suspend fun request(
        credentials: AgentApiCredentials,
        selection: String,
        connectionFactory: (URL) -> HttpsURLConnection
    ): String = runInterruptible(Dispatchers.IO) {
        val url = URL(credentials.endpoint)
        require(url.protocol.equals("https", ignoreCase = true)) { "API 地址必须使用 HTTPS。" }
        val connection = connectionFactory(url)
        connection.connectTimeout = CONNECT_TIMEOUT_MS
        connection.readTimeout = READ_TIMEOUT_MS
        connection.instanceFollowRedirects = false
        connection.requestMethod = "POST"
        connection.doOutput = true
        connection.setRequestProperty("Authorization", "Bearer " + credentials.apiKey)
        connection.setRequestProperty("Content-Type", "application/json; charset=utf-8")
        connection.setRequestProperty("Accept", "application/json")

        try {
            val body = buildRequestBody(credentials.model, selection)
            connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val status = connection.responseCode
            if (status !in 200..299) {
                throw IllegalStateException(httpErrorMessage(status))
            }
            val response = connection.inputStream.use(::readLimited)
            parseResponse(response)
        } finally {
            connection.disconnect()
        }
    }

    private fun message(role: String, content: String) = buildJsonObject {
        put("role", role)
        put("content", content)
    }

    private fun httpErrorMessage(status: Int): String = when (status) {
        401 -> "API Key 无效或已过期，请检查 API 设置。"
        403 -> "当前 API Key 无权使用该模型。"
        404 -> "找不到接口或模型，请检查 API 地址和模型名称。"
        400 -> "接口拒绝了请求，请检查模型服务是否兼容 Chat Completions JSON Mode。"
        413 -> "选中内容过多，减少卡片后重试。"
        429 -> "请求过于频繁或额度不足，请稍后重试并检查服务商额度。"
        in 500..599 -> "模型服务暂时不可用（HTTP $status），请稍后重试。"
        else -> "模型请求失败（HTTP $status），请检查 API 设置。"
    }

    private fun JsonElement.asText(): String = when (this) {
        is kotlinx.serialization.json.JsonPrimitive -> content
        is JsonArray -> joinToString("\n") { item ->
            runCatching { item.jsonObject["text"]?.jsonPrimitive?.content }.getOrNull().orEmpty()
        }
        else -> throw IllegalArgumentException("模型返回的内容格式无法识别。")
    }

    private fun String.removeMarkdownFence(): String {
        val fence = String(charArrayOf('\u0060', '\u0060', '\u0060'))
        val trimmed = trim()
        if (!trimmed.startsWith(fence)) return trimmed
        val firstLine = trimmed.indexOf('\n')
        val lastFence = trimmed.lastIndexOf(fence)
        if (firstLine < 0 || lastFence <= firstLine) return trimmed
        return trimmed.substring(firstLine + 1, lastFence).trim()
    }

    internal fun readLimited(
        input: java.io.InputStream,
        maxBytes: Int = MAX_RESPONSE_BYTES
    ): String {
        require(maxBytes >= 0) { "响应大小上限不能小于零。" }
        val output = ByteArrayOutputStream(minOf(maxBytes, 8192))
        val buffer = ByteArray(8192)
        while (true) {
            val remaining = maxBytes - output.size()
            val count = input.read(buffer, 0, minOf(buffer.size, remaining + 1))
            if (count < 0) break
            require(count <= remaining) { "模型回复超过大小限制。" }
            output.write(buffer, 0, count)
        }
        return output.toString(Charsets.UTF_8.name())
    }
}
