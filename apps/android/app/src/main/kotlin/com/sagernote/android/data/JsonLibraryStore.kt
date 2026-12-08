package com.sagernote.android.data

import com.sagernote.android.domain.LibraryDocument
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.nio.channels.FileChannel
import java.nio.file.Files
import java.nio.file.LinkOption.NOFOLLOW_LINKS
import java.nio.file.StandardCopyOption.ATOMIC_MOVE
import java.nio.file.StandardCopyOption.REPLACE_EXISTING
import java.security.MessageDigest
import java.util.Base64
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.longOrNull

data class LoadedLibrary(
    val state: JsonObject,
    val recoveredFrom: String? = null,
    val migrationWarning: String? = null
)

data class LocalMediaAssetFile(val file: File, val temporary: Boolean, val boardId: String, val assetId: String)

/**
 * Stores the library index atomically and media as private, content-addressed files.
 * Board state keeps only sidecar references; media bytes are opened and verified on demand.
 */
class JsonLibraryStore(
    private val file: File,
    private val assetsDirectory: File = File(file.parentFile, "${file.name}.assets"),
    private val seedJson: () -> String
) {
    private data class StoredRead(val state: JsonObject, val hasInlineAssets: Boolean)
    private data class StagedAsset(val path: File, val byteSize: Long, val sha256: String, val mimeType: String)

    private val lock = Any()
    private val backupFiles get() = (1..3).map { File(file.parentFile, "${file.name}.bak$it") }
    private val stagingDirectory get() = File(assetsDirectory, "staging")

    fun load(): LoadedLibrary = synchronized(lock) {
        val primaryExists = file.exists()
        if (isRegularFile(file)) {
            val primary = runCatching { readStored(file) }.getOrNull()
            if (primary != null) {
                if (primary.hasInlineAssets) {
                    return@synchronized runCatching { saveLocked(primary.state) }.fold(
                        onSuccess = { finishLoadLocked(LoadedLibrary(it)) },
                        onFailure = {
                            LoadedLibrary(primary.state, migrationWarning = "附件已安全打开，但旧格式迁移未完成；请检查本机可用空间后再次保存。")
                        }
                    )
                }
                return@synchronized finishLoadLocked(LoadedLibrary(primary.state))
            }
        }
        for (candidate in backupFiles) {
            if (!isRegularFile(candidate)) continue
            val backup = runCatching { readStored(candidate) }.getOrNull() ?: continue
            return@synchronized finishLoadLocked(LoadedLibrary(backup.state, candidate.name))
        }
        require(!primaryExists) { "本机资料库和恢复点都无法读取。原文件仍保留在应用私有目录，请先导出目录中的副本再处理。" }
        val seed = LibraryDocument.parse(seedJson())
        finishLoadLocked(LoadedLibrary(saveLocked(seed)))
    }

    fun save(state: JsonObject) = synchronized(lock) {
        saveLocked(LibraryDocument.normalize(state))
    }

    /** Streams a SAF attachment into a private staging file, then commits its sidecar reference. */
    fun importMedia(
        state: JsonObject,
        boardId: String,
        title: String,
        input: InputStream,
        displayName: String,
        contentType: String?
    ): JsonObject = synchronized(lock) {
        ensureStorageDirectories()
        val staged = MediaAssetImport.stage(input, displayName, contentType, stagingDirectory)
        try {
            if (staged.byteSize == 0L) {
                val emptyInline = "data:${staged.mimeType};base64,"
                val (next, _) = LibraryDocument.addMedia(state, boardId, title, staged.kind, staged.filename, emptyInline)
                return@synchronized saveLocked(next)
            }

            val (next, _) = LibraryDocument.addSidecarMedia(
                state, boardId, title, staged.kind, staged.filename, staged.mimeType, staged.byteSize, staged.sha256
            )
            val target = File(assetsDirectory, staged.sha256)
            if (isRegularFile(target) && target.length() == staged.byteSize && sha256(target) == staged.sha256) {
                staged.file.delete()
            } else {
                moveIntoPlace(staged.file, target)
                syncFile(target)
                syncDirectory(assetsDirectory)
            }
            saveLocked(next)
        } finally {
            if (staged.file.exists()) staged.file.delete()
        }
    }

    /** Installs verified bundle assets first, then atomically swaps the library index. */
    fun restorePrepared(state: JsonObject, stagedAssets: Map<String, File>): JsonObject = synchronized(lock) {
        val normalized = LibraryDocument.normalize(state)
        installPreparedAssets(normalized, stagedAssets)
        saveLocked(normalized)
    }

    fun export(state: JsonObject): String = synchronized(lock) {
        require(estimatedMediaBytes(state) <= MAX_INLINE_BACKUP_MEDIA_BYTES) {
            "JSON 备份最多包含 8 MiB 媒体原件；请改用 .sager.bundle 附件包。"
        }
        LibraryDocument.backup(hydrateSidecars(state))
    }

    fun writeBundle(state: JsonObject, output: OutputStream) = synchronized(lock) {
        LibraryBundle.write(state, output) { sha ->
            File(assetsDirectory, sha).takeIf { isRegularFile(it) }
        }
    }

    fun openMediaFile(state: JsonObject, boardId: String, assetId: String, cacheDir: File): LocalMediaAssetFile? = synchronized(lock) {
        val board = state.objectOrEmpty("boards")[boardId] as? JsonObject ?: return@synchronized null
        val asset = board.objectOrEmpty("assets")[assetId] as? JsonObject ?: return@synchronized null
        if (asset.text("storage") == "sidecar") {
            LocalMediaAssetFile(verifySidecar(asset), temporary = false, boardId = boardId, assetId = assetId)
        } else {
            val dataUrl = asset.text("dataUrl") ?: return@synchronized null
            val filename = asset.text("filename").orEmpty()
            val suffix = filename.substringAfterLast('.', "").takeIf { it.matches(Regex("^[A-Za-z0-9]{1,8}$")) }
                ?.let { ".$it" } ?: ".media"
            MediaPreviewCache.create(cacheDir, dataUrl, suffix)?.let {
                LocalMediaAssetFile(it, temporary = true, boardId = boardId, assetId = assetId)
            }
        }
    }

    private fun saveLocked(state: JsonObject): JsonObject {
        val parent = file.parentFile ?: error("资料库保存位置无效。")
        if (!parent.exists() && !parent.mkdirs()) error("无法创建资料库目录。")
        val storedState = makeStorageState(LibraryDocument.normalize(state))
        val encoded = LibraryDocument.storageSnapshot(storedState)
        val temp = File(parent, "${file.name}.tmp")
        try {
            FileOutputStream(temp).use { output ->
                output.write(encoded.toByteArray(Charsets.UTF_8))
                output.fd.sync()
            }

            // Keep only parseable snapshots whose referenced private assets still verify.
            val primaryIsGood = isRegularFile(file) && runCatching { readStored(file) }.isSuccess
            if (primaryIsGood) {
                val backups = backupFiles
                for (index in backups.lastIndex downTo 1) {
                    val source = backups[index - 1]
                    if (isRegularFile(source) && runCatching { readStored(source) }.isSuccess) {
                        moveIntoPlace(source, backups[index])
                    } else backups[index].delete()
                }
                moveIntoPlace(file, backups.first())
                syncFile(backups.first())
                // Make the prior known-good snapshot durable before promoting the new one.
                syncDirectory(parent)
            }

            moveIntoPlace(temp, file)
            syncDirectory(parent)
            return storedState
        } finally {
            if (temp.exists()) temp.delete()
        }
    }

    /** Run only after a successful startup load, when no preview from an older process can be active. */
    private fun finishLoadLocked(loaded: LoadedLibrary): LoadedLibrary {
        runCatching { cleanupAbandonedSidecarStagingLocked() }
        runCatching { collectUnreferencedSidecarsLocked() }
        return loaded
    }

    /** Removes only temporary files created by this store; it never recursively scans staging. */
    private fun cleanupAbandonedSidecarStagingLocked() {
        if (!Files.isDirectory(assetsDirectory.toPath(), NOFOLLOW_LINKS)) return
        if (!Files.isDirectory(stagingDirectory.toPath(), NOFOLLOW_LINKS)) return
        var removed = false
        for (candidate in stagingDirectory.listFiles().orEmpty()) {
            if (!isRegularFile(candidate) || !candidate.name.endsWith(".tmp")) continue
            if (!candidate.name.startsWith("asset-stage-") && !candidate.name.startsWith("bundle-stage-")) continue
            if (candidate.delete()) removed = true
        }
        if (removed) syncDirectory(stagingDirectory)
    }

    /**
     * Keeps every sidecar referenced by the current index or any recovery snapshot. If any snapshot
     * exists but cannot be understood, skip collection altogether so an older app cannot destroy
     * media that a newer snapshot may still need.
     */
    private fun collectUnreferencedSidecarsLocked(): Int {
        if (!Files.isDirectory(assetsDirectory.toPath(), NOFOLLOW_LINKS)) return 0

        val referenced = mutableSetOf<String>()
        for (snapshot in listOf(file) + backupFiles) {
            if (!Files.exists(snapshot.toPath(), NOFOLLOW_LINKS)) continue
            if (!isRegularFile(snapshot)) return 0
            val raw = runCatching { snapshot.readText(Charsets.UTF_8) }.getOrNull() ?: return 0
            val state = runCatching { LibraryDocument.parseBackup(raw, allowSidecarAssets = true) }
                .recoverCatching { LibraryDocument.parse(raw) }
                .getOrNull() ?: return 0
            for (board in state.objectValues("boards")) {
                for (asset in board.objectValues("assets")) {
                    if (asset.text("storage") != "sidecar") continue
                    val sha = asset.text("sha256") ?: return 0
                    if (!SIDE_CAR_HASH.matches(sha)) return 0
                    referenced += sha
                }
            }
        }

        var deleted = 0
        for (candidate in assetsDirectory.listFiles().orEmpty()) {
            if (!SIDE_CAR_HASH.matches(candidate.name) || !isRegularFile(candidate)) continue
            if (candidate.name !in referenced && candidate.delete()) deleted++
        }
        if (deleted > 0) syncDirectory(assetsDirectory)
        return deleted
    }

    private fun makeStorageState(state: JsonObject): JsonObject {
        val boards = state.objectOrEmpty("boards")
        val storedBoards = boards.mapValues { (_, rawBoard) ->
            val board = rawBoard as? JsonObject ?: error("画板数据格式无效。")
            val assets = board.objectOrEmpty("assets")
            val storedAssets = assets.mapValues { (_, rawAsset) ->
                val asset = rawAsset as? JsonObject ?: error("附件元数据格式无效。")
                when {
                    asset.text("storage") == "sidecar" -> {
                        verifySidecarReference(asset)
                        asset
                    }
                    asset.text("dataUrl") != null -> {
                        val staged = stageDataUrl(asset.text("dataUrl")!!)
                        if (staged.byteSize == 0L) {
                            staged.path.delete()
                            asset // Keep pre-existing empty attachments inline; the shared sidecar schema requires >= 1 byte.
                        } else {
                            val target = File(assetsDirectory, staged.sha256)
                            if (isRegularFile(target) && target.length() == staged.byteSize && sha256(target) == staged.sha256) {
                                staged.path.delete()
                            } else {
                                moveIntoPlace(staged.path, target)
                                syncDirectory(assetsDirectory)
                            }
                            JsonObject(
                                asset.filterKeys { it !in setOf("dataUrl", "blob", "localPath") } + mapOf(
                                    "storage" to JsonPrimitive("sidecar"),
                                    "filename" to (asset["filename"] ?: JsonPrimitive("attachment.bin")),
                                    "mimeType" to JsonPrimitive(staged.mimeType),
                                    "byteSize" to JsonPrimitive(staged.byteSize),
                                    "sha256" to JsonPrimitive(staged.sha256)
                                )
                            )
                        }
                    }
                    else -> asset // Preserve future/remote asset representations verbatim.
                }
            }
            JsonObject(board + ("assets" to JsonObject(storedAssets)))
        }
        return JsonObject(state + ("boards" to JsonObject(storedBoards)))
    }

    private fun installPreparedAssets(state: JsonObject, stagedAssets: Map<String, File>) {
        val expected = linkedMapOf<String, Pair<Long, String>>()
        for (board in state.objectValues("boards")) {
            for (asset in board.objectValues("assets")) {
                if (asset.text("storage") != "sidecar") continue
                val sha = asset.text("sha256") ?: error("附件缺少 SHA-256。")
                val size = asset.long("byteSize") ?: error("附件缺少字节数。")
                verifySidecarMetadata(asset)
                val existing = expected.put(sha, size to (asset.text("filename") ?: ""))
                require(existing == null || existing.first == size) { "相同摘要的附件记录字节数不一致。" }
            }
        }
        require(stagedAssets.keys == expected.keys) { "备份包附件与资料库引用不匹配。" }
        if (expected.isEmpty()) return
        ensureStorageDirectories()

        for ((sha, metadata) in expected) {
            val (expectedSize, filename) = metadata
            val source = stagedAssets[sha] ?: error("备份附件缺失：$filename。")
            require(isRegularFile(source) && source.length() == expectedSize && sha256(source) == sha) {
                "备份附件校验失败：$filename。"
            }
            val target = File(assetsDirectory, sha)
            if (isRegularFile(target) && target.length() == expectedSize && sha256(target) == sha) continue

            val temp = File.createTempFile("bundle-stage-", ".tmp", stagingDirectory)
            try {
                val digest = MessageDigest.getInstance("SHA-256")
                var total = 0L
                FileInputStream(source).use { input ->
                    FileOutputStream(temp).use { output ->
                        val buffer = ByteArray(16 * 1024)
                        while (true) {
                            val count = input.read(buffer)
                            if (count < 0) break
                            total += count
                            require(total <= expectedSize && total <= MediaAssetImport.MAX_BYTES) { "备份附件大小超过声明值：$filename。" }
                            digest.update(buffer, 0, count)
                            output.write(buffer, 0, count)
                        }
                        output.fd.sync()
                    }
                }
                require(total == expectedSize && digest.digest().toHex() == sha) { "备份附件校验失败：$filename。" }
                moveIntoPlace(temp, target)
                syncFile(target)
                syncDirectory(assetsDirectory)
            } finally {
                if (temp.exists()) temp.delete()
            }
        }
    }

    private fun verifySidecarMetadata(asset: JsonObject) {
        val sha = asset.text("sha256") ?: error("侧车附件缺少 SHA-256。")
        require(sha.matches(Regex("^[a-f0-9]{64}$"))) { "侧车附件摘要格式无效。" }
        val size = asset.long("byteSize") ?: error("侧车附件缺少字节数。")
        require(size in 1..MediaAssetImport.MAX_BYTES.toLong()) { "Android 当前单附件上限为 8 MiB。" }
        val mime = asset.text("mimeType") ?: error("侧车附件缺少 MIME 类型。")
        require(MIME_PATTERN.matches(mime)) { "侧车附件 MIME 类型无效。" }
        require(asset.text("filename")?.isNotBlank() == true) { "侧车附件缺少文件名。" }
        require(asset["dataUrl"] == null) { "侧车附件不能同时包含内嵌数据。" }
    }

    private fun readStored(candidate: File): StoredRead {
        require(isRegularFile(candidate)) { "资料库快照不是普通文件。" }
        val raw = candidate.readText(Charsets.UTF_8)
        val normalized = runCatching { LibraryDocument.parseBackup(raw, allowSidecarAssets = true) }
            .getOrElse { LibraryDocument.parse(raw) }
        val hasInlineAssets = normalized.hasInlineAssets()
        verifySidecars(normalized)
        return StoredRead(normalized, hasInlineAssets)
    }

    private fun verifySidecars(state: JsonObject) {
        for (board in state.objectValues("boards")) {
            for (asset in board.objectValues("assets")) {
                if (asset.text("storage") == "sidecar") verifySidecarReference(asset)
            }
        }
    }

    private fun hydrateSidecars(state: JsonObject): JsonObject {
        val boards = state.objectOrEmpty("boards")
        val hydratedBoards = boards.mapValues { (_, rawBoard) ->
            val board = rawBoard as? JsonObject ?: error("画板数据格式无效。")
            val assets = board.objectOrEmpty("assets")
            val hydrated = assets.mapValues { (_, rawAsset) ->
                val asset = rawAsset as? JsonObject ?: error("附件元数据格式无效。")
                if (asset.text("storage") != "sidecar") asset else {
                    val path = verifySidecar(asset)
                    val bytes = path.readBytes()
                    val mime = asset.text("mimeType") ?: error("附件缺少 MIME 类型。")
                    JsonObject(
                        asset.filterKeys { it !in setOf("storage", "byteSize", "sha256", "blob", "localPath") } +
                            ("dataUrl" to JsonPrimitive("data:$mime;base64,${Base64.getEncoder().encodeToString(bytes)}"))
                    )
                }
            }
            JsonObject(board + ("assets" to JsonObject(hydrated)))
        }
        return JsonObject(state + ("boards" to JsonObject(hydratedBoards)))
    }

    private fun estimatedMediaBytes(state: JsonObject): Long {
        var total = 0L
        for (board in state.objectValues("boards")) {
            for (asset in board.objectValues("assets")) {
                val size = if (asset.text("storage") == "sidecar") {
                    asset.long("byteSize") ?: error("侧车附件缺少字节数。")
                } else {
                    val dataUrl = asset.text("dataUrl") ?: continue
                    val encoded = dataUrl.substringAfter(',', "")
                    val padding = encoded.takeLast(2).count { it == '=' }
                    (encoded.length.toLong() * 3 / 4 - padding).coerceAtLeast(0)
                }
                total += size
                if (total > MAX_INLINE_BACKUP_MEDIA_BYTES) return total
            }
        }
        return total
    }

    private fun verifySidecar(asset: JsonObject): File {
        val path = verifySidecarReference(asset)
        require(sha256(path) == asset.text("sha256")) { "侧车附件校验失败：${asset.text("filename")}。" }
        return path
    }

    private fun verifySidecarReference(asset: JsonObject): File {
        val sha = asset.text("sha256") ?: error("侧车附件缺少 SHA-256。")
        require(sha.matches(Regex("^[a-f0-9]{64}$"))) { "侧车附件摘要格式无效。" }
        verifySidecarMetadata(asset)
        val size = asset.long("byteSize")!!
        val path = File(assetsDirectory, sha)
        require(isRegularFile(path) && path.length() == size) { "侧车附件缺失或大小不符：${asset.text("filename")}。" }
        return path
    }

    private fun stageDataUrl(dataUrl: String): StagedAsset {
        val comma = dataUrl.indexOf(',')
        require(comma > 5 && dataUrl.substring(0, comma).startsWith("data:", ignoreCase = true)) { "附件编码无效。" }
        val header = dataUrl.substring(5, comma)
        require(header.endsWith(";base64", ignoreCase = true)) { "附件必须使用 Base64 编码。" }
        val mime = header.dropLast(";base64".length).lowercase()
        require(MIME_PATTERN.matches(mime)) { "附件 MIME 类型无效。" }
        require(dataUrl.length - comma - 1 <= MAX_ENCODED_BYTES) { "附件超过 8 MiB，原文件未导入。" }
        ensureStorageDirectories()
        val temp = File.createTempFile("asset-stage-", ".tmp", stagingDirectory)
        try {
            val digest = MessageDigest.getInstance("SHA-256")
            var total = 0L
            val encoded = AsciiStringInputStream(dataUrl, comma + 1)
            Base64.getDecoder().wrap(encoded).use { input ->
                FileOutputStream(temp).use { output ->
                    val buffer = ByteArray(16 * 1024)
                    while (true) {
                        val count = input.read(buffer)
                        if (count < 0) break
                        total += count
                        require(total in 1..MediaAssetImport.MAX_BYTES.toLong()) { "附件超过 8 MiB，原文件未导入。" }
                        digest.update(buffer, 0, count)
                        output.write(buffer, 0, count)
                    }
                    output.fd.sync()
                }
            }
            return StagedAsset(temp, total, digest.digest().toHex(), mime)
        } catch (error: Throwable) {
            temp.delete()
            throw error
        }
    }

    private fun ensureStorageDirectories() {
        if (!Files.exists(assetsDirectory.toPath(), NOFOLLOW_LINKS) && !assetsDirectory.mkdirs()) {
            error("无法创建本机附件目录。")
        }
        require(Files.isDirectory(assetsDirectory.toPath(), NOFOLLOW_LINKS)) { "本机附件目录不可用。" }
        if (!Files.exists(stagingDirectory.toPath(), NOFOLLOW_LINKS) && !stagingDirectory.mkdirs()) {
            error("无法创建附件暂存目录。")
        }
        require(Files.isDirectory(stagingDirectory.toPath(), NOFOLLOW_LINKS)) { "附件暂存目录不可用。" }
        cleanupAbandonedSidecarStagingLocked()
    }

    private fun moveIntoPlace(source: File, destination: File) {
        try {
            Files.move(source.toPath(), destination.toPath(), ATOMIC_MOVE, REPLACE_EXISTING)
        } catch (_: Exception) {
            Files.move(source.toPath(), destination.toPath(), REPLACE_EXISTING)
        }
    }

    private fun syncFile(target: File) {
        runCatching { FileOutputStream(target, true).use { it.fd.sync() } }
    }

    private fun syncDirectory(directory: File) {
        runCatching { FileChannel.open(directory.toPath()).use { it.force(true) } }
    }

    private fun sha256(target: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        FileInputStream(target).use { input ->
            val buffer = ByteArray(16 * 1024)
            while (true) {
                val count = input.read(buffer)
                if (count < 0) break
                digest.update(buffer, 0, count)
            }
        }
        return digest.digest().toHex()
    }

    private fun isRegularFile(target: File): Boolean =
        Files.isRegularFile(target.toPath(), NOFOLLOW_LINKS)

    private fun JsonObject.hasInlineAssets(): Boolean = objectValues("boards").any { board ->
        board.objectValues("assets").any { asset ->
            asset.text("dataUrl")?.substringAfter(',', "")?.isNotEmpty() == true
        }
    }

    private fun JsonObject.objectValues(key: String): List<JsonObject> =
        (this[key] as? JsonObject)?.values?.mapNotNull { it as? JsonObject }.orEmpty()

    private fun JsonObject.objectOrEmpty(key: String): JsonObject = this[key] as? JsonObject ?: JsonObject(emptyMap())
    private fun JsonObject.text(key: String): String? = (this[key] as? JsonPrimitive)?.takeIf { it.isString }?.content
    private fun JsonObject.long(key: String): Long? = (this[key] as? JsonPrimitive)?.longOrNull
    private fun ByteArray.toHex(): String = joinToString("") { "%02x".format(it) }

    private class AsciiStringInputStream(private val value: String, private val start: Int) : InputStream() {
        private var index = start
        override fun read(): Int = if (index >= value.length) -1 else value[index++].code
        override fun read(buffer: ByteArray, offset: Int, length: Int): Int {
            if (length == 0) return 0
            if (index >= value.length) return -1
            val count = minOf(length, value.length - index)
            for (position in 0 until count) buffer[offset + position] = value[index++].code.toByte()
            return count
        }
    }

    private companion object {
        const val MAX_INLINE_BACKUP_MEDIA_BYTES = 8L * 1024 * 1024
        const val MAX_ENCODED_BYTES = ((MediaAssetImport.MAX_BYTES + 2) / 3) * 4
        val MIME_PATTERN = Regex("^[a-z0-9][a-z0-9.+-]*/[a-z0-9][a-z0-9.+-]*$", RegexOption.IGNORE_CASE)
        val SIDE_CAR_HASH = Regex("^[a-f0-9]{64}$")
    }
}
