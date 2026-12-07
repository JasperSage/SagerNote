package com.sagernote.android.data

import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.net.URLConnection
import java.util.Base64

data class ImportedMedia(
    val filename: String,
    val mimeType: String,
    val kind: String,
    val byteSize: Int,
    val dataUrl: String
)

/** Copies a SAF stream into the existing portable Canvas asset representation. */
object MediaAssetImport {
    const val MAX_BYTES = 8 * 1024 * 1024
    private val mimePattern = Regex("^[A-Za-z0-9][A-Za-z0-9.+-]*/[A-Za-z0-9][A-Za-z0-9.+-]*$")

    fun read(input: InputStream, displayName: String, contentType: String?): ImportedMedia {
        val filename = safeFilename(displayName)
        val declaredMimeType = contentType
            ?.substringBefore(';')
            ?.trim()
            ?.lowercase()
        val guessedMimeType = URLConnection.guessContentTypeFromName(filename)
        val mimeType = sequenceOf(declaredMimeType, guessedMimeType)
            .filterNotNull()
            .firstOrNull(mimePattern::matches)
            ?: "application/octet-stream"
        val output = ByteArrayOutputStream()
        val buffer = ByteArray(8 * 1024)
        var total = 0
        while (true) {
            val count = input.read(buffer)
            if (count < 0) break
            if (count == 0) {
                val next = input.read()
                if (next < 0) break
                total++
                require(total <= MAX_BYTES) { "附件超过 8 MiB，原文件未导入。" }
                output.write(next)
                continue
            }
            total += count
            require(total <= MAX_BYTES) { "附件超过 8 MiB，原文件未导入。" }
            output.write(buffer, 0, count)
        }
        val encoded = Base64.getEncoder().encodeToString(output.toByteArray())
        val kind = when {
            mimeType.startsWith("image/") -> "image"
            mimeType.startsWith("audio/") -> "audio"
            mimeType.startsWith("video/") -> "video"
            else -> "file"
        }
        return ImportedMedia(filename, mimeType, kind, total, "data:$mimeType;base64,$encoded")
    }

    private fun safeFilename(input: String): String {
        val leaf = input.substringAfterLast('/').substringAfterLast('\\')
            .filter { it.code >= 0x20 && it.code !in 0x7f..0x9f }
            .take(180)
            .trim()
        return leaf.ifBlank { "attachment.bin" }
    }
}
