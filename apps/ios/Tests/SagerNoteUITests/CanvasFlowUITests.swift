import XCTest

final class CanvasFlowUITests: XCTestCase {
    func testNewCardDraftReturnsAfterEditorCloseAndAppRestart() throws {
        let app = XCUIApplication()
        app.launch()
        guard assertNativeIPhoneWindow(in: app) else { return }

        let libraryMenu = app.buttons["新建或管理"]
        guard libraryMenu.waitForExistence(timeout: 30) else {
            XCTFail("The library creation menu should be available.")
            return
        }
        libraryMenu.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        guard let addBoard = waitForMenuAction(in: app, identifier: "library-menu-create-canvas", label: "新建画板", timeout: 30) else { return }
        addBoard.tap()
        let boardName = "Draft Recovery \(Int(Date().timeIntervalSince1970))"
        let name = app.textFields["name-prompt"]
        XCTAssertTrue(name.waitForExistence(timeout: 8))
        name.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5), "The name field must own the keyboard before typing.")
        name.typeText(boardName)
        let createButton = namePromptCreateAction(in: app)
        guard createButton.waitForExistence(timeout: 5) else {
            XCTFail("The canvas creation action should exist after entering a name.")
            return
        }
        guard waitForEnabled(createButton) else {
            XCTFail("A non-empty canvas name should enable creation; value=\(String(describing: name.value)).")
            return
        }
        guard waitForHittable(createButton) else {
            XCTFail("The canvas creation action should be tappable above the keyboard; button=\(createButton.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
            return
        }
        createButton.tap()
        guard app.navigationBars[boardName].waitForExistence(timeout: 10) else {
            XCTFail("Creating the canvas should open it.")
            return
        }

        let addCard = app.buttons["toolbar-add-card"]
        XCTAssertTrue(addCard.waitForExistence(timeout: 5))
        addCard.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        let title = app.textFields["markdown-card-title"]
        XCTAssertTrue(title.waitForExistence(timeout: 3))
        title.tap()
        title.typeText("Interview draft")
        let editor = app.textViews["ios-markdown-editor"]
        XCTAssertTrue(editor.waitForExistence(timeout: 3))
        editor.tap()
        editor.typeText("Unsent finding survives a restart.")
        let draftStatus = app.staticTexts["editor-draft-status"]
        let autosaved = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "label CONTAINS %@", "草稿已保存到本机"), object: draftStatus
        )
        XCTAssertEqual(XCTWaiter.wait(for: [autosaved], timeout: 5), .completed)
        app.buttons["关闭"].tap()
        let editorKeyboardDismissed = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "exists == false"), object: app.keyboards.firstMatch
        )
        XCTAssertEqual(XCTWaiter.wait(for: [editorKeyboardDismissed], timeout: 5), .completed,
                       "Closing the editor should dismiss its keyboard before the app exits.")

        app.terminate()
        app.launch()
        guard assertNativeIPhoneWindow(in: app) else { return }
        let storageAlert = app.alerts["无法完成操作"]
        if storageAlert.waitForExistence(timeout: 2) {
            let details = storageAlert.staticTexts.allElementsBoundByIndex.map(\.label).joined(separator: " | ")
            XCTFail("App storage initialization error after relaunch: \(details)")
            return
        }
        let reopenedBoard = libraryItem(named: boardName, in: app)
        guard reopenedBoard.waitForExistence(timeout: 10) else {
            XCTFail("The saved canvas should appear after relaunch.")
            return
        }
        guard waitForHittable(reopenedBoard, timeout: 10) else {
            XCTContext.runActivity(named: "Draft board row after relaunch is not hittable") { activity in
                activity.add(XCTAttachment(screenshot: app.screenshot()))
                activity.add(XCTAttachment(string: app.debugDescription))
            }
            XCTFail("The saved canvas row should be tappable after relaunch; row=\(reopenedBoard.frame).")
            return
        }
        reopenedBoard.tap()
        guard app.navigationBars[boardName].waitForExistence(timeout: 15) else {
            XCTContext.runActivity(named: "Draft board did not open after relaunch") { activity in
                activity.add(XCTAttachment(screenshot: app.screenshot()))
                activity.add(XCTAttachment(string: app.debugDescription))
            }
            XCTFail("Reopening a saved canvas should finish navigation before showing its toolbar.")
            return
        }
        let reopenedScreenshot = XCTAttachment(screenshot: app.screenshot())
        reopenedScreenshot.name = "Board immediately after relaunch navigation"
        reopenedScreenshot.lifetime = .keepAlways
        add(reopenedScreenshot)
        let reopenedAddCard = app.buttons["toolbar-add-card"]
        XCTAssertTrue(reopenedAddCard.waitForExistence(timeout: 10))
        reopenedAddCard.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        XCTAssertTrue(app.staticTexts["editor-draft-status"].waitForExistence(timeout: 5))
        XCTAssertTrue(app.staticTexts["editor-draft-status"].label.contains("已恢复未保存的草稿"))
        XCTAssertEqual(app.textFields["markdown-card-title"].value as? String, "Interview draft")
        XCTAssertEqual(app.textViews["ios-markdown-editor"].value as? String, "Unsent finding survives a restart.")

        let save = app.buttons["markdown-card-save"]
        XCTAssertTrue(save.isEnabled)
        save.tap()
        XCTAssertTrue(app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Interview draft")).firstMatch.waitForExistence(timeout: 5))
    }

    func testCanvasSearchKeepsQueryWhenReturningFromLibrary() throws {
        let app = XCUIApplication()
        app.launch()

        let libraryMenu = app.buttons["新建或管理"]
        XCTAssertTrue(libraryMenu.waitForExistence(timeout: 10))
        libraryMenu.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        guard let addBoard = waitForMenuAction(in: app, identifier: "library-menu-create-canvas", label: "新建画板", timeout: 10) else { return }
        addBoard.tap()
        let boardName = "Search Round Trip \(Int(Date().timeIntervalSince1970))"
        let name = app.textFields["name-prompt"]
        XCTAssertTrue(name.waitForExistence(timeout: 10), "The board name prompt should appear after selecting New canvas.")
        name.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5), "The board name field must own the keyboard before typing.")
        name.typeText(boardName)
        let createButton = namePromptCreateAction(in: app)
        XCTAssertTrue(waitForEnabled(createButton), "A non-empty name should enable creation; value=\(String(describing: name.value)), button=\(createButton.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame)")
        XCTAssertTrue(waitForHittable(createButton), "The create action should remain available above the keyboard; button=\(createButton.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame)")
        createButton.tap()
        XCTAssertTrue(app.navigationBars[boardName].waitForExistence(timeout: 5))
        app.buttons["canvas-back-to-library"].tap()

        let searchToggle = app.buttons["library-search-toggle"]
        XCTAssertTrue(searchToggle.waitForExistence(timeout: 3))
        searchToggle.tap()
        let search = app.textFields["library-search-field"]
        XCTAssertTrue(search.waitForExistence(timeout: 5))
        search.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5), "The library search field must own the keyboard before typing.")
        search.typeText(boardName)
        let result = libraryItem(named: boardName, in: app)
        XCTAssertTrue(result.waitForExistence(timeout: 5))
        result.tap()
        XCTAssertTrue(app.navigationBars[boardName].waitForExistence(timeout: 5))
        app.buttons["canvas-back-to-library"].tap()

        XCTAssertTrue(result.waitForExistence(timeout: 5), "Returning from the canvas should restore the matching library result.")
        XCTAssertEqual(search.value as? String, boardName, "Returning from a canvas should preserve the library search query.")
    }

    func testFolderAndCanvasNavigationReturnsToOriginalFolder() throws {
        let app = XCUIApplication()
        app.launch()

        let libraryMenu = app.buttons["新建或管理"]
        XCTAssertTrue(libraryMenu.waitForExistence(timeout: 10))
        libraryMenu.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        guard let addFolder = waitForMenuAction(in: app, identifier: "library-menu-create-folder", label: "新建文件夹", timeout: 10) else { return }
        addFolder.tap()

        let folderName = "Navigation Folder \(Int(Date().timeIntervalSince1970))"
        let folderField = app.textFields["name-prompt"]
        XCTAssertTrue(folderField.waitForExistence(timeout: 8))
        folderField.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5))
        folderField.typeText(folderName)
        let createFolder = namePromptCreateAction(in: app)
        XCTAssertTrue(createFolder.waitForExistence(timeout: 5))
        XCTAssertTrue(waitForEnabled(createFolder), "Typing a folder name should enable creation; value=\(String(describing: folderField.value)), button=\(createFolder.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
        XCTAssertTrue(waitForHittable(createFolder), "The folder creation action should remain available above the keyboard; button=\(createFolder.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
        createFolder.tap()
        let folderRow = libraryItem(named: folderName, in: app)
        guard folderRow.waitForExistence(timeout: 10) else {
            XCTFail("The created folder should appear in the library.")
            return
        }
        folderRow.tap()
        let folderNavigationBar = app.navigationBars[folderName]
        guard folderNavigationBar.waitForExistence(timeout: 10) else {
            XCTFail("Selecting the folder should open its contents.")
            return
        }

        let folderMenu = app.buttons["新建或管理"]
        XCTAssertTrue(folderMenu.waitForExistence(timeout: 3))
        folderMenu.tap()
        guard let addBoard = waitForMenuAction(in: app, identifier: "library-menu-create-canvas", label: "新建画板", timeout: 10) else { return }
        addBoard.tap()
        let boardName = "Nested Board \(Int(Date().timeIntervalSince1970))"
        let boardField = app.textFields["name-prompt"]
        XCTAssertTrue(boardField.waitForExistence(timeout: 8))
        boardField.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5))
        boardField.typeText(boardName)
        boardField.typeText("\n")
        XCTAssertTrue(app.navigationBars[boardName].waitForExistence(timeout: 5))

        app.buttons["canvas-back-to-library"].tap()
        XCTAssertTrue(app.navigationBars[folderName].waitForExistence(timeout: 5), "Closing a canvas should return to the folder that opened it.")
        let rootBack = folderNavigationBar.buttons.firstMatch
        XCTAssertTrue(rootBack.waitForExistence(timeout: 3))
        rootBack.tap()
        XCTAssertTrue(app.navigationBars["资料库"].waitForExistence(timeout: 5), "Closing a folder should return to the library root.")
        XCTAssertTrue(folderRow.exists, "The created folder remains visible after returning to the library root.")
    }

    func testLibraryScrollPositionReturnsToOpenedCanvas() throws {
        let app = XCUIApplication()
        app.launch()

        let group = Int(Date().timeIntervalSince1970)
        let boardNames = (1...6).map { "ZZ Scroll Anchor \(group) \(String(format: "%02d", $0))" }
        for boardName in boardNames {
            let libraryMenu = app.buttons["新建或管理"]
            XCTAssertTrue(libraryMenu.waitForExistence(timeout: 5))
            libraryMenu.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
            guard let addBoard = waitForMenuAction(in: app, identifier: "library-menu-create-canvas", label: "新建画板", timeout: 5) else { return }
            addBoard.tap()

            let name = app.textFields["name-prompt"]
            XCTAssertTrue(name.waitForExistence(timeout: 5))
            name.tap()
            XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5))
            name.typeText(boardName)
            let createButton = namePromptCreateAction(in: app)
            XCTAssertTrue(createButton.waitForExistence(timeout: 5))
            XCTAssertTrue(waitForEnabled(createButton), "A non-empty canvas name should enable creation.")
            XCTAssertTrue(waitForHittable(createButton), "The canvas creation action should be tappable above the keyboard; button=\(createButton.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
            createButton.tap()
            XCTAssertTrue(app.navigationBars[boardName].waitForExistence(timeout: 10), "Creating a canvas should open it.")
            app.buttons["canvas-back-to-library"].tap()
            XCTAssertTrue(app.navigationBars["资料库"].waitForExistence(timeout: 5))
        }

        let targetName = try XCTUnwrap(boardNames.last)
        let target = libraryItem(named: targetName, in: app)
        for _ in 0..<10 {
            if target.isHittable { break }
            app.swipeUp()
        }
        XCTAssertTrue(target.waitForExistence(timeout: 5), "The target canvas should remain in the library after creation.")
        XCTAssertTrue(target.isHittable, "The target canvas should be reachable by scrolling the library list.")
        let originalRowY = target.frame.minY
        target.tap()
        XCTAssertTrue(app.navigationBars[targetName].waitForExistence(timeout: 5))

        app.buttons["canvas-back-to-library"].tap()
        XCTAssertTrue(app.navigationBars["资料库"].waitForExistence(timeout: 5))
        let restoredTarget = libraryItem(named: targetName, in: app)
        XCTAssertTrue(restoredTarget.waitForExistence(timeout: 5))
        XCTAssertTrue(restoredTarget.isHittable, "Returning from a canvas should keep the library's scroll anchor visible.")
        XCTAssertEqual(restoredTarget.frame.minY, originalRowY, accuracy: 12,
                       "Returning from a canvas should restore the row to its previous screen position.")
    }


    func testNestedFolderScrollPositionReturnsToOpenedCanvas() throws {
        let app = XCUIApplication()
        app.launch()

        func createFolder(named folderName: String) -> XCUIElement? {
            let libraryMenu = app.buttons["新建或管理"]
            guard libraryMenu.waitForExistence(timeout: 5) else {
                XCTFail("The library menu should be available before creating a folder.")
                return nil
            }
            libraryMenu.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
            guard let addFolder = waitForMenuAction(in: app, identifier: "library-menu-create-folder", label: "新建文件夹", timeout: 5) else { return nil }
            addFolder.tap()

            let folderField = app.textFields["name-prompt"]
            guard folderField.waitForExistence(timeout: 5) else {
                XCTFail("The folder name field should appear.")
                return nil
            }
            folderField.tap()
            guard app.keyboards.firstMatch.waitForExistence(timeout: 5) else {
                XCTFail("The folder name field should own the keyboard.")
                return nil
            }
            folderField.typeText(folderName)
            let createButton = namePromptCreateAction(in: app)
            guard createButton.waitForExistence(timeout: 5) else {
                XCTFail("The create-folder action should exist after entering a name.")
                return nil
            }
            guard waitForEnabled(createButton) else {
                XCTFail("The create-folder action should be enabled; value=\(String(describing: folderField.value)), button=\(createButton.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
                return nil
            }
            guard waitForHittable(createButton) else {
                XCTFail("The create-folder action should stay available above the keyboard; button=\(createButton.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
                return nil
            }
            createButton.tap()

            let folderRow = libraryItem(named: folderName, in: app)
            guard folderRow.waitForExistence(timeout: 10) else {
                XCTFail("The created folder should appear in the current directory.")
                return nil
            }
            for _ in 0..<10 {
                if folderRow.isHittable { break }
                app.swipeUp()
            }
            guard folderRow.isHittable else {
                XCTFail("The created folder should be reachable in the current directory.")
                return nil
            }
            return folderRow
        }

        func createCanvas(named boardName: String) -> Bool {
            let libraryMenu = app.buttons["新建或管理"]
            guard libraryMenu.waitForExistence(timeout: 5) else {
                XCTFail("The folder menu should be available before creating a canvas.")
                return false
            }
            libraryMenu.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
            guard let addBoard = waitForMenuAction(in: app, identifier: "library-menu-create-canvas", label: "新建画板", timeout: 5) else { return false }
            addBoard.tap()

            let nameField = app.textFields["name-prompt"]
            guard nameField.waitForExistence(timeout: 5) else {
                XCTFail("The canvas name field should appear.")
                return false
            }
            nameField.tap()
            guard app.keyboards.firstMatch.waitForExistence(timeout: 5) else {
                XCTFail("The canvas name field should own the keyboard.")
                return false
            }
            nameField.typeText(boardName)
            let createButton = namePromptCreateAction(in: app)
            guard waitForEnabled(createButton) else {
                XCTFail("A non-empty canvas name should enable creation; value=\(String(describing: nameField.value)).")
                return false
            }
            guard waitForHittable(createButton) else {
                XCTFail("The canvas creation action should remain available above the keyboard.")
                return false
            }
            createButton.tap()
            guard app.navigationBars[boardName].waitForExistence(timeout: 5) else {
                XCTFail("The new canvas should open after its name is submitted.")
                return false
            }
            return true
        }

        let group = Int(Date().timeIntervalSince1970)
        let parentName = "Scroll Parent \(group)"
        guard let parentRow = createFolder(named: parentName) else { return }
        parentRow.tap()
        XCTAssertTrue(app.navigationBars[parentName].waitForExistence(timeout: 5))

        let childName = "Scroll Child \(group)"
        guard let childRow = createFolder(named: childName) else { return }
        childRow.tap()
        XCTAssertTrue(app.navigationBars[childName].waitForExistence(timeout: 5))

        // Use enough rows to require scrolling even on a full-height modern iPhone viewport.
        let boardNames = (1...14).map { "Nested Scroll \(group) \(String(format: "%02d", $0))" }
        for boardName in boardNames {
            guard createCanvas(named: boardName) else { return }
            app.buttons["canvas-back-to-library"].tap()
            guard app.navigationBars[childName].waitForExistence(timeout: 5) else {
                XCTFail("Returning from a canvas should keep the nested folder open.")
                return
            }
        }

        let targetName = try XCTUnwrap(boardNames.last)
        let target = libraryItem(named: targetName, in: app)
        var scrollCount = 0
        for _ in 0..<10 {
            if target.isHittable { break }
            app.swipeUp()
            scrollCount += 1
        }
        XCTAssertGreaterThan(scrollCount, 0, "The target row should require scrolling inside the nested folder.")
        XCTAssertTrue(target.waitForExistence(timeout: 5))
        XCTAssertTrue(target.isHittable, "The target canvas should be reachable inside the nested folder.")
        let originalRowY = target.frame.minY
        target.tap()
        XCTAssertTrue(app.navigationBars[targetName].waitForExistence(timeout: 5))

        app.buttons["canvas-back-to-library"].tap()
        XCTAssertTrue(app.navigationBars[childName].waitForExistence(timeout: 5))
        let restoredTarget = libraryItem(named: targetName, in: app)
        XCTAssertTrue(restoredTarget.waitForExistence(timeout: 5))
        XCTAssertTrue(restoredTarget.isHittable, "Returning should restore the nested-folder scroll anchor.")
        XCTAssertEqual(restoredTarget.frame.minY, originalRowY, accuracy: 12,
                       "The nested-folder row should return to its prior screen position.")

        app.navigationBars[childName].buttons.firstMatch.tap()
        XCTAssertTrue(app.navigationBars[parentName].waitForExistence(timeout: 5))
        app.navigationBars[parentName].buttons.firstMatch.tap()
        XCTAssertTrue(app.navigationBars["资料库"].waitForExistence(timeout: 5))
    }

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
        guard let addBoard = waitForMenuAction(in: app, identifier: "library-menu-create-canvas", label: "新建画板", timeout: 30) else { return }
        addBoard.tap()
        let name = app.textFields["name-prompt"]
        XCTAssertTrue(name.waitForExistence(timeout: 10), "The board name prompt should appear after selecting New canvas.")
        XCTAssertTrue(waitForHittable(name, timeout: 10), "The new-canvas name field should be reachable; field=\(name.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
        name.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5), "The board name field must own the keyboard before typing.")
        name.typeText("Research")
        let createButton = namePromptCreateAction(in: app)
        guard createButton.waitForExistence(timeout: 5) else {
            XCTFail("The create action should exist after entering a canvas name.")
            return
        }
        guard waitForEnabled(createButton) else {
            XCTFail("A non-empty canvas name should enable creation; value=\(String(describing: name.value)), button=\(createButton.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
            return
        }
        guard waitForHittable(createButton) else {
            XCTFail("The create action should stay available above the keyboard; button=\(createButton.frame), keyboard=\(app.keyboards.firstMatch.frame), window=\(app.windows.firstMatch.frame).")
            return
        }
        createButton.tap()
        XCTAssertTrue(app.navigationBars["Research"].waitForExistence(timeout: 10))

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
        let quoteApplied = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "value CONTAINS %@", "> A clear finding."), object: editor
        )
        XCTAssertEqual(XCTWaiter.wait(for: [quoteApplied], timeout: 4), .completed,
                       "The quote tool formats the line at the active caret; markdown=\(String(describing: editor.value))")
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

    private func libraryItem(named name: String, in app: XCUIApplication) -> XCUIElement {
        let predicate = NSPredicate(format: "identifier BEGINSWITH %@ AND label CONTAINS %@", "library-item-", name)
        return app.buttons.matching(predicate).firstMatch
    }


    private func namePromptCreateAction(in app: XCUIApplication) -> XCUIElement {
        if app.keyboards.firstMatch.waitForExistence(timeout: 2) {
            XCTAssertEqual(app.buttons.matching(identifier: "name-create-inline").count, 0,
                           "The inline create action must leave the accessibility tree while the name field is focused.")
            let keyboardAction = app.buttons["name-create-keyboard"]
            XCTAssertTrue(keyboardAction.waitForExistence(timeout: 5),
                           "The focused name prompt should expose its keyboard create action.")
            XCTAssertEqual(app.buttons.matching(identifier: "name-create-keyboard").count, 1,
                           "The focused name prompt should expose exactly one keyboard create action.")
            return keyboardAction
        }
        return app.buttons["name-create-inline"]
    }

    private func waitForEnabled(_ element: XCUIElement, timeout: TimeInterval = 5) -> Bool {
        let enabled = XCTNSPredicateExpectation(predicate: NSPredicate(format: "isEnabled == true"), object: element)
        return XCTWaiter.wait(for: [enabled], timeout: timeout) == .completed
    }

    private func waitForHittable(_ element: XCUIElement, timeout: TimeInterval = 5) -> Bool {
        let hittable = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "isHittable == true"), object: element
        )
        return XCTWaiter.wait(for: [hittable], timeout: timeout) == .completed
    }

    private func waitForMenuAction(
        in app: XCUIApplication,
        identifier: String,
        label: String,
        timeout: TimeInterval,
        file: StaticString = #filePath,
        line: UInt = #line
    ) -> XCUIElement? {
        let predicate = NSPredicate(format: "identifier == %@ OR label CONTAINS %@", identifier, label)
        let action = app.descendants(matching: .any).matching(predicate).firstMatch
        guard action.waitForExistence(timeout: timeout) else {
            XCTContext.runActivity(named: "Missing menu action: \(label)") { activity in
                let screenshot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
                screenshot.name = "Menu state when \(label) was missing"
                screenshot.lifetime = .keepAlways
                activity.add(screenshot)
                activity.add(XCTAttachment(string: app.debugDescription))
            }
            XCTFail("The menu should expose the \(label) action. See the attached accessibility tree and screenshot.", file: file, line: line)
            return nil
        }
        return action
    }

    @discardableResult
    private func assertNativeIPhoneWindow(in app: XCUIApplication, file: StaticString = #filePath, line: UInt = #line) -> Bool {
        let window = app.windows.firstMatch
        guard window.waitForExistence(timeout: 10) else {
            XCTFail("The app window should be present.", file: file, line: line)
            return false
        }
        let frame = window.frame
        let usesFullHeight = frame.height > frame.width * 1.8
        XCTAssertTrue(
            usesFullHeight,
            "iPhone window should use its full modern display height. A 320x480 letterboxed window usually means the launch screen is missing. Actual frame: \(frame).",
            file: file,
            line: line
        )
        return usesFullHeight
    }
}




