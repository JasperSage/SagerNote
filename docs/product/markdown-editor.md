# Markdown 编辑与弹层体验

## 产品决定

- 笔记正文仍以 Markdown 原文保存。编辑和阅读使用同一份 `cards.body`，不引入另一套富文本 Schema。
- Windows/macOS 等宽屏默认左右分栏：左侧是无表单边框的 Markdown 写作区，右侧是即时预览。手机屏幕只显示一个工作区，用「编辑 / 预览」切换；输入区随内容舒展，长文再在输入区内滚动。
- 工具栏固定显示小标题、粗体、斜体和项目列表；待办、引用、链接和代码放入「更多格式」。按钮至少 44px，使用熟悉图标和辅助名称；常用格式支持键盘快捷键、Tab 缩进和 Markdown 列表续写。选择文字后再次点粗体或斜体可取消格式。
- 原文和预览有清晰标题，字符数移到原文标题栏，工具栏只保留格式操作。手机不显示并排的窄预览；四个常用动作始终可见，其余格式从「更多格式」打开，避免窄屏将按钮压缩或挤成多行。滚动时编辑工具留在上方。
- 所有通用弹窗在当前可见视口中央出现，并在软键盘打开时跟随可见区域重新定位；打开和关闭不改变底层页面滚动位置。Android Agent 面板使用居中 Dialog，iOS 编辑器与 Agent 面板使用居中覆盖层，Web/Windows/macOS 使用居中 Dialog。桌面「概览」侧栏属于固定检查器，贴靠窗口侧边。
- 复用 `apps/web/markdown.js` 和当前 Markdown 渲染器，保留 HTML 禁用与现有链接安全规则。编辑器不加载远程脚本或 CDN，支持离线打开；格式、缩进、列表续写由本地小型逻辑处理。

## 原生端对齐

- Android 用 Compose 原生输入和选区状态实现同一组格式操作；四个常用格式始终显示，其余放入菜单；格式工具至少 44dp，编辑/预览用分段控件，正文面板用独立 Markdown 标题和字数。Agent 面板在当前视口中央打开。实现入口为 `apps/android/.../ui/MarkdownEditing.kt` 与 `SagerApp.kt`。
- iOS 用 SwiftUI 原生输入和选区状态实现同一组格式操作；四个常用格式始终显示，其余放入系统菜单；正文区有独立标题与字数，保持编辑/预览分离、软键盘焦点管理，弹层在可见区域居中。入口为 `CanvasScreen.swift` 与 `MarkdownEditor.swift`。
- macOS/Windows 复用 Web 编辑器和同一份标准 Markdown。原生平台可使用系统控件，但必须输出兼容的 Markdown 原文；各端都要有「编辑 → 预览 → 保存 → 重开」回归。
- 五端各自的真实完成度见[覆盖矩阵](../platform-migration/coverage.json)。没有工程、设备或 CI 证据时，状态保持 `planned` 或 `partial`。

## 交互验收

1. 新建笔记后，桌面输入 Markdown 时右侧预览同步更新；手机先编辑，点「预览」后阅读排版，再点「编辑」回到原光标位置。
2. 四个常用格式直接可用；「更多格式」中的待办、引用、链接和代码也可作用于当前选区，格式后仍保留选区。粗体与斜体重复点击可取消。Ctrl/⌘+B、Ctrl/⌘+I、Ctrl/⌘+K 与按钮行为一致；Tab 缩进、Shift+Tab 取消缩进，项目符号和待办按 Enter 续行，空列表行再次回车退出列表。
3. 未保存离开仍有保护；草稿恢复、附件引用、保存、Markdown 导出与旧文档不受影响。
4. 画板、文件、设置、Agent 请求和卡片编辑等通用弹层都以可见视口为中心，不改变底层页面滚动位置。手机键盘弹出时弹层跟随可见区域定位并保持在可见范围内。
5. 用 Playwright 检查手机编辑/预览切换、选区格式、弹层中心；Windows 桌面检查 1000×700、1366×768、1920×1080 下的中心定位和并排预览。

## 开源交互参考

- [EasyMDE](https://github.com/Ionaru/easy-markdown-editor)：参考常用格式栏、快捷键、预览和状态提示。它以 CodeMirror 为编辑核心；SagerNote 借鉴交互，不引入其依赖，继续复用本地渲染器，保证单文件离线 Web 入口和跨端原文一致。
- [Milkdown](https://github.com/Milkdown/milkdown)：作为所见即所得 Markdown 的对照方案。当前保留独立原文编辑与渲染预览，方便 Agent/MCP 无损修改 `cards.body`，也避免多端维护另一套文档 Schema。

本轮 Web/Windows/macOS 共用入口已采用「4 个常用动作 + 更多格式」；Android/iOS 原生工具栏已对齐该层级。实现入口：[编辑页面](../../apps/web/shell.html)、[Markdown 格式与预览](../../apps/web/writing.js)、[共用样式](../../apps/web/style.css)、[浏览器回归](../../apps/web/smoke.cjs)、[Windows/macOS 布局回归](../../apps/windows/scripts/verify-desktop-layout.mjs)、[Android 编辑器](../../apps/android/app/src/main/kotlin/com/sagernote/android/ui/SagerApp.kt) 和 [iOS 编辑器](../../apps/ios/Sources/SagerNote/CanvasScreen.swift)。平台验收仍以覆盖矩阵和 CI 为准。
