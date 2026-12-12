import CryptoKit
import XCTest
@testable import SagerNote

final class EditorDraftStoreTests: XCTestCase {
    private enum InjectedWriteError: Error {
        case diskFull
    }

    func testEncryptedDraftRoundTripsWithStableNewCardIdentityAndExplicitNullCardID() throws {
        let directory = FileManager.default.temporaryDirectory
            .appendingPathComponent("sagernote-editor-draft-\(UUID().uuidString)", isDirectory: true)
        defer { try? FileManager.default.removeItem(at: directory) }
        let key = SymmetricKey(data: Data(repeating: 0x52, count: 32))
        let store = EncryptedEditorDraftStore(directory: directory, keyProvider: { key })
        let draftID = EncryptedEditorDraftStore.stableID(libraryID: "library-a", boardID: "board-a", cardID: nil, type: "note")
        XCTAssertEqual(draftID, "draft_9ae4961b9a0eb13817e7b4ebe77ebddd")
        let draft = EditorDraft(
            libraryID: "library-a", boardID: "board-a", cardID: nil, draftID: draftID, baseRev: 0,
            savedAt: 1_796_870_400_000,
            content: EditorDraftContent(
                kind: "note", title: "恢复标题", body: "未保存的正文",
                refs: [.object(["id": .string("source-a"), "rev": .integer(2), "title": .string("录音原话"), "anchor": .string("01:42")])],
                pending: [.object(["id": .string("pending-a"), "asset": .object(["kind": .string("image"), "title": .string("现场照片"), "dataUrl": .string("data:image/png;base64,AA==")])])]
            )
        )

        try store.write(draft)
        XCTAssertEqual(try store.read(draftID: draftID), draft)
        let stored = try XCTUnwrap(FileManager.default.contentsOfDirectory(atPath: directory.path).first)
        XCTAssertEqual(stored, "ee252746939cd12e0f80cdc797e8314c0ab72ee412062917f251bad160399af7.draft")
        let payload = try Data(contentsOf: directory.appendingPathComponent(stored))
        XCTAssertFalse(String(decoding: payload, as: UTF8.self).contains("未保存的正文"))
        let serialized = try JSONSerialization.jsonObject(with: JSONEncoder().encode(draft)) as? [String: Any]
        XCTAssertTrue(serialized?.keys.contains("card_id") == true)
        XCTAssertTrue(serialized?["card_id"] is NSNull)

        XCTAssertEqual(draftID, EncryptedEditorDraftStore.stableID(libraryID: "library-a", boardID: "board-a", cardID: nil, type: "note"))
        XCTAssertNotEqual(draftID, EncryptedEditorDraftStore.stableID(libraryID: "library-a", boardID: "board-b", cardID: nil, type: "note"))
        XCTAssertNotEqual(draftID, EncryptedEditorDraftStore.stableID(libraryID: "library-b", boardID: "board-a", cardID: nil, type: "note"))
        store.remove(draftID: draftID)
        XCTAssertNil(try store.read(draftID: draftID))
    }

    func testFailedAtomicWriteKeepsLastCommittedDraftAndLeavesNewDraftAbsent() throws {
        let directory = FileManager.default.temporaryDirectory
            .appendingPathComponent("sagernote-editor-draft-write-failure-\(UUID().uuidString)", isDirectory: true)
        defer { try? FileManager.default.removeItem(at: directory) }
        let key = SymmetricKey(data: Data(repeating: 0x37, count: 32))
        var failWrites = false
        let store = EncryptedEditorDraftStore(directory: directory, keyProvider: { key }, atomicWrite: { data, url in
            if failWrites { throw InjectedWriteError.diskFull }
            try data.write(to: url, options: .atomic)
        })
        let draftID = "draft_existing"
        let savedDraft = EditorDraft(
            libraryID: "library-a", boardID: "board-a", cardID: "card-a", draftID: draftID, baseRev: 3,
            savedAt: 100,
            content: EditorDraftContent(kind: "note", title: "已保存", body: "最后一次成功保存的内容")
        )
        let replacement = EditorDraft(
            libraryID: "library-a", boardID: "board-a", cardID: "card-a", draftID: draftID, baseRev: 3,
            savedAt: 200,
            content: EditorDraftContent(kind: "note", title: "尚未保存", body: "模拟磁盘空间不足")
        )

        try store.write(savedDraft)
        failWrites = true
        XCTAssertThrowsError(try store.write(replacement))
        XCTAssertEqual(try store.read(draftID: draftID), savedDraft)

        let newDraftID = "draft_new_card"
        let newDraft = EditorDraft(
            libraryID: "library-a", boardID: "board-a", cardID: nil, draftID: newDraftID, baseRev: 0,
            savedAt: 300,
            content: EditorDraftContent(kind: "note", title: "新卡", body: "首次保存失败")
        )
        XCTAssertThrowsError(try store.write(newDraft))
        XCTAssertNil(try store.read(draftID: newDraftID))
    }

    func testDraftIdentitySeparatesCardsWithTheSameTitle() {
        let first = EncryptedEditorDraftStore.stableID(libraryID: "library-a", boardID: "board-a", cardID: "card-1", type: "note")
        let second = EncryptedEditorDraftStore.stableID(libraryID: "library-a", boardID: "board-b", cardID: "card-2", type: "note")
        XCTAssertNotEqual(first, second)
    }
}
