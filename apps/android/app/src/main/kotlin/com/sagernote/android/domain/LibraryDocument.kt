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
import kotlinx.serialization.json.booleanOrNull
import kotlinx.serialization.json.doubleOrNull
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

    fun addCardFromDraft(
        state: JsonObject,
        boardId: String,
        kind: String,
        type: String?,
        titleInput: String,
        body: String,
        fields: JsonObject,
        refs: JsonArray = JsonArray(emptyList())
    ): Pair<JsonObject, String> {
        val title = cleanTitle(titleInput)
        require(body.length <= 18_000) { "正文不能超过 18,000 个字符。" }
        require(kind in setOf("note", "custom")) { "这个草稿类型暂不支持恢复为新卡片。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val id = "n_${UUID.randomUUID().toString().replace("-", "").take(20)}"
        val cardValues = linkedMapOf<String, JsonElement>(
            "id" to s(id), "rev" to n(1), "kind" to s(kind), "title" to s(title), "body" to s(body)
        )
        if (refs.isNotEmpty()) cardValues["refs"] = refs
        if (kind == "custom") {
            require(!type.isNullOrBlank() && board.objectAt("types").containsKey(type)) { "自定义卡片类型已不可用。" }
            cardValues["type"] = s(type)
            cardValues["values"] = fields
        }
        val cards = board.arrayAt("cards") + JsonObject(cardValues)
        val flow = board.objectAt("flow")
            .with("rev", n((board.objectAt("flow")["rev"]?.longOrNull() ?: 1L) + 1))
            .with("order", JsonArray(board.objectAt("flow").arrayAt("order") + s(id)))
        val nextBoard = board.with("cards", JsonArray(cards)).with("flow", flow)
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

    fun canMoveCard(state: JsonObject, boardId: String, cardId: String, delta: Int): Boolean = runCatching {
        require(delta == -1 || delta == 1)
        val flow = state.objectAt("boards").objectAt(boardId).objectAt("flow")
        val order = flow.arrayAt("order").map { it.stringOrNull() ?: return@runCatching false }
        val from = order.indexOf(cardId)
        val to = from + delta
        from >= 0 && to in order.indices && canSwapAcross(flow, order, from, to)
    }.getOrDefault(false)

    fun moveCard(state: JsonObject, boardId: String, cardId: String, delta: Int): JsonObject {
        val candidate = moveCardCandidate(state, boardId, cardId, delta) ?: return state
        validate(candidate) // Reject a manual move that would violate an AI-created dependency edge.
        return candidate
    }

    private fun moveCardCandidate(state: JsonObject, boardId: String, cardId: String, delta: Int): JsonObject? {
        require(delta == -1 || delta == 1) { "只支持向前或向后移动一格。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val flow = board.objectAt("flow")
        val order = flow.arrayAt("order").map { it.stringOrNull() ?: error("流程顺序无效。") }.toMutableList()
        val from = order.indexOf(cardId)
        require(from >= 0) { "找不到这张卡片。" }
        val to = from + delta
        if (to !in order.indices) return null
        require(canSwapAcross(flow, order, from, to)) { "这个顺序会打断画板中的关联关系。" }
        val moved = order.removeAt(from)
        order.add(to, moved)
        val candidate = flow.with("rev", n((flow["rev"]?.longOrNull() ?: 1L) + 1)).with("order", JsonArray(order.map(::s)))
        val nextBoard = board.with("flow", candidate)
        return state.with("boards", state.objectAt("boards").with(boardId, nextBoard))
    }

    private fun canSwapAcross(flow: JsonObject, order: List<String>, from: Int, to: Int): Boolean {
        val earlier = order[minOf(from, to)]
        val later = order[maxOf(from, to)]
        return flow.arrayAt("links").none { raw ->
            val link = raw as? JsonObject ?: return@none true
            link["from"]?.stringOrNull() == earlier && link["to"]?.stringOrNull() == later
        }
    }

    fun linkCards(state: JsonObject, boardId: String, sourceId: String, targetId: String): JsonObject {
        require(sourceId != targetId) { "不能将卡片连接到自身。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val flow = board.objectAt("flow")
        val order = flow.arrayAt("order").map { it.stringOrNull() ?: error("流程顺序无效。") }
        val sourcePosition = order.indexOf(sourceId)
        val targetPosition = order.indexOf(targetId)
        require(sourcePosition >= 0 && targetPosition >= 0) { "找不到要连接的卡片。" }
        require(sourcePosition < targetPosition) { "请先将前置卡片排在目标卡片之前。" }

        val links = flow.arrayAt("links")
        if (links.any { raw ->
                val link = raw as? JsonObject ?: return@any false
                link["from"]?.stringOrNull() == sourceId && link["to"]?.stringOrNull() == targetId
            }) return state

        val nextFlow = flow
            .with("rev", n((flow["rev"]?.longOrNull() ?: 1L) + 1))
            .with("links", JsonArray(links + jsonObject("from" to s(sourceId), "to" to s(targetId))))
        val nextBoard = board.with("flow", nextFlow)
        val next = state.with("boards", state.objectAt("boards").with(boardId, nextBoard))
        validate(next)
        return next
    }

    fun agentContext(state: JsonObject, boardId: String, selectedIds: Set<String>, prompt: String): String =
        agentContext(state, boardId, selectedIds, selectedIds, prompt)

    fun agentContext(
        state: JsonObject,
        boardId: String,
        referenceIds: Set<String>,
        targetIds: Set<String>,
        prompt: String
    ): String {
        require(referenceIds.isNotEmpty()) { "先选择要交给 Agent 参考的卡片。" }
        require(targetIds.isNotEmpty() && referenceIds.containsAll(targetIds)) { "可修改卡片必须从参考材料中选择。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val flow = board.objectAt("flow")
        val cardsById = board.arrayAt("cards").map { it as JsonObject }.associateBy { it.stringAt("id") }
        val ids = flow.arrayAt("order").map { it.stringOrNull() ?: "" }.filter(referenceIds::contains)
        require(ids.size == referenceIds.size) { "选中的卡片已变化，请重新选择。" }
        val writableIds = ids.filter(targetIds::contains)
        val cards = JsonArray(ids.map { id ->
            val item = cardsById.getValue(id)
            val portable = linkedMapOf<String, JsonElement>(
                "id" to s(id),
                "rev" to (item["rev"] ?: n(1)),
                "kind" to (item["kind"] ?: s("note")),
                "title" to (item["title"] ?: s("")),
                "text" to (item["body"] ?: s(""))
            )
            for (key in listOf("type", "values")) {
                item[key]?.let { portable[key] = it }
            }
            JsonObject(portable)
        })
        val links = JsonArray(flow.arrayAt("links").filter { edge ->
            val link = edge as JsonObject
            link["from"]?.stringOrNull() in referenceIds && link["to"]?.stringOrNull() in referenceIds
        })
        val typeKeys = ids.mapNotNull { cardsById[it]?.get("type")?.stringOrNull() }.toSet()
        val types = board.objectAt("types").filterKeys { it in typeKeys }
        val context = jsonObject(
            "format" to s("sagernote.selection"), "version" to n(1), "board_id" to s(boardId),
            "board_title" to s(board.stringAt("title")), "prompt" to s(prompt.take(2400)),
            "flow_rev" to n(flow.longAt("rev")), "card_count" to n(cards.size),
            "cards" to cards, "targets" to JsonArray(writableIds.map(::s)), "links" to links,
            "types" to JsonObject(types),
            "instruction" to s("refs 中的卡片都可作为参考，只有 targets 中的卡片允许修改。返回 sagernote.selection-edit v1 JSON，changes 中使用卡片 id、当前 rev，以及 title、text 或 values。省略字段表示保持原样，values 中 null 或空字符串表示清空字段；媒体原件引用只读。没有需要修改时返回空 changes。")
        )
        return codec.encodeToString(JsonObject.serializer(), context)
    }

    fun previewAgentPatch(state: JsonObject, boardId: String, selectedIds: Set<String>, rawPatch: String): Pair<JsonObject, String> =
        previewAgentPatch(state, boardId, selectedIds, selectedIds, rawPatch)

    fun previewAgentPatch(
        state: JsonObject,
        boardId: String,
        referenceIds: Set<String>,
        targetIds: Set<String>,
        rawPatch: String
    ): Pair<JsonObject, String> {
        val patch = parsePatch(rawPatch)
        require(patch.keys.all { it in setOf("format", "version", "board_id", "changes", "flow") }) { "修改文件包含未知欄位。" }
        require(patch["format"]?.stringOrNull() == "sagernote.selection-edit" && patch["version"]?.intOrNull() == 1) {
            "只支持 sagernote.selection-edit v1。"
        }
        require(patch["board_id"]?.stringOrNull() == boardId) { "这份修改属于另一张画板。" }
        require(patch["changes"] != null || patch["flow"] != null) { "没有找到要应用的修改。" }
        require(referenceIds.isNotEmpty() && targetIds.isNotEmpty() && referenceIds.containsAll(targetIds)) { "修改范围无效。" }
        val board = state.objectAt("boards").objectAt(boardId)
        val boardEntry = state.objectAt("library").objectAt("entries").objectAt(boardId)
        val cards = board.arrayAt("cards").map { it as JsonObject }.associateBy { it.stringAt("id") }.toMutableMap()
        require(referenceIds.all(cards::containsKey)) { "参考卡片已变化，请重新选择。" }
        var edits = 0
        val summaryLines = mutableListOf<String>()
        val seen = mutableSetOf<String>()
        val changes = patch["changes"] as? JsonArray ?: JsonArray(emptyList())
        for (element in changes) {
            val change = element as? JsonObject ?: error("卡片修改格式无效。")
            require(change.keys.all { it in setOf("id", "rev", "title", "text", "values") }) { "卡片修改包含未知欄位。" }
            val id = change["id"]?.stringOrNull() ?: error("修改缺少卡片 ID。")
            require(id in referenceIds && id in targetIds && seen.add(id)) { "Agent 修改了仅供参考的卡片、未选中的卡片，或重复修改同一卡片。" }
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
                if (clean != current.stringAt("title")) summaryLines += "「" + current.stringAt("title") + "」标题 → 「" + clean + "」"
                next = next.with("title", s(clean))
            }
            change["text"]?.let {
                val text = it.stringOrNull() ?: error("正文必须是 Markdown 文字。")
                require(text.length <= 18_000) { "正文不能超过 18,000 个字符。" }
                if (text != current["body"]?.stringOrNull().orEmpty()) {
                    summaryLines += if (text.isEmpty()) "「" + current.stringAt("title") + "」正文将清空"
                    else "「" + current.stringAt("title") + "」正文将更新：" + text.replace(Regex("\\s+"), " ").take(100)
                }
                next = next.with("body", s(text))
            }
            change["values"]?.let {
                require(current["kind"]?.stringOrNull() == "custom" && it is JsonObject) { "只有自定义卡片可以更新 values。" }
                val before = current["values"] as? JsonObject ?: JsonObject(emptyMap())
                val merged = mergeAgentValues(board, current, it)
                val fields = board.objectAt("types").objectAt(current.stringAt("type")).arrayAt("fields")
                    .mapNotNull { raw ->
                        (raw as? JsonObject)?.let { field ->
                            field["key"]?.stringOrNull()?.let { key -> key to field["label"]?.stringOrNull() }
                        }
                    }.toMap()
                for (key in it.keys) {
                    if (before[key] != merged[key]) {
                        val label = fields[key]?.takeIf { value -> value.isNotBlank() } ?: key
                        summaryLines += "「" + current.stringAt("title") + "」" + label + "：" +
                            previewValue(before[key]) + " → " + previewValue(merged[key])
                    }
                }
                next = next.with("values", merged)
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
                require(selectedOrder.size == targetIds.size && selectedOrder.toSet() == targetIds) { "新顺序须包含全部可修改的卡片。" }
                var index = 0
                val order = nextFlow.arrayAt("order").map { item ->
                    val id = item.stringOrNull() ?: error("流程顺序无效。")
                    if (id in targetIds) selectedOrder[index++] else id
                }
                nextFlow = nextFlow.with("order", JsonArray(order.map(::s)))
            }
            requestFlow["links"]?.let { rawLinks ->
                val selectedLinks = rawLinks as? JsonArray ?: error("关联格式无效。")
                require(selectedLinks.all { link ->
                    val item = link as? JsonObject ?: return@all false
                    item.keys == setOf("from", "to") && item["from"]?.stringOrNull() in targetIds && item["to"]?.stringOrNull() in targetIds
                }) { "只能调整可修改卡片之间的连线。" }
                val outside = nextFlow.arrayAt("links").filter { edge ->
                    val item = edge as JsonObject
                    item["from"]?.stringOrNull() !in targetIds || item["to"]?.stringOrNull() !in targetIds
                }
                nextFlow = nextFlow.with("links", JsonArray(outside + selectedLinks))
            }
            require(requestFlow["order"] != null || requestFlow["links"] != null) { "流程修改为空。" }
        }
        val previousFlow = board.objectAt("flow")
        val flowChanged = nextFlow["order"] != previousFlow["order"] || nextFlow["links"] != previousFlow["links"]
        if (edits == 0 && !flowChanged) return state to "没有需要修改的内容，画板保持不变。"
        if (flowChanged) {
            nextFlow = nextFlow.with("rev", n((previousFlow["rev"]?.longOrNull() ?: 1L) + 1))
            edits++
            summaryLines += "流程顺序或关联将更新。"
        }
        val nextBoard = board.with("cards", JsonArray(nextFlow.arrayAt("order").map { id -> cards[id.stringOrNull()]!! }))
            .with("flow", nextFlow)
        val nextState = state.with("boards", state.objectAt("boards").with(boardId, nextBoard))
        validate(nextState)
        return nextState to "将修改 " + edits + " 项：\n• " + summaryLines.joinToString("\n• ") + "\n原内容仍可从恢复备份中找回。"
    }

    private fun previewValue(value: JsonElement?): String {
        if (value == null || value == JsonNull) return "（空）"
        value.stringOrNull()?.let { return if (it.isEmpty()) "（空）" else it.take(100) }
        val encoded = value.toString()
        return if (encoded.length > 100) encoded.take(97) + "…" else encoded
    }

    private fun mergeAgentValues(board: JsonObject, card: JsonObject, patch: JsonObject): JsonObject {
        val typeKey = card.stringAt("type")
        val type = board.objectAt("types")[typeKey] as? JsonObject ?: error("找不到这张卡片的字段定义。")
        val fields = type.arrayAt("fields").map { it as? JsonObject ?: error("卡片字段定义无效。") }
        val byKey = fields.associateBy { it.stringAt("key") }
        require(patch.keys.all(byKey::containsKey)) { "修改包含卡片类型中不存在的字段。" }
        val previous = card["values"] as? JsonObject ?: error("自定义卡片缺少字段值。")
        val next = previous.toMutableMap()
        for ((key, rawValue) in patch) {
            val field = byKey.getValue(key)
            val fieldType = field.stringAt("type")
            val label = field.stringAt("label")
            val oldValue = previous[key]
            if (fieldType == "media") {
                require(rawValue == oldValue) { "媒体原件引用为只读内容。" }
                continue
            }
            if (rawValue == JsonNull || rawValue.stringOrNull()?.isEmpty() == true) {
                next.remove(key)
                continue
            }
            val value = when (fieldType) {
                "text" -> {
                    val text = rawValue.stringOrNull()?.trim() ?: error("字段“$label”必须是文字。")
                    require(text.length <= 1000) { "字段“$label”不能超过 1,000 个字符。" }
                    if (text.isEmpty()) null else s(text)
                }
                "number" -> {
                    val number = (rawValue as? JsonPrimitive)?.doubleOrNull ?: error("字段“$label”必须是数字。")
                    require(number.isFinite()) { "字段“$label”必须是有限数字。" }
                    rawValue
                }
                "flag" -> {
                    require((rawValue as? JsonPrimitive)?.let { !it.isString && it.booleanOrNull != null } == true) {
                        "字段“$label”必须是开关值。"
                    }
                    rawValue
                }
                "url" -> {
                    val url = rawValue.stringOrNull()?.trim() ?: error("字段“$label”必须是网址。")
                    val uri = runCatching { java.net.URI(url) }.getOrNull()
                    require(uri != null && uri.scheme in setOf("http", "https") && !uri.host.isNullOrBlank() && uri.userInfo == null) {
                        "字段“$label”必须是普通 http 或 https 链接。"
                    }
                    s(uri.toASCIIString())
                }
                "choice" -> {
                    val options = (field["options"] as? JsonArray).orEmpty()
                    require(options.contains(rawValue)) { "字段“$label”必须从现有选项中选择。" }
                    rawValue
                }
                "list" -> {
                    val items = rawValue as? JsonArray ?: error("字段“$label”必须是列表。")
                    require(items.size <= 12 && items.all { it.stringOrNull() != null && it.stringOrNull()!!.length <= 160 }) {
                        "字段“$label”最多包含 12 项，每项不超过 160 个字符。"
                    }
                    JsonArray(items.map { s(it.stringOrNull()!!.trim()) }.filter { it.content.isNotEmpty() })
                }
                else -> error("字段“$label”的类型暂不支持 Agent 修改。")
            }
            if (value == null) next.remove(key) else next[key] = value
        }
        return JsonObject(next)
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
