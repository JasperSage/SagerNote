import XCTest
@testable import SagerNote

final class AgentClientTests: XCTestCase {
    func testBuildsCompatibleChatCompletionsEndpoint() {
        XCTAssertEqual(AgentClient.chatCompletionsURL("https://provider.example/v1")?.absoluteString,
                       "https://provider.example/v1/chat/completions")
        XCTAssertEqual(AgentClient.chatCompletionsURL("https://provider.example/v1/chat/completions")?.absoluteString,
                       "https://provider.example/v1/chat/completions")
    }

    func testRejectsInsecureRemoteAndNonHTTPAddresses() {
        XCTAssertNil(AgentClient.chatCompletionsURL("http://provider.example/v1"))
        XCTAssertNil(AgentClient.chatCompletionsURL("file:///tmp/key"))
        XCTAssertNil(AgentClient.chatCompletionsURL("not a URL"))
        XCTAssertNil(AgentClient.chatCompletionsURL("https://user:secret@provider.example/v1"))
        XCTAssertNil(AgentClient.chatCompletionsURL("https://provider.example/v1#token"))
        XCTAssertNotNil(AgentClient.chatCompletionsURL("http://localhost:8080/v1"))
    }
}
