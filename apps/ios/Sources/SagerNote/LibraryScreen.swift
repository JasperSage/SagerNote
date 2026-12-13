import SwiftUI
import UIKit
import UniformTypeIdentifiers

struct LibraryScreen: View {
    @EnvironmentObject private var store: LibraryStore
    let folderID: String?
    let openCanvas: (String) -> Void

    @State private var creation: CreationPrompt?
    @State private var creationName = ""
    @State private var exportDocument: SagerBackupFile?
    @State private var exportContentType: UTType = .json
    @State private var exportFilename = "SagerNote-backup"
    @State private var showExporter = false
    @State private var showImporter = false
    @State private var importMessage: String?
    @State private var pendingBackup: Data?
    @State private var pendingBoardCount = 0
    @State private var searchQuery = ""
    @State private var searchIsOpen = false
    @FocusState private var searchFocused: Bool

    private var title: String {
        guard let folderID else { return "资料库" }
        return store.document.libraryItems.first(where: { $0.id == folderID })?.name ?? "文件夹"
    }
    private var items: [LibraryItem] {
        store.document.libraryItems.filter { $0.parent == folderID }
    }
    private var displayedItems: [LibraryItem] {
        let query = searchQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !query.isEmpty else { return items }
        return store.document.libraryItems.filter { $0.name.localizedCaseInsensitiveContains(query) }
    }
    private func route(for item: LibraryItem) -> LibraryRoute {
        item.kind == "folder" ? .folder(item.id) : .canvas(item.id)
    }
    private var isSearching: Bool {
        !searchQuery.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    var body: some View {
        ZStack {
            libraryList
                .allowsHitTesting(creation == nil && pendingBackup == nil)
                .accessibilityHidden(creation != nil || pendingBackup != nil)
            // Keep the modal outside the UIKit-backed List so keyboard-time taps
            // hit the prompt instead of the scrolling container.
            promptOverlay
        }
            .toolbar { toolbarContent }
            .onChange(of: creation?.id) { _, newValue in
                if newValue != nil { searchFocused = false }
            }
            .fileImporter(
                isPresented: $showImporter,
                allowedContentTypes: [.json, .sagerBundle],
                allowsMultipleSelection: false,
                onCompletion: importSelection
            )
            .fileExporter(
                isPresented: $showExporter,
                document: exportDocument,
                contentType: exportContentType,
                defaultFilename: exportFilename,
                onCompletion: exportCompletion
            )
            .alert("文件操作", isPresented: importAlertPresented) {
                Button("知道了", role: .cancel) { importMessage = nil }
            } message: {
                Text(importMessage ?? "")
            }
    }

    private var libraryList: some View {
        List {
            if searchIsOpen {
                LibrarySearchRow(query: $searchQuery, focused: $searchFocused)
                    .listRowSeparator(.hidden)
                    .listRowBackground(Color.clear)
            }

            if displayedItems.isEmpty {
                LibraryEmptyState(isSearching: isSearching, folderID: folderID) {
                    beginCreation(kind: .canvas)
                }
                .listRowSeparator(.hidden)
                .listRowBackground(Color.clear)
            } else {
                ForEach(displayedItems) { item in
                    NavigationLink(value: route(for: item)) {
                        LibraryItemRow(
                            item: item,
                            subtitle: subtitle(for: item),
                            iconName: icon(for: item.kind)
                        )
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("\(item.name), \(subtitle(for: item))")
                    .accessibilityIdentifier("library-item-\(item.id)")
                    .accessibilityHint(item.kind == "folder" ? "打开文件夹" : "打开画板")
                }
            }

            if let message = store.message {
                Label(message, systemImage: "lock.shield")
                    .font(.footnote).foregroundStyle(.secondary)
                    .listRowSeparator(.hidden)
                    .listRowBackground(Color.clear)
            }
        }
        .listStyle(.insetGrouped)
        .navigationTitle(isSearching ? "搜索结果" : title)
        .navigationBarTitleDisplayMode(folderID == nil ? .large : .inline)
    }

    @ToolbarContentBuilder
    private var toolbarContent: some ToolbarContent {
        ToolbarItemGroup(placement: .topBarTrailing) {
            Button(action: toggleSearch) {
                Image(systemName: searchIsOpen ? "xmark" : "magnifyingglass")
            }
            .accessibilityLabel(searchIsOpen ? "关闭搜索" : "搜索")
            .accessibilityIdentifier("library-search-toggle")
            Menu {
                Button { beginCreation(kind: .canvas) } label: { Label("新建画板", systemImage: "rectangle.stack.badge.plus") }
                    .accessibilityLabel("新建画板")
                    .accessibilityIdentifier("library-menu-create-canvas")
                Button { beginCreation(kind: .folder) } label: { Label("新建文件夹", systemImage: "folder.badge.plus") }
                    .accessibilityLabel("新建文件夹")
                    .accessibilityIdentifier("library-menu-create-folder")
                Divider()
                Button { showImporter = true } label: { Label("导入备份", systemImage: "square.and.arrow.down") }
                Menu {
                    Button { prepareExport(asBundle: true) } label: { Text("完整备份（.sager.bundle）") }
                    Button { prepareExport(asBundle: false) } label: { Text("JSON 备份（.json）") }
                } label: {
                    Label("导出备份", systemImage: "square.and.arrow.up")
                }
            } label: {
                Image(systemName: "plus").font(.body.weight(.semibold)).frame(width: 34, height: 34)
            }
            .accessibilityLabel("新建或管理")
        }
    }

    @ViewBuilder
    private var promptOverlay: some View {
        if let creation {
            ZStack {
                CenterScrim { self.creation = nil }
                NamePromptSheet(
                    title: creation.kind == .canvas ? "新建画板" : "新建文件夹",
                    placeholder: creation.kind == .canvas ? "画板名称" : "文件夹名称",
                    name: $creationName,
                    onCancel: { self.creation = nil },
                    onCreate: { name in
                        let kind = creation.kind
                        let parent = creation.parent
                        store.update { document in
                            if kind == .canvas { _ = try document.createBoard(title: name, parent: parent) }
                            else { try document.createFolder(title: name, parent: parent) }
                        }
                        self.creation = nil
                        if kind == .canvas, store.error == nil {
                            let boardID = store.document.currentID
                            // Let the keyboard prompt leave the navigation stack before
                            // pushing its destination. This avoids reentrant navigation
                            // while UIKit is dismissing the keyboard accessory.
                            DispatchQueue.main.async { openCanvas(boardID) }
                        }
                    }
                )
                .zIndex(1)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .accessibilityElement(children: .contain)
            .accessibilityIdentifier("creation-prompt-overlay")
            .zIndex(1)
        }

        if pendingBackup != nil {
            ZStack {
                CenterScrim { pendingBackup = nil }
                RestorePrompt(
                    boardCount: pendingBoardCount,
                    onCancel: { pendingBackup = nil },
                    onRestore: {
                        guard let data = pendingBackup else { return }
                        store.importBackup(data)
                        if let error = store.error { importMessage = error }
                        else { pendingBackup = nil }
                    }
                )
                .zIndex(1)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .accessibilityElement(children: .contain)
            .accessibilityIdentifier("restore-prompt-overlay")
            .zIndex(2)
        }
    }

    private var importAlertPresented: Binding<Bool> {
        Binding(
            get: { importMessage != nil },
            set: { if !$0 { importMessage = nil } }
        )
    }

    private func importSelection(_ result: Result<[URL], Error>) {
        do {
            guard let url = try result.get().first else { return }
            let accessed = url.startAccessingSecurityScopedResource()
            defer { if accessed { url.stopAccessingSecurityScopedResource() } }
            let isBundle = url.pathExtension.lowercased() == "bundle"
            let data: Data
            if isBundle {
                data = try SagerBundle.unpack(SagerBundle.read(from: url))
            } else {
                data = try Data(contentsOf: url, options: .mappedIfSafe)
            }
            let backup = try CanvasDocument(backupData: data)
            pendingBoardCount = backup.boards.count
            pendingBackup = data
        } catch {
            if (error as? CocoaError)?.code != .userCancelled { importMessage = error.localizedDescription }
        }
    }

    private func exportCompletion(_ result: Result<URL, Error>) {
        if case .failure(let error) = result { importMessage = error.localizedDescription }
    }

    private func subtitle(for item: LibraryItem) -> String {
        if isSearching { return pathLabel(for: item) }
        if item.kind == "folder" { return "文件夹" }
        return "画板 · \(store.document.cards(on: item.id).count) 张卡片"
    }

    private func prepareExport(asBundle: Bool) {
        do {
            let backup = try store.export()
            let data = asBundle ? try SagerBundle.pack(backup) : backup
            exportContentType = asBundle ? .sagerBundle : .json
            exportFilename = asBundle ? "SagerNote-backup.sager" : "SagerNote-backup"
            exportDocument = SagerBackupFile(data: data)
            showExporter = true
        } catch {
            importMessage = error.localizedDescription
        }
    }

    private func toggleSearch() {
        searchIsOpen.toggle()
        if searchIsOpen {
            DispatchQueue.main.async { searchFocused = true }
        } else {
            searchFocused = false
            searchQuery = ""
        }
    }

    private func beginCreation(kind: CreationPrompt.Kind) {
        searchFocused = false
        searchIsOpen = false
        searchQuery = ""
        creationName = ""
        creation = CreationPrompt(kind: kind, parent: folderID)
    }

    private func icon(for kind: String) -> String {
        switch kind {
        case "folder": "folder.fill"
        case "document": "doc.text"
        case "file": "doc"
        default: "rectangle.stack"
        }
    }

    private func pathLabel(for item: LibraryItem) -> String {
        let entries = Dictionary(uniqueKeysWithValues: store.document.libraryItems.map { ($0.id, $0) })
        var path = [item.name]
        var parentID = item.parent
        var visited = Set<String>()
        while let id = parentID, visited.insert(id).inserted, let parent = entries[id] {
            path.append(parent.name)
            parentID = parent.parent
        }
        return path.reversed().joined(separator: " / ")
    }
}

private struct LibrarySearchRow: View {
    @Binding var query: String
    @FocusState.Binding var focused: Bool

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: "magnifyingglass").foregroundStyle(.secondary)
            TextField("搜索画板和文件夹", text: $query)
                .textFieldStyle(.plain)
                .focused($focused)
                .submitLabel(.search)
                .accessibilityIdentifier("library-search-field")
            if !query.isEmpty {
                Button {
                    query = ""
                    focused = true
                } label: {
                    Image(systemName: "xmark.circle.fill").foregroundStyle(.tertiary)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("清除搜索")
            }
        }
        .padding(.vertical, 5)
    }
}

private struct LibraryEmptyState: View {
    let isSearching: Bool
    let folderID: String?
    let onCreate: () -> Void

    private var title: String {
        if isSearching { return "没有找到匹配结果" }
        return folderID == nil ? "创建你的第一张画板" : "这个文件夹还是空的"
    }

    private var description: String {
        isSearching ? "试试其他关键词。" : "把想法、资料和关联放在同一张画板里。"
    }

    var body: some View {
        ContentUnavailableView {
            Label(title, systemImage: "rectangle.stack")
        } description: {
            Text(description)
        } actions: {
            if !isSearching {
                Button("新建画板", action: onCreate)
                    .buttonStyle(.borderedProminent)
                    .accessibilityIdentifier("library-empty-create-canvas")
            }
        }
    }
}

private struct LibraryItemRow: View {
    let item: LibraryItem
    let subtitle: String
    let iconName: String

    private var isFolder: Bool { item.kind == "folder" }

    var body: some View {
        HStack(spacing: 14) {
                Image(systemName: iconName)
                    .font(.system(size: 18, weight: .medium))
                    .foregroundStyle(isFolder ? Color.orange : Color.indigo)
                    .frame(width: 38, height: 38)
                    .background(
                        isFolder ? Color.orange.opacity(0.12) : Color.indigo.opacity(0.1),
                        in: RoundedRectangle(cornerRadius: 12)
                    )
                VStack(alignment: .leading, spacing: 4) {
                    Text(item.name).font(.body.weight(.semibold)).foregroundStyle(.primary)
                    Text(subtitle).font(.caption).foregroundStyle(.secondary)
                }
                Spacer(minLength: 8)
                Image(systemName: "chevron.right")
                    .font(.caption.weight(.semibold))
                    .foregroundStyle(.tertiary)
            }
            .contentShape(Rectangle())
    }
}

private struct CreationPrompt: Identifiable {
    enum Kind { case canvas, folder }
    let id = UUID()
    let kind: Kind
    let parent: String?
}

private struct NamePromptSheet: View {
    let title: String
    let placeholder: String
    @Binding var name: String
    let onCancel: () -> Void
    let onCreate: (String) -> Void
    @State private var keyboardHeight: CGFloat = 0
    @State private var nameEntryActive = false
    @FocusState private var nameFieldFocused: Bool
    // Track the initial touch as well as UIKit's keyboard notifications so the
    // inline row leaves the view tree before accessibility can see both actions.
    private var keyboardIsPresented: Bool { nameEntryActive || nameFieldFocused || keyboardHeight > 0 }

    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack {
                Text(title).font(.title3.weight(.semibold))
                Spacer()
                Button(action: onCancel) { Image(systemName: "xmark").foregroundStyle(.secondary) }
                    .accessibilityLabel("关闭")
            }
            TextField(placeholder, text: $name)
                .textFieldStyle(.plain)
                .font(.body)
                .padding(14)
                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 14))
                .focused($nameFieldFocused)
                .simultaneousGesture(TapGesture().onEnded { nameEntryActive = true })
                .submitLabel(.done)
                .onSubmit(submit)
                .accessibilityIdentifier("name-prompt")
            if !keyboardIsPresented {
                HStack {
                    Button("取消", action: onCancel).buttonStyle(.bordered)
                        .accessibilityIdentifier("name-cancel-inline")
                    Spacer()
                    Button("创建", action: submit).buttonStyle(.borderedProminent)
                        .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                        .accessibilityIdentifier("name-create-inline")
                }
            }
        }
        .padding(22)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 24).stroke(.white.opacity(0.35), lineWidth: 1))
        .padding(.horizontal, 26)
        .shadow(color: .black.opacity(0.16), radius: 28, y: 14)
        // Use the native keyboard toolbar for the primary action while typing.
        // The inline row is hidden as soon as the field gains focus.
        .toolbar {
            ToolbarItemGroup(placement: .keyboard) {
                Button("取消", action: onCancel)
                    .accessibilityIdentifier("name-cancel-keyboard")
                Spacer()
                Button("创建", action: submit)
                    .disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                    .accessibilityIdentifier("name-create-keyboard")
            }
        }
        .offset(y: keyboardIsPresented ? -(keyboardHeight / 2) : 0)
        .animation(.easeOut(duration: 0.22), value: keyboardIsPresented)
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillChangeFrameNotification)) { notification in
            let frame = (notification.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? NSValue)?.cgRectValue
            keyboardHeight = max(0, frame?.height ?? 0)
        }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in
            keyboardHeight = 0
        }
        .onChange(of: nameFieldFocused) { _, focused in
            nameEntryActive = focused
        }
    }

    private func submit() {
        let clean = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !clean.isEmpty else { return }
        nameFieldFocused = false
        // Commit after focus and the keyboard toolbar have had one event-loop
        // turn to dismiss, avoiding navigation changes from inside UIKit's
        // keyboard accessory action.
        DispatchQueue.main.async { onCreate(clean) }
    }
}

