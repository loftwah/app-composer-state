import assert from "node:assert/strict";
import { checkHandoff } from "./check-handoff.mjs";
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const base = new URL(process.argv[2] || "http://localhost:8787").origin;
for (const [engine, width, mode] of [
  [chromium, 1440, "normal"],
  [webkit, 390, "normal"],
  [chromium, 320, "forced"],
  [chromium, 390, "contrast"],
  [chromium, 390, "opaque"],
]) {
  const b = await engine.launch();
  try {
    const p = await b.newPage({
      viewport: { width, height: 844 },
      isMobile: width < 500,
      hasTouch: width < 500,
      extraHTTPHeaders: { "X-Composer-Verification": "1" },
      reducedMotion: "reduce",
      forcedColors: mode === "forced" ? "active" : "none",
      contrast: mode === "contrast" ? "more" : "no-preference",
    });
    p.setDefaultTimeout(11000);
    if (mode === "opaque")
      await (
        await p.context().newCDPSession(p)
      ).send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
      });
    const build = await (await p.request.get(base + "/build.json")).json();
    assert.equal(build.syntheticOnly, true);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base);
    const at = (s) => p.locator(s);
    const fit = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
    await at("[data-page-copy]").waitFor();
    if (mode === "opaque")
      assert(
        await p.evaluate(
          () => matchMedia("(prefers-reduced-transparency: reduce)").matches,
        ),
      );
    const material = () =>
      at(".vault-opening-actions,.public-page-share").evaluateAll((nodes) =>
        nodes.map((n) => getComputedStyle(n).backdropFilter || "none"),
      );
    if (mode !== "normal") assert.deepEqual(await material(), ["none", "none"]);
    else if (engine === chromium)
      assert((await material()).every((v) => v.includes("blur")));
    await p.getByRole("button", { name: "Solid", exact: true }).click();
    await p.reload();
    assert.deepEqual(await material(), ["none", "none"]);
    await fit();
    if (mode !== "normal") {
      await at("#fixture").click();
      await at("#memories input").first().check();
      await at("#consent").check();
      await fit();
      await at("#lock").click();
    } else {
      await checkHandoff(p);
      await at("#lock").click();
      if (width > 500) {
        await p.evaluate(() => {
          document.body.style.zoom = "2";
        });
        await fit();
      }
    }
    assert.deepEqual(errors, []);
    console.log(build.commit, width, mode, "passed");
  } finally {
    await b.close();
  }
}
