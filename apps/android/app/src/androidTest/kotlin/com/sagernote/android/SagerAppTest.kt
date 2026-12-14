package com.sagernote.android

import android.app.Activity
import android.app.Instrumentation
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.hasAnyDescendant
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performTextClearance
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTextInputSelection
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.fetchSemanticsNode
import androidx.compose.ui.test.swipeUp
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.text.TextRange
import androidx.lifecycle.Lifecycle
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.sagernote.android.data.AgentConnectionStore
import com.sagernote.android.data.EditorDraft
import com.sagernote.android.data.EditorDraftContent
import com.sagernote.android.data.EditorDraftStore
import com.sagernote.android.domain.LibraryDocument
import com.sagernote.android.domain.OutlineProjection
import com.sagernote.android.ui.OutlinePdfWriter
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import java.util.zip.ZipFile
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
            File(InstrumentationRegistry.getInstrumentation().targetContext.noBackupFilesDir, "sagernote/editor-drafts").deleteRecursively()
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
    fun connectionIconStartsLinkModeAndTappingTargetSavesDependency() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")

        compose.onNodeWithContentDescription("连接卡片：表单提交访谈").performClick()
        compose.onNodeWithTag("canvas-link-mode").assertIsDisplayed()
        compose.onNodeWithText("选择后续卡片 · 表单提交访谈").assertIsDisplayed()

        compose.onNodeWithText("提交结果页").performClick()
        waitForText("卡片已连接。")
        compose.onNodeWithText("横向划动或从边缘画圈可多选；上下划动浏览。长按卡片也可选择。").assertIsDisplayed()
        compose.onNodeWithContentDescription("提交结果页")
            .assert(hasText("来自 表单提交访谈", substring = true))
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
        compose.onNodeWithText("编辑").performClick()
        compose.onNodeWithContentDescription("Markdown 正文").performScrollTo().performTextClearance()
        compose.onNodeWithContentDescription("Markdown 正文").performTextInput("现场结论 **标识需要调整**")
        compose.onNodeWithTag("custom-field-owner").performScrollTo().performTextClearance()
        compose.onNodeWithTag("custom-field-owner").performTextInput("产品小组")
        compose.onNodeWithText("保存").assertIsEnabled().performClick()
        compose.waitUntil(10_000) {
            compose.onAllNodesWithText("编辑卡片").fetchSemanticsNodes().isEmpty()
        }
        waitForText("提交结果决策")
        compose.onNodeWithText("提交结果决策").performScrollTo().performClick()
        compose.onNodeWithText("产品小组").performScrollTo().assertIsDisplayed()
        compose.onNodeWithTag("markdown-body-preview").performScrollTo().assertIsDisplayed().assert(hasAnyDescendant(hasText("标识需要调整", substring = true)))
        compose.onNodeWithText("完成").assertIsDisplayed().performClick()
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
        compose.onNodeWithContentDescription("更多格式").performClick()
        compose.onNodeWithText("待办列表").performClick()
        editor.assertTextEquals("- [ ] **确认**内容")

        compose.onNodeWithText("预览").performClick()
        compose.onNodeWithText("☐  确认内容").assertIsDisplayed()
        compose.onNodeWithText("编辑").performClick()
        editor.assertTextEquals("- [ ] **确认**内容")
        compose.onNodeWithText("关闭").assertIsDisplayed().performClick()
    }

    @Test
    fun newCardDraftRestoresAfterClosingBeforeItHasACardId() {
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val sample = context.assets.open("sagernote-library.v1.json").bufferedReader().use { it.readText() }
        val state = LibraryDocument.parse(sample)
        val libraryId = state["library"]!!.jsonObject["id"]!!.jsonPrimitive.content
        val boardId = state["current"]!!.jsonPrimitive.content
        val draftId = EditorDraftStore.stableId(libraryId, boardId, null, "note")
        val drafts = EditorDraftStore(context)

        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("＋ 添加文字").performClick()
        compose.onNodeWithText("卡片标题").performTextInput("草稿卡片标题")
        compose.onNodeWithContentDescription("Markdown 正文").performTextInput("关窗后仍要恢复的正文")
        compose.onNodeWithContentDescription("Markdown 正文").assertTextEquals("关窗后仍要恢复的正文")
        // Wait for the editor's success state before reading the same AtomicFile from a
        // second store instance. Polling openRead while finishWrite is renaming `.new`
        // can race AtomicFile recovery and make the test interfere with its own write.
        waitForText("草稿已保存到本机。")
        assertEquals("关窗后仍要恢复的正文", drafts.read(draftId)?.content?.body)
        // Remove the debounce result so the ON_STOP observer must write the same draft again.
        drafts.remove(draftId)
        assertTrue(drafts.read(draftId) == null)
        compose.mainClock.autoAdvance = false
        compose.mainClock.advanceTimeByFrame()
        compose.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        assertEquals("草稿卡片标题" to "关窗后仍要恢复的正文", drafts.read(draftId)?.content?.let { it.title to it.body })
        compose.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        compose.mainClock.autoAdvance = true
        compose.activity.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        compose.waitForIdle()
        compose.waitForIdle()
        compose.waitUntil(8_000) { drafts.read(draftId) != null }
        waitForText("＋ 添加文字")

        compose.onNodeWithText("＋ 添加文字").performClick()
        waitForText("已恢复未保存的草稿。")
        compose.onNodeWithText("已恢复未保存的草稿。").assertIsDisplayed()
        compose.onNodeWithContentDescription("Markdown 正文").assertTextEquals("关窗后仍要恢复的正文")
        compose.onNodeWithText("草稿卡片标题").assertIsDisplayed()
        compose.onNodeWithText("创建").performClick()
        waitForText("＋ 添加文字")
        compose.onNodeWithText("＋ 添加文字").assertIsDisplayed()
        scrollListToText("board-card-list", "草稿卡片标题")
        compose.waitUntil(5_000) { drafts.read(draftId) == null }
    }

    @Test
    fun staleCardDraftCanBeRecoveredAsANewCardWithoutReplacingTheCurrentVersion() {
        val context = InstrumentationRegistry.getInstrumentation().targetContext
        val sample = context.assets.open("sagernote-library.v1.json").bufferedReader().use { it.readText() }
        val state = LibraryDocument.parse(sample)
        val libraryId = state["library"]!!.jsonObject["id"]!!.jsonPrimitive.content
        val boardId = state["current"]!!.jsonPrimitive.content
        val board = state["boards"]!!.jsonObject[boardId]!!.jsonObject
        val original = board["cards"]!!.jsonArray.first { it.jsonObject["title"]?.jsonPrimitive?.content == "表单提交访谈" }.jsonObject
        val cardId = original["id"]!!.jsonPrimitive.content
        val baseRev = original["rev"]!!.jsonPrimitive.content.toLong()
        val draftId = EditorDraftStore.stableId(libraryId, boardId, cardId, "note")
        EditorDraftStore(context).write(
            EditorDraft(
                libraryId = libraryId, boardId = boardId, cardId = cardId, draftId = draftId,
                baseRev = baseRev - 1, savedAt = System.currentTimeMillis(),
                content = EditorDraftContent(kind = "note", title = "旧版本的研究卡", body = "待恢复的旧正文")
            )
        )

        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("表单提交访谈").performClick()
        compose.onNodeWithText("编辑").performClick()
        waitForText("发现基于第 ${baseRev - 1} 版保存的草稿。", substring = true)
        compose.onNodeWithText("发现基于第 ${baseRev - 1} 版保存的草稿。", substring = true).assertIsDisplayed()
        compose.onNodeWithText("用旧草稿新建卡片").performClick()
        compose.onNodeWithContentDescription("Markdown 正文").assertTextEquals("待恢复的旧正文")
        compose.onNodeWithText("保存").performClick()
        compose.waitUntil(timeoutMillis = 10_000) {
            compose.onAllNodesWithText("编辑卡片").fetchSemanticsNodes().isEmpty()
        }
        scrollListToText("board-card-list", "旧版本的研究卡")
        compose.onNodeWithText("旧版本的研究卡").performClick()
        compose.onNodeWithTag("markdown-body-preview")
            .assert(hasAnyDescendant(hasText("待恢复的旧正文", substring = true)))
        compose.onNodeWithText("完成").performClick()

        scrollListToText("board-card-list", "表单提交访谈")
        compose.onNodeWithText("表单提交访谈").performClick()
        compose.onAllNodesWithText("我得回列表看有没有交上去。").assertCountEquals(2)
        compose.onNodeWithText("完成").performClick()
        scrollListToText("board-card-list", "表单提交访谈")
    }

    @Test
    fun longPressSelectsCardAndExposesAgentAction() {
        waitForText("访谈示例")
        compose.onNodeWithText("Agent").assertIsDisplayed()
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("Agent").assertIsDisplayed()
        compose.onNodeWithText("表单提交访谈").performTouchInput { longClick() }
        compose.onNodeWithContentDescription("表单提交访谈").assertIsSelected()
        compose.onNodeWithText("已选 1 张").assertIsDisplayed()
        compose.onAllNodesWithText("Agent").assertCountEquals(0)
        compose.onNodeWithText("交给 Agent").performClick()
        compose.onNodeWithText("已选中 1 张卡片。AI 会按卡片版本处理选中内容，修改前会先给你预览。")
            .assertIsDisplayed()
        val agentDialog = compose.onNodeWithTag("agent-dialog")
        agentDialog.assertIsDisplayed()
        compose.onNodeWithText("让 AI 修改").assertIsNotEnabled()
        compose.onNodeWithText("配置 API Key").assertIsDisplayed()
        compose.onNodeWithText("交给其他 Agent").assertIsDisplayed()
    }

    @Test
    fun horizontalLassoAddsCardsToExistingSelectionAndShowsAgentAction() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")

        compose.onNodeWithContentDescription("提交结果页")
            .performScrollTo()
            .performTouchInput { longClick() }
        compose.onNodeWithContentDescription("提交结果页").assertIsSelected()
        compose.onNodeWithContentDescription("表单提交访谈").performScrollTo()

        val list = compose.onNodeWithTag("board-card-list")
        val listBounds = list.fetchSemanticsNode().boundsInRoot
        val cardBounds = compose.onNodeWithContentDescription("表单提交访谈")
            .fetchSemanticsNode().boundsInRoot
        val centerX = cardBounds.center.x - listBounds.left
        val centerY = cardBounds.center.y - listBounds.top
        val startX = centerX - cardBounds.width * 0.32f
        val endX = minOf(centerX + cardBounds.width * 0.18f, listBounds.width - 8f)
        val halfHeight = cardBounds.height * 0.18f

        list.performTouchInput {
            down(Offset(startX, centerY - halfHeight))
            moveTo(Offset(endX, centerY - halfHeight))
            moveTo(Offset(endX, centerY + halfHeight))
            moveTo(Offset(startX, centerY + halfHeight))
            up()
        }

        compose.onNodeWithContentDescription("表单提交访谈").assertIsSelected()
        compose.onNodeWithContentDescription("提交结果页").assertIsSelected()
        compose.onNodeWithText("已选 2 张").assertIsDisplayed()
        compose.onNodeWithText("交给 Agent").assertIsDisplayed()
    }

    @Test
    fun scrollingCardListDoesNotAccidentallySelectCards() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")

        compose.onNodeWithText("表单提交访谈").performTouchInput { swipeUp() }

        compose.onAllNodesWithText("已选 1 张").assertCountEquals(0)
    }

    @Test
    fun cardOverflowContainsOrderActionsButSelectionStaysOnTheCardGesture() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")

        compose.onNodeWithContentDescription("卡片操作：表单提交访谈").performClick()
        compose.onNodeWithText("上移").assertIsDisplayed()
        compose.onNodeWithText("下移").assertIsDisplayed()
        compose.onAllNodesWithText("选择给 Agent").assertCountEquals(0)
        compose.onAllNodesWithText("取消选择").assertCountEquals(0)
        compose.onNodeWithContentDescription("表单提交访谈").assertIsNotSelected()
    }

    @Test
    fun reorderMenuEnablesLegalCrossingsAndDisablesDependencyBreaks() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")

        val cardMenuDescription = "卡片操作：表单提交：访谈记录"
        fun waitForCardPosition(position: Int) {
            compose.waitUntil(timeoutMillis = 10_000) {
                runCatching {
                    compose.onNodeWithTag("card-position-n_10").assertTextEquals(position.toString())
                    true
                }.getOrDefault(false)
            }
        }
        fun waitForMoveMenuClosed() {
            compose.waitUntil(timeoutMillis = 5_000) {
                compose.onAllNodesWithText("上移").fetchSemanticsNodes().isEmpty()
            }
        }
        fun openMoveMenu() {
            waitForMoveMenuClosed()
            compose.waitUntil(timeoutMillis = 10_000) {
                runCatching {
                    compose.onNodeWithContentDescription(cardMenuDescription).assertIsEnabled()
                    true
                }.getOrDefault(false)
            }
            compose.onNodeWithContentDescription(cardMenuDescription).performScrollTo()
            compose.waitForIdle()
            compose.onNodeWithContentDescription(cardMenuDescription).performClick()
            waitForText("上移")
        }
        fun moveCardUp(newPosition: Int) {
            compose.onNodeWithText("上移").assertIsEnabled().performClick()
            waitForMoveMenuClosed()
            waitForCardPosition(newPosition)
        }
        waitForCardPosition(5)
        openMoveMenu()
        moveCardUp(4)

        openMoveMenu()
        moveCardUp(3)

        openMoveMenu()
        waitForCardPosition(3)
        compose.onNodeWithText("上移").assertIsNotEnabled()
        compose.onNodeWithText("下移").assertIsEnabled()
    }

    @Test
    fun libraryMenuHasAnAccessibleNameAndOpensItsActions() {
        waitForText("访谈示例")

        compose.onNodeWithContentDescription("资料库操作菜单")
            .assertIsDisplayed()
            .performClick()
        compose.onNodeWithText("新建文件夹").assertIsDisplayed()
        compose.onNodeWithText("＋ 新建画板").assertIsDisplayed()
    }

    @Test
    fun canvasBackControlHasAnAccessibleNameAndReturnsToLibrary() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")

        compose.onNodeWithContentDescription("返回资料库")
            .assertIsDisplayed()
            .performClick()
        waitForText("访谈示例")
    }

    @Test
    fun searchRouteKeepsQueryAndReturnsToTheSameResultAfterOpeningCanvas() {
        waitForText("访谈示例")
        compose.onNodeWithContentDescription("搜索资料库").performClick()
        compose.onNodeWithTag("library-search-input").performTextInput("访谈示例")
        compose.onNodeWithTag("library-search-result-A").assertIsDisplayed().performClick()
        waitForText("表单提交访谈")

        compose.onNodeWithContentDescription("返回资料库").performClick()
        compose.onNodeWithTag("library-search-input").assertTextEquals("访谈示例")
        compose.onNodeWithTag("library-search-result-A").assertIsDisplayed()
    }

    @Test
    fun returningFromNestedFolderBoardRestoresTheOriginalFolderRoute() {
        waitForText("用户访谈")
        compose.onNodeWithText("用户访谈").performClick()
        waitForText("第一期")
        compose.onNodeWithText("第一期").performClick()
        waitForText("更新后的文档")
        repeat(10) { index ->
            val name = "测试分组 $index"
            compose.onNodeWithText("新建文件夹").performClick()
            compose.onNodeWithText("文件夹名称").performTextInput(name)
            compose.onNodeWithText("创建").performClick()
            waitForText("文件夹已创建。")
            scrollListToText("library-entry-list", name)
        }
        compose.onNodeWithText("更新后的文档").performScrollTo().assertIsDisplayed()
        compose.onNodeWithText("更新后的文档").performClick()
        waitForText("更新后的文档")

        compose.onNodeWithContentDescription("返回资料库").performClick()
        compose.onNodeWithText("第一期").assertIsDisplayed()
        compose.onNodeWithText("更新后的文档").assertIsDisplayed()

        compose.activity.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        waitForText("用户访谈")
        compose.activity.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        waitForText("访谈示例")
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

        // Close the live Agent panel before Compose tears the activity down.
        compose.activity.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        compose.waitForIdle()
        compose.onAllNodesWithText("让 AI 修改").assertCountEquals(0)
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
        compose.onNodeWithText("将修改 1 项", substring = true).assertIsDisplayed()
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

        // Close the reader before Activity teardown so Compose disposes the panel cleanly.
        compose.activity.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        compose.waitUntil(timeoutMillis = 5_000) {
            compose.onAllNodesWithText("编辑").fetchSemanticsNodes().isEmpty()
        }
    }

    @Test
    fun bundleExportUsesSystemSavePickerAndWritesSharedArchive() {
        waitForText("访谈示例")
        val output = File(compose.activity.cacheDir, "sagernote-export-e2e.sager.bundle").apply { delete() }
        val picker = interceptDocumentPicker(Intent.ACTION_CREATE_DOCUMENT, output)

        compose.onNodeWithText("•••").performClick()
        compose.onNodeWithText("导出附件包").performClick()

        var exportedBundle: BundleSnapshot? = null
        compose.waitUntil(timeoutMillis = 10_000) {
            if (picker.hits != 1 || output.length() == 0L) return@waitUntil false
            exportedBundle = inspectCompletedBundle(output)
            exportedBundle != null
        }
        val snapshot = checkNotNull(exportedBundle) { "附件包写入完成前未生成有效 ZIP。" }

        assertTrue("manifest.json" in snapshot.entries)
        assertEquals(JsonPrimitive("sagernote.bundle"), snapshot.manifest["format"])
        assertEquals(JsonPrimitive(1), snapshot.manifest["version"])
        val assets = snapshot.manifest["assets"] as? JsonArray ?: error("导出清单缺少附件列表。")
        assertTrue("导出包应包含样例附件", assets.isNotEmpty())
        assets.forEach { descriptor ->
            val sha256 = descriptor.jsonObject.getValue("sha256").jsonPrimitive.content
            assertTrue("assets/$sha256" in snapshot.entries)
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


    @Test
    fun outlineSwitchesBetweenFourProjectionsAndReturnsToSourceCard() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("大纲").performClick()
        waitForText("画板大纲")

        compose.onNodeWithText("要点").assertIsDisplayed()
        compose.onNodeWithText("目录").performClick()
        compose.onNodeWithText("卡片标题和正文中的 Markdown 标题").assertIsDisplayed()
        compose.onNodeWithText("思维导图").performClick()
        compose.onNodeWithText("按依赖关系纵向阅读；缩进表示层级").assertIsDisplayed()
        compose.onNodeWithText("流程图").performClick()
        compose.onNodeWithText("依照当前顺序展示卡片和上下游连线").assertIsDisplayed()

        compose.onNodeWithContentDescription("打开来源：表单提交访谈").performClick()
        compose.onNodeWithText("编辑").assertIsDisplayed()
    }

    @Test
    fun closingOutlineKeepsTheCurrentCardScrollPosition() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        scrollListToText("board-card-list", "表单提交：访谈记录")
        compose.onNodeWithText("大纲").performClick()
        waitForText("画板大纲")
        compose.onNodeWithText("关闭大纲").performClick()

        compose.onNodeWithText("表单提交：访谈记录").assertIsDisplayed()
    }

    @Test
    fun outlineExportsAnOfflinePdfThatAndroidCanRender() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        val output = File(compose.activity.cacheDir, "sagernote-outline-e2e.pdf").apply { delete() }
        val picker = interceptDocumentPicker(Intent.ACTION_CREATE_DOCUMENT, output)

        compose.onNodeWithText("大纲").performClick()
        waitForText("画板大纲")
        compose.onNodeWithText("导出 PDF").performClick()
        compose.waitUntil(timeoutMillis = 10_000) { picker.hits == 1 && output.length() > 100L }
        waitForText("PDF 已保存")

        val signature = output.inputStream().use { input -> ByteArray(5).also { input.read(it) }.decodeToString() }
        assertEquals("%PDF-", signature)
        ParcelFileDescriptor.open(output, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
            PdfRenderer(descriptor).use { renderer ->
                assertTrue("PDF 至少包含一页", renderer.pageCount >= 1)
                renderer.openPage(0).use { page ->
                    val bitmap = Bitmap.createBitmap(page.width, page.height, Bitmap.Config.ARGB_8888)
                    page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)
                    var hasInk = false
                    for (y in 0 until bitmap.height step 8) {
                        for (x in 0 until bitmap.width step 8) {
                            if (bitmap.getPixel(x, y) != Color.WHITE) {
                                hasInk = true
                                break
                            }
                        }
                        if (hasInk) break
                    }
                    bitmap.recycle()
                    assertTrue("PDF 页面应包含排版内容", hasInk)
                }
            }
        }
        assertEquals(1, picker.hits)
        output.delete()
    }


    @Test
    fun pdfWriterPaginatesLongMarkdownBodyAndRetainsRevisionSource() {
        val body = (1..280).joinToString("\n\n") { index ->
            "第 $index 段：研究结论需要保留完整上下文，再逐步检查边界条件、证据来源与后续行动。"
        }
        val card = JsonObject(mapOf(
            "id" to JsonPrimitive("long-note"),
            "rev" to JsonPrimitive(12),
            "kind" to JsonPrimitive("note"),
            "title" to JsonPrimitive("长文分页测试"),
            "body" to JsonPrimitive(body)
        ))
        val board = JsonObject(mapOf(
            "title" to JsonPrimitive("长文画板"),
            "cards" to JsonArray(listOf(card)),
            "flow" to JsonObject(mapOf(
                "rev" to JsonPrimitive(6),
                "order" to JsonArray(listOf(JsonPrimitive("long-note"))),
                "links" to JsonArray(emptyList())
            ))
        ))
        val projection = OutlineProjection.from("board-long", board)
        assertEquals(12L, projection.cards.single().rev)

        val output = File(compose.activity.cacheDir, "sagernote-long-outline.pdf").apply { delete() }
        java.io.FileOutputStream(output).use { OutlinePdfWriter.write(it, projection) }
        ParcelFileDescriptor.open(output, ParcelFileDescriptor.MODE_READ_ONLY).use { descriptor ->
            PdfRenderer(descriptor).use { renderer ->
                assertTrue("长正文应跨页排版", renderer.pageCount > 1)
                renderer.openPage(renderer.pageCount - 1).use { page ->
                    assertTrue(page.width > 0 && page.height > 0)
                }
            }
        }
        output.delete()
    }

    private fun waitForText(text: String, substring: Boolean = false) {
        compose.waitUntil(timeoutMillis = 10_000) {
            compose.onAllNodesWithText(text, substring = substring).fetchSemanticsNodes().isNotEmpty()
        }
    }

    private fun scrollListToText(listTag: String, text: String) {
        compose.waitUntil(timeoutMillis = 10_000) {
            runCatching {
                compose.onNodeWithTag(listTag).performScrollToNode(hasText(text))
                true
            }.getOrDefault(false)
        }
        compose.onNodeWithText(text).assertIsDisplayed()
    }

    private data class BundleSnapshot(val entries: Set<String>, val manifest: JsonObject)

    private fun inspectCompletedBundle(file: File): BundleSnapshot? = runCatching {
        ZipFile(file).use { archive ->
            val entries = linkedSetOf<String>()
            val names = archive.entries()
            while (names.hasMoreElements()) entries += names.nextElement().name
            val manifestEntry = archive.getEntry("manifest.json") ?: return@use null
            val manifest = archive.getInputStream(manifestEntry).bufferedReader(Charsets.UTF_8).use {
                Json.parseToJsonElement(it.readText()).jsonObject
            }
            BundleSnapshot(entries, manifest)
        }
    }.getOrNull()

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
