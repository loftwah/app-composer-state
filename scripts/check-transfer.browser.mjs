// Run against local cf dev or the independent synthetic origin only.
// Two fresh contexts transfer actual encrypted download bytes while offline.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const { chromium, webkit } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
const base = new URL(process.argv[2] || "http://localhost:4498");
assert(
  ["localhost", "127.0.0.1"].includes(base.hostname) ||
    base.origin === "https://ai.loftwah.com",
);
const left = await chromium.launch(),
  right = await webkit.launch();
const errors = [],
  network = [],
  logs = [];
async function create(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    hasTouch: width < 500,
    serviceWorkers: "block",
    extraHTTPHeaders: { "X-Composer-Verification": "1" },
  });
  page.setDefaultTimeout(6000);
  await page.routeWebSocket("**/*", () => {});
  await page.route("**/*", (r) => {
    const req = r.request();
    network.push([req.method(), req.url(), req.postData()]);
    return req.method() === "GET" && new URL(req.url()).origin === base.origin
      ? r.continue()
      : r.abort();
  });
  page.on("pageerror", (e) => errors.push(e.name));
  page.on("console", (m) => logs.push(m.text()));
  const identity = await (
    await page.request.get(base.origin + "/build.json")
  ).json();
  assert.equal(identity.syntheticOnly, true);
  const response = await page.goto(base.origin);
  assert.match(
    response.headers()["content-security-policy"],
    /connect-src 'none'/,
  );
  await page.locator("#fixture:enabled").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.context().setOffline(true);
  return page;
}
async function download(p, id) {
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    p.click("#" + id),
  ]);
  assert.equal(file.suggestedFilename(), "carry-transfer.state.enc.json");
  const raw = readFileSync(await file.path(), "utf8");
  assert.equal(raw, JSON.stringify(JSON.parse(raw)));
  return raw;
}
async function open(p, raw, secret) {
  await p.setInputFiles("#import", {
    name: "carry-transfer.state.enc.json",
    mimeType: "application/json",
    buffer: Buffer.from(raw),
  });
  await p.waitForSelector("#import:enabled");
  await p.fill("#passphrase", secret);
  await p.click("#unlock");
  await p.waitForSelector("#import:enabled");
}
async function frame(p, stage) {
  assert(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  if (process.env.CAPTURE_CARRY)
    await p.screenshot({
      path: process.env.CAPTURE_CARRY + "/transfer-" + stage + ".png",
    });
}
try {
  const a = await create(left, 1440),
    b = await create(right, 390);
  const initial = network.length;
  await a.locator("#more-examples summary").press("Enter");
  await a.locator("#long-example").press("Enter");
  assert.equal(await a.locator("#memories .memory").count(), 18);
  await a.fill("#filter", "maps");
  assert.equal(await a.locator("#memories .memory:visible").count(), 3);
  await a.locator("#private-pages summary").click();
  await a.locator("#private-list p").first().waitFor();
  const markers = await a.locator("#private-list p").allTextContents();
  assert.equal(markers.length, 6);
  await a.locator("#private-pages summary").click();
  await a.locator("#private-list p").first().waitFor({ state: "detached" });
  await a.check('#memories input[value="year-7"]');
  await a.check('#memories input[value="year-8"]');
  assert.equal(
    JSON.parse(await a.textContent("#disclosure-preview")).selectedMemories
      .length,
    2,
  );
  await frame(a, "history");
  await a.click("#generate");
  await a.click("#reveal");
  const phrase = await a.inputValue("#passphrase");
  assert.equal(phrase.length, 32);
  await a.click("#reveal");
  await a.click("#transfer-panel summary");
  await frame(a, "prepare");
  const first = await download(a, "transfer"),
    file = JSON.parse(first);
  assert.equal(file.revision, 1);
  assert.equal(await a.inputValue("#passphrase"), "");
  assert((await download(a, "transfer-backup")) === first);
  a.once("dialog", (d) => d.dismiss());
  await a.click("#lock");
  assert(await a.isVisible("#long-example"));
  await a.click("#transfer-confirm");
  await a.click("#lock");
  await open(b, first, "unrelated fictional phrase");
  assert.equal(await b.locator("#memories input").count(), 0);
  await open(b, JSON.stringify({ ...file, revision: 2 }), phrase);
  assert.equal(await b.locator("#memories input").count(), 0);
  await open(b, first, phrase);
  assert.equal(await b.locator("#memories input").count(), 18);
  await b.tap("#correction summary");
  await b.selectOption("#edit-memory", "year-4");
  await b.fill("#edit-text", "The greenhouse rota now starts on Sunday.");
  await b.tap("#apply-edit");
  assert.equal(await b.locator("#memories input:checked").count(), 0);
  await b.fill("#filter", "greenhouse Sunday");
  assert.equal(await b.locator("#memories .memory:visible").count(), 1);
  await b.check('#memories input[value="year-4"]');
  const preview = await b.textContent("#disclosure-preview");
  assert.match(preview, /Sunday/);
  assert.doesNotMatch(preview, /Saturday/);
  await frame(b, "edit");
  await b.tap("#transfer-panel summary");
  await b.fill("#passphrase", phrase);
  const second = await download(b, "transfer");
  assert.equal(JSON.parse(second).slot, file.slot);
  assert.equal(JSON.parse(second).revision, 2);
  await b.tap("#transfer-confirm");
  await frame(b, "revision");
  await b.tap("#lock");
  await open(a, second, phrase);
  await a.locator("#private-pages summary").click();
  await a.locator("#private-list p").first().waitFor();
  assert.equal(await a.locator("#private-list p").count(), 7);
  assert(markers.every((m) => m.length > 0));
  const restored = await a.textContent("#private-list");
  assert(markers.every((m) => restored.includes(m)));
  assert.match(restored, /Saturday/);
  await a.locator("#private-pages summary").click();
  await open(a, JSON.stringify({ ...file, slot: "0".repeat(32) }), phrase);
  assert.match(await a.textContent("#memories"), /Sunday/);
  a.once("dialog", (d) => d.dismiss());
  await open(a, first, phrase);
  assert.match(await a.textContent("#memories"), /Sunday/);
  await a.click("#lock");
  await a.click("#shop-example");
  assert.equal(await a.locator("#memories input").count(), 2);
  await a.locator("#memories input").first().check();
  assert.doesNotMatch(
    await a.textContent("#disclosure-preview"),
    /Mira|Thimble/,
  );
  await a.click("#lock");
  for (const page of [a, b]) {
    const snapshot = await page.evaluate(async () => [
      location.href,
      document.body.textContent,
      JSON.stringify(localStorage),
      JSON.stringify(sessionStorage),
      await caches.keys(),
      indexedDB.databases ? await indexedDB.databases() : [],
    ]);
    const inspected = JSON.stringify([
      snapshot,
      first,
      second,
      preview,
      logs,
      network,
    ]);
    for (const token of [phrase, ...markers.map((m) => m.split(" ").at(-1))])
      assert(!inspected.includes(token));
    assert(!JSON.stringify(snapshot).includes("greenhouse rota now"));
  }
  assert.equal(network.length, initial);
  assert.deepEqual(errors, []);
  console.log(
    "Fictional transfer passed. Offline Chromium 1440 → WebKit 390 → Chromium, revision 1 → 2, six private markers restored. No interaction requests.",
  );
} finally {
  await Promise.all([left.close(), right.close()]);
}
