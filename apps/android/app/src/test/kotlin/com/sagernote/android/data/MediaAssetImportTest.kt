package com.sagernote.android.data

import java.io.ByteArrayInputStream
import java.util.Base64
import org.junit.Assert.assertEquals
import org.junit.Assert.fail
import org.junit.Test

class MediaAssetImportTest {
    @Test
    fun importsBoundedBinaryIntoPortableDataUrl() {
        val bytes = byteArrayOf(0, 1, 2, 127, -1)
        val imported = MediaAssetImport.read(
            ByteArrayInputStream(bytes),
            "现场照.png",
            "image/png"
        )

        assertEquals("现场照.png", imported.filename)
        assertEquals("image", imported.kind)
        assertEquals(bytes.size, imported.byteSize)
        assertEquals("data:image/png;base64,${Base64.getEncoder().encodeToString(bytes)}", imported.dataUrl)
        assertEquals(bytes.toList(), Base64.getDecoder().decode(imported.dataUrl.substringAfter(',')).toList())
    }

    @Test
    fun normalizesUnsafeNameAndUnknownMimeType() {
        val imported = MediaAssetImport.read(
            ByteArrayInputStream(byteArrayOf(7)),
            "../../voice\u0000.bin",
            "not a mime type"
        )

        assertEquals("voice.bin", imported.filename)
        assertEquals("file", imported.kind)
        assertEquals("data:application/octet-stream;base64,Bw==", imported.dataUrl)
    }

    @Test
    fun rejectsFilesAboveInlineLimitBeforeReturningPayload() {
        val oversized = ByteArray(MediaAssetImport.MAX_BYTES + 1)
        try {
            MediaAssetImport.read(ByteArrayInputStream(oversized), "large.mp4", "video/mp4")
            fail("oversized media should be rejected")
        } catch (error: IllegalArgumentException) {
            assertEquals("附件超过 8 MiB，原文件未导入。", error.message)
        }
    }
}
