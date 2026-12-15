package com.sagernote.android.domain

import java.io.File
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.longOrNull
import kotlinx.serialization.json.jsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Before
import org.junit.Test

class LibraryDocumentTest {
    private val json = Json { prettyPrint = true }
    private lateinit var state: JsonObject
    private lateinit var selectionFixture: JsonObject

    @Before
    fun loadSharedFixture() {
        val fixture = javaClass.classLoader!!.getResource("sagernote-library.v1.json")!!.readText()
        state = LibraryDocument.parse(fixture)
        selectionFixture = json.parseToJsonElement(
            javaClass.classLoader!!.getResource("selection-edit-roundtrip.v1.json")!!.readText()
        ) as JsonObject
    }

    @Test
    fun currentBackupRoundTripsWithoutDroppingUnknownCardFields() {
        val cardBefore = findCard("A", "e_12")
        val output = LibraryDocument.parse(LibraryDocument.backup(state))
        val cardAfter = findCard(output, "A", "e_12")
        assertEquals(cardBefore, cardAfter)
        assertTrue(cardAfter.containsKey("sample"))
        assertEquals(state.objectAt("library").objectAt("entries"), output.objectAt("library").objectAt("entries"))
    }

    @Test
    fun importedMediaUsesSharedAssetShapeAndDoesNotEnterAgentContext() {
        val payload = "data:audio/wav;base64,AAECAw=="
        val (updated, id) = LibraryDocument.addMedia(state, "A", "访谈录音", "audio", "session.wav", payload)
        val board = updated.objectAt("boards").objectAt("A")
        val card = findCard(updated, "A", id)
        val asset = board.objectAt("assets").objectAt(id)

        assertEquals("audio", card.string("kind"))
        assertEquals(id, card.string("assetId"))
        assertEquals("session.wav", card.string("filename"))
        assertEquals("session.wav", asset.string("filename"))
        assertEquals(payload, asset.string("dataUrl"))
        assertEquals(id, board.objectAt("flow").arrayAt("order").last().jsonPrimitive.content)

        val context = LibraryDocument.agentContext(updated, "A", setOf(id), "整理录音")
        assertTrue(!context.contains(payload))
        val restored = LibraryDocument.parse(LibraryDocument.backup(updated))
        assertEquals(asset, restored.objectAt("boards").objectAt("A").objectAt("assets").objectAt(id))
    }

    @Test
    fun staleDraftRecoveryCopiesReferencesAndLeavesCurrentCardUntouched() {
        val source = findCard("A", "e_12")
        val ref = JsonObject(mapOf(
            "id" to JsonPrimitive(source.string("id")),
            "rev" to JsonPrimitive(source["rev"]!!.jsonPrimitive.content.toInt()),
            "title" to JsonPrimitive(source.string("title"))
        ))
        val (updated, recoveredID) = LibraryDocument.addCardFromDraft(
            state, "A", "note", null, "恢复的旧结论", "保留正文", JsonObject(emptyMap()), JsonArray(listOf(ref))
        )

        assertEquals(source, findCard(updated, "A", "e_12"))
        assertEquals("恢复的旧结论", findCard(updated, "A", recoveredID).string("title"))
        assertEquals(JsonArray(listOf(ref)), findCard(updated, "A", recoveredID).arrayAt("refs"))
        assertTrue(updated.objectAt("boards").objectAt("A").objectAt("flow").arrayAt("order").any { it.jsonPrimitive.content == recoveredID })
    }

