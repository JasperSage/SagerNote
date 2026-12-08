package com.sagernote.android.data

import java.io.File
import java.io.FileOutputStream
import java.io.InputStream
import java.net.URLConnection
import java.nio.file.Files
import java.nio.file.LinkOption.NOFOLLOW_LINKS
import java.security.MessageDigest

data class StagedMediaAsset(
    val file: File,
    val filename: String,
    val mimeType: String,
    val kind: String,
    val byteSize: Long,
    val sha256: String
)

/** Copies one SAF stream to a private temporary file without buffering or Base64-encoding its payload. */
object MediaAssetImport {
    const val MAX_BYTES = 8 * 1024 * 1024
    private val mimePattern = Regex("^[A-Za-z0-9][A-Za-z0-9.+-]*/[A-Za-z0-9][A-Za-z0-9.+-]*$")

    fun stage(input: InputStream, displayName: String, contentType: String?, stagingDirectory: File): StagedMediaAsset {
        require(Files.isDirectory(stagingDirectory.toPath(), NOFOLLOW_LINKS)) { "附件暂存目录不可用。" }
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
        val staged = File.createTempFile("asset-stage-", ".tmp", stagingDirectory)
        try {
            val digest = MessageDigest.getInstance("SHA-256")
            var total = 0L
            FileOutputStream(staged).use { output ->
                val buffer = ByteArray(16 * 1024)
                while (true) {
                    val count = input.read(buffer)
                    if (count < 0) break
                    if (count == 0) {
                        val value = input.read()
                        if (value < 0) break
                        total++
                        require(total <= MAX_BYTES.toLong()) { "附件超过 8 MiB，原文件未导入。" }
                        digest.update(value.toByte())
                        output.write(value)
                        continue
                    }
                    total += count
                    require(total <= MAX_BYTES.toLong()) { "附件超过 8 MiB，原文件未导入。" }
                    digest.update(buffer, 0, count)
                    output.write(buffer, 0, count)
                }
                output.fd.sync()
            }
            return StagedMediaAsset(staged, filename, mimeType, mediaKind(mimeType), total, digest.digest().toHex())
        } catch (error: Throwable) {
            staged.delete()
            throw error
        }
    }

    private fun mediaKind(mimeType: String): String = when {
        mimeType.startsWith("image/") -> "image"
        mimeType.startsWith("audio/") -> "audio"
        mimeType.startsWith("video/") -> "video"
        else -> "file"
    }

    private fun safeFilename(input: String): String {
        val leaf = input.substringAfterLast('/').substringAfterLast('\\')
            .filter { it.code >= 0x20 && it.code !in 0x7f..0x9f }
            .take(180)
            .trim()
        return leaf.ifBlank { "attachment.bin" }
    }

    private fun ByteArray.toHex(): String = joinToString("") { "%02x".format(it) }
}
