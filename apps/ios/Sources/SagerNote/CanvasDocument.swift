import Foundation

/// JSON value that preserves fields introduced by newer SagerNote clients.
enum JSONValue: Codable, Equatable, Sendable {
    case object([String: JSONValue])
    case array([JSONValue])
    case string(String)
    case integer(Int64)
    case number(Double)
    case bool(Bool)
    case null

    init(from decoder: Decoder) throws {
        let value = try decoder.singleValueContainer()
        if value.decodeNil() { self = .null }
        else if let bool = try? value.decode(Bool.self) { self = .bool(bool) }
        else if let integer = try? value.decode(Int64.self) { self = .integer(integer) }
        else if let number = try? value.decode(Double.self) { self = .number(number) }
        else if let string = try? value.decode(String.self) { self = .string(string) }
        else if let array = try? value.decode([JSONValue].self) { self = .array(array) }
        else if let object = try? value.decode([String: JSONValue].self) { self = .object(object) }
        else { throw DecodingError.dataCorruptedError(in: value, debugDescription: "Unsupported JSON value") }
    }

    func encode(to encoder: Encoder) throws {
        var value = encoder.singleValueContainer()
        switch self {
        case .object(let object): try value.encode(object)
        case .array(let array): try value.encode(array)
        case .string(let string): try value.encode(string)
        case .integer(let integer): try value.encode(integer)
        case .number(let number): try value.encode(number)
        case .bool(let bool): try value.encode(bool)
        case .null: try value.encodeNil()
        }
    }

    var object: [String: JSONValue]? { if case .object(let value) = self { value } else { nil } }
    var array: [JSONValue]? { if case .array(let value) = self { value } else { nil } }
    var string: String? { if case .string(let value) = self { value } else { nil } }
    var int: Int64? { if case .integer(let value) = self { value } else { nil } }
    var bool: Bool? { if case .bool(let value) = self { value } else { nil } }

    subscript(_ key: String) -> JSONValue? {
        get { object?[key] }
        set {
            guard case .object(var values) = self else { return }
            values[key] = newValue
            self = .object(values)
        }
    }

}

struct CanvasCard: Identifiable, Equatable, Sendable {
    let id: String
    let rev: Int64
    let kind: String
    let title: String
    let body: String
    let raw: JSONValue

    init?(_ value: JSONValue) {
        guard let object = value.object,
              let id = object["id"]?.string,
              let title = object["title"]?.string else { return nil }
        self.id = id
        self.rev = object["rev"]?.int ?? 1
        self.kind = object["kind"]?.string ?? "note"
        self.title = title
        self.body = object["body"]?.string ?? ""
        self.raw = value
    }
}

struct LibraryItem: Identifiable, Equatable, Sendable {
    let id: String
    let kind: String
    let name: String
    let parent: String?
}

struct CanvasAssetEntry: Equatable, Sendable {
    let boardID: String
    let assetID: String
    let values: [String: JSONValue]
}

struct CanvasDocument: Equatable, Sendable {
    private(set) var raw: JSONValue
    var libraryID: String { raw["library"]?["id"]?.string ?? "local-library" }

    static func empty() -> CanvasDocument {
        let boardID = "board_" + String(UUID().uuidString.lowercased().replacingOccurrences(of: "-", with: "").prefix(12))
        let board: JSONValue = .object([
            "title": .string("我的画板"), "next": .integer(1), "activity": .array([]),
            "cards": .array([]), "layout": .object([:]), "assets": .object([:]), "types": .object([:]),
            "flow": .object(["rev": .integer(1), "order": .array([]), "links": .array([])])
        ])
        let entry: JSONValue = .object([
            "id": .string(String(boardID)), "kind": .string("canvas"), "name": .string("我的画板"),
            "parent": .null, "tags": .array([])
        ])
        let state: JSONValue = .object([
            "version": .integer(2), "current": .string(String(boardID)), "boards": .object([String(boardID): board]),
            "library": .object(["version": .integer(1), "rev": .integer(1), "entries": .object([String(boardID): entry])])
        ])
        return CanvasDocument(raw: state)
    }

    init(data: Data) throws {
        let root = try JSONDecoder().decode(JSONValue.self, from: data)
        guard let values = root.object else { throw DocumentError.invalid("资料库必须是 JSON 对象。") }
        let inputState: JSONValue
        switch values["format"]?.string {
        case "sagernote.library":
            guard values["version"]?.int == 1, let state = values["state"] else {
                throw DocumentError.invalid("不支持这个资料库备份版本。")
            }
            inputState = state
        case "sagernote.canvas":
            guard let version = values["version"]?.int, (1...2).contains(version), values["board"] != nil else {
                throw DocumentError.invalid("不支持这个画板版本。")
            }
            inputState = try Self.canvasState(root)
        default:
            if values["format"] != nil { throw DocumentError.invalid("无法识别这个 SagerNote 文件。") }
            guard values["version"]?.int != nil else { throw DocumentError.invalid("无法识别这个 SagerNote 文件。") }
            inputState = root
        }
        self.raw = try Self.normalize(inputState)
        try validate()
    }

