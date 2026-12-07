# SagerNote 移动端迁移工作流

这个目录把移动端重做拆成可交接的独立任务。原型提供可回放的业务行为，新的手机导航和视觉规则由产品评审确定。当前先做 Android 原生，再迁移 iOS 与 macOS。Android 工程、自动构建、数据边界和逐项迁移顺序见 [Android 执行计划](android-implementation.md)。平台特有权限、系统文件、手势和签名必须在对应设备实测并记录。

[功能闭环评审](../product/mobile-feature-audit.md) · [跨平台架构](../architecture.md) · [当前 Web 入口](../../prototype/iphone/index.html) · [任务清单](tasks.json)

## 从哪里开始

1. 先读 [仓库约定](../../AGENTS.md) 和 [交接摘要](../HANDOFF.md)。运行 `git status --short --branch` 与 `git rev-parse HEAD`，在验收记录中写下起点和已有文件改动。可在自己的工作树执行一个任务，保留他人的改动。
2. 先看 [Android 执行步骤](android-implementation.md)，在 `tasks.json` 中选择依赖均已通过的第一项 Android 任务。iOS 任务依赖 Android 里程碑。切换会话时先查上次记录中的证据和下一步。
3. 只改任务列出的范围。缺少依赖时记录阻塞依据，继续处理不依赖它的任务。涉及格式版本、权限范围、旧依赖语义或发布范围的决策，按对应任务记录并等待确认。
4. 读完任务的步骤和通过条件再改。用具体 fixture 走到结果并从同一入口返回，随后跑自动化。完成记录应包含命令、结果和可复核的证据路径。
5. 记下当前任务的通过结果后再做下一项。依赖有改动时，重新验证该任务和受影响的下游任务。把用户新增意见转换成新任务或修改未完成的任务条件。

清单中可直接运行的检查写有命令。原生检查项用场景描述作为测试要求。建立原生工程后，为这些场景补实测命令、测试方法名和预期结果，登记在平台 README 与任务记录中。若同一个任务有多个场景，先用一条最小路径走通，再逐个补分支。

交给下一位 Agent 时，可以直接发送这段指令。

> 从仓库根目录读取 AGENTS.md、docs/HANDOFF.md、docs/mobile-migration/README.md 和 progress.md。按 tasks.json 选一个环境可用、依赖已通过的任务。先用样例跑一遍，记录当前结果，再按任务步骤改代码。逐条核对验收条件。若失败，记录最小失败输入、预期值和实际值，再写一个可能原因及验证方法，只修改和证据相关的范围，并重跑原场景及关联回归。成功后在 progress.md 写下命令和证据位置，再继续下一项。缺真机、签名或产品决策时标注阻塞条件，继续不依赖它的工作。

例如收到「流程图返回后跳回第一条」时，当前应先在 Android 对应任务中复现，再把通过的跨端行为记录给后续 iOS 任务。先用含一条分叉和一处汇合的图打开第二分支，记下节点 ID、视图类型和滚动锚点。点进卡片再返回，复现位置丢失。把修复限制在返回状态和可访问焦点，重跑同样的路径，再检查资料库返回与列表切换。记录一条可重复的测试命令和一张返回后的截图。

## 每项任务的校验循环

```mermaid
flowchart TD
    A["读取上次记录和任务依赖"] --> B{"环境可用、依赖已通过？"}
    B -->|"是"| C["用样例跑通现状，记录预期与偏差"]
    B -->|"否"| D["记录阻塞条件，继续独立任务"]
    C --> E["实施一个可复核的改动"]
    E --> F["重跑同一场景，再跑关联回归"]
    F --> G{"逐条满足验收？"}
    G -->|"是"| H["保存命令、结果、证据与下一项 ID"]
    G -->|"否"| I["复现失败，记录实际结果并缩小影响"]
    I --> J{"发现产品取舍或缺失外部条件？"}
    J -->|"否"| E
    J -->|"是"| D
    H --> A
    D --> A
```

- 每轮失败先保留最小输入、第一处失败、预期值和实际值。用另一份测试库或新的浏览器配置重跑相同输入，确认是代码、设计、测试、环境还是数据问题。
- 能修复时只处理与失败直接相关的改动，再跑同一测试。若修改横跨任务范围，记录影响和需要补跑的任务 ID。
- 每轮要么补到新证据，要么更换诊断方法。权限、规则或目标不明确时把问题移入「待判断」，写出各选项对数据和体验的影响。
- 「通过」要求本任务列出的证据齐备。自动化可以证明数据分支，手势冲突、系统返回、系统分享、动态字体和读屏需要对应的人工验证。仅有截图的项目可以登记「待验证」。

## 能在哪台机器执行

