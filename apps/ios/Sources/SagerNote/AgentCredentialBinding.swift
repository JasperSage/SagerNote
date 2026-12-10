import CryptoKit
import Foundation

enum AgentCredentialBinding {
    static func account(for endpoint: String) -> String? {
        guard let url = AgentClient.chatCompletionsURL(endpoint),
              let components = URLComponents(url: url, resolvingAgainstBaseURL: false),
              let scheme = components.scheme?.lowercased(),
              let host = components.host?.lowercased() else { return nil }
        let effectivePort = components.port
        if let effectivePort, !(1...65_535).contains(effectivePort) { return nil }
        let isDefaultPort = (scheme == "https" && effectivePort == 443) ||
            (scheme == "http" && effectivePort == 80)
        let hostLabel = host.contains(":") ? "[\\(host)]" : host
        let portLabel = effectivePort.map { isDefaultPort ? "" : ":\\($0)" } ?? ""
        let origin = "\\(scheme)://\\(hostLabel)\\(portLabel)"
        let digest = SHA256.hash(data: Data(origin.utf8))
            .map { String(format: "%02x", $0) }
            .joined()
        return "model-api-key.origin.v1.\\(digest)"
    }
}