    init(backupData: Data) throws {
        let root = try JSONDecoder().decode(JSONValue.self, from: backupData)
        guard root["format"]?.string == "sagernote.library", root["version"]?.int == 1 else {
            throw DocumentError.invalid("请选择完整的 SagerNote 资料库备份。")
        }
        self = try CanvasDocument(data: backupData)
    }

    private init(raw: JSONValue) { self.raw = raw }

    var currentID: String { raw["current"]?.string ?? boards.keys.sorted().first ?? "" }
    var boards: [String: JSONValue] { raw["boards"]?.object ?? [:] }
    var currentBoard: JSONValue { boards[currentID] ?? .object([:]) }
    var currentTitle: String { currentBoard["title"]?.string ?? "我的画板" }

    var assetEntries: [CanvasAssetEntry] {
        boards.keys.sorted().flatMap { boardID in
            let assets = boards[boardID]?["assets"]?.object ?? [:]
            return assets.keys.sorted().compactMap { assetID -> CanvasAssetEntry? in
                guard let values = assets[assetID]?.object else { return nil }
                return CanvasAssetEntry(boardID: boardID, assetID: assetID, values: values)
            }
        }
    }

    mutating func setAsset(_ values: [String: JSONValue]?, boardID: String, assetID: String) throws {
        guard var root = raw.object, var boardMap = root["boards"]?.object,
              var board = boardMap[boardID]?.object, var assets = board["assets"]?.object else {
            throw DocumentError.invalid("附件所属的画板不存在。")
        }
        if let values { assets[assetID] = .object(values) }
        else { assets.removeValue(forKey: assetID) }
        board["assets"] = .object(assets)
        boardMap[boardID] = .object(board)
        root["boards"] = .object(boardMap)
        raw = .object(root)
    }

    var cards: [CanvasCard] {
        let byID = Dictionary((currentBoard["cards"]?.array ?? []).compactMap { value -> (String, CanvasCard)? in
            guard let card = CanvasCard(value) else { return nil }
            return (card.id, card)
        }, uniquingKeysWith: { first, _ in first })
        let ordered = (currentBoard["flow"]?["order"]?.array ?? []).compactMap { $0.string }.compactMap { byID[$0] }
        let seen = Set(ordered.map(\.id))
        return ordered + byID.values.filter { !seen.contains($0.id) }.sorted { $0.id < $1.id }
    }

    var libraryItems: [LibraryItem] {
        (raw["library"]?["entries"]?.object ?? [:]).compactMap { id, value in
            guard let item = value.object, let kind = item["kind"]?.string, let name = item["name"]?.string else { return nil }
            return LibraryItem(id: id, kind: kind, name: name, parent: item["parent"]?.string)
        }.sorted { lhs, rhs in
            if lhs.kind == "folder" && rhs.kind != "folder" { return true }
            if rhs.kind == "folder" && lhs.kind != "folder" { return false }
            return lhs.name.localizedCaseInsensitiveCompare(rhs.name) == .orderedAscending
        }
    }

    func cards(on boardID: String) -> [CanvasCard] {
        let board = boards[boardID]
        let values = board?["cards"]?.array ?? []
        let byID = Dictionary(values.compactMap { item -> (String, CanvasCard)? in
            guard let card = CanvasCard(item) else { return nil }
            return (card.id, card)
        }, uniquingKeysWith: { first, _ in first })
        let ordered = (board?["flow"]?["order"]?.array ?? []).compactMap { $0.string }.compactMap { byID[$0] }
        let seen = Set(ordered.map(\.id))
        return ordered + byID.values.filter { !seen.contains($0.id) }.sorted { $0.id < $1.id }
    }

    func backupData() throws -> Data {
        try validate()
        let wrapper: JSONValue = .object([
            "format": .string("sagernote.library"), "version": .integer(1),
            "savedAt": .string(ISO8601DateFormatter().string(from: Date())), "state": raw
        ])
        let output = JSONEncoder()
        output.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
        return try output.encode(wrapper)
    }

    func portableBackupData() throws -> Data {
        var portable = self
        for asset in assetEntries where asset.values["storage"]?.string == "sidecar" {
            guard asset.values["dataUrl"]?.string != nil else {
                throw DocumentError.invalid("附件尚未读取，无法生成完整备份。")
            }
            var values = asset.values
            values.removeValue(forKey: "storage")
            values.removeValue(forKey: "sha256")
            values.removeValue(forKey: "byteSize")
            values.removeValue(forKey: "localPath")
            try portable.setAsset(values, boardID: asset.boardID, assetID: asset.assetID)
        }
        return try portable.backupData()
    }

    mutating func selectBoard(_ id: String) throws {
        guard boards[id] != nil else { throw DocumentError.invalid("画板不存在。") }
        guard currentID != id else { return }
        raw["current"] = .string(id)
    }

