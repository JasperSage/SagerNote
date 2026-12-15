import CryptoKit
import Combine
import Foundation
import Security
import Darwin

enum SecureVault {
    static func data(account: String) throws -> Data? {
        var query = baseQuery(account: account)
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne
        var result: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &result)
        if status == errSecItemNotFound { return nil }
        guard status == errSecSuccess, let data = result as? Data else {
            throw DocumentError.invalid("无法安全读取钥匙串项目（\(status)）。")
        }
        return data
    }

    static func set(_ data: Data, account: String) throws {
        let query = baseQuery(account: account)
        let attributes: [String: Any] = [
            kSecValueData as String: data,
            kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        ]
        let status = SecItemUpdate(query as CFDictionary, attributes as CFDictionary)
        if status == errSecSuccess { return }
        guard status == errSecItemNotFound else { throw DocumentError.invalid("无法安全保存钥匙串项目（\(status)）。") }
        var insert = query
        attributes.forEach { insert[$0.key] = $0.value }
        let insertStatus = SecItemAdd(insert as CFDictionary, nil)
        guard insertStatus == errSecSuccess || insertStatus == errSecDuplicateItem else {
            throw DocumentError.invalid("无法创建钥匙串项目（\(insertStatus)）。")
        }
        if insertStatus == errSecDuplicateItem { try set(data, account: account) }
    }

    static func remove(account: String) throws {
        let status = SecItemDelete(baseQuery(account: account) as CFDictionary)
        guard status == errSecSuccess || status == errSecItemNotFound else {
            throw DocumentError.invalid("无法删除钥匙串项目（\(status)）。")
        }
    }

    static func libraryKey() throws -> SymmetricKey {
        if let data = try data(account: "library.encryption-key") {
            guard data.count == 32 else { throw DocumentError.invalid("本地加密密钥格式无效。请先导出恢复副本并联系支持。") }
            return SymmetricKey(data: data)
        }
        let bytes = SymmetricKey(size: .bits256).withUnsafeBytes { Data($0) }
        try set(bytes, account: "library.encryption-key")
        return SymmetricKey(data: bytes)
    }

    private static func baseQuery(account: String) -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: "app.sagernote.ios",
         kSecAttrAccount as String: account]
    }
}

struct LibraryLoadResult {
    let document: CanvasDocument
    let recoveredFrom: String?
}

/// AES-GCM encrypted library plus encrypted content-addressed assets and three recovery copies.
final class EncryptedLibraryStore {
    private let directory: URL
    private let fileURL: URL
    private let assetDirectory: URL
    private let stagingDirectory: URL
    private let fileManager: FileManager
    private let keyProvider: () throws -> SymmetricKey
    private let prefix = Data([0x53, 0x4e, 0x45, 0x31]) // SNE1
    private let assetPrefix = Data([0x53, 0x4e, 0x41, 0x31]) // SNA1
    private let maxAssetBytes = 8 * 1024 * 1024

    init(directory: URL? = nil, fileManager: FileManager = .default,
         keyProvider: @escaping () throws -> SymmetricKey = { try SecureVault.libraryKey() }) throws {
        self.fileManager = fileManager
        self.keyProvider = keyProvider
        if let directory {
            self.directory = directory
        } else {
            let support = try fileManager.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
            self.directory = support.appendingPathComponent("SagerNote", isDirectory: true)
        }
        self.fileURL = self.directory.appendingPathComponent("library.sne")
        self.assetDirectory = self.directory.appendingPathComponent("assets", isDirectory: true)
        self.stagingDirectory = self.assetDirectory.appendingPathComponent("staging", isDirectory: true)
        try fileManager.createDirectory(at: self.directory, withIntermediateDirectories: true)
        try protect(self.directory)
        try ensureAssetDirectories()
        cleanStaging()
        try? collectSidecars()
    }

    func load() throws -> LibraryLoadResult? {
        if fileManager.fileExists(atPath: fileURL.path) {
            do {
                guard isRegularFile(fileURL), let primary = fileManager.contents(atPath: fileURL.path) else {
                    throw DocumentError.invalid("本机资料库不是普通文件，已停止读取。")
                }
                return LibraryLoadResult(document: try hydrateAssets(decode(primary)), recoveredFrom: nil)
            }
            catch {
                for backup in backups {
                    guard isRegularFile(backup), let data = fileManager.contents(atPath: backup.path),
                          let document = try? hydrateAssets(decode(data)) else { continue }
                    return LibraryLoadResult(document: document, recoveredFrom: backup.lastPathComponent)
                }
                throw DocumentError.invalid("本地资料库和恢复副本都无法读取。原文件已保留；请尝试导入之前导出的备份。")
            }
        }
        for backup in backups {
            guard isRegularFile(backup), let data = fileManager.contents(atPath: backup.path),
                  let document = try? hydrateAssets(decode(data)) else { continue }
            return LibraryLoadResult(document: document, recoveredFrom: backup.lastPathComponent)
        }
        return nil
    }

