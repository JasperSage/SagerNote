import CryptoKit
import XCTest
import ZIPFoundation
@testable import SagerNote

final class CanvasDocumentTests: XCTestCase {
#if DEBUG
    func testNestedFolderScrollFixtureHasEnoughRowsToExerciseScrolling() throws {
        let document = try UITestLibraryFixture.nestedFolderScrollDocument()
        let parent = try XCTUnwrap(document.libraryItems.first(where: { $0.name == UITestLibraryFixture.parentFolderName }))
        let child = try XCTUnwrap(document.libraryItems.first(where: { $0.name == UITestLibraryFixture.childFolderName }))
        let rows = document.libraryItems.filter { $0.parent == child.id && $0.kind == "canvas" }

        XCTAssertEqual(parent.parent, nil)
        XCTAssertEqual(child.parent, parent.id)
        XCTAssertEqual(Set(rows.map(\.name)), Set(UITestLibraryFixture.boardNames))
        XCTAssertEqual(rows.count, 14)
        XCTAssertEqual(document.currentBoard["title"]?.string, "我的画板")
        try document.validate()
    }
#endif

    func testNewCardRoundTripsAndPreservesUnknownSchemaFields() throws {
        var document = try CanvasDocument(data: fixture())
        let newID = try document.addCard(title: "下一步", body: "- [ ] 和团队确认")
        try document.validate()

        let restored = try CanvasDocument(data: document.backupData())
        XCTAssertEqual(restored.cards.first(where: { $0.id == newID })?.body, "- [ ] 和团队确认")
        XCTAssertEqual(restored.raw["futureState"]?.string, "preserve-me")
        XCTAssertEqual(restored.currentBoard["futureBoardField"]?.string, "also-preserve")
    }

    func testFolderCanContainBoardsAndRoundTrips() throws {
        var document = try CanvasDocument(data: fixture())
        try document.createFolder(title: "研究资料")
        let folder = try XCTUnwrap(document.libraryItems.first(where: { $0.name == "研究资料" }))
        XCTAssertEqual(folder.kind, "folder")
        XCTAssertNil(folder.parent)

        let boardID = try document.createBoard(title: "访谈分析", parent: folder.id)
        let nestedBoard = try XCTUnwrap(document.libraryItems.first(where: { $0.id == boardID }))
        XCTAssertEqual(nestedBoard.kind, "canvas")
        XCTAssertEqual(nestedBoard.parent, folder.id)

        let restored = try CanvasDocument(backupData: document.backupData())
        XCTAssertEqual(restored.libraryItems.first(where: { $0.id == folder.id })?.name, "研究资料")
        XCTAssertEqual(restored.libraryItems.first(where: { $0.id == boardID })?.parent, folder.id)
        try restored.validate()
    }

    func testRecoveredCardCopiesDraftReferencesWithoutReplacingSource() throws {
        var document = try CanvasDocument(data: fixture())
        let source = try XCTUnwrap(document.cards.first(where: { $0.id == "n_one" }))
        let ref: JSONValue = .object(["id": .string(source.id), "rev": .integer(source.rev), "title": .string(source.title)])
        let recoveredID = try document.addCard(title: "恢复的旧结论", body: "保留正文", refs: [ref])

        XCTAssertEqual(document.cards.first(where: { $0.id == "n_one" }), source)
        XCTAssertEqual(document.cards.first(where: { $0.id == recoveredID })?.raw["refs"]?.array, [ref])
        try document.validate()
    }

