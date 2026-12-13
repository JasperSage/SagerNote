#if DEBUG
import Foundation

/// Small, isolated data fixtures for UI tests that would otherwise spend minutes
/// driving the creation form repeatedly. This code is excluded from release builds.
enum UITestLibraryFixture {
    static let nestedFolderScrollArgument = "--sagernote-ui-test-fixture=nested-folder-scroll"
    static let parentFolderName = "Scroll Parent Fixture"
    static let childFolderName = "Scroll Child Fixture"
    static let boardNames = (1...14).map { String(format: "Nested Scroll %02d", $0) }

    static var isRequested: Bool {
        ProcessInfo.processInfo.arguments.contains(nestedFolderScrollArgument)
    }

    static var directory: URL {
        FileManager.default.temporaryDirectory
            .appendingPathComponent("SagerNote-UI-Test-Fixtures", isDirectory: true)
            .appendingPathComponent("nested-folder-scroll", isDirectory: true)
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
}
#endif