    @Test
    fun legacyLibraryWithoutDirectoryOrFlowMigratesAndPreservesExtensionFields() {
        val oldBoards = JsonObject(state.objectAt("boards").mapValues { (_, rawBoard) ->
            val board = rawBoard as JsonObject
            val cards = board.arrayAt("cards").map { rawCard ->
                val card = rawCard as JsonObject
                JsonObject(card.filterKeys { it != "rev" })
            }
            JsonObject(board.filterKeys { it !in setOf("flow", "activity", "layout", "assets", "types") } + ("cards" to kotlinx.serialization.json.JsonArray(cards)))
        })
        val legacy = JsonObject(state.filterKeys { it != "library" } + ("version" to JsonPrimitive(1)) + ("boards" to oldBoards))
        val migrated = LibraryDocument.parse(json.encodeToString(JsonObject.serializer(), legacy))
        assertEquals(2, migrated["version"]?.let { (it as JsonPrimitive).content.toInt() })
        assertTrue(migrated.objectAt("library").objectAt("entries").containsKey("A"))
        assertTrue(migrated.objectAt("boards").objectAt("A").objectAt("flow").arrayAt("order").isNotEmpty())
        assertTrue(findCard(migrated, "A", "e_12").containsKey("sample"))
    }

    @Test
    fun rejectsUnknownFutureStateVersionWithoutChangingInput() {
        val future = JsonObject(state + ("version" to JsonPrimitive(99)))
        val raw = json.encodeToString(JsonObject.serializer(), future)
        assertFails { LibraryDocument.parse(raw) }
        assertEquals(99, (future["version"] as JsonPrimitive).content.toInt())
    }

    @Test
    fun agentPatchIsVersionedAndKeepsOpaqueMediaMetadata() {
        val card = findCard("A", "e_12")
        val rev = card["rev"]!!.jsonPrimitive.longOrNull!!
        val patch = """{"format":"sagernote.selection-edit","version":1,"board_id":"A","changes":[{"id":"e_12","rev":$rev,"title":"更新后的录音","text":"## 重点\n\n确认实际提交状态。"}]}"""
        val (updated, _) = LibraryDocument.previewAgentPatch(state, "A", setOf("e_12"), patch)
        val nextCard = findCard(updated, "A", "e_12")
        assertEquals("更新后的录音", nextCard.string("title"))
        assertEquals("## 重点\n\n确认实际提交状态。", nextCard.string("body"))
        assertEquals(rev + 1, nextCard["rev"]!!.jsonPrimitive.longOrNull)
        assertEquals(card["sample"], nextCard["sample"])
        assertEquals(findCard(state, "A", "e_13"), findCard(updated, "A", "e_13"))
    }

    @Test
    fun customCardEditorUpdatesValuesBodyAndRevisionWithoutDroppingUnknownFields() {
        val board = state.objectAt("boards").objectAt("A")
        val type = Json.parseToJsonElement(
            """{"id":"local.decision","version":1,"label":"决策卡","fields":[{"key":"status","label":"状态","type":"choice","options":["待确认","已决定"]},{"key":"owner","label":"负责人","type":"text"}],"presentation":{"preview":["status"]}}"""
        ) as JsonObject
        val card = Json.parseToJsonElement(
            """{"id":"custom-decision","rev":1,"kind":"custom","type":"local.decision@1","title":"提交结果","body":"原正文","values":{"status":"待确认","owner":"研究团队","future_note":"保留"},"externalRef":"future-card-field"}"""
        ) as JsonObject
        val flow = board.objectAt("flow")
        val nextFlow = JsonObject(flow + ("order" to JsonArray(flow.arrayAt("order") + JsonPrimitive("custom-decision"))))
        val nextTypes = JsonObject(board.objectAt("types") + ("local.decision@1" to type))
        val nextBoard = JsonObject(board + mapOf(
            "cards" to JsonArray(board.arrayAt("cards") + card),
            "flow" to nextFlow,
            "types" to nextTypes
        ))
        val initial = JsonObject(state + ("boards" to JsonObject(state.objectAt("boards") + ("A" to nextBoard))))
        val edited = LibraryDocument.editCustomCard(
            initial, "A", "custom-decision", 1, "提交决策", "补充后的正文",
            JsonObject(card.objectAt("values") + mapOf("status" to JsonPrimitive("已决定"), "owner" to JsonPrimitive("产品团队")))
        )
        val updated = findCard(edited, "A", "custom-decision")

        assertEquals("提交决策", updated.string("title"))
        assertEquals("补充后的正文", updated.string("body"))
        assertEquals(2L, updated["rev"]!!.jsonPrimitive.longOrNull)
        assertEquals("已决定", updated.objectAt("values").string("status"))
        assertEquals("产品团队", updated.objectAt("values").string("owner"))
        assertEquals("保留", updated.objectAt("values").string("future_note"))
        assertEquals("future-card-field", updated.string("externalRef"))
        assertFails {
            LibraryDocument.editCustomCard(edited, "A", "custom-decision", 1, "冲突", "", JsonObject(emptyMap()))
        }
    }

