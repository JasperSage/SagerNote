package com.sagernote.android.domain

import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull

data class CustomCardFieldValue(
    val key: String,
    val label: String,
    val value: String,
    val type: String = "unknown",
    val options: List<String> = emptyList()
)

data class CustomCardView(
    val typeLabel: String,
    val typeAvailable: Boolean,
    val notice: String?,
    val preview: List<CustomCardFieldValue>,
    val fields: List<CustomCardFieldValue>
)

/** Reads custom card values using the board's type registry without opening or copying asset bytes. */
object CustomCardPresentation {
    fun describe(board: JsonObject, card: JsonObject): CustomCardView? {
        if (card.stringValue("kind") != "custom") return null

        val values = card["values"] as? JsonObject ?: JsonObject(emptyMap())
        val typeKey = card.stringValue("type")
        val types = board["types"] as? JsonObject ?: JsonObject(emptyMap())
        val type = types[typeKey] as? JsonObject ?: types.values
            .filterIsInstance<JsonObject>()
            .firstOrNull { candidate ->
                val id = candidate.stringValue("id")
                val version = candidate["version"]?.let { (it as? JsonPrimitive)?.content }
                "$id@$version" == typeKey || id == typeKey
            }

        if (type == null) {
            val fallbackFields = values.entries.map { (key, value) ->
                CustomCardFieldValue(key, key, displayValue(value, board))
            }
            return CustomCardView(
                typeLabel = typeKey.ifBlank { "自定义卡片" },
                typeAvailable = false,
                notice = "此卡片类型尚未安装，已保留原始字段。",
                preview = fallbackFields.take(2),
                fields = fallbackFields
            )
        }

        val fieldDefinitions = (type["fields"] as? JsonArray).orEmpty().mapNotNull { raw ->
            val field = raw as? JsonObject ?: return@mapNotNull null
            val key = field.stringValue("key")
            if (key.isBlank()) return@mapNotNull null
            val label = field.stringValue("label").ifBlank { key }
            val fieldType = field.stringValue("type")
            val options = (field["options"] as? JsonArray).orEmpty().mapNotNull { option ->
                (option as? JsonPrimitive)?.takeIf(JsonPrimitive::isString)?.content
            }
            val rawValue = values[key]
            CustomCardFieldValue(
                key = key,
                label = label,
                value = rawValue?.let { displayValue(it, board, fieldType) } ?: "未填写",
                type = fieldType,
                options = options
            )
        }
        val knownKeys = fieldDefinitions.mapTo(mutableSetOf()) { it.key }
        val additionalFields = values.entries.filter { it.key !in knownKeys }.map { (key, value) ->
            CustomCardFieldValue(key, key, displayValue(value, board))
        }
        val fields = fieldDefinitions + additionalFields
        val previewKeys = (type["presentation"] as? JsonObject)?.get("preview") as? JsonArray
        val preview = previewKeys?.mapNotNull { (it as? JsonPrimitive)?.takeIf(JsonPrimitive::isString)?.content }
            ?.mapNotNull { key -> fields.firstOrNull { it.key == key } }
            ?.takeIf { it.isNotEmpty() }
            ?: fields.take(2)

        return CustomCardView(
            typeLabel = type.stringValue("label").ifBlank { typeKey.ifBlank { "自定义卡片" } },
            typeAvailable = true,
            notice = if (additionalFields.isNotEmpty()) "包含尚未识别的字段，原始值已保留。" else null,
            preview = preview,
            fields = fields
        )
    }

    private fun displayValue(value: JsonElement, board: JsonObject, fieldType: String? = null, depth: Int = 0): String {
        if (depth >= MAX_NESTING) return "嵌套数据"
        if (fieldType == "media" && value is JsonObject) return mediaLabel(value, board)
        return when (value) {
            is JsonPrimitive -> {
                if (!value.isString) when (value.content) {
                    "true" -> "是"
                    "false" -> "否"
                    "null" -> "未填写"
                    else -> value.content.take(MAX_VALUE_LENGTH)
                } else value.content.take(MAX_VALUE_LENGTH)
            }
            is JsonArray -> value.take(12).joinToString(" · ") { item -> displayValue(item, board, depth = depth + 1) }.take(MAX_VALUE_LENGTH)
            is JsonObject -> {
                if (value["id"] != null && value["rev"] != null) return mediaLabel(value, board)
                value.entries.asSequence()
                    .filterNot { (key, _) -> key.lowercase() in OPAQUE_PAYLOAD_KEYS }
                    .take(8)
                    .joinToString(" · ") { (key, item) -> "$key: ${displayValue(item, board, depth = depth + 1)}" }
                    .ifBlank { "结构化数据" }
                    .take(MAX_VALUE_LENGTH)
            }
        }
    }

    private fun mediaLabel(reference: JsonObject, board: JsonObject): String {
        val id = reference.stringValue("id")
        val assets = board["assets"] as? JsonObject ?: JsonObject(emptyMap())
        val revision = (reference["rev"] as? JsonPrimitive)?.content?.toLongOrNull()
        val cards = (board["cards"] as? JsonArray).orEmpty()
        val source = cards.filterIsInstance<JsonObject>().firstOrNull { card ->
            card.stringValue("id") == id && (revision == null || card["rev"]?.let { (it as? JsonPrimitive)?.content?.toLongOrNull() } == revision)
        }
        val sourceTitle = source?.stringValue("title")
        if (!sourceTitle.isNullOrBlank()) return sourceTitle.take(MAX_VALUE_LENGTH)

        val assetId = source?.stringValue("assetId").orEmpty().ifBlank { id }
        val filename = (assets[assetId] as? JsonObject)?.stringValue("filename")
            ?: source?.stringValue("filename")
        return filename?.takeIf { it.isNotBlank() } ?: if (id.isNotBlank()) "媒体附件 · $id" else "媒体附件"
    }

    private fun JsonObject.stringValue(key: String): String = this[key]?.let { (it as? JsonPrimitive)?.takeIf(JsonPrimitive::isString)?.contentOrNull }.orEmpty()

    private const val MAX_VALUE_LENGTH = 360
    private const val MAX_NESTING = 5
    private val OPAQUE_PAYLOAD_KEYS = setOf("dataurl", "data_url", "base64", "bytes", "binary", "payload")
}
