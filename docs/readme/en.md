<h1 align="center">SagerNote</h1>

<p align="center"><strong>Turn scattered material into notes you can trace back to the source.</strong></p>

<p align="center">
  <a href="https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip"><strong>Download the web prototype</strong></a>
  · <a href="#quickstart">Quickstart</a>
  · <a href="../README.md">Development docs</a>
  · <a href="../../README.md" lang="zh-CN">简体中文</a>
</p>

<p align="center">
  <a href="../product/mobile-web.md"><img src="cover.jpg" alt="An interview board with linked evidence cards on desktop and a dependency view on a phone" width="880"></a>
</p>

After an interview, put the recording, screenshots, and notes on one board. Write down what you found and attach the evidence. When you come back, open the original screenshot or recording right from the finding.

- **See how the cards fit together.** Scroll vertically, drag to reorder, and connect cards to show what comes first. Switch between takeaways, searchable cards, topics, and dependencies.
- **Hand a few cards to an agent.** Select the relevant cards, describe what to change, and mark which cards are for reference. Review the changes and apply them to the original cards.
- **Take your library with you.** Keep boards, Markdown documents, and files in folders. Save in your browser or export a full backup with the original files included.

## Quickstart

1. [Download the ZIP](https://github.com/JasperSage/SagerNote/archive/refs/heads/main.zip), extract it, and open `prototype/iphone/index.html` in a desktop browser. The example is built in, and the prototype UI uses Simplified Chinese. [Run on a phone](#run-on-a-phone)
2. Open the interview example via **资料库 → 访谈示例**. Choose **概览 → 流程**, then select **表单提交：访谈记录** in the card picker. Under **引用来源**, open **提交结果页** to see the sample screenshot, then go back to the same place in the workflow.
3. Open your own board via **资料库 → 我的画板**. Choose **添加 → 写文字** to add a finding. Tap the new card to read it or choose **编辑** to work in Markdown.

To back up your work, choose **资料库 → … → 备份与恢复 → 导出资料库**. Save the resulting `.sager.json` file somewhere you can reach from your next device. Each browser and address has its own library. [Backup and restore details in Chinese](../product/library.md#备份与恢复)

### Run on a phone

Run the command below from the repository root on a computer with Python. On a phone connected to the same Wi-Fi, open `http://YOUR-COMPUTER-IP:8765/` with your computer’s local IP address. Press Ctrl+C on the computer when you finish.

```sh
python -m http.server 8765 --bind 0.0.0.0 --directory prototype/iphone
```

## Edit with an agent

| Mode | How it works |
| --- | --- |
| JSON exchange | Tap **选择** or draw a loop from the edge of the board. Choose **交给 Agent**, copy the instructions, and paste the JSON returned by the agent back into SagerNote. Choose **预览修改** to review the changes and **应用修改** to apply them. |
| Local MCP | Run the command below from the repository root with Node.js 24+. Open the address printed in the terminal, then go to **资料库 → … → 设置 → 连接 Agent**. Choose the scope and permissions, then copy the configuration into your MCP client. |

```sh
node prototype/bridge/bridge.cjs serve
```

[Local MCP setup in Chinese](../../prototype/bridge/README.md) · [Agent skill in English](../../.agents/skills/sagernote/SKILL.md)

## Development and feedback

The browser prototype and local MCP bridge are available today. Native development starts with iOS, with shared data contracts for Android and macOS. For a fresh checkout or agent handoff, use the docs index to find the design, source, and checks for one task at a time. [Docs index](../README.md) · [Native migration plan and checks](../mobile-migration/README.md)

Include your device, browser, and steps to reproduce when reporting a problem. [Open an issue](https://github.com/JasperSage/SagerNote/issues/new)
