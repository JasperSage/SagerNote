import SwiftUI
import UIKit
import UniformTypeIdentifiers

struct LibraryScreen: View {
    @EnvironmentObject private var store: LibraryStore
    let folderID: String?
    let openFolder: (String) -> Void
    let openCanvas: (String) -> Void

    @State private var creation: CreationPrompt?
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
    private var isSearching: Bool {
        !searchQuery.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    var body: some View {
        List {
            if searchIsOpen {
                HStack(spacing: 10) {
                    Image(systemName: "magnifyingglass").foregroundStyle(.secondary)
                    TextField("搜索画板和文件夹", text: $searchQuery)
                        .textFieldStyle(.plain)
                        .focused($searchFocused)
                        .submitLabel(.search)
                        .accessibilityIdentifier("library-search-field")
                    if !searchQuery.isEmpty {
                        Button {
                            searchQuery = ""
                            searchFocused = true
                        } label: {
                            Image(systemName: "xmark.circle.fill").foregroundStyle(.tertiary)
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("清除搜索")
                    }
                }
                .padding(.vertical, 5)
                .listRowSeparator(.hidden)
                .listRowBackground(Color.clear)
            }

            if displayedItems.isEmpty {
                ContentUnavailableView {
                    Label(isSearching ? "没有找到匹配结果" : (folderID == nil ? "创建你的第一张画板" : "这个文件夹还是空的"), systemImage: "rectangle.stack")
                } description: {
                    Text(isSearching ? "试试其他关键词。" : "把想法、资料和关联放在同一张画板里。")
                } actions: {
                    if !isSearching {
                        Button("新建画板") { beginCreation(kind: .canvas) }
                            .buttonStyle(.borderedProminent)
                    }
                }
                .listRowSeparator(.hidden)
                .listRowBackground(Color.clear)
            } else {
                ForEach(displayedItems) { item in
                    Button {
                        searchFocused = false
                        if item.kind == "folder" { openFolder(item.id) }
                        else { openCanvas(item.id) }
                    } label: {
                        HStack(spacing: 14) {
                            Image(systemName: icon(for: item.kind))
                                .font(.system(size: 18, weight: .medium))
                                .foregroundStyle(item.kind == "folder" ? Color.orange : Color.indigo)
                                .frame(width: 38, height: 38)
                                .background(item.kind == "folder" ? Color.orange.opacity(0.12) : Color.indigo.opacity(0.1), in: RoundedRectangle(cornerRadius: 12))
                            VStack(alignment: .leading, spacing: 4) {
                                Text(item.name).font(.body.weight(.semibold)).foregroundStyle(.primary)
                                Text(isSearching ? pathLabel(for: item) : (item.kind == "folder" ? "文件夹" : "画板 · \(store.document.cards(on: item.id).count) 张卡片"))
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                            Spacer(minLength: 8)
                            Image(systemName: "chevron.right").font(.caption.weight(.semibold)).foregroundStyle(.tertiary)
                        }
                        .contentShape(Rectangle())
                    }
                    .buttonStyle(.plain)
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
        .toolbar {
            ToolbarItemGroup(placement: .topBarTrailing) {
                Button(action: toggleSearch) {
                    Image(systemName: searchIsOpen ? "xmark" : "magnifyingglass")
                }
                .accessibilityLabel(searchIsOpen ? "关闭搜索" : "搜索")
                .accessibilityIdentifier("library-search-toggle")
                Menu {
                    Button { beginCreation(kind: .canvas) } label: { Label("新建画板", systemImage: "rectangle.stack.badge.plus") }
                    Button { beginCreation(kind: .folder) } label: { Label("新建文件夹", systemImage: "folder.badge.plus") }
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
        .onChange(of: creation?.id) { _, newValue in
            if newValue != nil { searchFocused = false }
        }
        .overlay {
            if let creation {
                CenterScrim { self.creation = nil }
                NamePromptSheet(
                    title: creation.kind == .canvas ? "新建画板" : "新建文件夹",
                    placeholder: creation.kind == .canvas ? "画板名称" : "文件夹名称",
                    onCancel: { self.creation = nil },
                    onCreate: { name in
                        let kind = creation.kind
                        let parent = creation.parent
                        store.update { document in
                            if kind == .canvas { _ = try document.createBoard(title: name, parent: parent) }
                            else { try document.createFolder(title: name, parent: parent) }
                        }
                        self.creation = nil
                        if kind == .canvas, store.error == nil { openCanvas(store.document.currentID) }
                    }
                )
                .zIndex(1)
            }
            if pendingBackup != nil {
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
                .zIndex(2)
            }
        }
        .fileImporter(isPresented: $showImporter, allowedContentTypes: [.json, .sagerBundle], allowsMultipleSelection: false) { result in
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
        .fileExporter(isPresented: $showExporter, document: exportDocument, contentType: exportContentType, defaultFilename: exportFilename) { result in
            if case .failure(let error) = result { importMessage = error.localizedDescription }
        }
        .alert("文件操作", isPresented: Binding(get: { importMessage != nil }, set: { if !$0 { importMessage = nil } })) {
            Button("知道了", role: .cancel) { importMessage = nil }
        } message: { Text(importMessage ?? "") }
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

private struct CreationPrompt: Identifiable {
    enum Kind { case canvas, folder }
    let id = UUID()
    let kind: Kind
    let parent: String?
}

private struct NamePromptSheet: View {
    let title: String
    let placeholder: String
    let onCancel: () -> Void
    let onCreate: (String) -> Void
    @State private var name = ""
    @FocusState private var focused: Bool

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
                .focused($focused)
                .submitLabel(.done)
                .onSubmit(submit)
                .accessibilityIdentifier("name-prompt")
            HStack {
                Button("取消", action: onCancel).buttonStyle(.bordered)
                Spacer()
                Button("创建", action: submit).buttonStyle(.borderedProminent).disabled(name.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                    .accessibilityIdentifier("name-create")
            }
        }
        .padding(22)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 24).stroke(.white.opacity(0.35), lineWidth: 1))
        .padding(.horizontal, 26)
        .shadow(color: .black.opacity(0.16), radius: 28, y: 14)
        .onAppear { DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { focused = true } }
    }

    private func submit() {
        let clean = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !clean.isEmpty else { return }
        focused = false
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
        onCreate(clean)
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
    }
}
