import CryptoKit
import Foundation
import ZIPFoundation

/// Interoperable ZIP backup codec shared with Web and Android.
enum SagerBundle {
    static let maxArchiveBytes = 38 * 1024 * 1024
    private static let maxManifestBytes = 4 * 1024 * 1024
    private static let maxAssetBytes = 8 * 1024 * 1024
    private static let maxTotalAssetBytes = 32 * 1024 * 1024
    private static let maxAssetCount = 4096
    private static let idPattern = #"^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$"#
    private static let hashPattern = #"^[a-f0-9]{64}$"#
    private static let assetPathPattern = #"^assets/[a-f0-9]{64}$"#
    private static let mimePattern = #"^[A-Za-z0-9][A-Za-z0-9.+-]*/[A-Za-z0-9][A-Za-z0-9.+-]*$"#

    private struct AssetReference {
        let key: String
        let boardID: String
        let assetID: String
        let sha256: String
        let byteSize: Int64
        let mimeType: String
    }

    /// Reads file-provider URLs without ever loading an unbounded archive into memory.
    static func read(from url: URL) throws -> Data {
        let handle = try FileHandle(forReadingFrom: url)
        defer { try? handle.close() }
        var data = Data()
        while let chunk = try handle.read(upToCount: 64 * 1024), !chunk.isEmpty {
            guard chunk.count <= maxArchiveBytes - data.count else {
                throw DocumentError.invalid("附件包超过 38 MiB。")
            }
            data.append(chunk)
        }
        guard data.count >= 22 else { throw DocumentError.invalid("附件包为空或已损坏。") }
        return data
    }

    /// Converts a portable JSON backup into the shared manifest + content-addressed ZIP format.
    static func pack(_ backupData: Data) throws -> Data {
        _ = try CanvasDocument(backupData: backupData)
        var envelope = try JSONDecoder().decode(JSONValue.self, from: backupData)
        guard envelope["format"]?.string == "sagernote.library",
              envelope["version"]?.int == 1,
              var state = envelope["state"],
              var boards = state["boards"]?.object else {
            throw DocumentError.invalid("请选择完整的 SagerNote 资料库备份。")
        }

        var payloads: [String: Data] = [:]
        var descriptors: [JSONValue] = []
        var totalAssetBytes = 0

        for boardID in boards.keys.sorted() {
            guard var board = boards[boardID], var assets = board["assets"]?.object else { continue }
            for assetID in assets.keys.sorted() {
                guard var asset = assets[assetID]?.object else {
                    throw DocumentError.invalid("附件记录无效。")
                }
                guard let dataURL = asset["dataUrl"]?.string else {
                    if asset["storage"]?.string == "sidecar" {
                        throw DocumentError.invalid("附件原件尚未读取，无法生成完整备份。")
                    }
                    continue
                }
                let (mimeType, bytes) = try decodeDataURL(dataURL)
                if bytes.isEmpty { continue }
                guard matches(boardID, pattern: idPattern), matches(assetID, pattern: idPattern) else {
                    throw DocumentError.invalid("附件所属画板或附件标识无效。")
                }
                guard bytes.count <= maxAssetBytes else {
                    throw DocumentError.invalid("单个附件不能超过 8 MiB。")
                }

                let sha = digest(bytes)
                let path = "assets/\(sha)"
                if let prior = payloads[sha] {
                    guard prior == bytes else { throw DocumentError.invalid("附件摘要冲突。") }
                } else {
                    guard bytes.count <= maxTotalAssetBytes - totalAssetBytes else {
                        throw DocumentError.invalid("附件总量不能超过 32 MiB。")
                    }
                    totalAssetBytes += bytes.count
                    payloads[sha] = bytes
                }
                guard descriptors.count < maxAssetCount else {
                    throw DocumentError.invalid("资料库附件不能超过 4096 个。")
                }

                let filename = asset["filename"]?.string.flatMap { $0.isEmpty ? nil : $0 } ?? "attachment.bin"
                guard filename.utf16.count <= 255 else {
                    throw DocumentError.invalid("附件文件名过长。")
                }
                asset["storage"] = .string("sidecar")
                asset["filename"] = .string(filename)
                asset["mimeType"] = .string(mimeType)
                asset["byteSize"] = .integer(Int64(bytes.count))
                asset["sha256"] = .string(sha)
                asset["dataUrl"] = nil
                asset["blob"] = nil
                asset["localPath"] = nil
                assets[assetID] = .object(asset)
                descriptors.append(.object([
                    "boardId": .string(boardID),
                    "assetId": .string(assetID),
                    "sha256": .string(sha),
                    "byteSize": .integer(Int64(bytes.count)),
                    "path": .string(path)
                ]))
            }
            board["assets"] = .object(assets)
            boards[boardID] = board
        }

        state["boards"] = .object(boards)
        envelope["state"] = state
        let manifest: JSONValue = .object([
            "format": .string("sagernote.bundle"),
            "version": .integer(1),
            "library": envelope,
            "assets": .array(descriptors)
        ])
        let manifestData = try encode(manifest)
        guard manifestData.count <= maxManifestBytes else {
            throw DocumentError.invalid("附件包清单超过 4 MiB。")
        }

        let archive = try Archive(accessMode: .create)
        try add(manifestData, at: "manifest.json", to: archive)
        for sha in payloads.keys.sorted() {
            guard let bytes = payloads[sha] else { continue }
            try add(bytes, at: "assets/\(sha)", to: archive)
        }
        guard let result = archive.data else {
            throw DocumentError.invalid("无法生成附件包。")
        }
        guard result.count <= maxArchiveBytes else {
            throw DocumentError.invalid("生成的附件包超过 38 MiB。")
        }
        return result
    }

