package com.sagernote.android.domain

import java.time.Instant
import java.util.UUID
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.intOrNull
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.longOrNull

/** Versioned JSON boundary shared conceptually with packages/contracts and packages/canvas. */
object LibraryDocument {
    private val codec = Json { prettyPrint = true; explicitNulls = false }
    private val entryKinds = setOf("folder", "canvas", "document", "file")
    private val cardKinds = setOf("note", "result", "summary", "image", "audio", "video", "file", "link", "custom")

    fun parse(raw: String): JsonObject {
        val root = codec.parseToJsonElement(raw) as? JsonObject ?: error("资料库文件必须是 JSON 对象。")
        val state = when (root["format"]?.stringOrNull()) {
            "sagernote.library" -> {
                require(root["version"]?.intOrNull() == 1) { "不支持这个资料库备份版本。" }
                root.objectAt("state")
            }
            "sagernote.canvas" -> canvasAsLibrary(root)
            null -> root
            else -> error("无法识别这个 SagerNote 文件。")
        }
        val normalized = normalize(state)
        require(!containsSidecarAssets(normalized)) { "这份资料库包含独立附件，请选择 .sager.bundle 完整备份。" }
        return normalized
    }

    fun parsePatch(raw: String): JsonObject = codec.parseToJsonElement(raw) as? JsonObject
        ?: error("Agent 返回内容必须是 JSON 对象。")

    fun parseBackup(raw: String, allowSidecarAssets: Boolean = false): JsonObject {
        val root = codec.parseToJsonElement(raw) as? JsonObject ?: error("备份文件必须是 JSON 对象。")
        require(root["format"]?.stringOrNull() == "sagernote.library" && root["version"]?.intOrNull() == 1) {
            "这里只能恢复完整的 SagerNote 资料库备份。"
        }
        val normalized = normalize(root.objectAt("state"))
        require(allowSidecarAssets || !containsSidecarAssets(normalized)) {
            "这份备份包含独立附件，请选择 .sager.bundle 完整备份。"
        }
        return normalized
    }

    fun backup(state: JsonObject): String {
        val valid = normalize(state)
        require(!containsSidecarAssets(valid)) { "资料库包含独立附件，请导出 .sager.bundle 完整备份。" }
        return encodeSnapshot(valid)
    }

    /** Internal on-device snapshot. Sidecar metadata points only to content-addressed private files. */
    fun storageSnapshot(state: JsonObject): String = encodeSnapshot(normalize(state))

    private fun encodeSnapshot(valid: JsonObject): String {
        return codec.encodeToString(
            JsonObject.serializer(),
            jsonObject(
                "format" to s("sagernote.library"),
                "version" to n(1),
                "savedAt" to s(Instant.now().toString()),
                "state" to valid
            )
        )
    }

    fun normalize(input: JsonObject): JsonObject {
        val stateVersion = input["version"]?.intOrNull() ?: error("资料库缺少格式版本。")
        require(stateVersion in 1..2) { "此资料库由更新版本创建，请先升级 SagerNote。" }
        val boards = input.objectAt("boards")
        require(boards.isNotEmpty()) { "资料库中没有画板。" }

        var normalizedBoards = boards
        for ((id, originalBoard) in boards) {
            val board = originalBoard as? JsonObject ?: error("画板 $id 的数据格式无效。")
            normalizedBoards = normalizedBoards.with(id, normalizeBoard(board))
        }

        val originalLibrary = input["library"] as? JsonObject
        require((originalLibrary?.get("version")?.intOrNull() ?: 1) <= 1) { "此资料库使用了更新的目录格式，请先升级 SagerNote。" }
        val entries = originalLibrary?.get("entries") as? JsonObject ?: JsonObject(
            normalizedBoards.mapValues { (id, value) ->
                val title = (value as JsonObject)["title"]?.stringOrNull().orEmpty().ifBlank { "未命名画板" }
                jsonObject(
                    "id" to s(id), "kind" to s("canvas"), "name" to s(title),
                    "parent" to JsonNull, "tags" to JsonArray(emptyList())
                )
            }
        )
        val library = if (originalLibrary == null) {
            jsonObject("version" to n(1), "rev" to n(1), "entries" to entries, "id" to s(newId("r")))
        } else originalLibrary.with("version", n(1)).with("entries", entries)

        val currentId = input["current"]?.stringOrNull()
            ?.takeIf { normalizedBoards.containsKey(it) }
            ?: normalizedBoards.keys.first()
        val normalized = input
            .with("version", n(2))
            .with("current", s(currentId))
            .with("boards", normalizedBoards)
            .with("library", library)
        validate(normalized)
        return normalized
    }

