import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, webkit } from "playwright";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoDir = path.resolve(appDir, "..", "..");
const bridge = path.join(repoDir, "prototype", "bridge", "bridge.cjs");
const platform = process.env.SAGER_DESKTOP_PLATFORM || "windows";
if (!["windows", "macos"].includes(platform)) throw new Error("Choose the Windows or macOS desktop layout.");
const tempRoot = await mkdtemp(path.join(os.tmpdir(), "sagernote-windows-layout-"));
const db = path.join(tempRoot, "canvas.sqlite");
const child = spawn(process.execPath, [bridge, "serve", "--port", "0", "--db", db], {
  cwd: repoDir,
  env: { ...process.env, SAGER_DESKTOP: "1", SAGER_DESKTOP_PLATFORM: platform },
  stdio: ["ignore", "pipe", "inherit"],
  windowsHide: true,
});
const lines = createInterface({ input: child.stdout, crlfDelay: Infinity });

function waitForUrl() {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Timed out waiting for the local desktop bridge.")), 8000);
    lines.on("line", (line) => {
      const match = line.match(/^SagerNote (http:\/\/127\.0\.0\.1:\d+\/)$/);
      if (!match) return;
      clearTimeout(timeout);
      resolve(match[1]);
    });
    child.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once("exit", (code) => {
      clearTimeout(timeout);
      reject(new Error(`The local desktop bridge exited before startup (${code}).`));
    });
  });
}

