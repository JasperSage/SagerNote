# Markdown 编辑与弹层体验

## 产品决定

- 笔记正文仍以 Markdown 原文保存。编辑和阅读使用同一份 `cards.body`，不引入另一套富文本 Schema。
- Windows/macOS 等宽屏默认左右分栏：左侧编辑原文，右侧即时预览。手机屏幕只显示一个工作区，用「编辑 / 预览」切换，键盘打开时保留完整编辑宽度。
- 工具栏只放小标题、粗体、斜体、项目列表、待办、引用、链接和代码。按钮使用熟悉的图标、中文辅助名称与短提示；常用格式支持键盘快捷键。选择文字后再次点粗体或斜体可取消格式。
- 编辑器使用舒适的正文字号、宽松行距和独立预览表面。工具栏滚动时留在上方；移动端不显示并排的窄预览。
- 所有通用弹窗在当前可见视口中央出现，并在软键盘打开时跟随视觉视口重新定位。桌面「概览」侧栏属于固定检查器，继续贴靠窗口侧边。
- 复用 `apps/web/markdown.js` 和当前 Markdown 渲染器，保留 HTML 禁用与现有链接安全规则；不为简单笔记编辑再引入重量级编辑器运行时。

## 原生端对齐

- Android 用 Compose 原生输入和选区状态实现同一组格式操作；编辑、预览仍共用 `cards.body` 原文。实现入口为 `apps/android/.../ui/MarkdownEditing.kt`，语义/选区单测和设备 E2E 在 Android 任务 `ANDROID-05`。
- iOS/macOS 按原生输入习惯重做工具栏、快捷键和焦点管理，但必须输出兼容的 Markdown 原文。加入对应工程后，为「编辑 → 预览 → 保存 → 重开」加入本平台回归。
- 五端各自的真实完成度见[覆盖矩阵](../platform-migration/coverage.json)。没有工程、设备或 CI 证据时，状态保持 `planned` 或 `partial`。

## 交互验收

1. 新建笔记后，桌面输入 Markdown 时右侧预览同步更新；手机先编辑，点「预览」后阅读排版，再点「编辑」回到原光标位置。
2. 工具按钮会作用于光标选区，格式后仍保留选区；粗体与斜体重复点击可取消。Ctrl/⌘+B、Ctrl/⌘+I、Ctrl/⌘+K 与按钮行为一致。
3. 未保存离开仍有保护；草稿恢复、附件引用、保存、Markdown 导出与旧文档不受影响。
4. 画板、文件、设置、Agent 请求等通用弹层都以可见视口为中心，不改变底层页面滚动位置。手机键盘弹出时弹层不被遮挡。
5. 用 Playwright 检查手机编辑/预览切换、选区格式、弹层中心；Windows 桌面检查 1000×700、1366×768、1920×1080 下的中心定位和并排预览。

## 开源交互参考

- [MarkText](https://github.com/marktext/marktext)：参考即时排版预览、专注写作、源码模式和快捷键。SagerNote 保留 Markdown 原文编辑，预览单独呈现。
- [MarkPad](https://github.com/lezli01/markpad)：参考轻量的源码/预览分栏、格式工具和本地优先。SagerNote 复用已有数据模型、存储和渲染实现，不复制其代码或引入独立文件工作区。

代码入口：[编辑页面](../../apps/web/shell.html)、[Markdown 格式与预览](../../apps/web/writing.js)、[共用样式](../../apps/web/style.css)、[浏览器回归](../../apps/web/smoke.cjs) 和 [Windows 布局回归](../../apps/windows/scripts/verify-desktop-layout.mjs)。