    func save(_ document: CanvasDocument) throws {
        try document.validate()
        if fileManager.fileExists(atPath: fileURL.path), !isRegularFile(fileURL) {
            throw DocumentError.invalid("本机资料库不是普通文件，已停止写入。")
        }
        var storedDocument = document
        try prepareSidecars(&storedDocument)
        let sealed = try encrypt(storedDocument.backupData())
        if isRegularFile(fileURL), let current = fileManager.contents(atPath: fileURL.path), (try? decode(current)) != nil {
            for index in (2...3).reversed() {
                let source = backupURL(index - 1)
                let destination = backupURL(index)
                guard isRegularFile(source), let content = fileManager.contents(atPath: source.path), (try? decode(content)) != nil else {
                    try? fileManager.removeItem(at: destination)
                    continue
                }
                try? fileManager.removeItem(at: destination)
                try fileManager.copyItem(at: source, to: destination)
            }
            let first = backupURL(1)
            try? fileManager.removeItem(at: first)
            try fileManager.copyItem(at: fileURL, to: first)
        } else if fileManager.fileExists(atPath: fileURL.path), isRegularFile(fileURL) {
            let quarantine = directory.appendingPathComponent("library.sne.corrupt-\(UUID().uuidString.lowercased())")
            if !fileManager.fileExists(atPath: quarantine.path) {
                try fileManager.copyItem(at: fileURL, to: quarantine)
                try protect(quarantine)
            }
        }
        try sealed.write(to: fileURL, options: .atomic)
        try protect(fileURL)
        for backup in backups where fileManager.fileExists(atPath: backup.path) {
            try protect(backup)
        }
        try? collectSidecars()
    }

    private var backups: [URL] { (1...3).map(backupURL) }
    private func backupURL(_ index: Int) -> URL { directory.appendingPathComponent("library.sne.bak\(index)") }

    private func encrypt(_ data: Data) throws -> Data {
        let box = try AES.GCM.seal(data, using: keyProvider())
        guard let combined = box.combined else { throw DocumentError.invalid("无法加密本地资料库。") }
        return prefix + combined
    }

    private func decode(_ data: Data) throws -> CanvasDocument {
        guard data.starts(with: prefix) else { throw DocumentError.invalid("本地资料库标记无效。") }
        let box = try AES.GCM.SealedBox(combined: Data(data.dropFirst(prefix.count)))
        let plaintext = try AES.GCM.open(box, using: keyProvider())
        return try CanvasDocument(data: plaintext)
    }

    private func prepareSidecars(_ document: inout CanvasDocument) throws {
        for asset in document.assetEntries {
            var values = asset.values
            guard let dataURL = values["dataUrl"]?.string else {
                if values["storage"]?.string == "sidecar" {
                    let sha = values["sha256"]?.string ?? ""
                    let byteSize = values["byteSize"]?.int ?? 0
                    let mimeType = values["mimeType"]?.string ?? ""
                    _ = try readSidecar(sha256: sha, byteSize: byteSize, mimeType: mimeType)
                } else if values["storage"] != nil {
                    throw DocumentError.invalid("附件使用了不支持的本机存储格式。")
                }
                continue
            }
            let (bytes, mimeType) = try parseDataURL(dataURL)
            guard bytes.count <= maxAssetBytes else { throw DocumentError.invalid("单个附件不能超过 8 MiB。") }
            let filename = values["filename"]?.string ?? "attachment.bin"
            guard filename.count <= 255 else { throw DocumentError.invalid("附件文件名不能超过 255 个字符。") }
            if bytes.isEmpty {
                values.removeValue(forKey: "storage")
                values.removeValue(forKey: "sha256")
                values.removeValue(forKey: "byteSize")
                values.removeValue(forKey: "localPath")
                values["filename"] = .string(filename)
                values["mimeType"] = .string(mimeType)
                try document.setAsset(values, boardID: asset.boardID, assetID: asset.assetID)
                continue
            }
            let sha = digest(bytes)
            if values["storage"]?.string == "sidecar" {
                if let prior = values["sha256"]?.string, prior != sha { throw DocumentError.invalid("附件摘要与原件不匹配。") }
                if let prior = values["byteSize"]?.int, prior != Int64(bytes.count) { throw DocumentError.invalid("附件字节数与原件不匹配。") }
            } else if values["storage"] != nil {
                throw DocumentError.invalid("附件使用了不支持的本机存储格式。")
            }
            try writeSidecar(bytes, sha256: sha)
            values["storage"] = .string("sidecar")
            values["filename"] = .string(filename)
            values["mimeType"] = .string(mimeType)
            values["byteSize"] = .integer(Int64(bytes.count))
            values["sha256"] = .string(sha)
            values.removeValue(forKey: "dataUrl")
            values.removeValue(forKey: "blob")
            values.removeValue(forKey: "localPath")
            try document.setAsset(values, boardID: asset.boardID, assetID: asset.assetID)
        }
    }

