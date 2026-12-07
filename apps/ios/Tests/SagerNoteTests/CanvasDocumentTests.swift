import CryptoKit
import XCTest
@testable import SagerNote

final class CanvasDocumentTests: XCTestCase {
    func testNewCardRoundTripsAndPreservesUnknownSchemaFields() throws {
        var document = try CanvasDocument(data: fixture())
        let newID = try document.addCard(title: "下一步", body: "- [ ] 和团队确认")
        try document.validate()

        let restored = try CanvasDocument(data: document.backupData())
        XCTAssertEqual(restored.cards.first(where: { $0.id == newID })?.body, "- [ ] 和团队确认")
        XCTAssertEqual(restored.raw["futureState"]?.string, "preserve-me")
        XCTAssertEqual(restored.currentBoard["futureBoardField"]?.string, "also-preserve")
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

    func testAgentPatchCanEditOnlySelectedCardAndBodyOnly() throws {
        let patch = try AgentPatch(data: Data(#"{"format":"sagernote.selection-edit","version":1,"board_id":"b1","changes":[{"id":"n_one","rev":1,"text":"更新后的正文"}]}"#.utf8))
        var document = try CanvasDocument(data: fixture())
        try document.apply(patch, selectedIDs: ["n_one"])
        XCTAssertEqual(document.cards.first?.body, "更新后的正文")
        XCTAssertEqual(document.cards.first?.rev, 2)

        XCTAssertThrowsError(try document.apply(patch, selectedIDs: ["other-card"]))
    }

    func testManualMoveCannotBreakDependency() throws {
        var document = try CanvasDocument(data: fixture())
        XCTAssertThrowsError(try document.moveCard("n_one", delta: 1))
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

    private func fixture() throws -> Data {
        Data(#"{"version":2,"current":"b1","futureState":"preserve-me","boards":{"b1":{"title":"研究","next":2,"activity":[],"cards":[{"id":"n_one","rev":1,"kind":"note","title":"一条记录","body":"事实","externalRef":"ref-1"},{"id":"n_two","rev":1,"kind":"note","title":"第二条","body":"依据"}],"types":{},"assets":{},"layout":{},"flow":{"rev":1,"order":["n_one","n_two"],"links":[{"from":"n_one","to":"n_two"}]},"futureBoardField":"also-preserve"}},"library":{"version":1,"rev":1,"entries":{"b1":{"id":"b1","kind":"canvas","name":"研究","parent":null,"tags":[]}}}}"#.utf8)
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
}