| 环境 | 开始前检查 | 可出具的证据 |
| --- | --- | --- |
| Windows 或 macOS | 在仓库根目录运行 `git --version`、`node --version`、`python --version`。桥接验收按仓库说明使用 Node 24 或更新版本。浏览器测试需要当前环境可运行的 Playwright 及其浏览器。 | 契约、备份样例、浏览器、MCP 回环和产品交互差异。 |
| Windows | 如果默认 Node 不满足要求，可在当前 shell 用已安装的 Node 24 可执行文件全路径。使用 `PLAYWRIGHT_MODULE`、`CHROME_EXECUTABLE` 指向现有运行时。 | Windows WebKit 结果属于浏览器验收。 |
| macOS 加 Xcode | 运行 `xcode-select -p`、`xcodebuild -version`、`xcrun simctl list devices booted`。建立工程后用 `xcodebuild -list -project <工程路径>`、`xcodebuild -showdestinations -project <工程路径> -scheme <实际方案>` 获取真实目标，记录在平台说明。 | iOS 工程构建、模拟器自动化和 macOS 工程验证。真机还需记录设备、系统、签名及验证日期。 |
| Android SDK 环境 | 工程创建后使用仓库生成的 Gradle Wrapper。Windows 用 `gradlew.bat`，macOS 用 `./gradlew`。用 `adb devices` 确认测试设备，记录 SDK、JDK 和模拟器信息。 | Android 单元测试、设备测试、文件提供者和系统返回。 |

基础检查按任务所需选择。在干净工作树运行下列命令后确认没有非预期生成物。

```sh
python apps/web/pack.py --check
node packages/contracts/verify.cjs
python packages/contracts/verify.py
node apps/web/smoke.cjs
node apps/web/review-smoke.cjs
node prototype/bridge/verify.cjs --browser
```

Python 的 Schema 校验依赖 `jsonschema`。若浏览器包或浏览器可执行文件未安装，按仓库说明查明路径并记到记录里。读完 `BASE-01` 后，可用 `node packages/contracts/verify.cjs --fixtures` 在临时目录生成 Web 基准样例。该命令输出一个含多个样例的 JSON 对象，先提取 `portable`、`libraryBackup`、`insight`、`selectionEdit` 各自的对象再交给对应导入入口。测试库用虚构数据，损坏、并发与断电模拟都在副本上执行。

Mac 上把实际工程、方案、设备 ID 和新的结果路径记在验收记录，再运行平台 README 中的构建或测试命令。iOS 测试命令可用下例保存测试结果包，变量均从当前机器的工具输出确定。

```sh
xcodebuild -project "$SAGER_PROJECT" -scheme "$SAGER_SCHEME" \
  -destination "id=$SAGER_DESTINATION" -resultBundlePath "$SAGER_RESULT_BUNDLE" test
```

## 记录模板

同一迁移分支用 [progress.md](progress.md) 保存索引，每轮追加记录。日志和截图可放开发环境的任务子目录，将路径与提交写入索引。共享证据仅用虚构数据或脱敏内容。

```text
任务 ID：
基线提交与工作树：
环境、设备、系统与工具版本：
状态（未开始 / 进行中 / 待验证 / 阻塞 / 通过）：
尝试编号及日期：
输入样例、初始状态和复现操作：
预期与实际结果：
改动文件：
自动化命令、退出码和日志位置：
人工验证场景、设备与截图位置：
失败依据、处理动作和这轮重新验证结果：
遗留问题与继续条件：
下一项任务 ID：
```

口令、连接令牌、签名私钥和个人资料需使用各平台的私密存储，验收记录只引用测试身份或脱敏记录。新机器接手时从提交和证据重建环境，把能重跑的任务逐条复验。

## 核对任务图

修改 `tasks.json` 后，在仓库根目录执行下列命令。依赖必须出现在当前任务之前。检查执行成功只证明清单结构，任务状态以验收记录为准。

```sh
node -e "const fs=require('node:fs'),assert=require('node:assert/strict');const {schema_version,tasks}=JSON.parse(fs.readFileSync('docs/mobile-migration/tasks.json','utf8'));assert.equal(schema_version,1);const seen=new Set();for(const t of tasks){assert.match(t.id,/^[A-Z]+-\d{2}$/);assert.ok(!seen.has(t.id),t.id);for(const d of t.dependsOn)assert.ok(seen.has(d),t.id+' dependency '+d);for(const k of ['scope','references','steps','acceptance'])assert.ok(t[k].length,t.id+' '+k);assert.ok(t.verify.automatic.length+t.verify.manual.length,t.id+' verification');seen.add(t.id)}console.log('Verified '+seen.size+' tasks')"
```