try {
  const url = await waitForUrl();
  const browserType = process.env.SAGER_ENGINE === "WebKit" ? webkit : chromium;
  const browser = await browserType.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      deviceScaleFactor: 1.25,
      reducedMotion: "reduce",
      acceptDownloads: true,
    });
    const page = await context.newPage();
    await page.goto(url);
    await page.locator("#app").waitFor({ state: "visible" });
    assert.equal(await page.locator("body").getAttribute("data-app-shell"), platform);
    assert.equal(await page.locator("style").evaluateAll((items, targetPlatform) => items.some((item) => item.textContent.includes(`body[data-app-shell="${targetPlatform}"]`)), platform), true);
    assert.ok(await page.locator("#board-screen").isVisible());

    const sizes = platform === "macos" ? [[800, 700], [1024, 768], [1440, 900]] : [[1000, 700], [1366, 768], [1920, 1080]];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      const metrics = await page.evaluate(() => {
        const card = document.querySelector(".flow-card");
        const board = document.querySelector(".board");
        return {
          viewport: innerWidth,
          document: document.documentElement.scrollWidth,
          card: card?.getBoundingClientRect().width || 0,
          board: board?.getBoundingClientRect().width || 0,
          deviceScaleFactor: devicePixelRatio,
        };
      });
      assert.ok(metrics.document <= metrics.viewport, `Horizontal page overflow at ${width}×${height}: ${JSON.stringify(metrics)}`);
      assert.ok(metrics.card >= 240, `Cards should retain useful reading width at ${width}×${height}: ${JSON.stringify(metrics)}`);
      assert.ok(metrics.board > 400, `The canvas should use the available space at ${width}×${height}: ${JSON.stringify(metrics)}`);
      assert.equal(metrics.deviceScaleFactor, 1.25, "The checks run at 125% device scale.");

      await page.locator(".side-create").click();
      const sheet = page.locator("#sheet");
      await sheet.waitFor({ state: "visible" });
      const dialog = await sheet.boundingBox();
      assert.ok(dialog, "The create menu should be visible.");
      assert.ok(Math.abs(dialog.x + dialog.width / 2 - width / 2) < 2, `The menu should be centered horizontally at ${width}×${height}.`);
      assert.ok(Math.abs(dialog.y + dialog.height / 2 - height / 2) < 2, `The menu should be centered in the viewport at ${width}×${height}.`);
      await sheet.locator('[data-act="close"]').click();
    }

    const reducedMotion = await page.locator(".flow-card").first().evaluate((element) => getComputedStyle(element).transitionDuration);
    assert.ok(reducedMotion.split(",").every((duration) => parseFloat(duration) <= 0.00001), `Reduced motion must suppress desktop transitions: ${reducedMotion}`);
    await page.keyboard.press(platform === "macos" ? "Meta+k" : "Control+k");
    await page.waitForFunction(() => document.activeElement?.id === "library-search");
    await page.locator('.sidebar [data-nav="board"]').click();
    await page.locator("#board-screen").waitFor({ state: "visible" });
    await page.locator(".global-search").click();
    await page.waitForFunction(() => document.activeElement?.id === "library-search");
    await page.locator('.sidebar [data-nav="board"]').click();
    await page.locator(".side-create").click();
    await page.locator('#sheet').getByRole("button", { name: "写笔记", exact: true }).click();
    assert.equal(await page.locator(".live-preview").isVisible(), true, "Desktop editing should show a live Markdown preview beside the source.");
    assert.equal(await page.locator(".source-pane").getByText("Markdown",{exact:true}).isVisible(),true,"The editor should clearly label the raw Markdown source.");
    const visibleTools = await page.locator(".format-bar").evaluate((node) =>
      [...node.querySelectorAll(":scope > .format-tool, :scope > .format-more > summary")].map((item) => item.getBoundingClientRect().width));
    assert.equal(visibleTools.length, 5, "The editor keeps four common actions and one overflow menu.");
    assert.ok(visibleTools.every((width) => width >= 44), "Markdown toolbar actions retain their touch target size on desktop.");
    const body = page.locator("#edit-body");
    await page.locator('#editor-screen [aria-label="更多格式"]').click();
    await page.getByRole("button", { name: "待办列表", exact: true }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: "待办列表", exact: true }).click();
    assert.equal(await body.inputValue(), "- [ ] ", "The overflow menu applies the selected Markdown format.");
    await body.fill("## 桌面实时预览\n\n检查 Markdown 编辑体验。");
    assert.match(await page.locator("#live-body").innerText(), /检查 Markdown 编辑体验/);
    await body.evaluate((element) => element.setSelectionRange(0, 2));
    await page.locator('#editor-screen [data-format="bold"]').click();
    assert.match(await body.inputValue(), /^\*\*##\*\*/);
    await body.fill("first line\nsecond line");
    await body.evaluate((element) => element.setSelectionRange(0,element.value.length));
    await body.press("Tab");
    assert.equal(await body.inputValue(),"  first line\n  second line","Desktop Tab should indent selected Markdown lines.");
    await body.press("Shift+Tab");
    assert.equal(await body.inputValue(),"first line\nsecond line","Desktop Shift+Tab should remove indentation.");

    await page.locator("#editor-screen").getByRole("button", { name: "保存", exact: true }).click();
    await page.locator("#editor-screen").waitFor({ state: "hidden" });
    await page.locator('.sidebar [data-nav="library"]').click();
    await page.locator(".side-create").click();
    const sheet = page.locator("#sheet");
    await sheet.getByRole("button", { name: "导入文件", exact: true }).click();
    const attachment = Buffer.from("SagerNote desktop bundle restore fixture.");
    await sheet.locator('#library-form input[name="file"]').setInputFiles({
      name: "desktop-bundle-fixture.txt",
      mimeType: "text/plain",
      buffer: attachment,
    });
    await sheet.getByRole("button", { name: "导入", exact: true }).click();
    await page.waitForFunction(() => document.querySelector(".storage-label")?.textContent === "已保存到本机画板");
    await sheet.locator('[data-act="close"]').click();
    await page.locator('.sidebar [data-nav="library"]').click();
    await page.locator('#library-screen [data-act="library-menu"]').click();
    await sheet.getByRole("button", { name: "备份与恢复", exact: true }).click();
    const bundlePending = page.waitForEvent("download");
    await sheet.getByRole("button", { name: "导出完整资料包", exact: true }).click();
    const bundleDownload = await bundlePending;
    assert.match(bundleDownload.suggestedFilename(), /\.sager\.bundle$/);
    const bundleBytes = await readFile(await bundleDownload.path());
    const bundleInfo = await page.evaluate(encoded => {
      const binary = atob(encoded);
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      const entries = window.fflate.unzipSync(bytes);
      const manifest = JSON.parse(new TextDecoder().decode(entries["manifest.json"]));
      return {
        format: manifest.format,
        version: manifest.version,
        assets: manifest.assets.map(asset => ({ sha256: asset.sha256, path: asset.path })),
        members: Object.keys(entries),
      };
    }, bundleBytes.toString("base64"));
    assert.equal(bundleInfo.format, "sagernote.bundle");
    assert.equal(bundleInfo.version, 1);
    assert.equal(bundleInfo.assets.length, 1, "The desktop bundle should include the imported local attachment.");
    assert.ok(bundleInfo.members.includes(`assets/${bundleInfo.assets[0].sha256}`), "The attachment bytes should be included in the archive.");

    async function previewRestore() {
      await sheet.locator('[data-act="library-checkpoint"]').first().waitFor({ state: "visible" });
      const restoreFile = sheet.locator('#library-restore-form input[name="file"]');
      await restoreFile.setInputFiles({
        name: "desktop-roundtrip.sager.bundle",
        mimeType: "application/zip",
        buffer: bundleBytes,
      });
      const selected = await restoreFile.evaluate(input => ({ count: input.files?.length, name: input.files?.[0]?.name, size: input.files?.[0]?.size }));
      assert.equal(selected.count, 1, `The desktop restore picker should contain the bundle: ${JSON.stringify(selected)}`);
      await sheet.getByRole("button", { name: "预览恢复", exact: true }).click();
      await sheet.getByRole("button", { name: "恢复到新文件夹", exact: true }).waitFor({ state: "visible" });
      const preview = await sheet.innerText();
      assert.match(preview, /恢复到新文件夹/, `The desktop bundle should produce a restore preview: ${preview}`);
    }
    await previewRestore();
    await sheet.locator('[data-act="close"]').click();
    await page.locator("#library-search").fill("desktop-bundle-fixture.txt");
    const preserved = await page.locator("#library-items").innerText();
    assert.equal(await page.locator('#library-items .library-item[data-act="library-open"]').count(), 1,
      `Cancel should leave one original library entry: ${preserved}`);
    await page.locator("#library-search").fill("");
    await page.locator('#library-screen [data-act="library-menu"]').click();
    await sheet.getByRole("button", { name: "备份与恢复", exact: true }).click();
    await previewRestore();
    await sheet.getByRole("button", { name: "恢复到新文件夹", exact: true }).click();
    await page.waitForFunction(() => document.querySelector(".storage-label")?.textContent === "已保存到本机画板");
    await page.locator("#library-search").fill("desktop-bundle-fixture.txt");
    await page.waitForFunction(() => document.querySelectorAll('#library-items .library-item[data-act="library-open"]').length === 2);

    const sqlite = new DatabaseSync(db, { readOnly: true });
    let saved;
    try {
      saved = JSON.parse(sqlite.prepare("SELECT document FROM snapshot WHERE id=1").get().document);
    } finally {
      sqlite.close();
    }
    const refs = Object.values(saved.boards).flatMap(board => Object.values(board.assets || {}))
      .filter(asset => asset.storage === "sidecar");
    assert.equal(refs.length, 2, "The original and restored attachment references should both persist locally.");
    assert.equal(new Set(refs.map(asset => asset.sha256)).size, 1, "Identical restored attachments should share their content hash.");
    assert.deepEqual(await readFile(path.join(`${db}.assets`, refs[0].sha256)), attachment,
      "The confirmed desktop restore should retain the original attachment bytes.");
    console.log(`PASS ${platform} desktop layout and bundle flow: ${sizes.map(([width, height]) => `${width}×${height}`).join(", ")}, centered menus, split Markdown preview, editor indentation, 125% scale, reduced motion, native search shortcut, bundle export, cancel safety, restore, and sidecar attachment integrity`);
    await context.close();
  } finally {
    await browser.close();
  }
} finally {
  if (child.pid && child.exitCode === null && child.signalCode === null) {
    await new Promise((resolve) => {
      const timeout = setTimeout(resolve, 5000);
      child.once("close", () => {
        clearTimeout(timeout);
        resolve();
      });
      child.kill();
    });
  }
  lines.close();
  const temp = path.resolve(os.tmpdir());
  const target = path.resolve(tempRoot);
  if (!target.startsWith(`${temp}${path.sep}`)) throw new Error("Refusing to remove a desktop layout database outside the system temp directory.");
  await rm(target, { recursive: true, force: true });
}

