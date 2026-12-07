package com.sagernote.android.data

import java.io.File
import java.nio.file.Files
import java.util.Base64
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class MediaPreviewCacheTest {
    @Test
    fun startupCleanupDeletesOnlySagerNotePreviewFiles() {
        val cache = Files.createTempDirectory("sagernote-cache-test").toFile()
        try {
            val owned = File(cache, "sagernote-preview-old.audio").apply { writeText("temporary") }
            val unrelated = File(cache, "provider-preview.cache").apply { writeText("keep") }
            val directory = File(cache, "sagernote-preview-folder").apply { mkdir() }

            assertEquals(1, MediaPreviewCache.clearAfterProcessRestart(cache))
            assertFalse(owned.exists())
            assertTrue(unrelated.exists())
            assertTrue(directory.exists())
        } finally {
            cache.deleteRecursively()
        }
    }

    @Test
    fun createsABytesExactTemporaryPreviewAndRejectsInvalidDataUrls() {
        val cache = Files.createTempDirectory("sagernote-preview-test").toFile()
        try {
            val bytes = byteArrayOf(0, 1, 2, 3, -1)
            val dataUrl = "data:audio/wav;base64,${Base64.getEncoder().encodeToString(bytes)}"
            val preview = MediaPreviewCache.create(cache, dataUrl, ".wav")

            assertNotNull(preview)
            assertEquals(bytes.toList(), preview!!.readBytes().toList())
            assertTrue(preview.name.startsWith("sagernote-preview-"))
            assertNull(MediaPreviewCache.create(cache, "data:audio/wav,not-base64", ".wav"))
            assertNull(MediaPreviewCache.create(cache, "data:audio/wav;base64,", ".wav"))
        } finally {
            cache.deleteRecursively()
        }
    }

    @Test
    fun refusesEncodedPayloadsLargerThanInlineMediaLimit() {
        val cache = Files.createTempDirectory("sagernote-preview-limit-test").toFile()
        try {
            val dataUrl = "data:video/mp4;base64," + "A".repeat(((MediaAssetImport.MAX_BYTES + 2) / 3) * 4 + 4)
            assertNull(MediaPreviewCache.create(cache, dataUrl, ".mp4"))
            assertEquals(emptyList<File>(), cache.listFiles()?.toList().orEmpty())
        } finally {
            cache.deleteRecursively()
        }
    }
}

