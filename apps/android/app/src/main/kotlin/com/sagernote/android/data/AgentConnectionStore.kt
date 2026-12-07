package com.sagernote.android.data

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

data class AgentConnectionSettings(
    val endpoint: String = "",
    val model: String = "",
    val hasApiKey: Boolean = false
)

data class AgentApiCredentials(
    val endpoint: String,
    val model: String,
    val apiKey: String
)

class AgentConnectionStore(context: Context) {
    private val preferences = context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)

    fun settings(): AgentConnectionSettings = AgentConnectionSettings(
        endpoint = preferences.getString(KEY_ENDPOINT, "").orEmpty(),
        model = preferences.getString(KEY_MODEL, "").orEmpty(),
        hasApiKey = !preferences.getString(KEY_SECRET, null).isNullOrBlank()
    )

    fun credentials(): AgentApiCredentials? {
        val endpoint = preferences.getString(KEY_ENDPOINT, "").orEmpty()
        val model = preferences.getString(KEY_MODEL, "").orEmpty()
        val encrypted = preferences.getString(KEY_SECRET, null) ?: return null
        return AgentApiCredentials(endpoint, model, decrypt(encrypted))
    }

    fun save(endpoint: String, model: String, newApiKey: String?) {
        val cleanEndpoint = endpoint.trim()
        val cleanModel = model.trim()
        AgentConnectionRules.validateEndpoint(cleanEndpoint)
        require(cleanModel.isNotEmpty()) { "请填写模型名称。" }

        val secret = newApiKey?.trim()?.takeIf(String::isNotEmpty)
        val canReuseKey = AgentConnectionRules.canReuseApiKey(
            preferences.getString(KEY_ENDPOINT, "").orEmpty(), cleanEndpoint
        )
        val existingSecret = preferences.getString(KEY_SECRET, null)
        val encrypted = secret?.let(::encrypt)
            ?: if (canReuseKey) existingSecret else null
        require(!encrypted.isNullOrBlank()) {
            if (!canReuseKey && !existingSecret.isNullOrBlank()) "API 地址已更改，请输入新服务的 API Key。"
            else "请填写 API Key。"
        }
        preferences.edit()
            .putString(KEY_ENDPOINT, cleanEndpoint)
            .putString(KEY_MODEL, cleanModel)
            .putString(KEY_SECRET, encrypted)
            .apply()
    }

    fun clear() {
        preferences.edit().clear().apply()
        runCatching {
            val keyStore = KeyStore.getInstance(KEYSTORE).apply { load(null) }
            if (keyStore.containsAlias(KEY_ALIAS)) keyStore.deleteEntry(KEY_ALIAS)
        }
    }

    private fun encrypt(value: String): String {
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, secretKey())
        val iv = cipher.iv
        val encrypted = cipher.doFinal(value.toByteArray(Charsets.UTF_8))
        val payload = byteArrayOf(iv.size.toByte()) + iv + encrypted
        return Base64.encodeToString(payload, Base64.NO_WRAP)
    }

    private fun decrypt(value: String): String {
        val payload = Base64.decode(value, Base64.NO_WRAP)
        require(payload.isNotEmpty()) { "本机 API Key 数据无效，请重新配置。" }
        val ivSize = payload[0].toInt() and 0xff
        require(ivSize > 0 && payload.size > ivSize + 1) { "本机 API Key 数据无效，请重新配置。" }
        val iv = payload.copyOfRange(1, ivSize + 1)
        val encrypted = payload.copyOfRange(ivSize + 1, payload.size)
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.DECRYPT_MODE, secretKey(), GCMParameterSpec(128, iv))
        return cipher.doFinal(encrypted).toString(Charsets.UTF_8)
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
        private const val PREFERENCES = "sagernote-agent-connection"
        private const val KEY_ENDPOINT = "endpoint"
        private const val KEY_MODEL = "model"
        private const val KEY_SECRET = "encrypted-api-key"
        private const val KEY_ALIAS = "sagernote.agent.api-key.v1"
        private const val KEYSTORE = "AndroidKeyStore"
        private const val TRANSFORMATION = "AES/GCM/NoPadding"
    }
}
