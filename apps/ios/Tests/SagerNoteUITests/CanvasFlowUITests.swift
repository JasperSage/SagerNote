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
        let draftStatus = app.staticTexts["editor-draft-status"]
        editor.typeText("A rough note")
        let initialSave = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "label CONTAINS %@", "草稿已保存到本机"), object: draftStatus
        )
        XCTAssertEqual(XCTWaiter.wait(for: [initialSave], timeout: 5), .completed)

        // Make a final one-character edit, then background immediately. The scene-phase
        // handler must flush the pending value before the app is suspended.
        editor.typeText(".")
        // On the iOS 26 simulator, XCTest can keep reporting an app state that
        // does not match the visible Home transition. Activate SpringBoard and
        // assert that the system UI is foregrounded before returning to the editor.
        let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        springboard.activate()
        XCTAssertTrue(springboard.wait(for: .runningForeground, timeout: 5), "SpringBoard should become foreground after leaving the editor.")
        app.activate()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 5), "The editor should return to the foreground.")
        XCTAssertEqual(title.value as? String, "Interview draft")
        XCTAssertEqual(editor.value as? String, "A rough note.")
        let backgroundSave = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "label CONTAINS %@", "草稿已保存到本机"), object: draftStatus
        )
        XCTAssertEqual(XCTWaiter.wait(for: [backgroundSave], timeout: 5), .completed)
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
        XCTAssertEqual(app.textViews["ios-markdown-editor"].value as? String, "A rough note.")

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
        libraryMenu.tap()
        guard let addBoard = waitForMenuAction(in: app, identifier: "library-menu-create-canvas", label: "新建画板", timeout: 30) else { return }
        addBoard.tap()
        let boardName = "Search Round Trip \(Int(Date().timeIntervalSince1970))"
        let name = app.textFields["name-prompt"]
        XCTAssertTrue(name.waitForExistence(timeout: 10), "The board name prompt should appear after selecting New canvas.")
        name.tap()
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 5), "The board name field must own the keyboard before typing.")
        name.typeText(boardName)
        let createButton = namePromptCreateAction(in: app)
        XCTAssertEqual(name.value as? String, boardName, "The entered canvas name should be preserved while its prompt is open.")
        let windowFrame = app.windows.firstMatch.frame
        let createActionFrame = createButton.frame
        let keyboardFrame = app.keyboards.firstMatch.frame
        XCTAssertTrue(windowFrame.contains(createActionFrame), "The create action should stay inside the visible app window; button=\(createActionFrame), window=\(windowFrame)")
        XCTAssertFalse(keyboardFrame.intersects(createActionFrame), "The keyboard should not cover the create action; button=\(createActionFrame), keyboard=\(keyboardFrame)")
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

        // This test deliberately returns while the search field owns the keyboard.
        // Close it so the next UI test starts without a dangling system first responder.
        searchToggle.tap()
        let searchDismissed = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "exists == false"), object: search
        )
        XCTAssertEqual(XCTWaiter.wait(for: [searchDismissed], timeout: 5), .completed,
                       "Closing search should remove its focused text field.")
        let keyboardDismissed = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "exists == false"), object: app.keyboards.firstMatch
        )
        XCTAssertEqual(XCTWaiter.wait(for: [keyboardDismissed], timeout: 5), .completed,
                       "Closing search should dismiss the software keyboard before the next UI test.")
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
        let createBoard = namePromptCreateAction(in: app)
        XCTAssertEqual(boardField.value as? String, boardName, "The entered board name should be preserved while its prompt is open.")
        let windowFrame = app.windows.firstMatch.frame
        let createActionFrame = createBoard.frame
        let keyboardFrame = app.keyboards.firstMatch.frame
        XCTAssertTrue(windowFrame.contains(createActionFrame), "The create action should stay inside the visible app window; button=\(createActionFrame), window=\(windowFrame)")
        XCTAssertFalse(keyboardFrame.intersects(createActionFrame), "The keyboard should not cover the create action; button=\(createActionFrame), keyboard=\(keyboardFrame)")
        createBoard.tap()
        XCTAssertTrue(app.navigationBars[boardName].waitForExistence(timeout: 10), "Creating the board should open it from its folder.")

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
            let buttonFrame = createButton.frame
            let windowFrame = app.windows.firstMatch.frame
            let keyboardFrame = app.keyboards.firstMatch.frame
            XCTAssertTrue(windowFrame.contains(buttonFrame), "The create action should remain inside the visible app window; button=\(buttonFrame), window=\(windowFrame).")
            XCTAssertFalse(buttonFrame.intersects(keyboardFrame), "The create action should remain above the keyboard; button=\(buttonFrame), keyboard=\(keyboardFrame).")
            createButton.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
            XCTAssertTrue(app.otherElements["creation-prompt-overlay"].waitForNonExistence(timeout: 5), "The create action should dismiss its prompt before routing to the canvas.")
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

    func testCanvasVerticalScrollKeepsCardSelectionAndDoesNotSelectOnItsOwn() throws {
        let app = XCUIApplication()
        app.launchArguments.append("--sagernote-ui-test-fixture=canvas-lasso")
        app.launch()
        guard assertNativeIPhoneWindow(in: app) else { return }

        let board = libraryItem(named: "我的画板", in: app)
        XCTAssertTrue(board.waitForExistence(timeout: 10))
        board.tap()
        let list = app.scrollViews["canvas-card-list"]
        XCTAssertTrue(list.waitForExistence(timeout: 10))
        let cardQuery = app.buttons.matching(NSPredicate(format: "identifier BEGINSWITH %@", "canvas-card-"))
        let firstVisibleCard = cardQuery.allElementsBoundByIndex.first(where: { $0.isHittable })
        XCTAssertNotNil(firstVisibleCard, "The seeded canvas should expose at least one visible card.")
        guard let firstVisibleCard else { return }
        let firstCardIdentifier = firstVisibleCard.identifier

        for _ in 0..<4 { list.swipeUp() }
        XCTAssertFalse(app.staticTexts["已选 1 张"].exists, "A vertical browse gesture must not create a selection.")
        XCTAssertFalse(app.buttons[firstCardIdentifier].isHittable, "Vertical scrolling should move the first card out of view.")

        let scrolledCard = cardQuery.allElementsBoundByIndex.first(where: { $0.isHittable })
        XCTAssertNotNil(scrolledCard, "Cards below the initial viewport should be reachable by vertical scrolling.")
        guard let scrolledCard else { return }
        scrolledCard.press(forDuration: 0.45)
        XCTAssertTrue(app.staticTexts["已选 1 张"].waitForExistence(timeout: 3))

        list.swipeUp()
        XCTAssertTrue(app.staticTexts["已选 1 张"].exists, "Scrolling must preserve an existing Agent selection.")
    }

    func testNestedFolderScrollPositionReturnsToOpenedCanvas() throws {
        let app = XCUIApplication()
        app.launchArguments = ["--sagernote-ui-test-fixture=nested-folder-scroll"]
        app.launch()
        guard assertNativeIPhoneWindow(in: app) else { return }

        let parentName = "Scroll Parent Fixture"
        let parentRow = libraryItem(named: parentName, in: app)
        XCTAssertTrue(parentRow.waitForExistence(timeout: 10), "The isolated fixture should seed a parent folder.")
        parentRow.tap()
        XCTAssertTrue(app.navigationBars[parentName].waitForExistence(timeout: 5))

        let childName = "Scroll Child Fixture"
        let childRow = libraryItem(named: childName, in: app)
        XCTAssertTrue(childRow.waitForExistence(timeout: 5), "The isolated fixture should seed a child folder.")
        childRow.tap()
        XCTAssertTrue(app.navigationBars[childName].waitForExistence(timeout: 5))

        let boardNames = (1...14).map { String(format: "Nested Scroll %02d", $0) }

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
        moreFormats.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        let quoteFormat = app.descendants(matching: .any).matching(identifier: "markdown-format-quote").firstMatch
        XCTAssertTrue(quoteFormat.waitForExistence(timeout: 2))
        quoteFormat.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        let quoteApplied = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "value CONTAINS %@", "> A clear finding."), object: editor
        )
        XCTAssertEqual(XCTWaiter.wait(for: [quoteApplied], timeout: 4), .completed,
                       "The quote tool formats the line at the active caret; markdown=\(String(describing: editor.value))")
        XCTAssertEqual(title.value as? String, "Interview notes")
        let previewButton = app.buttons["markdown-preview-toggle"]
        let keyboard = app.keyboards.firstMatch
        guard keyboard.waitForExistence(timeout: 8) else {
            XCTFail("Applying a Markdown format should restore the editor keyboard after the menu closes.")
            return
        }
        let keyboardFrame = keyboard.frame
        XCTAssertTrue(previewButton.exists, "Preview remains available while the keyboard is open")
        XCTAssertLessThanOrEqual(previewButton.frame.maxY, keyboardFrame.minY, "Preview must remain above the keyboard; title=\(title.frame), preview=\(previewButton.frame), keyboard=\(keyboardFrame)")
        XCTAssertFalse(title.frame.intersects(previewButton.frame), "The title input must not overlap the preview control; title=\(title.frame), preview=\(previewButton.frame)")
        previewButton.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap()
        XCTAssertEqual(previewButton.value as? String, "已选择", "Preview mode should become selected after the tap")
        let keyboardNoLongerCoversPreview = XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "isHittable == false"),
            object: app.keyboards.firstMatch
        )
        XCTAssertEqual(XCTWaiter.wait(for: [keyboardNoLongerCoversPreview], timeout: 5), .completed, "The software keyboard should no longer cover the preview")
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
        let promptAction = app.buttons["name-create-inline"]
        XCTAssertTrue(promptAction.waitForExistence(timeout: 5),
                      "The name prompt should keep its create action available.")
        XCTAssertEqual(app.buttons.matching(identifier: "name-create-inline").count, 1,
                       "The name prompt should expose exactly one create action, including while typing.")
        XCTAssertEqual(app.buttons.matching(identifier: "name-create-keyboard").count, 0,
                       "The prompt should not add a second create action to the system keyboard toolbar.")
        return promptAction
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
        let action = app.buttons[identifier]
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





