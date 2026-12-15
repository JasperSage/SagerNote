import SwiftUI
import UIKit

struct CanvasScreen: View {
    @EnvironmentObject private var store: LibraryStore
    let boardID: String
    @Environment(\.dismiss) private var dismiss

    @State private var query = ""
    @State private var selectedIDs: Set<String> = []
    @State private var longPressHandledID: String?
    @State private var cardBounds: [String: CGRect] = [:]
    @State private var lassoPoints: [CGPoint] = []
    @State private var lassoGestureDecision: CanvasLassoGestureDecision = .idle
    @State private var linkSourceID: String?
    @State private var modal: CanvasModal?
    @State private var keyboardFrameInScreen: CGRect?
    @State private var editorKeyboardActive = false
    @State private var markdownPreviewMode = false

    private var board: JSONValue { store.document.boards[boardID] ?? .object([:]) }
    private var title: String { board["title"]?.string ?? "画板" }
    private var cards: [CanvasCard] {
        let values = store.document.cards(on: boardID)
        guard !query.isEmpty else { return values }
        return values.filter { $0.title.localizedCaseInsensitiveContains(query) || $0.body.localizedCaseInsensitiveContains(query) }
    }

    @ViewBuilder
    private var modalOverlay: some View {
        if let modal {
            GeometryReader { proxy in
                let keyboardVisible = modal.isEditor && editorKeyboardActive
                let overlap = keyboardVisible
                    ? modalKeyboardOverlap(viewportHeight: proxy.size.height, safeAreaBottom: proxy.safeAreaInsets.bottom)
                    : 0
                let modalHeight = keyboardVisible ? max(240, proxy.size.height - overlap - 12) : proxy.size.height * 0.86
                ZStack {
                    Color.black.opacity(0.3).ignoresSafeArea()
                        .onTapGesture {
                            guard !modal.isEditor else { return }
                            withAnimation(.easeOut(duration: 0.18)) { self.modal = nil }
                        }
                    modalContent(modal, keyboardVisible: keyboardVisible)
                        .frame(maxWidth: 620)
                        .frame(height: modalHeight, alignment: modal.contentAlignment)
                        .padding(.horizontal, 22)
                        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 26, style: .continuous))
                        .overlay(RoundedRectangle(cornerRadius: 26).stroke(.white.opacity(0.4), lineWidth: 1))
                        .clipShape(RoundedRectangle(cornerRadius: 26, style: .continuous))
                        .shadow(color: .black.opacity(0.2), radius: 32, y: 16)
                        .offset(y: keyboardVisible ? -(overlap + 12) / 2 : 0)
                        .transition(.scale(scale: 0.97).combined(with: .opacity))
                        .overlay {
                            if modal.isEditor {
                                AccessibilityPanelFrame(
                                    identifier: "markdown-card-editor-panel",
                                    label: "卡片编辑窗口"
                                )
                                .frame(maxWidth: .infinity, maxHeight: .infinity)
                                .allowsHitTesting(false)
                            }
                        }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .accessibilityElement(children: .contain)
                .accessibilityIdentifier("canvas-modal-viewport")
            }
            .ignoresSafeArea(.keyboard, edges: .bottom)
            .zIndex(10)
        }
    }

    private func modalKeyboardOverlap(viewportHeight: CGFloat, safeAreaBottom: CGFloat) -> CGFloat {
        let reportedHeight = max(0, keyboardFrameInScreen?.height ?? 0)
        let fallbackHeight = max(safeAreaBottom, 260)
        return min(max(reportedHeight, fallbackHeight), viewportHeight * 0.55)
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
                    if query.isEmpty { Button("新增卡片") { openNewEditor() }.buttonStyle(.borderedProminent).accessibilityIdentifier("empty-state-add-card") }
                }
            } else {
                GeometryReader { viewport in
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
                                                moveDown: { move(card, by: 1) },
                                                canMoveUp: store.document.canMoveCard(card.id, delta: -1),
                                                canMoveDown: store.document.canMoveCard(card.id, delta: 1))
                                    }
                                    .padding(.leading, 16).padding(.trailing, 14)
                                    .padding(.top, 11)
                                    .padding(.bottom, 7)
                                    .background {
                                        GeometryReader { geometry in
                                            Color.clear.preference(
                                                key: CanvasCardBoundsPreferenceKey.self,
                                                value: [card.id: geometry.frame(in: .named("canvas-lasso-viewport"))]
                                            )
                                        }
                                    }
                                }
                            }
                        }
                        .padding(.top, 7)
                        .padding(.bottom, 24)
                    }
                    .scrollIndicators(.hidden)
                    .scrollDisabled(lassoGestureDecision == .lasso)
                    .accessibilityIdentifier("canvas-card-list")
                    .coordinateSpace(name: "canvas-lasso-viewport")
                    .overlay(alignment: .topLeading) {
                        CanvasLassoStroke(points: lassoPoints)
                            .allowsHitTesting(false)
                    }
                    .simultaneousGesture(canvasLassoGesture(viewportSize: viewport.size))
                    .onPreferenceChange(CanvasCardBoundsPreferenceKey.self) { cardBounds = $0 }
                }
            }
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .navigationTitle(title)
        .navigationBarTitleDisplayMode(.inline)
        .searchable(text: $query, prompt: "搜索卡片")
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button { dismiss() } label: { Image(systemName: "books.vertical") }
                    .accessibilityLabel("返回资料库")
                    .accessibilityIdentifier("canvas-back-to-library")
            }
            ToolbarItem(placement: .topBarTrailing) {
                Button { openNewEditor() } label: {
                    Image(systemName: "plus").font(.body.weight(.semibold)).frame(width: 34, height: 34)
                }
                .accessibilityLabel("新增卡片")
                .accessibilityIdentifier("toolbar-add-card")
            }
        }
        .safeAreaInset(edge: .bottom, spacing: 0) { selectionBar }
        .overlay { modalOverlay }
        .animation(.spring(response: 0.32, dampingFraction: 0.88), value: modal?.id)
        .onChange(of: modal?.id) { _, _ in
            markdownPreviewMode = false
            editorKeyboardActive = false
        }
        .onDisappear {
            lassoGestureDecision = .idle
            lassoPoints = []
        }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillChangeFrameNotification)) { notification in
            let frame = (notification.userInfo?[UIResponder.keyboardFrameEndUserInfoKey] as? NSValue)?.cgRectValue
            keyboardFrameInScreen = frame
        }
        .onReceive(NotificationCenter.default.publisher(for: UIResponder.keyboardWillHideNotification)) { _ in
            keyboardFrameInScreen = nil
        }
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
            let currentCard = card.flatMap { stored in store.document.cards(on: boardID).first(where: { $0.id == stored.id }) } ?? card
            let customPresentation = currentCard.flatMap { CustomCardPresentation.describe(board: board, card: $0) }
                .flatMap { $0.typeAvailable ? $0 : nil }
            let mediaCards = store.document.cards(on: boardID).filter { ["image", "audio", "video", "file"].contains($0.kind) }
            MarkdownCardEditor(card: currentCard, libraryID: store.document.libraryID, boardID: boardID,
                               draftStore: EncryptedEditorDraftStore.shared,
                               customPresentation: customPresentation, mediaCards: mediaCards,
                               keyboardVisible: keyboardVisible, showingPreview: $markdownPreviewMode,
                               onKeyboardStateChange: { self.editorKeyboardActive = $0 },
                            onClose: { self.editorKeyboardActive = false; self.modal = nil }, onSave: { title, body, source, customValues, copyKind, copyType, copyRefs in
                store.update { document in
                    if let copyKind {
                        if copyKind == "custom" {
                            guard let copyType else { throw DocumentError.invalid("自定义卡片类型已不可用。") }
                            _ = try document.addCustomCard(title: title, body: body, type: copyType, values: customValues ?? [:], refs: copyRefs ?? [])
                        } else {
                            _ = try document.addCard(title: title, body: body, refs: copyRefs ?? [])
                        }
                    } else if let source, let customValues {
                        try document.editCustomCard(source.id, expectedRev: source.rev, title: title, body: body, values: customValues)
                    } else if let source { try document.editCard(source.id, expectedRev: source.rev, title: title, body: body) }
                    else { _ = try document.addCard(title: title, body: body) }
                }
                return store.error == nil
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
                Label("点按查看 · 按住选中 · 横向或右边缘画圈多选 · 上下滑动浏览", systemImage: "hand.tap")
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

    private func canvasLassoGesture(viewportSize: CGSize) -> some Gesture {
        DragGesture(minimumDistance: 8, coordinateSpace: .named("canvas-lasso-viewport"))
            .onChanged { value in
                guard linkSourceID == nil else { return }
                if lassoGestureDecision == .idle {
                    guard CanvasLassoGeometry.shouldStartLasso(
                        start: value.startLocation,
                        current: value.location,
                        viewport: viewportSize,
                        touchSlop: 8,
                        rightEdgeWidth: 24
                    ) else {
                        let dx = abs(value.location.x - value.startLocation.x)
                        let dy = abs(value.location.y - value.startLocation.y)
                        if dx >= 8 || dy >= 8 { lassoGestureDecision = .scroll }
                        return
                    }
                    lassoGestureDecision = .lasso
                    lassoPoints = [value.startLocation]
                }
                guard lassoGestureDecision == .lasso else { return }
                if let last = lassoPoints.last, hypot(value.location.x - last.x, value.location.y - last.y) >= 2 {
                    lassoPoints.append(value.location)
                }
            }
            .onEnded { _ in
                defer {
                    lassoGestureDecision = .idle
                    lassoPoints = []
                }
                guard lassoGestureDecision == .lasso else { return }
                let enclosed = CanvasLassoGeometry.enclosedCardIDs(
                    points: lassoPoints,
                    cardBounds: cardBounds,
                    minimumArea: 900
                )
                let added = enclosed.subtracting(selectedIDs)
                guard !added.isEmpty else { return }
                withAnimation(.snappy(duration: 0.2)) { selectedIDs.formUnion(added) }
                UISelectionFeedbackGenerator().selectionChanged()
            }
    }

    private func markSelected(_ id: String) {
        longPressHandledID = id
        UISelectionFeedbackGenerator().selectionChanged()
        withAnimation(.snappy(duration: 0.2)) { toggleSelection(id) }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
            if longPressHandledID == id { longPressHandledID = nil }
        }
    }

    private func openNewEditor() {
        modal = .editor(nil)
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

private struct AccessibilityPanelFrame: UIViewRepresentable {
    let identifier: String
    let label: String

    func makeUIView(context: Context) -> UIView {
        let view = UIView()
        view.backgroundColor = .clear
        view.isAccessibilityElement = true
        view.accessibilityIdentifier = identifier
        view.accessibilityLabel = label
        view.accessibilityTraits = .staticText
        return view
    }

    func updateUIView(_ view: UIView, context: Context) {
        view.accessibilityIdentifier = identifier
        view.accessibilityLabel = label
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
    let canMoveUp: Bool
    let canMoveDown: Bool
    @State private var holdProgress = 0.0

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
                .overlay(alignment: .bottom) {
                    ProgressView(value: holdProgress)
                        .progressViewStyle(.linear)
                        .tint(.indigo)
                        .frame(height: 2)
                        .padding(.horizontal, 16)
                        .padding(.bottom, 7)
                        .opacity(holdProgress > 0 ? 1 : 0)
                        .allowsHitTesting(false)
                }
            .accessibilityElement(children: .combine)
            .accessibilityLabel("\(card.title), \(customPresentation?.typeLabel ?? kindName)")
            .buttonStyle(.plain)
            .accessibilityIdentifier("canvas-card-\(card.id)")
            .accessibilityHint("点按查看；按住直到进度条填满，可选择给 AI 使用；也可横向画圈多选")
            .accessibilityValue(selected ? "已选中，作为 Agent 上下文" : "未选中")
            .accessibilityAction(named: Text(selected ? "取消选择" : "选择给 AI 使用")) { select() }
            .onLongPressGesture(minimumDuration: 0.38, maximumDistance: 12, pressing: { pressing in
                if pressing {
                    holdProgress = 0
                    withAnimation(.linear(duration: 0.38)) { holdProgress = 1 }
                } else {
                    holdProgress = 0
                }
            }, perform: select)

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
                    Button(action: moveUp) { Label("上移", systemImage: "arrow.up") }.disabled(!canMoveUp)
                    Button(action: moveDown) { Label("下移", systemImage: "arrow.down") }.disabled(!canMoveDown)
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

private enum CanvasLassoGestureDecision: Equatable {
    case idle
    case scroll
    case lasso
}

private struct CanvasCardBoundsPreferenceKey: PreferenceKey {
    static var defaultValue: [String: CGRect] = [:]

    static func reduce(value: inout [String: CGRect], nextValue: () -> [String: CGRect]) {
        value.merge(nextValue(), uniquingKeysWith: { _, new in new })
    }
}

private struct CanvasLassoStroke: View {
    let points: [CGPoint]

    var body: some View {
        Canvas { context, _ in
            guard points.count > 1 else { return }
            var path = Path()
            path.move(to: points[0])
            for point in points.dropFirst() { path.addLine(to: point) }
            context.stroke(path, with: .color(.indigo.opacity(0.92)), style: StrokeStyle(lineWidth: 3, lineCap: .round, lineJoin: .round))
            let start = CGRect(x: points[0].x - 4, y: points[0].y - 4, width: 8, height: 8)
            context.fill(Path(ellipseIn: start), with: .color(.indigo))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .accessibilityHidden(true)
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
                } else if customPresentation?.typeAvailable == true {
                    Button(action: edit) { Label("编辑卡片", systemImage: "pencil") }.buttonStyle(.borderedProminent)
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

private struct CustomCardEditorFields: View {
    let presentation: CustomCardPresentation
    let mediaCards: [CanvasCard]
    @Binding var values: [String: JSONValue]

    var body: some View {
        VStack(alignment: .leading, spacing: 7) {
            HStack {
                Text(presentation.typeLabel).font(.caption.weight(.semibold))
                Spacer()
                Text("卡片字段").font(.caption2).foregroundStyle(.secondary)
            }
            ScrollView {
                VStack(alignment: .leading, spacing: 8) {
                    ForEach(presentation.fields) { field in
                        fieldEditor(field)
                        if field.id != presentation.fields.last?.id { Divider() }
                    }
                }
                .padding(.trailing, 2)
            }
            .scrollIndicators(.hidden)
        }
        .padding(11)
        .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 15, style: .continuous))
        .accessibilityIdentifier("custom-card-editor-fields")
    }

    @ViewBuilder
    private func fieldEditor(_ field: CustomCardFieldPresentation) -> some View {
        switch field.type {
        case "flag":
            Toggle(field.label, isOn: flagBinding(field))
                .accessibilityIdentifier("custom-field-\(field.key)")
        case "choice":
            Picker(field.label, selection: stringBinding(field)) {
                Text("未填写").tag("")
                ForEach(field.options, id: \.self) { option in Text(option).tag(option) }
            }
            .pickerStyle(.menu)
            .accessibilityIdentifier("custom-field-\(field.key)")
        case "list":
            VStack(alignment: .leading, spacing: 4) {
                Text(field.label).font(.caption).foregroundStyle(.secondary)
                TextEditor(text: listBinding(field))
                    .frame(minHeight: 54, maxHeight: 76)
                    .scrollContentBackground(.hidden)
                    .padding(5)
                    .background(Color(uiColor: .systemBackground), in: RoundedRectangle(cornerRadius: 10))
                    .accessibilityIdentifier("custom-field-\(field.key)")
                Text("每行一项，最多 12 项，每项 160 字").font(.caption2).foregroundStyle(.secondary)
            }
        case "media":
            Picker(field.label, selection: mediaBinding(field)) {
                Text("未填写").tag("")
                ForEach(mediaCards) { media in Text(media.title).tag(media.id) }
            }
            .pickerStyle(.menu)
            .accessibilityIdentifier("custom-field-\(field.key)")
        case "text", "number", "url":
            TextField(field.label, text: stringBinding(field))
                .textFieldStyle(.roundedBorder)
                .keyboardType(field.type == "number" ? .decimalPad : .default)
                .accessibilityIdentifier("custom-field-\(field.key)")
        default:
            VStack(alignment: .leading, spacing: 3) {
                Text(field.label).font(.caption).foregroundStyle(.secondary)
                Text(field.value).font(.subheadline).textSelection(.enabled)
                Text("此字段由其他版本添加，保存时会原样保留。").font(.caption2).foregroundStyle(.secondary)
            }
            .accessibilityIdentifier("custom-field-\(field.key)")
        }
    }

    private func stringBinding(_ field: CustomCardFieldPresentation) -> Binding<String> {
        Binding(
            get: {
                switch values[field.key] {
                case .string(let value): value
                case .integer(let value): String(value)
                case .number(let value): String(value)
                default: ""
                }
            },
            set: { input in
                if input.isEmpty { values[field.key] = .null }
                else if field.type == "number", let number = Double(input) { values[field.key] = .number(number) }
                else { values[field.key] = .string(input) }
            }
        )
    }

    private func flagBinding(_ field: CustomCardFieldPresentation) -> Binding<Bool> {
        Binding(
            get: { values[field.key]?.bool ?? false },
            set: { values[field.key] = .bool($0) }
        )
    }

    private func listBinding(_ field: CustomCardFieldPresentation) -> Binding<String> {
        Binding(
            get: { values[field.key]?.array?.compactMap(\.string).joined(separator: "\n") ?? "" },
            set: { input in
                let items = input.components(separatedBy: .newlines).filter { !$0.trimmingCharacters(in: .whitespaces).isEmpty }
                values[field.key] = items.isEmpty ? .null : .array(items.map(JSONValue.string))
            }
        )
    }

    private func mediaBinding(_ field: CustomCardFieldPresentation) -> Binding<String> {
        Binding(
            get: { values[field.key]?.object?["id"]?.string ?? "" },
            set: { selectedID in
                guard let selected = mediaCards.first(where: { $0.id == selectedID }) else {
                    values[field.key] = .null
                    return
                }
                values[field.key] = .object(["id": .string(selected.id), "rev": .integer(selected.rev)])
            }
        )
    }
}

private struct MarkdownCardEditor: View {
    let card: CanvasCard?
    let libraryID: String
    let boardID: String
    let draftStore: EncryptedEditorDraftStore
    let customPresentation: CustomCardPresentation?
    let mediaCards: [CanvasCard]
    let keyboardVisible: Bool
    @Binding var showingPreview: Bool
    let onKeyboardStateChange: (Bool) -> Void
    let onClose: () -> Void
    let onSave: (String, String, CanvasCard?, [String: JSONValue]?, String?, String?, [JSONValue]?) -> Bool

    @Environment(\.scenePhase) private var scenePhase

    @State private var title: String
    @State private var bodyText: String
    @State private var customValues: [String: JSONValue]
    @State private var draftReady = false
    @State private var draftTouched = false
    @State private var draftMessage = ""
    @State private var lastPersistedDraftID: String?
    @State private var lastPersistedDraftContent: EditorDraftContent?
    @State private var staleDraft: EditorDraft?
    @State private var restoredSourceDraft: EditorDraft?
    @State private var copyKind: String?
    @State private var copyType: String?
    @State private var draftWriteTask: Task<Void, Never>?
    @State private var bodyFocusRestoreWorkItem: DispatchWorkItem?
    @State private var selection = NSRange(location: 0, length: 0)
    @State private var textViewHandle = MarkdownTextViewHandle()
    @FocusState private var titleFocused: Bool
    @State private var bodyFocused = false
    private let baseCardID: String?
    private let baseRevision: Int64

    init(card: CanvasCard?, libraryID: String, boardID: String, draftStore: EncryptedEditorDraftStore,
         customPresentation: CustomCardPresentation?, mediaCards: [CanvasCard], keyboardVisible: Bool,
         showingPreview: Binding<Bool>, onKeyboardStateChange: @escaping (Bool) -> Void,
         onClose: @escaping () -> Void,
         onSave: @escaping (String, String, CanvasCard?, [String: JSONValue]?, String?, String?, [JSONValue]?) -> Bool) {
        self.card = card
        self.libraryID = libraryID
        self.boardID = boardID
        self.draftStore = draftStore
        self.customPresentation = customPresentation
        self.mediaCards = mediaCards
        self.keyboardVisible = keyboardVisible
        self._showingPreview = showingPreview
        self.onKeyboardStateChange = onKeyboardStateChange
        self.onClose = onClose
        self.onSave = onSave
        self.baseCardID = card?.id
        self.baseRevision = card?.rev ?? 0
        _title = State(initialValue: card?.title ?? "")
        _bodyText = State(initialValue: card?.body ?? "")
        _customValues = State(initialValue: card?.raw["values"]?.object ?? [:])
    }

    private var draftID: String {
        let type = copyType ?? card?.raw["type"]?.string ?? card?.kind ?? "note"
        return EncryptedEditorDraftStore.stableID(
            libraryID: libraryID, boardID: boardID, cardID: copyKind == nil ? baseCardID : nil, type: type
        )
    }

    private func makeDraft() -> EditorDraft {
        let kind = copyKind ?? card?.kind ?? "note"
        let type = copyType ?? card?.raw["type"]?.string
        return EditorDraft(
            libraryID: libraryID,
            boardID: boardID,
            cardID: copyKind == nil ? baseCardID : nil,
            draftID: draftID,
            baseRev: copyKind == nil ? baseRevision : 0,
            content: EditorDraftContent(
                kind: kind,
                type: type,
                title: title,
                body: bodyText,
                fields: kind == "custom" ? customValues : [:],
                refs: restoredSourceDraft?.content.refs ?? card?.raw["refs"]?.array ?? [],
                pending: []
            )
        )
    }

    private func loadDraft() {
        draftReady = false
        defer { draftReady = true }
        do {
            guard let draft = try draftStore.read(draftID: draftID) else { return }
            let expectedCardID = copyKind == nil ? baseCardID : nil
            let expectedRevision = copyKind == nil ? (card?.rev ?? 0) : 0
            if draft.cardID == expectedCardID && draft.baseRev == expectedRevision {
                guard !draftTouched else { return }
                title = draft.content.title
                bodyText = draft.content.body
                if draft.content.kind == "custom" { customValues = draft.content.fields }
                lastPersistedDraftID = draft.draftID
                lastPersistedDraftContent = draft.content
                draftTouched = false
                draftMessage = "已恢复未保存的草稿。"
            } else {
                staleDraft = draft
                draftMessage = "发现基于第 \(draft.baseRev) 版的草稿。"
            }
        } catch {
            draftMessage = "草稿暂时无法读取；原文件仍保留。"
        }
    }

    private func scheduleDraftSave() {
        guard draftReady else { return }
        let snapshot = makeDraft()
        if let saved = lastPersistedDraftContent,
           lastPersistedDraftID == snapshot.draftID,
           saved.kind == snapshot.content.kind,
           saved.type == snapshot.content.type,
           saved.title == snapshot.content.title,
           saved.body == snapshot.content.body,
           saved.fields == snapshot.content.fields {
            draftWriteTask?.cancel()
            draftTouched = false
            return
        }
        draftTouched = true
        draftWriteTask?.cancel()
        draftMessage = "草稿正在保存到本机。"
        draftWriteTask = Task { @MainActor in
            do {
                try await Task.sleep(nanoseconds: 250_000_000)
                guard !Task.isCancelled else { return }
                try draftStore.write(snapshot)
                lastPersistedDraftID = snapshot.draftID
                lastPersistedDraftContent = snapshot.content
                draftTouched = false
                draftMessage = "草稿已保存到本机。"
            } catch is CancellationError {
                return
            } catch {
                draftMessage = "草稿暂未安全保存。编辑器仍保持打开。"
            }
        }
    }

    @discardableResult
    private func persistDraftImmediately() -> Bool {
        guard draftReady else { return false }
        draftWriteTask?.cancel()
        guard draftTouched else { return true }
        do {
            let snapshot = makeDraft()
            try draftStore.write(snapshot)
            lastPersistedDraftID = snapshot.draftID
            lastPersistedDraftContent = snapshot.content
            draftTouched = false
            draftMessage = "草稿已保存到本机。"
            return true
        } catch {
            draftMessage = "草稿暂未安全保存，编辑器仍保持打开。"
            return false
        }
    }

    private func closeWithRecovery() {
        guard persistDraftImmediately() else { return }
        draftWriteTask?.cancel()
        dismissEditorKeyboard()
        onClose()
    }

    private func restoreStaleDraft(_ draft: EditorDraft) {
        draftReady = false
        defer { draftReady = true }
        title = draft.content.title
        bodyText = draft.content.body
        if draft.content.kind == "custom" { customValues = draft.content.fields }
        copyKind = draft.content.kind
        copyType = draft.content.type
        restoredSourceDraft = draft
        staleDraft = nil
        lastPersistedDraftID = nil
        lastPersistedDraftContent = nil
        draftTouched = true
        draftMessage = "旧版本草稿已恢复为新卡片草稿，请核对后保存。"
    }

    private func staleDraftBanner(for draft: EditorDraft) -> some View {
        let revision = String(draft.baseRev)
        let draftTitle = draft.content.title
        let bodyPreview = String(draft.content.body.prefix(100))
        return VStack(alignment: .leading, spacing: 7) {
            Text("发现基于第 \(revision) 版保存的草稿。恢复后会另存为新卡片。")
                .font(.caption).foregroundStyle(.secondary)
            Text("\(draftTitle) · \(bodyPreview)")
                .font(.caption2).lineLimit(2).foregroundStyle(.secondary)
            Button("用旧草稿新建卡片") { restoreStaleDraft(draft) }
                .buttonStyle(.bordered)
                .accessibilityIdentifier("restore-stale-editor-draft")
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(12)
        .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 14))
    }

    private var moreFormatsButton: some View {
        Menu {
            ForEach([MarkdownFormat.task, .quote, .link, .code]) { format in
                Button(format.label) { apply(format) }
                    .accessibilityIdentifier("markdown-format-\(format.rawValue)")
            }
        } label: {
            Image(systemName: "ellipsis").font(.subheadline.weight(.semibold))
                .frame(width: 45, height: 45)
                .background(Color(uiColor: .tertiarySystemFill), in: RoundedRectangle(cornerRadius: 12))
                .contentShape(RoundedRectangle(cornerRadius: 12))
        }
        .buttonStyle(.plain)
        .accessibilityLabel("更多格式")
        .accessibilityIdentifier("markdown-more-tools")
    }

    var body: some View {
        GeometryReader { geometry in
        VStack(spacing: keyboardVisible ? 2 : 10) {
            HStack(spacing: 10) {
                Text(card == nil ? "新增卡片" : "编辑卡片").font(.headline)
                Spacer(minLength: 8)
                Button("保存", action: save)
                    .buttonStyle(.borderedProminent)
                    .controlSize(keyboardVisible ? .small : .regular)
                    .disabled(title.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || bodyText.count > 18_000 || !customValuesValid)
                    .accessibilityIdentifier("markdown-card-save")
                Button(action: closeWithRecovery) { Image(systemName: "xmark").foregroundStyle(.secondary).frame(width: 32, height: 32) }
                    .accessibilityLabel("关闭")
            }
            if let staleDraft, copyKind == nil {
                staleDraftBanner(for: staleDraft)
            }
            if !draftMessage.isEmpty {
                Text(draftMessage).font(.caption).foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .accessibilityIdentifier("editor-draft-status")
            }
            TextField("卡片标题", text: $title)
                .font(.system(keyboardVisible ? .body : .title3, design: .rounded, weight: .semibold))
                .textFieldStyle(.plain)
                .padding(.vertical, keyboardVisible ? 0 : 5)
                .accessibilityIdentifier("markdown-card-title")
                .focused($titleFocused)
                .onChange(of: titleFocused) { _, _ in
                    onKeyboardStateChange(titleFocused || bodyFocused)
                }
            if !keyboardVisible, !showingPreview, let customPresentation {
                CustomCardEditorFields(presentation: customPresentation, mediaCards: mediaCards, values: $customValues)
                    .frame(maxHeight: min(150, max(100, geometry.size.height * 0.22)))
            }
            if keyboardVisible && !showingPreview {
                HStack(spacing: 5) {
                    HStack(spacing: 2) {
                        modeButton("编辑", selected: true) { setPreviewMode(false) }
                        modeButton("预览", selected: false) { setPreviewMode(true) }
                    }
                    .padding(2)
                    .background(Color(uiColor: .tertiarySystemFill), in: Capsule())
                    .frame(width: 132)
                    moreFormatsButton
                    ScrollView(.horizontal) {
                        HStack(spacing: 5) {
                            ForEach([MarkdownFormat.heading, .bold, .italic, .list]) { format in
                                Button { apply(format) } label: {
                                    Image(systemName: format.symbol).font(.subheadline.weight(.medium))
                                        .frame(width: 45, height: 45)
                                        .background(Color(uiColor: .tertiarySystemFill), in: RoundedRectangle(cornerRadius: 12))
                                }
                                .buttonStyle(.plain)
                                .accessibilityLabel(format.label)
                            }
                        }
                    }
                    .scrollIndicators(.hidden)
                    .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(.horizontal, 1)
                .frame(minHeight: 45)
            } else {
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
            }
            if !showingPreview {
                if !keyboardVisible {
                    HStack(spacing: 5) {
                    ForEach([MarkdownFormat.heading, .bold, .italic, .list]) { format in
                        Button { apply(format) } label: {
                            Image(systemName: format.symbol).font(.subheadline.weight(.medium))
                            .frame(width: 45, height: 45)
                                .background(Color(uiColor: .tertiarySystemFill), in: RoundedRectangle(cornerRadius: 12))
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel(format.label)
                    }
                    moreFormatsButton
                }
                    .frame(minHeight: 45)
                    .help("选中文本后套用格式")
                }
                VStack(spacing: 0) {
                    if !keyboardVisible {
                        HStack {
                            Text("Markdown").font(.subheadline.weight(.semibold))
                            Spacer()
                        }
                        .padding(.horizontal, 14).padding(.vertical, 11)
                    }
                    Divider()
                    MarkdownTextEditor(text: $bodyText, selection: $selection, isFocused: $bodyFocused, handle: textViewHandle)
                        .onChange(of: bodyFocused) { _, _ in
                            onKeyboardStateChange(titleFocused || bodyFocused)
                        }
                        .frame(height: keyboardVisible
                            ? min(76, max(64, geometry.size.height * 0.13))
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
        .padding(keyboardVisible ? 8 : 16)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .task(id: "\(draftID):\(card?.rev ?? 0)") { loadDraft() }
        .onChange(of: title) { _, _ in scheduleDraftSave() }
        .onChange(of: bodyText) { _, _ in scheduleDraftSave() }
        .onChange(of: customValues) { _, _ in scheduleDraftSave() }
        .onChange(of: scenePhase) { _, phase in
            if phase != .active { _ = persistDraftImmediately() }
        }
        }
    }

    private func apply(_ format: MarkdownFormat) {
        let activeSelection = textViewHandle.textView?.selectedRange ?? selection
        let formatted = MarkdownFormatter.apply(format, to: bodyText, selection: activeSelection)
        bodyText = formatted.text
        selection = formatted.selection
        bodyFocused = true
        onKeyboardStateChange(true)
        if let textView = textViewHandle.textView {
            if textView.text != formatted.text { textView.text = formatted.text }
            textView.selectedRange = formatted.selection
        }
        // SwiftUI's Menu temporarily takes focus while it dismisses. Restore the
        // Markdown responder after that transition so formatting stays in flow,
        // unless the user has switched to preview or closed the editor meanwhile.
        bodyFocusRestoreWorkItem?.cancel()
        let restoreFocus = DispatchWorkItem {
            guard !showingPreview, let textView = textViewHandle.textView else { return }
            bodyFocused = true
            textView.selectedRange = formatted.selection
            if !textView.isFirstResponder { textView.becomeFirstResponder() }
            onKeyboardStateChange(true)
        }
        bodyFocusRestoreWorkItem = restoreFocus
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.25, execute: restoreFocus)
    }

    private func dismissEditorKeyboard() {
        bodyFocusRestoreWorkItem?.cancel()
        bodyFocusRestoreWorkItem = nil
        titleFocused = false
        bodyFocused = false
        textViewHandle.textView?.resignFirstResponder()
        UIApplication.shared.sendAction(#selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
        onKeyboardStateChange(false)
    }

    private func save() {
        let clean = title.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !clean.isEmpty, bodyText.count <= 18_000, customValuesValid else { return }
        guard copyKind != nil || card == nil || card?.rev == baseRevision else {
            draftMessage = "卡片已在其他位置更新。旧草稿已保留，请恢复为新卡片后保存。"
            return
        }
        guard persistDraftImmediately() else { return }
        let fields = copyKind == "custom" || (copyKind == nil && customPresentation?.typeAvailable == true) ? customValues : nil
        let source = copyKind == nil ? card : nil
        let refs = copyKind != nil ? (restoredSourceDraft?.content.refs ?? []) : nil
        if onSave(clean, bodyText, source, fields, copyKind, copyType, refs) {
            draftWriteTask?.cancel()
            draftStore.remove(draftID: draftID)
            if let restoredSourceDraft, restoredSourceDraft.draftID != draftID {
                draftStore.remove(draftID: restoredSourceDraft.draftID)
            }
            dismissEditorKeyboard()
            onClose()
        } else {
            draftMessage = "保存失败，草稿仍保留在本机。请检查存储后重试。"
        }
    }

    private var customValuesValid: Bool {
        guard let customPresentation else { return true }
        return customPresentation.fields.allSatisfy { field in
            guard field.type != "unknown" else { return true }
            guard let value = customValues[field.key] else { return true }
            switch (field.type, value) {
            case ("text", .string(let text)), ("url", .string(let text)):
                return text.count <= 1_200
            case ("number", .integer(_)), ("number", .number(_)), ("flag", .bool(_)):
                return true
            case ("choice", .string(let choice)):
                return field.options.contains(choice)
            case ("list", .array(let items)):
                let strings = items.compactMap(\.string)
                return items.count == strings.count && !strings.isEmpty && strings.count <= 12 &&
                    strings.allSatisfy { !$0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && $0.count <= 160 } &&
                    Set(strings).count == strings.count
            case ("media", .object(let reference)):
                return reference["id"]?.string != nil && (reference["rev"]?.int ?? 0) > 0
            case (_, .null):
                return true
            default:
                return false
            }
        }
    }

    private func setPreviewMode(_ isPreview: Bool) {
        if isPreview {
            // A delayed keyboard restoration from the Markdown format menu must not
            // steal focus back after the user explicitly switches to preview.
            dismissEditorKeyboard()
            UIApplication.shared.connectedScenes
                .compactMap { $0 as? UIWindowScene }
                .flatMap { $0.windows }
                .first(where: \.isKeyWindow)?
                .endEditing(true)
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