    fun validate(state: JsonObject) {
        val boards = state.objectAt("boards")
        val library = state.objectAt("library")
        require(state["version"]?.intOrNull() == 2) { "资料库格式版本无效。" }
        require(library["version"]?.intOrNull() == 1) { "目录格式版本无效。" }
        require((library["rev"]?.longOrNull() ?: 0) > 0) { "目录版本号无效。" }
        val entries = library.objectAt("entries")
        require(boards.isNotEmpty() && entries.isNotEmpty()) { "资料库不能为空。" }
        require(boards.keys.all { entries[it] != null }) { "画板和目录条目不匹配。" }

        for ((id, entryElement) in entries) {
            checkId(id)
            val entry = entryElement as? JsonObject ?: error("目录条目 $id 无效。")
            require(entry["id"]?.stringOrNull() == id) { "目录条目标识不匹配。" }
            val kind = entry["kind"]?.stringOrNull() ?: error("目录条目类型缺失。")
            require(kind in entryKinds) { "不支持目录条目类型：$kind。" }
            require(!entry["name"]?.stringOrNull().isNullOrBlank()) { "目录名称不能为空。" }
            val parent = entry["parent"]
            if (parent != null && parent != JsonNull) {
                val parentId = parent.stringOrNull() ?: error("上级文件夹格式无效。")
                require(entries.objectAt(parentId)["kind"]?.stringOrNull() == "folder") { "上级文件夹不存在。" }
            }
            val ancestry = mutableSetOf<String>()
            var cursor: JsonObject? = entry
            while (cursor != null) {
                val cursorId = cursor.stringAt("id")
                require(ancestry.add(cursorId)) { "文件夹不能移动到自己的下级目录。" }
                val parentId = cursor["parent"]?.stringOrNull()
                cursor = parentId?.let { entries.objectAt(it) }
            }
            if (kind == "folder") require(boards[id] == null) { "文件夹不能同时是画板。" }
            else require(boards[id] is JsonObject) { "目录中找不到画板内容。" }
            if (kind == "document" || kind == "file") {
                val board = boards.objectAt(id)
                val primary = entry.stringAt("primary")
                require(board.arrayAt("cards").any { (it as? JsonObject)?.get("id")?.stringOrNull() == primary }) {
                    "资料缺少正文或原件卡片。"
                }
            }
        }
        val currentId = state.stringAt("current")
        require(boards[currentId] is JsonObject) { "当前画板不存在。" }
        for ((id, board) in boards) validateBoard(id, board as JsonObject)
    }

    fun createBoard(state: JsonObject, titleInput: String, parent: String? = null): Pair<JsonObject, String> {
        val title = cleanTitle(titleInput)
        val id = uniqueId(state.objectAt("library").objectAt("entries"))
        val board = jsonObject(
            "title" to s(title), "next" to n(1), "activity" to JsonArray(emptyList()),
            "cards" to JsonArray(emptyList()), "layout" to JsonObject(emptyMap()),
            "assets" to JsonObject(emptyMap()), "types" to JsonObject(emptyMap()),
            "flow" to jsonObject("rev" to n(1), "order" to JsonArray(emptyList()), "links" to JsonArray(emptyList()))
        )
        val entry = jsonObject(
            "id" to s(id), "kind" to s("canvas"), "name" to s(title),
            "parent" to (parent?.let(::s) ?: JsonNull), "tags" to JsonArray(emptyList())
        )
        val boards = state.objectAt("boards").with(id, board)
        val library = state.objectAt("library")
            .with("rev", n((state.objectAt("library")["rev"]?.longOrNull() ?: 1L) + 1))
            .with("entries", state.objectAt("library").objectAt("entries").with(id, entry))
        val next = state.with("current", s(id)).with("boards", boards).with("library", library)
        validate(next)
        return next to id
    }