    @Test
    fun agentContextOmitsRawAttachmentsUrlsAndUnknownCardFieldsByDefault() {
        val board = state.objectAt("boards").objectAt("A")
        val cards = board.arrayAt("cards").map { raw ->
            val card = raw as JsonObject
            if (card["id"]?.jsonPrimitive?.content != "e_12") card else JsonObject(card + mapOf(
                "refs" to JsonArray(listOf(JsonPrimitive("private-asset-reference"))),
                "filename" to JsonPrimitive("private-original.wav"),
                "url" to JsonPrimitive("https://private.example/source"),
                "externalFutureField" to JsonPrimitive("private-unknown-field")
            ))
        }
        val updatedBoard = JsonObject(board + ("cards" to JsonArray(cards)))
        val updatedState = JsonObject(state + ("boards" to JsonObject(state.objectAt("boards") + ("A" to updatedBoard))))

        val context = LibraryDocument.agentContext(updatedState, "A", setOf("e_12"), "整理成一句话")

        listOf("private-asset-reference", "private-original.wav", "https://private.example/source", "private-unknown-field")
            .forEach { assertTrue("默认不应发送 $it", !context.contains(it)) }
        assertTrue(context.contains("e_12"))
        assertTrue(context.contains("title"))
    }

    @Test
    fun agentContextContainsOnlySelectedCardsAndTheirDependencyEdges() {
        val context = LibraryDocument.agentContext(state, "A", setOf("e_12"), "整理成一句话")
        val parsed = json.parseToJsonElement(context) as JsonObject
        assertEquals("sagernote.selection", parsed.string("format"))
        assertEquals(listOf("e_12"), parsed.arrayAt("targets").map { it.jsonPrimitive.content })
        assertEquals(1, parsed.arrayAt("cards").size)
        assertTrue((parsed["links"] as? kotlinx.serialization.json.JsonArray).orEmpty().isEmpty())
    }

    @Test
    fun staleOrOutOfScopeAgentPatchFailsBeforeReturningNewState() {
        val original = findCard("A", "e_12")
        val stale = """{"format":"sagernote.selection-edit","version":1,"board_id":"A","changes":[{"id":"e_12","rev":0,"text":"旧改动"}]}"""
        assertFails { LibraryDocument.previewAgentPatch(state, "A", setOf("e_12"), stale) }
        val outOfScope = stale.replace("\"e_12\",\"rev\":0", "\"e_13\",\"rev\":1")
        assertFails { LibraryDocument.previewAgentPatch(state, "A", setOf("e_12"), outOfScope) }
        assertEquals(original, findCard(state, "A", "e_12"))
    }

