import SwiftUI

struct AgentPanel: View {
    @EnvironmentObject private var store: LibraryStore
    let boardID: String
    let selectedIDs: Set<String>
    let cards: [CanvasCard]
    let close: () -> Void
    let applied: () -> Void

    @AppStorage("agent.endpoint") private var endpoint = "https://api.openai.com/v1"
    @AppStorage("agent.model") private var model = ""
    @State private var apiKey = ""
    @State private var instruction = "梳理这些卡片，保留原有意思，让结论和依据更清楚。"
    @State private var patch: AgentPatch?
    @State private var loading = false
    @State private var localError: String?

    private var targets: [CanvasCard] { cards.filter { selectedIDs.contains($0.id) } }
    private var selectedLinks: [[String: String]] {
        let allLinks = store.document.boards[boardID]?["flow"]?["links"]?.array ?? []
        return allLinks.compactMap { edge in
            guard let from = edge["from"]?.string, let to = edge["to"]?.string,
                  selectedIDs.contains(from), selectedIDs.contains(to) else { return nil }
            return ["from": from, "to": to]
        }
    }

    var body: some View {
        VStack(spacing: 0) {
            HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading, spacing: 4) {
                    Label("发给 AI", systemImage: "sparkles")
                        .font(.title3.weight(.semibold))
                        Text("AI 只会读取并建议修改已选卡片。")
                        .font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Button(action: close) { Image(systemName: "xmark").foregroundStyle(.secondary) }
                    .accessibilityLabel("关闭")
            }
            .padding(.bottom, 15)

            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    HStack(spacing: 7) {
                        Image(systemName: "checkmark.circle.fill").foregroundStyle(.indigo)
                        Text("\(targets.count) 张已选卡片")
                            .font(.subheadline.weight(.medium))
                        Spacer()
                        Text("仅发送卡片文字与必要关联")
                            .font(.caption2).foregroundStyle(.secondary)
                    }
                    .padding(12)
                    .background(Color.indigo.opacity(0.07), in: RoundedRectangle(cornerRadius: 13))

                    Group {
                        Text("API 地址").font(.caption.weight(.medium)).foregroundStyle(.secondary)
                        TextField("https://api.openai.com/v1", text: $endpoint)
                            .textInputAutocapitalization(.never).keyboardType(.URL).autocorrectionDisabled()
                        Text("模型").font(.caption.weight(.medium)).foregroundStyle(.secondary)
                        TextField("模型名称", text: $model)
                            .textInputAutocapitalization(.never).autocorrectionDisabled()
                        Text("API Key（只存在系统钥匙串）").font(.caption.weight(.medium)).foregroundStyle(.secondary)
                        SecureField(apiKey.isEmpty ? "输入 API Key" : "已保存；输入新值可替換", text: $apiKey)
                            .textInputAutocapitalization(.never).autocorrectionDisabled()
                    }
                    .textFieldStyle(.plain)
                    .padding(13)
                    .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 15))

                    VStack(alignment: .leading, spacing: 8) {
                        Text("你想让 AI 做什么？").font(.caption.weight(.medium)).foregroundStyle(.secondary)
                        TextEditor(text: $instruction)
                            .font(.body).scrollContentBackground(.hidden).frame(minHeight: 80, maxHeight: 125)
                            .accessibilityLabel("AI 修改要求")
                    }
                    .padding(13)
                    .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 15))

                    if let patch {
                        VStack(alignment: .leading, spacing: 11) {
                            Label("修改预览", systemImage: "doc.text.magnifyingglass").font(.subheadline.weight(.semibold))
                            ForEach(Array(patch.changes.enumerated()), id: \.offset) { _, change in
                                VStack(alignment: .leading, spacing: 5) {
                                    Text(targets.first(where: { $0.id == change.id })?.title ?? "卡片")
                                        .font(.caption.weight(.medium)).foregroundStyle(.secondary)
                                    if let title = change.title { Text(title).font(.body.weight(.semibold)) }
                                    if let body = change.body { Text(body).font(.subheadline).lineLimit(7).foregroundStyle(.secondary) }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(12)
                                .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 13))
                            }
                        }
                    }
                    if let localError { Text(localError).font(.footnote).foregroundStyle(.red) }
                }
                .padding(.bottom, 12)
            }
            .scrollIndicators(.hidden)

            HStack(spacing: 10) {
                if patch != nil {
                    Button("重来", action: { patch = nil; localError = nil }).buttonStyle(.bordered)
                    Button("套用修改", action: apply).buttonStyle(.borderedProminent)
                } else {
                    Button(action: saveSettings) {
                        Label("保存设置", systemImage: "key.horizontal")
                    }.buttonStyle(.bordered)
                    Spacer(minLength: 0)
                    Button(action: generate) {
                        if loading { ProgressView().tint(.white) }
                        else { Label("生成修改", systemImage: "sparkles") }
                    }
                    .buttonStyle(.borderedProminent)
                    .disabled(loading || targets.isEmpty || model.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }
            .padding(.top, 12)
        }
        .padding(20)
        .onAppear {
            do {
                if let saved = try SecureVault.data(account: "model-api-key"), let value = String(data: saved, encoding: .utf8) {
                    apiKey = value
                }
            } catch { localError = error.localizedDescription }
        }
    }

    private func saveSettings() {
        do {
            UserDefaults.standard.set(endpoint, forKey: "agent.endpoint")
            UserDefaults.standard.set(model, forKey: "agent.model")
            let clean = apiKey.trimmingCharacters(in: .whitespacesAndNewlines)
            if !clean.isEmpty { try SecureVault.set(Data(clean.utf8), account: "model-api-key"); apiKey = clean }
            localError = nil
        } catch { localError = error.localizedDescription }
    }

    private func generate() {
        localError = nil
        patch = nil
        loading = true
        saveSettings()
        guard localError == nil else { loading = false; return }
        let endpoint = self.endpoint
        let model = self.model
        let key = apiKey
        let targets = self.targets
        let instruction = self.instruction
        Task {
            do {
                let response = try await AgentClient.propose(endpoint: endpoint, model: model, apiKey: key,
                                                             boardID: boardID, cards: targets, links: selectedLinks, instruction: instruction)
                patch = response
            } catch { localError = error.localizedDescription }
            loading = false
        }
    }

    private func apply() {
        guard let patch else { return }
        store.update { try $0.apply(patch, selectedIDs: selectedIDs) }
        if store.error == nil { applied() }
        else { localError = store.error }
    }
}
