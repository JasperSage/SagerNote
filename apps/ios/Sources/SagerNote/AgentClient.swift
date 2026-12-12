import Foundation

struct AgentClient {
    static func propose(endpoint: String, model: String, apiKey: String, credentialAccount: String,
                        boardID: String, cards: [CanvasCard], targets: Set<String>, links: [[String: String]],
                        types: [String: JSONValue], instruction: String,
                        sessionConfiguration: URLSessionConfiguration? = nil) async throws -> AgentPatch {
        guard let url = chatCompletionsURL(endpoint) else { throw DocumentError.invalid("请输入有效的 HTTPS API 地址。") }
        guard AgentCredentialBinding.account(for: endpoint) == credentialAccount else {
            throw DocumentError.invalid("API Key 不属于当前服务，请重新输入当前服务的密钥。")
        }
        guard !model.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty,
              !apiKey.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            throw DocumentError.invalid("请先填写模型名称和 API Key。")
        }
        guard !cards.isEmpty, cards.count <= 28 else { throw DocumentError.invalid("一次最多发送 28 张已选卡片。") }
        let targetIDs = cards.filter { targets.contains($0.id) }.map { $0.id }
        guard !targetIDs.isEmpty, targetIDs.count == targets.count else {
            throw DocumentError.invalid("可修改卡片必须来自本次选择的参考材料。")
        }
        let context: [[String: Any]] = cards.map { card in
            var value: [String: Any] = ["id": card.id, "rev": card.rev, "kind": card.kind, "title": card.title, "text": card.body]
            if let type = card.raw["type"]?.string { value["type"] = type }
            if let fields = card.raw["values"] { value["values"] = foundationValue(fields) }
            return value
        }
        let selectedTypeKeys = Set(cards.compactMap { $0.raw["type"]?.string })
        let selectedTypes = types.filter { selectedTypeKeys.contains($0.key) }
        let contextData = try JSONSerialization.data(withJSONObject: [
            "board_id": boardID, "cards": context, "targets": targetIDs, "links": links,
            "types": selectedTypes.mapValues { foundationValue($0) }, "request": instruction
        ], options: [.sortedKeys])
        guard contextData.count <= 512_000 else { throw DocumentError.invalid("所选内容超过 512 KB，请减少卡片数量或缩短正文。") }
        let contextText = String(decoding: contextData, as: UTF8.self)
        let payload: [String: Any] = [
            "model": model,
            "messages": [
            ["role": "system", "content": "你是理绪的研究助手。cards 中的材料都可阅读，只有 targets 中的卡片允许修改。返回 sagernote.selection-edit v1 JSON；changes 使用卡片 id、当前 rev 与需要修改的 title、text 或 values。仅填写变化字段；values 中 null 或空字符串清空字段，未填写字段保持不变。不要改媒体原件引用或未知字段；无须修改时返回空 changes。保留事实和来源，不要编造。"],
                ["role": "user", "content": contextText]
            ],
            "temperature": 0.2
        ]
        var request = URLRequest(url: url, timeoutInterval: 70)
        request.httpMethod = "POST"
        request.setValue("Bearer \(apiKey)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try JSONSerialization.data(withJSONObject: payload)
        let redirectDelegate = RejectingRedirectDelegate()
        let configuration = sessionConfiguration ?? .ephemeral
        configuration.httpCookieStorage = nil
        configuration.httpShouldSetCookies = false
        configuration.urlCache = nil
        let session = URLSession(configuration: configuration, delegate: redirectDelegate, delegateQueue: nil)
        defer { session.invalidateAndCancel() }
        let (bytes, response) = try await session.bytes(for: request)
        guard let http = response as? HTTPURLResponse else { throw DocumentError.invalid("AI 服务没有返回有效回应。") }
        let maxResponseBytes = 1_500_000
        if http.expectedContentLength > maxResponseBytes {
            throw DocumentError.invalid("AI 响应格式无效或内容过大。")
        }
        var data = Data()
        if http.expectedContentLength > 0 {
            data.reserveCapacity(Int(min(http.expectedContentLength, Int64(maxResponseBytes))))
        }
        for try await byte in bytes {
            try Task.checkCancellation()
            guard data.count < maxResponseBytes else {
                throw DocumentError.invalid("AI 响应格式无效或内容过大。")
            }
            data.append(byte)
        }
        guard (200..<300).contains(http.statusCode) else {
            let responsePayload = try? JSONSerialization.jsonObject(with: data)
            let responseObject = responsePayload as? [String: Any]
            let message = responseObject?["error"] as? [String: Any]
            let reason = message?["message"] as? String
            throw DocumentError.invalid(reason.map { "AI 请求失败（HTTP \(http.statusCode)）：\($0.prefix(300))" } ?? "AI 请求失败（HTTP \(http.statusCode)）。")
        }
        guard let root = try JSONSerialization.jsonObject(with: data) as? [String: Any],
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
        let allowedIDs = Set(targetIDs)
        guard patch.boardID == boardID, patch.changes.allSatisfy({ allowedIDs.contains($0.id) }) else {
            throw DocumentError.invalid("AI 返回了未选中的卡片或其他画板的修改，已拒絕。")
        }
        return patch
    }

    private static func foundationValue(_ value: JSONValue) -> Any {
        switch value {
        case .object(let values): return values.mapValues { foundationValue($0) }
        case .array(let values): return values.map { foundationValue($0) }
        case .string(let value): return value
        case .integer(let value): return value
        case .number(let value): return value
        case .bool(let value): return value
        case .null: return NSNull()
        }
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

final class RejectingRedirectDelegate: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask,
                    willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest,
                    completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}
