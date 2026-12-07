package com.sagernote.android

import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertDoesNotExist
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.longClick
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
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
    fun longPressSelectsCardAndExposesAgentAction() {
        waitForText("访谈示例")
        compose.onNodeWithText("Agent").assertIsDisplayed()
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("Agent").assertIsDisplayed()
        compose.onNodeWithText("表单提交访谈").performTouchInput { longClick() }
        compose.onNodeWithText("已选 1 张").assertIsDisplayed()
        compose.onNodeWithText("Agent").assertDoesNotExist()
        compose.onNodeWithText("交给 Agent").performClick()
        compose.onNodeWithText("已选 1 张卡片。选中的内容会附带 ID、版本和依赖关系。").assertIsDisplayed()
        compose.onNodeWithText("发送选中内容").assertIsDisplayed()
    }

    @Test
    fun agentResponseMustBePreviewedBeforeItChangesTheCard() {
        waitForText("访谈示例")
        compose.onNodeWithText("访谈示例").performClick()
        waitForText("表单提交访谈")
        compose.onNodeWithText("表单提交访谈").performTouchInput { longClick() }
        compose.onNodeWithText("交给 Agent").performClick()
        compose.onNodeWithText("粘贴 Agent 的 JSON 回复").performClick()
        compose.onNodeWithText("粘贴 Agent 的 JSON 回复").performTextInput(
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
