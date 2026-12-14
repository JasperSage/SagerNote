package com.sagernote.android.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.sagernote.android.agent.OpenAiCompatibleAgentClient
import com.sagernote.android.data.AgentConnectionSettings
import com.sagernote.android.data.AgentConnectionStore
import com.sagernote.android.data.EditorDraft
import com.sagernote.android.data.EditorDraftStore
import com.sagernote.android.data.JsonLibraryStore
import com.sagernote.android.data.LibraryBundle
import com.sagernote.android.data.LocalMediaAssetFile
import com.sagernote.android.data.MediaPreviewCache
import com.sagernote.android.domain.LibraryDocument
import java.io.File
import java.io.InputStream
import java.io.OutputStream
import java.util.concurrent.atomic.AtomicLong
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonArray

data class SagerUiState(
    val library: JsonObject? = null,
    val boardId: String? = null,
    val loading: Boolean = true,
    val recoveredFrom: String? = null,
    val message: String? = null,
    val agentPreview: String? = null,
    val agentResponse: String? = null,
    val agentBusy: Boolean = false,
    val agentConnection: AgentConnectionSettings = AgentConnectionSettings(),
    val mediaAssetFile: LocalMediaAssetFile? = null,
    val mediaAssetError: String? = null
)

class SagerViewModel(application: Application) : AndroidViewModel(application) {
    private val store = JsonLibraryStore(File(application.filesDir, "library.sager.json")) {
        application.assets.open("sagernote-library.v1.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
    }
    private val agentConnectionStore = AgentConnectionStore(application)
    private val editorDraftStore = EditorDraftStore(application)
    private val mutex = Mutex()
    private var agentJob: Job? = null
    private val mediaRequestId = AtomicLong()
    private val mutableState = MutableStateFlow(SagerUiState(agentConnection = agentConnectionStore.settings()))
    val state: StateFlow<SagerUiState> = mutableState.asStateFlow()

    init {
        viewModelScope.launch(Dispatchers.IO) {
            runCatching { MediaPreviewCache.clearAfterProcessRestart(application.cacheDir) }
            runCatching { LibraryBundle.cleanupAbandonedStaging(File(application.cacheDir, LibraryBundle.STAGING_ROOT)) }
            runCatching { store.load() }
                .onSuccess { loaded ->
                    mutableState.value = SagerUiState(
                        library = loaded.state,
                        boardId = null,
                        loading = false,
                        recoveredFrom = loaded.recoveredFrom,
                        message = loaded.migrationWarning,
                        agentConnection = agentConnectionStore.settings()
                    )
                }
                .onFailure { error ->
                    mutableState.value = mutableState.value.copy(
                        loading = false,
                        message = error.message ?: "无法打开本地资料库。"
                    )
                }
        }
    }

    fun openBoard(id: String) {
        mutableState.value = mutableState.value.copy(boardId = id, message = null)
    }

    fun backToLibrary() {
        mutableState.value = mutableState.value.copy(boardId = null, agentPreview = null, message = null)
    }

    fun createBoard(name: String, parent: String? = null) = mutate { current ->
        val (next, id) = LibraryDocument.createBoard(current, name, parent)
        next to { updated -> mutableState.value = updated.copy(boardId = id, message = "画板已创建。") }
    }

    fun createFolder(name: String, parent: String? = null) = mutate { current ->
        LibraryDocument.createFolder(current, name, parent) to { updated -> mutableState.value = updated.copy(message = "文件夹已创建。") }
    }

    fun addCard(boardId: String, title: String, body: String) = mutate { current ->
        val (next, id) = LibraryDocument.addCard(current, boardId, title, body)
        next to { updated -> mutableState.value = updated.copy(boardId = boardId, message = "卡片已添加。") }
    }

    suspend fun importMedia(boardId: String, title: String, input: InputStream, displayName: String, contentType: String?) {
        mutex.withLock {
            val current = mutableState.value.library ?: error("资料库尚未加载。")
            val stored = store.importMedia(current, boardId, title, input, displayName, contentType)
            mutableState.value = mutableState.value.copy(
                library = stored,
                boardId = boardId,
                recoveredFrom = null,
                message = "附件已添加。"
            )
        }
    }

    fun editCard(boardId: String, cardId: String, rev: Long, title: String, body: String) = mutate { current ->
        LibraryDocument.editCard(current, boardId, cardId, rev, title, body) to { updated -> mutableState.value = updated.copy(message = "已保存。") }
    }

    fun editCustomCard(boardId: String, cardId: String, rev: Long, title: String, body: String, values: JsonObject) = mutate { current ->
        LibraryDocument.editCustomCard(current, boardId, cardId, rev, title, body, values) to { updated -> mutableState.value = updated.copy(message = "已保存。") }
    }

    suspend fun loadEditorDraft(draftId: String): EditorDraft? = withContext(Dispatchers.IO) {
        editorDraftStore.read(draftId)
    }

    suspend fun saveEditorDraft(draft: EditorDraft) = withContext(Dispatchers.IO) {
        editorDraftStore.write(draft)
    }

    /** Flushes a small editor draft before Android stops the activity, without waiting on a debounce. */
    fun saveEditorDraftImmediately(draft: EditorDraft) {
        editorDraftStore.write(draft)
    }

    suspend fun clearEditorDraft(draftId: String) = withContext(Dispatchers.IO) {
        editorDraftStore.remove(draftId)
    }

    suspend fun addCardAndWait(boardId: String, title: String, body: String): Boolean = mutateAndWait { current ->
        val (next, _) = LibraryDocument.addCard(current, boardId, title, body)
        next to { updated -> updated.copy(boardId = boardId, message = "卡片已添加。") }
    }

    suspend fun addCardFromDraftAndWait(
        boardId: String, kind: String, type: String?, title: String, body: String, fields: JsonObject, refs: JsonArray
    ): Boolean = mutateAndWait { current ->
        val (next, _) = LibraryDocument.addCardFromDraft(current, boardId, kind, type, title, body, fields, refs)
        next to { updated -> updated.copy(boardId = boardId, message = "旧草稿已恢复为新卡片。") }
    }

    suspend fun editCardAndWait(boardId: String, cardId: String, rev: Long, title: String, body: String): Boolean =
        mutateAndWait { current ->
            LibraryDocument.editCard(current, boardId, cardId, rev, title, body) to { updated -> updated.copy(message = "已保存。") }
        }

    suspend fun editCustomCardAndWait(
        boardId: String, cardId: String, rev: Long, title: String, body: String, values: JsonObject
    ): Boolean = mutateAndWait { current ->
        LibraryDocument.editCustomCard(current, boardId, cardId, rev, title, body, values) to { updated -> updated.copy(message = "已保存。") }
    }

    suspend fun moveCardAndWait(boardId: String, cardId: String, delta: Int): Boolean = viewModelScope.async {
        mutateAndWait { current ->
            LibraryDocument.moveCard(current, boardId, cardId, delta) to { updated -> updated.copy(message = "流程顺序已更新。") }
        }
    }.await()

    suspend fun linkCardsAndWait(boardId: String, sourceId: String, targetId: String): Boolean = mutateAndWait { current ->
        LibraryDocument.linkCards(current, boardId, sourceId, targetId) to { updated ->
            updated.copy(message = "卡片已连接。")
        }
    }

    fun buildAgentContext(boardId: String, selected: Set<String>, prompt: String): String? =
        buildAgentContext(boardId, selected, selected, prompt)

    fun buildAgentContext(boardId: String, references: Set<String>, targets: Set<String>, prompt: String): String? = runCatching {
        val current = mutableState.value.library ?: error("资料库尚未加载。")
        LibraryDocument.agentContext(current, boardId, references, targets, prompt)
    }.onFailure { showError(it) }.getOrNull()

    fun saveAgentConnection(endpoint: String, model: String, apiKey: String?): String? = runCatching {
        agentConnectionStore.save(endpoint, model, apiKey)
        mutableState.value = mutableState.value.copy(
            agentConnection = agentConnectionStore.settings(),
            message = null
        )
    }.exceptionOrNull()?.message

    fun clearAgentConnection() {
        agentJob?.cancel()
        agentJob = null
        val clearError = runCatching { agentConnectionStore.clear() }.exceptionOrNull()
        mutableState.value = mutableState.value.copy(
            agentConnection = agentConnectionStore.settings(),
            agentResponse = null,
            agentPreview = null,
            agentBusy = false,
            message = if (clearError == null) "已移除 API Key。" else "API 设置清理未完成，请重试。"
        )
    }

    fun requestAgentEdit(boardId: String, selected: Set<String>, prompt: String) =
        requestAgentEdit(boardId, selected, selected, prompt)

    fun requestAgentEdit(boardId: String, references: Set<String>, targets: Set<String>, prompt: String) {
        if (agentJob?.isActive == true) return
        val credentials = runCatching {
            agentConnectionStore.credentials() ?: error("先配置模型 API Key，再让 AI 处理选中的卡片。")
        }.onFailure(::showError).getOrNull() ?: return
        val context = runCatching {
            val current = mutableState.value.library ?: error("资料库尚未加载。")
            LibraryDocument.agentContext(current, boardId, references, targets, prompt)
        }.onFailure(::showError).getOrNull() ?: return

        mutableState.value = mutableState.value.copy(
            agentBusy = true,
            agentResponse = null,
            agentPreview = null,
            message = null
        )
        agentJob = viewModelScope.launch {
            try {
                val patch = OpenAiCompatibleAgentClient.request(credentials, context)
                val current = mutableState.value.library ?: error("资料库尚未加载。")
                val (_, summary) = LibraryDocument.previewAgentPatch(current, boardId, references, targets, patch)
                mutableState.value = mutableState.value.copy(
                    agentBusy = false,
                    agentResponse = patch,
                    agentPreview = summary,
                    message = null
                )
            } catch (cancelled: CancellationException) {
                mutableState.value = mutableState.value.copy(agentBusy = false)
                throw cancelled
            } catch (error: Exception) {
                mutableState.value = mutableState.value.copy(
                    agentBusy = false,
                    message = error.message ?: "无法连接模型服务，请检查网络和 API 设置后重试。"
                )
            }
        }
    }

    fun previewAgentPatch(boardId: String, selected: Set<String>, raw: String): String? =
        previewAgentPatch(boardId, selected, selected, raw)

    fun previewAgentPatch(boardId: String, references: Set<String>, targets: Set<String>, raw: String): String? = runCatching {
        val current = mutableState.value.library ?: error("资料库尚未加载。")
        val (next, summary) = LibraryDocument.previewAgentPatch(current, boardId, references, targets, raw)
        LibraryDocument.validate(next)
        mutableState.value = mutableState.value.copy(agentPreview = summary, message = null)
        summary
    }.onFailure { showError(it) }.getOrNull()

    fun applyAgentPatch(boardId: String, selected: Set<String>, raw: String) =
        applyAgentPatch(boardId, selected, selected, raw)

    fun applyAgentPatch(boardId: String, references: Set<String>, targets: Set<String>, raw: String) = mutate { current ->
        val (next, summary) = LibraryDocument.previewAgentPatch(current, boardId, references, targets, raw)
        next to { updated -> mutableState.value = updated.copy(message = summary, agentPreview = null) }
    }

    fun exportBackup(): String? = runCatching {
        store.export(mutableState.value.library ?: error("资料库尚未加载。"))
    }.onFailure { showError(it) }.getOrNull()

    fun exportBundle(output: OutputStream): Boolean = runCatching {
        store.writeBundle(mutableState.value.library ?: error("资料库尚未加载。"), output)
        true
    }.onFailure { showError(it) }.getOrDefault(false)

    fun openMediaPreview(boardId: String, assetId: String) {
        val requestId = mediaRequestId.incrementAndGet()
        val previous = mutableState.value.mediaAssetFile
        if (previous?.temporary == true) previous.file.delete()
        mutableState.value = mutableState.value.copy(mediaAssetFile = null, mediaAssetError = null)
        viewModelScope.launch(Dispatchers.IO) {
            val current = mutableState.value.library
            if (current == null) {
                if (requestId == mediaRequestId.get()) {
                    mutableState.value = mutableState.value.copy(mediaAssetError = "资料库尚未加载。")
                }
                return@launch
            }
            val result = runCatching { store.openMediaFile(current, boardId, assetId, getApplication<Application>().cacheDir) }
            val opened = result.getOrNull()
            if (requestId != mediaRequestId.get()) {
                if (opened?.temporary == true) opened.file.delete()
                return@launch
            }
            mutableState.value = mutableState.value.copy(
                mediaAssetFile = opened,
                mediaAssetError = if (result.isFailure) "附件无法读取，原件可能已损坏。可以从备份恢复。"
                    else if (opened == null) "找不到这个附件原件。" else null,
                message = if (result.isFailure) "附件无法读取，原件可能已损坏。可以从备份恢复。" else mutableState.value.message
            )
        }
    }

    fun clearMediaPreview() {
        mediaRequestId.incrementAndGet()
        val current = mutableState.value.mediaAssetFile
        if (current?.temporary == true) current.file.delete()
        mutableState.value = mutableState.value.copy(mediaAssetFile = null, mediaAssetError = null)
    }

    fun prepareBundleImport(input: InputStream): LibraryBundle.PreparedImport =
        LibraryBundle.prepareImport(input, File(getApplication<Application>().cacheDir, LibraryBundle.STAGING_ROOT))

    fun describePreparedImport(prepared: LibraryBundle.PreparedImport): String =
        "备份包含 ${prepared.boardCount} 张画板和 ${prepared.itemCount} 个目录项目。确认后会替换当前资料库，并在本机保留恢复点。"

    fun discardPreparedImport(prepared: LibraryBundle.PreparedImport) = LibraryBundle.discardPrepared(prepared)

    fun describeBackup(raw: String): String? = runCatching {
        val imported = LibraryDocument.parseBackup(raw)
        val boards = (imported["boards"] as JsonObject).size
        val items = ((imported["library"] as JsonObject)["entries"] as JsonObject).size
        "备份包含 $boards 张画板和 $items 个目录项目。确认后会替换当前资料库，并在本机保留恢复点。"
    }.onFailure { showError(it) }.getOrNull()

    fun restoreBackup(raw: String) {
        val imported = runCatching { LibraryDocument.parseBackup(raw) }
            .onFailure { showError(it) }
            .getOrNull() ?: return
        viewModelScope.launch(Dispatchers.IO) {
            mutex.withLock {
                runCatching { store.save(imported) }
                    .onSuccess { stored ->
                        clearMediaPreview()
                        val id = stored["current"]?.let { (it as? kotlinx.serialization.json.JsonPrimitive)?.content }
                        mutableState.value = mutableState.value.copy(
                            library = stored,
                            boardId = id,
                            loading = false,
                            recoveredFrom = null,
                            agentPreview = null,
                            agentResponse = null,
                            agentBusy = false,
                            message = "已恢复备份。"
                        )
                    }
                    .onFailure { showError(it) }
            }
        }
    }

    fun restoreBundle(prepared: LibraryBundle.PreparedImport) {
        viewModelScope.launch(Dispatchers.IO) {
            try {
                mutex.withLock {
                    val restored = store.restorePrepared(prepared.state, prepared.assetFiles)
                    clearMediaPreview()
                    val id = restored["current"]?.let { (it as? kotlinx.serialization.json.JsonPrimitive)?.content }
                    mutableState.value = mutableState.value.copy(
                        library = restored,
                        boardId = id,
                        loading = false,
                        recoveredFrom = null,
                        agentPreview = null,
                        agentResponse = null,
                        agentBusy = false,
                        message = "已恢复备份。",
                    )
                }
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (error: Exception) {
                showError(error)
            } finally {
                LibraryBundle.discardPrepared(prepared)
            }
        }
    }

    fun clearMessage() {
        mutableState.value = mutableState.value.copy(message = null)
    }

    fun reportError(error: Throwable) {
        showError(error)
    }

    private fun mutate(change: (JsonObject) -> Pair<JsonObject, (SagerUiState) -> Unit>) {
        viewModelScope.launch {
            mutex.withLock {
                val current = mutableState.value.library
                if (current == null) {
                    showError(IllegalStateException("资料库尚未加载。"))
                    return@withLock
                }
                try {
                    val (next, updateUi) = withContext(Dispatchers.Default) { change(current) }
                    withContext(Dispatchers.IO) { store.save(next) }
                    val before = mutableState.value
                    mutableState.value = before.copy(library = next, recoveredFrom = null)
                    updateUi(mutableState.value)
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (error: Exception) {
                    showError(error)
                }
            }
        }
    }

    private suspend fun mutateAndWait(change: (JsonObject) -> Pair<JsonObject, (SagerUiState) -> Unit>): Boolean =
        withContext(Dispatchers.Main.immediate) {
            try {
                mutex.withLock {
                    val current = mutableState.value.library ?: error("资料库尚未加载。")
                    val (next, updateUi) = withContext(Dispatchers.Default) { change(current) }
                    withContext(Dispatchers.IO) { store.save(next) }
                    val before = mutableState.value
                    mutableState.value = before.copy(library = next, recoveredFrom = null)
                    updateUi(mutableState.value)
                    true
                }
            } catch (cancelled: CancellationException) {
                throw cancelled
            } catch (error: Exception) {
                showError(error)
                false
            }
        }

    private fun showError(error: Throwable) {
        mutableState.value = mutableState.value.copy(message = error.message ?: "操作未完成，请重试。")
    }

    override fun onCleared() {
        clearMediaPreview()
        super.onCleared()
    }
}

