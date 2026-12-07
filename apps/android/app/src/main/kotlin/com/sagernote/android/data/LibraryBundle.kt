package com.sagernote.android.data

import com.sagernote.android.domain.LibraryDocument
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.io.OutputStream
import java.security.MessageDigest
import java.util.Base64
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.longOrNull

/** Portable ZIP sidecar backup. The app currently hydrates verified sidecars into its legacy inline model. */
object LibraryBundle {
    private const val FORMAT = "sagernote.bundle"
    private const val MAX_MANIFEST_BYTES = 4 * 1024 * 1024
    private const val MAX_TOTAL_BYTES = 32L * 1024 * 1024
    private val idPattern = Regex("^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$")
    private val mimePattern = Regex("^[A-Za-z0-9][A-Za-z0-9.+-]*/[A-Za-z0-9][A-Za-z0-9.+-]*$")
    private val assetPathPattern = Regex("^assets/[a-f0-9]{64}$")
    private val codec = Json { ignoreUnknownKeys = true; explicitNulls = false }

    private data class ExportAsset(val path: String, val sha256: String, val byteSize: Long)

    fun export(state: JsonObject): ByteArray {
        val output = ByteArrayOutputStream()
        write(state, output)
        require(output.size() <= MAX_TOTAL_BYTES + MAX_MANIFEST_BYTES) { "备份包过大。" }
        return output.toByteArray()
    }

    fun write(state: JsonObject, output: OutputStream) {
        val backup = parseObject(LibraryDocument.backup(state))
        val libraryState = backup.objectAt("state")
        val exports = linkedMapOf<Pair<String, String>, ExportAsset>()
        val payloadPaths = mutableSetOf<String>()
        val descriptors = mutableListOf<JsonElement>()
        val transformedBoards = linkedMapOf<String, JsonElement>()
        val boards = libraryState.objectAt("boards")
        var totalBytes = 0L

        for ((boardId, boardElement) in boards) {
            val board = boardElement as? JsonObject ?: error("画板数据无效。")
            var assets = board.objectAt("assets")
            for ((assetId, assetElement) in assets) {
                val asset = assetElement as? JsonObject ?: error("附件记录无效。")
                if (asset["storage"].stringOrNull() == "sidecar") error("本机侧车原件不可用，请从完整备份恢复。")
                val dataUrl = asset["dataUrl"].stringOrNull() ?: continue
                val comma = dataUrl.indexOf(',')
                require(comma > 0 && dataUrl.substring(0, comma).endsWith(";base64")) { "附件编码无效。" }
                val mimeType = dataUrl.substring(5, dataUrl.indexOf(';')).lowercase()
                require(mimePattern.matches(mimeType)) { "附件 MIME 类型无效。" }
                val encoded = dataUrl.substring(comma + 1)
                require(encoded.length <= ((MediaAssetImport.MAX_BYTES + 2) / 3) * 4) { "单个附件不能超过 8 MiB。" }
                val bytes = runCatching { Base64.getDecoder().decode(encoded) }
                    .getOrElse { error("附件 Base64 数据无效。") }
                require(bytes.isNotEmpty() && bytes.size <= MediaAssetImport.MAX_BYTES) { "单个附件不能超过 8 MiB。" }
                val sha256 = sha256(bytes)
                val path = "assets/$sha256"
                if (payloadPaths.add(path)) {
                    totalBytes += bytes.size
                    require(totalBytes <= MAX_TOTAL_BYTES) { "Android 当前最多导出 32 MiB 附件。" }
                }
                val filename = asset["filename"].stringOrNull()?.takeIf(String::isNotBlank) ?: "attachment.bin"
                val mime = JsonPrimitive(mimeType)
                val sidecar = JsonObject(asset.filterKeys { it !in setOf("dataUrl", "blob", "localPath") } + mapOf(
                    "storage" to JsonPrimitive("sidecar"),
                    "filename" to JsonPrimitive(filename),
                    "mimeType" to mime,
                    "byteSize" to JsonPrimitive(bytes.size),
                    "sha256" to JsonPrimitive(sha256)
                ))
                assets = assets.with(assetId, sidecar)
                descriptors += jsonObject(
                    "boardId" to JsonPrimitive(boardId),
                    "assetId" to JsonPrimitive(assetId),
                    "sha256" to JsonPrimitive(sha256),
                    "byteSize" to JsonPrimitive(bytes.size),
                    "path" to JsonPrimitive(path)
                )
                exports[boardId to assetId] = ExportAsset(path, sha256, bytes.size.toLong())
            }
            transformedBoards[boardId] = board.with("assets", assets)
        }

        val bundleState = libraryState.with("boards", JsonObject(transformedBoards))
        val manifest = jsonObject(
            "format" to JsonPrimitive(FORMAT),
            "version" to JsonPrimitive(1),
            "library" to backup.with("state", bundleState),
            "assets" to JsonArray(descriptors)
        )
        val manifestBytes = codec.encodeToString(JsonObject.serializer(), manifest).toByteArray(Charsets.UTF_8)
        require(manifestBytes.size <= MAX_MANIFEST_BYTES) { "附件包清单超过 4 MiB。" }

        ZipOutputStream(output).use { zip ->
            zip.putNextEntry(ZipEntry("manifest.json"))
            zip.write(manifestBytes)
            zip.closeEntry()
            val written = mutableSetOf<String>()
            for ((boardId, boardElement) in boards) {
                val board = boardElement as JsonObject
                for ((assetId, assetElement) in board.objectAt("assets")) {
                    val export = exports[boardId to assetId] ?: continue
                    if (!written.add(export.path)) continue
                    val dataUrl = (assetElement as JsonObject)["dataUrl"].stringOrNull() ?: error("附件原件在导出期间发生变化。")
                    val encoded = dataUrl.substringAfter(',')
                    require(encoded.length <= ((MediaAssetImport.MAX_BYTES + 2) / 3) * 4) { "附件原件在导出期间超过 8 MiB。" }
                    val bytes = Base64.getDecoder().decode(encoded)
                    require(bytes.size.toLong() == export.byteSize) { "附件原件在导出期间发生变化。" }
                    require(sha256(bytes) == export.sha256) { "附件原件在导出期间发生变化。" }
                    zip.putNextEntry(ZipEntry(export.path))
                    zip.write(bytes)
                    zip.closeEntry()
                }
            }
        }
    }

