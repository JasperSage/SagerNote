import XCTest
@testable import SagerNote

final class CustomCardPresentationTests: XCTestCase {
    func testConfiguredPreviewAndFieldOrderArePreserved() throws {
        let board = board(types: ["local.decision@1": decisionType()])
        let card = try customCard(type: "local.decision@1", values: [
            "owner": .string("体验设计"),
            "criteria": .array([.string("先确认结果"), .string("再回看记录")]),
            "status": .string("待确认")
        ])

        let presentation = try XCTUnwrap(CustomCardPresentation.describe(board: board, card: card))
        XCTAssertEqual(presentation.typeLabel, "决策卡")
        XCTAssertEqual(presentation.preview.map(\.key), ["status", "criteria"])
        XCTAssertEqual(presentation.fields.map(\.key), ["status", "criteria", "owner"])
        XCTAssertEqual(presentation.fields[0].options, ["待确认", "已决定"])
        XCTAssertEqual(presentation.preview[1].value, "先确认结果 · 再回看记录")
        XCTAssertNil(presentation.notice)
    }

    func testUnknownTypeKeepsReadableFieldsAndHidesOpaquePayload() throws {
        let board = board(types: [:])
        let card = try customCard(type: "future.chart@7", values: [
            "finding": .string("关键变化"),
            "payload": .object(["base64": .string("private-media-bytes")])
        ])

        let presentation = try XCTUnwrap(CustomCardPresentation.describe(board: board, card: card))
        XCTAssertFalse(presentation.typeAvailable)
        XCTAssertEqual(presentation.preview.map(\.key), ["finding", "payload"])
        XCTAssertTrue(presentation.fields.contains { $0.value == "关键变化" })
        XCTAssertFalse(presentation.fields.contains { $0.value.contains("private-media-bytes") })
        XCTAssertEqual(presentation.notice, "此卡片类型尚未安装，原始字段仍已保留。")
    }

    func testTopLevelAttachmentDataIsNeverRenderedAsText() throws {
        let board = board(types: [:])
        let card = try customCard(type: "future.media@1", values: [
            "dataUrl": .string("data:image/png;base64,private-media-bytes"),
            "caption": .string("封面图")
        ])

        let presentation = try XCTUnwrap(CustomCardPresentation.describe(board: board, card: card))
        XCTAssertEqual(presentation.fields.first(where: { $0.key == "dataUrl" })?.value, "附件内容已隐藏")
        XCTAssertFalse(presentation.fields.contains { $0.value.contains("private-media-bytes") })
    }

    func testMediaReferenceResolvesTitleAndUnsafeURLIsNotLinkable() throws {
        var board = board(types: ["local.site-visit@1": .object([
            "id": .string("local.site-visit"),
            "version": .integer(1),
            "label": .string("现场记录卡"),
            "fields": .array([
                field("photo", label: "现场照片", type: "media"),
                field("document", label: "参考地址", type: "url")
            ])
        ])])
        board["cards"] = .array([.object([
            "id": .string("photo_1"), "rev": .integer(3), "title": .string("入口照片"), "kind": .string("image")
        ])])
        let card = try customCard(type: "local.site-visit@1", values: [
            "photo": .object(["id": .string("photo_1"), "rev": .integer(3)]),
            "document": .string("javascript:alert(1)")
        ])

        let presentation = try XCTUnwrap(CustomCardPresentation.describe(board: board, card: card))
        XCTAssertEqual(presentation.fields.first(where: { $0.key == "photo" })?.value, "入口照片")
        XCTAssertNil(presentation.fields.first(where: { $0.key == "document" })?.safeURL)
    }

    private func board(types: [String: JSONValue]) -> JSONValue {
        .object(["types": .object(types), "cards": .array([]), "assets": .object([:])])
    }

    private func decisionType() -> JSONValue {
        .object([
            "id": .string("local.decision"),
            "version": .integer(1),
            "label": .string("决策卡"),
            "fields": .array([
                field("status", label: "状态", type: "choice", options: ["待确认", "已决定"]),
                field("criteria", label: "判断依据", type: "list"),
                field("owner", label: "负责人", type: "text")
            ]),
            "presentation": .object(["preview": .array([.string("status"), .string("criteria")])])
        ])
    }

    private func field(_ key: String, label: String, type: String, options: [String] = []) -> JSONValue {
        var value: [String: JSONValue] = ["key": .string(key), "label": .string(label), "type": .string(type)]
        if !options.isEmpty { value["options"] = .array(options.map(JSONValue.string)) }
        return .object(value)
    }

    private func customCard(type: String, values: [String: JSONValue]) throws -> CanvasCard {
        let raw: JSONValue = .object([
            "id": .string("custom_1"),
            "rev": .integer(1),
            "kind": .string("custom"),
            "type": .string(type),
            "title": .string("样例卡片"),
            "body": .string(""),
            "values": .object(values)
        ])
        return try XCTUnwrap(CanvasCard(raw))
    }
}
