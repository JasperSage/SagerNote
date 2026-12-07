import CryptoKit
import Combine
import Foundation
import Security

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

/// AES-GCM encrypted local snapshot plus three validated recovery copies.
final class EncryptedLibraryStore {
    private let directory: URL
    private let fileURL: URL
    private let fileManager: FileManager
    private let keyProvider: () throws -> SymmetricKey
    private let prefix = Data([0x53, 0x4e, 0x45, 0x31]) // SNE1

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
        try fileManager.createDirectory(at: self.directory, withIntermediateDirectories: true)
        try fileManager.setAttributes([.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication], ofItemAtPath: self.directory.path)
    }

    func load() throws -> LibraryLoadResult? {
        if fileManager.fileExists(atPath: fileURL.path) {
            do {
                guard let primary = fileManager.contents(atPath: fileURL.path) else { throw DocumentError.invalid("无法读取本机资料库文件。") }
                return LibraryLoadResult(document: try decode(primary), recoveredFrom: nil)
            }
            catch {
                for backup in backups {
                    guard let data = fileManager.contents(atPath: backup.path), let document = try? decode(data) else { continue }
                    return LibraryLoadResult(document: document, recoveredFrom: backup.lastPathComponent)
                }
                throw DocumentError.invalid("本地资料库和恢复副本都无法读取。原文件已保留；请尝试导入之前导出的备份。")
            }
        }
        for backup in backups {
            guard let data = fileManager.contents(atPath: backup.path), let document = try? decode(data) else { continue }
            return LibraryLoadResult(document: document, recoveredFrom: backup.lastPathComponent)
        }
        return nil
    }

    func save(_ document: CanvasDocument) throws {
        try document.validate()
        let sealed = try encrypt(document.backupData())
        if let current = fileManager.contents(atPath: fileURL.path), (try? decode(current)) != nil {
            for index in (2...3).reversed() {
                let source = backupURL(index - 1)
                let destination = backupURL(index)
                guard let content = fileManager.contents(atPath: source.path), (try? decode(content)) != nil else {
                    try? fileManager.removeItem(at: destination)
                    continue
                }
                try? fileManager.removeItem(at: destination)
                try fileManager.copyItem(at: source, to: destination)
            }
            let first = backupURL(1)
            try? fileManager.removeItem(at: first)
            try fileManager.copyItem(at: fileURL, to: first)
        } else if fileManager.fileExists(atPath: fileURL.path) {
            let quarantine = directory.appendingPathComponent("library.sne.corrupt-\(Int(Date().timeIntervalSince1970))")
            if !fileManager.fileExists(atPath: quarantine.path) {
                try fileManager.copyItem(at: fileURL, to: quarantine)
                try fileManager.setAttributes([.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication], ofItemAtPath: quarantine.path)
            }
        }
        try sealed.write(to: fileURL, options: .atomic)
        try fileManager.setAttributes([.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication], ofItemAtPath: fileURL.path)
        for backup in backups where fileManager.fileExists(atPath: backup.path) {
            try fileManager.setAttributes([.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication], ofItemAtPath: backup.path)
        }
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
}

@MainActor
final class LibraryStore: ObservableObject {
    @Published private(set) var document: CanvasDocument
    @Published var message: String?
    @Published var error: String?
    private let persistence: EncryptedLibraryStore?
    private var preservingUnreadableSource = false

    init() {
        var resolved: EncryptedLibraryStore?
        var initialDocument = CanvasDocument.empty()
        var initialMessage: String?
        var initialError: String?
        do {
            let store = try EncryptedLibraryStore()
            resolved = store
            if let loaded = try store.load() {
                initialDocument = loaded.document
                initialMessage = loaded.recoveredFrom.map { "已从恢复副本（\($0)）打开资料库。保存后会创建新的恢复点。" }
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
        message = initialMessage
        self.error = initialError
    }

    func update(_ change: (inout CanvasDocument) throws -> Void) {
        do {
            var next = document
            try change(&next)
            try next.validate()
            if next == document {
                if !preservingUnreadableSource { error = nil }
                return
            }
            guard !preservingUnreadableSource, let persistence else {
                throw DocumentError.invalid("本机资料库暂时无法安全保存。请先导入可读取的备份；原文件仍保留。")
            }
            try persistence.save(next)
            document = next
            error = nil
            message = "已保存在本机。"
        } catch { error = error.localizedDescription }
    }

    func export() throws -> Data {
        guard !preservingUnreadableSource else { throw DocumentError.invalid("资料库无法读取。为避免导出空白资料，请先恢复本地数据或导入其他备份。") }
        return try document.backupData()
    }

    func importBackup(_ data: Data) {
        do {
            let next = try CanvasDocument(backupData: data)
            guard let persistence else { throw DocumentError.invalid("本机存储暂不可用，无法恢复备份。") }
            try persistence.save(next)
            document = next
            preservingUnreadableSource = false
            error = nil
            message = "备份已恢复到本机。"
        } catch { error = error.localizedDescription }
    }
}