    fun import(input: InputStream): String {
        val members = linkedMapOf<String, ByteArray>()
        var totalBytes = 0L
        ZipInputStream(input).use { zip ->
            while (true) {
                val entry = zip.nextEntry ?: break
                val name = entry.name
                require(!entry.isDirectory && (name == "manifest.json" || assetPathPattern.matches(name))) {
                    "备份包中包含不支持的文件路径。"
                }
                require(!name.contains("\\") && !name.split('/').any { it == ".." || it == "." || it.isEmpty() }) {
                    "备份包中包含不安全的文件路径。"
                }
                require(name !in members) { "备份包中有重复文件。" }
                val limit = if (name == "manifest.json") MAX_MANIFEST_BYTES else MediaAssetImport.MAX_BYTES
                val bytes = readLimited(zip, limit, if (name == "manifest.json") "清单" else "附件")
                totalBytes += bytes.size
                require(totalBytes <= MAX_TOTAL_BYTES + MAX_MANIFEST_BYTES) { "备份包附件总量超过 32 MiB。" }
                members[name] = bytes
                zip.closeEntry()
            }
        }

        val manifestBytes = members["manifest.json"] ?: error("备份包缺少 manifest.json。")
        val manifest = codec.parseToJsonElement(manifestBytes.toString(Charsets.UTF_8)) as? JsonObject
            ?: error("备份包清单格式无效。")
        require(manifest["format"].stringOrNull() == FORMAT && manifest["version"].intOrNull() == 1) {
            "不支持这个资料库附件包版本。"
        }
        val libraryEnvelope = manifest.objectAt("library")
        require(libraryEnvelope["format"].stringOrNull() == "sagernote.library" && libraryEnvelope["version"].intOrNull() == 1) {
            "附件包中的资料库格式无效。"
        }
        val state = LibraryDocument.parseBackup(codec.encodeToString(JsonObject.serializer(), libraryEnvelope), allowSidecarAssets = true)
        val boards = state.objectAt("boards")
        val expected = linkedMapOf<Pair<String, String>, JsonObject>()
        for ((boardId, boardElement) in boards) {
            val board = boardElement as JsonObject
            for ((assetId, assetElement) in board.objectAt("assets")) {
                val asset = assetElement as? JsonObject ?: error("附件记录无效。")
                if (asset["storage"].stringOrNull() == "sidecar") expected[boardId to assetId] = asset
            }
        }

        val descriptors = manifest["assets"] as? JsonArray ?: error("备份包缺少附件清单。")
        val described = mutableSetOf<Pair<String, String>>()
        val restoredBoards = boards.toMutableMap()
        val expectedMembers = mutableSetOf("manifest.json")
        for (rawDescriptor in descriptors) {
            val descriptor = rawDescriptor as? JsonObject ?: error("附件清单项目无效。")
            val boardId = descriptor["boardId"].stringOrNull() ?: error("附件清单缺少画板标识。")
            val assetId = descriptor["assetId"].stringOrNull() ?: error("附件清单缺少附件标识。")
            require(idPattern.matches(boardId) && idPattern.matches(assetId)) { "附件清单标识格式无效。" }
            val key = boardId to assetId
            require(described.add(key)) { "附件清单中有重复项目。" }
            val asset = expected[key] ?: error("附件清单指向不存在的侧车原件。")
            val sha256 = asset["sha256"].stringOrNull() ?: error("侧车原件缺少 SHA-256。")
            val byteSize = asset["byteSize"].longOrNull() ?: error("侧车原件缺少字节数。")
            val mimeType = asset["mimeType"].stringOrNull() ?: error("侧车原件缺少 MIME 类型。")
            val filename = asset["filename"].stringOrNull() ?: error("侧车原件缺少文件名。")
            require(sha256.matches(Regex("^[a-f0-9]{64}$")) && mimePattern.matches(mimeType) && filename.length in 1..255) {
                "侧车原件元数据无效。"
            }
            require(byteSize in 1..MediaAssetImport.MAX_BYTES.toLong()) { "Android 当前单附件上限为 8 MiB。" }
            require(asset["dataUrl"] == null) { "侧车原件不能同时包含内嵌数据。" }
            require(descriptor["sha256"].stringOrNull() == sha256 && descriptor["byteSize"].longOrNull() == byteSize) {
                "附件清单与画板数据不匹配。"
            }
            val path = descriptor["path"].stringOrNull() ?: error("附件清单缺少路径。")
            require(assetPathPattern.matches(path) && path == "assets/$sha256") { "附件路径必须由 SHA-256 生成。" }
            val bytes = members[path] ?: error("备份包缺少原件：$filename。")
            require(bytes.size.toLong() == byteSize && sha256(bytes) == sha256) { "附件校验失败：$filename。" }
            expectedMembers += path

            val inlineAsset = JsonObject(asset.filterKeys { it !in setOf("storage", "byteSize", "sha256", "localPath") } + (
                "dataUrl" to JsonPrimitive("data:$mimeType;base64,${Base64.getEncoder().encodeToString(bytes)}")
            ))
            val board = restoredBoards[boardId] as? JsonObject ?: error("附件所属画板不存在。")
            restoredBoards[boardId] = board.with("assets", board.objectAt("assets").with(assetId, inlineAsset))
        }
        require(described == expected.keys) { "备份包的附件清单不完整。" }
        require(members.keys == expectedMembers) { "备份包包含未声明的文件。" }
        val restored = state.with("boards", JsonObject(restoredBoards))
        return LibraryDocument.backup(restored)
    }

