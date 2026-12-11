import SwiftUI
import UIKit
import UniformTypeIdentifiers

enum MarkdownFormat: String, CaseIterable, Identifiable {
    case heading, bold, italic, list, task, quote, code, link
    var id: String { rawValue }
    var label: String {
        switch self {
        case .heading: "H2"
        case .bold: "粗体"
        case .italic: "斜体"
        case .list: "列表"
        case .task: "待办"
        case .quote: "引用"
        case .code: "代码"
        case .link: "链接"
        }
    }
    var symbol: String {
        switch self {
        case .heading: "textformat.size.larger"
        case .bold: "bold"
        case .italic: "italic"
        case .list: "list.bullet"
        case .task: "checklist"
        case .quote: "text.quote"
        case .code: "chevron.left.forwardslash.chevron.right"
        case .link: "link"
        }
    }
}

struct MarkdownEditResult: Equatable {
    let text: String
    let selection: NSRange
}

enum MarkdownFormatter {
    static func apply(_ format: MarkdownFormat, to text: String, selection: NSRange) -> MarkdownEditResult {
        let source = text as NSString
        let safeLocation = min(max(selection.location, 0), source.length)
        let safeLength = min(max(selection.length, 0), source.length - safeLocation)
        let range = NSRange(location: safeLocation, length: safeLength)
        let selected = source.substring(with: range)

        switch format {
        case .bold, .italic, .code, .link:
            let opening: String
            let closing: String
            switch format {
            case .bold: opening = "**"; closing = "**"
            case .italic: opening = "*"; closing = "*"
            case .code: opening = "`"; closing = "`"
            case .link: opening = "["; closing = "](https://)"
            default: opening = ""; closing = ""
            }
            if !selected.isEmpty, safeLocation >= opening.count,
               source.substring(with: NSRange(location: safeLocation - opening.count, length: opening.count)) == opening,
               source.length >= safeLocation + safeLength + closing.count,
               source.substring(with: NSRange(location: safeLocation + safeLength, length: closing.count)) == closing {
                let remove = NSRange(location: safeLocation - opening.count, length: opening.count + safeLength + closing.count)
                let result = source.replacingCharacters(in: remove, with: selected) as String
                return MarkdownEditResult(text: result, selection: NSRange(location: remove.location, length: selected.utf16.count))
            }
            if selected.isEmpty {
                let placeholder = format == .link ? "链接" : "文字"
                let suffix = format == .link ? "](https://)" : closing
                let insertion = opening + placeholder + suffix
                let result = source.replacingCharacters(in: range, with: insertion) as String
                return MarkdownEditResult(text: result, selection: NSRange(location: safeLocation + opening.utf16.count, length: placeholder.utf16.count))
            }
            let result = source.replacingCharacters(in: range, with: opening + selected + closing) as String
            return MarkdownEditResult(text: result, selection: NSRange(location: safeLocation + opening.utf16.count, length: selected.utf16.count))
        case .heading, .list, .task, .quote:
            let prefix: String
            switch format {
            case .heading: prefix = "## "
            case .list: prefix = "- "
            case .task: prefix = "- [ ] "
            case .quote: prefix = "> "
            default: prefix = ""
            }
            let previousBreak = source.range(of: "\n", options: .backwards, range: NSRange(location: 0, length: safeLocation))
            let start = previousBreak.location == NSNotFound ? 0 : NSMaxRange(previousBreak)
            let followingBreak = source.range(of: "\n", options: [], range: NSRange(location: safeLocation + safeLength, length: source.length - safeLocation - safeLength))
            let end = followingBreak.location == NSNotFound ? source.length : followingBreak.location
            let lineRange = NSRange(location: start, length: max(0, end - start))
            let block = source.substring(with: lineRange)
            let lines = block.components(separatedBy: "\n")
            let formatted = lines.map { line -> String in
                let isFormatted: Bool
                if format == .heading { isFormatted = line.hasPrefix(prefix) }
                else { isFormatted = line.hasPrefix(prefix) }
                return isFormatted ? String(line.dropFirst(prefix.count)) : prefix + line
            }.joined(separator: "\n")
            let result = source.replacingCharacters(in: lineRange, with: formatted) as String
            return MarkdownEditResult(text: result, selection: NSRange(location: start, length: formatted.utf16.count))
        }
    }
}

final class MarkdownTextViewHandle {
    weak var textView: UITextView?
}

struct MarkdownTextEditor: UIViewRepresentable {
    @Binding var text: String
    @Binding var selection: NSRange
    @Binding var isFocused: Bool
    let handle: MarkdownTextViewHandle

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> UITextView {
        let view = UITextView()
        view.delegate = context.coordinator
        handle.textView = view
        view.font = .preferredFont(forTextStyle: .body)
        view.adjustsFontForContentSizeCategory = true
        view.backgroundColor = .clear
        view.textContainerInset = UIEdgeInsets(top: 14, left: 12, bottom: 24, right: 12)
        view.textContainer.lineFragmentPadding = 0
        view.keyboardDismissMode = .interactive
        view.accessibilityLabel = "Markdown 正文"
        view.accessibilityIdentifier = "ios-markdown-editor"
        return view
    }

    func updateUIView(_ view: UITextView, context: Context) {
        context.coordinator.parent = self
        handle.textView = view
        if view.text != text { view.text = text }
        if view.selectedRange != selection, selection.location <= (text as NSString).length {
            view.selectedRange = NSRange(location: selection.location, length: min(selection.length, (text as NSString).length - selection.location))
        }
        if isFocused, !view.isFirstResponder {
            view.becomeFirstResponder()
        } else if !isFocused, view.isFirstResponder {
            view.resignFirstResponder()
        }
    }

    final class Coordinator: NSObject, UITextViewDelegate {
        var parent: MarkdownTextEditor
        init(_ parent: MarkdownTextEditor) { self.parent = parent }
        func textViewDidBeginEditing(_ textView: UITextView) { parent.isFocused = true }
        func textViewDidEndEditing(_ textView: UITextView) { parent.isFocused = false }
        func textViewDidChange(_ textView: UITextView) {
            parent.text = textView.text
            parent.selection = textView.selectedRange
        }
        func textViewDidChangeSelection(_ textView: UITextView) { parent.selection = textView.selectedRange }
    }
}

struct MarkdownPreview: View {
    let text: String

    var body: some View {
        Group {
            if text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                Text("还没有正文").foregroundStyle(.secondary)
                    .accessibilityIdentifier("markdown-preview-content")
            } else if let rendered = try? AttributedString(markdown: text, options: .init(interpretedSyntax: .full)) {
                Text(rendered)
                    .accessibilityLabel(String(rendered.characters))
                    .accessibilityIdentifier("markdown-preview-content")
                    .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                Text(text)
                    .accessibilityIdentifier("markdown-preview-content")
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
        .lineSpacing(5)
        .textSelection(.enabled)
    }
}

extension UTType {
    static let sagerBundle = UTType(exportedAs: "app.sagernote.bundle", conformingTo: .zip)
}

struct SagerBackupFile: FileDocument {
    static var readableContentTypes: [UTType] { [.json, .sagerBundle] }
    var data: Data
    init(data: Data) { self.data = data }
    init(configuration: ReadConfiguration) throws {
        guard let data = configuration.file.regularFileContents else { throw DocumentError.invalid("备份文件为空。") }
        self.data = data
    }
    func fileWrapper(configuration: WriteConfiguration) throws -> FileWrapper { FileWrapper(regularFileWithContents: data) }
}
