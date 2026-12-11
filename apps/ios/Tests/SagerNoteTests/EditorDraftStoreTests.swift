import CryptoKit
import XCTest
@testable import SagerNote

final class EditorDraftStoreTests: XCTestCase {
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
        XCTAssertEqual(stored, "9ae4961b9a0eb13817e7b4ebe77ebddd647834556c38646dbc1da24fec27d018.draft")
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

    func testDraftIdentitySeparatesCardsWithTheSameTitle() {
        let first = EncryptedEditorDraftStore.stableID(libraryID: "library-a", boardID: "board-a", cardID: "card-1", type: "note")
        let second = EncryptedEditorDraftStore.stableID(libraryID: "library-a", boardID: "board-b", cardID: "card-2", type: "note")
        XCTAssertNotEqual(first, second)
    }
}
