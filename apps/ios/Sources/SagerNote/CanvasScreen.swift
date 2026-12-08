import SwiftUI
import UIKit

struct CanvasScreen: View {
    @EnvironmentObject private var store: LibraryStore
    let boardID: String
    @Environment(\.dismiss) private var dismiss

    @State private var query = ""
    @State private var selectedIDs: Set<String> = []
    @State private var longPressHandledID: String?
    @State private var linkSourceID: String?
    @State private var modal: CanvasModal?
    @State private var keyboardFrameInScreen: CGRect?
    @State private var markdownPreviewMode = false

    private var board: JSONValue { store.document.boards[boardID] ?? .object([:]) }
    private var title: String { board["title"]?.string ?? "画板" }
    private var activeWindow: UIWindow? {
        UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .flatMap { $0.windows }
            .first(where: \.isKeyWindow)
    }
    private var cards: [CanvasCard] {
        let values = store.document.cards(on: boardID)
        guard !query.isEmpty else { return values }
        return values.filter { $0.title.localizedCaseInsensitiveContains(query) || $0.body.localizedCaseInsensitiveContains(query) }
    }

    var body: some View {
        VStack(spacing: 0) {
            if let error = store.error {
                HStack(spacing: 7) {
                    Image(systemName: "exclamationmark.triangle.fill")
                    Text(error).lineLimit(2).accessibilityIdentifier("canvas-error-message")
                    Spacer(minLength: 0)
                }
                .font(.caption).foregroundStyle(.red)
                .padding(.horizontal, 18).padding(.vertical, 10)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.red.opacity(0.08))
            } else if let message = store.message {
                HStack(spacing: 7) {
                    Image(systemName: "lock.fill")
                    Text(message).lineLimit(2)
                    Spacer(minLength: 0)
                }
                .font(.caption).foregroundStyle(.secondary)
                .padding(.horizontal, 18).padding(.vertical, 10)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color(uiColor: .secondarySystemGroupedBackground))
            }

