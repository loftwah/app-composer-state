import assert from "node:assert/strict";
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const origin = new URL(process.argv[2] || "http://localhost:4498").origin;
for (const [engine, width] of [
  [chromium, 1440],
  [webkit, 390],
  [chromium, 320],
]) {
  const browser = await engine.launch();
  const options = {
    viewport: { width, height: 844 },
    reducedMotion: "reduce",
    hasTouch: width < 500,
    isMobile: width < 500,
  };
  const page = await browser.newPage({
    ...options,
    ...(process.env.CAPTURE_CARRY
      ? {
          recordVideo: {
            dir: process.env.CAPTURE_CARRY,
            size: options.viewport,
          },
        }
      : {}),
  });
  page.setDefaultTimeout(6000);
  const q = (id) => page.locator("#" + id);
  const phrase = "fictional workshop relay example";
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    // A local stub exercises both clipboard outcomes without touching the user's clipboard.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text) => {
            if (!window.allowCopy)
              throw new DOMException("Denied", "NotAllowedError");
            window.copied = text;
          },
        },
      });
    });
    await page.goto(origin + "/?vitals=1");
    const build = await (await page.request.get(origin + "/build.json")).json();
    assert.equal(build.syntheticOnly, true);
    await page.evaluate(() => document.fonts.ready);
    const top = () =>
      q("fixture").evaluate((n) => n.getBoundingClientRect().top + scrollY);
    const before = await top();
    await page.getByRole("button", { name: "Solid", exact: true }).click();
    assert(Math.abs(before - (await top())) < 2);
    assert.equal(
      await page
        .locator(".vault-opening-actions")
        .evaluate((n) => getComputedStyle(n).backdropFilter || "none"),
      "none",
    );
    const writes = [];
    page.on("request", (r) => {
      if (
        !["GET", "HEAD"].includes(r.method()) ||
        ["fetch", "xhr", "websocket"].includes(r.resourceType())
      )
        writes.push(r.resourceType());
    });
    await q("fixture").click();
    await q("memories input").first().check();
    await q("consent").check();
    const preview = await q("disclosure-preview").textContent();
    await q("copy").click();
    await q("select-text").waitFor();
    if (width < 500) await q("select-text").tap();
    else {
      await q("select-text").focus();
      await page.keyboard.press("Enter");
    }
    assert.equal(await page.evaluate(() => getSelection().toString()), preview);
    await q("consent").uncheck();
    assert.equal(await page.evaluate(() => getSelection().toString()), "");
    assert(await q("select-text").isHidden());
    await q("consent").check();
    await page.evaluate(() => (window.allowCopy = true));
    await q("copy").click();
    assert.equal(await page.evaluate(() => window.copied), preview);
    assert(!(await q("consent").isChecked()));
    for (const [opener, dialog] of [
      ["[data-open-apps]", "#app-navigation"],
      [".performance-open", ".performance-view"],
    ]) {
      await page.locator(opener).click();
      const overlay = page.locator(dialog);
      await overlay.waitFor();
      assert.match(
        await overlay.evaluate(
          (n) => getComputedStyle(n, "::backdrop").backgroundColor,
        ),
        /^rgb\(/,
      );
      await page.keyboard.press("Escape");
      await page.locator(opener + ":focus").waitFor();
    }
    await q("consent").check();
    await q("passphrase").fill(phrase);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      q("encrypt-selection").click(),
    ]);
    const clean = await browser.newPage(options);
    clean.setDefaultTimeout(7000);
    await clean.goto(origin);
    await clean.locator("#import").setInputFiles(await download.path());
    await clean.locator("#passphrase").fill("wrong fictional phrase");
    await clean.locator("#unlock").click();
    await clean.locator("#main:not([aria-busy])").waitFor();
    assert.equal(await clean.locator("#memories input").count(), 0);
    await clean.locator("#passphrase").fill(phrase);
    await clean.locator("#unlock").click();
    await clean.locator("#memories input").waitFor();
    assert.deepEqual(
      await clean.locator("#memories strong").allTextContents(),
      [JSON.parse(preview).selectedMemories[0].subject],
    );
    await clean.locator("#lock").click();
    assert.equal(await clean.locator("#memories input").count(), 0);
    assert.equal(await clean.locator("#import").inputValue(), "");
    assert.match(
      await clean.locator("#file-feedback").textContent(),
      /^Profile closed/,
    );
    await clean.close();
    await q("lock").click();
    assert.equal(await q("included-memories li").count(), 0);
    assert.deepEqual(writes, []);
    assert.deepEqual(errors, []);
    console.log(
      width,
      build.commit,
      "reviewed copy, denial, dialogs, fresh encrypted subset, wrong phrase, relock passed",
    );
  } finally {
    await page.close();
    if (page.video())
      await page
        .video()
        .saveAs(process.env.CAPTURE_CARRY + "/" + width + ".webm");
    await browser.close();
  }
}
