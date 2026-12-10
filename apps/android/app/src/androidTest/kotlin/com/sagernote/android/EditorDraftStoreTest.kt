package com.sagernote.android

import android.content.Context
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.sagernote.android.data.EditorDraft
import com.sagernote.android.data.EditorDraftContent
import com.sagernote.android.data.EditorDraftStore
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.Json
import kotlinx.serialization.encodeToString
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File

@RunWith(AndroidJUnit4::class)
class EditorDraftStoreTest {
    private val context: Context
        get() = InstrumentationRegistry.getInstrumentation().targetContext

    @Test
    fun encryptedDraftRoundTripsAndKeepsStableBoardAndCardIdentity() {
        val store = EditorDraftStore(context)
        val draftId = EditorDraftStore.stableId("fixture-library", "board-a", "same-title-card", "custom")
        val draft = EditorDraft(
            libraryId = "fixture-library",
            boardId = "board-a",
            cardId = "same-title-card",
            draftId = draftId,
            baseRev = 7,
            savedAt = 1796870400000,
            content = EditorDraftContent(
                kind = "custom",
                type = "local.site-visit@1",
                title = "重复标题",
                body = "未保存的正文",
                fields = JsonObject(mapOf("observation" to JsonPrimitive("只属于 A 画板"))),
                refs = JsonArray(listOf(JsonObject(mapOf("id" to JsonPrimitive("source-card"), "rev" to JsonPrimitive(1), "title" to JsonPrimitive("录音"))))),
                pending = JsonArray(listOf(JsonObject(mapOf(
                    "id" to JsonPrimitive("pending-asset"),
                    "asset" to JsonObject(mapOf("kind" to JsonPrimitive("image"), "title" to JsonPrimitive("照片"), "dataUrl" to JsonPrimitive("data:image/png;base64,AA==")))
                ))))
            )
        )

        try {
            store.write(draft)
            assertEquals(draft, store.read(draftId))
            val payload = File(context.noBackupFilesDir, "sagernote/editor-drafts").listFiles()!!.single { it.extension == "draft" }.readBytes()
            assertFalse("草稿正文不应以明文落盘", payload.decodeToString().contains("未保存的正文"))
            assertEquals(draftId, EditorDraftStore.stableId("fixture-library", "board-a", "same-title-card", "custom"))
            assertNotEquals(draftId, EditorDraftStore.stableId("fixture-library", "board-b", "same-title-card", "custom"))
            assertNotEquals(draftId, EditorDraftStore.stableId("fixture-library", "board-a", "another-card", "custom"))
        } finally {
            store.remove(draftId)
        }
        assertNull(store.read(draftId))
    }

    @Test
    fun newCardDraftHasStableKeyBeforeCardIdExists() {
        val id = EditorDraftStore.stableId("fixture-library", "board-a", null, "note")
        assertEquals(id, EditorDraftStore.stableId("fixture-library", "board-a", null, "note"))
        assertNotEquals(id, EditorDraftStore.stableId("fixture-library", "board-b", null, "note"))
        assertTrue(id.startsWith("draft_"))
        val serialized = Json { encodeDefaults = true; explicitNulls = true }.encodeToString(
            EditorDraft(
                libraryId = "fixture-library", boardId = "board-a", cardId = null, draftId = id,
                baseRev = 0, savedAt = 1796870400000,
                content = EditorDraftContent(kind = "note", title = "", body = "", refs = JsonArray(emptyList()), pending = JsonArray(emptyList()))
            )
        )
        assertTrue(serialized.contains("\"card_id\":null"))
        assertTrue(serialized.contains("\"refs\":[]"))
        assertTrue(serialized.contains("\"pending\":[]"))
    }
}
