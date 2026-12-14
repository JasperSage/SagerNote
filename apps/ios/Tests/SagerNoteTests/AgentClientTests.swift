import XCTest
@testable import SagerNote

final class AgentClientTests: XCTestCase {
    func testBuildsCompatibleChatCompletionsEndpoint() {
        XCTAssertEqual(AgentClient.chatCompletionsURL("https://provider.example/v1")?.absoluteString,
                       "https://provider.example/v1/chat/completions")
        XCTAssertEqual(AgentClient.chatCompletionsURL("https://provider.example/v1/chat/completions")?.absoluteString,
                       "https://provider.example/v1/chat/completions")
    }

    func testCredentialBindingUsesCanonicalHTTPSOriginIncludingPort() {
        let base = AgentCredentialBinding.account(for: "https://provider.example/v1")
        XCTAssertEqual(base, AgentCredentialBinding.account(for: "https://provider.example:443/v1/chat/completions"))
        XCTAssertEqual(base, AgentCredentialBinding.account(for: "https://provider.example/v1/models"))
        XCTAssertNotEqual(base, AgentCredentialBinding.account(for: "https://provider.example:8443/v1"))
        XCTAssertNotEqual(base, AgentCredentialBinding.account(for: "https://other.example/v1"))
        XCTAssertNil(AgentCredentialBinding.account(for: "http://provider.example/v1"))
    }

    func testSecureVaultCredentialRemovalPersists() throws {
        let endpoint = "https://credential-clear-\(UUID().uuidString.lowercased()).example.invalid/v1"
        let account = try XCTUnwrap(AgentCredentialBinding.account(for: endpoint))
        let fixtureKey = Data("fixture-key".utf8)
        try SecureVault.set(fixtureKey, account: account)
        defer { try? SecureVault.remove(account: account) }

        XCTAssertEqual(try SecureVault.data(account: account), fixtureKey)
        try SecureVault.remove(account: account)
        XCTAssertNil(try SecureVault.data(account: account))
    }

    func testRejectsInsecureRemoteAndNonHTTPAddresses() {
        XCTAssertNil(AgentClient.chatCompletionsURL("http://provider.example/v1"))
        XCTAssertNil(AgentClient.chatCompletionsURL("file:///tmp/key"))
        XCTAssertNil(AgentClient.chatCompletionsURL("not a URL"))
        XCTAssertNil(AgentClient.chatCompletionsURL("https://user:secret@provider.example/v1"))
        XCTAssertNil(AgentClient.chatCompletionsURL("https://provider.example/v1#token"))
        XCTAssertNotNil(AgentClient.chatCompletionsURL("http://localhost:8080/v1"))
    }

    func testRequestSendsOnlySelectedFieldsAndExcludesOpaqueCardData() async throws {
        URLSessionFixture.state.configure(body: try validResponseBody())
        let patch = try await invokeClient()
        XCTAssertEqual(patch.boardID, "board")

        let requestData = try XCTUnwrap(URLSessionFixture.state.requestBody)
        let root = try XCTUnwrap(JSONSerialization.jsonObject(with: requestData) as? [String: Any])
        let messages = try XCTUnwrap(root["messages"] as? [[String: Any]])
        let userContent = try XCTUnwrap(messages[1]["content"] as? String)
        XCTAssertTrue(userContent.contains("Selected title"))
        XCTAssertTrue(userContent.contains("Selected body"))
        XCTAssertFalse(userContent.contains("opaque-card-field"))
        XCTAssertFalse(userContent.contains("private-asset-reference"))
        XCTAssertFalse(userContent.contains("private-original.wav"))
        XCTAssertFalse(userContent.contains("https://private.example/source"))
    }

    func testOversizedUnknownLengthResponseIsStoppedAtTheLimit() async throws {
        URLSessionFixture.state.configure(body: Data(repeating: 0x20, count: 1_500_001))
        do {
            _ = try await invokeClient()
            XCTFail("Oversized responses must be rejected while streaming.")
        } catch {
            XCTAssertTrue(error.localizedDescription.contains("过大"))
        }
    }

    func testCancelledRequestStopsItsPendingURLProtocol() async throws {
        let requestStarted = expectation(description: "Agent request started")
        let requestCancelled = expectation(description: "URLProtocol stopped after cancellation")
        URLSessionFixture.state.configure(
            body: try validResponseBody(),
            delay: 2,
            onRequestStarted: { requestStarted.fulfill() },
            onCancelled: { requestCancelled.fulfill() }
        )
        let task = Task { try await invokeClient() }
        // The simulator can take longer to schedule URLSession's custom protocol
        // under CI load; keep the cancellation assertion but allow the request to start.
        await fulfillment(of: [requestStarted], timeout: 10)
        task.cancel()
        do {
            _ = try await task.value
            XCTFail("A cancelled Agent request must not return a proposal.")
        } catch {
            XCTAssertTrue(error is CancellationError || (error as? URLError)?.code == .cancelled)
        }
        await fulfillment(of: [requestCancelled], timeout: 3)
        XCTAssertGreaterThan(URLSessionFixture.state.cancelledRequests, 0)
    }

