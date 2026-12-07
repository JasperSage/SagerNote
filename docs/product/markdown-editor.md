# Markdown 编辑与弹层体验

## 产品决定

- 笔记正文仍以 Markdown 原文保存。编辑和阅读使用同一份 `cards.body`，不引入另一套富文本 Schema。
- Windows/macOS 等宽屏默认左右分栏：左侧是无表单边框的 Markdown 写作区，右侧是即时预览。手机屏幕只显示一个工作区，用「编辑 / 预览」切换；输入区随内容舒展，长文再在输入区内滚动。
- 工具栏只放小标题、粗体、斜体、项目列表、待办、引用、链接和代码。按钮使用至少 44px 的触控目标、熟悉的图标、中文辅助名称与快捷键提示；常用格式支持键盘快捷键、Tab 缩进和 Markdown 列表续写。选择文字后再次点粗体或斜体可取消格式。
- 原文和预览有清晰标题，字符数移到原文标题栏，工具栏只保留格式操作。手机不显示并排的窄预览；滚动时编辑工具留在上方。
- 所有通用弹窗在当前可见视口中央出现，并在软键盘打开时跟随视觉视口重新定位。桌面「概览」侧栏属于固定检查器，贴靠窗口侧边而不从底部滑入。
- 复用 `apps/web/markdown.js` 和当前 Markdown 渲染器，保留 HTML 禁用与现有链接安全规则。编辑器不加载远程脚本或 CDN，支持离线打开；格式、缩进、列表续写由本地小型逻辑处理。

## 原生端对齐

- Android 用 Compose 原生输入和选区状态实现同一组格式操作；格式工具至少 44dp，编辑/预览用分段控件，正文面板用独立 Markdown 标题和字数。实现入口为 `apps/android/.../ui/MarkdownEditing.kt` 与 `SagerApp.kt`，语义/选区单测和设备 E2E 在 Android 任务 `ANDROID-05`。
- iOS 工具栏用自适应网格换行，不让末尾格式按钮被截断；正文区也有独立标题与字数，保持 SwiftUI 原生输入、分段切换和焦点管理。入口为 `CanvasScreen.swift` 与 `MarkdownEditor.swift`。
- macOS/Windows 复用 Web 编辑器和同一份标准 Markdown。原生平台可使用系统控件，但必须输出兼容的 Markdown 原文；各端都要有「编辑 → 预览 → 保存 → 重开」回归。
- 五端各自的真实完成度见[覆盖矩阵](../platform-migration/coverage.json)。没有工程、设备或 CI 证据时，状态保持 `planned` 或 `partial`。

## 交互验收

1. 新建笔记后，桌面输入 Markdown 时右侧预览同步更新；手机先编辑，点「预览」后阅读排版，再点「编辑」回到原光标位置。
2. 工具按钮会作用于光标选区，格式后仍保留选区；粗体与斜体重复点击可取消。Ctrl/⌘+B、Ctrl/⌘+I、Ctrl/⌘+K 与按钮行为一致；Tab 缩进、Shift+Tab 取消缩进，项目符号和待办按 Enter 续行，空列表行再次回车退出列表。
3. 未保存离开仍有保护；草稿恢复、附件引用、保存、Markdown 导出与旧文档不受影响。
4. 画板、文件、设置、Agent 请求等通用弹层都以可见视口为中心，不改变底层页面滚动位置。手机键盘弹出时弹层跟随视觉视口定位并保持在可见区域。
5. 用 Playwright 检查手机编辑/预览切换、选区格式、弹层中心；Windows 桌面检查 1000×700、1366×768、1920×1080 下的中心定位和并排预览。

## 开源交互参考

- [EasyMDE](https://github.com/Ionaru/easy-markdown-editor)：参考简洁格式栏、键盘快捷键、预览与源码分离等交互。SagerNote 不复制其代码，沿用本机已有 Markdown 渲染器和数据模型。
- [Milkdown](https://github.com/Milkdown/milkdown)：作为 WYSIWYG Markdown 的对照，确认富文本体验可以映射回标准 Markdown。当前保留独立原文编辑和渲染预览，便于 Agent/MCP 无损修改 `cards.body`，也避免多端维护另一套文档 Schema。

代码入口：[编辑页面](../../apps/web/shell.html)、[Markdown 格式与预览](../../apps/web/writing.js)、[共用样式](../../apps/web/style.css)、[浏览器回归](../../apps/web/smoke.cjs) 和 [Windows 布局回归](../../apps/windows/scripts/verify-desktop-layout.mjs)。