    /// Validates ZIP members, hashes and sidecar metadata, then returns a portable JSON backup.
    static func unpack(_ archiveData: Data) throws -> Data {
        guard archiveData.count >= 22, archiveData.count <= maxArchiveBytes else {
            throw DocumentError.invalid("附件包大小不受支持。")
        }
        let archive: Archive
        do { archive = try Archive(data: archiveData, accessMode: .read) }
        catch { throw DocumentError.invalid("附件包损坏或无法读取。") }

        let entries = Array(archive)
        guard !entries.isEmpty, entries.count <= maxAssetCount + 1 else {
            throw DocumentError.invalid("附件包文件数量无效。")
        }
        var members: [String: Data] = [:]
        var totalAssetBytes = 0
        for entry in entries {
            let path = entry.path
            guard entry.type == .file,
                  path == "manifest.json" || matches(path, pattern: assetPathPattern),
                  !path.contains("\\"),
                  !path.split(separator: "/", omittingEmptySubsequences: false).contains(where: { $0 == "." || $0 == ".." || $0.isEmpty }),
                  members[path] == nil else {
                throw DocumentError.invalid("附件包包含重复文件或不安全的路径。")
            }
            let isManifest = path == "manifest.json"
            let sizeLimit = isManifest ? maxManifestBytes : maxAssetBytes
            guard entry.uncompressedSize <= UInt64(sizeLimit) else {
                throw DocumentError.invalid(isManifest ? "附件包清单超过 4 MiB。" : "单个附件超过 8 MiB。")
            }
            if !isManifest {
                let size = Int(entry.uncompressedSize)
                guard size <= maxTotalAssetBytes - totalAssetBytes else {
                    throw DocumentError.invalid("附件总量超过 32 MiB。")
                }
                totalAssetBytes += size
            }
            let bytes = try read(entry, from: archive, limit: sizeLimit)
            guard bytes.count == Int(entry.uncompressedSize) else {
                throw DocumentError.invalid("附件包文件大小与 ZIP 目录不一致。")
            }
            members[path] = bytes
        }

        guard let manifestData = members["manifest.json"] else {
            throw DocumentError.invalid("附件包缺少 manifest.json。")
        }
        let manifest: JSONValue
        do { manifest = try JSONDecoder().decode(JSONValue.self, from: manifestData) }
        catch { throw DocumentError.invalid("附件包清单无法读取。") }
        guard manifest["format"]?.string == "sagernote.bundle",
              manifest["version"]?.int == 1,
              var envelope = manifest["library"],
              envelope["format"]?.string == "sagernote.library",
              envelope["version"]?.int == 1,
              var state = envelope["state"],
              var boards = state["boards"]?.object,
              let rawDescriptors = manifest["assets"]?.array else {
            throw DocumentError.invalid("附件包格式或版本不受支持。")
        }

        var expected: [String: AssetReference] = [:]
        for boardID in boards.keys.sorted() {
            guard let board = boards[boardID]?.object else {
                throw DocumentError.invalid("附件包中的画板格式无效。")
            }
            for (assetID, assetValue) in board["assets"]?.object ?? [:] {
                guard let asset = assetValue.object, asset["storage"]?.string == "sidecar" else { continue }
                guard matches(boardID, pattern: idPattern), matches(assetID, pattern: idPattern),
                      let sha = asset["sha256"]?.string, matches(sha, pattern: hashPattern),
                      let size = asset["byteSize"]?.int, size > 0, size <= Int64(maxAssetBytes),
                      let mimeType = asset["mimeType"]?.string, matches(mimeType, pattern: mimePattern),
                      let filename = asset["filename"]?.string, !filename.isEmpty, filename.utf16.count <= 255,
                      asset["dataUrl"] == nil else {
                    throw DocumentError.invalid("附件包中的附件信息无效。")
                }
                let key = assetKey(boardID, assetID)
                guard expected[key] == nil else { throw DocumentError.invalid("附件包包含重复附件标识。") }
                expected[key] = AssetReference(
                    key: key, boardID: boardID, assetID: assetID,
                    sha256: sha, byteSize: size, mimeType: mimeType
                )
                guard expected.count <= maxAssetCount else {
                    throw DocumentError.invalid("资料库附件不能超过 4096 个。")
                }
            }
        }

        guard rawDescriptors.count <= maxAssetCount, rawDescriptors.count == expected.count else {
            throw DocumentError.invalid("附件清单与画板内容不一致。")
        }
        var described = Set<String>()
        var expectedPaths: Set<String> = ["manifest.json"]
        var sizeByHash: [String: Int64] = [:]
        for raw in rawDescriptors {
            guard let descriptor = raw.object,
                  let boardID = descriptor["boardId"]?.string,
                  let assetID = descriptor["assetId"]?.string,
                  let reference = expected[assetKey(boardID, assetID)],
                  let sha = descriptor["sha256"]?.string,
                  let byteSize = descriptor["byteSize"]?.int,
                  let path = descriptor["path"]?.string,
                  matches(boardID, pattern: idPattern), matches(assetID, pattern: idPattern),
                  sha == reference.sha256, byteSize == reference.byteSize,
                  matches(path, pattern: assetPathPattern), path == "assets/\(sha)",
                  described.insert(reference.key).inserted else {
                throw DocumentError.invalid("附件清单与画板内容不一致。")
            }
            if let priorSize = sizeByHash[sha], priorSize != byteSize {
                throw DocumentError.invalid("相同附件摘要声明了不同的文件大小。")
            }
            sizeByHash[sha] = byteSize
            expectedPaths.insert(path)
        }
        guard described.count == expected.count,
              Set(members.keys) == expectedPaths else {
            throw DocumentError.invalid("附件包缺少原件或包含未声明的文件。")
        }

        var assetsByHash: [String: Data] = [:]
        for (sha, size) in sizeByHash {
            guard let bytes = members["assets/\(sha)"],
                  bytes.count == size, digest(bytes) == sha else {
                throw DocumentError.invalid("附件摘要校验失败，未恢复资料库。")
            }
            assetsByHash[sha] = bytes
        }
        for reference in expected.values {
            guard var board = boards[reference.boardID]?.object,
                  var assets = board["assets"]?.object,
                  var asset = assets[reference.assetID]?.object,
                  let bytes = assetsByHash[reference.sha256] else {
                throw DocumentError.invalid("附件原件无法关联到画板。")
            }
            asset["dataUrl"] = .string("data:\(reference.mimeType);base64,\(bytes.base64EncodedString())")
            asset["storage"] = nil
            asset["byteSize"] = nil
            asset["sha256"] = nil
            asset["localPath"] = nil
            assets[reference.assetID] = .object(asset)
            board["assets"] = .object(assets)
            boards[reference.boardID] = .object(board)
        }
        state["boards"] = .object(boards)
        envelope["state"] = state
        let backupData = try encode(envelope)
        _ = try CanvasDocument(backupData: backupData)
        return backupData
    }