    func testCrossOriginRedirectIsRejected() {
        let origin = URL(string: "https://provider.example/v1/chat/completions")!
        let destination = URL(string: "https://attacker.example/collect")!
        let response = HTTPURLResponse(url: origin, statusCode: 302, httpVersion: "HTTP/1.1",
                                       headerFields: ["Location": destination.absoluteString])!
        let session = URLSession(configuration: .ephemeral)
        let task = session.dataTask(with: origin)
        var followedRequest: URLRequest? = URLRequest(url: destination)
        RejectingRedirectDelegate().urlSession(session, task: task, willPerformHTTPRedirection: response,
                                               newRequest: URLRequest(url: destination)) {
            followedRequest = $0
        }
        XCTAssertNil(followedRequest)
        task.cancel()
        session.invalidateAndCancel()
    }

    private func invokeClient() async throws -> AgentPatch {
        let raw = """
        {"id":"target","rev":4,"kind":"note","title":"Selected title","body":"Selected body",
         "refs":["private-asset-reference"],"filename":"private-original.wav",
         "url":"https://private.example/source","opaqueFutureField":"opaque-card-field",
         "values":{"owner":"Research"}}
        """
        let value = try JSONDecoder().decode(JSONValue.self, from: Data(raw.utf8))
        let card = try XCTUnwrap(CanvasCard(value))
        let configuration = URLSessionConfiguration.ephemeral
        configuration.protocolClasses = [URLSessionFixtureProtocol.self]
        let account = try XCTUnwrap(AgentCredentialBinding.account(for: "https://provider.example/v1"))
        return try await AgentClient.propose(endpoint: "https://provider.example/v1", model: "fixture-model",
                                             apiKey: "fixture-key", credentialAccount: account,
                                             boardID: "board", cards: [card], targets: ["target"],
                                             links: [], types: [:], instruction: "仅整理选中内容",
                                             sessionConfiguration: configuration)
    }

    private func validResponseBody() throws -> Data {
        let content = #"{"format":"sagernote.selection-edit","version":1,"board_id":"board","changes":[]}"#
        return try JSONSerialization.data(withJSONObject: [
            "choices": [["message": ["content": content]]]
        ])
    }
}

private enum URLSessionFixture {
    static let state = URLSessionFixtureState()
}

private final class URLSessionFixtureState: @unchecked Sendable {
    private let lock = NSLock()
    private var body = Data()
    private var delay: TimeInterval = 0
    private var requests: [URLRequest] = []
    private var cancelledCount = 0
    private var onRequestStarted: (() -> Void)?
    private var onCancelled: (() -> Void)?

    func configure(
        body: Data,
        delay: TimeInterval = 0,
        onRequestStarted: (() -> Void)? = nil,
        onCancelled: (() -> Void)? = nil
    ) {
        lock.lock()
        self.body = body
        self.delay = delay
        self.requests = []
        self.cancelledCount = 0
        self.onRequestStarted = onRequestStarted
        self.onCancelled = onCancelled
        lock.unlock()
    }

    func snapshot() -> (Data, TimeInterval) {
        lock.lock()
        defer { lock.unlock() }
        return (body, delay)
    }

    func record(_ request: URLRequest) {
        lock.lock()
        requests.append(request)
        lock.unlock()
    }

    func markRequestStarted() {
        lock.lock()
        let callback = onRequestStarted
        lock.unlock()
        callback?()
    }

    var requestBody: Data? {
        lock.lock()
        defer { lock.unlock() }
        return requests.first?.httpBody
    }

    var cancelledRequests: Int {
        lock.lock()
        defer { lock.unlock() }
        return cancelledCount
    }

    func markCancelled() {
        lock.lock()
        cancelledCount += 1
        let callback = onCancelled
        lock.unlock()
        callback?()
    }
}

private final class URLSessionFixtureProtocol: URLProtocol {
    private let stopLock = NSLock()
    private var stopped = false

    override class func canInit(with request: URLRequest) -> Bool { true }

    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }

    override func startLoading() {
        let (body, delay) = URLSessionFixture.state.snapshot()
        URLSessionFixture.state.markRequestStarted()
        var captured = request
        captured.httpBody = Self.readBody(from: request)
        URLSessionFixture.state.record(captured)
        let deliver = { [weak self] in
            guard let self, !self.isStopped, let url = self.request.url else { return }
            let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                           headerFields: nil)!
            self.client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
            if !body.isEmpty { self.client?.urlProtocol(self, didLoad: body) }
            self.client?.urlProtocolDidFinishLoading(self)
        }
        if delay > 0 {
            DispatchQueue.global().asyncAfter(deadline: .now() + delay, execute: deliver)
        } else {
            deliver()
        }
    }

    override func stopLoading() {
        stopLock.lock()
        stopped = true
        stopLock.unlock()
        URLSessionFixture.state.markCancelled()
    }

    private static func readBody(from request: URLRequest) -> Data? {
        if let body = request.httpBody { return body }
        guard let stream = request.httpBodyStream else { return nil }
        stream.open()
        defer { stream.close() }
        let buffer = UnsafeMutablePointer<UInt8>.allocate(capacity: 16 * 1024)
        defer { buffer.deallocate() }
        var body = Data()
        while true {
            let count = stream.read(buffer, maxLength: 16 * 1024)
            guard count > 0 else { break }
            body.append(buffer, count: count)
        }
        return body
    }
    private var isStopped: Bool {
        stopLock.lock()
        defer { stopLock.unlock() }
        return stopped
    }
}


