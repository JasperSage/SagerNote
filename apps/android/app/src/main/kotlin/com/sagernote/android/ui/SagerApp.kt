package com.sagernote.android.ui

import android.content.Context
import android.content.ContextWrapper
import android.content.Intent
import android.net.Uri
import android.provider.OpenableColumns
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.BackHandler
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.snapshotFlow
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.SnapshotStateSet
import androidx.compose.runtime.mutableStateSetOf
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.platform.LocalViewConfiguration
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.LifecycleOwner
import com.sagernote.android.data.LibraryBundle
import com.sagernote.android.data.EditorDraft
import com.sagernote.android.data.EditorDraftContent
import com.sagernote.android.data.EditorDraftStore
import java.io.BufferedInputStream
import java.io.ByteArrayOutputStream
import java.io.InputStream
import java.util.UUID
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import com.sagernote.android.domain.CustomCardPresentation
import com.sagernote.android.domain.OutlineHeading
import com.sagernote.android.domain.LibraryDocument
import com.sagernote.android.domain.OutlineProjection
import com.sagernote.android.domain.OutlineSourceCard
import com.sagernote.android.domain.CanvasLassoGeometry
import com.sagernote.android.domain.CustomCardView
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.longOrNull

private sealed class PendingLibraryRestore {
    data class JsonBackup(val raw: String) : PendingLibraryRestore()
    data class BundleBackup(val prepared: LibraryBundle.PreparedImport) : PendingLibraryRestore()
}

@Composable
private fun SaveDraftOnBackground(onBackground: () -> String?, onResume: (String) -> Unit) {
    val context = LocalContext.current
    val lifecycleOwner = remember(context) { context.findLifecycleOwner() }
    val currentBackgroundCallback by rememberUpdatedState(onBackground)
    val currentResumeCallback by rememberUpdatedState(onResume)

    DisposableEffect(lifecycleOwner) {
        val owner = lifecycleOwner
        if (owner == null) {
            onDispose {}
        } else {
            var pendingFailure: String? = null
            val observer = LifecycleEventObserver { _, event ->
                when (event) {
                    Lifecycle.Event.ON_STOP -> pendingFailure = currentBackgroundCallback()
                    Lifecycle.Event.ON_START -> {
                        pendingFailure?.let(currentResumeCallback)
                        pendingFailure = null
                    }
                    else -> Unit
                }
            }
            owner.lifecycle.addObserver(observer)
            onDispose { owner.lifecycle.removeObserver(observer) }
        }
    }
}

private fun Context.findLifecycleOwner(): LifecycleOwner? {
    var current = this
    while (true) {
        when (current) {
            is LifecycleOwner -> return current
            is ContextWrapper -> current = current.baseContext
            else -> return null
        }
    }
}

private val SageLight = lightColorScheme(
    primary = androidx.compose.ui.graphics.Color(0xFF335C58),
    onPrimary = androidx.compose.ui.graphics.Color(0xFFFFFFFF),
    secondary = androidx.compose.ui.graphics.Color(0xFF686B8A),
    background = androidx.compose.ui.graphics.Color(0xFFF4F5F1),
    surface = androidx.compose.ui.graphics.Color(0xFFFFFEFA),
    surfaceVariant = androidx.compose.ui.graphics.Color(0xFFE6EAE5),
    onSurface = androidx.compose.ui.graphics.Color(0xFF202623),
    onSurfaceVariant = androidx.compose.ui.graphics.Color(0xFF555F5B),
    outline = androidx.compose.ui.graphics.Color(0xFFCDD4CE)
)

