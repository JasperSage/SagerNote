import CryptoKit
import Foundation

struct EditorDraftContent: Codable, Equatable, Sendable {
    let kind: String
    let type: String?
    let title: String
    let body: String
    let fields: [String: JSONValue]
    let refs: [JSONValue]
    let pending: [JSONValue]

    init(kind: String, type: String? = nil, title: String, body: String,
         fields: [String: JSONValue] = [:], refs: [JSONValue] = [], pending: [JSONValue] = []) {
        self.kind = kind
        self.type = type
        self.title = title
        self.body = body
        self.fields = fields
        self.refs = refs
        self.pending = pending
    }
}

struct EditorDraft: Codable, Equatable, Sendable {
    let format: String
    let version: Int
    let libraryID: String
    let boardID: String
    let cardID: String?
    let draftID: String
    let baseRev: Int64
    let savedAt: Int64
    let content: EditorDraftContent

    enum CodingKeys: String, CodingKey {
        case format, version, content
        case libraryID = "library_id"
        case boardID = "board_id"
        case cardID = "card_id"
        case draftID = "draft_id"
        case baseRev = "base_rev"
        case savedAt = "saved_at"
    }

    init(libraryID: String, boardID: String, cardID: String?, draftID: String, baseRev: Int64,
         savedAt: Int64 = Int64(Date().timeIntervalSince1970 * 1000), content: EditorDraftContent) {
        self.format = "sagernote.editor-draft"
        self.version = 1
        self.libraryID = libraryID
        self.boardID = boardID
        self.cardID = cardID
        self.draftID = draftID
        self.baseRev = baseRev
        self.savedAt = savedAt
        self.content = content
    }

    func encode(to encoder: Encoder) throws {
        var values = encoder.container(keyedBy: CodingKeys.self)
        try values.encode(format, forKey: .format)
        try values.encode(version, forKey: .version)
        try values.encode(libraryID, forKey: .libraryID)
        try values.encode(boardID, forKey: .boardID)
        try values.encode(cardID, forKey: .cardID)
        try values.encode(draftID, forKey: .draftID)
        try values.encode(baseRev, forKey: .baseRev)
        try values.encode(savedAt, forKey: .savedAt)
        try values.encode(content, forKey: .content)
    }
}

/// AES-GCM encrypted local drafts. Draft files are excluded from device backups.
final class EncryptedEditorDraftStore {
    static let shared = EncryptedEditorDraftStore()

    private let directory: URL
    private let fileManager: FileManager
    private let keyProvider: () throws -> SymmetricKey
    private let atomicWrite: (Data, URL) throws -> Void
    private let prefix = Data([0x53, 0x4e, 0x44, 0x31]) // SND1

    init(directory: URL? = nil, fileManager: FileManager = .default,
         keyProvider: @escaping () throws -> SymmetricKey = { try SecureVault.libraryKey() },
         atomicWrite: @escaping (Data, URL) throws -> Void = { data, url in
             try data.write(to: url, options: .atomic)
         }) {
        self.fileManager = fileManager
        self.keyProvider = keyProvider
        self.atomicWrite = atomicWrite
        if let directory {
            self.directory = directory
        } else {
            let support = (try? fileManager.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true))
                ?? fileManager.temporaryDirectory
            self.directory = support.appendingPathComponent("SagerNote", isDirectory: true)
                .appendingPathComponent("editor-drafts", isDirectory: true)
        }
    }

    func read(draftID: String) throws -> EditorDraft? {
        let url = fileURL(draftID)
        guard fileManager.fileExists(atPath: url.path) else { return nil }
        let stored = try Data(contentsOf: url)
        guard stored.starts(with: prefix) else { throw DocumentError.invalid("本机草稿格式无效。") }
        let box = try AES.GCM.SealedBox(combined: Data(stored.dropFirst(prefix.count)))
        let plain = try AES.GCM.open(box, using: keyProvider())
        let draft = try JSONDecoder().decode(EditorDraft.self, from: plain)
        guard draft.format == "sagernote.editor-draft", draft.version == 1, draft.draftID == draftID,
              !draft.libraryID.isEmpty, !draft.boardID.isEmpty, draft.baseRev >= 0, draft.savedAt >= 0 else {
            throw DocumentError.invalid("本机草稿版本无效。")
        }
        return draft
    }

    func write(_ draft: EditorDraft) throws {
        guard draft.format == "sagernote.editor-draft", draft.version == 1,
              !draft.libraryID.isEmpty, !draft.boardID.isEmpty, !draft.draftID.isEmpty,
              draft.baseRev >= 0, draft.savedAt >= 0 else {
            throw DocumentError.invalid("本机草稿信息不完整。")
        }
        try fileManager.createDirectory(at: directory, withIntermediateDirectories: true)
        var directoryValues = URLResourceValues()
        directoryValues.isExcludedFromBackup = true
        var directoryURL = directory
        try? directoryURL.setResourceValues(directoryValues)
        let plain = try JSONEncoder().encode(draft)
        let sealed = try AES.GCM.seal(plain, using: keyProvider())
        guard let combined = sealed.combined else { throw DocumentError.invalid("无法加密本机草稿。") }
        var url = fileURL(draft.draftID)
        try atomicWrite(prefix + combined, url)
        var fileValues = URLResourceValues()
        fileValues.isExcludedFromBackup = true
        try? url.setResourceValues(fileValues)
    }

    func remove(draftID: String) {
        try? fileManager.removeItem(at: fileURL(draftID))
    }

    static func stableID(libraryID: String, boardID: String, cardID: String?, type: String) -> String {
        let identity = [libraryID, boardID, cardID ?? "new:\(type)"].joined(separator: "\u{0}")
        let digest = SHA256.hash(data: Data(identity.utf8))
        let shortHash = hexadecimal(digest, prefixCount: 16)
        return "draft_" + shortHash
    }


    private static let hexDigits = Array("0123456789abcdef")

    private static func hexadecimal(_ digest: SHA256.Digest, prefixCount: Int? = nil) -> String {
        // SHA-256 is fixed at 32 bytes. Avoid Sequence.count overload ambiguity on newer Swift toolchains.
        let byteCount = Swift.max(0, Swift.min(prefixCount ?? 32, 32))
        var output = ""
        output.reserveCapacity(byteCount * 2)
        var index = 0
        for byte in digest {
            if index >= byteCount { break }
            let value = Int(byte)
            output.append(hexDigits[value >> 4])
            output.append(hexDigits[value & 0x0f])
            index += 1
        }
        return output
    }

    private func fileURL(_ draftID: String) -> URL {
        let digest = SHA256.hash(data: Data(draftID.utf8))
        let filename = Self.hexadecimal(digest)
        return directory.appendingPathComponent(filename + ".draft")
    }
}
