import SwiftUI

@main
struct SagerNoteApp: App {
    @StateObject private var store = LibraryStore()

    var body: some Scene {
        WindowGroup {
            SagerRootView()
                .environmentObject(store)
                .tint(Color(red: 0.36, green: 0.38, blue: 0.86))
        }
    }
}

enum LibraryRoute: Hashable {
    case folder(String)
    case canvas(String)
}

struct SagerRootView: View {
    @EnvironmentObject private var store: LibraryStore
    @State private var path: [LibraryRoute] = []

    var body: some View {
        NavigationStack(path: $path) {
            LibraryScreen(folderID: nil, openCanvas: openCanvas, openItem: openLibraryItem)
                .navigationDestination(for: LibraryRoute.self) { route in
                    switch route {
                    case .folder(let id):
                        LibraryScreen(folderID: id, openCanvas: openCanvas, openItem: openLibraryItem)
                    case .canvas(let id):
                        CanvasScreen(boardID: id)
                            .onAppear { store.selectBoardForSession(id) }
                    }
                }
        }
        .alert("无法完成操作", isPresented: Binding(
            get: { store.error != nil },
            set: { if !$0 { store.error = nil } }
        )) {
            Button("知道了", role: .cancel) { store.error = nil }
        } message: {
            Text(store.error ?? "请稍后重试。")
        }
    }

    private func openCanvas(_ id: String) {
        path.append(.canvas(id))
    }

    private func openLibraryItem(_ item: LibraryItem) {
        if item.kind == "folder" {
            path.append(.folder(item.id))
        } else {
            path.append(.canvas(item.id))
        }
    }

}