    private func hydrateAssets(_ document: CanvasDocument) throws -> CanvasDocument {
        var hydrated = document
        for asset in document.assetEntries where asset.values["storage"]?.string == "sidecar" {
            let sha = asset.values["sha256"]?.string ?? ""
            let byteSize = asset.values["byteSize"]?.int ?? 0
            let mimeType = asset.values["mimeType"]?.string ?? ""
            let bytes = try readSidecar(sha256: sha, byteSize: byteSize, mimeType: mimeType)
            var values = asset.values
            values["dataUrl"] = .string("data:\(mimeType);base64,\(bytes.base64EncodedString())")
            try hydrated.setAsset(values, boardID: asset.boardID, assetID: asset.assetID)
        }
        return hydrated
    }

    private func parseDataURL(_ value: String) throws -> (Data, String) {
        guard let comma = value.firstIndex(of: ","), value[..<comma].hasPrefix("data:") else {
            throw DocumentError.invalid("附件格式无效，未保存资料库。")
        }
        let header = String(value[value.index(value.startIndex, offsetBy: 5)..<comma])
        let parts = header.split(separator: ";", omittingEmptySubsequences: false).map(String.init)
        guard parts.count >= 2, parts.last?.lowercased() == "base64" else {
            throw DocumentError.invalid("附件必须使用 Base64 编码。")
        }
        let mimeType = parts[0].isEmpty ? "application/octet-stream" : parts[0].lowercased()
        guard isMIMEType(mimeType), parts.dropFirst().dropLast().allSatisfy({ matches($0, pattern: #"^[a-z0-9!#$&^_.+-]+=[a-z0-9!#$&^_.+-]+$"#) }) else {
            throw DocumentError.invalid("附件 MIME 类型无效。")
        }
        let encoded = String(value[value.index(after: comma)...])
        guard encoded.utf8.count <= ((maxAssetBytes + 2) / 3) * 4,
              let bytes = Data(base64Encoded: encoded) else {
            throw DocumentError.invalid("附件内容无效或超过 8 MiB。")
        }
        return (bytes, mimeType)
    }

    private func writeSidecar(_ bytes: Data, sha256: String) throws {
        let destination = assetURL(sha256)
        if fileManager.fileExists(atPath: destination.path) {
            let existing = try readSidecar(sha256: sha256, byteSize: Int64(bytes.count), mimeType: "application/octet-stream")
            guard existing == bytes else { throw DocumentError.invalid("附件摘要重复但原件内容不一致。") }
            return
        }
        try ensureAssetDirectories()
        let temporary = stagingDirectory.appendingPathComponent("asset-stage-\(UUID().uuidString.lowercased()).tmp")
        defer { try? fileManager.removeItem(at: temporary) }
        try encryptAsset(bytes, sha256: sha256).write(to: temporary, options: .atomic)
        try protect(temporary)
        let handle = try FileHandle(forWritingTo: temporary)
        try handle.synchronize()
        try handle.close()
        do {
            try fileManager.moveItem(at: temporary, to: destination)
        } catch {
            guard fileManager.fileExists(atPath: destination.path) else { throw error }
            let existing = try readSidecar(sha256: sha256, byteSize: Int64(bytes.count), mimeType: "application/octet-stream")
            guard existing == bytes else { throw DocumentError.invalid("附件摘要重复但原件内容不一致。") }
        }
        try protect(destination)
    }

    private func readSidecar(sha256: String, byteSize: Int64, mimeType: String) throws -> Data {
        guard matches(sha256, pattern: #"^[a-f0-9]{64}$"#), byteSize > 0, byteSize <= Int64(maxAssetBytes), isMIMEType(mimeType) else {
            throw DocumentError.invalid("本机附件索引无效。")
        }
        let url = assetURL(sha256)
        guard isRegularFile(url), let stored = fileManager.contents(atPath: url.path), stored.starts(with: assetPrefix) else {
            throw DocumentError.invalid("本机附件文件缺失或格式无效。")
        }
        let box = try AES.GCM.SealedBox(combined: Data(stored.dropFirst(assetPrefix.count)))
        let plain = try AES.GCM.open(box, using: keyProvider(), authenticating: assetAAD(sha256: sha256, byteSize: byteSize))
        guard plain.count == byteSize, digest(plain) == sha256 else { throw DocumentError.invalid("本机附件校验失败。") }
        return plain
    }

    private func encryptAsset(_ bytes: Data, sha256: String) throws -> Data {
        let box = try AES.GCM.seal(bytes, using: keyProvider(), authenticating: assetAAD(sha256: sha256, byteSize: Int64(bytes.count)))
        guard let combined = box.combined else { throw DocumentError.invalid("无法加密本机附件。") }
        return assetPrefix + combined
    }

    private func assetAAD(sha256: String, byteSize: Int64) -> Data {
        Data("SagerNote.asset.v1:\(sha256):\(byteSize)".utf8)
    }

    private func assetURL(_ sha256: String) -> URL { assetDirectory.appendingPathComponent(sha256, isDirectory: false) }

    private func ensureAssetDirectories() throws {
        for url in [assetDirectory, stagingDirectory] {
            if fileManager.fileExists(atPath: url.path) {
                guard isDirectory(url) else { throw DocumentError.invalid("附件目录不是安全的普通目录。") }
            } else {
                try fileManager.createDirectory(at: url, withIntermediateDirectories: false)
                guard isDirectory(url) else { throw DocumentError.invalid("无法创建安全的附件目录。") }
            }
            try protect(url)
        }
    }

    private func cleanStaging() {
        guard isDirectory(stagingDirectory),
              let files = try? fileManager.contentsOfDirectory(at: stagingDirectory, includingPropertiesForKeys: nil) else { return }
        for file in files where matches(file.lastPathComponent, pattern: #"^asset-stage-[a-f0-9-]{36}\.tmp$"#) && isRegularFile(file) {
            try? fileManager.removeItem(at: file)
        }
    }

    private func collectSidecars() throws {
        try ensureAssetDirectories()
        var referenced: Set<String> = []
        let quarantines = (try? fileManager.contentsOfDirectory(at: directory, includingPropertiesForKeys: nil))?.filter {
            $0.lastPathComponent.hasPrefix("library.sne.corrupt-")
        } ?? []
        for snapshot in [fileURL] + backups + quarantines {
            guard fileManager.fileExists(atPath: snapshot.path) else { continue }
            guard isRegularFile(snapshot), let data = fileManager.contents(atPath: snapshot.path) else {
                throw DocumentError.invalid("恢复快照不是普通文件，已跳过附件回收。")
            }
            let stored = try decode(data)
            for asset in stored.assetEntries where asset.values["storage"]?.string == "sidecar" {
                let sha = asset.values["sha256"]?.string ?? ""
                let size = asset.values["byteSize"]?.int ?? 0
                let mime = asset.values["mimeType"]?.string ?? ""
                guard matches(sha, pattern: #"^[a-f0-9]{64}$"#), size > 0, size <= Int64(maxAssetBytes), isMIMEType(mime) else {
                    throw DocumentError.invalid("恢复快照含无效的附件索引，已跳过附件回收。")
                }
                referenced.insert(sha)
            }
        }
        let files = try fileManager.contentsOfDirectory(at: assetDirectory, includingPropertiesForKeys: nil)
        for file in files {
            let name = file.lastPathComponent
            guard matches(name, pattern: #"^[a-f0-9]{64}$"#), isRegularFile(file), !referenced.contains(name) else { continue }
            try fileManager.removeItem(at: file)
        }
    }

    private func protect(_ url: URL) throws {
        try fileManager.setAttributes([.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication], ofItemAtPath: url.path)
    }

    private func isRegularFile(_ url: URL) -> Bool {
        var info = stat()
        return lstat(url.path, &info) == 0 && (info.st_mode & S_IFMT) == S_IFREG
    }

    private func isDirectory(_ url: URL) -> Bool {
        var info = stat()
        return lstat(url.path, &info) == 0 && (info.st_mode & S_IFMT) == S_IFDIR
    }

    private func isMIMEType(_ value: String) -> Bool {
        matches(value, pattern: #"^[a-z0-9][a-z0-9.+-]*/[a-z0-9][a-z0-9.+-]*$"#)
    }

    private func matches(_ value: String, pattern: String) -> Bool {
        value.range(of: pattern, options: .regularExpression) != nil
    }

    private func digest(_ data: Data) -> String {
        SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
    }
}

@MainActor
final class LibraryStore: ObservableObject {
    @Published private(set) var document: CanvasDocument
    @Published var message: String?
    @Published var error: String?
    private let persistence: EncryptedLibraryStore?
    private var preservingUnreadableSource = false
    private var sessionBoardID: String?

    var activeBoardID: String {
        guard let sessionBoardID, document.boards[sessionBoardID] != nil else { return document.currentID }
        return sessionBoardID
    }

    var activeBoard: JSONValue {
        document.boards[activeBoardID] ?? .object([:])
    }

    init() {
        var resolved: EncryptedLibraryStore?
        var initialDocument = CanvasDocument.empty()
        var initialMessage: String?
        var initialError: String?
        do {
#if DEBUG
            let fixture: CanvasDocument?
            fixture = try UITestLibraryFixture.requestedDocument()
            let store = try EncryptedLibraryStore(directory: fixture == nil ? nil : UITestLibraryFixture.directory)
            let loaded: LibraryLoadResult?
            if fixture == nil {
                loaded = try store.load()
            } else {
                loaded = nil
            }
            let documentToOpen = fixture ?? loaded?.document
            let shouldSeedFixture = fixture != nil
            let status: String?
            if fixture != nil {
                status = "资料仅保存在本机。"
            } else if let recoveredFrom = loaded?.recoveredFrom {
                status = "已从恢复副本（\(recoveredFrom)）打开资料库。保存后会创建新的恢复点。"
            } else {
                status = nil
            }
#else
            let store = try EncryptedLibraryStore()
            let loaded = try store.load()
            let documentToOpen = loaded?.document
            let shouldSeedFixture = false
            let status: String?
            if let recoveredFrom = loaded?.recoveredFrom {
                status = "已从恢复副本（\(recoveredFrom)）打开资料库。保存后会创建新的恢复点。"
            } else {
                status = nil
            }
#endif
            resolved = store
            if let documentToOpen {
                if shouldSeedFixture { try store.save(documentToOpen) }
                initialDocument = documentToOpen
                initialMessage = status
            } else {
                try store.save(initialDocument)
                initialMessage = "资料仅保存在本机。"
            }
        } catch {
            initialError = error.localizedDescription
            initialMessage = "无法安全打开本机资料库；原文件已保留，请先导入可读取的备份。"
            preservingUnreadableSource = true
        }
        persistence = resolved
        document = initialDocument
        sessionBoardID = initialDocument.currentID
        message = initialMessage
        self.error = initialError
    }

    func update(_ change: (inout CanvasDocument) throws -> Void) {
        do {
            var next = document
            if let sessionBoardID, next.boards[sessionBoardID] != nil {
                try next.selectBoard(sessionBoardID)
            }
            try change(&next)
            if next == document {
                if !preservingUnreadableSource, error != nil { error = nil }
                return
            }
            var withoutSessionRouting = next
            if withoutSessionRouting.boards[document.currentID] != nil {
                try withoutSessionRouting.selectBoard(document.currentID)
            }
            if withoutSessionRouting == document {
                if !preservingUnreadableSource, error != nil { error = nil }
                return
            }
            try next.validate()
            guard !preservingUnreadableSource, let persistence else {
                throw DocumentError.invalid("本机资料库暂时无法安全保存。请先导入可读取的备份；原文件仍保留。")
            }
            try persistence.save(next)
            document = next
            sessionBoardID = next.currentID
            error = nil
            message = "已保存在本机。"
        } catch let failure { self.error = failure.localizedDescription }
    }

    /// Route changes are session state. Keep them out of the published document until a
    /// real content edit so navigation never invalidates every document view.
    func selectBoardForSession(_ id: String) {
        guard document.boards[id] != nil else { return }
        sessionBoardID = id
    }

    func export() throws -> Data {
        guard !preservingUnreadableSource else { throw DocumentError.invalid("资料库无法读取。为避免导出空白资料，请先恢复本地数据或导入其他备份。") }
        return try document.portableBackupData()
    }

    func importBackup(_ data: Data) {
        do {
            let next = try CanvasDocument(backupData: data)
            guard let persistence else { throw DocumentError.invalid("本机存储暂不可用，无法恢复备份。") }
            try persistence.save(next)
            document = next
            sessionBoardID = next.currentID
            preservingUnreadableSource = false
            error = nil
            message = "备份已恢复到本机。"
        } catch let failure { self.error = failure.localizedDescription }
    }
}