    mutating func createBoard(title input: String, parent: String? = nil) throws -> String {
        let title = try cleanTitle(input)
        guard var root = raw.object, var boardMap = root["boards"]?.object,
              var library = root["library"]?.object, var entries = library["entries"]?.object else {
            throw DocumentError.invalid("资料库目录格式无效。")
        }
        if let parent, entries[parent]?["kind"]?.string != "folder" { throw DocumentError.invalid("请选择有效文件夹。") }
        let id = uniqueID(in: entries)
        boardMap[id] = Self.makeBoard(title: title)
        entries[id] = .object(["id": .string(id), "kind": .string("canvas"), "name": .string(title), "parent": parent.map(JSONValue.string) ?? .null, "tags": .array([])])
        library["rev"] = .integer((library["rev"]?.int ?? 0) + 1)
        library["entries"] = .object(entries)
        root["boards"] = .object(boardMap)
        root["library"] = .object(library)
        root["current"] = .string(id)
        raw = .object(root)
        return id
    }

    mutating func createFolder(title input: String, parent: String? = nil) throws {
        let title = try cleanTitle(input)
        guard var root = raw.object, var library = root["library"]?.object,
              var entries = library["entries"]?.object else { throw DocumentError.invalid("资料库目录格式无效。") }
        if let parent, entries[parent]?["kind"]?.string != "folder" { throw DocumentError.invalid("请选择有效文件夹。") }
        let id = uniqueID(in: entries)
        entries[id] = .object(["id": .string(id), "kind": .string("folder"), "name": .string(title), "parent": parent.map(JSONValue.string) ?? .null, "tags": .array([])])
        library["rev"] = .integer((library["rev"]?.int ?? 0) + 1)
        library["entries"] = .object(entries)
        root["library"] = .object(library)
        raw = .object(root)
    }

    mutating func addCard(title input: String, body: String, refs: [JSONValue] = []) throws -> String {
        let title = try cleanTitle(input)
        guard body.count <= 18_000 else { throw DocumentError.invalid("正文不能超过 18,000 个字符。") }
        let cardID = "n_" + String(UUID().uuidString.lowercased().replacingOccurrences(of: "-", with: "").prefix(20))
        try updateBoard(currentID) { board in
            var cardList = board["cards"]?.array ?? []
            var card: [String: JSONValue] = ["id": .string(String(cardID)), "rev": .integer(1), "kind": .string("note"), "title": .string(title), "body": .string(body)]
            if !refs.isEmpty { card["refs"] = .array(refs) }
            cardList.append(.object(card))
            board["cards"] = .array(cardList)
            var flow = board["flow"]?.object ?? [:]
            var order = flow["order"]?.array ?? []
            order.append(.string(String(cardID)))
            flow["order"] = .array(order)
            flow["rev"] = .integer((flow["rev"]?.int ?? 1) + 1)
            board["flow"] = .object(flow)
        }
        return String(cardID)
    }

    mutating func addCustomCard(title input: String, body: String, type: String,
                                values: [String: JSONValue], refs: [JSONValue] = []) throws -> String {
        let title = try cleanTitle(input)
        guard body.count <= 18_000 else { throw DocumentError.invalid("正文不能超过 18,000 个字符。") }
        guard raw["boards"]?[currentID]?["types"]?[type] != nil else { throw DocumentError.invalid("自定义卡片类型已不可用。") }
        let cardID = "n_" + String(UUID().uuidString.lowercased().replacingOccurrences(of: "-", with: "").prefix(20))
        try updateBoard(currentID) { board in
            var cardList = board["cards"]?.array ?? []
            var card: [String: JSONValue] = [
                "id": .string(cardID), "rev": .integer(1), "kind": .string("custom"),
                "type": .string(type), "title": .string(title), "body": .string(body), "values": .object(values)
            ]
            if !refs.isEmpty { card["refs"] = .array(refs) }
            cardList.append(.object(card))
            board["cards"] = .array(cardList)
            var flow = board["flow"]?.object ?? [:]
            var order = flow["order"]?.array ?? []
            order.append(.string(cardID))
            flow["order"] = .array(order)
            flow["rev"] = .integer((flow["rev"]?.int ?? 1) + 1)
            board["flow"] = .object(flow)
        }
        return cardID
    }

    mutating func editCard(_ id: String, expectedRev: Int64, title input: String, body: String) throws {
        let title = try cleanTitle(input)
        guard body.count <= 18_000 else { throw DocumentError.invalid("正文不能超过 18,000 个字符。") }
        let isPrimary = raw["library"]?["entries"]?[currentID]?["primary"]?.string == id
        try updateBoard(currentID) { board in
            guard var cards = board["cards"]?.array,
                  let index = cards.firstIndex(where: { $0["id"]?.string == id }) else { throw DocumentError.invalid("找不到这张卡片。") }
            let old = cards[index]
            guard old["rev"]?.int == expectedRev else { throw DocumentError.invalid("卡片已更新，请重新打开后再编辑。") }
            var updated = old.object ?? [:]
            updated["title"] = .string(title)
            updated["body"] = .string(body)
            updated["rev"] = .integer(expectedRev + 1)
            cards[index] = .object(updated)
            board["cards"] = .array(cards)
            if isPrimary { board["title"] = .string(title) }
        }
        if isPrimary,
           var root = raw.object, var library = root["library"]?.object,
           var entries = library["entries"]?.object, var entry = entries[currentID]?.object {
            entry["name"] = .string(title)
            library["rev"] = .integer((library["rev"]?.int ?? 1) + 1)
            entries[currentID] = .object(entry)
            library["entries"] = .object(entries)
            root["library"] = .object(library)
            raw = .object(root)
        }
    }

