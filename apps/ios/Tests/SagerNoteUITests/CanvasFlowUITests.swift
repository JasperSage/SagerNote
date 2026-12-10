import XCTest

final class CanvasFlowUITests: XCTestCase {
    func testCreateEditReadAndSelectCardForAgent() throws {
        let app = XCUIApplication()
        app.launch()

        let storageAlert = app.alerts["无法完成操作"]
        if storageAlert.waitForExistence(timeout: 2) {
            let details = storageAlert.staticTexts.allElementsBoundByIndex.map(\.label).joined(separator: " | ")
            XCTFail("App storage initialization error: \(details)")
            return
        }

        let libraryMenu = app.buttons["新建或管理"]
        XCTAssertTrue(libraryMenu.waitForExistence(timeout: 10))
        libraryMenu.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        let addBoard = app.buttons["新建画板"]
        XCTAssertTrue(addBoard.waitForExistence(timeout: 3))
        addBoard.tap()
        let name = app.textFields["name-prompt"]
        XCTAssertTrue(name.waitForExistence(timeout: 3))
        name.tap()
        name.typeText("Research")
        XCTAssertEqual(name.value as? String, "Research")
        XCTAssertTrue(app.buttons["name-create"].isEnabled)
        name.typeText("\n")
        XCTAssertTrue(app.navigationBars["Research"].waitForExistence(timeout: 5))

        let addCard = app.buttons["toolbar-add-card"]
        XCTAssertTrue(addCard.waitForExistence(timeout: 5))
        addCard.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()

        let title = app.textFields["markdown-card-title"]
        XCTAssertTrue(title.waitForExistence(timeout: 3))
        XCTAssertTrue(title.isHittable, "The editor must remain visible when it opens")
        let editorPanel = app.descendants(matching: .any).matching(identifier: "markdown-card-editor-panel").firstMatch
        XCTAssertTrue(editorPanel.exists)
        let appWindow = app.windows.firstMatch
        XCTAssertTrue(appWindow.frame.intersects(editorPanel.frame), "The editor panel must stay within the visible app window; panel=\(editorPanel.frame), window=\(appWindow.frame).")
        XCTAssertLessThan(abs(editorPanel.frame.midY - appWindow.frame.midY), 90, "The editor opens near the visible app window center; panel=\(editorPanel.frame), window=\(appWindow.frame).")
        XCTAssertFalse(app.keyboards.firstMatch.exists, "Opening a card editor should not force text entry")
        title.tap()
        title.typeText("Interview notes")
        let editor = app.textViews["ios-markdown-editor"]
        XCTAssertTrue(editor.waitForExistence(timeout: 3))
        let previewMode = app.buttons["预览"]
        XCTAssertTrue(editor.isHittable, "Markdown input must stay visible after the keyboard opens; input=\(editor.frame), title=\(title.frame), preview=\(previewMode.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame)")
        XCTAssertTrue(editor.label.contains("Markdown"), "The body field is identified as Markdown: \(editor.label)")
        let boldTool = app.buttons["粗体"]
        XCTAssertTrue(boldTool.exists)
        XCTAssertGreaterThanOrEqual(boldTool.frame.height, 44)
        let moreFormats = app.buttons["markdown-more-tools"]
        XCTAssertTrue(moreFormats.isHittable)
        let markdownBody = "## Finding\nA clear finding."
        editor.tap()
        editor.typeText(markdownBody)
        XCTAssertTrue((editor.value as? String ?? "").contains("A clear finding."), "Typed Markdown must reach the body editor; editor=\(String(describing: editor.value)), title=\(String(describing: title.value))")
        moreFormats.tap()
        let quoteFormat = app.buttons["引用"]
        XCTAssertTrue(quoteFormat.waitForExistence(timeout: 2))
        quoteFormat.tap()
        XCTAssertTrue((editor.value as? String ?? "").contains("> A clear finding."))
        XCTAssertEqual(title.value as? String, "Interview notes")
        let previewButton = app.buttons["markdown-preview-toggle"]
        let keyboardFrame = app.keyboards.firstMatch.frame
        XCTAssertTrue(previewButton.exists, "Preview remains available while the keyboard is open")
        XCTAssertLessThanOrEqual(previewButton.frame.maxY, keyboardFrame.minY, "Preview must remain above the keyboard; title=\(title.frame), preview=\(previewButton.frame), keyboard=\(keyboardFrame)")
        XCTAssertFalse(title.frame.intersects(previewButton.frame), "The title input must not overlap the preview control; title=\(title.frame), preview=\(previewButton.frame)")
        previewButton.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        XCTAssertEqual(previewButton.value as? String, "已选择", "Preview mode should become selected after the tap")
        let keyboardDismissed = XCTNSPredicateExpectation(predicate: NSPredicate(format: "exists == false"), object: app.keyboards.firstMatch)
        XCTAssertEqual(XCTWaiter.wait(for: [keyboardDismissed], timeout: 3), .completed, "Switching to preview should dismiss the keyboard")
        let previewContent = app.descendants(matching: .any).matching(identifier: "markdown-preview-content").firstMatch
        XCTAssertTrue(previewContent.waitForExistence(timeout: 2), "Preview should replace the editor; editor still visible=\(editor.exists)")
        XCTAssertTrue(previewContent.label.contains("Finding") && previewContent.label.contains("A clear finding."), "Markdown preview label=\(previewContent.label)")
        XCTAssertFalse(editor.exists, "Preview mode should hide the text editor")
        let editToggle = app.buttons["markdown-edit-toggle"]
        XCTAssertTrue(editToggle.waitForExistence(timeout: 3))
        editToggle.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        XCTAssertTrue(app.textViews["ios-markdown-editor"].waitForExistence(timeout: 3))
        let saveButton = app.buttons["markdown-card-save"]
        XCTAssertTrue(saveButton.waitForExistence(timeout: 3))
        XCTAssertTrue(saveButton.isEnabled)
        saveButton.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        let editorClosed = XCTNSPredicateExpectation(predicate: NSPredicate(format: "exists == false"), object: saveButton)
        XCTAssertEqual(XCTWaiter.wait(for: [editorClosed], timeout: 3), .completed, "Saving should close the editor; storage error=\(app.staticTexts["canvas-error-message"].label)")

        let savedCard = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Interview notes")).firstMatch
        XCTAssertTrue(savedCard.waitForExistence(timeout: 5))
        savedCard.tap()
        XCTAssertTrue(app.buttons["编辑"].waitForExistence(timeout: 3))
        let readBack = app.descendants(matching: .any).matching(identifier: "markdown-preview-content").firstMatch
        XCTAssertTrue(readBack.exists)
        XCTAssertTrue(readBack.label.contains("A clear finding."), "Saved Markdown label=\(readBack.label)")
        app.buttons["关闭"].tap()

        savedCard.press(forDuration: 0.45)
        XCTAssertTrue(app.staticTexts["已选 1 张"].waitForExistence(timeout: 3))
        XCTAssertTrue(app.buttons["发给 AI"].isEnabled)
    }
}

