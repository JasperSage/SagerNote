package com.sagernote.android.data

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.AtomicFile
import java.io.File
import java.io.FileOutputStream
import java.security.KeyStore
import java.security.MessageDigest
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.decodeFromString
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject

@Serializable
data class EditorDraft(
    val format: String = "sagernote.editor-draft",
    val version: Int = 1,
    @SerialName("library_id") val libraryId: String,
    @SerialName("board_id") val boardId: String,
    @SerialName("card_id") val cardId: String?,
    @SerialName("draft_id") val draftId: String,
    @SerialName("base_rev") val baseRev: Long,
    @SerialName("saved_at") val savedAt: Long,
    val content: EditorDraftContent
)

@Serializable
data class EditorDraftContent(
    val kind: String,
    val type: String? = null,
    val title: String,
    val body: String,
    val fields: JsonObject = JsonObject(emptyMap()),
    val refs: JsonArray = JsonArray(emptyList()),
    val pending: JsonArray = JsonArray(emptyList())
)

/** Device-only AES-GCM drafts. The draft ID is stable before a new card has a card ID. */
class EditorDraftStore(
    context: Context,
    private val writePayload: (FileOutputStream, ByteArray) -> Unit = { output, bytes -> output.write(bytes) }
) {
    private val directory = File(context.noBackupFilesDir, "sagernote/editor-drafts")
    private val codec = Json { encodeDefaults = true; explicitNulls = true; ignoreUnknownKeys = true }

    @Synchronized
    fun read(draftId: String): EditorDraft? {
        val target = AtomicFile(fileFor(draftId))
        if (!target.baseFile.exists()) return null
        val bytes = target.openRead().use { it.readBytes() }
        val draft = codec.decodeFromString<EditorDraft>(decrypt(bytes).decodeToString())
        require(draft.format == "sagernote.editor-draft" && draft.version == 1 && draft.draftId == draftId &&
            draft.libraryId.isNotBlank() && draft.boardId.isNotBlank() && draft.baseRev >= 0 && draft.savedAt >= 0) {
            "本机草稿格式无效。"
        }
        return draft
    }

    @Synchronized
    fun write(draft: EditorDraft) {
        require(draft.format == "sagernote.editor-draft" && draft.version == 1)
        require(draft.libraryId.isNotBlank() && draft.boardId.isNotBlank() && draft.draftId.isNotBlank())
        require(draft.baseRev >= 0 && draft.savedAt >= 0)
        check(directory.isDirectory || directory.mkdirs()) { "无法创建本机草稿目录。" }
        val target = AtomicFile(fileFor(draft.draftId))
        var output: java.io.FileOutputStream? = null
        try {
            output = target.startWrite()
            writePayload(output, encrypt(codec.encodeToString(draft).encodeToByteArray()))
            target.finishWrite(output)
        } catch (error: Exception) {
            if (output != null) target.failWrite(output)
            throw error
        }
    }

    @Synchronized
    fun remove(draftId: String) {
        AtomicFile(fileFor(draftId)).delete()
    }

    private fun fileFor(draftId: String): File {
        require(draftId.isNotBlank())
        val digest = MessageDigest.getInstance("SHA-256").digest(draftId.encodeToByteArray())
            .joinToString("") { "%02x".format(it.toInt() and 0xff) }
        return File(directory, "$digest.draft")
    }

    private fun encrypt(plain: ByteArray): ByteArray {
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, secretKey())
        val iv = cipher.iv
        return MAGIC + byteArrayOf(iv.size.toByte()) + iv + cipher.doFinal(plain)
    }

    private fun decrypt(stored: ByteArray): ByteArray {
        require(stored.size > MAGIC.size + 1 && stored.copyOfRange(0, MAGIC.size).contentEquals(MAGIC)) {
            "本机草稿格式无效。"
        }
        val ivSize = stored[MAGIC.size].toInt() and 0xff
        val ivStart = MAGIC.size + 1
        val payloadStart = ivStart + ivSize
        require(ivSize > 0 && stored.size > payloadStart) { "本机草稿数据不完整。" }
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.DECRYPT_MODE, secretKey(), GCMParameterSpec(128, stored.copyOfRange(ivStart, payloadStart)))
        return cipher.doFinal(stored.copyOfRange(payloadStart, stored.size))
    }

    private fun secretKey(): SecretKey {
        val keyStore = KeyStore.getInstance(KEYSTORE).apply { load(null) }
        (keyStore.getKey(KEY_ALIAS, null) as? SecretKey)?.let { return it }
        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE)
        generator.init(
            KeyGenParameterSpec.Builder(
                KEY_ALIAS,
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setRandomizedEncryptionRequired(true)
                .build()
        )
        return generator.generateKey()
    }

    companion object {
        private val MAGIC = byteArrayOf(0x53, 0x4e, 0x44, 0x31) // SND1
        private const val KEY_ALIAS = "sagernote.editor.drafts.v1"
        private const val KEYSTORE = "AndroidKeyStore"
        private const val TRANSFORMATION = "AES/GCM/NoPadding"

        fun stableId(libraryId: String, boardId: String, cardId: String?, type: String): String {
            val identity = listOf(libraryId, boardId, cardId ?: "new:$type").joinToString("\u0000")
            val digest = MessageDigest.getInstance("SHA-256").digest(identity.encodeToByteArray())
                .take(16).joinToString("") { "%02x".format(it.toInt() and 0xff) }
            return "draft_$digest"
        }
    }
}