    mutating func editCustomCard(_ id: String, expectedRev: Int64, title input: String, body: String, values: [String: JSONValue]) throws {
        let title = try cleanTitle(input)
        guard body.count <= 18_000 else { throw DocumentError.invalid("正文不能超过 18,000 个字符。") }
        let isPrimary = raw["library"]?["entries"]?[currentID]?["primary"]?.string == id
        try updateBoard(currentID) { board in
            guard var cards = board["cards"]?.array,
                  let index = cards.firstIndex(where: { $0["id"]?.string == id }) else { throw DocumentError.invalid("找不到这张卡片。") }
            let old = cards[index]
            guard old["rev"]?.int == expectedRev else { throw DocumentError.invalid("卡片已更新，请重新打开后再编辑。") }
            guard old["kind"]?.string == "custom" else { throw DocumentError.invalid("只有自定义卡片可以编辑字段。") }
            var updated = old.object ?? [:]
            updated["title"] = .string(title)
            updated["body"] = .string(body)
            updated["values"] = .object(values)
            updated["rev"] = .integer(expectedRev + 1)
            cards[index] = .object(updated)
            board["cards"] = .array(cards)
            if isPrimary { board["title"] = .string(title) }
        }
        if isPrimary,
           var root = raw.object, var library = root["library"]?.object,
           var entries = library["entries"]?.object, var entry = entries[currentID]?.object {
            entry["name"] = .string(title)
            library["rev"] = .integer((library["rev"]?.int ?? 1) + 1)
            entries[currentID] = .object(entry)
            library["entries"] = .object(entries)
            root["library"] = .object(library)
            raw = .object(root)
        }
    }

    func canMoveCard(_ id: String, delta: Int) -> Bool {
        guard delta == -1 || delta == 1 else { return false }
        guard let flow = currentBoard["flow"]?.object else { return false }
        return Self.canSwapAdjacent(id, delta: delta, flow: flow)
    }

    mutating func moveCard(_ id: String, delta: Int) throws {
        guard delta == -1 || delta == 1 else { return }
        try updateBoard(currentID) { board in
            guard let order = try Self.orderAfterMove(id, delta: delta, board: board) else { return }
            var flow = board["flow"]?.object ?? [:]
            flow["order"] = .array(order)
            flow["rev"] = .integer((flow["rev"]?.int ?? 1) + 1)
            board["flow"] = .object(flow)
        }
    }

    private static func orderAfterMove(_ id: String, delta: Int, board: [String: JSONValue]) throws -> [JSONValue]? {
        guard delta == -1 || delta == 1,
              let flow = board["flow"]?.object,
              var order = flow["order"]?.array,
              let index = order.firstIndex(of: .string(id)) else {
            throw DocumentError.invalid("找不到这张卡片。")
        }
        let destination = index + delta
        guard order.indices.contains(destination) else { return nil }
        guard canSwapAdjacent(id, delta: delta, flow: flow) else {
            throw DocumentError.invalid("这个顺序会打断画板中的关联关系。")
        }
        order.swapAt(index, destination)
        let indexes = Dictionary(uniqueKeysWithValues: order.enumerated().compactMap { index, value in value.string.map { ($0, index) } })
        for link in flow["links"]?.array ?? [] {
            guard let from = link["from"]?.string, let to = link["to"]?.string,
                  let fromIndex = indexes[from], let toIndex = indexes[to], fromIndex < toIndex else {
                throw DocumentError.invalid("这个顺序会打断画板中的关联关系。")
            }
        }
        return order
    }

    private static func canSwapAdjacent(_ id: String, delta: Int, flow: [String: JSONValue]) -> Bool {
        guard delta == -1 || delta == 1,
              let order = flow["order"]?.array,
              let index = order.firstIndex(of: .string(id)) else { return false }
        let destination = index + delta
        guard order.indices.contains(destination) else { return false }
        let earlier = order[min(index, destination)].string
        let later = order[max(index, destination)].string
        guard let earlier, let later else { return false }
        return !(flow["links"]?.array ?? []).contains { link in
            link["from"]?.string == later && link["to"]?.string == earlier
        }
    }

    mutating func linkCards(from sourceID: String, to targetID: String) throws {
        guard sourceID != targetID else { throw DocumentError.invalid("不能将卡片连接到自身。") }
        try updateBoard(currentID) { board in
            var flow = board["flow"]?.object ?? [:]
            let order = flow["order"]?.array?.compactMap(\.string) ?? []
            guard let sourceIndex = order.firstIndex(of: sourceID), let targetIndex = order.firstIndex(of: targetID) else {
                throw DocumentError.invalid("找不到要连接的卡片。")
            }
            guard sourceIndex < targetIndex else { throw DocumentError.invalid("请先将前置卡片排在目标卡片之前。") }
            var links = flow["links"]?.array ?? []
            guard !links.contains(where: { $0["from"]?.string == sourceID && $0["to"]?.string == targetID }) else { return }
            links.append(.object(["from": .string(sourceID), "to": .string(targetID)]))
            flow["links"] = .array(links)
            flow["rev"] = .integer((flow["rev"]?.int ?? 1) + 1)
            board["flow"] = .object(flow)
        }
    }