    @Test
    fun manualOrderAndAgentEdgesCannotViolateDependencies() {
        var ordered = state
        assertTrue(LibraryDocument.canMoveCard(ordered, "A", "n_10", -1))
        ordered = LibraryDocument.moveCard(ordered, "A", "n_10", -1)
        assertTrue(LibraryDocument.canMoveCard(ordered, "A", "n_10", -1))
        ordered = LibraryDocument.moveCard(ordered, "A", "n_10", -1)
        val before = ordered
        val movedFlowRev = ordered.objectAt("boards").objectAt("A").objectAt("flow")["rev"]!!.jsonPrimitive.longOrNull
        assertTrue(!LibraryDocument.canMoveCard(ordered, "A", "n_10", -1))
        assertFails { LibraryDocument.moveCard(ordered, "A", "n_10", -1) }
        assertEquals(before, ordered)
        assertEquals(movedFlowRev, ordered.objectAt("boards").objectAt("A").objectAt("flow")["rev"]!!.jsonPrimitive.longOrNull)
        assertTrue(!LibraryDocument.canMoveCard(state, "A", "e_12", -1))
        val flowRev = state.objectAt("boards").objectAt("A").objectAt("flow")["rev"]!!.jsonPrimitive.longOrNull
        val cycle = """{"format":"sagernote.selection-edit","version":1,"board_id":"A","flow":{"rev":$flowRev,"links":[{"from":"e_13","to":"e_12"}]}}"""
        assertFails { LibraryDocument.previewAgentPatch(state, "A", setOf("e_12", "e_13"), cycle) }
    }

    @Test
    fun manualCardLinksUseSharedFlowShapeAndRejectInvalidDirection() {
        val linked = LibraryDocument.linkCards(state, "A", "e_12", "e_13")
        val flow = linked.objectAt("boards").objectAt("A").objectAt("flow")
        assertEquals(2L, flow["rev"]!!.jsonPrimitive.longOrNull)
        assertTrue(flow.arrayAt("links").any { raw ->
            val edge = raw as JsonObject
            edge.string("from") == "e_12" && edge.string("to") == "e_13"
        })
        assertEquals(linked, LibraryDocument.linkCards(linked, "A", "e_12", "e_13"))

        assertFails { LibraryDocument.linkCards(linked, "A", "e_13", "e_12") }
        assertFails { LibraryDocument.linkCards(linked, "A", "e_12", "e_12") }
        assertFails { LibraryDocument.linkCards(linked, "A", "e_12", "missing") }
        assertTrue(state.objectAt("boards").objectAt("A").objectAt("flow").arrayAt("links").none { raw ->
            val edge = raw as JsonObject
            edge.string("from") == "e_12" && edge.string("to") == "e_13"
        })
    }

    @Test
    fun foldersAndCanvasesUseSharedLibraryIdentity() {
        val withFolder = LibraryDocument.createFolder(state, "项目", null)
        val folderId = withFolder.objectAt("library").objectAt("entries").values.mapNotNull { it as? JsonObject }
            .first { it.string("name") == "项目" }.string("id")
        val (withBoard, boardId) = LibraryDocument.createBoard(withFolder, "新画板", folderId)
        assertEquals(folderId, withBoard.objectAt("library").objectAt("entries").objectAt(boardId)["parent"]!!.jsonPrimitive.content)
        assertTrue(withBoard.objectAt("boards").containsKey(boardId))
    }

