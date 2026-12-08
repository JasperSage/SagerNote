package com.sagernote.android

import android.app.Activity
import android.app.Instrumentation
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextClearance
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextInputSelection
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.text.TextRange
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.sagernote.android.data.AgentConnectionStore
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import java.util.zip.ZipInputStream
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.rules.TestRule
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class SagerAppTest {
    private val compose = createAndroidComposeRule<MainActivity>()
    private val pickerMonitors = mutableListOf<Instrumentation.ActivityMonitor>()

    @get:Rule
    val isolatedCompose: TestRule = RuleChain.outerRule(object : ExternalResource() {
        override fun before() {
            val filesDir = InstrumentationRegistry.getInstrumentation().targetContext.filesDir
            AgentConnectionStore(InstrumentationRegistry.getInstrumentation().targetContext).clear()
            listOf(
                "library.sager.json",
                "library.sager.json.tmp",
                "library.sager.json.bak1",
                "library.sager.json.bak2",
                "library.sager.json.bak3"
            ).forEach { File(filesDir, it).delete() }
            InstrumentationRegistry.getInstrumentation().targetContext.cacheDir
                .listFiles()
                ?.filter {
                    it.name.startsWith("sagernote-export-e2e") || it.name.startsWith("sagernote-import-e2e")
                }
                ?.forEach { it.delete() }
            seedCustomCard(filesDir)
        }
        override fun after() {
            val instrumentation = InstrumentationRegistry.getInstrumentation()
            pickerMonitors.forEach(instrumentation::removeMonitor)
            pickerMonitors.clear()
        }
    }).around(compose)

    @Test
    fun opensSeededLibraryCanvasAndReadsCardInOneTap() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("表单提交访谈").assertIsDisplayed()
        compose.onNodeWithText("表单提交访谈").performClick()
        compose.onNodeWithText("编辑").assertIsDisplayed()
        compose.onAllNodesWithText("我得回列表看有没有交上去。").assertCountEquals(2)
    }

    @Test
    fun canvasOffersSeparateTextAndMediaCreationActions() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("＋ 添加文字").assertIsDisplayed()
        compose.onNodeWithText("＋ 添加附件").assertIsDisplayed()
    }

    @Test
    fun customCardUsesConfiguredPreviewAndRendersEveryDeclaredValue() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("提交结果决策")
        compose.onNodeWithText("状态  待确认").assertIsDisplayed()
        compose.onNodeWithText("判断依据  先展示提交状态").assertIsDisplayed()
        compose.onNodeWithText("提交结果决策").performScrollTo().performClick()
        compose.onNodeWithText("负责人").performScrollTo().assertIsDisplayed()
        compose.onNodeWithText("研究团队").performScrollTo().assertIsDisplayed()
        compose.onNodeWithText("migration_note").performScrollTo().assertIsDisplayed()
        compose.onNodeWithText("旧版导入字段").performScrollTo().assertIsDisplayed()
    }

    @Test
    fun markdownEditorFormatsSelectionAndPreviewsRenderedText() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("表单提交访谈").performClick()
        compose.onNodeWithText("编辑").performClick()

        val editor = compose.onNodeWithContentDescription("Markdown 正文")
        editor.performTextClearance()
        editor.performTextInput("确认内容")
        editor.performTextInputSelection(TextRange(0, 2))
        compose.onNodeWithContentDescription("粗体").performClick()
        editor.assertTextEquals("**确认**内容")

        compose.onNodeWithText("预览").performClick()
        compose.onNodeWithText("确认内容").assertIsDisplayed()
        compose.onNodeWithText("编辑").performClick()
        editor.assertTextEquals("**确认**内容")
    }

    @Test
    fun longPressSelectsCardAndExposesAgentAction() {
        waitForText("访谈示例")
        compose.onNodeWithText("Agent").assertIsDisplayed()
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("Agent").assertIsDisplayed()
        compose.onNodeWithText("表单提交访谈").performTouchInput { longClick() }
        compose.onNodeWithText("已选 1 张").assertIsDisplayed()
        compose.onAllNodesWithText("Agent").assertCountEquals(0)
        compose.onNodeWithText("交给 Agent").performClick()
        compose.onNodeWithText("已选中 1 张卡片。AI 会按卡片版本处理选中内容，修改前会先给你预览。")
            .assertIsDisplayed()
        compose.onNodeWithText("让 AI 修改").assertIsNotEnabled()
        compose.onNodeWithText("配置 API Key").assertIsDisplayed()
        compose.onNodeWithText("交给其他 Agent").assertIsDisplayed()
    }

    @Test
    fun modelApiCanBeConfiguredInAppWithoutLeavingForCopyPaste() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("表单提交访谈").performTouchInput { longClick() }
        compose.onNodeWithText("交给 Agent").performClick()
        compose.onNodeWithText("配置 API Key").performClick()

        compose.onNodeWithText("API 地址").performTextInput("https://api.example.com/v1/chat/completions")
        compose.onNodeWithText("模型名称").performTextInput("test-model")
        compose.onNodeWithText("API Key").performTextInput("test-key-not-a-real-secret")
        compose.onNodeWithText("保存").performClick()

        compose.onNodeWithText("已连接 test-model", substring = true).assertIsDisplayed()
        compose.onNodeWithText("让 AI 修改").assertIsEnabled()
    }

    @Test
    fun agentResponseMustBePreviewedBeforeItChangesTheCard() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("表单提交访谈").performTouchInput { longClick() }
        compose.onNodeWithText("交给 Agent").performClick()
        compose.onNodeWithText("交给其他 Agent").performClick()
        compose.onNodeWithText("粘贴外部 Agent 的 JSON 回复").performClick()
        compose.onNodeWithText("粘贴外部 Agent 的 JSON 回复").performTextInput(
            """{"format":"sagernote.selection-edit","version":1,"board_id":"A","changes":[{"id":"e_12","rev":1,"title":"Agent 已核对","text":"列表仍需确认。"}]}"""
        )
        compose.onNodeWithText("预览修改").performScrollTo().performClick()
        compose.waitUntil(timeoutMillis = 5_000) {
            compose.onAllNodesWithText("应用到画板").fetchSemanticsNodes().isNotEmpty()
        }
        compose.onNodeWithText("1 项修改已就绪，原内容仍可从恢复备份中找回。", substring = true).assertIsDisplayed()
        compose.onNodeWithText("应用到画板").assertIsDisplayed()
        compose.onNodeWithText("应用到画板").performClick()
        compose.waitUntil(timeoutMillis = 5_000) {
            compose.onAllNodesWithText("应用到画板").fetchSemanticsNodes().isEmpty()
        }
        compose.waitForIdle()
        compose.activity.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        waitForText("Agent 已核对")
        compose.onNodeWithText("Agent 已核对").assertIsDisplayed()
        compose.onNodeWithText("Agent 已核对").performClick()
        compose.onNodeWithText("编辑").assertIsDisplayed()
        compose.onAllNodesWithText("列表仍需确认。").assertCountEquals(2)
    }

    @Test
    fun bundleExportUsesSystemSavePickerAndWritesSharedArchive() {
        waitForText("访谈示例")
        val output = File(compose.activity.cacheDir, "sagernote-export-e2e.sager.bundle").apply { delete() }
        val picker = interceptDocumentPicker(Intent.ACTION_CREATE_DOCUMENT, output)

        compose.onNodeWithText("•••").performClick()
        compose.onNodeWithText("导出附件包").performClick()

        compose.waitUntil(timeoutMillis = 10_000) { picker.hits == 1 && output.length() > 0L }
        val entries = mutableSetOf<String>()
        var manifest: JsonObject? = null
        ZipInputStream(output.inputStream().buffered()).use { zip ->
            var entry = zip.nextEntry
            while (entry != null) {
                entries += entry.name
                if (entry.name == "manifest.json") {
                    manifest = Json.parseToJsonElement(zip.readBytes().decodeToString()).jsonObject
                }
                zip.closeEntry()
                entry = zip.nextEntry
            }
        }

        assertTrue("manifest.json" in entries)
        assertEquals(JsonPrimitive("sagernote.bundle"), manifest?.get("format"))
        assertEquals(JsonPrimitive(1), manifest?.get("version"))
        val assets = manifest?.get("assets") as? JsonArray ?: error("导出清单缺少附件列表。")
        assertTrue("导出包应包含样例附件", assets.isNotEmpty())
        assets.forEach { descriptor ->
            val sha256 = descriptor.jsonObject.getValue("sha256").jsonPrimitive.content
            assertTrue("assets/$sha256" in entries)
        }
        assertEquals(1, picker.hits)
        output.delete()
    }

    @Test
    fun bundleImportKeepsCurrentLibraryUntilRestoreIsConfirmed() {
        waitForText("访谈示例")
        compose.onNodeWithText("＋ 新建画板").performClick()
        compose.onNodeWithText("画板名称").performTextInput("导入前画板")
        compose.onNodeWithText("创建").performClick()
        waitForText("导入前画板")
        compose.activity.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        waitForText("SagerNote")

        val input = File(compose.activity.cacheDir, "sagernote-import-e2e.sager.bundle")
        compose.activity.assets.open("sagernote.bundle").use { source ->
            input.outputStream().use { output -> source.copyTo(output) }
        }
        val picker = interceptDocumentPicker(Intent.ACTION_OPEN_DOCUMENT, input)
        compose.onNodeWithText("•••").performClick()
        compose.onNodeWithText("从备份恢复").performClick()

        compose.waitUntil(timeoutMillis = 10_000) { picker.hits == 1 }
        waitForText("恢复资料库备份？")
        compose.onNodeWithText("导入前画板").assertIsDisplayed()

        compose.onNodeWithText("取消").performClick()
        compose.waitUntil(timeoutMillis = 10_000) {
            compose.onAllNodesWithText("恢复资料库备份？").fetchSemanticsNodes().isEmpty()
        }
        compose.onNodeWithText("导入前画板").assertIsDisplayed()
        compose.onAllNodesWithText("Bundle fixture").assertCountEquals(0)

        compose.onNodeWithText("•••").performClick()
        compose.onNodeWithText("从备份恢复").performClick()
        compose.waitUntil(timeoutMillis = 10_000) { picker.hits == 2 }
        waitForText("恢复资料库备份？")
        compose.onNodeWithText("导入前画板").assertIsDisplayed()
        compose.onNodeWithText("恢复").performClick()

        waitForText("Bundle fixture")
        compose.onAllNodesWithText("导入前画板").assertCountEquals(0)
        input.delete()
        assertEquals(2, picker.hits)
    }

    private fun waitForText(text: String) {
        compose.waitUntil(timeoutMillis = 10_000) {
            compose.onAllNodesWithText(text).fetchSemanticsNodes().isNotEmpty()
        }
    }

    private fun interceptDocumentPicker(action: String, file: File): Instrumentation.ActivityMonitor {
        val instrumentation = InstrumentationRegistry.getInstrumentation()
        val result = Instrumentation.ActivityResult(
            Activity.RESULT_OK,
            Intent().setData(Uri.fromFile(file))
        )
        val filter = IntentFilter(action).apply {
            addCategory(Intent.CATEGORY_OPENABLE)
            addDataType("*/*")
        }
        return Instrumentation.ActivityMonitor(filter, result, true).also {
            pickerMonitors += it
            instrumentation.addMonitor(it)
        }
    }

    private fun seedCustomCard(filesDir: File) {
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val envelope = context.assets.open("sagernote-library.v1.json").bufferedReader().use {
            Json.parseToJsonElement(it.readText()).jsonObject
        }
        val state = envelope.getValue("state").jsonObject
        val boards = state.getValue("boards").jsonObject
        val board = boards.getValue("A").jsonObject
        val type = Json.parseToJsonElement(
            """{"id":"local.decision","version":1,"label":"决策卡","fields":[{"key":"status","label":"状态","type":"choice","options":["待确认","已决定"]},{"key":"criteria","label":"判断依据","type":"list"},{"key":"owner","label":"负责人","type":"text"}],"presentation":{"preview":["status","criteria"]}}"""
        )
        val card = Json.parseToJsonElement(
            """{"id":"custom-decision","rev":1,"kind":"custom","type":"local.decision@1","title":"提交结果决策","values":{"status":"待确认","criteria":["先展示提交状态"],"owner":"研究团队","migration_note":"旧版导入字段"}}"""
        )
        val flow = board.getValue("flow").jsonObject
        val customBoard = JsonObject(board + mapOf(
            "cards" to JsonArray((board.getValue("cards") as JsonArray) + card),
            "types" to JsonObject(board.getValue("types").jsonObject + ("local.decision@1" to type)),
            "flow" to JsonObject(flow + ("order" to JsonArray((flow.getValue("order") as JsonArray) + JsonPrimitive("custom-decision"))))
        ))
        val updatedState = JsonObject(state + ("boards" to JsonObject(boards + ("A" to customBoard))))
        val updatedEnvelope = JsonObject(envelope + ("state" to updatedState))
        File(filesDir, "library.sager.json").writeText(Json.encodeToString(JsonObject.serializer(), updatedEnvelope))
    }
}