    func testLegacyStateMigrationPreservesReferencesAndAddsRequiredFields() throws {
        let legacy = Data(#"{"version":1,"current":"b1","boards":{"b1":{"title":"旧画板","futureBoardField":"保留","cards":[{"id":"n_a","kind":"note","title":"起点","body":""},{"id":"n_b","kind":"note","title":"后续","body":"","refs":[{"id":"n_a"}]}]}}}"#.utf8)
        let document = try CanvasDocument(data: legacy)
        XCTAssertEqual(document.currentBoard["next"]?.int, 3)
        XCTAssertEqual(document.cards.map(\.id), ["n_a", "n_b"])
        XCTAssertEqual(document.cards.first?.rev, 1)
        XCTAssertEqual(document.currentBoard["futureBoardField"]?.string, "保留")
        XCTAssertEqual(document.currentBoard["flow"]?["links"]?.array?.count, 1)
        try document.validate()
    }

    func testRestoreAcceptsOnlyFullLibraryBackup() throws {
        let backup = try CanvasDocument(data: fixture()).backupData()
        XCTAssertEqual(try CanvasDocument(backupData: backup).boards.count, 1)

        let canvasPack = Data(#"{"format":"sagernote.canvas","version":2,"board":{"title":"单张画板","cards":[]}}"#.utf8)
        XCTAssertThrowsError(try CanvasDocument(backupData: canvasPack))
        XCTAssertThrowsError(try CanvasDocument(backupData: fixture()))
    }

    func testEditUsesRevisionCheckAndKeepsExtraCardProperties() throws {
        var document = try CanvasDocument(data: fixture())
        try document.editCard("n_one", expectedRev: 1, title: "改过的标题", body: "正文")
        XCTAssertEqual(document.cards.first?.rev, 2)
        XCTAssertEqual(document.cards.first?.raw["externalRef"]?.string, "ref-1")
        XCTAssertThrowsError(try document.editCard("n_one", expectedRev: 1, title: "冲突", body: ""))
    }

    func testCustomCardEditWritesTypedValuesAndPreservesUnknownFields() throws {
        var document = try CanvasDocument(data: customFixture())
        try document.editCustomCard(
            "c_one", expectedRev: 1, title: "已确认决策", body: "补充正文",
            values: ["status": .string("已决定"), "future_note": .string("保留原值")]
        )

        let card = try XCTUnwrap(document.cards.first)
        XCTAssertEqual(card.title, "已确认决策")
        XCTAssertEqual(card.body, "补充正文")
        XCTAssertEqual(card.rev, 2)
        XCTAssertEqual(card.raw["values"]?["status"]?.string, "已决定")
        XCTAssertEqual(card.raw["values"]?["future_note"]?.string, "保留原值")
        XCTAssertEqual(card.raw["externalRef"]?.string, "ref-custom")
        XCTAssertThrowsError(try document.editCustomCard("c_one", expectedRev: 1, title: "冲突", body: "", values: [:]))
        try document.validate()
    }

    func testAgentPatchCanEditOnlySelectedCardAndBodyOnly() throws {
        let patch = try AgentPatch(data: Data(#"{"format":"sagernote.selection-edit","version":1,"board_id":"b1","changes":[{"id":"n_one","rev":1,"text":"更新后的正文"}]}"#.utf8))
        var document = try CanvasDocument(data: fixture())
        try document.apply(patch, selectedIDs: ["n_one"])
        XCTAssertEqual(document.cards.first?.body, "更新后的正文")
        XCTAssertEqual(document.cards.first?.rev, 2)

        XCTAssertThrowsError(try document.apply(patch, selectedIDs: ["other-card"]))
    }

    func testAgentPatchSeparatesReferencesAndTargetsAndMergesSparseFields() throws {
        let patch = try selectionPatch("change_owner")
        let references = try selectionReferences()
        let targets = try selectionTargets()
        var document = try CanvasDocument(data: agentFixture())
        let sourceBefore = try XCTUnwrap(document.cards.first(where: { $0.id == "voice_source" }))

        try document.apply(patch, referenceIDs: references, targetIDs: targets)

        let conclusion = try XCTUnwrap(document.cards.first(where: { $0.id == "conclusion" }))
        XCTAssertEqual(conclusion.rev, 4)
        XCTAssertEqual(conclusion.raw["values"]?["owner"]?.string, "Agent 建议")
        XCTAssertEqual(conclusion.raw["values"]?["tags"]?.array?.count, 2)
        XCTAssertEqual(conclusion.raw["values"]?["source"]?.object?["id"]?.string, "voice_source")
        let confidence = conclusion.raw["values"]?["future_field"]?.object?["confidence"]
        if case let .number(value)? = confidence {
            XCTAssertEqual(value, 0.91, accuracy: 0.000001)
        } else {
            XCTFail("Expected the unknown confidence value to be preserved.")
        }
        XCTAssertEqual(conclusion.raw["future_card_field"]?.object?["version"]?.int, 7)
        XCTAssertEqual(document.cards.first(where: { $0.id == "voice_source" }), sourceBefore)
        try document.validate()
    }

    func testAgentRejectsReadonlyStaleUnknownAndPartialChangesAtomically() throws {
        let references = try selectionReferences()
        let targets = try selectionTargets()
        for name in ["stale", "reference_write", "unknown_field", "media_write", "partial_out_of_scope"] {
            let patch = try selectionPatch(name)
            var document = try CanvasDocument(data: agentFixture())
            let before = document.raw
            XCTAssertThrowsError(try document.apply(patch, referenceIDs: references, targetIDs: targets))
            XCTAssertEqual(document.raw, before)
        }
    }

    func testAgentNoopAndExplicitFieldClearDoNotDropOtherValues() throws {
        let references = try selectionReferences()
        let targets = try selectionTargets()
        let noop = try selectionPatch("no_change")
        var document = try CanvasDocument(data: agentFixture())
        let before = document.raw
        try document.apply(noop, referenceIDs: references, targetIDs: targets)
        XCTAssertEqual(document.raw, before)

        for name in ["clear_owner", "clear_owner_empty"] {
            var clearedDocument = try CanvasDocument(data: agentFixture())
            try clearedDocument.apply(try selectionPatch(name), referenceIDs: references, targetIDs: targets)
            let conclusion = try XCTUnwrap(clearedDocument.cards.first(where: { $0.id == "conclusion" }))
            XCTAssertNil(conclusion.raw["values"]?["owner"])
            XCTAssertEqual(conclusion.raw["values"]?["tags"]?.array?.count, 2)
            XCTAssertNotNil(conclusion.raw["values"]?["future_field"])
            XCTAssertEqual(conclusion.rev, 4)
        }
    }

    func testMoveAvailabilityMatchesDependencyValidation() throws {
        var document = try CanvasDocument(data: fixture())
        XCTAssertFalse(document.canMoveCard("n_one", delta: -1))
        XCTAssertThrowsError(try document.moveCard("n_one", delta: 1))

        let unrelated = try document.addCard(title: "无关联卡片", body: "")
        XCTAssertTrue(document.canMoveCard(unrelated, delta: -1))
        try document.moveCard(unrelated, delta: -1)
        XCTAssertTrue(document.canMoveCard("n_two", delta: -1))
        try document.moveCard("n_two", delta: -1)
        XCTAssertFalse(document.canMoveCard("n_two", delta: -1))
        let beforeRejectedMove = document.raw
        XCTAssertThrowsError(try document.moveCard("n_two", delta: -1))
        XCTAssertEqual(document.raw, beforeRejectedMove)
    }

    func testLinkIsDirectionalAndFollowsCanvasOrder() throws {
        var document = try CanvasDocument(data: fixture())
        XCTAssertThrowsError(try document.linkCards(from: "n_two", to: "n_one"))
        let third = try document.addCard(title: "第三条", body: "")
        try document.linkCards(from: "n_two", to: third)
        try document.linkCards(from: "n_two", to: third)
        XCTAssertEqual(document.currentBoard["flow"]?["links"]?.array?.count, 2)
    }

    func testEncryptedStoreRecoversLastGoodSnapshot() throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        defer { try? FileManager.default.removeItem(at: directory) }
        let key = SymmetricKey(data: Data(repeating: 7, count: 32))
        let store = try EncryptedLibraryStore(directory: directory, keyProvider: { key })
        var document = CanvasDocument.empty()
        try store.save(document)
        _ = try document.addCard(title: "已保存", body: "保留旧版快照")
        try store.save(document)
        let encrypted = try Data(contentsOf: directory.appendingPathComponent("library.sne"))
        XCTAssertFalse(String(decoding: encrypted, as: UTF8.self).contains("保留旧版快照"))

        try Data("broken".utf8).write(to: directory.appendingPathComponent("library.sne"))
        let recovered = try XCTUnwrap(store.load())
        XCTAssertEqual(recovered.recoveredFrom, "library.sne.bak1")
        XCTAssertTrue(recovered.document.cards.isEmpty)
    }

    func testEncryptedSidecarHydratesAndPortableBackupInlinesMedia() throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        defer { try? FileManager.default.removeItem(at: directory) }
        let key = SymmetricKey(data: Data(repeating: 9, count: 32))
        let store = try EncryptedLibraryStore(directory: directory, keyProvider: { key })
        let payload = Data("private voice transcript fixture".utf8)
        let base64 = payload.base64EncodedString()
        var document = CanvasDocument.empty()
        let boardID = document.currentID
        try document.setAsset([
            "filename": .string("voice.txt"),
            "dataUrl": .string("data:text/plain;charset=utf-8;base64,\(base64)")
        ], boardID: boardID, assetID: "asset_voice")

        try store.save(document)
        let sha = SHA256.hash(data: payload).map { String(format: "%02x", $0) }.joined()
        let sidecarURL = directory.appendingPathComponent("assets", isDirectory: true).appendingPathComponent(sha)
        let ciphertext = try Data(contentsOf: sidecarURL)
        XCTAssertTrue(ciphertext.starts(with: Data([0x53, 0x4e, 0x41, 0x31])))
        XCTAssertNil(ciphertext.range(of: payload), "The app-private asset sidecar must not contain plaintext media.")
        let snapshot = try Data(contentsOf: directory.appendingPathComponent("library.sne"))
        XCTAssertNil(snapshot.range(of: Data("data:text/plain".utf8)), "The encrypted snapshot must store only sidecar metadata.")

        let loaded = try XCTUnwrap(store.load()).document
        let runtimeAsset = try XCTUnwrap(loaded.assetEntries.first)
        XCTAssertEqual(runtimeAsset.values["storage"]?.string, "sidecar")
        XCTAssertEqual(runtimeAsset.values["sha256"]?.string, sha)
        XCTAssertEqual(runtimeAsset.values["dataUrl"]?.string, "data:text/plain;base64,\(base64)")

        let portable = try CanvasDocument(backupData: loaded.portableBackupData())
        let portableAsset = try XCTUnwrap(portable.assetEntries.first)
        XCTAssertEqual(portableAsset.values["dataUrl"]?.string, "data:text/plain;base64,\(base64)")
        XCTAssertNil(portableAsset.values["storage"])
        XCTAssertNil(portableAsset.values["sha256"])
    }

    func testSidecarSurvivesPrimaryCorruptionWhenRecoveryPointReferencesIt() throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        defer { try? FileManager.default.removeItem(at: directory) }
        let key = SymmetricKey(data: Data(repeating: 5, count: 32))
        let store = try EncryptedLibraryStore(directory: directory, keyProvider: { key })
        let payload = Data("recoverable asset".utf8)
        let base64 = payload.base64EncodedString()
        var withAsset = CanvasDocument.empty()
        let boardID = withAsset.currentID
        try withAsset.setAsset(["filename": .string("source.bin"),
                                "dataUrl": .string("data:application/octet-stream;base64,\(base64)")],
                               boardID: boardID, assetID: "asset_recovery")
        try store.save(withAsset)
        let sha = SHA256.hash(data: payload).map { String(format: "%02x", $0) }.joined()
        let sidecarURL = directory.appendingPathComponent("assets", isDirectory: true).appendingPathComponent(sha)

        var withoutAsset = withAsset
        try withoutAsset.setAsset(nil, boardID: boardID, assetID: "asset_recovery")
        try store.save(withoutAsset)
        XCTAssertTrue(FileManager.default.fileExists(atPath: sidecarURL.path))
        try Data("damaged snapshot".utf8).write(to: directory.appendingPathComponent("library.sne"))

        let recovered = try XCTUnwrap(store.load())
        XCTAssertEqual(recovered.recoveredFrom, "library.sne.bak1")
        XCTAssertEqual(recovered.document.assetEntries.first?.values["dataUrl"]?.string,
                       "data:application/octet-stream;base64,\(base64)")
        XCTAssertTrue(FileManager.default.fileExists(atPath: sidecarURL.path))
    }

    func testSidecarIsCollectedOnlyAfterRecoveryCopiesExpire() throws {
        let directory = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        defer { try? FileManager.default.removeItem(at: directory) }
        let key = SymmetricKey(data: Data(repeating: 4, count: 32))
        let store = try EncryptedLibraryStore(directory: directory, keyProvider: { key })
        let payload = Data("old attachment".utf8)
        var document = CanvasDocument.empty()
        let boardID = document.currentID
        try document.setAsset(["dataUrl": .string("data:text/plain;base64,\(payload.base64EncodedString())")],
                              boardID: boardID, assetID: "asset_old")
        try store.save(document)
        let sha = SHA256.hash(data: payload).map { String(format: "%02x", $0) }.joined()
        let sidecarURL = directory.appendingPathComponent("assets", isDirectory: true).appendingPathComponent(sha)

        try document.setAsset(nil, boardID: boardID, assetID: "asset_old")
        try store.save(document)
        for _ in 0..<3 {
            XCTAssertTrue(FileManager.default.fileExists(atPath: sidecarURL.path))
            try store.save(document)
        }
        XCTAssertFalse(FileManager.default.fileExists(atPath: sidecarURL.path))
    }


    func testBundleRoundTripsAndDeduplicatesSharedAttachmentBytes() throws {
        var document = try CanvasDocument(data: fixture())
        let bytes = Data("same attachment".utf8)
        let dataURL = "data:text/plain;base64,\(bytes.base64EncodedString())"
        try document.setAsset(["dataUrl": .string(dataURL), "filename": .string("note.txt")],
                              boardID: document.currentID, assetID: "asset_one")
        try document.setAsset(["dataUrl": .string(dataURL), "filename": .string("copy.txt")],
                              boardID: document.currentID, assetID: "asset_two")

        let bundle = try SagerBundle.pack(document.portableBackupData())
        let archive = try Archive(data: bundle, accessMode: .read)
        let expectedAssetPath = "assets/" + SHA256.hash(data: bytes).map { String(format: "%02x", $0) }.joined()
        XCTAssertEqual(Set(archive.map(\.path)), ["manifest.json", expectedAssetPath])

        let restored = try CanvasDocument(backupData: SagerBundle.unpack(bundle))
        XCTAssertEqual(restored.assetEntries.count, 2)
        XCTAssertEqual(restored.assetEntries.map { $0.values["dataUrl"]?.string }, [dataURL, dataURL])
        XCTAssertNil(restored.assetEntries.first?.values["storage"])
    }

    func testBundleReadsSharedWebAndAndroidFixture() throws {
        var root = URL(fileURLWithPath: #filePath)
        for _ in 0..<5 { root.deleteLastPathComponent() }
        let fixtureURL = root.appendingPathComponent("examples/sagernote.bundle")
        let backup = try SagerBundle.unpack(try Data(contentsOf: fixtureURL))
        let restored = try CanvasDocument(backupData: backup)
        XCTAssertFalse(restored.boards.isEmpty)
    }

    func testBundleRejectsUnsafePathsAndTamperedAttachmentBytes() throws {
        let unsafe = try makeArchive([
            "manifest.json": Data("{}".utf8),
            "../outside.txt": Data("not allowed".utf8)
        ])
        XCTAssertThrowsError(try SagerBundle.unpack(unsafe))

        var document = CanvasDocument.empty()
        let bytes = Data("original".utf8)
        try document.setAsset(["dataUrl": .string("data:text/plain;base64,\(bytes.base64EncodedString())")],
                              boardID: document.currentID, assetID: "asset_one")
        let bundle = try SagerBundle.pack(document.portableBackupData())
        var brokenCRC = bundle
        let payloadRange = try XCTUnwrap(brokenCRC.range(of: bytes))
        brokenCRC[payloadRange.lowerBound] ^= 0xff
        XCTAssertThrowsError(try SagerBundle.unpack(brokenCRC))

        let sourceArchive = try Archive(data: bundle, accessMode: .read)
        var members: [String: Data] = [:]
        for entry in sourceArchive {
            var contents = Data()
            _ = try sourceArchive.extract(entry, consumer: { contents.append($0) })
            members[entry.path] = contents
        }
        let assetPath = try XCTUnwrap(members.keys.first(where: { $0.hasPrefix("assets/") }))
        var corrupted = try XCTUnwrap(members[assetPath])
        corrupted[corrupted.startIndex] ^= 0xff
        members[assetPath] = corrupted
        XCTAssertThrowsError(try SagerBundle.unpack(makeArchive(members)))
    }

    private func makeArchive(_ members: [String: Data]) throws -> Data {
        let archive = try Archive(accessMode: .create)
        for path in members.keys.sorted() {
            guard let bytes = members[path] else { continue }
            try archive.addEntry(
                with: path,
                type: .file,
                uncompressedSize: Int64(bytes.count),
                provider: { position, size in
                    let start = Int(position)
                    guard size > 0, start >= 0, start < bytes.count else { return Data() }
                    return bytes.subdata(in: start..<min(start + size, bytes.count))
                }
            )
        }
        return try XCTUnwrap(archive.data)
    }

    private func fixture() throws -> Data {
        Data(#"{"version":2,"current":"b1","futureState":"preserve-me","boards":{"b1":{"title":"研究","next":2,"activity":[],"cards":[{"id":"n_one","rev":1,"kind":"note","title":"一条记录","body":"事实","externalRef":"ref-1"},{"id":"n_two","rev":1,"kind":"note","title":"第二条","body":"依据"}],"types":{},"assets":{},"layout":{},"flow":{"rev":1,"order":["n_one","n_two"],"links":[{"from":"n_one","to":"n_two"}]},"futureBoardField":"also-preserve"}},"library":{"version":1,"rev":1,"entries":{"b1":{"id":"b1","kind":"canvas","name":"研究","parent":null,"tags":[]}}}}"#.utf8)
    }

    private func sharedSelectionFixture() throws -> [String: Any] {
        var root = URL(fileURLWithPath: #filePath)
        for _ in 0..<5 { root.deleteLastPathComponent() }
        let url = root.appendingPathComponent("examples/selection-edit-roundtrip.v1.json")
        return try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: url)) as? [String: Any])
    }

    private func selectionPatch(_ name: String) throws -> AgentPatch {
        let fixture = try sharedSelectionFixture()
        let patches = try XCTUnwrap(fixture["patches"] as? [String: [String: Any]])
        return try AgentPatch(data: JSONSerialization.data(withJSONObject: try XCTUnwrap(patches[name])))
    }

    private func selectionReferences() throws -> Set<String> {
        let refs = try XCTUnwrap(sharedSelectionFixture()["refs"] as? [[String: Any]])
        return Set(refs.compactMap { $0["id"] as? String })
    }

    private func selectionTargets() throws -> Set<String> {
        Set(try XCTUnwrap(sharedSelectionFixture()["targets"] as? [String]))
    }

    private func agentFixture() throws -> Data {
        let fixture = try sharedSelectionFixture()
        let boardID = try XCTUnwrap(fixture["board_id"] as? String)
        let cards = try XCTUnwrap(fixture["cards"] as? [[String: Any]])
        let types = try XCTUnwrap(fixture["types"] as? [String: Any])
        let ids = cards.compactMap { $0["id"] as? String }
        let board: [String: Any] = [
            "title": "研究", "next": cards.count + 1, "activity": [], "cards": cards,
            "types": types, "assets": [:], "layout": [:],
            "flow": ["rev": 1, "order": ids, "links": [["from": "voice_source", "to": "conclusion"]]]
        ]
        let entry: [String: Any] = ["id": boardID, "kind": "canvas", "name": "研究", "parent": NSNull(), "tags": []]
        let state: [String: Any] = [
            "version": 2, "current": boardID, "boards": [boardID: board],
            "library": ["version": 1, "rev": 1, "entries": [boardID: entry]]
        ]
        return try JSONSerialization.data(withJSONObject: state)
    }

    private func customFixture() -> Data {
        Data(#"{"version":2,"current":"b1","boards":{"b1":{"title":"研究","next":2,"activity":[],"cards":[{"id":"c_one","rev":1,"kind":"custom","type":"local.decision@1","title":"决策","body":"原正文","values":{"status":"待确认","future_note":"保留原值"},"externalRef":"ref-custom"}],"types":{"local.decision@1":{"id":"local.decision","version":1,"label":"决策卡","fields":[{"key":"status","label":"状态","type":"choice","options":["待确认","已决定"]}],"presentation":{"preview":["status"]}}},"assets":{},"layout":{},"flow":{"rev":1,"order":["c_one"],"links":[]}}},"library":{"version":1,"rev":1,"entries":{"b1":{"id":"b1","kind":"canvas","name":"研究","parent":null,"tags":[]}}}}"#.utf8)
    }
}

final class MarkdownFormatterTests: XCTestCase {
    func testWrapAndUnwrapSelectionWithBold() {
        let wrapped = MarkdownFormatter.apply(.bold, to: "hello", selection: NSRange(location: 0, length: 5))
        XCTAssertEqual(wrapped.text, "**hello**")
        let unwrapped = MarkdownFormatter.apply(.bold, to: wrapped.text, selection: wrapped.selection)
        XCTAssertEqual(unwrapped.text, "hello")
        XCTAssertEqual(unwrapped.selection, NSRange(location: 0, length: 5))
    }

    func testListFormatsOnlySelectedLines() {
        let result = MarkdownFormatter.apply(.task, to: "before\none\ntwo\nafter", selection: NSRange(location: 8, length: 3))
        XCTAssertEqual(result.text, "before\n- [ ] one\n- [ ] two\nafter")
    }
    func testQuoteFormatsTheLineAtTheCaret() {
        let source = "## Finding\nA clear finding."
        let result = MarkdownFormatter.apply(.quote, to: source, selection: NSRange(location: (source as NSString).length, length: 0))
        XCTAssertEqual(result.text, "## Finding\n> A clear finding.")
    }
}