            if cards.isEmpty {
                ContentUnavailableView {
                    Label(query.isEmpty ? "这张画板还是空的" : "没有找到相关卡片", systemImage: "point.3.connected.trianglepath.dotted")
                } description: {
                    Text(query.isEmpty ? "先放下一个想法，再用关联把线索串起来。" : "试试其他关键詞。")
                } actions: {
                    if query.isEmpty { Button("新增卡片") { modal = .editor(nil) }.buttonStyle(.borderedProminent).accessibilityIdentifier("empty-state-add-card") }
                }
            } else {
                ScrollView {
                    LazyVStack(spacing: 0) {
                        ForEach(Array(cards.enumerated()), id: \.element.id) { index, card in
                            let relationCount = relatedIDs(for: card.id).count
                            VStack(spacing: 0) {
                                HStack(alignment: .top, spacing: 13) {
                                    CardOrderRail(number: index + 1, isLast: index == cards.count - 1)
                                    CardRow(card: card,
                                            customPresentation: CustomCardPresentation.describe(board: board, card: card),
                                            relationCount: relationCount,
                                            selected: selectedIDs.contains(card.id),
                                            open: { open(card) },
                                            select: { markSelected(card.id) },
                                            connect: { linkSourceID = card.id },
                                            edit: { modal = .editor(card) },
                                            moveUp: { move(card, by: -1) },
                                            moveDown: { move(card, by: 1) })
                                }
                                .padding(.leading, 16).padding(.trailing, 14)
                                .padding(.top, 11)
                                .padding(.bottom, 7)
                            }
                        }
                    }
                    .padding(.top, 7)
                    .padding(.bottom, 24)
                }
                .scrollIndicators(.hidden)
            }
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .searchable(text: $query, prompt: "搜索卡片")
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button { dismiss() } label: { Image(systemName: "books.vertical") }
                    .accessibilityLabel("返回资料庫")
            }
            ToolbarItem(placement: .topBarTrailing) {
                Menu {
                    Button { modal = .editor(nil) } label: { Label("新增卡片", systemImage: "plus") }
                        .accessibilityIdentifier("menu-add-card")
                    Button { modal = .agent(selectedIDs) } label: { Label("发给 AI", systemImage: "sparkles") }
                        .disabled(selectedIDs.isEmpty)
                } label: {
                    Image(systemName: "plus").font(.body.weight(.semibold)).frame(width: 34, height: 34)
                }
                .accessibilityLabel("新增或发给 AI")
            }
        }
        .safeAreaInset(edge: .bottom, spacing: 0) { selectionBar }
        .overlay {
            if let modal {
                GeometryReader { proxy in
                    let viewport = proxy.frame(in: .global)
                    let viewportInScreen = activeWindow.map { $0.convert(viewport, to: $0.screen.coordinateSpace) } ?? viewport
                    let notificationOverlap = keyboardFrameInScreen.map { frame in
                        max(0, min(viewportInScreen.maxY, frame.maxY) - max(viewportInScreen.minY, frame.minY))
                    } ?? 0
                    let safeAreaKeyboardOverlap = proxy.safeAreaInsets.bottom > 60 ? proxy.safeAreaInsets.bottom : 0
                    let keyboardOverlap = max(notificationOverlap, safeAreaKeyboardOverlap)
                    let keyboardVisible = modal.isEditor && keyboardOverlap > 0
                    let modalHeight = keyboardVisible
                        ? max(240, proxy.size.height - keyboardOverlap - 12)
                        : proxy.size.height * 0.86
                    ZStack {
                        Color.black.opacity(0.3).ignoresSafeArea().onTapGesture { withAnimation(.easeOut(duration: 0.18)) { self.modal = nil } }
                        modalContent(modal, keyboardVisible: keyboardVisible)
                            .frame(maxWidth: 620)
                            .frame(height: modalHeight, alignment: modal.contentAlignment)
                            .padding(.horizontal, 22)
                            .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 26, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 26).stroke(.white.opacity(0.4), lineWidth: 1))
                            .clipShape(RoundedRectangle(cornerRadius: 26, style: .continuous))
                            .shadow(color: .black.opacity(0.2), radius: 32, y: 16)
                            .offset(y: keyboardVisible ? -keyboardOverlap / 2 : 0)
                            .transition(.scale(scale: 0.97).combined(with: .opacity))
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                }
                .zIndex(10)
            }
        }
        .animation(.spring(response: 0.32, dampingFraction: 0.88), value: modal?.id)
        .onChange(of: modal?.id) { _, _ in markdownPreviewMode = false }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillChangeFrameNotification)) { notification in
            let frame = notification.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? CGRect
            keyboardFrameInScreen = frame
        }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in
            keyboardFrameInScreen = nil
        }
        .onAppear { store.update { try $0.selectBoard(boardID) } }
    }

    @ViewBuilder
    private func modalContent(_ modal: CanvasModal, keyboardVisible: Bool) -> some View {
        switch modal {
        case .reader(let card):
            let currentCard = current(card)
            CardReaderPanel(card: currentCard,
                            customPresentation: CustomCardPresentation.describe(board: board, card: currentCard),
                            relatedCards: relatedCards(for: card.id),
                            edit: { self.modal = .editor(currentCard) },
                            openRelated: { self.modal = .reader($0) }, close: { self.modal = nil })
        case .editor(let card):
            MarkdownCardEditor(card: card, keyboardVisible: keyboardVisible, showingPreview: $markdownPreviewMode, onClose: { self.modal = nil }, onSave: { title, body, source in
                store.update { document in
                    if let source { try document.editCard(source.id, expectedRev: source.rev, title: title, body: body) }
                    else { _ = try document.addCard(title: title, body: body) }
                }
                if store.error == nil { self.modal = nil }
            })
        case .agent(let ids):
            AgentPanel(boardID: boardID, selectedIDs: ids, cards: store.document.cards(on: boardID),
                       close: { self.modal = nil }, applied: { self.modal = nil; selectedIDs.removeAll() })
        }
    }

    private var selectionBar: some View {
        HStack(spacing: 12) {
            if linkSourceID != nil {
                Label("选择要连接的卡片", systemImage: "arrow.triangle.branch")
                    .font(.caption.weight(.medium)).foregroundStyle(.indigo)
                    .frame(maxWidth: .infinity, alignment: .leading)
                Button("取消") { self.linkSourceID = nil }.font(.subheadline)
            } else if selectedIDs.isEmpty {
                Label("长按卡片，选中内容后发给 AI", systemImage: "hand.tap")
                    .font(.caption).foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                Button("取消选择") { withAnimation { selectedIDs.removeAll() } }
                    .font(.subheadline)
                Text("已选 \(selectedIDs.count) 张").font(.caption).foregroundStyle(.secondary)
                Spacer(minLength: 0)
            }
            if linkSourceID == nil {
                Button { modal = .agent(selectedIDs) } label: {
                    Label("发给 AI", systemImage: "sparkles")
                        .font(.subheadline.weight(.semibold))
                        .padding(.horizontal, 15).padding(.vertical, 10)
                        .background(Color.indigo, in: Capsule())
                        .foregroundStyle(.white)
                }
                .disabled(selectedIDs.isEmpty)
                .opacity(selectedIDs.isEmpty ? 0.48 : 1)
            }
        }
        .padding(.horizontal, 18).padding(.vertical, 10)
        .background(.regularMaterial)
        .overlay(alignment: .top) { Rectangle().fill(Color.primary.opacity(0.07)).frame(height: 0.5) }
    }

    private func relatedIDs(for id: String) -> Set<String> {
        Set((board["flow"]?["links"]?.array ?? []).compactMap { link -> String? in
            guard let from = link["from"]?.string, let to = link["to"]?.string else { return nil }
            if from == id { return to }
            if to == id { return from }
            return nil
        })
    }

    private func relatedCards(for id: String) -> [CanvasCard] {
        let ids = relatedIDs(for: id)
        return store.document.cards(on: boardID).filter { ids.contains($0.id) }
    }

    private func toggleSelection(_ id: String) {
        if selectedIDs.contains(id) { selectedIDs.remove(id) } else { selectedIDs.insert(id) }
    }

    private func markSelected(_ id: String) {
        longPressHandledID = id
        UISelectionFeedbackGenerator().selectionChanged()
        withAnimation(.snappy(duration: 0.2)) { toggleSelection(id) }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
            if longPressHandledID == id { longPressHandledID = nil }
        }
    }

    private func open(_ card: CanvasCard) {
        if longPressHandledID == card.id { longPressHandledID = nil; return }
        if let linkSourceID {
            store.update { try $0.linkCards(from: linkSourceID, to: card.id) }
            if store.error == nil { self.linkSourceID = nil }
            return
        }
        if selectedIDs.isEmpty { modal = .reader(card) }
        else { toggleSelection(card.id) }
    }

    private func current(_ old: CanvasCard) -> CanvasCard {
        store.document.cards(on: boardID).first(where: { $0.id == old.id }) ?? old
    }

    private func move(_ card: CanvasCard, by delta: Int) {
        store.update { try $0.moveCard(card.id, delta: delta) }
    }
}

