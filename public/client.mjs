// Generated from checked TypeScript; edit the corresponding .ts/.mts source. MIT.
import { fictional, encryptDocument, decodeEncryptedEnvelope, decryptDocument, disclosure, reviewedCheckpoint, selectedDocument, } from "./vault.mjs";
let current = null;
let envelope = null;
let fromDevice = false;
const useSaved = document.querySelector("#use-saved");
const deviceStatus = document.getElementById("device-status");
function resetInputs() {
    input("passphrase").value = "";
    input("remember").checked = false;
    textarea("checkpoint").value = "";
}
function setDownload(value) {
    envelope = value;
    fromDevice = false;
    input("import").value = "";
}
let busy = false, savedCopy = false;
const key = "portable-state:synthetic:v1";
let lastSeenCopy = null;
function copyIsCurrent() {
    if (localStorage.getItem(key) === lastSeenCopy)
        return true;
    showMessage("Another tab changed the saved copy. Keep your download and reload before replacing or removing that copy.", "file");
    return false;
}
function $(id) {
    const element = document.getElementById(id);
    if (!element)
        throw Error("Missing interface element: " + id);
    return element;
}
function input(id) {
    const element = $(id);
    if (!(element instanceof HTMLInputElement))
        throw Error("Expected input: " + id);
    return element;
}
function button(id) {
    const element = $(id);
    if (!(element instanceof HTMLButtonElement))
        throw Error("Expected button: " + id);
    return element;
}
function textarea(id) {
    const element = $(id);
    if (!(element instanceof HTMLTextAreaElement))
        throw Error("Expected textarea: " + id);
    return element;
}
const selected = () => [
    ...document.querySelectorAll("#memories input:checked"),
].map((c) => c.value);
function showMessage(value, scope) {
    const text = value instanceof Error ? value.message : String(value);
    $("message").textContent = text;
    if (scope)
        $(scope + "-feedback").textContent = text;
}
function syncControls() {
    const count = selected().length, phrase = input("passphrase").value;
    button("fixture").disabled = busy;
    button("lock").disabled = busy || !current;
    input("passphrase").disabled = busy || (!current && !envelope);
    input("remember").disabled = busy || !current;
    input("import").disabled = busy;
    button("unlock").disabled = busy || !envelope || phrase.length < 16;
    button("encrypt").disabled = busy || !current || phrase.length < 16;
    button("forget").disabled = busy || !savedCopy;
    if (useSaved) {
        useSaved.hidden = !savedCopy || fromDevice || Boolean(current);
        useSaved.disabled = busy;
    }
    if (deviceStatus)
        deviceStatus.textContent = !savedCopy
            ? "To keep a copy here, choose the device option before downloading the whole profile."
            : fromDevice
                ? "The saved copy is selected for reopening. Removing it leaves your downloads and open profile alone."
                : current
                    ? "Close this profile to switch to the saved copy. Removing the copy leaves the open profile alone."
                    : "Use the saved copy instead of a file. Removing it leaves your downloads alone.";
    button("clear-selection").disabled = busy || !count;
    input("consent").disabled = busy || !current || !count;
    const approved = Boolean(current && count && input("consent").checked);
    $("file-map").hidden = false;
    $("selection-target").setAttribute("href", !current ? "#fixture" : count ? "#selection-count" : "#choose-memories");
    $("profile-target").setAttribute("href", current ? "#passphrase" : "#fixture");
    $("selection-state").textContent = !count
        ? "Choose memories to share."
        : count +
            " of " +
            current?.memories.length +
            (approved
                ? " reviewed. Notes stay out."
                : " selected. Review before sharing.");
    $("profile-state").textContent = current
        ? current.memories.length +
            (current.memories.length === 1 ? " memory" : " memories") +
            ", " +
            current.checkpoints.length +
            (current.checkpoints.length === 1 ? " note." : " notes.")
        : "Open a profile first.";
    $("reopen-state").textContent = !envelope
        ? "Choose an encrypted file."
        : fromDevice
            ? "Use the saved copy’s passphrase."
            : "Enter the file’s passphrase.";
    $("file-target").setAttribute("href", envelope ? "#passphrase" : "#import");
    button("copy").disabled = busy || !approved;
    button("select-text").disabled = busy || !approved;
    if (!approved)
        button("select-text").hidden = true;
    button("encrypt-selection").disabled =
        busy || !approved || phrase.length < 16;
    textarea("checkpoint").disabled = busy || !current;
    button("checkpoint-save").disabled =
        busy || !current || !textarea("checkpoint").value.trim();
    for (const input of document.querySelectorAll("#memories input"))
        input.disabled = busy;
}
function preview() {
    const ids = selected();
    $("selection-count").textContent = ids.length
        ? `${ids.length} ${ids.length === 1 ? "memory" : "memories"} selected`
        : "No memories selected";
    $("selection-help").textContent = ids.length
        ? "Review the memories and profile details for your handoff."
        : "The exact text you approve appears here.";
    const handoff = current && ids.length ? disclosure(current, ids) : null;
    $("disclosure-preview").textContent = handoff
        ? JSON.stringify(handoff, null, 2)
        : "Your selection will appear here.";
    $("selection-summary").hidden = !handoff;
    $("review-picks").hidden = !handoff;
    $("included-memories").replaceChildren();
    $("left-out").textContent = "";
    if (handoff && current) {
        for (const memory of handoff.selectedMemories) {
            const item = document.createElement("li");
            item.textContent = memory.subject;
            $("included-memories").append(item);
        }
        const excluded = current.memories.length - handoff.selectedMemories.length;
        const omitted = [
            excluded && (excluded === 1 ? "1 memory" : excluded + " memories"),
            current.perspectives.length && "other perspectives",
            current.checkpoints.length && "notes",
        ].filter((part) => typeof part === "string");
        $("left-out").textContent = omitted.length
            ? "This selection leaves out " +
                new Intl.ListFormat("en-AU").format(omitted) +
                "."
            : "Every memory in this profile is selected.";
        $("review-picks").textContent = "Review selection (" + ids.length + ")";
    }
    input("consent").checked = false;
    $("share-feedback").textContent =
        "The encrypted file and passphrase are never included.";
    syncControls();
}
function filterMemories() {
    const query = input("filter").value.trim().toLowerCase();
    let matches = 0, pinned = 0;
    for (const label of document.querySelectorAll("#memories .memory")) {
        const match = Array.from(label.querySelectorAll("strong,p,small")).some((node) => node.textContent?.toLowerCase().includes(query));
        const checked = label.querySelector("input").checked;
        if (!match && !checked && label.contains(document.activeElement))
            input("filter").focus();
        label.hidden = !match && !checked;
        if (match)
            matches++;
        else if (checked)
            pinned++;
    }
    button("show-all").disabled = !input("filter").value;
    $("matches").textContent = !query
        ? ""
        : (matches === 0
            ? "No matches."
            : matches === 1
                ? "1 match."
                : matches + " matches.") +
            (pinned ? " Selected memories stay visible." : "");
}
function clearFilter() {
    input("filter").value = "";
    filterMemories();
}
input("filter").oninput = filterMemories;
button("show-all").onclick = () => {
    clearFilter();
    input("filter").focus();
};
$("memories").onchange = () => {
    filterMemories();
    preview();
};
input("passphrase").oninput = syncControls;
textarea("checkpoint").oninput = syncControls;
input("consent").onchange = () => {
    if (!input("consent").checked && !button("select-text").hidden) {
        const selection = window.getSelection();
        if (selection?.anchorNode &&
            $("disclosure-preview").contains(selection.anchorNode))
            selection.removeAllRanges();
        showMessage("Review the selection again before sharing.", "share");
    }
    syncControls();
};
button("clear-selection").onclick = () => {
    const checks = document.querySelectorAll("#memories input");
    for (const check of checks)
        check.checked = false;
    clearFilter();
    preview();
    checks[0]?.focus();
};
function render(retained = []) {
    $("empty-art").hidden = Boolean(current);
    $("filter-tools").hidden = !current || current.memories.length < 2;
    clearFilter();
    const perspectives = $("perspective-details");
    perspectives.hidden = current !== null && current.perspectives.length === 0;
    if (perspectives.hidden)
        perspectives.open = false;
    for (const id of ["memories", "perspectives", "checkpoints"])
        $(id).replaceChildren();
    $("profile-title").textContent = current?.profile.name ?? "Start with Mira.";
    $("identity").textContent = current
        ? current.profile.identity ||
            "This file contains a selection from Mira’s profile."
        : "Open the example to read Mira’s fictional memories.";
    if (!current) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent =
            "Open Mira’s example above, or reopen a saved example file below.";
        $("memories").append(empty);
        const hint = document.createElement("p");
        hint.textContent =
            "Open the example to read the teacher, visitor and archivist’s views.";
        $("perspectives").append(hint);
        preview();
        return;
    }
    for (const m of current.memories) {
        const label = document.createElement("label");
        label.className = "memory";
        const check = document.createElement("input");
        check.type = "checkbox";
        check.value = m.id;
        check.checked = retained.includes(m.id);
        const content = document.createElement("span"), title = document.createElement("strong"), text = document.createElement("p"), source = document.createElement("small");
        title.textContent = m.subject;
        text.textContent = m.text;
        source.textContent =
            m.source +
                " · " +
                (m.confidence === "open" ? "Still undecided" : "Invented detail");
        content.append(title, text, source);
        label.append(check, content);
        $("memories").append(label);
    }
    for (const p of current.perspectives) {
        const el = document.createElement("p"), name = document.createElement("strong");
        name.textContent = p.role + ". ";
        el.append(name, document.createTextNode(p.view));
        $("perspectives").append(el);
    }
    for (const p of current.checkpoints) {
        const el = document.createElement("p");
        el.textContent = "Reviewed here: " + p.text;
        $("checkpoints").append(el);
    }
    preview();
}
async function bounded(action, scope = "file") {
    if (busy)
        return;
    busy = true;
    syncControls();
    $("main").setAttribute("aria-busy", "true");
    showMessage(scope === "share"
        ? "Copying your reviewed selection…"
        : "Working in this browser…", scope);
    try {
        await action();
    }
    catch (e) {
        showMessage(e, scope);
        if (document.activeElement === document.body)
            $(scope + "-feedback").focus();
    }
    finally {
        busy = false;
        $("main").removeAttribute("aria-busy");
        syncControls();
    }
}
button("fixture").onclick = () => {
    current = structuredClone(fictional);
    resetInputs();
    render();
    showMessage("Mira’s example is open. Choose a memory below; nothing has been shared.");
};
button("lock").onclick = () => {
    current = null;
    resetInputs();
    render();
    input("import").value = "";
    showMessage(envelope
        ? "Profile closed. Enter the passphrase to reopen the encrypted file. Browser memory erasure cannot be guaranteed."
        : "Profile closed. Open the example again or choose an encrypted file. Browser memory erasure cannot be guaranteed.", "file");
    button("fixture").focus();
};
function downloadEncrypted(value, filename) {
    const blob = new Blob([JSON.stringify(value, null, 2)], {
        type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    input("passphrase").value = "";
}
button("encrypt").onclick = () => bounded(async () => {
    if (!current)
        throw new Error("Open Mira’s example first.");
    setDownload(await encryptDocument(current, input("passphrase").value));
    downloadEncrypted(envelope, "carry-forward.state.enc.json");
    if (input("remember").checked) {
        try {
            if (!copyIsCurrent())
                return;
            const encoded = JSON.stringify(envelope);
            localStorage.setItem(key, encoded);
            lastSeenCopy = encoded;
            savedCopy = true;
            fromDevice = true;
        }
        catch {
            showMessage("The encrypted file was downloaded, but this browser could not keep a saved copy. Keep the download and its passphrase separately.", "file");
            return;
        }
    }
    showMessage("Encrypted file downloaded. Keep the passphrase separately. Close the profile, then try reopening your file.", "file");
});
button("encrypt-selection").onclick = () => bounded(async () => {
    if (!current || !input("consent").checked)
        throw new Error("Review and approve your selection first.");
    const document = selectedDocument(current, selected());
    const exported = await encryptDocument(document, input("passphrase").value);
    setDownload(exported);
    downloadEncrypted(exported, "carry-forward.selection.enc.json");
    input("consent").checked = false;
    showMessage("Encrypted selection downloaded. Reopen it below with the same passphrase.", "file");
});
input("import").onchange = () => bounded(async () => {
    const f = input("import").files?.[0];
    if (!f)
        return;
    // A rejected replacement must never silently reopen the previous file.
    envelope = null;
    fromDevice = false;
    input("passphrase").value = "";
    if (f.size > 200000)
        throw new Error("Choose an encrypted example file smaller than 200 KB.");
    const text = await f.text();
    let imported;
    try {
        imported = JSON.parse(text);
    }
    catch {
        throw new Error("Choose a valid Carry / forward encrypted JSON file.");
    }
    decodeEncryptedEnvelope(imported);
    envelope = imported;
    current = null;
    resetInputs();
    render();
    showMessage("File opened in this browser. Enter its original passphrase, then choose Reopen encrypted profile. Nothing was uploaded.", "file");
});
button("unlock").onclick = () => bounded(async () => {
    if (!envelope)
        throw new Error("Choose an encrypted example file first.");
    current = await decryptDocument(envelope, input("passphrase").value);
    resetInputs();
    render();
    showMessage(`${current.profile.name}’s profile is open again. Choose memories above to copy; nothing has been shared.`, "file");
});
button("forget").onclick = () => {
    try {
        if (!copyIsCurrent())
            return;
        localStorage.removeItem(key);
        lastSeenCopy = null;
        savedCopy = false;
        input("remember").checked = false;
        if (fromDevice) {
            envelope = null;
            fromDevice = false;
            input("passphrase").value = "";
        }
        syncControls();
        showMessage("Saved copy removed from this device. Your open profile and downloaded files are unchanged.", "file");
    }
    catch {
        showMessage("This browser could not remove the saved copy. Check its storage settings and try again.", "file");
    }
};
button("copy").onclick = () => bounded(async () => {
    if (!current || !input("consent").checked || !selected().length)
        throw new Error("Select a memory and approve the exact text before copying.");
    const text = JSON.stringify(disclosure(current, selected()), null, 2);
    try {
        await navigator.clipboard.writeText(text);
    }
    catch {
        button("select-text").hidden = false;
        throw new Error("This browser couldn’t copy the selection. Choose Select reviewed text, then use your browser’s Copy command.");
    }
    input("consent").checked = false;
    showMessage("Selection copied. Paste it into an assistant if you want to share it. No passphrase, encrypted file or unselected memories are included.", "share");
}, "share");
button("select-text").onclick = () => {
    if (busy || !current || !input("consent").checked || !selected().length)
        return;
    const preview = $("disclosure-preview");
    const selection = window.getSelection();
    if (!selection)
        return;
    preview.focus();
    const range = document.createRange();
    range.selectNodeContents(preview);
    selection.removeAllRanges();
    selection.addRange(range);
    showMessage("Reviewed text selected. Use your browser’s Copy command.", "share");
};
button("checkpoint-save").onclick = () => {
    try {
        if (!current)
            throw new Error("Open Mira’s example first.");
        current = reviewedCheckpoint(current, textarea("checkpoint").value);
        textarea("checkpoint").value = "";
        // Retain the picks, never the previous approval.
        render(selected());
        showMessage("Note added to the open profile. Encrypt and download again to keep it.", "file");
    }
    catch (e) {
        showMessage(e, "file");
    }
};
function chooseSavedCopy() {
    try {
        const saved = localStorage.getItem(key);
        lastSeenCopy = saved;
        savedCopy = Boolean(saved);
        if (!saved) {
            if (useSaved && !useSaved.hidden)
                showMessage("There is no longer a saved copy in this browser. Choose a downloaded file instead.", "file");
            return false;
        }
        const parsed = JSON.parse(saved);
        decodeEncryptedEnvelope(parsed);
        envelope = parsed;
        fromDevice = true;
        input("import").value = "";
        resetInputs();
        showMessage("An encrypted copy is saved on this device. Enter its passphrase to reopen it.", "file");
        return true;
    }
    catch {
        showMessage("The saved copy could not be read. It has not been changed. You can choose a downloaded file instead.", "file");
        return false;
    }
}
if (useSaved)
    useSaved.onclick = () => {
        if (busy || current || fromDevice)
            return;
        const ready = chooseSavedCopy();
        syncControls();
        if (ready)
            input("passphrase").focus();
        else
            $("file-feedback").focus();
    };
chooseSavedCopy();
render();