private val FolderScrollPositionsSaver = listSaver<Map<String, Pair<Int, Int>>, String>(
    save = { positions -> positions.flatMap { (key, value) -> listOf(key, value.first.toString(), value.second.toString()) } },
    restore = { saved -> saved.chunked(3).associate { it[0] to (it[1].toInt() to it[2].toInt()) } }
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SagerApp(model: SagerViewModel) {
    val state by model.state.collectAsState()
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var folderPath by rememberSaveable(
        stateSaver = listSaver<List<String>, String>(save = { it }, restore = { it.toList() })
    ) { mutableStateOf(emptyList<String>()) }
    val folderId = folderPath.lastOrNull()
    var folderScrollPositions by rememberSaveable(stateSaver = FolderScrollPositionsSaver) {
        mutableStateOf(emptyMap<String, Pair<Int, Int>>())
    }
    val libraryListStates = remember { mutableMapOf<String, LazyListState>() }
    var librarySearchOpen by rememberSaveable { mutableStateOf(false) }
    var librarySearchQuery by rememberSaveable { mutableStateOf("") }
    val librarySearchListState = rememberLazyListState()
    val folderKey = folderId ?: "root"
    fun saveFolderScroll(key: String) {
        libraryListStates.remove(key)?.let { listState ->
            folderScrollPositions = folderScrollPositions + (key to (listState.firstVisibleItemIndex to listState.firstVisibleItemScrollOffset))
        }
    }
    var createKind by rememberSaveable { mutableStateOf<String?>(null) }
    var createDialogSession by rememberSaveable { mutableStateOf(UUID.randomUUID().toString()) }
    var showAgent by rememberSaveable { mutableStateOf(false) }
    var openedCard by remember { mutableStateOf<JsonObject?>(null) }
    var pendingRestore by remember { mutableStateOf<PendingLibraryRestore?>(null) }
    var backupDescription by remember { mutableStateOf<String?>(null) }
    val selectedIds = remember(state.boardId) { mutableStateSetOf<String>() }

    fun openCreateDialog(kind: String) {
        createDialogSession = UUID.randomUUID().toString()
        createKind = kind
    }

    fun discardPendingRestore() {
        (pendingRestore as? PendingLibraryRestore.BundleBackup)?.let { model.discardPreparedImport(it.prepared) }
        pendingRestore = null
        backupDescription = null
    }

    LaunchedEffect(state.boardId, openedCard?.stringOrNull("id")) {
        val card = openedCard
        val assetId = card?.stringOrNull("assetId")
        if (card != null && assetId != null && state.boardId != null) {
            model.openMediaPreview(state.boardId!!, assetId)
        } else {
            model.clearMediaPreview()
        }
    }

    BackHandler(
        enabled = showAgent ||
            (createKind == null && pendingRestore == null && openedCard == null &&
                (state.boardId != null || librarySearchOpen || folderPath.isNotEmpty()))
    ) {
        when {
            showAgent -> showAgent = false
            state.boardId != null -> { selectedIds.clear(); model.backToLibrary() }
            librarySearchOpen -> librarySearchOpen = false
            folderPath.isNotEmpty() -> {
                saveFolderScroll(folderKey)
                folderPath = folderPath.dropLast(1)
            }
        }
    }

    val exportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri: Uri? ->
        val backup = model.exportBackup()
        if (uri != null && backup != null) runCatching {
            context.contentResolver.openOutputStream(uri)?.bufferedWriter(Charsets.UTF_8)?.use { it.write(backup) }
                ?: error("无法写入备份文件。")
        }.onFailure(model::reportError)
    }
    val bundleExportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/zip")) { uri: Uri? ->
        if (uri != null) scope.launch {
            val exported = runCatching {
                withContext(Dispatchers.IO) {
                    val output = context.contentResolver.openOutputStream(uri) ?: error("无法写入备份文件。")
                    val success = output.use { model.exportBundle(it) }
                    if (!success) context.contentResolver.delete(uri, null, null)
                    success
                }
            }.onFailure(model::reportError).getOrDefault(false)
            if (exported) withContext(Dispatchers.Main) {
                Toast.makeText(context, "附件包已导出", Toast.LENGTH_SHORT).show()
            }
        }
    }
    val importLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) scope.launch {
            val imported = runCatching {
                withContext(Dispatchers.IO) {
                    val source = context.contentResolver.openInputStream(uri) ?: error("无法读取这个文件。")
                    BufferedInputStream(source).use { input ->
                        input.mark(4)
                        val signature = ByteArray(4)
                        val count = input.read(signature)
                        input.reset()
                        if (count >= 4 && signature[0] == 0x50.toByte() && signature[1] == 0x4b.toByte()) {
                            PendingLibraryRestore.BundleBackup(model.prepareBundleImport(input))
                        } else {
                            PendingLibraryRestore.JsonBackup(readBackupText(input))
                        }
                    }
                }
            }.onFailure(model::reportError).getOrNull() ?: return@launch
            val description = withContext(Dispatchers.IO) {
                when (imported) {
                    is PendingLibraryRestore.JsonBackup -> model.describeBackup(imported.raw)
                    is PendingLibraryRestore.BundleBackup -> model.describePreparedImport(imported.prepared)
                }
            }
            if (description == null) {
                if (imported is PendingLibraryRestore.BundleBackup) model.discardPreparedImport(imported.prepared)
                return@launch
            }
            withContext(Dispatchers.Main.immediate) {
                pendingRestore = imported
                backupDescription = description
            }
        }
    }
    val mediaImportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        val boardId = state.boardId
        if (uri != null && boardId != null) scope.launch {
            runCatching {
                withContext(Dispatchers.IO) {
                    val filename = contentDisplayName(context, uri)
                    val mimeType = context.contentResolver.getType(uri)
                    val title = filename.substringBeforeLast('.', filename).ifBlank { filename }
                    val input = context.contentResolver.openInputStream(uri) ?: error("无法读取这个附件。")
                    input.use { model.importMedia(boardId, title, it, filename, mimeType) }
                }
            }.onFailure(model::reportError)
        }
    }

    MaterialTheme(colorScheme = SageLight) {
        when {
            state.loading -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Text("正在打开本地资料库…") }
            state.library == null -> ErrorScreen(state.message ?: "资料库暂时无法打开。")
            state.boardId == null -> key("library:$folderKey") {
                val savedPosition = folderScrollPositions[folderKey] ?: (0 to 0)
                val libraryListState = rememberLazyListState(savedPosition.first, savedPosition.second)
                libraryListStates[folderKey] = libraryListState
                LibraryHome(
                    state = state,
                    folderId = folderId,
                    listState = libraryListState,
                    searchOpen = librarySearchOpen,
                    searchQuery = librarySearchQuery,
                    searchListState = librarySearchListState,
                    onOpenFolder = { id ->
                        saveFolderScroll(folderKey)
                        folderPath = if (id == null) emptyList() else folderPath + id
                    },
                    onOpenCanvas = { id -> saveFolderScroll(folderKey); model.openBoard(id) },
                    onOpenSearch = { librarySearchOpen = true },
                    onSearchQueryChange = { librarySearchQuery = it },
                    onCloseSearch = { librarySearchOpen = false },
                    onCreate = ::openCreateDialog,
                    onAgent = { showAgent = true },
                    onExport = { exportLauncher.launch("SagerNote-backup.sager.json") },
                    onExportBundle = { bundleExportLauncher.launch("SagerNote-backup.sager.bundle") },
                    onImport = { importLauncher.launch(arrayOf("application/json", "application/zip", "application/x-zip-compressed", "application/octet-stream")) },
                    onDismissMessage = model::clearMessage
                )
            }
            else -> BoardScreen(
                state = state,
                selected = selectedIds,
                onBack = { selectedIds.clear(); model.backToLibrary() },
                onAgent = { showAgent = true },
                onAddCard = { openCreateDialog("card") },
                onImportMedia = { mediaImportLauncher.launch(arrayOf("*/*")) },
                onOpenCard = { card -> openedCard = card },
                onToggleSelection = { id -> if (!selectedIds.add(id)) selectedIds.remove(id) },
                onClearSelection = { selectedIds.clear() },
                onMove = { id, delta -> model.moveCardAndWait(state.boardId!!, id, delta) },
                onLink = { from, to -> model.linkCardsAndWait(state.boardId!!, from, to) },
                onDismissMessage = model::clearMessage
            )
        }

        if (createKind != null) {
            key(createDialogSession) {
                CreateDialog(
                    kind = createKind!!,
                    libraryId = state.library?.objectAtPath("library")?.string("id").orEmpty(),
                    boardId = state.boardId,
                    model = model,
                    onDismiss = { createKind = null },
                    onCreate = { title, body ->
                        when (createKind) {
                            "folder" -> { model.createFolder(title, folderId); true }
                            "canvas" -> { model.createBoard(title, folderId); true }
                            "card" -> state.boardId?.let { model.addCardAndWait(it, title, body) } ?: false
                            else -> false
                        }
                    }
                )
            }
        }
        if (showAgent) {
            AgentDialog(
                boardId = state.boardId,
                selectedIds = selectedIds,
                state = state,
                model = model,
                onDismiss = { showAgent = false },
                onShare = { text ->
                    val send = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_SUBJECT, "SagerNote Agent 请求")
                        putExtra(Intent.EXTRA_TEXT, text)
                    }
                    context.startActivity(Intent.createChooser(send, "发送给 Agent"))
                }
            )
        }
        if (pendingRestore != null) {
            AlertDialog(
                onDismissRequest = ::discardPendingRestore,
                title = { Text("恢复资料库备份？") },
                text = { Text(backupDescription.orEmpty()) },
                confirmButton = {
                    TextButton(onClick = {
                        when (val restore = pendingRestore) {
                            is PendingLibraryRestore.JsonBackup -> model.restoreBackup(restore.raw)
                            is PendingLibraryRestore.BundleBackup -> model.restoreBundle(restore.prepared)
                            null -> Unit
                        }
                        pendingRestore = null
                        backupDescription = null
                        saveFolderScroll(folderKey)
                        folderPath = emptyList()
                    }) { Text("恢复") }
                },
                dismissButton = { TextButton(onClick = ::discardPendingRestore) { Text("取消") } }
            )
        }
        openedCard?.let { card ->
            val boardId = state.boardId
            CardDialog(
                card = card,
                board = boardId?.let { state.library?.objectAtPath("boards", it) } ?: JsonObject(emptyMap()),
                libraryId = state.library?.objectAtPath("library")?.string("id").orEmpty(),
                boardId = boardId.orEmpty(),
                model = model,
                mediaAsset = state.mediaAssetFile?.takeIf { it.boardId == boardId && it.assetId == card.stringOrNull("assetId") },
                mediaAssetError = state.mediaAssetError,
                onClose = { openedCard = null },
                onSave = { title, body, customValues, copyKind, copyType, copyRefs ->
                    boardId?.let { id ->
                        if (copyKind != null) model.addCardFromDraftAndWait(
                            id, copyKind, copyType, title, body, customValues ?: JsonObject(emptyMap()), copyRefs ?: JsonArray(emptyList())
                        )
                        else if (customValues != null) model.editCustomCardAndWait(id, card.string("id"), card.number("rev"), title, body, customValues)
                        else model.editCardAndWait(id, card.string("id"), card.number("rev"), title, body)
                    } ?: false
                }
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun LibraryHome(
    state: SagerUiState,
    folderId: String?,
    listState: LazyListState,
    searchOpen: Boolean,
    searchQuery: String,
    searchListState: LazyListState,
    onOpenFolder: (String?) -> Unit,
    onOpenCanvas: (String) -> Unit,
    onOpenSearch: () -> Unit,
    onSearchQueryChange: (String) -> Unit,
    onCloseSearch: () -> Unit,
    onCreate: (String) -> Unit,
    onAgent: () -> Unit,
    onExport: () -> Unit,
    onExportBundle: () -> Unit,
    onImport: () -> Unit,
    onDismissMessage: () -> Unit
) {
    val library = state.library ?: return
    val entries = library.objectAtPath("library", "entries")
    val currentFolder = folderId?.let { entries[it] as? JsonObject }
    var menu by remember { mutableStateOf(false) }
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(if (searchOpen) "搜索" else currentFolder?.string("name") ?: "SagerNote", fontWeight = FontWeight.SemiBold)
                        Text(if (searchOpen) "资料库" else if (folderId == null) "你的画板与资料" else "文件夹", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                },
                navigationIcon = {
                    if (searchOpen) TextButton(onClick = onCloseSearch) { Text("‹ 返回") }
                    else if (folderId != null) TextButton(onClick = { onOpenFolder(null) }) { Text("‹ 资料库") }
                },
                actions = {
                    FilledTonalButton(onClick = onAgent, modifier = Modifier.padding(end = 4.dp)) { Text("Agent") }
                    if (!searchOpen) {
                        TextButton(onClick = onOpenSearch, modifier = Modifier.semantics { contentDescription = "搜索资料库" }) {
                            Text("搜索")
                        }
                    }
                    Box {
                        TextButton(
                            onClick = { menu = true },
                            modifier = Modifier.semantics { contentDescription = "资料库操作菜单" }
                        ) { Text("•••") }
                        DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                            DropdownMenuItem(text = { Text("导出 JSON 备份") }, onClick = { menu = false; onExport() })
                            DropdownMenuItem(text = { Text("导出附件包") }, onClick = { menu = false; onExportBundle() })
                            DropdownMenuItem(text = { Text("从备份恢复") }, onClick = { menu = false; onImport() })
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background)
            )
        },
        floatingActionButton = {
            if (!searchOpen) {
                Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    TextButton(onClick = { onCreate("folder") }) { Text("新建文件夹") }
                    Button(onClick = { onCreate("canvas") }) { Text("＋ 新建画板") }
                }
            }
        },
        containerColor = MaterialTheme.colorScheme.background
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            if (state.recoveredFrom != null) {
                NoticeBanner("主资料库不可读取，已从 ${state.recoveredFrom} 打开恢复副本。下次保存会保留有效恢复点。")
            }
            state.message?.let { NoticeBanner(it, onDismissMessage) }
            if (searchOpen) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = onSearchQueryChange,
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp).testTag("library-search-input"),
                    placeholder = { Text("搜索画板和资料") },
                    singleLine = true
                )
                val matches = entries.values.mapNotNull { it as? JsonObject }
                    .filter { it.string("kind") != "folder" }
                    .filter { searchQuery.isBlank() || it.string("name").contains(searchQuery.trim(), ignoreCase = true) }
                    .sortedBy { it.string("name").lowercase() }
                if (matches.isEmpty()) {
                    EmptyState(
                        title = if (searchQuery.isBlank()) "搜索资料库" else "没有找到匹配项",
                        detail = if (searchQuery.isBlank()) "输入名称，快速回到需要的画板或资料。" else "试试更短的名称或关键词。"
                    )
                } else {
                    LazyColumn(
                        modifier = Modifier.fillMaxSize().testTag("library-search-results"),
                        state = searchListState,
                        contentPadding = androidx.compose.foundation.layout.PaddingValues(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 24.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        items(matches, key = { it.string("id") }) { entry ->
                            LibraryRow(entry, testTag = "library-search-result-${entry.string("id")}") {
                                onOpenCanvas(entry.string("id"))
                            }
                        }
                    }
                }
                return@Column
            }
            if (folderId != null) {
                TextButton(onClick = { onOpenFolder(null) }, modifier = Modifier.padding(start = 16.dp)) { Text("‹ 返回资料库") }
            }
            val children = entries.values.mapNotNull { it as? JsonObject }
                .filter { it["parent"].asTextOrNull() == folderId }
                .sortedWith(compareBy<JsonObject> { if (it.string("kind") == "folder") 0 else 1 }.thenBy { it.string("name").lowercase() })
            if (children.isEmpty()) {
                EmptyState(
                    title = if (folderId == null) "先建一张画板" else "这个文件夹还是空的",
                    detail = "收纳文字、图片、语音和其他内容，再用卡片理出关系。"
                )
            } else {
                LazyColumn(
                    modifier = Modifier.fillMaxSize().testTag("library-entry-list"),
                    state = listState,
                    contentPadding = androidx.compose.foundation.layout.PaddingValues(start = 16.dp, end = 16.dp, top = 10.dp, bottom = 104.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    items(children, key = { it.string("id") }) { entry ->
                        LibraryRow(entry) {
                            if (entry.string("kind") == "folder") onOpenFolder(entry.string("id")) else onOpenCanvas(entry.string("id"))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun LibraryRow(entry: JsonObject, testTag: String? = null, onClick: () -> Unit) {
    val kind = entry.string("kind")
    val board = if (kind != "folder") entry.string("id") else null
    val subtitle = when (kind) {
        "folder" -> "文件夹"
        "canvas" -> "画板 · ${(entry["tags"] as? JsonArray)?.size ?: 0} 个标签"
        "document" -> "文档"
        else -> "文件"
    }
    val rowModifier = if (testTag == null) Modifier.fillMaxWidth() else Modifier.fillMaxWidth().testTag(testTag)
    Surface(
        onClick = onClick,
        modifier = rowModifier,
        shape = RoundedCornerShape(15.dp),
        color = MaterialTheme.colorScheme.surface
    ) {
        Row(Modifier.padding(horizontal = 16.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(
                Modifier.size(38.dp).clip(CircleShape).background(if (kind == "folder") MaterialTheme.colorScheme.secondary.copy(alpha = 0.12f) else MaterialTheme.colorScheme.primary.copy(alpha = 0.10f)),
                contentAlignment = Alignment.Center
            ) { Text(if (kind == "folder") "▰" else "▤", color = if (kind == "folder") MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.primary, fontSize = 16.sp) }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(entry.string("name"), fontWeight = FontWeight.Medium, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(subtitle, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Text("›", color = MaterialTheme.colorScheme.onSurfaceVariant, fontSize = 24.sp)
        }
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun BoardScreen(
    state: SagerUiState,
    selected: SnapshotStateSet<String>,
    onBack: () -> Unit,
    onAgent: () -> Unit,
    onAddCard: () -> Unit,
    onImportMedia: () -> Unit,
    onOpenCard: (JsonObject) -> Unit,
    onToggleSelection: (String) -> Unit,
    onClearSelection: () -> Unit,
    onMove: suspend (String, Int) -> Boolean,
    onLink: suspend (String, String) -> Boolean,
    onDismissMessage: () -> Unit
) {
    val library = state.library ?: return
    val boardId = state.boardId ?: return
    val board = library.objectAtPath("boards", boardId)
    val cardMap = board.array("cards").mapNotNull { it as? JsonObject }.associateBy { it.string("id") }
    val flow = board.objectAtPath("flow")
    val ordered = flow.array("order").mapNotNull { cardMap[it.asTextOrNull()] }
    val links = flow.array("links").mapNotNull { it as? JsonObject }
    val haptics = LocalHapticFeedback.current
    val cardBounds = remember(boardId) { mutableStateMapOf<String, Rect>() }
    var lassoPoints by remember(boardId) { mutableStateOf(emptyList<Offset>()) }
    var listCoordinates by remember(boardId) { mutableStateOf<LayoutCoordinates?>(null) }
    val latestSelected by rememberUpdatedState(selected)
    val latestToggleSelection by rememberUpdatedState(onToggleSelection)
    val touchSlop = LocalViewConfiguration.current.touchSlop
    val density = androidx.compose.ui.platform.LocalDensity.current
    val edgeWidth = with(density) { 44.dp.toPx() }
    val rightEdgeWidth = with(density) { 12.dp.toPx() }
    // A 30 dp × 30 dp loop is large enough to reject accidental scribbles while
    // remaining practical on a phone. Squaring 900 dp here made every gesture fail.
    val minimumLassoArea = with(density) { 30.dp.toPx() }.let { it * it }
    val lassoColor = MaterialTheme.colorScheme.primary
    var showOutline by rememberSaveable(boardId) { mutableStateOf(false) }
    var outlineTab by rememberSaveable(boardId) { mutableStateOf("要点") }
    var pdfExportStatus by rememberSaveable(boardId) { mutableStateOf<String?>(null) }
    val projection = remember(boardId, board) { OutlineProjection.from(boardId, board) }
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var orderSaveInProgress by remember(boardId) { mutableStateOf(false) }
    var linkSourceId by rememberSaveable(boardId) { mutableStateOf<String?>(null) }
    var linkSaveInProgress by remember(boardId) { mutableStateOf(false) }
    fun requestMove(cardId: String, delta: Int) {
        if (orderSaveInProgress) return
        orderSaveInProgress = true
        scope.launch {
            try {
                onMove(cardId, delta)
            } finally {
                orderSaveInProgress = false
            }
        }
    }
    fun requestLink(targetId: String) {
        val sourceId = linkSourceId ?: return
        if (linkSaveInProgress) return
        linkSaveInProgress = true
        scope.launch {
            try {
                if (onLink(sourceId, targetId)) linkSourceId = null
            } finally {
                linkSaveInProgress = false
            }
        }
    }
    val pdfLauncher = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/pdf")) { uri ->
        if (uri != null) {
            scope.launch {
                val result = withContext(Dispatchers.IO) {
                    runCatching {
                        val output = context.contentResolver.openOutputStream(uri) ?: error("无法创建 PDF 文件。")
                        output.use { OutlinePdfWriter.write(it, projection) }
                    }
                }
                withContext(Dispatchers.Main) {
                    result.onSuccess {
                        pdfExportStatus = "PDF 已保存"
                        Toast.makeText(context, "PDF 已保存", Toast.LENGTH_SHORT).show()
                    }.onFailure {
                        val message = it.message ?: "PDF 导出失败"
                        pdfExportStatus = message
                        Toast.makeText(context, message, Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
    }
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(board.string("title"), fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${ordered.size} 张卡片 · 按关联顺序阅读", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                },
                navigationIcon = {
                    TextButton(
                        onClick = onBack,
                        modifier = Modifier.semantics { contentDescription = "返回资料库" }
                    ) { Text("‹") }
                },
                actions = {
                    TextButton(onClick = { showOutline = true }, modifier = Modifier.padding(end = 2.dp)) { Text("大纲") }
                    if (selected.isEmpty()) FilledTonalButton(onClick = onAgent, modifier = Modifier.padding(end = 8.dp)) { Text("Agent") }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background)
            )
        },
        floatingActionButton = {
            Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                FilledTonalButton(onClick = onImportMedia) { Text("＋ 添加附件") }
                Button(onClick = onAddCard) { Text("＋ 添加文字") }
            }
        },
        containerColor = MaterialTheme.colorScheme.background
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            state.message?.let { NoticeBanner(it, onDismissMessage) }
            if (state.recoveredFrom != null) NoticeBanner("已从恢复点打开：${state.recoveredFrom}")
            if (linkSourceId != null) {
                Surface(color = MaterialTheme.colorScheme.secondaryContainer, modifier = Modifier.fillMaxWidth().testTag("canvas-link-mode")) {
                    Row(Modifier.padding(horizontal = 18.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                        val sourceTitle = cardMap[linkSourceId]?.string("title") ?: "已选卡片"
                        Text("选择后续卡片 · $sourceTitle", fontWeight = FontWeight.Medium, modifier = Modifier.weight(1f), maxLines = 2, overflow = TextOverflow.Ellipsis)
                        TextButton(onClick = { linkSourceId = null }, enabled = !linkSaveInProgress) { Text("取消") }
                    }
                }
            } else if (selected.isNotEmpty()) {
                Surface(color = MaterialTheme.colorScheme.primaryContainer, modifier = Modifier.fillMaxWidth()) {
                    Row(Modifier.padding(horizontal = 18.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("已选 ${selected.size} 张", fontWeight = FontWeight.Medium, modifier = Modifier.weight(1f))
                        TextButton(onClick = onClearSelection) { Text("取消选择") }
                        Button(onClick = onAgent) { Text("交给 Agent") }
                    }
                }
            } else {
                Text("横向划动或从边缘画圈可多选；上下划动浏览。长按卡片也可选择。", Modifier.padding(horizontal = 20.dp, vertical = 8.dp), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            if (ordered.isEmpty()) {
                EmptyState("画板已准备好", "添加第一张卡片，可以写 Markdown，也可以先放进一条线索。")
            } else {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxSize()
                        .testTag("board-card-list")
                        .onGloballyPositioned { listCoordinates = it }
                        .pointerInput(boardId, touchSlop, edgeWidth, rightEdgeWidth) {
                            awaitEachGesture {
                                val down = awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
                                val start = down.position
                                val points = mutableListOf(start)
                                val viewport = Size(size.width.toFloat(), size.height.toFloat())
                                var lassoStarted = false
                                var gestureFinished = false
                                while (!gestureFinished) {
                                    val event = awaitPointerEvent(PointerEventPass.Initial)
                                    val change = event.changes.firstOrNull { it.id == down.id }
                                    if (event.changes.size != 1 || change == null) {
                                        if (lassoStarted) event.changes.forEach { it.consume() }
                                        lassoPoints = emptyList()
                                        gestureFinished = true
                                        continue
                                    }

                                    if (!lassoStarted) {
                                        val dx = kotlin.math.abs(change.position.x - start.x)
                                        val dy = kotlin.math.abs(change.position.y - start.y)
                                        val crossedSlop = dx >= touchSlop || dy >= touchSlop
                                        lassoStarted = CanvasLassoGeometry.shouldStartLasso(
                                            start = start,
                                            current = change.position,
                                            viewport = viewport,
                                            touchSlop = touchSlop,
                                            leftEdgeWidth = edgeWidth,
                                            rightEdgeWidth = rightEdgeWidth
                                        )
                                        if (!lassoStarted && crossedSlop) {
                                            // Keep a clear vertical swipe available to LazyColumn.
                                            while (awaitPointerEvent(PointerEventPass.Initial).changes.any { it.pressed }) { }
                                            gestureFinished = true
                                            continue
                                        }
                                    }

                                    if (lassoStarted) {
                                        change.consume()
                                        val point = change.position
                                        if ((point - points.last()).getDistance() >= 2f) points += point
                                        lassoPoints = points.toList()
                                        if (!change.pressed) {
                                            val coordinates = listCoordinates
                                            val rootPoints = points.map { coordinates?.localToRoot(it) ?: it }
                                            val enclosed = CanvasLassoGeometry.enclosedCardIds(
                                                points = rootPoints,
                                                cardBounds = cardBounds.toMap(),
                                                minimumArea = minimumLassoArea
                                            )
                                            enclosed.forEach { id ->
                                                if (id !in latestSelected) latestToggleSelection(id)
                                            }
                                            if (enclosed.isNotEmpty()) haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                                            lassoPoints = emptyList()
                                            gestureFinished = true
                                        }
                                    } else if (!change.pressed) {
                                        gestureFinished = true
                                    }
                                }
                            }
                        }
                        .drawWithContent {
                            drawContent()
                            if (lassoPoints.size >= 2) {
                                val path = Path().apply {
                                    moveTo(lassoPoints.first().x, lassoPoints.first().y)
                                    lassoPoints.drop(1).forEach { lineTo(it.x, it.y) }
                                }
                                drawPath(path, lassoColor.copy(alpha = 0.9f), style = Stroke(width = 3.dp.toPx()))
                                drawCircle(lassoColor, radius = 4.dp.toPx(), center = lassoPoints.first())
                            }
                        },
                    contentPadding = androidx.compose.foundation.layout.PaddingValues(start = 16.dp, end = 16.dp, top = 6.dp, bottom = 104.dp),
                    verticalArrangement = Arrangement.spacedBy(0.dp)
                ) {
                    items(ordered, key = { it.string("id") }) { card ->
                        val id = card.string("id")
                        DisposableEffect(id) {
                            onDispose { cardBounds.remove(id) }
                        }
                        val index = ordered.indexOfFirst { it.string("id") == id }
                        val incoming = links.filter { it.string("to") == id }.mapNotNull { it["from"].asTextOrNull() }
                        val outgoing = links.filter { it.string("from") == id }.mapNotNull { it["to"].asTextOrNull() }
                        FlowCard(
                            card = card,
                            customView = CustomCardPresentation.describe(board, card),
                            index = index,
                            selected = id in selected,
                            incomingNames = incoming.mapNotNull { cardMap[it]?.stringOrNull("title") },
                            outgoingNames = outgoing.mapNotNull { cardMap[it]?.stringOrNull("title") },
                            onClick = {
                                val sourceId = linkSourceId
                                when {
                                    sourceId == id -> linkSourceId = null
                                    sourceId != null -> requestLink(id)
                                    else -> onOpenCard(card)
                                }
                            },
                            onLongClick = {
                                haptics.performHapticFeedback(HapticFeedbackType.LongPress)
                                onToggleSelection(id)
                            },
                            onMove = { delta -> requestMove(id, delta) },
                            orderBusy = orderSaveInProgress || linkSaveInProgress,
                            canMoveUp = LibraryDocument.canMoveCard(library, boardId, id, -1),
                            canMoveDown = LibraryDocument.canMoveCard(library, boardId, id, 1),
                            linking = linkSourceId == id,
                            onConnect = {
                                onClearSelection()
                                linkSourceId = if (linkSourceId == id) null else id
                            },
                            onBoundsChanged = { cardId, bounds -> cardBounds[cardId] = bounds }
                        )
                    }
                }
            }
        }
    }

    if (showOutline) {
        OutlineDialog(
            projection = projection,
            activeTab = outlineTab,
            onTabChange = { outlineTab = it },
            onDismiss = { showOutline = false },
            exportStatus = pdfExportStatus,
            onOpenSource = { sourceId ->
                showOutline = false
                cardMap[sourceId]?.let { sourceCard ->
                    scope.launch {
                        withFrameNanos { }
                        onOpenCard(sourceCard)
                    }
                }
            },
            onExportPdf = {
                pdfExportStatus = "正在导出 PDF…"
                pdfLauncher.launch("SagerNote-outline.pdf")
            }
        )
    }
}

@Composable
private fun OutlineDialog(
    projection: OutlineProjection,
    activeTab: String,
    onTabChange: (String) -> Unit,
    onDismiss: () -> Unit,
    exportStatus: String?,
    onOpenSource: (String) -> Unit,
    onExportPdf: () -> Unit
) {
    val tabs = listOf("要点", "目录", "思维导图", "流程图")
    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier.fillMaxWidth(0.94f).fillMaxHeight(0.86f),
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            tonalElevation = 6.dp
        ) {
            Column(Modifier.fillMaxSize()) {
                Row(
                    Modifier.fillMaxWidth().padding(start = 20.dp, end = 12.dp, top = 14.dp, bottom = 6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text("画板大纲", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
                        Text("来自当前卡片与连线，点来源可回到原卡", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    TextButton(onClick = onDismiss) { Text("关闭大纲") }
                }
                Row(
                    Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(2.dp)
                ) {
                    tabs.forEach { tab ->
                        TextButton(
                            onClick = { onTabChange(tab) },
                            modifier = Modifier.weight(1f).heightIn(min = 44.dp)
                        ) {
                            Text(
                                tab,
                                maxLines = 1,
                                fontSize = 12.sp,
                                color = if (activeTab == tab) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                                fontWeight = if (activeTab == tab) FontWeight.SemiBold else FontWeight.Normal
                            )
                        }
                    }
                }
                HorizontalDivider()
                if (projection.cards.isEmpty()) {
                    Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                        Text("画板还没有卡片", color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                } else when (activeTab) {
                    "目录" -> LazyColumn(Modifier.weight(1f).fillMaxWidth()) {
                        item {
                            Text(
                                "卡片标题和正文中的 Markdown 标题",
                                Modifier.padding(horizontal = 18.dp, vertical = 10.dp),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        itemsIndexed(projection.headings, key = { index, heading -> heading.cardId + ":" + heading.level + ":" + index }) { _, heading ->
                            OutlineHeadingRow(heading, onOpenSource)
                        }
                    }
                    "思维导图" -> LazyColumn(Modifier.weight(1f).fillMaxWidth()) {
                        item {
                            Text(
                                "按依赖关系纵向阅读；缩进表示层级",
                                Modifier.padding(horizontal = 18.dp, vertical = 10.dp),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        items(projection.cards, key = { it.cardId }) { source ->
                            OutlineSourceRow(
                                source = source,
                                index = null,
                                detail = relationDescription(source),
                                depth = source.depth,
                                onOpenSource = { onOpenSource(source.cardId) }
                            )
                        }
                    }
                    "流程图" -> LazyColumn(Modifier.weight(1f).fillMaxWidth()) {
                        item {
                            Text(
                                "依照当前顺序展示卡片和上下游连线",
                                Modifier.padding(horizontal = 18.dp, vertical = 10.dp),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        itemsIndexed(projection.cards, key = { _, source -> source.cardId }) { index, source ->
                            OutlineSourceRow(
                                source = source,
                                index = index + 1,
                                detail = relationDescription(source),
                                onOpenSource = { onOpenSource(source.cardId) }
                            )
                        }
                    }
                    else -> LazyColumn(Modifier.weight(1f).fillMaxWidth()) {
                        item {
                            Text(
                                "每条速览取自卡片正文首段；这是可重建视图，不会覆盖原笔记。",
                                Modifier.padding(horizontal = 18.dp, vertical = 10.dp),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        items(projection.cards, key = { it.cardId }) { source ->
                            OutlineSourceRow(
                                source = source,
                                index = null,
                                detail = null,
                                onOpenSource = { onOpenSource(source.cardId) }
                            )
                        }
                    }
                }
                HorizontalDivider()
                Row(
                    Modifier.fillMaxWidth().padding(start = 18.dp, end = 14.dp, top = 6.dp, bottom = 8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(
                            projection.cards.size.toString() + " 张卡片 · 离线生成",
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        if (exportStatus != null) {
                            Text(
                                exportStatus,
                                style = MaterialTheme.typography.labelSmall,
                                color = MaterialTheme.colorScheme.primary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                    FilledTonalButton(onClick = onExportPdf) { Text("导出 PDF") }
                }
            }
        }
    }
}

@Composable
private fun OutlineSourceRow(
    source: OutlineSourceCard,
    index: Int?,
    detail: String?,
    depth: Int = 0,
    onOpenSource: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = (12 + depth.coerceIn(0, 3) * 12).dp, end = 12.dp, top = 4.dp, bottom = 4.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.58f))
    ) {
        Column(Modifier.padding(horizontal = 14.dp, vertical = 12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (index != null) {
                    Text(
                        index.toString().padStart(2, '0'),
                        Modifier.padding(end = 8.dp),
                        color = MaterialTheme.colorScheme.primary,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = FontWeight.SemiBold
                    )
                }
                Text(source.title, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
            }
            if (source.excerpt.isNotBlank()) {
                Text(
                    source.excerpt,
                    Modifier.padding(top = 5.dp),
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 5,
                    overflow = TextOverflow.Ellipsis
                )
            }
            if (!detail.isNullOrBlank()) {
                Text(
                    detail,
                    Modifier.padding(top = 5.dp),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                Text(
                    "来源 " + source.cardId + "@" + source.rev,
                    Modifier.weight(1f),
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                TextButton(
                    onClick = onOpenSource,
                    modifier = Modifier.semantics { contentDescription = "打开来源：" + source.title }
                ) { Text("看原卡") }
            }
        }
    }
}

@Composable
private fun OutlineHeadingRow(heading: OutlineHeading, onOpenSource: (String) -> Unit) {
    Column {
        Row(
            Modifier.fillMaxWidth().padding(start = (16 + heading.level.coerceAtMost(4) * 12).dp, end = 10.dp, top = 8.dp, bottom = 8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                Modifier.padding(end = 10.dp).width(3.dp).height(26.dp).clip(RoundedCornerShape(2.dp))
                    .background(if (heading.level == 0) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outlineVariant)
            )
            Column(Modifier.weight(1f)) {
                Text(heading.label, style = if (heading.level == 0) MaterialTheme.typography.titleSmall else MaterialTheme.typography.bodyMedium)
                Text(
                    "来源 " + heading.cardId + "@" + heading.rev,
                    style = MaterialTheme.typography.labelSmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            TextButton(
                onClick = { onOpenSource(heading.cardId) },
                modifier = Modifier.semantics { contentDescription = "打开来源：" + heading.label }
            ) { Text("打开") }
        }
        HorizontalDivider(Modifier.padding(start = 16.dp))
    }
}

private fun relationDescription(source: OutlineSourceCard): String {
    val incoming = source.incoming.joinToString("、") { it.title }.ifBlank { "起点" }
    val outgoing = source.outgoing.joinToString("、") { it.title }.ifBlank { "无后续卡片" }
    if (source.incoming.isEmpty() && source.outgoing.isEmpty()) return "尚未设置连线"
    return "来自 $incoming  →  指向 $outgoing"
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun FlowCard(
    card: JsonObject,
    customView: CustomCardView?,
    index: Int,
    selected: Boolean,
    incomingNames: List<String>,
    outgoingNames: List<String>,
    onClick: () -> Unit,
    onLongClick: () -> Unit,
    onMove: (Int) -> Unit,
    orderBusy: Boolean,
    canMoveUp: Boolean,
    canMoveDown: Boolean,
    linking: Boolean,
    onConnect: () -> Unit,
    onBoundsChanged: (String, Rect) -> Unit
) {
    var menu by remember { mutableStateOf(false) }
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val longPressTimeoutMillis = LocalViewConfiguration.current.longPressTimeoutMillis
    val holdProgress by animateFloatAsState(
        targetValue = if (pressed && !selected) 1f else 0f,
        animationSpec = tween(durationMillis = if (pressed && !selected) longPressTimeoutMillis.toInt() else 100, easing = LinearEasing),
        label = "card-long-press-progress"
    )
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.Top) {
        Column(Modifier.width(34.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                Modifier.padding(top = 17.dp).size(24.dp).clip(CircleShape)
                    .background(if (selected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.secondaryContainer),
                contentAlignment = Alignment.Center
            ) { Text("${index + 1}", Modifier.testTag("card-position-${card.string("id")}"), fontSize = 11.sp, color = if (selected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSecondaryContainer) }
            Box(
                Modifier.padding(top = 3.dp).width(2.dp).height(42.dp)
                    .background(MaterialTheme.colorScheme.outline.copy(alpha = 0.50f))
            )
        }
        Spacer(Modifier.width(8.dp))
        Box(Modifier.weight(1f).padding(bottom = 9.dp)) {
            Card(
                modifier = Modifier.fillMaxWidth().onGloballyPositioned {
                    onBoundsChanged(card.string("id"), it.boundsInRoot())
                }.combinedClickable(
                    interactionSource = interactionSource,
                    onClick = { if (linking) onConnect() else onClick() },
                    onLongClick = onLongClick,
                    onLongClickLabel = if (selected) "取消选择卡片" else "选择卡片给 Agent"
                ).semantics {
                    this.contentDescription = card.string("title")
                    this.stateDescription = if (selected) "已选中；长按取消选择" else "未选中；长按选择给 Agent"
                    this.selected = selected
                },
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = if (selected) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surface),
            border = if (selected) BorderStroke(1.dp, MaterialTheme.colorScheme.primary) else null,
            elevation = CardDefaults.cardElevation(defaultElevation = if (selected) 2.dp else 0.dp)
        ) {
            Column(Modifier.padding(start = 16.dp, top = 13.dp, end = 12.dp, bottom = 12.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(customView?.typeLabel ?: kindName(card.string("kind")), color = MaterialTheme.colorScheme.primary, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.SemiBold)
                    if (incomingNames.isNotEmpty() || outgoingNames.isNotEmpty()) {
                        Text("  ·  ${if (incomingNames.isNotEmpty()) "来自 ${incomingNames.take(2).joinToString("、")}" else "起点"}${if (outgoingNames.isNotEmpty()) "  →  ${outgoingNames.take(2).joinToString("、")}" else ""}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    Spacer(Modifier.weight(1f))
                    TextButton(
                        onClick = onConnect,
                        enabled = !orderBusy,
                        modifier = Modifier.semantics { contentDescription = "连接卡片：${card.string("title")}" }
                            .testTag("card-connect-${card.string("id")}")
                    ) { ConnectionGlyph(color = if (linking) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant) }
                    Box {
                        TextButton(
                            onClick = { menu = true },
                            enabled = !orderBusy,
                            modifier = Modifier.semantics { contentDescription = "卡片操作：${card.string("title")}" }
                        ) { Text("•••", color = MaterialTheme.colorScheme.onSurfaceVariant) }
                        DropdownMenu(expanded = menu, onDismissRequest = { menu = false }) {
                            DropdownMenuItem(text = { Text("上移") }, enabled = canMoveUp && !orderBusy, onClick = { menu = false; onMove(-1) })
                            DropdownMenuItem(text = { Text("下移") }, enabled = canMoveDown && !orderBusy, onClick = { menu = false; onMove(1) })
                        }
                    }
                }
                Text(card.string("title"), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold, maxLines = 2, overflow = TextOverflow.Ellipsis)
                customView?.preview?.forEach { field ->
                    Spacer(Modifier.height(4.dp))
                    Text("${field.label}  ${field.value}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 2, overflow = TextOverflow.Ellipsis)
                }
                card.stringOrNull("body")?.takeIf { it.isNotBlank() }?.let {
                    Spacer(Modifier.height(5.dp))
                    Text(markdownExcerpt(it), style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, maxLines = 3, overflow = TextOverflow.Ellipsis)
                }
                val metadata = listOfNotNull(card.stringOrNull("filename"), card.stringOrNull("anchor"), card.stringOrNull("url"), card.stringOrNull("type")).joinToString(" · ")
                if (metadata.isNotBlank()) {
                    Spacer(Modifier.height(6.dp))
                    Text(metadata, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.secondary)
                }
            }
        }
            if (pressed && !selected && holdProgress > 0.02f) {
                Box(
                    Modifier.align(Alignment.BottomStart)
                        .fillMaxWidth(holdProgress)
                        .height(3.dp)
                        .clip(RoundedCornerShape(bottomStart = 16.dp, bottomEnd = 16.dp))
                        .background(MaterialTheme.colorScheme.primary)
                )
            }
        }
    }
}

@Composable
private fun ConnectionGlyph(color: androidx.compose.ui.graphics.Color) {
    Canvas(Modifier.size(18.dp)) {
        val pointA = Offset(size.width * 0.24f, size.height * 0.72f)
        val pointB = Offset(size.width * 0.76f, size.height * 0.28f)
        drawLine(color, pointA, pointB, strokeWidth = 1.8.dp.toPx())
        drawCircle(color, radius = size.minDimension * 0.16f, center = pointA)
        drawCircle(color, radius = size.minDimension * 0.16f, center = pointB)
    }
}

@Composable
private fun CardDialog(
    card: JsonObject,
    board: JsonObject,
    libraryId: String,
    boardId: String,
    model: SagerViewModel,
    mediaAsset: com.sagernote.android.data.LocalMediaAssetFile?,
    mediaAssetError: String?,
    onClose: () -> Unit,
    onSave: suspend (String, String, JsonObject?, String?, String?, JsonArray?) -> Boolean
) {
    val customView = CustomCardPresentation.describe(board, card)
    var editing by rememberSaveable(card.string("id")) { mutableStateOf(false) }
    var preview by rememberSaveable(card.string("id")) { mutableStateOf(true) }
    var title by rememberSaveable(card.string("id")) { mutableStateOf(card.string("title")) }
    var body by rememberSaveable(card.string("id"), stateSaver = TextFieldValue.Saver) {
        mutableStateOf(TextFieldValue(card.stringOrNull("body").orEmpty()))
    }
    var customValues by remember(card.string("id")) {
        mutableStateOf(card["values"] as? JsonObject ?: JsonObject(emptyMap()))
    }
    var draftTouched by rememberSaveable(card.string("id")) { mutableStateOf(false) }
    var draftReady by rememberSaveable(card.string("id")) { mutableStateOf(false) }
    var draftMessage by rememberSaveable(card.string("id")) { mutableStateOf("") }
    var staleDraft by remember(card.string("id")) { mutableStateOf<EditorDraft?>(null) }
    var restoredSourceDraft by remember(card.string("id")) { mutableStateOf<EditorDraft?>(null) }
    var copyKind by rememberSaveable(card.string("id")) { mutableStateOf<String?>(null) }
    var copyType by rememberSaveable(card.string("id")) { mutableStateOf<String?>(null) }
    var saving by rememberSaveable(card.string("id")) { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val draftId = remember(libraryId, boardId, card.string("id"), copyKind, copyType) {
        EditorDraftStore.stableId(libraryId, boardId, if (copyKind == null) card.string("id") else null, copyType ?: card.stringOrNull("type") ?: card.string("kind"))
    }
    LaunchedEffect(editing, draftId, card.number("rev")) {
        if (!editing) { draftReady = false; return@LaunchedEffect }
        draftReady = false
        if (copyKind == null) {
            runCatching { model.loadEditorDraft(draftId) }
                .onSuccess { draft ->
                    if (draft != null && draft.cardId == card.string("id")) {
                        if (draft.baseRev == card.number("rev")) {
                            title = draft.content.title
                            body = TextFieldValue(draft.content.body)
                            if (draft.content.kind == "custom") customValues = draft.content.fields
                            draftMessage = "已恢复未保存的草稿。"
                        } else {
                            staleDraft = draft
                            draftMessage = "发现基于第 ${draft.baseRev} 版的草稿。"
                        }
                    }
                }
                .onFailure { draftMessage = "草稿暂时无法读取；原文件仍保留。" }
        }
        draftReady = true
    }
    val draftKind = copyKind ?: card.string("kind")
    val draftType = copyType ?: card.stringOrNull("type")
    fun makeDraft() = EditorDraft(
        libraryId = libraryId,
        boardId = boardId,
        cardId = if (copyKind == null) card.string("id") else null,
        draftId = draftId,
        baseRev = if (copyKind == null) card.number("rev") else 0,
        savedAt = System.currentTimeMillis(),
        content = EditorDraftContent(
            kind = draftKind,
            type = draftType,
            title = title,
            body = body.text,
            fields = if (draftKind == "custom") customValues else JsonObject(emptyMap()),
            refs = restoredSourceDraft?.content?.refs ?: card["refs"] as? JsonArray ?: JsonArray(emptyList()),
            pending = JsonArray(emptyList())
        )
    )
    SaveDraftOnBackground(
        onBackground = {
            if (editing && draftReady && draftTouched) {
                // ON_STOP can race with Activity/Compose disposal. Persist synchronously,
                // then report any failure only after the Activity becomes active again.
                runCatching { model.saveEditorDraftImmediately(makeDraft()) }
                    .exceptionOrNull()?.let { "草稿暂未安全保存。请返回应用后重试。" }
            } else null
        },
        onResume = { draftMessage = it }
    )
    LaunchedEffect(editing, draftReady, draftTouched, draftId, title, body.text, customValues, draftKind, draftType) {
        if (!editing || !draftReady || !draftTouched) return@LaunchedEffect
        kotlinx.coroutines.delay(250)
        runCatching { model.saveEditorDraft(makeDraft()) }
            .onSuccess { if (editing) draftMessage = "草稿已保存到本机。" }
            .onFailure { draftMessage = "草稿暂未安全保存。请保持编辑器打开后重试。" }
    }
    fun closeWithRecovery() {
        if (!editing) { onClose(); return }
        scope.launch {
            if (draftTouched) {
                val saved = runCatching { model.saveEditorDraft(makeDraft()) }.isSuccess
                if (!saved) { draftMessage = "草稿暂未安全保存，编辑器仍保持打开。"; return@launch }
            }
            onClose()
        }
    }
    // Keep the dialog's own back action on the same draft-safe close path as its close button.
    BackHandler(enabled = true, onBack = ::closeWithRecovery)
    val customValuesValid = customView?.let { customDraftIsValid(it, customValues) } ?: true
    AlertDialog(
        onDismissRequest = ::closeWithRecovery,
        title = {
            Column {
                Text(if (editing) "编辑卡片" else card.string("title"), fontWeight = FontWeight.SemiBold)
                Text(customView?.typeLabel ?: kindName(card.string("kind")), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        },
        text = {
            Column(Modifier.fillMaxWidth().height(460.dp).verticalScroll(rememberScrollState())) {
                if (editing) {
                    if (staleDraft != null && copyKind == null) {
                        val oldDraft = staleDraft!!
                        Text("发现基于第 ${oldDraft.baseRev} 版保存的草稿。恢复后会另存为新卡片。", color = MaterialTheme.colorScheme.secondary)
                        Text("${oldDraft.content.title} · ${oldDraft.content.body.take(100)}", style = MaterialTheme.typography.bodySmall)
                        TextButton(onClick = {
                            title = oldDraft.content.title
                            body = TextFieldValue(oldDraft.content.body)
                            if (oldDraft.content.kind == "custom") customValues = oldDraft.content.fields
                            copyKind = oldDraft.content.kind
                            copyType = oldDraft.content.type
                            restoredSourceDraft = oldDraft
                            draftTouched = true
                            draftMessage = "旧版本草稿已恢复为新卡片草稿，请核对后保存。"
                        }) { Text("用旧草稿新建卡片") }
                    }
                    if (draftMessage.isNotBlank()) {
                        Text(draftMessage, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    BasicTextField(
                        value = title,
                        onValueChange = { title = it.take(90); draftTouched = true },
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 4.dp, vertical = 6.dp)
                            .semantics { contentDescription = "标题" },
                        textStyle = MaterialTheme.typography.titleLarge.copy(
                            color = MaterialTheme.colorScheme.onSurface,
                            fontWeight = FontWeight.SemiBold
                        ),
                        cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                        singleLine = true,
                        decorationBox = { innerTextField ->
                            Box {
                                if (title.isBlank()) {
                                    Text("卡片标题", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                innerTextField()
                            }
                        }
                    )
                    if (card.string("kind") == "custom" && customView?.typeAvailable == true) {
                        CustomCardEditor(board, customView, customValues) { customValues = it; draftTouched = true }
                    }
                    MarkdownModeSwitch(preview, { preview = it }, Modifier.padding(vertical = 8.dp))
                    if (preview) MarkdownPreview(body.text)
                    else MarkdownComposer(body, { body = it; draftTouched = true })
                } else {
                    InlineMediaPreview(card = card, mediaAsset = mediaAsset, mediaError = mediaAssetError)
                    customView?.let { CustomCardFields(it) }
                    MarkdownPreview(body.text)
                    val extra = listOf("filename", "anchor", "duration", "url", "sampleStatus", "type").mapNotNull { key -> card.stringOrNull(key)?.let { key to it } }
                    if (extra.isNotEmpty()) {
                        Spacer(Modifier.height(14.dp))
                        extra.forEach { (label, value) -> Text("${metadataName(label)}  $value", style = MaterialTheme.typography.bodySmall, modifier = Modifier.padding(vertical = 3.dp)) }
                    }
                }
            }
        },
        confirmButton = {
            if (editing) TextButton(
                onClick = {
                    scope.launch {
                        saving = true
                        try {
                            if (draftTouched) model.saveEditorDraft(makeDraft())
                            val fields = if (copyKind == "custom" || (copyKind == null && customView?.typeAvailable == true)) customValues else null
                            val refs = if (copyKind != null) restoredSourceDraft?.content?.refs ?: JsonArray(emptyList()) else null
                            if (onSave(title, body.text, fields, copyKind, copyType, refs)) {
                                runCatching { model.clearEditorDraft(draftId) }
                                restoredSourceDraft?.let { runCatching { model.clearEditorDraft(it.draftId) } }
                                onClose()
                            } else draftMessage = "保存失败，草稿仍保留在本机。请检查存储后重试。"
                        } catch (_: Exception) {
                            draftMessage = "保存失败，草稿仍保留在本机。请检查存储后重试。"
                        } finally { saving = false }
                    }
                },
                enabled = !saving && title.isNotBlank() && body.text.length <= 18_000 && customValuesValid
            ) { Text(if (saving) "保存中" else "保存") }
            else TextButton(onClick = { draftTouched = false; draftMessage = ""; editing = true; preview = false }) { Text("编辑") }
        },
        dismissButton = { TextButton(onClick = ::closeWithRecovery) { Text(if (editing) "关闭" else "完成") } }
    )
}

@Composable
private fun CustomCardEditor(
    board: JsonObject,
    view: CustomCardView,
    values: JsonObject,
    onValuesChange: (JsonObject) -> Unit
) {
    val mediaCards = (board["cards"] as? JsonArray).orEmpty()
        .filterIsInstance<JsonObject>()
        .filter { it.string("kind") in setOf("image", "audio", "video", "file") }

    Column(Modifier.fillMaxWidth().padding(vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("自定义字段", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
        view.notice?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant) }
        view.fields.forEach { field ->
            val raw = values[field.key]
            val textValue = (raw as? JsonPrimitive)?.takeIf { it != JsonNull }?.contentOrNull.orEmpty()
            when (field.type) {
                "flag" -> Row(
                    Modifier.fillMaxWidth().testTag("custom-field-${field.key}"),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(field.label, Modifier.weight(1f), style = MaterialTheme.typography.bodyLarge)
                    Switch(
                        checked = textValue == "true",
                        onCheckedChange = { checked -> onValuesChange(JsonObject(values + (field.key to JsonPrimitive(checked)))) }
                    )
                }
                "choice" -> {
                    var expanded by remember(field.key) { mutableStateOf(false) }
                    Column {
                        Text(field.label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Box {
                            OutlinedButton(onClick = { expanded = true }, modifier = Modifier.testTag("custom-field-${field.key}")) {
                                Text(textValue.ifBlank { "选择${field.label}" })
                            }
                            DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                                field.options.forEach { option ->
                                    DropdownMenuItem(
                                        text = { Text(option) },
                                        onClick = {
                                            onValuesChange(JsonObject(values + (field.key to JsonPrimitive(option))))
                                            expanded = false
                                        }
                                    )
                                }
                                DropdownMenuItem(
                                    text = { Text("清除") },
                                    onClick = {
                                        onValuesChange(JsonObject(values + (field.key to JsonNull)))
                                        expanded = false
                                    }
                                )
                            }
                        }
                    }
                }
                "list" -> {
                    val listText = (raw as? JsonArray).orEmpty().joinToString("\n") { (it as? JsonPrimitive)?.content.orEmpty() }
                    OutlinedTextField(
                        value = listText,
                        onValueChange = { input ->
                            val items = input.lines().map(String::trim).filter { it.isNotBlank() }
                            val next: JsonElement = if (items.isEmpty()) JsonNull else JsonArray(items.map { JsonPrimitive(it) })
                            onValuesChange(JsonObject(values + (field.key to next)))
                        },
                        modifier = Modifier.fillMaxWidth().testTag("custom-field-${field.key}"),
                        label = { Text(field.label) },
                        supportingText = { Text("每行一项，最多 12 项，每项 160 字") },
                        minLines = 2,
                        maxLines = 4
                    )
                }
                "media" -> {
                    var expanded by remember(field.key) { mutableStateOf(false) }
                    val selectedID = (raw as? JsonObject)?.get("id")?.let { (it as? JsonPrimitive)?.content }
                    val selectedLabel = mediaCards.firstOrNull { it.string("id") == selectedID }?.string("title")
                        ?: if (selectedID == null) "选择画板中的附件" else field.value
                    Column {
                        Text(field.label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        Box {
                            OutlinedButton(onClick = { expanded = true }, modifier = Modifier.testTag("custom-field-${field.key}")) {
                                Text(selectedLabel)
                            }
                            DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
                                mediaCards.forEach { media ->
                                    DropdownMenuItem(
                                        text = { Text(media.string("title")) },
                                        onClick = {
                                            val reference = JsonObject(mapOf(
                                                "id" to JsonPrimitive(media.string("id")),
                                                "rev" to JsonPrimitive(media["rev"]?.let { (it as? JsonPrimitive)?.longOrNull } ?: 1L)
                                            ))
                                            onValuesChange(JsonObject(values + (field.key to reference)))
                                            expanded = false
                                        }
                                    )
                                }
                                DropdownMenuItem(
                                    text = { Text("清除") },
                                    onClick = {
                                        onValuesChange(JsonObject(values + (field.key to JsonNull)))
                                        expanded = false
                                    }
                                )
                            }
                        }
                        if (mediaCards.isEmpty()) Text("先把附件添加到画板，再关联到此字段。", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                "text", "number", "url" -> OutlinedTextField(
                    value = textValue,
                    onValueChange = { input ->
                        val next: JsonElement = when {
                            input.isBlank() -> JsonNull
                            field.type == "number" -> input.toDoubleOrNull()?.let(::JsonPrimitive) ?: JsonPrimitive(input)
                            else -> JsonPrimitive(input)
                        }
                        onValuesChange(JsonObject(values + (field.key to next)))
                    },
                    modifier = Modifier.fillMaxWidth().testTag("custom-field-${field.key}"),
                    label = { Text(field.label) },
                    singleLine = field.type != "text"
                )
                else -> Column(Modifier.fillMaxWidth().testTag("custom-field-${field.key}")) {
                    Text(field.label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text(field.value, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}

private fun customDraftIsValid(view: CustomCardView, values: JsonObject): Boolean = view.fields.all { field ->
    if (field.type == "unknown") return@all true
    val value = values[field.key] ?: JsonNull
    if (value == JsonNull) return@all true
    when (field.type) {
        "text", "url" -> (value as? JsonPrimitive)?.let { it.isString && it.content.length <= 1_200 } == true
        "number" -> (value as? JsonPrimitive)?.let { !it.isString && it.content.toDoubleOrNull() != null } == true
        "flag" -> (value as? JsonPrimitive)?.let { !it.isString && it.content in setOf("true", "false") } == true
        "choice" -> (value as? JsonPrimitive)?.let { it.isString && it.content in field.options } == true
        "list" -> (value as? JsonArray)?.let { items ->
            items.isNotEmpty() && items.size <= 12 && items.all { item ->
                (item as? JsonPrimitive)?.let { it.isString && it.content.isNotBlank() && it.content.length <= 160 } == true
            } && items.distinct().size == items.size
        } == true
        "media" -> (value as? JsonObject)?.let { reference ->
            (reference["id"] as? JsonPrimitive)?.isString == true &&
                (reference["rev"] as? JsonPrimitive)?.longOrNull?.let { it > 0 } == true
        } == true
        else -> true
    }
}

@Composable
private fun CustomCardFields(view: CustomCardView) {
    Column(
        Modifier.fillMaxWidth().padding(bottom = 12.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        view.notice?.let { Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary) }
        view.fields.forEach { field ->
            Column {
                Text(field.label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(field.value, style = MaterialTheme.typography.bodyMedium)
            }
        }
        if (view.fields.isEmpty()) Text("暂无自定义字段。", color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun MarkdownPreview(markdown: String) {
    Column(verticalArrangement = Arrangement.spacedBy(7.dp), modifier = Modifier.fillMaxWidth().testTag("markdown-body-preview")) {
        if (markdown.isBlank()) Text("还没有正文。", color = MaterialTheme.colorScheme.onSurfaceVariant)
        var inCodeBlock = false
        val codeLines = mutableListOf<String>()
        markdown.lines().forEach { raw ->
            val line = raw.trimEnd()
            if (line.startsWith("```")) {
                if (inCodeBlock) {
                    MarkdownCodeBlock(codeLines)
                    codeLines.clear()
                }
                inCodeBlock = !inCodeBlock
                return@forEach
            }
            if (inCodeBlock) {
                codeLines += line
                return@forEach
            }
            when {
                line.isBlank() -> Spacer(Modifier.height(2.dp))
                line.startsWith("### ") -> Text(line.removePrefix("### "), style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                line.startsWith("## ") -> Text(line.removePrefix("## "), style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                line.startsWith("# ") -> Text(line.removePrefix("# "), style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                line.startsWith("- [ ] ") -> Text(markdownWithPrefix("☐  ", line.removePrefix("- [ ] ")), style = MaterialTheme.typography.bodyLarge)
                line.startsWith("- [x] ", ignoreCase = true) -> Text(markdownWithPrefix("☑  ", line.removePrefix("- [x] ").removePrefix("- [X] ")), style = MaterialTheme.typography.bodyLarge)
                line.startsWith("- ") || line.startsWith("* ") || line.startsWith("+ ") -> Text(markdownWithPrefix("•  ", line.drop(2)), style = MaterialTheme.typography.bodyLarge)
                line.matches(Regex("^\\d+[.)]\\s+.*")) -> Text(markdownInline(line), style = MaterialTheme.typography.bodyLarge)
                line.startsWith("> ") -> Text(markdownInline(line.drop(2)), style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.secondary)
                else -> Text(markdownInline(line), style = MaterialTheme.typography.bodyLarge)
            }
        }
        if (inCodeBlock && codeLines.isNotEmpty()) MarkdownCodeBlock(codeLines)
    }
}

private fun markdownWithPrefix(prefix: String, content: String) = buildAnnotatedString {
    append(prefix)
    append(markdownInline(content))
}

@Composable
private fun MarkdownCodeBlock(lines: List<String>) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surfaceVariant,
        modifier = Modifier.fillMaxWidth()
    ) {
        Text(
            lines.joinToString("\n"),
            modifier = Modifier.padding(12.dp),
            style = MaterialTheme.typography.bodyMedium.copy(fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace)
        )
    }
}

@Composable
private fun MarkdownComposer(value: TextFieldValue, onValueChange: (TextFieldValue) -> Unit) {
    var lengthWarning by remember { mutableStateOf(false) }
    var moreFormatsOpen by remember { mutableStateOf(false) }
    val primaryTools = listOf(
        "heading" to ("H2" to "小标题"),
        "bold" to ("B" to "粗体"),
        "italic" to ("I" to "斜体"),
        "list" to ("☷" to "项目列表")
    )
    val moreTools = listOf(
        "task" to ("☑" to "待办列表"),
        "quote" to ("❝" to "引用"),
        "link" to ("↗" to "插入链接"),
        "code" to ("</>" to "代码")
    )
    Column(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            primaryTools.forEach { (action, tool) ->
                val (symbol, label) = tool
                MarkdownTool(symbol, label) {
                    val next = formatMarkdown(value, action)
                    if (next.text.length <= 18_000) {
                        onValueChange(next)
                        lengthWarning = false
                    } else lengthWarning = true
                }
            }
            Box {
                MarkdownTool("···", "更多格式") { moreFormatsOpen = true }
                DropdownMenu(expanded = moreFormatsOpen, onDismissRequest = { moreFormatsOpen = false }) {
                    moreTools.forEach { (action, tool) ->
                        val (symbol, label) = tool
                        DropdownMenuItem(
                            text = { Text(label) },
                            leadingIcon = { Text(symbol, style = MaterialTheme.typography.labelLarge) },
                            onClick = {
                                moreFormatsOpen = false
                                val next = formatMarkdown(value, action)
                                if (next.text.length <= 18_000) {
                                    onValueChange(next)
                                    lengthWarning = false
                                } else lengthWarning = true
                            }
                        )
                    }
                }
            }
        }
        Surface(
            shape = RoundedCornerShape(16.dp),
            color = MaterialTheme.colorScheme.surface,
            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outline.copy(alpha = 0.20f)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 11.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Markdown", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold)
                    Spacer(Modifier.weight(1f))
                    Text(
                        (if (lengthWarning) "已达上限 · " else "") + value.text.length.toString() + " / 18,000",
                        style = MaterialTheme.typography.labelSmall,
                        color = if (lengthWarning) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = 0.12f))
                BasicTextField(
                    value = value,
                    onValueChange = { next ->
                        if (next.text.length <= 18_000) {
                            onValueChange(next)
                            lengthWarning = false
                        } else lengthWarning = true
                    },
                    modifier = Modifier.fillMaxWidth().heightIn(min = 270.dp, max = 390.dp).padding(horizontal = 14.dp, vertical = 11.dp)
                        .semantics { contentDescription = "Markdown 正文" },
                    textStyle = MaterialTheme.typography.bodyLarge.copy(
                        color = MaterialTheme.colorScheme.onSurface,
                        lineHeight = 28.sp
                    ),
                    cursorBrush = SolidColor(MaterialTheme.colorScheme.primary),
                    decorationBox = { innerTextField ->
                        Box {
                            if (value.text.isEmpty()) {
                                Text("写下 Markdown 笔记", color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            innerTextField()
                        }
                    }
                )
            }
        }
    }
}

@Composable
private fun MarkdownTool(symbol: String, label: String, onClick: () -> Unit) {
    Surface(
        onClick = onClick,
        modifier = Modifier.size(44.dp).semantics { contentDescription = label },
        shape = RoundedCornerShape(12.dp),
        color = MaterialTheme.colorScheme.surfaceVariant
    ) {
        Box(contentAlignment = Alignment.Center) {
            Text(symbol, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.SemiBold)
        }
    }
}

@Composable
private fun MarkdownModeSwitch(preview: Boolean, onChange: (Boolean) -> Unit, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp))
            .background(MaterialTheme.colorScheme.surfaceVariant).padding(3.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp)
    ) {
        listOf(false to "编辑", true to "预览").forEach { (isPreview, label) ->
            val selected = preview == isPreview
            Surface(
                onClick = { onChange(isPreview) },
                modifier = Modifier.weight(1f).heightIn(min = 40.dp),
                shape = RoundedCornerShape(9.dp),
                color = if (selected) MaterialTheme.colorScheme.surface else MaterialTheme.colorScheme.surfaceVariant
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Text(label, color = if (selected) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant,
                        style = MaterialTheme.typography.labelLarge, fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal)
                }
            }
        }
    }
}

@Composable
private fun AgentDialog(
    boardId: String?,
    selectedIds: Set<String>,
    state: SagerUiState,
    model: SagerViewModel,
    onDismiss: () -> Unit,
    onShare: (String) -> Unit
) {
    var prompt by rememberSaveable { mutableStateOf("") }
    var response by rememberSaveable { mutableStateOf("") }
    var previewed by rememberSaveable { mutableStateOf(false) }
    var settingsOpen by rememberSaveable { mutableStateOf(false) }
    var externalAgentOpen by rememberSaveable { mutableStateOf(false) }
    var endpoint by rememberSaveable(state.agentConnection.endpoint) { mutableStateOf(state.agentConnection.endpoint) }
    var modelName by rememberSaveable(state.agentConnection.model) { mutableStateOf(state.agentConnection.model) }
    var apiKey by remember { mutableStateOf("") }
    var settingsError by remember { mutableStateOf<String?>(null) }
    val writableIds = remember(selectedIds) { mutableStateSetOf<String>().apply { addAll(selectedIds) } }
    val targetIds = writableIds.toSet()
    val selectedCards = remember(state.library, boardId, selectedIds) {
        val board = (state.library?.get("boards") as? JsonObject)?.get(boardId ?: "") as? JsonObject
        val cards = board?.get("cards") as? JsonArray ?: JsonArray(emptyList())
        cards.mapNotNull { it as? JsonObject }
            .filter { (it["id"] as? JsonPrimitive)?.contentOrNull in selectedIds }
    }
    val keyboard = LocalSoftwareKeyboardController.current

    LaunchedEffect(state.agentResponse, state.agentPreview) {
        if (state.agentResponse != null && state.agentPreview != null) {
            response = state.agentResponse
            previewed = true
            keyboard?.hide()
        }
    }
    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier.fillMaxWidth(0.94f).widthIn(max = 560.dp).heightIn(max = 760.dp).imePadding()
                .testTag("agent-dialog"),
            shape = RoundedCornerShape(24.dp),
            color = MaterialTheme.colorScheme.surface,
            tonalElevation = 8.dp
        ) {
            Column(
                Modifier.fillMaxWidth().navigationBarsPadding().verticalScroll(rememberScrollState()).padding(horizontal = 22.dp, vertical = 18.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("Agent", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.SemiBold)
                Text(
                    if (boardId == null) "打开画板，长按卡片选择内容，再交给 Agent。"
                    else "已选中 ${selectedIds.size} 张卡片。AI 会按卡片版本处理选中内容，修改前会先给你预览。",
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                if (selectedCards.isNotEmpty()) {
                    Text("参考材料与修改范围", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                    Text("关闭开关的卡片只提供上下文，Agent 不能修改。", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    selectedCards.forEach { card ->
                        val id = (card["id"] as? JsonPrimitive)?.contentOrNull ?: return@forEach
                        Row(
                            Modifier.fillMaxWidth().padding(vertical = 2.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text((card["title"] as? JsonPrimitive)?.contentOrNull ?: id, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(if (id in targetIds) "允许修改" else "仅供参考", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            Switch(
                                checked = id in targetIds,
                                enabled = !state.agentBusy && !previewed,
                                onCheckedChange = { checked -> if (checked) writableIds.add(id) else writableIds.remove(id) }
                            )
                        }
                    }
                }
                OutlinedTextField(prompt, { prompt = it }, modifier = Modifier.fillMaxWidth(), label = { Text("希望 Agent 帮你做什么？") }, minLines = 2)
                Button(
                    enabled = boardId != null && selectedIds.isNotEmpty() && targetIds.isNotEmpty() && state.agentConnection.hasApiKey && !state.agentBusy,
                    onClick = {
                        model.requestAgentEdit(boardId!!, selectedIds, targetIds, prompt)
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    if (state.agentBusy) {
                        CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                        Spacer(Modifier.width(10.dp))
                        Text("正在处理…")
                    } else {
                        Text("让 AI 修改")
                    }
                }
                if (state.agentConnection.hasApiKey) {
                    Text(
                        "已连接 " + state.agentConnection.model + " · " + state.agentConnection.endpoint,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                } else {
                    Text("连接自己的模型 API Key，即可在应用内直接处理选中内容。", style = MaterialTheme.typography.bodySmall)
                }
                TextButton(onClick = { settingsError = null; settingsOpen = true }) {
                    Text(if (state.agentConnection.hasApiKey) "API 设置" else "配置 API Key")
                }
                Text(
                        "API 用量由你填写的服务商计费。当前请求发送参考卡片、可修改范围和任务，不会上传整份资料库。",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                HorizontalDivider()
                TextButton(onClick = { externalAgentOpen = !externalAgentOpen }) {
                    Text(if (externalAgentOpen) "收起外部 Agent" else "交给其他 Agent")
                }
                if (externalAgentOpen) {
                    Text("通过系统分享发送选区；外部 Agent 返回 JSON 后，在这里粘贴并预览。", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    OutlinedButton(
                        enabled = boardId != null && selectedIds.isNotEmpty(),
                        onClick = {
                            val context = model.buildAgentContext(boardId!!, selectedIds, targetIds, prompt)
                            if (context != null) onShare(context)
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("分享选中内容") }
                    OutlinedTextField(
                        response,
                        { response = it; previewed = false },
                        modifier = Modifier.fillMaxWidth().height(180.dp),
                        label = { Text("粘贴外部 Agent 的 JSON 回复") },
                        placeholder = { Text("{ \"format\": \"sagernote.selection-edit\", … }") },
                        minLines = 5
                    )
                    Button(
                        enabled = boardId != null && selectedIds.isNotEmpty() && targetIds.isNotEmpty() && response.isNotBlank(),
                        onClick = {
                            previewed = model.previewAgentPatch(boardId!!, selectedIds, targetIds, response) != null
                            if (previewed) keyboard?.hide()
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("预览修改") }
                }
                state.message?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
                Spacer(Modifier.height(8.dp))
            }
        }
    }
    if (settingsOpen) {
        AlertDialog(
            onDismissRequest = { settingsOpen = false },
            title = { Text("连接模型 API") },
            text = {
                Column(
                    Modifier.fillMaxWidth().verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text("支持 OpenAI 兼容的 Chat Completions 接口。填写接口完整地址、模型名称和 API Key；只接受 HTTPS。")
                    OutlinedTextField(
                        endpoint,
                        { endpoint = it },
                        modifier = Modifier.fillMaxWidth(),
                        label = { Text("API 地址") },
                        placeholder = { Text("https://api.example.com/v1/chat/completions") },
                        singleLine = true
                    )
                    OutlinedTextField(
                        modelName,
                        { modelName = it },
                        modifier = Modifier.fillMaxWidth(),
                        label = { Text("模型名称") },
                        singleLine = true
                    )
                    OutlinedTextField(
                        apiKey,
                        { apiKey = it },
                        modifier = Modifier.fillMaxWidth(),
                        label = {
                            Text(when {
                                !state.agentConnection.hasApiKey -> "API Key"
                                endpoint.trim() != state.agentConnection.endpoint -> "新地址的 API Key"
                                else -> "替换 API Key（留空保留）"
                            })
                        },
                        visualTransformation = PasswordVisualTransformation(),
                        singleLine = true
                    )
                    Text(
                        "Key 使用 Android Keystore 加密后保存在本机，不进入 SagerNote 文件备份。点击「让 AI 修改」后，才会把选中卡片数据、相关类型说明、选区内连线和你的任务发送到此服务。整份资料库和媒体原件不会上传。",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    settingsError?.let { Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall) }
                }
            },
            confirmButton = {
                Button(onClick = {
                    settingsError = model.saveAgentConnection(endpoint, modelName, apiKey.takeIf(String::isNotBlank))
                    if (settingsError == null) {
                        apiKey = ""
                        settingsOpen = false
                    }
                }) { Text("保存") }
            },
            dismissButton = {
                Row {
                    if (state.agentConnection.hasApiKey) {
                        TextButton(onClick = {
                            model.clearAgentConnection()
                            endpoint = ""
                            modelName = ""
                            apiKey = ""
                            settingsOpen = false
                        }) { Text("移除 Key") }
                    }
                    TextButton(onClick = { settingsOpen = false }) { Text("取消") }
                }
            }
        )
    }
    if (state.agentPreview != null && previewed) {
        AlertDialog(
            onDismissRequest = { previewed = false },
            title = { Text("修改预览") },
            text = { Text(state.agentPreview) },
            confirmButton = {
                Button(onClick = { model.applyAgentPatch(boardId!!, selectedIds, targetIds, response); previewed = false }) {
                    Text(if (state.agentPreview?.startsWith("没有需要修改") == true) "完成" else "应用到画板")
                }
            },
            dismissButton = { TextButton(onClick = { previewed = false }) { Text("返回修改") } }
        )
    }
}

@Composable
private fun CreateDialog(
    kind: String,
    libraryId: String,
    boardId: String?,
    model: SagerViewModel,
    onDismiss: () -> Unit,
    onCreate: suspend (String, String) -> Boolean
) {
    val titleLabel = when (kind) { "folder" -> "文件夹名称"; "card" -> "卡片标题"; else -> "画板名称" }
    var title by rememberSaveable(kind) { mutableStateOf("") }
    var body by rememberSaveable(kind, stateSaver = TextFieldValue.Saver) { mutableStateOf(TextFieldValue()) }
    var preview by rememberSaveable(kind) { mutableStateOf(false) }
    var draftTouched by rememberSaveable(kind) { mutableStateOf(false) }
    var draftReady by rememberSaveable(kind) { mutableStateOf(false) }
    var draftRestored by rememberSaveable(kind) { mutableStateOf(false) }
    var draftMessage by rememberSaveable(kind) { mutableStateOf("") }
    var saving by rememberSaveable(kind) { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val isNewNote = kind == "card" && !boardId.isNullOrBlank()
    val draftId = remember(libraryId, boardId) { EditorDraftStore.stableId(libraryId, boardId.orEmpty(), null, "note") }
    LaunchedEffect(kind, draftId) {
        draftReady = false
        draftRestored = false
        draftMessage = ""
        if (isNewNote) {
            runCatching { model.loadEditorDraft(draftId) }
                .onSuccess { draft ->
                    if (!draftTouched && draft != null && draft.cardId == null && draft.baseRev == 0L && draft.content.kind == "note") {
                        title = draft.content.title
                        body = TextFieldValue(draft.content.body)
                        draftRestored = true
                        draftMessage = "已恢复未保存的草稿。"
                    }
                }
                .onFailure { draftMessage = "草稿暂时无法读取；原文件仍保留。" }
        }
        draftReady = true
    }
    fun markDraftTouched() {
        draftTouched = true
        draftMessage = "正在保存到本机…"
    }
    fun makeDraft(draftTitle: String = title, draftBody: String = body.text) = EditorDraft(
        libraryId = libraryId,
        boardId = boardId.orEmpty(),
        cardId = null,
        draftId = draftId,
        baseRev = 0,
        savedAt = System.currentTimeMillis(),
        content = EditorDraftContent(kind = "note", title = draftTitle, body = draftBody)
    )
    SaveDraftOnBackground(
        onBackground = {
            if (isNewNote && draftReady && draftTouched) {
                // Keep lifecycle callbacks free of Compose state updates while stopping.
                runCatching { model.saveEditorDraftImmediately(makeDraft()) }
                    .exceptionOrNull()?.let { "草稿暂未安全保存。请返回应用后重试。" }
            } else null
        },
        onResume = { draftMessage = it }
    )
    LaunchedEffect(isNewNote, draftReady, draftId) {
        if (!isNewNote || !draftReady) return@LaunchedEffect
        snapshotFlow { if (draftTouched) title to body.text else null }
            .distinctUntilChanged()
            .collectLatest { snapshot ->
                if (snapshot == null) return@collectLatest
                kotlinx.coroutines.delay(250)
                val (draftTitle, draftBody) = snapshot
                fun snapshotIsCurrent() = draftTouched && title == draftTitle && body.text == draftBody
                try {
                    model.saveEditorDraft(makeDraft(draftTitle, draftBody))
                    if (snapshotIsCurrent()) draftMessage = "草稿已保存到本机。"
                } catch (cancelled: CancellationException) {
                    throw cancelled
                } catch (_: Exception) {
                    if (snapshotIsCurrent()) draftMessage = "草稿暂未安全保存。请保持编辑器打开后重试。"
                }
            }
    }
    fun dismissWithRecovery() {
        scope.launch {
            if (isNewNote && draftTouched) {
                val saved = runCatching { model.saveEditorDraft(makeDraft()) }.isSuccess
                if (!saved) { draftMessage = "草稿暂未安全保存，编辑器仍保持打开。"; return@launch }
            }
            onDismiss()
        }
    }
    // AlertDialog back handling varies with the IME and Android version; route it explicitly
    // through the same save-before-close behavior used by the visible Cancel action.
    BackHandler(enabled = true, onBack = ::dismissWithRecovery)
    AlertDialog(
        onDismissRequest = ::dismissWithRecovery,
        title = { Text(when (kind) { "folder" -> "新建文件夹"; "card" -> "添加卡片"; else -> "新建画板" }) },
        text = {
            Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState())) {
                OutlinedTextField(title, { title = it; if (isNewNote) markDraftTouched() }, label = { Text(titleLabel) }, singleLine = true, modifier = Modifier.fillMaxWidth())
                if (kind == "card") {
                    MarkdownModeSwitch(preview, { preview = it }, Modifier.padding(vertical = 6.dp))
                    if (preview) MarkdownPreview(body.text)
                    else MarkdownComposer(body, { body = it; markDraftTouched() })
                    val visibleDraftMessage = if (draftRestored && !draftTouched) "已恢复未保存的草稿。" else draftMessage
                    if (visibleDraftMessage.isNotBlank()) Text(visibleDraftMessage, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        },
        confirmButton = {
            TextButton(
                enabled = !saving && title.isNotBlank(),
                onClick = {
                    scope.launch {
                        saving = true
                        try {
                            if (isNewNote && draftTouched) model.saveEditorDraft(makeDraft())
                            if (onCreate(title, body.text)) {
                                if (isNewNote) runCatching { model.clearEditorDraft(draftId) }
                                title = ""
                                body = TextFieldValue()
                                preview = false
                                draftTouched = false
                                draftRestored = false
                                draftMessage = ""
                                onDismiss()
                            } else draftMessage = "保存失败，草稿仍保留在本机。请检查存储后重试。"
                        } catch (_: Exception) {
                            draftMessage = "保存失败，草稿仍保留在本机。请检查存储后重试。"
                        } finally { saving = false }
                    }
                }
            ) { Text(if (saving) "保存中" else "创建") }
        },
        dismissButton = { TextButton(onClick = ::dismissWithRecovery) { Text("取消") } }
    )
}

@Composable
private fun NoticeBanner(message: String, onDismiss: (() -> Unit)? = null) {
    Surface(color = MaterialTheme.colorScheme.secondaryContainer, modifier = Modifier.fillMaxWidth()) {
        Row(Modifier.padding(horizontal = 18.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(message, Modifier.weight(1f), style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSecondaryContainer)
            if (onDismiss != null) TextButton(onClick = onDismiss) { Text("知道了") }
        }
    }
}

@Composable
private fun EmptyState(title: String, detail: String) {
    Column(
        Modifier.fillMaxSize().padding(horizontal = 34.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Box(Modifier.size(58.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primary.copy(alpha = 0.10f)), contentAlignment = Alignment.Center) {
            Text("S", color = MaterialTheme.colorScheme.primary, fontSize = 25.sp, fontWeight = FontWeight.SemiBold)
        }
        Spacer(Modifier.height(18.dp))
        Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(7.dp))
        Text(detail, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

@Composable
private fun ErrorScreen(message: String) {
    Column(Modifier.fillMaxSize().padding(28.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
        Text("無法打开资料库", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.SemiBold)
        Spacer(Modifier.height(10.dp))
        Text(message, color = MaterialTheme.colorScheme.error)
    }
}

private fun contentDisplayName(context: android.content.Context, uri: Uri): String {
    val fallback = uri.lastPathSegment?.substringAfterLast('/')?.takeIf(String::isNotBlank) ?: "attachment.bin"
    return runCatching {
        context.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cursor ->
            val index = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
            if (cursor.moveToFirst() && index >= 0) cursor.getString(index) else fallback
        } ?: fallback
    }.getOrDefault(fallback)
}

private fun kindName(kind: String): String = when (kind) {
    "note" -> "笔记"
    "result" -> "结论"
    "summary" -> "摘要"
    "image" -> "图片"
    "audio" -> "语音"
    "video" -> "视频"
    "file" -> "文件"
    "link" -> "链接"
    "custom" -> "自定义"
    else -> kind
}

private fun metadataName(key: String): String = when (key) {
    "filename" -> "文件"
    "anchor" -> "时间点"
    "duration" -> "时长"
    "url" -> "链接"
    "sampleStatus" -> "状态"
    "type" -> "类型"
    else -> key
}

private fun markdownExcerpt(value: String): String = value.lines().map { it.trim() }.filter { it.isNotBlank() }
    .joinToString(" ") { it.removePrefix("#").removePrefix("-").trim().replace("**", "").replace("`", "") }

private fun readBackupText(input: InputStream): String {
    val limit = 128L * 1024 * 1024
    val output = ByteArrayOutputStream()
    val buffer = ByteArray(16 * 1024)
    while (true) {
        val count = input.read(buffer)
        if (count < 0) break
        if (count == 0) {
            val next = input.read()
            if (next < 0) break
            require(output.size().toLong() < limit) { "JSON 备份超过 128 MiB，未恢复资料库。" }
            output.write(next)
            continue
        }
        require(output.size().toLong() + count <= limit) { "JSON 备份超过 128 MiB，未恢复资料库。" }
        output.write(buffer, 0, count)
    }
    return String(output.toByteArray(), Charsets.UTF_8)
}

private fun JsonObject.string(key: String): String = this[key].asTextOrNull().orEmpty()
private fun JsonObject.stringOrNull(key: String): String? = this[key].asTextOrNull()
private fun JsonObject.number(key: String): Long = (this[key] as? JsonPrimitive)?.longOrNull ?: 1L
private fun JsonObject.array(key: String): JsonArray = this[key] as? JsonArray ?: JsonArray(emptyList())
private fun JsonObject.objectAtPath(vararg keys: String): JsonObject {
    var value: JsonElement? = this
    keys.forEach { key -> value = (value as? JsonObject)?.get(key) }
    return value as? JsonObject ?: JsonObject(emptyMap())
}
private fun JsonElement?.asTextOrNull(): String? = when (this) {
    is JsonPrimitive -> if (isString) contentOrNull else null
    else -> null
}
