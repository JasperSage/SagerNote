package com.sagernote.android.domain

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CustomCardPresentationTest {
    private val json = Json

    @Test
    fun usesDeclaredPreviewAndShowsAllFieldsInSchemaOrder() {
        val board = json.parseToJsonElement(
            """{
              "types":{"local.decision@1":{"id":"local.decision","version":1,"label":"决策卡","fields":[
                {"key":"status","label":"状态","type":"choice","options":["待确认","已决定"]},
                {"key":"criteria","label":"判断依据","type":"list"},
                {"key":"owner","label":"负责人","type":"text"}
              ],"presentation":{"preview":["status","criteria"]}}},
              "assets":{},"cards":[]
            }"""
        ) as JsonObject
        val card = json.parseToJsonElement(
            """{"kind":"custom","type":"local.decision@1","values":{"owner":"体验设计","criteria":["显示提交状态","方便回看"],"status":"待确认"}}"""
        ) as JsonObject

        val view = CustomCardPresentation.describe(board, card)!!

        assertEquals("决策卡", view.typeLabel)
        assertTrue(view.typeAvailable)
        assertEquals(listOf("status", "criteria"), view.preview.map { it.key })
        assertEquals(listOf("status", "criteria", "owner"), view.fields.map { it.key })
        assertEquals("choice", view.fields[0].type)
        assertEquals(listOf("待确认", "已决定"), view.fields[0].options)
        assertEquals("list", view.fields[1].type)
        assertEquals("显示提交状态 · 方便回看", view.fields[1].value)
        assertEquals("体验设计", view.fields[2].value)
    }

    @Test
    fun resolvesMediaFilenameWithoutShowingAssetPayload() {
        val board = json.parseToJsonElement(
            """{"types":{"local.media@1":{"id":"local.media","version":1,"label":"资料卡","fields":[{"key":"source","label":"原件","type":"media"}]}},"cards":[{"id":"asset-card","rev":1,"kind":"file","title":"采访原件","filename":"interview.pdf","assetId":"asset-1"}],"assets":{"asset-1":{"filename":"interview.pdf","dataUrl":"data:application/pdf;base64,PRIVATE_BYTES"}}}"""
        ) as JsonObject
        val card = json.parseToJsonElement(
            """{"kind":"custom","type":"local.media@1","values":{"source":{"id":"asset-card","rev":1}}}"""
        ) as JsonObject

        val view = CustomCardPresentation.describe(board, card)!!

        assertEquals("采访原件", view.fields.single().value)
        assertFalse(view.fields.single().value.contains("PRIVATE_BYTES"))
    }

    @Test
    fun unknownTypeKeepsReadableRawValuesAndOmitsOpaquePayloadFields() {
        val board = json.parseToJsonElement("""{"types":{},"assets":{}}""") as JsonObject
        val card = json.parseToJsonElement(
            """{"kind":"custom","type":"plugin.unknown@9","values":{"score":4,"labels":["first","second"],"opaque":{"payload":"PRIVATE_BYTES","hint":"kept"}}}"""
        ) as JsonObject

        val view = CustomCardPresentation.describe(board, card)!!

        assertFalse(view.typeAvailable)
        assertEquals("plugin.unknown@9", view.typeLabel)
        assertEquals("4", view.fields[0].value)
        assertEquals("first · second", view.fields[1].value)
        assertEquals("hint: kept", view.fields[2].value)
        assertTrue(view.notice!!.contains("原始字段"))
    }
}
