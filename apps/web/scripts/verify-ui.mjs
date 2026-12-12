// Run against the local web dev server. Only synthetic inputs are used.
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:5173/");
assert(
  base.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname),
  "Use a local HTTP dev server",
);
const dir = await mkdtemp(join(tmpdir(), "fileconcat-ui-"));
console.log("Screenshots", dir);
const files = ["First sample sentence.", "Second sample sentence."].map((text, i) => ({
  name: `sample-${i}.txt`,
  mimeType: "text/plain",
  buffer: Buffer.from(text),
}));

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || chromium.executablePath(),
});
try {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1280, height: 900 },
  ]) {
    const page = await browser.newPage({ viewport, serviceWorkers: "block" });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort(),
    );

    async function tabTo(control) {
      await control.waitFor();
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press("Tab");
        if (await control.evaluate((el) => el === document.activeElement)) return;
      }
      assert.fail(`Keyboard could not reach ${control}`);
    }

    async function capture(state) {
      await page.evaluate(() => document.fonts.ready);
      const label = `${viewport.width}-${state}`;
      await page.screenshot({ path: join(dir, `${label}.png`), animations: "disabled" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert(overflow <= 0, `${label} overflows by ${overflow}px`);
    }

    const response = await page.goto(base.href, { waitUntil: "networkidle" });
    assert(response.ok(), `HTTP ${response.status()}`);
    const browse = page.getByRole("button", { name: /^(Choose|Browse) files$/ });
    await tabTo(browse);
    await capture("intake");
    const chooser = page.waitForEvent("filechooser");
    await page.keyboard.press("Enter");
    await (await chooser).setFiles(files);

    const download = page.getByRole("button", { name: /^Download$/ });
    await tabTo(download);
    await capture("result");
    const saved = page.waitForEvent("download");
    await page.keyboard.press("Enter");
    const bundle = await readFile(await (await saved).path(), "utf8");
    for (const file of files) {
      assert(bundle.includes(file.name) && bundle.includes(file.buffer.toString()), file.name);
    }
    assert.deepEqual(errors, []);
    console.log(viewport.width, "passed");
    await page.close();
  }
} finally {
  await browser.close();
}