    @Test
    fun sharedSelectionFixtureAppliesSparsePatchAndRejectsAtomically() {
        val document = stateWithSharedSelectionFixture()
        val references = selectionFixture.arrayAt("refs").map { (it as JsonObject).string("id") }.toSet()
        val targets = selectionFixture.arrayAt("targets").map { it.jsonPrimitive.content }.toSet()
        val originalSource = findCard(document, "A", "voice_source")
        val context = json.parseToJsonElement(LibraryDocument.agentContext(document, "A", references, targets, "只更新负责人")) as JsonObject
        assertEquals(listOf("conclusion"), context.arrayAt("targets").map { it.jsonPrimitive.content })
        assertEquals(3, context.arrayAt("cards").size)

        val patch = sharedSelectionPatch("change_owner")
        val (updated, _) = LibraryDocument.previewAgentPatch(document, "A", references, targets, patch)
        val changed = findCard(updated, "A", "conclusion")
        assertEquals("Agent 建议", changed.objectAt("values").string("owner"))
        assertEquals(listOf("引用", "可核对"), changed.objectAt("values").arrayAt("tags").map { it.jsonPrimitive.content })
        assertEquals(findCard(document, "A", "conclusion").objectAt("values")["source"], changed.objectAt("values")["source"])
        assertEquals(findCard(document, "A", "conclusion").objectAt("values")["future_field"], changed.objectAt("values")["future_field"])
        assertEquals(findCard(document, "A", "conclusion")["future_card_field"], changed["future_card_field"])
        assertEquals(originalSource, findCard(updated, "A", "voice_source"))

        val originalConclusion = findCard(document, "A", "conclusion")
        for (name in listOf("stale", "reference_write", "unknown_field", "media_write", "partial_out_of_scope")) {
            assertFails { LibraryDocument.previewAgentPatch(document, "A", references, targets, sharedSelectionPatch(name)) }
            assertEquals(originalConclusion, findCard(document, "A", "conclusion"))
            assertEquals(originalSource, findCard(document, "A", "voice_source"))
        }

        val (unchanged, message) = LibraryDocument.previewAgentPatch(document, "A", references, targets, sharedSelectionPatch("no_change"))
        assertEquals(document, unchanged)
        assertTrue(message.contains("没有需要修改"))
        for (name in listOf("clear_owner", "clear_owner_empty")) {
            val (cleared, _) = LibraryDocument.previewAgentPatch(document, "A", references, targets, sharedSelectionPatch(name))
            val values = findCard(cleared, "A", "conclusion").objectAt("values")
            assertTrue(!values.containsKey("owner"))
            assertEquals(findCard(document, "A", "conclusion").objectAt("values")["tags"], values["tags"])
            assertEquals(findCard(document, "A", "conclusion").objectAt("values")["future_field"], values["future_field"])
        }
    }

    private fun stateWithSharedSelectionFixture(): JsonObject {
        val board = state.objectAt("boards").objectAt("A")
        val cards = selectionFixture.arrayAt("cards").mapIndexed { index, raw ->
            val card = raw as JsonObject
            JsonObject(card + mapOf("x" to JsonPrimitive(12), "y" to JsonPrimitive(index * 110), "width" to JsonPrimitive(240)))
        }
        val flow = board.objectAt("flow")
        val nextFlow = JsonObject(flow + mapOf(
            "order" to JsonArray(cards.map { JsonPrimitive(it.string("id")) }),
            "links" to JsonArray(listOf(JsonObject(mapOf("from" to JsonPrimitive("voice_source"), "to" to JsonPrimitive("conclusion")))))
        ))
        val nextBoard = JsonObject(board + mapOf("cards" to JsonArray(cards), "flow" to nextFlow, "types" to selectionFixture.objectAt("types")))
        return JsonObject(state + ("boards" to JsonObject(state.objectAt("boards") + ("A" to nextBoard))))
    }

    private fun sharedSelectionPatch(name: String): String {
        val patch = selectionFixture.objectAt("patches").objectAt(name)
        return JsonObject(patch + ("board_id" to JsonPrimitive("A"))).toString()
    }

    private fun findCard(boardId: String, cardId: String): JsonObject = findCard(state, boardId, cardId)

    private fun findCard(document: JsonObject, boardId: String, cardId: String): JsonObject =
        document.objectAt("boards").objectAt(boardId).arrayAt("cards").map { it as JsonObject }.first { it.string("id") == cardId }

    private fun assertFails(block: () -> Unit) {
        try {
            block()
            fail("Expected validation to fail")
        } catch (_: IllegalArgumentException) {
        } catch (_: IllegalStateException) {
        }
    }

    private fun JsonObject.objectAt(key: String) = this[key] as JsonObject
    private fun JsonObject.arrayAt(key: String) = this[key] as kotlinx.serialization.json.JsonArray
    private fun JsonObject.string(key: String) = (this[key] as JsonPrimitive).content
}