    mutating func apply(_ patch: AgentPatch, selectedIDs: Set<String>) throws {
        try apply(patch, referenceIDs: selectedIDs, targetIDs: selectedIDs)
    }

    mutating func apply(_ patch: AgentPatch, referenceIDs: Set<String>, targetIDs: Set<String>) throws {
        guard patch.boardID == currentID else { throw DocumentError.invalid("这份修改属于另一张画板。") }
        guard !referenceIDs.isEmpty, !targetIDs.isEmpty, targetIDs.isSubset(of: referenceIDs) else {
            throw DocumentError.invalid("修改范围无效。")
        }
        guard let board = boards[currentID]?.object else { throw DocumentError.invalid("画板不存在。") }
        let currentCards = Dictionary((board["cards"]?.array ?? []).compactMap { value -> (String, [String: JSONValue])? in
            guard let item = value.object, let id = item["id"]?.string else { return nil }
            return (id, item)
        }, uniquingKeysWith: { first, _ in first })
        guard referenceIDs.allSatisfy({ currentCards[$0] != nil }) else {
            throw DocumentError.invalid("参考卡片已变化，请重新选择。")
        }
        let primaryID = raw["library"]?["entries"]?[currentID]?["primary"]?.string
        let entryKind = raw["library"]?["entries"]?[currentID]?["kind"]?.string
        var updatedCards: [String: JSONValue] = [:]
        var primaryTitle: String?
        for change in patch.changes {
            guard referenceIDs.contains(change.id), targetIDs.contains(change.id),
                  var current = currentCards[change.id] else {
                throw DocumentError.invalid("Agent 修改了仅供参考或未选中的卡片。")
            }
            guard current["rev"]?.int == change.rev else {
                throw DocumentError.invalid("卡片已更新，请重新发送给 Agent。")
            }
            let original = current
            if let title = change.title {
                let clean = try cleanTitle(title)
                if change.id == primaryID, ["document", "file"].contains(entryKind ?? ""), clean != current["title"]?.string {
                    throw DocumentError.invalid("请在资料库中为文档或文件重命名。")
                }
                current["title"] = .string(clean)
                if change.id == primaryID, clean != original["title"]?.string { primaryTitle = clean }
            }
            if let body = change.body {
                guard body.count <= 18_000 else { throw DocumentError.invalid("正文不能超过 18,000 个字符。") }
                current["body"] = .string(body)
            }
            if let values = change.values {
                current["values"] = .object(try mergeAgentValues(values, card: currentCards[change.id]!, board: board))
            }
            if current != original {
                current["rev"] = .integer(change.rev + 1)
                updatedCards[change.id] = .object(current)
            }
        }
        guard !updatedCards.isEmpty else { return }
        try updateBoard(currentID) { board in
            var cards = board["cards"]?.array ?? []
            for (id, updated) in updatedCards {
                guard let index = cards.firstIndex(where: { $0["id"]?.string == id }) else {
                    throw DocumentError.invalid("卡片已不存在。")
                }
                cards[index] = updated
            }
            board["cards"] = .array(cards)
            if let primaryTitle { board["title"] = .string(primaryTitle) }
        }
        if let primaryTitle, var root = raw.object, var library = root["library"]?.object,
           var entries = library["entries"]?.object, var entry = entries[currentID]?.object {
            entry["name"] = .string(primaryTitle)
            entries[currentID] = .object(entry)
            library["rev"] = .integer((library["rev"]?.int ?? 1) + 1)
            library["entries"] = .object(entries)
            root["library"] = .object(library)
            raw = .object(root)
        }
    }