private struct CardOrderRail: View {
    let number: Int
    let isLast: Bool

    private var label: String { number < 10 ? "0" + String(number) : String(number) }

    var body: some View {
        VStack(spacing: 0) {
            Text(label)
                .font(.system(.caption2, design: .rounded, weight: .bold).monospacedDigit())
                .foregroundStyle(.tertiary)
                .frame(width: 27, height: 28)
            RoundedRectangle(cornerRadius: 2)
                .fill(isLast ? Color.clear : Color.indigo.opacity(0.18))
                .frame(maxHeight: .infinity)
                .frame(width: 2)
        }
    }
}

private struct CardRow: View {
    let card: CanvasCard
    let customPresentation: CustomCardPresentation?
    let relationCount: Int
    let selected: Bool
    let open: () -> Void
    let select: () -> Void
    let connect: () -> Void
    let edit: () -> Void
    let moveUp: () -> Void
    let moveDown: () -> Void

    var body: some View {
        HStack(alignment: .top, spacing: 11) {
            Button(action: open) {
                VStack(alignment: .leading, spacing: 7) {
                    HStack(spacing: 8) {
                        Image(systemName: icon).font(.caption.weight(.semibold)).foregroundStyle(color)
                        Text(customPresentation?.typeLabel ?? kindName).font(.caption.weight(.medium)).foregroundStyle(.secondary)
                        Spacer(minLength: 0)
                        if selected { Image(systemName: "checkmark.circle.fill").foregroundStyle(.indigo) }
                    }
                    Text(card.title)
                        .font(.system(.body, design: .rounded, weight: .semibold))
                        .foregroundStyle(.primary).multilineTextAlignment(.leading)
                        if let customPresentation, !customPresentation.preview.isEmpty {
                            VStack(alignment: .leading, spacing: 4) {
                                ForEach(customPresentation.preview) { field in
                                    HStack(alignment: .firstTextBaseline, spacing: 6) {
                                        Text(field.label).font(.caption2.weight(.semibold)).foregroundStyle(.secondary)
                                        Text(field.value).font(.caption).foregroundStyle(.secondary).lineLimit(1)
                                    }
                                }
                            }
                        }
                        if !card.body.isEmpty {
                            Text(card.body.replacingOccurrences(of: "\n", with: " "))
                                .font(.subheadline).foregroundStyle(.secondary)
                                .lineLimit(3).multilineTextAlignment(.leading)
                        }
                        if relationCount > 0 {
                            Label("与 \(relationCount) 张卡片相连", systemImage: "arrow.triangle.branch")
                                .font(.caption2.weight(.medium)).foregroundStyle(.indigo.opacity(0.8))
                                .padding(.top, 2)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .contentShape(Rectangle())
                }
                .padding(.vertical, 13).padding(.horizontal, 14)
                .background(selected ? Color.indigo.opacity(0.09) : Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 18).stroke(selected ? Color.indigo.opacity(0.45) : Color.primary.opacity(0.045), lineWidth: selected ? 1.5 : 1))
            .accessibilityElement(children: .combine)
            .accessibilityLabel("\(card.title), \(customPresentation?.typeLabel ?? kindName)")
            .buttonStyle(.plain)
            .accessibilityIdentifier("canvas-card-\(card.id)")
            .accessibilityHint("点按查看，长按选择给 AI 使用")
            .simultaneousGesture(LongPressGesture(minimumDuration: 0.38, maximumDistance: 12).onEnded { _ in select() })

            VStack(spacing: 5) {
                Button(action: connect) {
                    Image(systemName: relationCount > 0 ? "arrow.triangle.branch" : "point.topleft.down.to.point.bottomright.curvepath")
                        .font(.caption.weight(.medium)).foregroundStyle(relationCount > 0 ? Color.indigo : Color.gray)
                        .frame(width: 34, height: 32).contentShape(Rectangle())
                }
                .accessibilityLabel("连接卡片")
                Menu {
                    if card.kind != "custom" {
                        Button(action: edit) { Label("编辑卡片", systemImage: "pencil") }
                    } else if !card.body.isEmpty {
                        Button(action: edit) { Label("编辑正文", systemImage: "pencil") }
                    }
                    Button(action: moveUp) { Label("上移", systemImage: "arrow.up") }
                    Button(action: moveDown) { Label("下移", systemImage: "arrow.down") }
                } label: {
                    Image(systemName: "ellipsis")
                        .font(.body.weight(.medium)).foregroundStyle(.secondary)
                        .frame(width: 34, height: 32)
                        .contentShape(Rectangle())
                }
                .accessibilityLabel("卡片操作")
            }
        }
        .frame(maxWidth: .infinity)
    }

    private var icon: String {
        switch card.kind {
        case "audio": "waveform"
        case "image": "photo"
        case "video": "play.rectangle"
        case "file": "doc"
        case "link": "link"
        case "custom": "square.grid.2x2"
        case "result", "summary": "sparkles"
        default: "text.alignleft"
        }
    }
    private var color: Color { card.kind == "audio" ? .orange : card.kind == "image" ? .pink : .indigo }
    private var kindName: String {
        switch card.kind {
        case "audio": "音频"
        case "image": "圖片"
        case "video": "影片"
        case "file": "文件"
        case "link": "链接"
        case "custom": "自定义"
        case "result": "结果"
        case "summary": "摘要"
        default: "卡片"
        }
    }
}

private enum CanvasModal: Identifiable {
    case reader(CanvasCard)
    case editor(CanvasCard?)
    case agent(Set<String>)
    var id: String {
        switch self {
        case .reader(let card): "reader-\(card.id)"
        case .editor(let card): "editor-\(card?.id ?? "new")"
        case .agent(let ids): "agent-\(ids.sorted().joined(separator: "-"))"
        }
    }

