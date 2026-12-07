import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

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
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      deviceScaleFactor: 1.25,
      reducedMotion: "reduce",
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
    const body = page.locator("#edit-body");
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
    console.log(`PASS ${platform} desktop layout: ${sizes.map(([width, height]) => `${width}×${height}`).join(", ")}, centered menus, split Markdown preview, editor indentation, 125% scale, reduced motion, and native search shortcut`);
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
