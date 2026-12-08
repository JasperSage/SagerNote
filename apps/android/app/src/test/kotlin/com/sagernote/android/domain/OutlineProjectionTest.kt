package com.sagernote.android.domain

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class OutlineProjectionTest {
    private val board = Json.parseToJsonElement(
        """{
          "title":"研究路线",
          "cards":[
            {"id":"question","rev":4,"kind":"note","title":"关键问题","body":"# 用户困惑\n\n先确认入口与真实任务，再决定优化方向。"},
            {"id":"idea","rev":2,"kind":"note","title":"方案假设","body":"## 方案\n\n减少操作步骤。"},
            {"id":"test","rev":7,"kind":"note","title":"验证结果","body":"观察完成率。"}
          ],
          "flow":{
            "rev":9,
            "order":["question","idea","test"],
            "links":[{"from":"question","to":"idea"},{"from":"idea","to":"test"}]
          }
        }"""
    ).jsonObject

    @Test
    fun projectionKeepsCanvasOrderAndRevisionSources() {
        val projection = OutlineProjection.from("board-1", board)
        assertEquals(listOf("question", "idea", "test"), projection.cards.map { it.cardId })
        assertEquals(listOf(4L, 2L, 7L), projection.cards.map { it.rev })
        assertEquals(9L, projection.flowRev)
        assertEquals("研究路线", projection.boardTitle)
    }

    @Test
    fun headingsAndKeyPointExcerptsComeFromMarkdownWithoutChangingSourceData() {
        val original = board.toString()
        val projection = OutlineProjection.from("board-1", board)
        assertEquals(listOf("关键问题", "用户困惑", "方案假设", "方案", "验证结果"), projection.headings.map { it.label })
        assertEquals("先确认入口与真实任务，再决定优化方向。", projection.cards.first().excerpt)
        assertEquals(original, board.toString())
        assertEquals("question", projection.headings[1].cardId)
        assertEquals(4L, projection.headings[1].rev)
    }

    @Test
    fun relationsProduceVerticalMindMapDepthAndFlowDirections() {
        val cards = OutlineProjection.from("board-1", board).cards
        assertEquals(listOf(0, 1, 2), cards.map { it.depth })
        assertEquals(listOf("question"), cards[1].incoming.map { it.cardId })
        assertEquals(listOf("test"), cards[1].outgoing.map { it.cardId })
        assertEquals(listOf("idea"), cards[0].outgoing.map { it.cardId })
    }

    @Test
    fun mediaAndCustomCardsStillHaveReadableSourceRows() {
        val mediaBoard = Json.parseToJsonElement(
            """{
              "title":"素材",
              "cards":[
                {"id":"image-1","rev":3,"kind":"image","title":"白板照片","assetId":"asset-1","filename":"meeting.png"},
                {"id":"custom-1","rev":5,"kind":"custom","title":"决策卡","values":{"status":"待确认","criteria":["先核验来源"]}}
              ],
              "flow":{"rev":2,"order":["image-1","custom-1"],"links":[]}
            }"""
        ).jsonObject
        val projection = OutlineProjection.from("media-board", mediaBoard)
        assertEquals("附件：meeting.png", projection.cards[0].excerpt)
        assertEquals("status：待确认；criteria：先核验来源", projection.cards[1].excerpt)
        assertTrue(projection.cards.all { it.cardId.isNotBlank() && it.rev > 0 })
    }
}
