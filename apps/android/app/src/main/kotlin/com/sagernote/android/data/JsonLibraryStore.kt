package com.sagernote.android.data

import com.sagernote.android.domain.LibraryDocument
import java.io.File
import java.io.FileOutputStream
import java.nio.channels.FileChannel
import java.nio.file.Files
import java.nio.file.StandardCopyOption.ATOMIC_MOVE
import java.nio.file.StandardCopyOption.REPLACE_EXISTING
import kotlinx.serialization.json.JsonObject

data class LoadedLibrary(val state: JsonObject, val recoveredFrom: String? = null)

/** Small-file snapshot store. It keeps three known-good snapshots and never replaces a good file before encoding succeeds. */
class JsonLibraryStore(
    private val file: File,
    private val seedJson: () -> String
) {
    private val lock = Any()
    private val backupFiles get() = (1..3).map { File(file.parentFile, "${file.name}.bak$it") }

    fun load(): LoadedLibrary = synchronized(lock) {
        val primaryExists = file.exists()
        if (file.isFile) {
            runCatching { LibraryDocument.parse(file.readText(Charsets.UTF_8)) }
                .onSuccess { return@synchronized LoadedLibrary(it) }
        }
        for (candidate in backupFiles) {
            if (!candidate.isFile) continue
            val backup = runCatching { LibraryDocument.parse(candidate.readText(Charsets.UTF_8)) }.getOrNull() ?: continue
            return@synchronized LoadedLibrary(backup, candidate.name)
        }
        require(!primaryExists) { "本机资料库和恢复点都无法读取。原文件仍保留在应用私有目录，请先导出目录中的副本再处理。" }
        val seed = LibraryDocument.parse(seedJson())
        saveLocked(seed)
        LoadedLibrary(seed)
    }

    fun save(state: JsonObject) = synchronized(lock) {
        saveLocked(LibraryDocument.normalize(state))
    }

    fun export(state: JsonObject): String = LibraryDocument.backup(state)

    private fun saveLocked(state: JsonObject) {
        val encoded = LibraryDocument.backup(state)
        val parent = file.parentFile ?: error("资料库保存位置无效。")
        if (!parent.exists() && !parent.mkdirs()) error("无法创建资料库目录。")
        val temp = File(parent, "${file.name}.tmp")
        FileOutputStream(temp).use { output ->
            output.write(encoded.toByteArray(Charsets.UTF_8))
            output.fd.sync()
        }

        // Keep only parseable backups. A corrupt primary is deliberately not allowed to evict a good recovery point.
        val primaryIsGood = file.isFile && runCatching { LibraryDocument.parse(file.readText(Charsets.UTF_8)) }.isSuccess
        if (primaryIsGood) {
            val backups = backupFiles
            for (index in backups.lastIndex downTo 1) {
                val source = backups[index - 1]
                if (source.isFile && runCatching { LibraryDocument.parse(source.readText(Charsets.UTF_8)) }.isSuccess) {
                    Files.copy(source.toPath(), backups[index].toPath(), REPLACE_EXISTING)
                } else backups[index].delete()
            }
            Files.copy(file.toPath(), backups.first().toPath(), REPLACE_EXISTING)
        }

        try {
            Files.move(temp.toPath(), file.toPath(), ATOMIC_MOVE, REPLACE_EXISTING)
        } catch (_: Exception) {
            Files.move(temp.toPath(), file.toPath(), REPLACE_EXISTING)
        }
        // Best effort directory sync on platforms that allow opening a directory channel.
        runCatching { FileChannel.open(parent.toPath()).use { it.force(true) } }
    }
}
