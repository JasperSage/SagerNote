package com.sagernote.android.data

import java.io.ByteArrayInputStream
import java.io.InputStream
import java.nio.file.Files
import java.security.MessageDigest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class MediaAssetImportTest {
    @Test
    fun stagesBinaryBytesAndMetadataWithoutCreatingBase64Payload() {
        val staging = Files.createTempDirectory("sagernote-media-stage-test").toFile()
        val bytes = byteArrayOf(0, 1, 2, 127, -1)

        val staged = MediaAssetImport.stage(ByteArrayInputStream(bytes), "现场照.png", "image/png", staging)

        try {
            assertEquals("现场照.png", staged.filename)
            assertEquals("image/png", staged.mimeType)
            assertEquals("image", staged.kind)
            assertEquals(bytes.size.toLong(), staged.byteSize)
            assertEquals(bytes.toList(), staged.file.readBytes().toList())
            assertEquals(bytes.sha256(), staged.sha256)
            assertTrue(staged.file.name.startsWith("asset-stage-"))
        } finally {
            staged.file.delete()
        }
    }

    @Test
    fun normalizesUnsafeNameAndUnknownMimeType() {
        val staging = Files.createTempDirectory("sagernote-media-name-test").toFile()

        val staged = MediaAssetImport.stage(
            ByteArrayInputStream(byteArrayOf(7)), "../../voice\u0000.bin", "not a mime type", staging
        )

        try {
            assertEquals("voice.bin", staged.filename)
            assertEquals("file", staged.kind)
            assertEquals("application/octet-stream", staged.mimeType)
        } finally {
            staged.file.delete()
        }
    }

    @Test
    fun handlesStreamsThatOccasionallyReturnZero() {
        val staging = Files.createTempDirectory("sagernote-media-zero-read-test").toFile()
        val expected = byteArrayOf(0, 1, 2, 3)
        val delegate = ByteArrayInputStream(expected)
        var returnZero = true
        val intermittentZero = object : InputStream() {
            override fun read(): Int = delegate.read()
            override fun read(buffer: ByteArray, offset: Int, length: Int): Int {
                if (returnZero) {
                    returnZero = false
                    return 0
                }
                return delegate.read(buffer, offset, length)
            }
        }

        val staged = MediaAssetImport.stage(intermittentZero, "capture.bin", null, staging)

        try {
            assertEquals(expected.toList(), staged.file.readBytes().toList())
            assertEquals(expected.size.toLong(), staged.byteSize)
        } finally {
            staged.file.delete()
        }
    }

    @Test
    fun rejectsOversizedStreamAndDeletesPartialStagingFile() {
        val staging = Files.createTempDirectory("sagernote-media-size-test").toFile()
        var remaining = MediaAssetImport.MAX_BYTES.toLong() + 1
        val virtualOversizedInput = object : InputStream() {
            override fun read(): Int {
                if (remaining <= 0) return -1
                remaining--
                return 0
            }

            override fun read(buffer: ByteArray, offset: Int, length: Int): Int {
                if (length == 0) return 0
                if (remaining <= 0) return -1
                val count = minOf(length.toLong(), remaining).toInt()
                buffer.fill(0, offset, offset + count)
                remaining -= count
                return count
            }
        }

        val error = runCatching {
            MediaAssetImport.stage(virtualOversizedInput, "large.mp4", "video/mp4", staging)
        }.exceptionOrNull()

        assertEquals("附件超过 8 MiB，原文件未导入。", error?.message)
        assertTrue("A rejected import must delete its partial file.", staging.listFiles().orEmpty().isEmpty())
    }

    private fun ByteArray.sha256(): String = MessageDigest.getInstance("SHA-256")
        .digest(this)
        .joinToString("") { "%02x".format(it) }
}