    internal fun readLimited(input: InputStream, limit: Int, label: String): ByteArray {
        val output = ByteArrayOutputStream(minOf(limit, 64 * 1024))
        val buffer = ByteArray(8 * 1024)
        while (true) {
            val count = input.read(buffer)
            if (count < 0) break
            if (count == 0) {
                val next = input.read()
                if (next < 0) break
                require(output.size() < limit) { "$label 超过大小限制，未恢复资料库。" }
                output.write(next)
                continue
            }
            require(output.size().toLong() + count <= limit) { "$label 超过大小限制，未恢复资料库。" }
            output.write(buffer, 0, count)
        }
        return output.toByteArray()
    }

    private fun sha256(bytes: ByteArray): String = MessageDigest.getInstance("SHA-256")
        .digest(bytes).joinToString("") { "%02x".format(it) }

    private fun parseObject(raw: String) = codec.parseToJsonElement(raw) as? JsonObject ?: error("资料库备份无效。")
    private fun jsonObject(vararg pairs: Pair<String, JsonElement>) = JsonObject(linkedMapOf(*pairs))
    private fun JsonObject.with(key: String, value: JsonElement) = JsonObject(this + (key to value))
    private fun JsonObject.objectAt(key: String) = this[key] as? JsonObject ?: error("缺少 $key 对象。")
    private fun JsonElement?.stringOrNull() = (this as? JsonPrimitive)?.takeIf { it.isString }?.content
    private fun JsonElement?.longOrNull() = (this as? JsonPrimitive)?.longOrNull
    private fun JsonElement?.intOrNull() = (this as? JsonPrimitive)?.intOrNull
}
