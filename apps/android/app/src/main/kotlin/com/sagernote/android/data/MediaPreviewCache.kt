package com.sagernote.android.data

import java.io.File
import java.util.Base64

/** Owns short-lived files created only while an inline media card is open. */
object MediaPreviewCache {
    private const val PREFIX = "sagernote-preview-"
    private const val DATA_URL_HEADER = "^data:[^,\\r\\n]+;base64,$"
    private const val MAX_BASE64_CHARS = ((MediaAssetImport.MAX_BYTES + 2) / 3) * 4

    /** A process restart means no preview player is using these files anymore. */
    fun clearAfterProcessRestart(cacheDir: File): Int {
        return cacheDir.listFiles()
            .orEmpty()
            .count { file -> file.isFile && file.name.startsWith(PREFIX) && file.delete() }
    }

    fun create(cacheDir: File, dataUrl: String, extension: String): File? = runCatching {
        val comma = dataUrl.indexOf(',')
        if (comma <= 0 || !Regex(DATA_URL_HEADER).matches(dataUrl.substring(0, comma + 1))) return@runCatching null
        val encoded = dataUrl.substring(comma + 1)
        if (encoded.isEmpty() || encoded.length > MAX_BASE64_CHARS) return@runCatching null
        val bytes = Base64.getDecoder().decode(encoded)
        if (bytes.isEmpty() || bytes.size > MediaAssetImport.MAX_BYTES) return@runCatching null

        val suffix = extension.takeIf { it.matches(Regex("^\\.[A-Za-z0-9]{1,8}$")) } ?: ".media"
        val file = File.createTempFile(PREFIX, suffix, cacheDir)
        try {
            file.writeBytes(bytes)
            file
        } catch (error: Exception) {
            file.delete()
            throw error
        }
    }.getOrNull()
}