    private func mergeAgentValues(_ patch: [String: JSONValue], card: [String: JSONValue],
                                  board: [String: JSONValue]) throws -> [String: JSONValue] {
        guard card["kind"]?.string == "custom", let typeKey = card["type"]?.string,
              let type = board["types"]?.object?[typeKey]?.object,
              let fields = type["fields"]?.array else {
            throw DocumentError.invalid("找不到这张自定义卡片的字段定义。")
        }
        let definitions = Dictionary(fields.compactMap { value -> (String, [String: JSONValue])? in
            guard let field = value.object, let key = field["key"]?.string else { return nil }
            return (key, field)
        }, uniquingKeysWith: { first, _ in first })
        guard patch.keys.allSatisfy({ definitions[$0] != nil }),
              var values = card["values"]?.object else {
            throw DocumentError.invalid("Agent 修改了卡片类型中不存在的字段。")
        }
        for (key, incoming) in patch {
            let field = definitions[key]!
            let fieldType = field["type"]?.string ?? ""
            if fieldType == "media" {
                guard values[key] == incoming else { throw DocumentError.invalid("媒体原件引用为只读内容。") }
                continue
            }
            if incoming == .null || incoming == .string("") {
                values.removeValue(forKey: key)
                continue
            }
            switch fieldType {
            case "text":
                guard let text = incoming.string?.trimmingCharacters(in: .whitespacesAndNewlines),
                      text.count <= 1000 else { throw DocumentError.invalid("文本字段最多 1,000 个字符。") }
                if text.isEmpty { values.removeValue(forKey: key) }
                else { values[key] = .string(text) }
            case "number":
                let isFiniteNumber: Bool
                switch incoming {
                case .integer: isFiniteNumber = true
                case .number(let number): isFiniteNumber = number.isFinite
                default: isFiniteNumber = false
                }
                guard isFiniteNumber else { throw DocumentError.invalid("数字字段格式无效。") }
                values[key] = incoming
            case "flag":
                guard case .bool = incoming else { throw DocumentError.invalid("开关字段格式无效。") }
                values[key] = incoming
            case "url":
                guard let value = incoming.string,
                      let components = URLComponents(string: value), let scheme = components.scheme?.lowercased(),
                      ["http", "https"].contains(scheme), components.host?.isEmpty == false,
                      components.user == nil, components.password == nil,
                      let url = components.url else { throw DocumentError.invalid("网址字段必须是普通 http 或 https 链接。") }
                values[key] = .string(url.absoluteString)
            case "choice":
                let options = field["options"]?.array ?? []
                guard options.contains(incoming) else { throw DocumentError.invalid("选择字段值不在允许选项中。") }
                values[key] = incoming
            case "list":
                guard let items = incoming.array, items.count <= 12 else {
                    throw DocumentError.invalid("列表字段最多包含 12 项。")
                }
                let strings = items.compactMap { $0.string?.trimmingCharacters(in: .whitespacesAndNewlines) }
                guard strings.count == items.count, strings.allSatisfy({ $0.count <= 160 }) else {
                    throw DocumentError.invalid("列表字段每项必须是 160 个字符以内的文字。")
                }
                values[key] = .array(strings.filter { !$0.isEmpty }.map(JSONValue.string))
            default:
                throw DocumentError.invalid("暂不支持修改这个类型的字段。")
            }
        }
        return values
    }

