package com.sagernote.android.domain

import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.longOrNull

data class OutlineRelation(val cardId: String, val title: String)

data class OutlineSourceCard(
    val cardId: String,
    val rev: Long,
    val title: String,
    val kind: String,
    val excerpt: String,
    val body: String,
    val incoming: List<OutlineRelation>,
    val outgoing: List<OutlineRelation>,
    val depth: Int
)

data class OutlineHeading(
    val label: String,
    val level: Int,
    val cardId: String,
    val rev: Long
)

data class OutlineProjection(
    val boardId: String,
    val boardTitle: String,
    val flowRev: Long,
    val cards: List<OutlineSourceCard>,
    val headings: List<OutlineHeading>
) {
    companion object {
        private val markdownHeading = Regex("""^(#{1,6})\s+(.+?)\s*#*\s*$""")
        private val markdownPrefix = Regex("""^(?:[-*+]\s+|\d+[.)]\s+|>\s*|#{1,6}\s+)""")

        fun from(boardId: String, board: JsonObject): OutlineProjection {
            val rawCards = (board["cards"] as? JsonArray).orEmpty()
                .mapNotNull { it as? JsonObject }
            val byId = rawCards.mapNotNull { card ->
                card.string("id").takeIf { it.isNotBlank() }?.let { it to card }
            }.toMap()
            val flow = board["flow"] as? JsonObject
            val rawOrder = (flow?.get("order") as? JsonArray)
                .orEmpty()
                .mapNotNull { it.stringOrNull() }
            val orderSet = rawOrder.toSet()
            val ordered = rawOrder.mapNotNull(byId::get) +
                rawCards.filter { it.string("id") !in orderSet }

            val incomingIds = mutableMapOf<String, MutableList<String>>()
            val outgoingIds = mutableMapOf<String, MutableList<String>>()
            (flow?.get("links") as? JsonArray).orEmpty()
                .mapNotNull { it as? JsonObject }
                .forEach { edge ->
                    val from = edge.string("from")
                    val to = edge.string("to")
                    if (from in byId && to in byId) {
                        outgoingIds.getOrPut(from) { mutableListOf() }.add(to)
                        incomingIds.getOrPut(to) { mutableListOf() }.add(from)
                    }
                }

            val depths = mutableMapOf<String, Int>()
            ordered.forEach { card ->
                val id = card.string("id")
                depths[id] = incomingIds[id]
                    .orEmpty()
                    .mapNotNull(depths::get)
                    .minOrNull()
                    ?.plus(1)
                    ?: 0
            }

            val sources = ordered.map { card ->
                val id = card.string("id")
                val title = card.string("title").ifBlank { "未命名卡片" }
                OutlineSourceCard(
                    cardId = id,
                    rev = card.revision(),
                    title = title,
                    kind = card.string("kind").ifBlank { "note" },
                    excerpt = excerpt(card),
                    body = card.string("body"),
                    incoming = incomingIds[id].orEmpty().mapNotNull { sourceId ->
                        byId[sourceId]?.let { OutlineRelation(sourceId, it.string("title")) }
                    },
                    outgoing = outgoingIds[id].orEmpty().mapNotNull { targetId ->
                        byId[targetId]?.let { OutlineRelation(targetId, it.string("title")) }
                    },
                    depth = depths[id] ?: 0
                )
            }
            val headings = ordered.flatMap { card ->
                val id = card.string("id")
                val rev = card.revision()
                val body = card.string("body")
                buildList {
                    add(OutlineHeading(card.string("title").ifBlank { "未命名卡片" }, 0, id, rev))
                    body.lineSequence().forEach { line ->
                        val match = markdownHeading.matchEntire(line.trim())
                        if (match != null) {
                            add(OutlineHeading(match.groupValues[2].trim(), match.groupValues[1].length, id, rev))
                        }
                    }
                }
            }

            return OutlineProjection(
                boardId = boardId,
                boardTitle = board.string("title").ifBlank { "未命名画板" },
                flowRev = flow?.revision() ?: 1L,
                cards = sources,
                headings = headings
            )
        }

        private fun excerpt(card: JsonObject): String {
            val body = card.string("body")
            val paragraph = body.lineSequence()
                .map { it.trim() }
                .dropWhile { it.isBlank() || it.matches(Regex("""#{1,6}\s+.*""")) }
                .takeWhile { it.isNotBlank() }
                .map { it.replace(markdownPrefix, "").trim() }
                .filter { it.isNotBlank() }
                .joinToString(" ")
            if (paragraph.isNotBlank()) return paragraph.take(240)

            val values = ((card["values"] as? JsonObject)?.entries).orEmpty()
                .mapNotNull { (key, value) ->
                    val text = value.compactText()
                    if (text.isNullOrBlank()) null else "$key：$text"
                }
                .take(2)
                .joinToString("；")
            if (values.isNotBlank()) return values.take(240)

            card.string("filename").takeIf { it.isNotBlank() }?.let { return "附件：$it" }
            return if (card.string("assetId").isNotBlank()) {
                "多媒体附件 · ${card.string("kind").ifBlank { "文件" }}"
            } else {
                "暂无正文"
            }
        }

        private fun JsonObject.string(key: String): String =
            (this[key] as? JsonPrimitive)?.contentOrNull.orEmpty()

        private fun JsonObject.revision(): Long =
            (this["rev"] as? JsonPrimitive)?.longOrNull ?: 1L

        private fun JsonElement?.stringOrNull(): String? =
            (this as? JsonPrimitive)?.takeIf { it.isString }?.contentOrNull

        private fun JsonElement?.compactText(): String? = when (this) {
            is JsonPrimitive -> contentOrNull
            is JsonArray -> mapNotNull { it.stringOrNull() }.joinToString("、").takeIf { it.isNotBlank() }
            else -> null
        }
    }
}
