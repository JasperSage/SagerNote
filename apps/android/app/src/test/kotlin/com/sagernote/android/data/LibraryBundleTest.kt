package com.sagernote.android.data

import com.sagernote.android.domain.LibraryDocument
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.io.SequenceInputStream
import java.nio.file.Files
import java.security.MessageDigest
import java.util.Base64
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.encodeToString
import org.junit.Assert.assertEquals
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LibraryBundleTest {
    private val fixture by lazy { javaClass.classLoader!!.getResource("sagernote-library.v1.json")!!.readText() }

    @Test
    fun bundleUsesSidecarMetadataAndRestoresOriginalInlineBytes() {
        val payload = byteArrayOf(0, 1, 2, 3)
        val dataUrl = "data:audio/wav;base64,${Base64.getEncoder().encodeToString(payload)}"
        val (state, assetId) = LibraryDocument.addMedia(LibraryDocument.parse(fixture), "A", "录音", "audio", "session.wav", dataUrl)

        val packed = LibraryBundle.export(state)
        val members = readZip(packed)
        val manifest = Json.parseToJsonElement(members.getValue("manifest.json").toString(Charsets.UTF_8)) as JsonObject
        assertEquals("sagernote.bundle", manifest.string("format"))
        val sidecar = manifest.objectAt("library").objectAt("state").objectAt("boards").objectAt("A")
            .objectAt("assets").objectAt(assetId)
        assertEquals("sidecar", sidecar.string("storage"))
        assertFalse(sidecar.containsKey("dataUrl"))
        val sha = MessageDigest.getInstance("SHA-256").digest(payload).joinToString("") { "%02x".format(it) }
        assertEquals(sha, sidecar.string("sha256"))
        assertEquals(payload.size, sidecar.long("byteSize").toInt())
        assertEquals(payload.toList(), members.getValue("assets/$sha").toList())

        val restored = LibraryDocument.parseBackup(LibraryBundle.import(ByteArrayInputStream(packed)))
        val restoredAsset = restored.objectAt("boards").objectAt("A").objectAt("assets").objectAt(assetId)
        assertEquals(dataUrl, restoredAsset.string("dataUrl"))
        assertFalse(restoredAsset.containsKey("storage"))
    }

    @Test
    fun jsonBackupRefusesSidecarReferencesWithoutTheBundlePayload() {
        val state = LibraryDocument.parse(fixture)
        val withMedia = LibraryDocument.addMedia(state, "A", "录音", "audio", "session.wav", "data:audio/wav;base64,AAECAw==").first
        val manifest = Json.parseToJsonElement(readZip(LibraryBundle.export(withMedia)).getValue("manifest.json").toString(Charsets.UTF_8)) as JsonObject
        val library = manifest.objectAt("library")
        val sidecarState = LibraryDocument.parseBackup(Json.encodeToString(JsonObject.serializer(), library), allowSidecarAssets = true)
        assertFailsWithMessage(".sager.bundle") { LibraryDocument.backup(sidecarState) }
        assertFailsWithMessage(".sager.bundle") { LibraryDocument.parseBackup(Json.encodeToString(JsonObject.serializer(), library)) }
    }

    @Test
    fun importsTheSharedPortableBundleFixture() {
        val bundle = javaClass.classLoader!!.getResource("sagernote.bundle")!!.openStream().use { it.readBytes() }
        val restored = LibraryDocument.parseBackup(LibraryBundle.import(ByteArrayInputStream(bundle)))
        val asset = restored.objectAt("boards").objectAt("board-1").objectAt("assets").objectAt("asset-hello")
        assertEquals("data:text/plain;base64,aGVsbG8=", asset.string("dataUrl"))
    }

    @Test
    fun preparedImportKeepsAssetsFileBackedUntilConfirmedAndCanBeDiscarded() {
        val stagingRoot = Files.createTempDirectory("sagernote-prepared-bundle-test").toFile()
        val bundle = javaClass.classLoader!!.getResource("sagernote.bundle")!!.openStream().use { it.readBytes() }
        val prepared = LibraryBundle.prepareImport(ByteArrayInputStream(bundle), stagingRoot)

        assertFalse(prepared.state.toString().contains("data:text/plain;base64"))
        assertEquals("hello", prepared.assetFiles.values.single().readText())
        assertEquals(1, prepared.boardCount)
        assertEquals(1, prepared.itemCount)
        LibraryBundle.discardPrepared(prepared)
        assertTrue(stagingRoot.listFiles().orEmpty().isEmpty())
    }

    @Test
    fun startupCleanupRemovesOnlyKnownBundleStagingDirectories() {
        val stagingRoot = Files.createTempDirectory("sagernote-bundle-cleanup-test").toFile()
        val abandoned = stagingRoot.resolve("sagernote-bundle-stage-abandoned").apply { mkdir() }
        abandoned.resolve("payload").writeText("temporary")
        val unrelated = stagingRoot.resolve("keep").apply { mkdir() }
        unrelated.resolve("payload").writeText("keep")
        val similarlyNamedFile = stagingRoot.resolve("sagernote-bundle-stage-file").apply { writeText("keep") }

        LibraryBundle.cleanupAbandonedStaging(stagingRoot)

        assertFalse(abandoned.exists())
        assertTrue(unrelated.resolve("payload").isFile)
        assertTrue(similarlyNamedFile.isFile)
    }

    @Test
    fun refusesPayloadWhoseHashNoLongerMatchesTheManifest() {
        val state = LibraryDocument.parse(fixture)
        val (withMedia, _) = LibraryDocument.addMedia(state, "A", "录音", "audio", "session.wav", "data:audio/wav;base64,AAECAw==")
        val original = readZip(LibraryBundle.export(withMedia))
        val payloadSha = MessageDigest.getInstance("SHA-256")
            .digest(byteArrayOf(0, 1, 2, 3)).joinToString("") { "%02x".format(it) }
        val payloadPath = "assets/$payloadSha"
        assertTrue("The fixture bundle should include the selected attachment.", payloadPath in original)
        val tampered = original.toMutableMap().apply { put(payloadPath, byteArrayOf(3, 2, 1, 0)) }
        assertFailsWithMessage("附件校验失败") { LibraryBundle.import(ByteArrayInputStream(writeZip(tampered))) }
    }

    @Test
    fun refusesArchiveTraversalAndUnlistedMembers() {
        val pathOnly = linkedMapOf("../escape" to byteArrayOf(1))
        assertFailsWithMessage("不支持的文件路径") { LibraryBundle.import(ByteArrayInputStream(writeZip(pathOnly))) }

        val state = LibraryDocument.parse(fixture)
        val withMedia = LibraryDocument.addMedia(state, "A", "录音", "audio", "session.wav", "data:audio/wav;base64,AAECAw==").first
        val original = readZip(LibraryBundle.export(withMedia))
        original["notes.txt"] = "unlisted".toByteArray()
        assertFailsWithMessage("不支持的文件路径") { LibraryBundle.import(ByteArrayInputStream(writeZip(original))) }
    }

    @Test
    fun missingSidecarDescriptorIsRejectedBeforeRestore() {
        val state = LibraryDocument.parse(fixture)
        val withMedia = LibraryDocument.addMedia(state, "A", "录音", "audio", "session.wav", "data:audio/wav;base64,AAECAw==").first
        val members = readZip(LibraryBundle.export(withMedia))
        val manifest = Json.parseToJsonElement(members.getValue("manifest.json").toString(Charsets.UTF_8)) as JsonObject
        members["manifest.json"] = Json.encodeToString(JsonObject.serializer(), manifest.with("assets", JsonArray(emptyList())))
            .toByteArray(Charsets.UTF_8)
        assertFailsWithMessage("附件清单不完整") { LibraryBundle.import(ByteArrayInputStream(writeZip(members))) }
    }

    @Test
    fun boundedReaderMakesProgressWhenStreamReturnsZero() {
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
        assertArrayEquals(expected, LibraryBundle.readLimited(intermittentZero, expected.size, "附件"))
    }

    @Test
    fun boundedReaderRejectsEntryLargerThanLimit() {
        assertFailsWithMessage("超过大小限制") {
            LibraryBundle.readLimited(ByteArrayInputStream(byteArrayOf(1, 2, 3)), 2, "附件")
        }
    }

    @Test
    fun refusesManifestAboveFourMib() {
        val output = ByteArrayOutputStream()
        ZipOutputStream(output).use { zip ->
            zip.putNextEntry(ZipEntry("manifest.json"))
            zip.write(ByteArray(4 * 1024 * 1024 + 1) { ' '.code.toByte() })
            zip.closeEntry()
        }
        assertFailsWithMessage("清单 超过大小限制") {
            LibraryBundle.import(ByteArrayInputStream(output.toByteArray()))
        }
    }

    @Test
    fun refusesArchiveAboveThirtyEightMibWithoutAllocatingThePadding() {
        val bundle = javaClass.classLoader!!.getResource("sagernote.bundle")!!.openStream().use { it.readBytes() }
        val archiveLimit = 38L * 1024 * 1024
        val paddingLength = archiveLimit + 1 - bundle.size
        var remaining = paddingLength
        val virtualPadding = object : InputStream() {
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
        val oversizedArchive = SequenceInputStream(ByteArrayInputStream(bundle), virtualPadding)
        val stagingRoot = Files.createTempDirectory("sagernote-oversized-bundle-test").toFile()

        assertFailsWithMessage("38 MiB") {
            LibraryBundle.prepareImport(oversizedArchive, stagingRoot)
        }
        assertTrue("A rejected archive must not leave staged files behind.", stagingRoot.listFiles().orEmpty().isEmpty())
    }

    private fun readZip(bytes: ByteArray): LinkedHashMap<String, ByteArray> {
        val result = linkedMapOf<String, ByteArray>()
        ZipInputStream(ByteArrayInputStream(bytes)).use { zip ->
            while (true) {
                val entry = zip.nextEntry ?: break
                result[entry.name] = zip.readBytes()
                zip.closeEntry()
            }
        }
        return result
    }

    private fun writeZip(members: Map<String, ByteArray>): ByteArray {
        val output = ByteArrayOutputStream()
        ZipOutputStream(output).use { zip ->
            for ((name, bytes) in members) {
                zip.putNextEntry(ZipEntry(name))
                zip.write(bytes)
                zip.closeEntry()
            }
        }
        return output.toByteArray()
    }

    private fun assertFailsWithMessage(fragment: String, action: () -> Unit) {
        val error = runCatching(action).exceptionOrNull() ?: error("Expected the import to fail.")
        assertTrue("Expected '${error.message}' to contain '$fragment'.", error.message.orEmpty().contains(fragment))
    }

    private fun JsonObject.objectAt(key: String) = this[key] as JsonObject
    private fun JsonObject.string(key: String) = (this[key] as JsonPrimitive).content
    private fun JsonObject.long(key: String) = (this[key] as JsonPrimitive).content.toLong()
    private fun JsonObject.with(key: String, value: kotlinx.serialization.json.JsonElement) = JsonObject(this + (key to value))
}