    var contentAlignment: Alignment {
        .center
    }

    var isEditor: Bool {
        if case .editor = self { true } else { false }
    }
}

private struct CardReaderPanel: View {
    let card: CanvasCard
    let customPresentation: CustomCardPresentation?
    let relatedCards: [CanvasCard]
    let edit: () -> Void
    let openRelated: (CanvasCard) -> Void
    let close: () -> Void

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Label(customPresentation?.typeLabel ?? kindName, systemImage: "point.3.connected.trianglepath.dotted")
                    .font(.caption.weight(.medium)).foregroundStyle(.secondary)
                Spacer()
                Button(action: close) { Image(systemName: "xmark").foregroundStyle(.secondary) }.accessibilityLabel("关闭")
            }
            .padding(.bottom, 15)
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    Text(card.title).font(.system(.title2, design: .rounded, weight: .bold)).frame(maxWidth: .infinity, alignment: .leading)
                    if !card.body.isEmpty {
                        MarkdownPreview(text: card.body)
                    } else if customPresentation?.fields.isEmpty ?? true {
                        Text("还没有正文。需要补充时可以直接编辑。")
                            .font(.body).foregroundStyle(.secondary)
                    }
                    if let customPresentation {
                        CustomCardFieldsView(presentation: customPresentation)
                    }
                    if !relatedCards.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("相关卡片").font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                            ForEach(relatedCards) { related in
                                Button { openRelated(related) } label: {
                                    Label(related.title, systemImage: "arrow.triangle.branch")
                                        .font(.subheadline.weight(.medium))
                                        .frame(maxWidth: .infinity, alignment: .leading)
                                }
                                .buttonStyle(.plain).foregroundStyle(.indigo)
                            }
                        }
                        .padding(.top, 10)
                    }
                }
                .padding(.bottom, 10)
            }
            Divider().padding(.vertical, 13)
            HStack {
                Text("第 \(card.rev) 版").font(.caption).foregroundStyle(.secondary)
                Spacer()
                if card.kind != "custom" {
                    Button(action: edit) { Label("编辑", systemImage: "pencil") }.buttonStyle(.borderedProminent)
                } else if !card.body.isEmpty {
                    Button(action: edit) { Label("编辑正文", systemImage: "pencil") }.buttonStyle(.borderedProminent)
                }
            }
        }
        .padding(22)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .accessibilityIdentifier("canvas-card-reader")
    }

    private var kindName: String {
        switch card.kind {
        case "audio": "音频"
        case "image": "图片"
        case "video": "视频"
        case "file": "文件"
        case "link": "链接"
        case "custom": "自定义"
        case "result": "结果"
        case "summary": "摘要"
        default: "卡片"
        }
    }
}

