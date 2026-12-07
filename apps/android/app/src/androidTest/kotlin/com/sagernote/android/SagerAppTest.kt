package com.sagernote.android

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
import java.io.File
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.rules.TestRule
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class SagerAppTest {
    private val compose = createAndroidComposeRule<MainActivity>()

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
        compose.onNodeWithText("编辑 Markdown").performClick()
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
        compose.activity.runOnUiThread { compose.activity.onBackPressedDispatcher.onBackPressed() }
        waitForText("Agent 已核对")
        compose.onNodeWithText("Agent 已核对").assertIsDisplayed()
        compose.onNodeWithText("Agent 已核对").performClick()
        compose.onNodeWithText("编辑").assertIsDisplayed()
        compose.onAllNodesWithText("列表仍需确认。").assertCountEquals(2)
    }

    private fun waitForText(text: String) {
        compose.waitUntil(timeoutMillis = 10_000) {
            compose.onAllNodesWithText(text).fetchSemanticsNodes().isNotEmpty()
        }
    }
}
