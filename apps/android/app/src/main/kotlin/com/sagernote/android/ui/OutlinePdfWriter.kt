package com.sagernote.android.ui

import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import android.graphics.Typeface
import android.text.Layout
import android.text.StaticLayout
import android.text.TextPaint
import com.sagernote.android.domain.OutlineProjection
import java.io.OutputStream

internal object OutlinePdfWriter {
    private const val PAGE_WIDTH = 595
    private const val PAGE_HEIGHT = 842
    private const val LEFT = 44f
    private const val RIGHT = 44f
    private const val BOTTOM = 790f
    private val ink = Color.rgb(33, 44, 54)
    private val accent = Color.rgb(48, 95, 89)
    private val muted = Color.rgb(100, 112, 122)

    fun write(output: OutputStream, projection: OutlineProjection) {
        val document = PdfDocument()
        var pageNumber = 0
        var page: PdfDocument.Page? = null
        var canvas: Canvas? = null
        var cursorY = 0f
        val contentWidth = PAGE_WIDTH - LEFT - RIGHT

        fun finishPage() {
            val activePage = page ?: return
            val activeCanvas = canvas ?: return
            val footerPaint = paint(9f, false, muted)
            activeCanvas.drawText("第 $pageNumber 页  ·  ${projection.boardTitle}", LEFT, PAGE_HEIGHT - 26f, footerPaint)
            document.finishPage(activePage)
            page = null
            canvas = null
        }

        fun startPage() {
            finishPage()
            pageNumber += 1
            val info = PdfDocument.PageInfo.Builder(PAGE_WIDTH, PAGE_HEIGHT, pageNumber).create()
            val nextPage = document.startPage(info)
            page = nextPage
            canvas = nextPage.canvas
            nextPage.canvas.drawColor(Color.WHITE)
            nextPage.canvas.drawText("SagerNote  /  画板大纲", LEFT, 36f, paint(10f, true, accent))
            nextPage.canvas.drawText(projection.boardTitle.take(56), LEFT, 57f, paint(15f, true, ink))
            nextPage.canvas.drawLine(LEFT, 69f, PAGE_WIDTH - RIGHT, 69f, paint(1f, false, Color.rgb(224, 230, 232)))
            cursorY = 88f
        }

        fun paragraph(text: String, size: Float = 10.5f, bold: Boolean = false, indent: Float = 0f, gap: Float = 5f, color: Int = ink) {
            if (text.isBlank()) {
                cursorY += gap
                return
            }
            val textPaint = paint(size, bold, color)
            val availableWidth = (contentWidth - indent).toInt().coerceAtLeast(80)
            val layout = StaticLayout.Builder.obtain(text, 0, text.length, textPaint, availableWidth)
                .setAlignment(Layout.Alignment.ALIGN_NORMAL)
                .setIncludePad(false)
                .setLineSpacing(2f, 1f)
                .build()
            for (line in 0 until layout.lineCount) {
                val lineHeight = (layout.getLineBottom(line) - layout.getLineTop(line)).toFloat().coerceAtLeast(size + 2f)
                if (cursorY + lineHeight > BOTTOM) startPage()
                val activeCanvas = canvas ?: error("PDF 页面未初始化。")
                val lineText = layout.text.subSequence(layout.getLineStart(line), layout.getLineEnd(line))
                    .toString()
                    .trimEnd('\n', '\r')
                val baseline = cursorY + (layout.getLineBaseline(line) - layout.getLineTop(line))
                activeCanvas.drawText(lineText, LEFT + indent - layout.getLineLeft(line), baseline, textPaint)
                cursorY += lineHeight
            }
            cursorY += gap
        }

        try {
            startPage()
            paragraph("画板大纲", 21f, true, gap = 4f)
            paragraph("根据当前卡片、Markdown 标题和连线生成；修改原卡后可重新导出。附件原件不会嵌入 PDF。", 10f, false, gap = 12f, color = muted)

            paragraph("要点", 15f, true, gap = 6f, color = accent)
            projection.cards.forEachIndexed { index, card ->
                paragraph("${index + 1}. ${card.title}", 11f, true, gap = 2f)
                paragraph(card.excerpt, 10f, indent = 12f, gap = 1f)
                if (card.body.isNotBlank()) {
                    paragraph("卡片正文", 9f, true, indent = 12f, gap = 2f, color = accent)
                    paragraph(card.body, 9.5f, indent = 12f, gap = 4f)
                }
                paragraph("来源：${card.cardId}@${card.rev}", 8.5f, indent = 12f, gap = 8f, color = muted)
            }

            paragraph("目录", 15f, true, gap = 6f, color = accent)
            projection.headings.forEach { heading ->
                paragraph(heading.label, 10f, indent = (heading.level.coerceAtMost(5) * 12).toFloat(), gap = 1f)
                paragraph("来源：${heading.cardId}@${heading.rev}", 8.5f, indent = 12f, gap = 4f, color = muted)
            }

            paragraph("思维导图", 15f, true, gap = 6f, color = accent)
            projection.cards.forEach { card ->
                val depth = card.depth.coerceIn(0, 5)
                paragraph("${"  ".repeat(depth)}• ${card.title}", 10.5f, true, gap = 1f)
                val parents = card.incoming.joinToString("、") { it.title }.ifBlank { "起点" }
                val children = card.outgoing.joinToString("、") { it.title }.ifBlank { "无下游卡片" }
                paragraph("来自：$parents；指向：$children；来源：${card.cardId}@${card.rev}", 8.5f, indent = 12f, gap = 5f, color = muted)
            }

            paragraph("流程图", 15f, true, gap = 6f, color = accent)
            projection.cards.forEachIndexed { index, card ->
                val previous = card.incoming.joinToString("、") { it.title }.ifBlank { "起点" }
                val next = card.outgoing.joinToString("、") { it.title }.ifBlank { "结束" }
                paragraph("${index + 1}. $previous  →  ${card.title}  →  $next", 10f, true, gap = 1f)
                paragraph("来源：${card.cardId}@${card.rev}", 8.5f, indent = 12f, gap = 5f, color = muted)
            }
            finishPage()
            document.writeTo(output)
        } finally {
            document.close()
        }
    }

    private fun paint(size: Float, bold: Boolean, color: Int) = TextPaint(Paint.ANTI_ALIAS_FLAG).apply {
        textSize = size
        typeface = Typeface.create("sans-serif", if (bold) Typeface.BOLD else Typeface.NORMAL)
        this.color = color
    }
}
