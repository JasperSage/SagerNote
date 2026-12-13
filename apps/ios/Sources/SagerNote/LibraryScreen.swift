Warning: truncated output (original token count: 4830)
Total output lines: 474

import SwiftUI
import UIKit
import UniformTypeIdentifiers

struct LibraryScreen: View {
    @EnvironmentObject private var store: LibraryStore
    let folderID: String?
    let openCanvas: (String) -> Void
    let openItem: (LibraryItem) -> Void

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
        libraryList
            .toolbar { toolbarContent }
            .onChange(of: creation?.id) { _, newValue in
                if newValue != nil { searchFocused = false }
            }
            .overlay { promptOverlay }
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
                    Button {
                        searchFocused = false
                        openItem(item)
                    } label: {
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
                Image(systemNa…1830 tokens truncated…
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
        // Keep the keyboard action clear of the keyboard's top edge. XCTest reported
        // the button as unhittable when its frame touched that edge by less than 1 pt.
        .padding(.bottom, focused ? 48 : 0)
        .animation(.easeOut(duration: 0.2), value: focused)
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
            .accessibilityHidden(true)
    }
}

