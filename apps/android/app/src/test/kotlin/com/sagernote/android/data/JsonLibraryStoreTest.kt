package com.sagernote.android.data

import com.sagernote.android.domain.LibraryDocument
import java.io.File
import java.nio.file.Files
import kotlinx.serialization.json.JsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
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
        assertEquals(state.objectAt("library").objectAt("entries"), LibraryDocument.parse(file.readText()).objectAt("library").objectAt("entries"))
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
        assertNotNull(LibraryDocument.parse(file.readText()))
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

    private fun JsonObject.objectAt(key: String) = this[key] as JsonObject
}