    private static func add(_ bytes: Data, at path: String, to archive: Archive) throws {
        try archive.addEntry(
            with: path,
            type: .file,
            uncompressedSize: Int64(bytes.count),
            bufferSize: 64 * 1024,
            provider: { position, size in
                let start = Int(position)
                guard start >= 0, size > 0, start < bytes.count else { return Data() }
                return bytes.subdata(in: start..<min(start + size, bytes.count))
            }
        )
    }

    private static func read(_ entry: Entry, from archive: Archive, limit: Int) throws -> Data {
        var output = Data()
        do {
            let checksum = try archive.extract(entry, bufferSize: 64 * 1024, consumer: { chunk in
                guard chunk.count <= limit - output.count else {
                    throw DocumentError.invalid("附件包内容超过允许大小。")
                }
                output.append(chunk)
            })
            guard checksum == entry.checksum else {
                throw DocumentError.invalid("附件包文件校验失败。")
            }
        } catch let error as DocumentError {
            throw error
        } catch {
            throw DocumentError.invalid("附件包内容无法通过 ZIP 校验。")
        }
        return output
    }

    private static func decodeDataURL(_ dataURL: String) throws -> (String, Data) {
        guard let comma = dataURL.firstIndex(of: ",") else {
            throw DocumentError.invalid("附件编码无效。")
        }
        let header = String(dataURL[..<comma])
        guard header.hasPrefix("data:"), header.hasSuffix(";base64") else {
            throw DocumentError.invalid("附件必须使用 Base64 编码。")
        }
        let mimeType = String(header.dropFirst(5).dropLast(7)).lowercased()
        guard matches(mimeType, pattern: mimePattern) else {
            throw DocumentError.invalid("附件 MIME 类型无效。")
        }
        let encoded = String(dataURL[dataURL.index(after: comma)...])
        guard encoded.utf8.count <= ((maxAssetBytes + 2) / 3) * 4,
              let bytes = Data(base64Encoded: encoded) else {
            throw DocumentError.invalid("附件 Base64 数据无效或超过 8 MiB。")
        }
        guard bytes.count <= maxAssetBytes else {
            throw DocumentError.invalid("单个附件不能超过 8 MiB。")
        }
        return (mimeType, bytes)
    }

    private static func encode(_ value: JSONValue) throws -> Data {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.sortedKeys, .withoutEscapingSlashes]
        return try encoder.encode(value)
    }

    private static func digest(_ data: Data) -> String {
        SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
    }

    private static func matches(_ value: String, pattern: String) -> Bool {
        value.range(of: pattern, options: .regularExpression) != nil
    }

    private static func assetKey(_ boardID: String, _ assetID: String) -> String {
        boardID + "\u{0}" + assetID
    }
}