    func validate() throws {
        guard let state = raw.object, state["version"]?.int == 2,
              let current = state["current"]?.string, let boards = state["boards"]?.object,
              let library = state["library"]?.object, library["version"]?.int == 1,
              (library["rev"]?.int ?? 0) > 0,
              let entries = library["entries"]?.object, boards[current] != nil, !boards.isEmpty else {
            throw DocumentError.invalid("资料库格式无效或版本过新。")
        }
        for (id, value) in boards {
            guard id.range(of: #"^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$"#, options: .regularExpression) != nil,
                  let board = value.object, board["title"]?.string != nil,
                  (board["next"]?.int ?? 0) > 0,
                  board["cards"]?.array != nil, board["types"]?.object != nil,
                  board["assets"]?.object != nil, board["layout"]?.object != nil,
                  board["activity"]?.array != nil, let flow = board["flow"]?.object,
                  flow["order"]?.array != nil, flow["links"]?.array != nil else {
                throw DocumentError.invalid("画板 \(id) 的数据格式无效。")
            }
            guard let entry = entries[id]?.object,
                  ["canvas", "document", "file"].contains(entry["kind"]?.string ?? ""),
                  entry["id"]?.string == id, entry["name"]?.string?.isEmpty == false, entry["parent"] != nil else {
                throw DocumentError.invalid("画板和目录条目不匹配。")
            }
            let cardValues = board["cards"]?.array ?? []
            var cardsByID: [String: CanvasCard] = [:]
            for item in cardValues {
                guard let card = CanvasCard(item), card.id.range(of: #"^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$"#, options: .regularExpression) != nil,
                      card.rev > 0, ["note", "result", "summary", "image", "audio", "video", "file", "link", "custom"].contains(card.kind),
                      !card.title.isEmpty, card.body.count <= 18_000, cardsByID[card.id] == nil else {
                    throw DocumentError.invalid("画板中的卡片格式无效。")
                }
                if card.kind == "custom" {
                    guard item["type"]?.string?.isEmpty == false, item["values"]?.object != nil else {
                        throw DocumentError.invalid("自定义卡片缺少类型或字段值。")
                    }
                }
                cardsByID[card.id] = card
            }
            let order = flow["order"]?.array?.compactMap(\.string) ?? []
            guard (flow["rev"]?.int ?? 0) > 0, order.count == cardsByID.count, Set(order).count == order.count,
                  Set(order) == Set(cardsByID.keys) else { throw DocumentError.invalid("画板卡片顺序无效。") }
            let positions = Dictionary(uniqueKeysWithValues: order.enumerated().map { ($0.element, $0.offset) })
            var seenLinks: Set<String> = []
            for edge in flow["links"]?.array ?? [] {
                guard let source = edge["from"]?.string, let target = edge["to"]?.string,
                      let sourcePosition = positions[source], let targetPosition = positions[target], sourcePosition < targetPosition else {
                    throw DocumentError.invalid("画板中有无效或顺序错误的关联。")
                }
                guard seenLinks.insert(source + "\u{0}" + target).inserted else {
                    throw DocumentError.invalid("画板中有重复关联。")
                }
            }
            if ["document", "file"].contains(entry["kind"]?.string ?? "") {
                guard let primary = entry["primary"]?.string, cardsByID[primary] != nil else {
                    throw DocumentError.invalid("文档或文件缺少主卡片。")
                }
            }
        }
        for (id, value) in entries {
            guard id.range(of: #"^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$"#, options: .regularExpression) != nil,
                  let entry = value.object, entry["id"]?.string == id,
                  let kind = entry["kind"]?.string, ["folder", "canvas", "document", "file"].contains(kind),
                  let name = entry["name"]?.string, !name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
                throw DocumentError.invalid("资料库目录格式无效。")
            }
            if let parent = entry["parent"]?.string, entries[parent]?["kind"]?.string != "folder" {
                throw DocumentError.invalid("上级文件夹不存在。")
            }
            if kind == "folder", boards[id] != nil { throw DocumentError.invalid("文件夹不能同时是画板。") }
            if kind != "folder", boards[id] == nil { throw DocumentError.invalid("目录中找不到画板内容。") }
            var ancestry: Set<String> = []
            var cursor: String? = id
            while let itemID = cursor, let item = entries[itemID] {
                guard ancestry.insert(itemID).inserted else { throw DocumentError.invalid("文件夹不能嵌套到自身。") }
                cursor = item["parent"]?.string
            }
        }
    }

    private mutating func updateBoard(_ id: String, transform: (inout [String: JSONValue]) throws -> Void) throws {
        guard var root = raw.object, var boardMap = root["boards"]?.object,
              var board = boardMap[id]?.object else { throw DocumentError.invalid("画板不存在。") }
        try transform(&board)
        boardMap[id] = .object(board)
        root["boards"] = .object(boardMap)
        raw = .object(root)
    }

    private static func makeBoard(title: String) -> JSONValue {
        .object(["title": .string(title), "next": .integer(1), "activity": .array([]), "cards": .array([]),
                 "layout": .object([:]), "assets": .object([:]), "types": .object([:]),
                 "flow": .object(["rev": .integer(1), "order": .array([]), "links": .array([])])])
    }

    private static func canvasState(_ value: JSONValue) throws -> JSONValue {
        guard let root = value.object, let board = root["board"] else { throw DocumentError.invalid("画板内容缺失。") }
        let title = board["title"]?.string ?? "导入画板"
        let id = "board_" + String(UUID().uuidString.lowercased().replacingOccurrences(of: "-", with: "").prefix(12))
        let state: JSONValue = .object(["version": .integer(2), "current": .string(String(id)), "boards": .object([String(id): board]),
            "library": .object(["version": .integer(1), "rev": .integer(1), "entries": .object([String(id): .object(["id": .string(String(id)), "kind": .string("canvas"), "name": .string(title), "parent": .null, "tags": .array([])])])])])
        return state
    }

    private static func normalize(_ input: JSONValue) throws -> JSONValue {
        guard var root = input.object, let sourceVersion = root["version"]?.int, (1...2).contains(sourceVersion),
              var boards = root["boards"]?.object, !boards.isEmpty else {
            throw DocumentError.invalid("资料库格式无效或版本过新。")
        }
        for (id, original) in boards {
            guard var board = original.object else { throw DocumentError.invalid("画板 \(id) 的数据格式无效。") }
            guard var cards = board["cards"]?.array else { throw DocumentError.invalid("画板缺少卡片列表。") }
            for index in cards.indices {
                guard var card = cards[index].object else { throw DocumentError.invalid("卡片格式无效。") }
                if card["rev"] == nil { card["rev"] = .integer(1) }
                cards[index] = .object(card)
            }

            if board["title"] == nil { board["title"] = .string("未命名画板") }
            if board["next"] == nil { board["next"] = .integer(Int64(cards.count + 1)) }
            if board["activity"] == nil { board["activity"] = .array([]) }
            if board["layout"] == nil { board["layout"] = .object([:]) }
            if board["assets"] == nil { board["assets"] = .object([:]) }
            if board["types"] == nil { board["types"] = .object([:]) }

            let cardIDs = try cards.map { card -> String in
                guard let id = card["id"]?.string else { throw DocumentError.invalid("卡片标识无效。") }
                return id
            }
            var flow: [String: JSONValue]
            if let existingFlow = board["flow"] {
                guard let object = existingFlow.object else { throw DocumentError.invalid("画板关联格式无效。") }
                flow = object
            } else {
                flow = [:]
            }
            if board["flow"] == nil {
                let known = Set(cardIDs)
                var inferred: [JSONValue] = []
                var seen: Set<String> = []
                for card in cards {
                    guard let to = card["id"]?.string else { continue }
                    for ref in card["refs"]?.array ?? [] {
                        guard let from = ref["id"]?.string, from != to, known.contains(from) else { continue }
                        guard seen.insert(from + "\u{0}" + to).inserted else { continue }
                        inferred.append(.object(["from": .string(from), "to": .string(to)]))
                    }
                }
                flow["links"] = .array(inferred)
            }
            if flow["rev"] == nil { flow["rev"] = .integer(1) }
            var order: [String]
            if let storedOrder = flow["order"] {
                guard let values = storedOrder.array, values.allSatisfy({ $0.string != nil }) else {
                    throw DocumentError.invalid("画板卡片顺序格式无效。")
                }
                order = values.compactMap(\.string)
            } else {
                order = cardIDs
            }
            for cardID in cardIDs where !order.contains(cardID) { order.append(cardID) }
            flow["order"] = .array(order.map(JSONValue.string))
            if flow["links"] == nil { flow["links"] = .array([]) }
            guard flow["links"]?.array != nil else { throw DocumentError.invalid("画板关联列表格式无效。") }
            board["flow"] = .object(flow)
            boards[id] = .object(board)
        }

        var library: [String: JSONValue]
        if let storedLibrary = root["library"] {
            guard let object = storedLibrary.object else { throw DocumentError.invalid("资料库目录格式无效。") }
            library = object
        } else {
            library = [:]
        }
        let libraryVersion = library["version"]?.int ?? 1
        guard libraryVersion <= 1 else { throw DocumentError.invalid("此资料库使用了更新的目录格式，请先升级 SagerNote。") }
        var entries: [String: JSONValue]
        if let storedEntries = library["entries"] {
            guard let object = storedEntries.object else { throw DocumentError.invalid("资料库目录格式无效。") }
            entries = object
        } else {
            entries = [:]
        }
        for (id, boardValue) in boards {
            guard let board = boardValue.object else { continue }
            var entry = entries[id]?.object ?? [:]
            entry["id"] = .string(id)
            entry["kind"] = entry["kind"]?.string.map(JSONValue.string) ?? .string("canvas")
            entry["name"] = entry["name"]?.string.map(JSONValue.string) ?? .string(board["title"]?.string ?? "未命名画板")
            if entry["parent"] == nil { entry["parent"] = .null }
            entry["tags"] = entry["tags"]?.array.map(JSONValue.array) ?? .array([])
            entries[id] = .object(entry)
        }
        library["version"] = .integer(1)
        library["rev"] = library["rev"]?.int.map(JSONValue.integer) ?? .integer(1)
        if library["id"] == nil {
            library["id"] = .string("library_" + String(UUID().uuidString.lowercased().replacingOccurrences(of: "-", with: "").prefix(16)))
        }
        library["entries"] = .object(entries)
        root["version"] = .integer(2)
        root["boards"] = .object(boards)
        root["current"] = root["current"]?.string.flatMap { boards[$0] == nil ? nil : $0 }.map(JSONValue.string)
            ?? .string(boards.keys.sorted().first ?? "")
        root["library"] = .object(library)
        return .object(root)
    }

    private func uniqueID(in entries: [String: JSONValue]) -> String {
        var candidate: String
        repeat { candidate = "board_" + String(UUID().uuidString.lowercased().replacingOccurrences(of: "-", with: "").prefix(12)) }
        while entries[String(candidate)] != nil
        return String(candidate)
    }

    private func cleanTitle(_ input: String) throws -> String {
        let title = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !title.isEmpty, title.count <= 90 else { throw DocumentError.invalid("标题请控制在 1–90 个字符。") }
        return title
    }
}

enum DocumentError: LocalizedError {
    case invalid(String)
    var errorDescription: String? { if case .invalid(let message) = self { message } else { nil } }
}

struct AgentPatch: Equatable, Sendable {
    struct Change: Equatable, Sendable {
        let id: String
        let rev: Int64
        let title: String?
        let body: String?
        let values: [String: JSONValue]?
    }

    let boardID: String
    let changes: [Change]

    init(data: Data) throws {
        guard let root = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              root["format"] as? String == "sagernote.selection-edit", (root["version"] as? Int) == 1,
              root.keys.allSatisfy({ ["format", "version", "board_id", "changes"].contains($0) }),
              let boardID = root["board_id"] as? String, let rawChanges = root["changes"] as? [[String: Any]] else {
            throw DocumentError.invalid("Agent 返回内容不是有效的选区修改文件。")
        }
        self.boardID = boardID
        self.changes = try rawChanges.map { item in
            guard let id = item["id"] as? String, let rev = item["rev"] as? Int,
                  item.keys.allSatisfy({ ["id", "rev", "title", "text", "values"].contains($0) }),
                  item["title"] is String || item["text"] is String || item["values"] is [String: Any] else {
                throw DocumentError.invalid("Agent 返回了不支持的卡片修改。")
            }
            let values: [String: JSONValue]?
            if let rawValues = item["values"] as? [String: Any] {
                let encoded = try JSONSerialization.data(withJSONObject: rawValues)
                values = try JSONDecoder().decode(JSONValue.self, from: encoded).object
            } else { values = nil }
            return Change(id: id, rev: Int64(rev), title: item["title"] as? String,
                          body: item["text"] as? String, values: values)
        }
        guard Set(changes.map(\.id)).count == changes.count else {
            throw DocumentError.invalid("Agent 重复修改了同一张卡片。")
        }
    }
}