private struct CustomCardFieldsView: View {
    let presentation: CustomCardPresentation

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(alignment: .firstTextBaseline) {
                Text(presentation.typeLabel).font(.subheadline.weight(.semibold))
                Spacer(minLength: 8)
                Text("只读").font(.caption2.weight(.medium)).foregroundStyle(.secondary)
            }
            if let notice = presentation.notice {
                Text(notice).font(.caption).foregroundStyle(.secondary)
            }
            ForEach(Array(presentation.fields.enumerated()), id: \.element.id) { index, field in
                VStack(alignment: .leading, spacing: 4) {
                    Text(field.label).font(.caption.weight(.medium)).foregroundStyle(.secondary)
                    if let url = field.safeURL {
                        Link(field.value, destination: url)
                            .font(.body)
                            .tint(.indigo)
                            .lineLimit(3)
                    } else {
                        Text(field.value.isEmpty ? "未填写" : field.value)
                            .font(.body)
                            .foregroundStyle(.primary)
                            .textSelection(.enabled)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                if index < presentation.fields.count - 1 { Divider() }
            }
        }
        .padding(15)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .accessibilityIdentifier("custom-card-fields")
    }
}

private struct MarkdownCardEditor: View {
    let card: CanvasCard?
    let keyboardVisible: Bool
    @Binding var showingPreview: Bool
    let onClose: () -> Void
    let onSave: (String, String, CanvasCard?) -> Void

    @State private var title: String
    @State private var bodyText: String
    @State private var selection = NSRange(location: 0, length: 0)
    init(card: CanvasCard?, keyboardVisible: Bool, showingPreview: Binding<Bool>, onClose: @escaping () -> Void, onSave: @escaping (String, String, CanvasCard?) -> Void) {
        self.card = card
        self.keyboardVisible = keyboardVisible
        self._showingPreview = showingPreview
        self.onClose = onClose
        self.onSave = onSave
        _title = State(initialValue: card?.title ?? "")
        _bodyText = State(initialValue: card?.body ?? "")
    }

