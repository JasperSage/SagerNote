package com.sagernote.android.ui

import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.input.TextFieldValue
import org.junit.Assert.assertEquals
import org.junit.Test

class MarkdownEditingTest {
    @Test
    fun inlineMarkdownShowsTextWithoutSourceMarkers() {
        assertEquals("bold italic code", markdownInline("**bold** *italic* `code`").text)
    }

    @Test
    fun boldWrapsAndUnwrapsTheCurrentSelection() {
        val selected = TextFieldValue("SagerNote", TextRange(0, 9))
        val bold = formatMarkdown(selected, "bold")
        assertEquals("**SagerNote**", bold.text)
        assertEquals(TextRange(2, 11), bold.selection)

        val plain = formatMarkdown(bold, "bold")
        assertEquals("SagerNote", plain.text)
        assertEquals(TextRange(0, 9), plain.selection)
    }

    @Test
    fun lineFormattingCoversSelectedLinesAndCanBeRemoved() {
        val selected = TextFieldValue("第一条\n第二条", TextRange(0, 7))
        val list = formatMarkdown(selected, "list")
        assertEquals("- 第一条\n- 第二条", list.text)
        assertEquals(TextRange(0, list.text.length), list.selection)

        val plain = formatMarkdown(list, "list")
        assertEquals("第一条\n第二条", plain.text)
    }

    @Test
    fun linkFormatSelectsTheUrlForImmediateEditing() {
        val selected = TextFieldValue("SagerNote", TextRange(0, 9))
        val linked = formatMarkdown(selected, "link")
        assertEquals("[SagerNote](https://)", linked.text)
        assertEquals(TextRange(12, 20), linked.selection)
    }

    @Test
    fun codeBlocksCanBeRemovedWithoutChangingTheirContents() {
        val selected = TextFieldValue("one\ntwo", TextRange(0, 7))
        val code = formatMarkdown(selected, "code")
        assertEquals("```\none\ntwo\n```", code.text)
        assertEquals(TextRange(4, 11), code.selection)

        val plain = formatMarkdown(code, "code")
        assertEquals("one\ntwo", plain.text)
    }
}
