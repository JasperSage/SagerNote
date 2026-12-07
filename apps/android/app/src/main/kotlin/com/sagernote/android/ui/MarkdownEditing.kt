package com.sagernote.android.ui

import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.withStyle

private val inlineFormat = Regex("""\*\*(.+?)\*\*|(?<!\*)\*([^*]+)\*(?!\*)|`([^`]+)`""")

internal fun markdownInline(value: String): AnnotatedString = buildAnnotatedString {
    var cursor = 0
    inlineFormat.findAll(value).forEach { match ->
        append(value.substring(cursor, match.range.first))
        val bold = match.groups[1]?.value
        val italic = match.groups[2]?.value
        val code = match.groups[3]?.value
        when {
            bold != null -> withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(bold) }
            italic != null -> withStyle(SpanStyle(fontStyle = FontStyle.Italic)) { append(italic) }
            code != null -> withStyle(SpanStyle(fontFamily = FontFamily.Monospace)) { append(code) }
        }
        cursor = match.range.last + 1
    }
    append(value.substring(cursor))
}

internal fun formatMarkdown(value: TextFieldValue, action: String): TextFieldValue {
    val text = value.text
    var start = minOf(value.selection.start, value.selection.end)
    var end = maxOf(value.selection.start, value.selection.end)
    val selected = text.substring(start, end)

    val linePrefix = mapOf(
        "heading" to "## ",
        "list" to "- ",
        "task" to "- [ ] ",
        "quote" to "> "
    )[action]
    if (linePrefix != null) {
        val hasSelection = start != end
        val blockEnd = if (hasSelection && text.getOrNull(end - 1) == '\n') end - 1 else end
        val lineStart = if (start == 0) 0 else text.lastIndexOf('\n', start - 1) + 1
        val lineEnd = text.indexOf('\n', blockEnd).let { if (it < 0) text.length else it }
        val lines = text.substring(lineStart, lineEnd).split('\n')
        val remove = lines.all { it.startsWith(linePrefix) }
        val replacement = lines.joinToString("\n") { line ->
            if (remove) line.removePrefix(linePrefix)
            else if (line.startsWith(linePrefix)) line else linePrefix + line
        }
        val next = text.replaceRange(lineStart, lineEnd, replacement)
        val firstLineHasPrefix = lines.firstOrNull()?.startsWith(linePrefix) == true
        val delta = if (remove) -linePrefix.length else if (firstLineHasPrefix) 0 else linePrefix.length
        val selectionStart = if (hasSelection) lineStart else (start + delta).coerceIn(0, next.length)
        val selectionEnd = if (hasSelection) lineStart + replacement.length else selectionStart
        return TextFieldValue(next, TextRange(selectionStart, selectionEnd))
    }

    if (action == "link") {
        val label = selected.ifBlank { "链接文字" }
            .replace("\\", "\\\\")
            .replace("[", "\\[")
            .replace("]", "\\]")
            .replace('\n', ' ')
        val replacement = "[$label](https://)"
        val urlStart = start + label.length + 3
        return TextFieldValue(
            text.replaceRange(start, end, replacement),
            TextRange(urlStart, urlStart + "https://".length)
        )
    }

    if (action == "code" && selected.contains('\n')) {
        val open = "```\n"
        val close = "\n```"
        val wrapped = start >= open.length &&
            text.substring(start - open.length, start) == open &&
            text.substring(end, (end + close.length).coerceAtMost(text.length)) == close &&
            end + close.length <= text.length
        if (wrapped) {
            val from = start - open.length
            val to = end + close.length
            return TextFieldValue(text.removeRange(end, to).removeRange(from, start), TextRange(from, from + selected.length))
        }
        val replacement = open + selected + close
        val next = text.replaceRange(start, end, replacement)
        return TextFieldValue(next, TextRange(start + open.length, start + open.length + selected.length))
    }

    val marker = when (action) {
        "bold" -> "**"
        "italic" -> "*"
        "code" -> "`"
        else -> return value
    }
    val closing = marker
    val isWrapped = selected.isNotEmpty() &&
        text.substring((start - marker.length).coerceAtLeast(0), start) == marker &&
        text.substring(end, (end + closing.length).coerceAtMost(text.length)) == closing &&
        start >= marker.length && end + closing.length <= text.length

    if (isWrapped) {
        val from = start - marker.length
        val to = end + closing.length
        return TextFieldValue(text.removeRange(end, to).removeRange(from, start), TextRange(from, from + selected.length))
    }

    val open = marker
    val close = closing
    val replacement = open + selected + close
    val next = text.replaceRange(start, end, replacement)
    val selectionStart = start + open.length
    val selectionEnd = selectionStart + selected.length
    return TextFieldValue(next, TextRange(selectionStart, selectionEnd))
}