    var body: some View {
        GeometryReader { geometry in
        VStack(spacing: keyboardVisible ? 4 : 10) {
            HStack(spacing: 10) {
                Text(card == nil ? "新增卡片" : "编辑卡片").font(.headline)
                Spacer(minLength: 8)
                Button("保存", action: save)
                    .buttonStyle(.borderedProminent)
                    .disabled(title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || bodyText.count > 18_000)
                    .accessibilityIdentifier("markdown-card-save")
                Button(action: onClose) { Image(systemName: "xmark").foregroundStyle(.secondary) }
                    .accessibilityLabel("关闭")
            }
            TextField("卡片标题", text: $title)
                .font(.system(.title3, design: .rounded, weight: .semibold))
                .textFieldStyle(.plain)
                .padding(.vertical, 5)
                .accessibilityIdentifier("markdown-card-title")
            HStack(spacing: 10) {
                HStack(spacing: 2) {
                    modeButton("编辑", selected: !showingPreview) { setPreviewMode(false) }
                    modeButton("预览", selected: showingPreview) { setPreviewMode(true) }
                }
                .padding(3)
                .background(Color(uiColor: .tertiarySystemFill), in: Capsule())
                .frame(width: 150)
                Spacer(minLength: 4)
                if !showingPreview {
                    Text("\(bodyText.count) / 18,000")
                        .font(.caption2.monospacedDigit())
                        .foregroundStyle(bodyText.count > 17_500 ? Color.orange : Color.secondary)
                        .accessibilityIdentifier("markdown-character-count")
                }
            }
            if !showingPreview {
                HStack(spacing: 5) {
                    ForEach([MarkdownFormat.heading, .bold, .italic, .list]) { format in
                        Button { apply(format) } label: {
                            Image(systemName: format.symbol).font(.subheadline.weight(.medium)).frame(width: 44, height: 44)
                                .background(Color(uiColor: .tertiarySystemFill), in: RoundedRectangle(cornerRadius: 12))
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel(format.label)
                    }
                    Menu {
                        ForEach([MarkdownFormat.task, .quote, .link, .code]) { format in
                            Button { apply(format) } label: {
                                Label(format.label, systemImage: format.symbol)
                            }
                        }
                    } label: {
                        Image(systemName: "ellipsis").font(.subheadline.weight(.semibold)).frame(width: 44, height: 44)
                            .background(Color(uiColor: .tertiarySystemFill), in: RoundedRectangle(cornerRadius: 12))
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("更多格式")
                    .accessibilityIdentifier("markdown-more-tools")
                }
                .frame(height: 44)
                .help("选中文本后套用格式")
                VStack(spacing: 0) {
                    HStack {
                        Text("Markdown").font(.subheadline.weight(.semibold))
                        Spacer()
                    }
                    .padding(.horizontal, 14).padding(.vertical, keyboardVisible ? 8 : 11)
                    Divider()
                    MarkdownTextEditor(text: $bodyText, selection: $selection)
                        .frame(height: keyboardVisible
                            ? min(190, max(80, geometry.size.height * 0.19))
                            : min(220, max(140, geometry.size.height * 0.42)))
                        .padding(.horizontal, 2)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                    .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 17))
                    .clipShape(RoundedRectangle(cornerRadius: 17))
                    .overlay(RoundedRectangle(cornerRadius: 17).stroke(Color.primary.opacity(0.06), lineWidth: 1))
            } else {
                VStack(spacing: 0) {
                    HStack {
                        Text("预览").font(.subheadline.weight(.semibold))
                        Spacer()
                        Text("渲染结果").font(.caption).foregroundStyle(.secondary)
                    }
                    .padding(.horizontal, 14).padding(.vertical, 11)
                    Divider()
                    ScrollView {
                        MarkdownPreview(text: bodyText).frame(maxWidth: .infinity, alignment: .leading).padding(16)
                    }
                }
                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 17))
                .clipShape(RoundedRectangle(cornerRadius: 17))
                .accessibilityIdentifier("ios-markdown-preview")
            }
        }
        .padding(keyboardVisible ? 10 : 16)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .accessibilityIdentifier("markdown-card-editor-panel")
        }
    }

    private func apply(_ format: MarkdownFormat) {
        let formatted = MarkdownFormatter.apply(format, to: bodyText, selection: selection)
        bodyText = formatted.text
        selection = formatted.selection
    }

    private func save() {
        let clean = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !clean.isEmpty, bodyText.count <= 18_000 else { return }
        onSave(clean, bodyText, card)
    }

    private func setPreviewMode(_ isPreview: Bool) {
        if isPreview {
            UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
        }
        showingPreview = isPreview
    }

    private func modeButton(_ title: String, selected: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(title)
                .font(.caption.weight(selected ? .semibold : .medium))
                .foregroundStyle(selected ? Color.primary : Color.secondary)
                .frame(maxWidth: .infinity)
                .frame(height: 44)
                .background(selected ? Color(uiColor: .systemBackground) : .clear, in: Capsule())
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(title)
        .accessibilityIdentifier(title == "预览" ? "markdown-preview-toggle" : "markdown-edit-toggle")
        .accessibilityValue(selected ? "已选择" : "未选择")
    }
}

