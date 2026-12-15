#if DEBUG
import Foundation

/// Small, isolated data fixtures for UI tests that would otherwise spend minutes
/// driving the creation form repeatedly. This code is excluded from release builds.
enum UITestLibraryFixture {
    static let nestedFolderScrollArgument = "--sagernote-ui-test-fixture=nested-folder-scroll"
    static let canvasLassoArgument = "--sagernote-ui-test-fixture=canvas-lasso"
    static let parentFolderName = "Scroll Parent Fixture"
    static let childFolderName = "Scroll Child Fixture"
    static let boardNames = (1...14).map { String(format: "Nested Scroll %02d", $0) }

    static var directory: URL {
        let fixtureName = ProcessInfo.processInfo.arguments.contains(canvasLassoArgument)
            ? "canvas-lasso"
            : "nested-folder-scroll"
        return FileManager.default.temporaryDirectory
            .appendingPathComponent("SagerNote-UI-Test-Fixtures", isDirectory: true)
            .appendingPathComponent(fixtureName, isDirectory: true)
    }

    static func requestedDocument() throws -> CanvasDocument? {
        let arguments = ProcessInfo.processInfo.arguments
        if arguments.contains(nestedFolderScrollArgument) { return try nestedFolderScrollDocument() }
        if arguments.contains(canvasLassoArgument) { return try canvasLassoDocument() }
        return nil
    }

    static func nestedFolderScrollDocument() throws -> CanvasDocument {
        var document = CanvasDocument.empty()
        let rootBoardID = document.currentID
        try document.createFolder(title: parentFolderName)
        guard let parent = document.libraryItems.first(where: { $0.name == parentFolderName && $0.kind == "folder" }) else {
            throw DocumentError.invalid("无法创建滚动测试的上级文件夹。")
        }
        try document.createFolder(title: childFolderName, parent: parent.id)
        guard let child = document.libraryItems.first(where: { $0.name == childFolderName && $0.kind == "folder" }) else {
            throw DocumentError.invalid("无法创建滚动测试的子文件夹。")
        }
        for name in boardNames {
            _ = try document.createBoard(title: name, parent: child.id)
        }
        try document.selectBoard(rootBoardID)
        try document.validate()
        return document
    }

    static func canvasLassoDocument() throws -> CanvasDocument {
        var document = CanvasDocument.empty()
        for index in 1...16 {
            _ = try document.addCard(
                title: String(format: "Lasso Fixture %02d", index),
                body: "A seeded card used to verify scrolling and selection state."
            )
        }
        try document.validate()
        return document
    }
}
#endif
