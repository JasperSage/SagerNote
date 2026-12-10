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
    @State private var apiKeyAccount: String?
    @State private var instruction = "梳理这些卡片，保留原有意思，让结论和依据更清楚。"
    @State private var targetIDs: Set<String>
    @State private var patch: AgentPatch?
    @State private var loading = false
    @State private var localError: String?

    init(boardID: String, selectedIDs: Set<String>, cards: [CanvasCard], close: @escaping () -> Void, applied: @escaping () -> Void) {
        self.boardID = boardID
        self.selectedIDs = selectedIDs
        self.cards = cards
        self.close = close
        self.applied = applied
        _targetIDs = State(initialValue: selectedIDs)
    }

    private var references: [CanvasCard] { cards.filter { selectedIDs.contains($0.id) } }
    private var targets: [CanvasCard] { cards.filter { targetIDs.contains($0.id) } }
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
                        Text("已选材料可供参考；只有允许修改的卡片会被写入。")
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
                        Text("\(references.count) 张参考 · \(targets.count) 张允许修改")
                            .font(.subheadline.weight(.medium))
                        Spacer()
                        Text("仅发送所选材料、相关字段和必要关联")
                            .font(.caption2).foregroundStyle(.secondary)
                    }
                    .padding(12)
                    .background(Color.indigo.opacity(0.07), in: RoundedRectangle(cornerRadius: 13))

                    Text("参考材料与修改范围").font(.subheadline.weight(.semibold))
                    ForEach(references) { card in
                        Toggle(isOn: Binding(
                            get: { targetIDs.contains(card.id) },
                            set: { allowed in
                                if allowed { targetIDs.insert(card.id) }
                                else { targetIDs.remove(card.id) }
                            }
                        )) {
                            VStack(alignment: .leading, spacing: 3) {
                                Text(card.title).lineLimit(1)
                                Text(targetIDs.contains(card.id) ? "允许 Agent 修改" : "仅供参考")
                                    .font(.caption).foregroundStyle(.secondary)
                            }
                        }
                        .disabled(loading || patch != nil)
                    }

                    Group {
                        Text("API 地址").font(.caption.weight(.medium)).foregroundStyle(.secondary)
                        TextField("https://api.openai.com/v1", text: $endpoint)
                            .textInputAutocapitalization(.never).keyboardType(.URL).autocorrectionDisabled()
                        Text("模型").font(.caption.weight(.medium)).foregroundStyle(.secondary)
                        TextField("模型名称", text: $model)
                            .textInputAutocapitalization(.never).autocorrectionDisabled()
                        Text("API Key（按服务地址保存在系统钥匙串）").font(.caption.weight(.medium)).foregroundStyle(.secondary)
                        SecureField("输入当前服务的 API Key", text: $apiKey)
                            .textInputAutocapitalization(.never).autocorrectionDisabled()
                        Text(apiKey.isEmpty ? "此服务尚未保存密钥" : "当前服务的密钥已保存在钥匙串中")
                            .font(.caption2).foregroundStyle(.secondary)
                        Button("清除当前服务的 API Key", action: clearCredential)
                            .font(.caption)
                            .disabled(apiKey.isEmpty || apiKeyAccount != AgentCredentialBinding.account(for: endpoint))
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
                            if patch.changes.isEmpty {
                                Text("Agent 判断目前无需修改。")
                                    .font(.subheadline).foregroundStyle(.secondary)
                                    .frame(maxWidth: .infinity, alignment: .leading)
                                    .padding(12)
                                    .background(Color(uiColor: .secondarySystemGroupedBackground), in: RoundedRectangle(cornerRadius: 13))
                            }
                            ForEach(Array(patch.changes.enumerated()), id: \.offset) { _, change in
                                VStack(alignment: .leading, spacing: 5) {
                                    Text(targets.first(where: { $0.id == change.id })?.title ?? "卡片")
                                        .font(.caption.weight(.medium)).foregroundStyle(.secondary)
                                    if let title = change.title { Text(title).font(.body.weight(.semibold)) }
                                    if let body = change.body { Text(body).font(.subheadline).lineLimit(7).foregroundStyle(.secondary) }
                                    if let values = change.values {
                                        let prior = references.first(where: { $0.id == change.id })?.raw["values"]?.object ?? [:]
                                        ForEach(values.keys.sorted(), id: \.self) { key in
                                            if prior[key] != values[key] {
                                                Text(fieldLabel(cardID: change.id, key: key) + "：" +
                                                     previewValue(prior[key]) + " → " + previewValue(values[key]))
                                                    .font(.caption).foregroundStyle(.secondary)
                                            }
                                        }
                                    }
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
                    Button(patch.changes.isEmpty ? "完成" : "套用修改", action: apply).buttonStyle(.borderedProminent)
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
        .onAppear { refreshCredential() }
        .onChange(of: endpoint) { _, newValue in refreshCredential(for: newValue) }
    }

    private func refreshCredential(for value: String? = nil) {
        let address = value ?? endpoint
        do {
            try loadCredential(for: address)
            localError = nil
        } catch { localError = error.localizedDescription }
    }

    private func loadCredential(for address: String) throws {
        let account = AgentCredentialBinding.account(for: address)
        guard account != apiKeyAccount else { return }
        apiKey = ""
        apiKeyAccount = account
        guard let account, let saved = try SecureVault.data(account: account) else { return }
        guard let value = String(data: saved, encoding: .utf8) else {
            throw DocumentError.invalid("当前服务的 API Key 数据无效，请重新输入。")
        }
        apiKey = value
    }

    private func clearCredential() {
        do {
            guard let account = AgentCredentialBinding.account(for: endpoint) else {
                throw DocumentError.invalid("请输入有效的 HTTPS API 地址。")
            }
            if apiKeyAccount != account { try loadCredential(for: endpoint) }
            try SecureVault.remove(account: account)
            apiKey = ""
            apiKeyAccount = account
            localError = nil
        } catch { localError = error.localizedDescription }
    }

    private func saveSettings() {
        do {
            guard AgentClient.chatCompletionsURL(endpoint) != nil,
                  let account = AgentCredentialBinding.account(for: endpoint) else {
                throw DocumentError.invalid("请输入有效的 HTTPS API 地址。")
            }
            if apiKeyAccount != account { try loadCredential(for: endpoint) }
            guard apiKeyAccount == account else {
                throw DocumentError.invalid("API 地址已更改，请重新确认当前服务的密钥。")
            }
            let clean = apiKey.trimmingCharacters(in: .whitespacesAndNewlines)
            if !clean.isEmpty {
                try SecureVault.set(Data(clean.utf8), account: account)
                apiKey = clean
            }
            UserDefaults.standard.set(endpoint.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "agent.endpoint")
            UserDefaults.standard.set(model.trimmingCharacters(in: .whitespacesAndNewlines), forKey: "agent.model")
            localError = nil
        } catch { localError = error.localizedDescription }
    }

    private func generate() {
        localError = nil
        patch = nil
        loading = true
        saveSettings()
        guard localError == nil else { loading = false; return }
        guard let credentialAccount = AgentCredentialBinding.account(for: endpoint),
              apiKeyAccount == credentialAccount,
              !apiKey.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            localError = "请先为当前 API 地址填写 API Key。"
            loading = false
            return
        }
        let model = self.model
        let key = apiKey
        let references = self.references
        let targetIDs = self.targetIDs
        let types = store.document.currentBoard["types"]?.object ?? [:]
        let instruction = self.instruction
        Task {
            do {
                let response = try await AgentClient.propose(endpoint: endpoint, model: model, apiKey: key,
                                                             credentialAccount: credentialAccount,
                                                             boardID: boardID, cards: references, targets: targetIDs,
                                                             links: selectedLinks, types: types, instruction: instruction)
                patch = response
            } catch { localError = error.localizedDescription }
            loading = false
        }
    }

    private func apply() {
        guard let patch else { return }
        store.update { try $0.apply(patch, referenceIDs: selectedIDs, targetIDs: targetIDs) }
        if store.error == nil { applied() }
        else { localError = store.error }
    }

    private func fieldLabel(cardID: String, key: String) -> String {
        guard let card = references.first(where: { $0.id == cardID }),
              let typeKey = card.raw["type"]?.string,
              let fields = store.document.currentBoard["types"]?.object?[typeKey]?.object?["fields"]?.array,
              let label = fields.first(where: { $0["key"]?.string == key })?["label"]?.string else { return key }
        return label
    }

    private func previewValue(_ value: JSONValue?) -> String {
        guard let value else { return "（空）" }
        if let text = value.string { return text.isEmpty ? "（空）" : text }
        if case .null = value { return "（空）" }
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.sortedKeys]
        guard let data = try? encoder.encode(value) else { return "…" }
        let text = String(decoding: data, as: UTF8.self)
        return text.count > 100 ? String(text.prefix(97)) + "…" : text
    }
}
