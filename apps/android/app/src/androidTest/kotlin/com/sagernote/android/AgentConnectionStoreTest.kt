package com.sagernote.android

import android.content.Context
import android.content.pm.ApplicationInfo
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import com.sagernote.android.data.AgentConnectionStore
import com.sagernote.android.data.JsonLibraryStore
import com.sagernote.android.domain.LibraryDocument
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.security.KeyStore
import java.util.zip.ZipInputStream
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class AgentConnectionStoreTest {
    private val context: Context
        get() = InstrumentationRegistry.getInstrumentation().targetContext
    private val store: AgentConnectionStore
        get() = AgentConnectionStore(context)

    @Before
    fun clearPreviousCredentials() {
        store.clear()
    }

    @After
    fun removeCredentials() {
        store.clear()
    }

    @Test
    fun apiKeyIsEncryptedAndExcludedFromPortableBackups() {
        store.save(ENDPOINT, MODEL, API_KEY)

        val preferences = context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
        val savedValues = preferences.all.values.joinToString(" ")
        val encryptedValue = preferences.getString(ENCRYPTED_KEY, null)
        assertTrue("密钥应保存在本机偏好中", !encryptedValue.isNullOrBlank())
        assertFalse("本机偏好不应包含明文 API Key", savedValues.contains(API_KEY))
        assertEquals(API_KEY, store.credentials()?.apiKey)

        val sample = context.assets.open("sagernote-library.v1.json").bufferedReader().use { it.readText() }
        val state = LibraryDocument.parse(sample)
        val portableBackup = LibraryDocument.backup(state)
        assertFalse("JSON 资料库备份不应包含独立的 Agent 凭证", portableBackup.contains(API_KEY))

        val bundle = ByteArrayOutputStream()
        JsonLibraryStore(File(context.cacheDir, "agent-security-test.sager.json")) { sample }
            .writeBundle(state, bundle)
        val bundleText = buildString {
            ZipInputStream(ByteArrayInputStream(bundle.toByteArray())).use { archive ->
                while (true) {
                    val entry = archive.nextEntry ?: break
                    append(entry.name)
                    append(archive.readBytes().decodeToString())
                }
            }
        }
        assertFalse(".sager.bundle 不应包含独立的 Agent 凭证", bundleText.contains(API_KEY))
        assertEquals(
            "Android 自动备份应关闭，避免只恢复密文而丢失 Keystore 密钥",
            0,
            context.applicationInfo.flags and ApplicationInfo.FLAG_ALLOW_BACKUP
        )
    }

    @Test
    fun keyCanBeReusedForSameEndpointButNotSentToAnotherEndpoint() {
        store.save(ENDPOINT, MODEL, API_KEY)
        val preferences = context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE)
        val encryptedBefore = preferences.getString(ENCRYPTED_KEY, null)

        store.save(ENDPOINT, "another-model", null)
        assertEquals(API_KEY, store.credentials()?.apiKey)
        assertEquals(encryptedBefore, preferences.getString(ENCRYPTED_KEY, null))

        val failure = runCatching { store.save(OTHER_ENDPOINT, MODEL, null) }.exceptionOrNull()
        assertNotNull("不同地址必须要求新的 API Key", failure)
        assertTrue(failure?.message.orEmpty().contains("新服务"))
        val anotherPort = runCatching { store.save(OTHER_PORT_ENDPOINT, MODEL, null) }.exceptionOrNull()
        assertNotNull("同主机的不同端口也必须要求新 API Key", anotherPort)
        assertEquals(ENDPOINT, store.settings().endpoint)
        assertEquals(API_KEY, store.credentials()?.apiKey)

        store.save(OTHER_ENDPOINT, MODEL, OTHER_API_KEY)
        assertEquals(OTHER_ENDPOINT, store.credentials()?.endpoint)
        assertEquals(OTHER_API_KEY, store.credentials()?.apiKey)
    }

    @Test
    fun clearRemovesConnectionSettingsEncryptedKeyAndKeystoreAccess() {
        store.save(ENDPOINT, MODEL, API_KEY)
        store.clear()

        assertFalse(store.settings().hasApiKey)
        assertEquals("", store.settings().endpoint)
        assertEquals("", store.settings().model)
        assertNull(store.credentials())
        assertTrue(context.getSharedPreferences(PREFERENCES, Context.MODE_PRIVATE).all.isEmpty())
        val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        assertFalse(keyStore.containsAlias(KEY_ALIAS))
    }

    private companion object {
        const val PREFERENCES = "sagernote-agent-connection"
        const val ENCRYPTED_KEY = "encrypted-api-key"
        const val KEY_ALIAS = "sagernote.agent.api-key.v1"
        const val ENDPOINT = "https://api.example.com/v1/chat/completions"
        const val OTHER_ENDPOINT = "https://other.example.com/v1/chat/completions"
        const val OTHER_PORT_ENDPOINT = "https://api.example.com:8443/v1/chat/completions"
        const val MODEL = "test-model"
        const val API_KEY = "test-key-not-a-real-secret"
        const val OTHER_API_KEY = "test-key-for-other-provider"
    }
}

