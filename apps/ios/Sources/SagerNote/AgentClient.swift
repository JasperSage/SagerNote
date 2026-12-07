import Foundation

struct AgentClient {
    static func propose(endpoint: String, model: String, apiKey: String, boardID: String,
                        cards: [CanvasCard], links: [[String: String]], instruction: String) async throws -> AgentPatch {
        guard let url = chatCompletionsURL(endpoint) else { throw DocumentError.invalid("请输入有效的 HTTPS API 地址。") }
        guard !model.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
              !apiKey.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            throw DocumentError.invalid("请先填写模型名称和 API Key。")
        }
        guard !cards.isEmpty, cards.count <= 28 else { throw DocumentError.invalid("一次最多发送 28 张已选卡片。") }
        let context: [[String: Any]] = cards.map { card in
            ["id": card.id, "rev": card.rev, "kind": card.kind, "title": card.title, "text": card.body]
        }
        let contextData = try JSONSerialization.data(withJSONObject: ["board_id": boardID, "cards": context, "links": links, "request": instruction], options: [.sortedKeys])
        guard contextData.count <= 512_000 else { throw DocumentError.invalid("所选内容超过 512 KB，请减少卡片数量或缩短正文。") }
        let contextText = String(decoding: contextData, as: UTF8.self)
        let payload: [String: Any] = [
            "model": model,
            "messages": [
                ["role": "system", "content": "你是 SagerNote 的画板助手。根据用户要求修改所选卡片，必须返回单个原始 JSON 对象，不要 Markdown 代码围栏。结构：{\"format\":\"sagernote.selection-edit\",\"version\":1,\"board_id\":字符串,\"changes\":[{\"id\":字符串,\"rev\":整数,\"title\":可选字符串,\"text\":可选 Markdown 字符串}]}。只能返回上下文中给出的卡片 id 和 rev；没有改动就返回空 changes。保留事实和来源，不要编造。"],
                ["role": "user", "content": contextText]
            ],
            "temperature": 0.2
        ]
        var request = URLRequest(url: url, timeoutInterval: 70)
        request.httpMethod = "POST"
        request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONSerialization.data(withJSONObject: payload)
        let (data, response) = try await URLSession.shared.data(for: request)
        guard data.count <= 1_500_000 else { throw DocumentError.invalid("AI 响应格式无效或内容过大。") }
        guard let http = response as? HTTPURLResponse else { throw DocumentError.invalid("AI 服务没有返回有效回应。") }
        guard (200..<300).contains(http.statusCode) else {
            let responsePayload = try? JSONSerialization.jsonObject(with: data)
            let responseObject = responsePayload as? [String: Any]
            let message = responseObject?["error"] as? [String: Any]
            let reason = message?["message"] as? String
            throw DocumentError.invalid(reason.map { "AI 请求失败（HTTP \(http.statusCode)）：\($0.prefix(300))" } ?? "AI 请求失败（HTTP \(http.statusCode)）。")
        }
        guard data.count <= 1_500_000,
              let root = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              let choices = root["choices"] as? [[String: Any]],
              let message = choices.first?["message"] as? [String: Any],
              let content = message["content"] as? String else {
            throw DocumentError.invalid("AI 回应格式无效或内容过大。")
        }
        let cleaned = content.trimmingCharacters(in: .whitespacesAndNewlines)
            .replacingOccurrences(of: #"^```(?:json)?\s*"#, with: "", options: .regularExpression)
            .replacingOccurrences(of: #"\s*```$"#, with: "", options: .regularExpression)
        guard let patchData = cleaned.data(using: .utf8) else { throw DocumentError.invalid("AI 修改不是有效文字。") }
        let patch = try AgentPatch(data: patchData)
        let allowedIDs = Set(cards.map(\.id))
        guard patch.boardID == boardID, patch.changes.allSatisfy({ allowedIDs.contains($0.id) }) else {
            throw DocumentError.invalid("AI 返回了未选中的卡片或其他画板的修改，已拒絕。")
        }
        return patch
    }

    static func chatCompletionsURL(_ input: String) -> URL? {
        let value = input.trimmingCharacters(in: .whitespacesAndNewlines).trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        guard var components = URLComponents(string: value), let scheme = components.scheme?.lowercased(),
              let host = components.host?.lowercased(), components.user == nil,
              components.password == nil, components.fragment == nil else { return nil }
        let localHTTP = scheme == "http" && ["localhost", "127.0.0.1", "::1"].contains(host)
        guard scheme == "https" || localHTTP else { return nil }
        var path = components.path
        if !path.hasSuffix("/chat/completions") {
            if !path.hasSuffix("/v1") { path = path.isEmpty ? "/v1" : path + "/v1" }
            path += "/chat/completions"
        }
        components.path = path
        return components.url
    }
}
