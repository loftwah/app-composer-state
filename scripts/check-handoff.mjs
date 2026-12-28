// Pass a fresh Playwright page on the synthetic app. Never run with an existing profile.
// The browser context owns all downloads and local storage. Close it after the replay.
import assert from "node:assert/strict";
export async function checkHandoff(page) {
  assert.equal(
    await page.evaluate(
      () => localStorage.getItem("portable-state:synthetic:v1") === null,
    ),
    true,
    "Use an isolated browser context without an existing saved copy",
  );
  const q = (id) => page.locator("#" + id);
  const phrase = "fictional-only one two three";
  const memories = q("memories input");
  const save = async (kind) => {
    await q("passphrase").fill(phrase);
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      q(kind).click(),
    ]);
    await q("lock").waitFor();
    return file;
  };
  const reopen = async () => {
    await q("passphrase").fill(phrase);
    await q("unlock").click();
    await memories.first().waitFor();
  };
  await q("fixture").click();
  assert(await q("empty-art").isHidden());
  assert.match(await q("profile-state").textContent(), /4 memories, 0 notes/);
  await q("remember").check();
  const full = await save("encrypt");
  const expected = await q("memories strong").nth(1).textContent();
  await memories.nth(1).check();
  await q("consent").check();
  await q("filter").fill(expected);
  assert(await memories.nth(1).isVisible());
  await q("filter").fill("no-match-xyz-9876");
  assert.equal(await q("memories .memory:visible").count(), 1);
  assert(await memories.nth(1).isVisible());
  assert.match(await q("matches").textContent(), /No matches.*stay visible/);
  assert(await q("consent").isChecked());
  await q("show-all").click();
  assert.equal(await q("memories .memory:visible").count(), 4);
  await page.locator(".checkpoint-details summary").click();
  await q("checkpoint").fill("Fictional museum workshop note.");
  await q("checkpoint-save").click();
  assert(await memories.nth(1).isChecked());
  assert(!(await q("consent").isChecked()));
  assert(await q("copy").isDisabled());
  assert(await q("encrypt-selection").isDisabled());
  assert.match(await q("selection-state").textContent(), /1 of 4 selected/);
  assert.match(await q("profile-state").textContent(), /4 memories, 1 note/);
  if (process.env.CAPTURE_CARRY)
    await page.locator(".file-map").screenshot({
      path: process.env.CAPTURE_CARRY + page.viewportSize().width + "map.jpg",
    });
  await q("review-picks").click();
  assert(
    await q("selection-count").evaluate((el) => el === document.activeElement),
  );
  assert.deepEqual(await q("included-memories li").allTextContents(), [
    expected,
  ]);
  assert.match(await q("left-out").textContent(), /3 memories.*notes/);
  const exact = JSON.parse(await q("disclosure-preview").textContent());
  assert.deepEqual(
    exact.selectedMemories.map((memory) => memory.subject),
    [expected],
  );
  assert(!JSON.stringify(exact).includes("Fictional museum workshop note."));
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  if (process.env.CAPTURE_CARRY) {
    await page.screenshot({
      path: process.env.CAPTURE_CARRY + page.viewportSize().width + ".jpg",
    });
  }
  await q("clear-selection").click();
  assert.equal(await q("memories input:checked").count(), 0);
  assert.equal(await q("included-memories li").count(), 0);
  assert(
    await memories.first().evaluate((el) => el === document.activeElement),
  );
  await memories.nth(1).check();
  await q("consent").check();
  const selection = await save("encrypt-selection");
  assert.equal(
    selection.suggestedFilename(),
    "carry-forward.selection.enc.json",
  );
  // The reviewed note is deliberately absent from the selection. Explicitly
  // discard that in-memory change in this isolated recovery exercise.
  page.once("dialog", dialog=>dialog.accept());
  await q("lock").click();
  assert(await q("empty-art").isVisible());
  assert(await q("filter-tools").isHidden());
  assert.equal(await memories.count(), 0);
  assert.equal(await q("included-memories").textContent(), "");
  await reopen();
  assert.deepEqual(await q("memories strong").allTextContents(), [expected]);
  assert.equal(await q("remember").isChecked(), false);
  assert.equal(await q("consent").isChecked(), false);
  // A locked selection must not replace or silently open the saved whole profile.
  const useSaved = page.getByRole("button", { name: "Use saved copy" });
  assert(await useSaved.isHidden());
  await q("lock").click();
  await q("passphrase").fill("fictional pending text");
  await useSaved.click();
  assert.equal(await q("passphrase").inputValue(), "");
  assert(await q("passphrase").evaluate((n) => n === document.activeElement));
  assert.equal(await memories.count(), 0);
  assert(await q("unlock").isDisabled());
  assert(await useSaved.isHidden());
  await reopen();
  assert.equal(await memories.count(), 4);
  await page.reload({ waitUntil: "domcontentloaded" });
  await reopen();
  assert.equal(await memories.count(), 4);
  await q("lock").click();
  page.once("dialog",d=>d.accept());
  await q("forget").click();
  await page.waitForFunction(()=>!document.querySelector("#import").disabled);
  assert.equal(await q("passphrase").isDisabled(), true);
  await q("import").setInputFiles(await full.path());
  await reopen();
  assert.equal(await memories.count(), 4);
  await q("lock").click();
  await q("import").setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{"),
  });
  await page.waitForFunction(() =>
    document.querySelector("#file-feedback").textContent.includes("valid"),
  );
  assert.equal(await q("passphrase").isDisabled(), true);
  await q("import").setInputFiles(await selection.path());
  await reopen();
  assert.deepEqual(await q("memories strong").allTextContents(), [expected]);
}