private struct RestorePrompt: View {
    let boardCount: Int
    let onCancel: () -> Void
    let onRestore: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            HStack(spacing: 12) {
                Image(systemName: "arrow.down.doc.fill")
                    .font(.title3)
                    .foregroundStyle(.indigo)
                    .frame(width: 42, height: 42)
                    .background(Color.indigo.opacity(0.1), in: RoundedRectangle(cornerRadius: 13))
                VStack(alignment: .leading, spacing: 3) {
                    Text("恢复资料库").font(.title3.weight(.semibold))
                    Text("备份包含 \(boardCount) 张画板").font(.subheadline).foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
                Button(action: onCancel) { Image(systemName: "xmark").foregroundStyle(.secondary) }
                    .accessibilityLabel("关闭")
            }
            Text("这会用备份替换本机资料库。恢复前会保留一个本机恢复点。")
                .font(.body).foregroundStyle(.secondary)
            HStack {
                Button("取消", action: onCancel).buttonStyle(.bordered)
                Spacer()
                Button("恢复备份", role: .destructive, action: onRestore)
                    .buttonStyle(.borderedProminent)
                    .accessibilityIdentifier("restore-backup")
            }
        }
        .padding(22)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 24).stroke(.white.opacity(0.35), lineWidth: 1))
        .padding(.horizontal, 26)
        .shadow(color: .black.opacity(0.16), radius: 28, y: 14)
        .accessibilityElement(children: .contain)
    }
}

struct CenterScrim: View {
    let onClose: () -> Void
    var body: some View {
        Color.black.opacity(0.28).ignoresSafeArea().onTapGesture(perform: onClose)
            .transition(.opacity)
            .accessibilityHidden(true)
    }
}

