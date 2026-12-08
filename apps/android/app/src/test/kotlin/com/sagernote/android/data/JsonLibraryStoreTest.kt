package com.sagernote.android.data

import com.sagernote.android.domain.LibraryDocument
import java.io.File
import java.io.ByteArrayInputStream
import java.nio.file.Files
import java.security.MessageDigest
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class JsonLibraryStoreTest {
    private val fixture by lazy { javaClass.classLoader!!.getResource("sagernote-library.v1.json")!!.readText() }

    @Test
    fun savesAtomicallyAndRetainsThreeKnownGoodRecoveryPoints() {
        val directory = Files.createTempDirectory("sagernote-store-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        var state = store.load().state
        for (index in 1..4) {
            state = LibraryDocument.createFolder(state, "恢复点 $index")
            store.save(state)
        }
        assertTrue(file.isFile)
        (1..3).forEach { assertTrue(File(directory, "${file.name}.bak$it").isFile) }
        assertEquals(state.objectAt("library").objectAt("entries"), LibraryDocument.parseBackup(file.readText(), true).objectAt("library").objectAt("entries"))
    }

    @Test
    fun failedRecoveryRotationKeepsTheCurrentSnapshotAndLatestBackupReadable() {
        val directory = Files.createTempDirectory("sagernote-store-rotation-failure-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        val initial = store.load().state
        val first = LibraryDocument.createFolder(initial, "第一次保存")
        store.save(first)
        val current = LibraryDocument.createFolder(first, "当前有效版本")
        store.save(current)

        val primaryBefore = file.readBytes().toList()
        val backupBefore = File(directory, "${file.name}.bak1").readBytes().toList()
        val unavailableBackupTarget = File(directory, "${file.name}.bak2")
        assertTrue(unavailableBackupTarget.delete())
        assertTrue(unavailableBackupTarget.mkdirs())
        val marker = unavailableBackupTarget.resolve("keep.txt").apply { writeText("do not replace") }
        val next = LibraryDocument.createFolder(current, "未能保存的版本")

        val result = runCatching { store.save(next) }

        assertTrue("an unavailable recovery destination must fail the save", result.isFailure)
        assertEquals(primaryBefore, file.readBytes().toList())
        assertEquals(backupBefore, File(directory, "${file.name}.bak1").readBytes().toList())
        assertEquals("do not replace", marker.readText())
        assertFalse(File(directory, "${file.name}.tmp").exists())
        assertEquals(current.objectAt("library").objectAt("entries"), store.load().state.objectAt("library").objectAt("entries"))

        marker.delete()
        unavailableBackupTarget.delete()
        store.save(next)
        assertEquals(next.objectAt("library").objectAt("entries"), store.load().state.objectAt("library").objectAt("entries"))
    }

    @Test
    fun corruptedPrimaryLoadsLatestGoodBackupAndKeepsItOnNextSave() {
        val directory = Files.createTempDirectory("sagernote-recovery-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        var state = store.load().state
        state = LibraryDocument.createFolder(state, "上一次有效保存")
        store.save(state)
        state = LibraryDocument.createFolder(state, "最近一次有效保存")
        store.save(state)
        val backup = File(directory, "${file.name}.bak1")
        val backupBefore = backup.readBytes()
        file.writeText("{ broken json", Charsets.UTF_8)

        val recovered = store.load()
        assertEquals(backup.name, recovered.recoveredFrom)
        assertTrue(recovered.state.objectAt("library").objectAt("entries").values.any { (it as? JsonObject)?.get("name")?.toString()?.contains("上一次有效保存") == true })
        store.save(recovered.state)
        assertEquals(backupBefore.toList(), backup.readBytes().toList())
        assertNotNull(LibraryDocument.parseBackup(file.readText(), true))
    }

    @Test
    fun invalidSaveDoesNotReplaceCurrentSnapshot() {
        val directory = Files.createTempDirectory("sagernote-invalid-save-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        val state = store.load().state
        val before = file.readBytes().toList()
        val invalid = JsonObject(state + ("version" to kotlinx.serialization.json.JsonPrimitive(99)))
        runCatching { store.save(invalid) }
        assertEquals(before, file.readBytes().toList())
    }

    @Test
    fun corruptPrimaryWithoutRecoveryDoesNotSilentlyCreateAnEmptySeedLibrary() {
        val directory = Files.createTempDirectory("sagernote-no-recovery-test").toFile()
        val file = directory.resolve("library.sager.json")
        file.writeText("{ invalid", Charsets.UTF_8)
        val before = file.readBytes().toList()
        val store = JsonLibraryStore(file) { fixture }
        runCatching { store.load() }.onSuccess { error("Corrupt primary data must not be replaced with the demo seed.") }
        assertEquals(before, file.readBytes().toList())
    }

    @Test
    fun savesMediaAsPrivateSidecarAndOpensItOnlyWhenRequested() {
        val directory = Files.createTempDirectory("sagernote-sidecar-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        val initial = store.load().state
        val (withMedia, assetId) = LibraryDocument.addMedia(
            initial, initial.string("current"), "测试图片", "image", "sample.png", "data:image/png;base64,AAECAwQ="
        )

        store.save(withMedia)

        val disk = file.readText()
        assertFalse(disk.contains("data:image/png;base64"))
        val persisted = LibraryDocument.parseBackup(disk, allowSidecarAssets = true)
        val persistedAsset = firstAsset(persisted)
        assertEquals("sidecar", persistedAsset.string("storage"))
        assertNull(persistedAsset["dataUrl"])
        val sha = persistedAsset.string("sha256")
        val assetFile = File(directory, "${file.name}.assets/$sha")
        assertTrue(assetFile.isFile)
        assertEquals(listOf(0, 1, 2, 3, 4), assetFile.readBytes().map { it.toInt() })
        assertEquals(sha, assetFile.readBytes().sha256())

        val reopened = store.load().state
        assertEquals("sidecar", firstAsset(reopened).string("storage"))
        assertNull(firstAsset(reopened)["dataUrl"])
        val opened = store.openMediaFile(reopened, reopened.string("current"), assetId, directory.resolve("cache"))
        assertNotNull(opened)
        assertFalse(opened!!.temporary)
        assertEquals(listOf(0, 1, 2, 3, 4), opened.file.readBytes().map { it.toInt() })

        val portableBackup = LibraryDocument.parseBackup(store.export(reopened))
        assertEquals("data:image/png;base64,AAECAwQ=", firstAsset(portableBackup).string("dataUrl"))

        val bundle = java.io.ByteArrayOutputStream()
        store.writeBundle(reopened, bundle)
        val roundTrip = LibraryDocument.parseBackup(LibraryBundle.import(ByteArrayInputStream(bundle.toByteArray())))
        assertEquals("data:image/png;base64,AAECAwQ=", firstAsset(roundTrip).string("dataUrl"))
    }

    @Test
    fun importsSafMediaDirectlyIntoSidecarWithoutInlineBase64() {
        val directory = Files.createTempDirectory("sagernote-streamed-media-import-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        val initial = store.load().state
        val bytes = byteArrayOf(0, 1, 2, 3, 4, 5)

        val imported = store.importMedia(
            initial, initial.string("current"), "访谈录音", ByteArrayInputStream(bytes), "访谈.wav", "audio/wav"
        )

        val raw = file.readText()
        assertFalse(raw.contains("data:audio/wav;base64"))
        val persisted = LibraryDocument.parseBackup(raw, allowSidecarAssets = true)
        val asset = firstAsset(persisted)
        assertEquals("sidecar", asset.string("storage"))
        assertEquals("访谈.wav", asset.string("filename"))
        assertEquals("audio/wav", asset.string("mimeType"))
        assertEquals(bytes.size.toLong(), (asset["byteSize"] as JsonPrimitive).content.toLong())
        assertNull(asset["dataUrl"])
        val sidecar = File(directory, "${file.name}.assets/${asset.string("sha256")}")
        assertEquals(bytes.toList(), sidecar.readBytes().toList())

        assertTrue("The streamed asset must be stored before its card is opened.", sidecar.isFile)
        val boardId = imported.string("current")
        val card = (firstBoard(imported)["cards"] as kotlinx.serialization.json.JsonArray).last() as JsonObject
        val opened = store.openMediaFile(imported, boardId, card.string("assetId"), directory.resolve("cache"))
        assertTrue(opened != null && !opened.temporary)
        assertEquals(bytes.toList(), opened!!.file.readBytes().toList())
    }

    @Test
    fun failedStreamedMediaSaveKeepsOldIndexAndCollectsOrphanAfterRecovery() {
        val directory = Files.createTempDirectory("sagernote-streamed-media-failure-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        val initial = store.load().state
        val first = store.save(LibraryDocument.createFolder(initial, "one"))
        val current = store.save(LibraryDocument.createFolder(first, "two"))
        val primaryBefore = file.readBytes().toList()
        val blockedBackup = File(directory, "${file.name}.bak3").apply { mkdir() }
        val marker = blockedBackup.resolve("preserve.txt").apply { writeText("keep") }
        val bytes = byteArrayOf(7, 8, 9)
        val sha = bytes.sha256()

        val result = runCatching {
            store.importMedia(current, current.string("current"), "临时附件", ByteArrayInputStream(bytes), "sample.bin", null)
        }

        assertTrue(result.isFailure)
        assertEquals(primaryBefore, file.readBytes().toList())
        assertEquals("keep", marker.readText())
        val assetsDirectory = File(directory, "${file.name}.assets")
        val orphan = File(assetsDirectory, sha)
        assertTrue("The staged bytes may finish before the index commit and remain an unreferenced sidecar.", orphan.isFile)
        assertTrue(assetsDirectory.resolve("staging").listFiles().orEmpty().isEmpty())

        marker.delete()
        blockedBackup.delete()
        val recovered = store.load()
        assertEquals(primaryBefore, file.readBytes().toList())
        assertFalse("Startup GC must remove the unreferenced attachment after a failed index commit.", orphan.exists())
        assertTrue(firstBoard(recovered.state).objectAt("assets").isEmpty())
    }

    @Test
    fun largeJsonMediaBackupDirectsTheUserToTheStreamingBundleFormat() {
        val directory = Files.createTempDirectory("sagernote-json-backup-limit-test").toFile()
        val store = JsonLibraryStore(directory.resolve("library.sager.json")) { fixture }
        val state = store.load().state
        val boardId = state.string("current")
        val boards = state.objectAt("boards")
        val board = boards[boardId] as JsonObject
        val assets = (1..2).associate { index ->
            "attachment$index" to JsonObject(mapOf(
                "storage" to JsonPrimitive("sidecar"),
                "filename" to JsonPrimitive("large$index.bin"),
                "mimeType" to JsonPrimitive("application/octet-stream"),
                "byteSize" to JsonPrimitive(5 * 1024 * 1024),
                "sha256" to JsonPrimitive("%064x".format(index))
            ))
        }
        val stateWithLargeMedia = JsonObject(state + ("boards" to JsonObject(
            boards + (boardId to JsonObject(board + ("assets" to JsonObject(assets))))
        )))

        val result = runCatching { store.export(stateWithLargeMedia) }

        assertTrue(result.isFailure)
        assertTrue(result.exceptionOrNull()?.message.orEmpty().contains(".sager.bundle"))
    }

    @Test
    fun restoresPreparedBundleAssetsBeforeSwitchingTheLibraryIndex() {
        val directory = Files.createTempDirectory("sagernote-prepared-restore-test").toFile()
        val file = directory.resolve("library.sager.json")
        val seed = fixtureWithoutAssets()
        val store = JsonLibraryStore(file) { seed }
        val original = store.load().state
        val dataUrl = "data:image/png;base64,AAECAwQ="
        val (withMedia, assetId) = LibraryDocument.addMedia(original, original.string("current"), "封面", "image", "cover.png", dataUrl)
        val packed = LibraryBundle.export(withMedia)
        val prepared = LibraryBundle.prepareImport(
            ByteArrayInputStream(packed), directory.resolve("bundle-imports")
        )

        try {
            assertTrue(prepared.assetFiles.values.all { it.isFile })
            assertFalse(prepared.state.toString().contains("data:image/png;base64"))
            val restored = store.restorePrepared(prepared.state, prepared.assetFiles)

            assertEquals("sidecar", firstAsset(restored).string("storage"))
            assertNull(firstAsset(restored)["dataUrl"])
            val opened = store.openMediaFile(restored, restored.string("current"), assetId, directory.resolve("cache"))
            assertNotNull(opened)
            assertEquals(listOf(0, 1, 2, 3, 4), opened!!.file.readBytes().map { it.toInt() })
            assertFalse(file.readText().contains("data:image/png;base64"))
            val diskState = LibraryDocument.parseBackup(file.readText(), allowSidecarAssets = true)
            assertTrue(File(directory, "${file.name}.assets/${firstAsset(diskState).string("sha256")}").isFile)
        } finally {
            LibraryBundle.discardPrepared(prepared)
        }
        assertTrue(directory.resolve("bundle-imports").listFiles().orEmpty().isEmpty())
    }

    @Test
    fun invalidPreparedAssetDoesNotReplaceTheCurrentLibrarySnapshot() {
        val directory = Files.createTempDirectory("sagernote-prepared-restore-failure-test").toFile()
        val file = directory.resolve("library.sager.json")
        val seed = fixtureWithoutAssets()
        val store = JsonLibraryStore(file) { seed }
        val original = store.load().state
        val withMedia = LibraryDocument.addMedia(
            original, original.string("current"), "封面", "image", "cover.png", "data:image/png;base64,AAECAwQ="
        ).first
        val prepared = LibraryBundle.prepareImport(
            ByteArrayInputStream(LibraryBundle.export(withMedia)), directory.resolve("bundle-imports")
        )
        val before = file.readBytes().toList()
        prepared.assetFiles.values.first().writeBytes(byteArrayOf(4, 3, 2, 1))

        try {
            runCatching { store.restorePrepared(prepared.state, prepared.assetFiles) }
                .onSuccess { error("Invalid staged bytes must not be restored.") }
            assertEquals(before, file.readBytes().toList())
        } finally {
            LibraryBundle.discardPrepared(prepared)
        }
    }

    @Test
    fun keepsLegacyZeroByteAttachmentReadableWhenSidecarSchemaCannotRepresentIt() {
        val directory = Files.createTempDirectory("sagernote-empty-asset-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        val initial = store.load().state
        val (withEmptyAsset, _) = LibraryDocument.addMedia(
            initial, initial.string("current"), "空附件", "file", "empty.bin", "data:application/octet-stream;base64,"
        )

        store.save(withEmptyAsset)

        assertEquals("data:application/octet-stream;base64,", firstAsset(store.load().state).string("dataUrl"))
        assertFalse(File(directory, "${file.name}.assets/staging").listFiles()?.any { it.name.startsWith("asset-stage-") } == true)
    }

    @Test
    fun migratesInlineSnapshotWithoutDiscardingTheLegacyRecoveryCopy() {
        val directory = Files.createTempDirectory("sagernote-sidecar-migration-test").toFile()
        val file = directory.resolve("library.sager.json")
        val seed = LibraryDocument.parse(fixture)
        val (withMedia, _) = LibraryDocument.addMedia(
            seed, seed.string("current"), "旧格式图片", "image", "legacy.png", "data:image/png;base64,AAECAwQ="
        )
        val legacy = LibraryDocument.backup(withMedia)
        file.writeText(legacy, Charsets.UTF_8)
        val store = JsonLibraryStore(file) { fixture }

        val loaded = store.load()

        assertNull(loaded.migrationWarning)
        assertEquals("sidecar", firstAsset(loaded.state).string("storage"))
        assertNull(firstAsset(loaded.state)["dataUrl"])
        assertEquals("sidecar", firstAsset(LibraryDocument.parseBackup(file.readText(), true)).string("storage"))
        assertEquals(legacy, File(directory, "${file.name}.bak1").readText())
    }

    @Test
    fun corruptSidecarFallsBackToAValidSnapshotWithoutTheAttachment() {
        val directory = Files.createTempDirectory("sagernote-sidecar-recovery-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        val initial = store.load().state
        val (withMedia, _) = LibraryDocument.addMedia(
            initial, initial.string("current"), "图片", "image", "sample.png", "data:image/png;base64,AAECAwQ="
        )
        store.save(withMedia)
        val persisted = LibraryDocument.parseBackup(file.readText(), allowSidecarAssets = true)
        val sidecar = File(directory, "${file.name}.assets/${firstAsset(persisted).string("sha256")}")
        sidecar.writeText("corrupt")

        val recovered = store.load()

        assertEquals("${file.name}.bak1", recovered.recoveredFrom)
        assertTrue(firstBoard(recovered.state).objectAt("assets").isEmpty())
    }

    @Test
    fun openingMediaVerifiesItsContentAfterFastMetadataOnlyLibraryLoad() {
        val directory = Files.createTempDirectory("sagernote-lazy-sidecar-verification-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixture }
        val initial = store.load().state
        val (withMedia, assetId) = LibraryDocument.addMedia(
            initial, initial.string("current"), "图片", "image", "sample.png", "data:image/png;base64,AAECAwQ="
        )
        store.save(withMedia)
        val persisted = LibraryDocument.parseBackup(file.readText(), allowSidecarAssets = true)
        val sidecar = File(directory, "${file.name}.assets/${firstAsset(persisted).string("sha256")}")
        sidecar.writeBytes(byteArrayOf(5, 4, 3, 2, 1)) // Same length: a startup size check alone cannot detect this.

        val reopened = store.load().state
        assertEquals("sidecar", firstAsset(reopened).string("storage"))
        runCatching { store.openMediaFile(reopened, reopened.string("current"), assetId, directory.resolve("cache")) }
            .onSuccess { error("Opening a damaged sidecar must verify and reject its content hash.") }
    }

    @Test
    fun garbageCollectionWaitsUntilCurrentAndAllRecoverySnapshotsReleaseTheSidecar() {
        val directory = Files.createTempDirectory("sagernote-sidecar-gc-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixtureWithoutAssets() }
        val initial = store.load().state
        val boardId = initial.string("current")
        val (withMedia, assetId) = LibraryDocument.addMedia(
            initial, boardId, "待回收附件", "image", "temporary.png", "data:image/png;base64,AAECAwQ="
        )
        val persisted = store.save(withMedia)
        val sha = (persisted.objectAt("boards")[boardId] as JsonObject)
            .objectAt("assets").getValue(assetId).let { (it as JsonObject).string("sha256") }
        val sidecar = File(directory, "${file.name}.assets/$sha")
        assertTrue(sidecar.isFile)

        store.save(withoutMedia(persisted, boardId, assetId))
        val assetsDirectory = File(directory, "${file.name}.assets")
        val unrelatedOrphan = File(assetsDirectory, "%064x".format(0xD00D))
        unrelatedOrphan.writeBytes(byteArrayOf(9, 8, 7))
        val unrelatedFile = File(assetsDirectory, "keep.me")
        unrelatedFile.writeText("留存")
        val staged = File(assetsDirectory, "staging").apply { mkdirs() }.resolve("interrupted.tmp")
        staged.writeText("保留暂存内容")

        var state = store.load().state

        assertTrue("the first recovery snapshot still references the sidecar", sidecar.isFile)
        assertFalse("unreferenced hash files are collected", unrelatedOrphan.exists())
        assertTrue(unrelatedFile.isFile)
        assertTrue(staged.isFile)

        for (index in 1..3) {
            state = store.save(LibraryDocument.createFolder(state, "GC 轮转 $index"))
        }

        store.load()

        assertFalse("the sidecar is removed after every recovery snapshot releases it", sidecar.exists())
        assertTrue(unrelatedFile.isFile)
        assertTrue(staged.isFile)
    }

    @Test
    fun garbageCollectionSkipsCleanupWhenARecoverySnapshotUsesAnUnknownFormat() {
        val directory = Files.createTempDirectory("sagernote-sidecar-gc-unknown-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixtureWithoutAssets() }
        store.load()
        val assetsDirectory = File(directory, "${file.name}.assets")
        assertTrue(assetsDirectory.mkdirs() || assetsDirectory.isDirectory)
        val orphan = File(assetsDirectory, "%064x".format(0xF00D)).apply { writeBytes(byteArrayOf(1, 2, 3)) }
        File(directory, "${file.name}.bak1").writeText("{\"version\":999}", Charsets.UTF_8)

        store.load()

        assertTrue("an older app must preserve assets when a snapshot cannot be parsed", orphan.isFile)
    }

    @Test
    fun startupRemovesOnlyInterruptedSidecarTemporaryFiles() {
        val directory = Files.createTempDirectory("sagernote-sidecar-stage-cleanup-test").toFile()
        val file = directory.resolve("library.sager.json")
        val store = JsonLibraryStore(file) { fixtureWithoutAssets() }
        store.load()
        val staging = File(directory, "${file.name}.assets/staging").apply { mkdirs() }
        val assetTemp = File(staging, "asset-stage-interrupted.tmp").apply { writeText("partial asset") }
        val bundleTemp = File(staging, "bundle-stage-interrupted.tmp").apply { writeText("partial bundle") }
        val unrelated = File(staging, "user-export.tmp").apply { writeText("keep") }
        val nested = File(staging, "nested").apply { mkdirs() }.resolve("bundle-stage-do-not-recurse.tmp")
            .apply { writeText("keep nested file") }

        store.load()

        assertFalse(assetTemp.exists())
        assertFalse(bundleTemp.exists())
        assertTrue(unrelated.isFile)
        assertTrue(nested.isFile)
    }

    @Test
    fun failedSidecarStagingLeavesTheCurrentSnapshotUntouched() {
        val directory = Files.createTempDirectory("sagernote-sidecar-failure-test").toFile()
        val file = directory.resolve("library.sager.json")
        val blockedAssetsPath = directory.resolve("assets-is-a-file")
        blockedAssetsPath.writeText("not a directory")
        val emptySeed = fixtureWithoutAssets()
        val store = JsonLibraryStore(file, blockedAssetsPath) { emptySeed }
        val state = store.load().state
        val before = file.readBytes().toList()
        val (withMedia, _) = LibraryDocument.addMedia(
            state, state.string("current"), "图片", "image", "sample.png", "data:image/png;base64,AAECAwQ="
        )

        runCatching { store.save(withMedia) }.onSuccess { error("Unavailable attachment storage must reject the save.") }

        assertEquals(before, file.readBytes().toList())
    }

    @Test
    fun rejectsSymlinkedPrivateAssetAndStagingDirectories() {
        val directory = Files.createTempDirectory("sagernote-sidecar-symlink-test").toFile()
        val file = directory.resolve("library.sager.json")
        val assets = directory.resolve("${file.name}.assets")
        val outsideAssets = Files.createTempDirectory("sagernote-external-assets-test").toFile()
        val assetMarker = outsideAssets.resolve("keep.txt").apply { writeText("keep asset target") }
        Files.createSymbolicLink(assets.toPath(), outsideAssets.toPath())
        val store = JsonLibraryStore(file, assets) { fixtureWithoutAssets() }
        val original = store.load().state
        val (withMedia, _) = LibraryDocument.addMedia(
            original, original.string("current"), "图片", "image", "sample.png", "data:image/png;base64,AAECAwQ="
        )
        val before = file.readBytes().toList()

        val assetPathSave = runCatching { store.save(withMedia) }

        assertTrue(assetPathSave.isFailure)
        assertEquals(before, file.readBytes().toList())
        assertEquals("keep asset target", assetMarker.readText())
        assertFalse(outsideAssets.resolve("staging").exists())

        Files.delete(assets.toPath())
        assertTrue(assets.mkdirs())
        val outsideStaging = Files.createTempDirectory("sagernote-external-staging-test").toFile()
        val stagingMarker = outsideStaging.resolve("keep.txt").apply { writeText("keep staging target") }
        Files.createSymbolicLink(assets.resolve("staging").toPath(), outsideStaging.toPath())
        val stagingPathSave = runCatching { store.save(withMedia) }

        assertTrue(stagingPathSave.isFailure)
        assertEquals(before, file.readBytes().toList())
        assertEquals("keep staging target", stagingMarker.readText())
        assertTrue(outsideAssets.resolve("keep.txt").isFile)
    }

    @Test
    fun failedLegacyMigrationKeepsTheOriginalReadableAndReportsTheProblem() {
        val directory = Files.createTempDirectory("sagernote-sidecar-migration-failure-test").toFile()
        val file = directory.resolve("library.sager.json")
        val seed = LibraryDocument.parse(fixture)
        val (withMedia, _) = LibraryDocument.addMedia(
            seed, seed.string("current"), "旧格式图片", "image", "legacy.png", "data:image/png;base64,AAECAwQ="
        )
        val legacy = LibraryDocument.backup(withMedia)
        file.writeText(legacy, Charsets.UTF_8)
        val blockedAssetsPath = directory.resolve("assets-is-a-file")
        blockedAssetsPath.writeText("not a directory")
        val store = JsonLibraryStore(file, blockedAssetsPath) { fixture }

        val loaded = store.load()

        assertNotNull(loaded.migrationWarning)
        assertEquals("data:image/png;base64,AAECAwQ=", firstAsset(loaded.state).string("dataUrl"))
        assertEquals(legacy, file.readText())
    }

    private fun JsonObject.objectAt(key: String) = this[key] as JsonObject
    private fun JsonObject.string(key: String) = (this[key] as JsonPrimitive).content
    private fun firstBoard(state: JsonObject): JsonObject {
        val current = state.string("current")
        return ((state["boards"] as JsonObject)[current] as JsonObject)
    }
    private fun firstAsset(state: JsonObject) = firstBoard(state).objectAt("assets").values.first() as JsonObject
    private fun withoutMedia(state: JsonObject, boardId: String, assetId: String): JsonObject {
        val boards = state.objectAt("boards")
        val board = boards[boardId] as JsonObject
        val cards = (board["cards"] as kotlinx.serialization.json.JsonArray).filterNot { raw ->
            ((raw as? JsonObject)?.get("id") as? JsonPrimitive)?.content == assetId
        }
        val flow = board.objectAt("flow")
        val order = (flow["order"] as kotlinx.serialization.json.JsonArray).filterNot { raw ->
            (raw as? JsonPrimitive)?.content == assetId
        }
        val links = (flow["links"] as kotlinx.serialization.json.JsonArray).filterNot { raw ->
            val link = raw as? JsonObject ?: return@filterNot false
            (link["from"] as? JsonPrimitive)?.content == assetId || (link["to"] as? JsonPrimitive)?.content == assetId
        }
        val nextFlow = JsonObject(flow + ("order" to kotlinx.serialization.json.JsonArray(order)) +
            ("links" to kotlinx.serialization.json.JsonArray(links)))
        val nextBoard = JsonObject(
            board +
                ("cards" to kotlinx.serialization.json.JsonArray(cards)) +
                ("assets" to JsonObject(board.objectAt("assets") - assetId)) +
                ("layout" to JsonObject(board.objectAt("layout") - assetId)) +
                ("flow" to nextFlow)
        )
        return LibraryDocument.normalize(JsonObject(state + ("boards" to JsonObject(boards + (boardId to nextBoard)))))
    }
    private fun fixtureWithoutAssets(): String {
        val state = LibraryDocument.parse(fixture)
        val boards = (state["boards"] as JsonObject).mapValues { (_, value) ->
            JsonObject((value as JsonObject) + ("assets" to JsonObject(emptyMap())))
        }
        return LibraryDocument.backup(JsonObject(state + ("boards" to JsonObject(boards))))
    }
    private fun ByteArray.sha256() = MessageDigest.getInstance("SHA-256").digest(this)
        .joinToString("") { "%02x".format(it) }
}
