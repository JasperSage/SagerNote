# Android 产品与技术决策记录

记录原生实现中发现但不适合由单个开发任务自行决定的行为问题。新增条目时写明观察、影响范围、可复现路径、暂用处理和待决问题；确认后再更新产品设计与任务。

## 待评审

目前没有因开发而新增的待定产品决策。未来的云端同步、模型供应商 API Key 和原生 MCP 服务必须单独定义权限、Secret 存储、撤销和跨设备行为，再实现接入。

## 已确定

- **Android 编译 SDK 与运行目标分开升级**：首轮 Actions 在 `checkDebugAarMetadata` 失败，Compose BOM `2026.12.00` 下的 AndroidX 组件要求 compile SDK 至少为 API 37.1。现在使用 Android 17 API 37.2 编译 SDK，`targetSdk` 保持 36，待 Android 17 行为变化专项走查和真机验证后再调整。CI 安装 `platforms;android-37.2` 与 Build Tools `37.0.0`，E2E 继续运行在 API 35 模拟器。官方版本配置见 [Android 17 SDK 安装说明](https://developer.android.com/about/versions/17/setup-sdk) 与 [compile SDK 小版本配置](https://developer.android.com/build#compileSdk)。
