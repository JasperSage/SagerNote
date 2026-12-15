import Foundation

struct CustomCardFieldPresentation: Identifiable, Equatable, Sendable {
    let key: String
    let label: String
    let type: String
    let options: [String]
    let value: String

    var id: String { key }

    var safeURL: URL? {
        guard type == "url",
              let url = URL(string: value),
              let scheme = url.scheme?.lowercased(),
              ["http", "https"].contains(scheme),
              url.host != nil else { return nil }
        return url
    }
}

struct CustomCardPresentation: Equatable, Sendable {
    let typeLabel: String
    let typeAvailable: Bool
    let notice: String?
    let preview: [CustomCardFieldPresentation]
    let fields: [CustomCardFieldPresentation]

    static func describe(board: JSONValue, card: CanvasCard) -> CustomCardPresentation? {
        guard card.kind == "custom" else { return nil }

        let typeKey = card.raw["type"]?.string ?? ""
        let values = card.raw["values"]?.object ?? [:]
        let registry = board["types"]?.object ?? [:]
        let spec = findType(typeKey: typeKey, in: registry)

        guard let spec else {
            let fields = values.keys.sorted().map { key in
                CustomCardFieldPresentation(
                    key: key,
                    label: String(key.prefix(24)),
                    type: "unknown",
                    options: [],
                    value: fieldDisplay(key, value: values[key] ?? .null, board: board)
                )
            }
            return CustomCardPresentation(
                typeLabel: typeKey.isEmpty ? "自定义卡片" : String(typeKey.prefix(64)),
                typeAvailable: false,
                notice: "此卡片类型尚未安装，原始字段仍已保留。",
                preview: Array(fields.prefix(2)),
                fields: fields
            )
        }

        let definitions = (spec["fields"]?.array ?? []).compactMap { item -> CustomCardFieldPresentation? in
            guard let definition = item.object,
                  let key = definition["key"]?.string,
                  !key.isEmpty else { return nil }
            let label = definition["label"]?.string ?? key
            let type = definition["type"]?.string ?? "text"
            let options = definition["options"]?.array?.compactMap(\.string) ?? []
            let value = values[key].map { display($0, board: board, fieldType: type) } ?? "未填写"
            return CustomCardFieldPresentation(key: key, label: label, type: type, options: options, value: value)
        }

        let knownKeys = Set(definitions.map(\.key))
        let extraFields = values.keys.filter { !knownKeys.contains($0) }.sorted().map { key in
            CustomCardFieldPresentation(
                key: key,
                label: String(key.prefix(24)),
                type: "unknown",
                options: [],
                value: fieldDisplay(key, value: values[key] ?? .null, board: board)
            )
        }
        let fields = definitions + extraFields
        let previewKeys = (spec["presentation"]?["preview"]?.array ?? []).compactMap(\.string)
        let configuredPreview = previewKeys.compactMap { key in fields.first { $0.key == key } }
        let preview = Array((configuredPreview.isEmpty ? Array(fields.prefix(2)) : configuredPreview).prefix(4))
        let typeLabel = spec["label"]?.string?.trimmingCharacters(in: .whitespacesAndNewlines)
        let resolvedTypeLabel = typeLabel.flatMap { $0.isEmpty ? nil : String($0.prefix(24)) }
            ?? (typeKey.isEmpty ? "自定义卡片" : String(typeKey.prefix(64)))

        return CustomCardPresentation(
            typeLabel: resolvedTypeLabel,
            typeAvailable: true,
            notice: extraFields.isEmpty ? nil : "包含尚未识别的字段，原始值仍已保留。",
            preview: preview,
            fields: fields
        )
    }

    private static func findType(typeKey: String, in registry: [String: JSONValue]) -> [String: JSONValue]? {
        if let exact = registry[typeKey]?.object { return exact }
        let separator = typeKey.lastIndex(of: "@")
        let typeID = separator.map { String(typeKey[..<$0]) } ?? typeKey
        let version = separator.flatMap { Int64(typeKey[typeKey.index(after: $0)...]) }
        let matches = registry.values.compactMap(\.object).filter { candidate in
            guard candidate["id"]?.string == typeID else { return false }
            return version == nil || candidate["version"]?.int == version
        }
        return matches.sorted { ($0["version"]?.int ?? 0) > ($1["version"]?.int ?? 0) }.first
    }

    private static func fieldDisplay(_ key: String, value: JSONValue, board: JSONValue) -> String {
        guard !opaquePayloadKeys.contains(key.lowercased()) else { return "附件内容已隐藏" }
        return display(value, board: board)
    }

    private static func display(_ value: JSONValue, board: JSONValue, fieldType: String? = nil, depth: Int = 0) -> String {
        guard depth < 5 else { return "嵌套数据" }
        if fieldType == "media", case .object(let reference) = value {
            return mediaLabel(reference, board: board)
        }

        let result: String
        switch value {
        case .string(let string):
            result = string
        case .integer(let number):
            result = String(number)
        case .number(let number):
            result = number.isFinite ? String(number) : "未填写"
        case .bool(let flag):
            result = flag ? "是" : "否"
        case .null:
            result = "未填写"
        case .array(let items):
            result = items.prefix(12)
                .map { display($0, board: board, depth: depth + 1) }
                .filter { $0 != "未填写" }
                .joined(separator: " · ")
        case .object(let object):
            if object["id"]?.string != nil, object["rev"]?.int != nil {
                result = mediaLabel(object, board: board)
            } else {
                let parts = object.keys.sorted()
                    .filter { !opaquePayloadKeys.contains($0.lowercased()) }
                    .prefix(8)
                    .map { key in "\(key)：\(display(object[key] ?? .null, board: board, depth: depth + 1))" }
                result = parts.joined(separator: " · ").isEmpty ? "结构化数据" : parts.joined(separator: " · ")
            }
        }
        return String(result.prefix(maximumValueLength))
    }

    private static func mediaLabel(_ reference: [String: JSONValue], board: JSONValue) -> String {
        let id = reference["id"]?.string ?? ""
        let revision = reference["rev"]?.int
        let cards = board["cards"]?.array ?? []
        let source = cards.first { item in
            item["id"]?.string == id && (revision == nil || item["rev"]?.int == revision)
        }
        if let title = source?["title"]?.string, !title.isEmpty { return String(title.prefix(maximumValueLength)) }

        let assetID = source?["assetId"]?.string ?? id
        let filename = board["assets"]?[assetID]?["filename"]?.string ?? source?["filename"]?.string
        if let filename, !filename.isEmpty { return String(filename.prefix(maximumValueLength)) }
        return "媒体附件"
    }

    private static let maximumValueLength = 360
    private static let opaquePayloadKeys: Set<String> = ["dataurl", "data_url", "base64", "bytes", "binary", "payload"]
}