    fun createFolder(state: JsonObject, titleInput: String, parent: String? = null): JsonObject {
        val title = cleanTitle(titleInput)
        val entries = state.objectAt("library").objectAt("entries")
        if (parent != null) require(entries.objectAt(parent)["kind"]?.stringOrNull() == "folder") { "請選擇有效文件夾。" }
        val id = uniqueId(entries)
        val entry = jsonObject(
            "id" to s(id), "kind" to s("folder"), "name" to s(title),
            "parent" to (parent?.let(::s) ?: JsonNull), "tags" to JsonArray(emptyList())
        )
        val library = state.objectAt("library")
            .with("rev", n((state.objectAt("library")["rev"]?.longOrNull() ?: 1L) + 1))
            .with("entries", entries.with(id, entry))
        val next = state.with("library", library)
        validate(next)
        return next
    }

    fun addCard(state: JsonObject, boardId: String, titleInput: String, body: String): Pair<JsonObject, String> {
        val title = cleanTitle(titleInput)
        require(body.length <= 18_000) { "正文不能超过 18,000 个字符。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val cards = board.arrayAt("cards")
        val id = "n_${UUID.randomUUID().toString().replace("-", "").take(20)}"
        val card = jsonObject("id" to s(id), "rev" to n(1), "kind" to s("note"), "title" to s(title), "body" to s(body))
        val nextOrder = board.objectAt("flow").arrayAt("order") + s(id)
        val flow = board.objectAt("flow").with("rev", n((board.objectAt("flow")["rev"]?.longOrNull() ?: 1L) + 1)).with("order", JsonArray(nextOrder))
        val nextBoard = board.with("cards", JsonArray(cards + card)).with("flow", flow)
        val next = state.with("boards", state.objectAt("boards").with(boardId, nextBoard))
        validate(next)
        return next to id
    }

    fun addMedia(
        state: JsonObject,
        boardId: String,
        titleInput: String,
        kind: String,
        filename: String,
        dataUrl: String
    ): Pair<JsonObject, String> {
        require(dataUrl.matches(Regex("(?i)^data:[^,\\r\\n]+;base64,[A-Za-z0-9+/]*={0,2}$"))) { "附件数据格式无效。" }
        return addMediaAsset(
            state, boardId, titleInput, kind, filename,
            jsonObject("filename" to s(filename), "dataUrl" to s(dataUrl))
        )
    }

    fun addSidecarMedia(
        state: JsonObject,
        boardId: String,
        titleInput: String,
        kind: String,
        filename: String,
        mimeType: String,
        byteSize: Long,
        sha256: String
    ): Pair<JsonObject, String> {
        require(byteSize > 0) { "空附件不能保存为侧车文件。" }
        require(mimeType.matches(Regex("^[A-Za-z0-9][A-Za-z0-9.+-]*/[A-Za-z0-9][A-Za-z0-9.+-]*$"))) { "附件 MIME 类型无效。" }
        require(sha256.matches(Regex("^[a-f0-9]{64}$"))) { "附件摘要格式无效。" }
        return addMediaAsset(
            state, boardId, titleInput, kind, filename,
            jsonObject(
                "filename" to s(filename),
                "storage" to s("sidecar"),
                "mimeType" to s(mimeType),
                "byteSize" to n(byteSize),
                "sha256" to s(sha256)
            )
        )
    }

    private fun addMediaAsset(
        state: JsonObject,
        boardId: String,
        titleInput: String,
        kind: String,
        filename: String,
        asset: JsonObject
    ): Pair<JsonObject, String> {
        val title = cleanTitle(titleInput)
        require(kind in setOf("image", "audio", "video", "file")) { "不支持这种附件类型。" }
        require(filename.isNotBlank() && filename.length <= 180) { "附件文件名无效。" }
        val boards = state.objectAt("boards")
        val board = boards.objectAt(boardId)
        val id = newId("n")
        val card = jsonObject(
            "id" to s(id), "rev" to n(1), "kind" to s(kind), "title" to s(title),
            "assetId" to s(id), "filename" to s(filename)
        )
        val cards = board.arrayAt("cards") + card
        val assets = board.objectAt("assets").with(id, asset)
        val flow = board.objectAt("flow")
            .with("rev", n((board.objectAt("flow")["rev"]?.longOrNull() ?: 1L) + 1))
            .with("order", JsonArray(board.objectAt("flow").arrayAt("order") + s(id)))
        val nextBoard = board.with("cards", JsonArray(cards)).with("assets", assets).with("flow", flow)
        val next = state.with("boards", boards.with(boardId, nextBoard))
        validate(next)
        return next to id
    }

    fun editCard(state: JsonObject, boardId: String, cardId: String, expectedRev: Long, titleInput: String, body: String): JsonObject {
        val title = cleanTitle(titleInput)
        require(body.length <= 18_000) { "正文不能超过 18,000 个字符。" }
        val boards = state.objectAt("boards")
        val board = boards.objectAt(boardId)
        val cards = board.arrayAt("cards").map { raw ->
            val card = raw as JsonObject
            if (card.stringAt("id") != cardId) card else {
                require(card["rev"]?.longOrNull() == expectedRev) { "卡片已更新，请重新打开后再编辑。" }
                card.with("title", s(title)).with("body", s(body)).with("rev", n(expectedRev + 1))
            }
        }
        require(cards.any { it.stringAt("id") == cardId }) { "找不到这张卡片。" }
        var nextBoard = board.with("cards", JsonArray(cards))
        var nextLibrary = state.objectAt("library")
        val entry = nextLibrary.objectAt("entries")[boardId] as? JsonObject
        if (entry != null && entry["kind"]?.stringOrNull() in setOf("document", "file") && entry["primary"]?.stringOrNull() == cardId) {
            nextBoard = nextBoard.with("title", s(title))
            nextLibrary = nextLibrary
                .with("rev", n((nextLibrary["rev"]?.longOrNull() ?: 1L) + 1))
                .with("entries", nextLibrary.objectAt("entries").with(boardId, entry.with("name", s(title))))
        }
        val next = state.with("boards", boards.with(boardId, nextBoard)).with("library", nextLibrary)
        validate(next)
        return next
    }

    fun editCustomCard(
        state: JsonObject,
        boardId: String,
        cardId: String,
        expectedRev: Long,
        titleInput: String,
        body: String,
        values: JsonObject
    ): JsonObject {
        val title = cleanTitle(titleInput)
        require(body.length <= 18_000) { "正文不能超过 18,000 个字符。" }
        val boards = state.objectAt("boards")
        val board = boards.objectAt(boardId)
        var found = false
        val cards = board.arrayAt("cards").map { raw ->
            val card = raw as JsonObject
            if (card.stringAt("id") != cardId) card else {
                found = true
                require(card["rev"]?.longOrNull() == expectedRev) { "卡片已更新，请重新打开后再编辑。" }
                require(card["kind"]?.stringOrNull() == "custom") { "只有自定义卡片可以编辑字段。" }
                card.with("title", s(title)).with("body", s(body)).with("values", values).with("rev", n(expectedRev + 1))
            }
        }
        require(found) { "找不到这张卡片。" }
        var nextBoard = board.with("cards", JsonArray(cards))
        var nextLibrary = state.objectAt("library")
        val entry = nextLibrary.objectAt("entries")[boardId] as? JsonObject
        if (entry != null && entry["kind"]?.stringOrNull() in setOf("document", "file") && entry["primary"]?.stringOrNull() == cardId) {
            nextBoard = nextBoard.with("title", s(title))
            nextLibrary = nextLibrary
                .with("rev", n((nextLibrary["rev"]?.longOrNull() ?: 1L) + 1))
                .with("entries", nextLibrary.objectAt("entries").with(boardId, entry.with("name", s(title))))
        }
        val next = state.with("boards", boards.with(boardId, nextBoard)).with("library", nextLibrary)
        validate(next)
        return next
    }

    fun moveCard(state: JsonObject, boardId: String, cardId: String, delta: Int): JsonObject {
        require(delta == -1 || delta == 1) { "只支持向前或向后移动一格。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val flow = board.objectAt("flow")
        val order = flow.arrayAt("order").map { it.stringOrNull() ?: error("流程顺序无效。") }.toMutableList()
        val from = order.indexOf(cardId)
        require(from >= 0) { "找不到这张卡片。" }
        val to = (from + delta).coerceIn(0, order.lastIndex)
        if (to == from) return state
        val moved = order.removeAt(from)
        order.add(to, moved)
        val links = flow.arrayAt("links")
        val candidate = flow.with("rev", n((flow["rev"]?.longOrNull() ?: 1L) + 1)).with("order", JsonArray(order.map(::s)))
        val nextBoard = board.with("flow", candidate)
        val next = state.with("boards", state.objectAt("boards").with(boardId, nextBoard))
        validate(next) // Reject a manual move that would violate an AI-created dependency edge.
        return next
    }

    fun agentContext(state: JsonObject, boardId: String, selectedIds: Set<String>, prompt: String): String {
        require(selectedIds.isNotEmpty()) { "先长按卡片选择要交给 Agent 的内容。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val flow = board.objectAt("flow")
        val cardsById = board.arrayAt("cards").map { it as JsonObject }.associateBy { it.stringAt("id") }
        val ids = flow.arrayAt("order").map { it.stringOrNull() ?: "" }.filter(selectedIds::contains)
        require(ids.size == selectedIds.size) { "选中的卡片已变化，请重新选择。" }
        val cards = JsonArray(ids.map { cardsById.getValue(it) })
        val links = JsonArray(flow.arrayAt("links").filter { edge ->
            val link = edge as JsonObject
            link["from"]?.stringOrNull() in selectedIds && link["to"]?.stringOrNull() in selectedIds
        })
        val typeKeys = ids.mapNotNull { cardsById[it]?.get("type")?.stringOrNull() }.toSet()
        val types = board.objectAt("types").filterKeys { it in typeKeys }
        val context = jsonObject(
            "format" to s("sagernote.selection"), "version" to n(1), "board_id" to s(boardId),
            "board_title" to s(board.stringAt("title")), "prompt" to s(prompt.take(2400)),
            "flow_rev" to n(flow.longAt("rev")), "card_count" to n(cards.size),
            "cards" to cards, "targets" to JsonArray(ids.map(::s)), "links" to links,
            "types" to JsonObject(types),
            "instruction" to s("请仅基于已选卡片修改。返回 sagernote.selection-edit v1 JSON，changes 中使用卡片 id、当前 rev，以及 title、text 或 values。不要改动未选卡片。")
        )
        return codec.encodeToString(JsonObject.serializer(), context)
    }

    fun previewAgentPatch(state: JsonObject, boardId: String, selectedIds: Set<String>, rawPatch: String): Pair<JsonObject, String> {
        val patch = parsePatch(rawPatch)
        require(patch.keys.all { it in setOf("format", "version", "board_id", "changes", "flow") }) { "修改文件包含未知欄位。" }
        require(patch["format"]?.stringOrNull() == "sagernote.selection-edit" && patch["version"]?.intOrNull() == 1) {
            "只支持 sagernote.selection-edit v1。"
        }
        require(patch["board_id"]?.stringOrNull() == boardId) { "这份修改属于另一张画板。" }
        require(patch["changes"] != null || patch["flow"] != null) { "没有找到要应用的修改。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val boardEntry = state.objectAt("library").objectAt("entries").objectAt(boardId)
        val cards = board.arrayAt("cards").map { it as JsonObject }.associateBy { it.stringAt("id") }.toMutableMap()
        var edits = 0
        val seen = mutableSetOf<String>()
        val changes = patch["changes"] as? JsonArray ?: JsonArray(emptyList())
        for (element in changes) {
            val change = element as? JsonObject ?: error("卡片修改格式无效。")
            require(change.keys.all { it in setOf("id", "rev", "title", "text", "values") }) { "卡片修改包含未知欄位。" }
            val id = change["id"]?.stringOrNull() ?: error("修改缺少卡片 ID。")
            require(id in selectedIds && seen.add(id)) { "Agent 修改了未选中的卡片，或重复修改同一卡片。" }
            val current = cards[id] ?: error("卡片 $id 已不存在。")
            require(change["rev"]?.longOrNull() == current["rev"]?.longOrNull()) { "卡片已被其他操作更新，请重新选择并发送。" }
            require(change.keys.any { it in setOf("title", "text", "values") }) { "修改中没有标题、正文或自定义字段。" }
            var next = current
            change["title"]?.let {
                val title = it.stringOrNull() ?: error("标题必须是文字。")
                val clean = cleanTitle(title)
                if (boardEntry["kind"]?.stringOrNull() in setOf("document", "file") &&
                    boardEntry["primary"]?.stringOrNull() == id && clean != current.stringAt("title")) {
                    error("这张卡片是文档主标题，请从资料库重命名。")
                }
                next = next.with("title", s(clean))
            }
            change["text"]?.let {
                val text = it.stringOrNull() ?: error("正文必须是 Markdown 文字。")
                require(text.length <= 18_000) { "正文不能超过 18,000 个字符。" }
                next = next.with("body", s(text))
            }
            change["values"]?.let {
                require(current["kind"]?.stringOrNull() == "custom" && it is JsonObject) { "只有自定义卡片可以更新 values。" }
                next = next.with("values", it)
            }
            if (next != current) {
                cards[id] = next.with("rev", n((current["rev"]?.longOrNull() ?: 1L) + 1))
                edits++
            }
        }
        var nextFlow = board.objectAt("flow")
        patch["flow"]?.let { rawFlow ->
            val requestFlow = rawFlow as? JsonObject ?: error("顺序或连线格式无效。")
            require(requestFlow.keys.all { it in setOf("rev", "order", "links") }) { "流程修改包含未知欄位。" }
            require(requestFlow["rev"]?.longOrNull() == nextFlow["rev"]?.longOrNull()) { "画板顺序或连线已更新，请重新选择。" }
            requestFlow["order"]?.let { rawOrder ->
                val selectedOrder = (rawOrder as? JsonArray)?.map { it.stringOrNull() ?: error("流程顺序无效。") }
                    ?: error("流程顺序无效。")
                require(selectedOrder.size == selectedIds.size && selectedOrder.toSet() == selectedIds) { "新顺序须包含全部选中的卡片。" }
                var index = 0
                val order = nextFlow.arrayAt("order").map { item ->
                    val id = item.stringOrNull() ?: error("流程顺序无效。")
                    if (id in selectedIds) selectedOrder[index++] else id
                }
                nextFlow = nextFlow.with("order", JsonArray(order.map(::s)))
                edits++
            }
            requestFlow["links"]?.let { rawLinks ->
                val selectedLinks = rawLinks as? JsonArray ?: error("关联格式无效。")
                require(selectedLinks.all { link ->
                    val item = link as? JsonObject ?: return@all false
                    item.keys == setOf("from", "to") && item["from"]?.stringOrNull() in selectedIds && item["to"]?.stringOrNull() in selectedIds
                }) { "只能调整选中卡片之间的连线。" }
                val outside = nextFlow.arrayAt("links").filter { edge ->
                    val item = edge as JsonObject
                    item["from"]?.stringOrNull() !in selectedIds || item["to"]?.stringOrNull() !in selectedIds
                }
                nextFlow = nextFlow.with("links", JsonArray(outside + selectedLinks))
                edits++
            }
            require(requestFlow["order"] != null || requestFlow["links"] != null) { "流程修改为空。" }
        }
        if (edits == 0) error("修改内容与当前卡片相同。")
        if (patch["flow"] != null) nextFlow = nextFlow.with("rev", n((nextFlow["rev"]?.longOrNull() ?: 1L) + 1))
        val nextBoard = board.with("cards", JsonArray(nextFlow.arrayAt("order").map { id -> cards[id.stringOrNull()]!! }))
            .with("flow", nextFlow)
        val nextState = state.with("boards", state.objectAt("boards").with(boardId, nextBoard))
        validate(nextState)
        return nextState to "$edits 项修改已就绪，原内容仍可从恢复备份中找回。"
    }

    private fun normalizeBoard(input: JsonObject): JsonObject {
        var board = input
        val cards = (input["cards"] as? JsonArray)?.map { raw ->
            val card = raw as? JsonObject ?: error("画板中有格式无效的卡片。")
            if (card["rev"] == null) card.with("rev", n(1)) else card
        } ?: error("画板缺少卡片列表。")
        if (input["flow"] == null) {
            val ids = cards.map { it.stringAt("id") }
            val known = ids.toSet()
            val links = cards.flatMap { card ->
                val to = card.stringAt("id")
                (card["refs"] as? JsonArray).orEmpty().mapNotNull { rawRef ->
                    val from = (rawRef as? JsonObject)?.get("id")?.stringOrNull()
                    if (from != null && from in known && from != to) jsonObject("from" to s(from), "to" to s(to)) else null
                }
            }.distinctBy { "${it["from"]}:${it["to"]}" }
            board = board.with("flow", jsonObject("rev" to n(1), "order" to JsonArray(ids.map(::s)), "links" to JsonArray(links)))
        }
        if (board["title"] == null) board = board.with("title", s("未命名画板"))
        if (board["next"] == null) board = board.with("next", n(cards.size + 1))
        if (board["activity"] == null) board = board.with("activity", JsonArray(emptyList()))
        if (board["layout"] == null) board = board.with("layout", JsonObject(emptyMap()))
        if (board["assets"] == null) board = board.with("assets", JsonObject(emptyMap()))
        if (board["types"] == null) board = board.with("types", JsonObject(emptyMap()))
        return board.with("cards", JsonArray(cards))
    }

    private fun canvasAsLibrary(root: JsonObject): JsonObject {
        val version = root["version"]?.intOrNull() ?: error("画板文件缺少版本。")
        require(version in 1..2) { "此画板由更新版本创建，请先升级 SagerNote。" }
        val board = normalizeBoard(root.objectAt("board"))
        val id = newId("imported")
        val title = board["title"]?.stringOrNull().orEmpty().ifBlank { "导入的画板" }
        val entry = jsonObject("id" to s(id), "kind" to s("canvas"), "name" to s(title), "parent" to JsonNull, "tags" to JsonArray(emptyList()))
        return jsonObject(
            "version" to n(2), "current" to s(id), "boards" to jsonObject(id to board),
            "library" to jsonObject("version" to n(1), "rev" to n(1), "id" to s(newId("r")), "entries" to jsonObject(id to entry))
        )
    }

    private fun validateBoard(id: String, board: JsonObject) {
        require(board["title"]?.stringOrNull()?.isNotBlank() == true) { "画板 $id 缺少标题。" }
        val cards = board.arrayAt("cards")
        val cardMap = linkedMapOf<String, JsonObject>()
        for (raw in cards) {
            val card = raw as? JsonObject ?: error("画板 $id 中有无效卡片。")
            val cardId = card.stringAt("id")
            checkId(cardId)
            require(cardMap.put(cardId, card) == null) { "画板 $id 中有重复卡片。" }
            require((card["rev"]?.longOrNull() ?: 0) > 0) { "卡片版本号无效。" }
            require(card["kind"]?.stringOrNull() in cardKinds) { "卡片类型不受支持。" }
            require(card["title"]?.stringOrNull() != null) { "卡片缺少标题。" }
            require(card["body"] == null || card["body"]?.stringOrNull() != null) { "Markdown 正文格式无效。" }
            if (card["kind"]?.stringOrNull() == "custom") require(card["type"]?.stringOrNull() != null && card["values"] is JsonObject) { "自定义卡片缺少类型或字段。" }
        }
        val flow = board.objectAt("flow")
        require((flow["rev"]?.longOrNull() ?: 0) > 0) { "流程版本号无效。" }
        val order = flow.arrayAt("order").map { it.stringOrNull() ?: error("流程顺序无效。") }
        require(order.size == cardMap.size && order.toSet() == cardMap.keys) { "流程顺序必须包含每张卡片一次。" }
        val position = order.withIndex().associate { it.value to it.index }
        val seenLinks = mutableSetOf<String>()
        for (raw in flow.arrayAt("links")) {
            val link = raw as? JsonObject ?: error("卡片关联格式无效。")
            val from = link["from"]?.stringOrNull() ?: error("卡片关联缺少起点。")
            val to = link["to"]?.stringOrNull() ?: error("卡片关联缺少终点。")
            require(from in cardMap && to in cardMap && from != to) { "卡片关联指向了无效卡片。" }
            require(seenLinks.add("$from>$to")) { "画板中有重复连线。" }
            require(position.getValue(from) < position.getValue(to)) { "流程顺序与卡片关联冲突或形成循环。" }
        }
    }

    private fun containsSidecarAssets(state: JsonObject): Boolean =
        state.objectAt("boards").values.any { boardElement ->
            val assets = (boardElement as? JsonObject)?.get("assets") as? JsonObject ?: return@any false
            assets.values.any { (it as? JsonObject)?.get("storage")?.stringOrNull() == "sidecar" }
        }

    private fun cleanTitle(input: String): String {
        val title = input.trim()
        require(title.isNotEmpty() && title.length <= 90) { "名称需为 1 到 90 个字符。" }
        return title
    }

    private fun checkId(id: String) {
        require(id.matches(Regex("^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$"))) { "资源标识格式无效。" }
    }

    private fun uniqueId(entries: JsonObject): String {
        var id: String
        do { id = newId("r") } while (entries[id] != null)
        return id
    }

    private fun newId(prefix: String): String = "${prefix}_${UUID.randomUUID().toString().replace("-", "").take(24)}"
    private fun JsonObject.objectAt(key: String): JsonObject = this[key] as? JsonObject ?: error("缺少 $key 对象。")
    private fun JsonObject.arrayAt(key: String): JsonArray = this[key] as? JsonArray ?: error("缺少 $key 列表。")
    private fun JsonObject.stringAt(key: String): String = this[key]?.stringOrNull() ?: error("缺少 $key。")
    private fun JsonObject.longAt(key: String): Long = this[key]?.longOrNull() ?: error("缺少 $key。")
    private fun JsonElement?.intOrNull(): Int? = (this as? JsonPrimitive)?.intOrNull
    private fun JsonElement?.longOrNull(): Long? = (this as? JsonPrimitive)?.longOrNull
    private fun JsonObject.with(key: String, value: JsonElement): JsonObject = JsonObject(this + (key to value))
    private fun jsonObject(vararg pairs: Pair<String, JsonElement>): JsonObject = JsonObject(linkedMapOf(*pairs))
    private fun s(value: String) = JsonPrimitive(value)
    private fun n(value: Number) = JsonPrimitive(value)
    private fun JsonElement.stringOrNull(): String? = (this as? JsonPrimitive)?.takeIf { it.isString }?.content
}
