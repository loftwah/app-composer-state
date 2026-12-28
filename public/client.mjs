// Generated from checked TypeScript; edit the corresponding .ts/.mts source. MIT.
import { fictional, parseEncryptedFile, correctMemory, generateSecret, encryptTransfer, encryptDocument, decodeEncryptedEnvelope, decryptDocument, bootstrap, openRevision, parseProposal, applyProposal, reviewedCheckpoint, approvedSubset, } from "./vault.mjs";
import { yearbook, printShop } from "./yearbook.mjs";
let current = null;
let envelope = null;
let fromDevice = false;
// The selected download can change without replacing the open document.
let openedFromDevice = false;
let pendingRevision = false;
let transferBase;
let baseRevision;
let prepared;
function resetTransfer(file) {
    transferBase = file;
    baseRevision = file ? current?.revision : undefined;
    prepared = undefined;
    $("transfer-result").textContent = "";
}
function wipeSecret() {
    input("passphrase").value = "";
    input("passphrase").type = "password";
    button("reveal").textContent = "Show passphrase";
    $("generated").textContent = "";
}
const editor = $("edit-memory");
function showPrivate() {
    const list = $("private-list");
    list.replaceChildren();
    if (!current || !$("private-pages").open)
        return;
    const entries = [
        ...(current.privateNotes ?? []).map((n) => n.category + " · " + n.detail),
        ...(current.corrections ?? []).map((c) => new Date(c.changedAt).toLocaleString() +
            " · " +
            current?.memories.find((m) => m.id === c.memory)?.subject +
            " · " +
            c.original),
    ];
    for (const item of entries) {
        const row = document.createElement("p");
        row.textContent = item;
        list.append(row);
    }
}
$("private-pages").addEventListener("toggle", showPrivate);
function showCorrection() {
    const entry = current?.memories.find((m) => m.id === editor.value);
    textarea("edit-text").value = entry?.text ?? "";
    $("edit-status").textContent = "";
}
editor.onchange = showCorrection;
function canReplace() {
    return (!pendingRevision ||
        confirm("Discard the approved changes in this open profile? Cancel to encrypt the whole profile first."));
}
window.addEventListener("beforeunload", (event) => {
    if (pendingRevision) {
        event.preventDefault();
        event.returnValue = "";
    }
});
async function updateDevice(change) {
    return navigator.locks.request(key, () => {
        if (!copyIsCurrent())
            return false;
        change();
        return true;
    });
}
const useSaved = document.querySelector("#use-saved");
const deviceStatus = document.getElementById("device-status");
let review = null;
function clearReview(message = "No changes selected. The profile stays as it is.") {
    review = null;
    $("proposal-diff").replaceChildren();
    $("proposal-status").textContent = message;
    $("proposal-status").removeAttribute("data-conflict");
    button("accept-proposal").disabled = true;
}
function resetInputs() {
    textarea("proposal").value = "";
    input("provider").value = "";
    $("next-save").hidden = true;
    clearReview();
    wipeSecret();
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
const checked = (group) => Array.from(document.querySelectorAll("#" + group + " input:checked"), (el) => el.value);
const extras = () => ({
    identity: input("include-identity").checked,
    checkpoints: checked("checkpoints"),
    perspectives: checked("perspectives"),
});
const sensitive = () => Boolean(document.querySelector("#checkpoints input[data-sensitive]:checked,#perspectives input:checked"));
const approvedSelection = () => input("consent").checked &&
    (!sensitive() || input("sensitive-consent").checked);
function shareText() {
    if (!current || !selected().length)
        return "";
    return JSON.stringify(bootstrap(current, selected(), extras()), null, 2);
}
function showMessage(value, scope) {
    const text = value instanceof Error ? value.message : String(value);
    $("message").textContent = text;
    if (scope)
        $(scope + "-feedback").textContent = text;
}
function syncControls() {
    const count = selected().length, phrase = input("passphrase").value;
    button("fixture").disabled = busy;
    button("long-example").disabled = button("shop-example").disabled = busy;
    button("apply-edit").disabled =
        editor.disabled =
            textarea("edit-text").disabled =
                busy || !current;
    button("generate").disabled = busy || !current;
    button("reveal").disabled = busy || !phrase;
    const file = prepared?.file ?? transferBase;
    const changed = Boolean(current &&
        (!file || (prepared?.revision ?? baseRevision) !== current.revision));
    button("transfer").disabled =
        busy || !current || !changed || !!prepared || phrase.length < 16;
    button("transfer-backup").disabled = busy || !file;
    button("transfer-confirm").disabled = busy;
    button("transfer-confirm").hidden = !prepared;
    $("transfer-state").textContent = !current
        ? "Open a fictional profile first"
        : file
            ? "File " +
                file.slot.slice(0, 8) +
                " · revision " +
                file.revision +
                (prepared
                    ? " · confirm your download"
                    : changed
                        ? " · edits pending"
                        : " · ready to back up")
            : "Start a new transfer";
    button("transfer").textContent = transferBase
        ? "Download revision " + (transferBase.revision + 1)
        : "Download transfer";
    button("transfer-backup").textContent =
        changed && file
            ? "Back up revision " + file.revision + " without new edits"
            : "Download identical backup";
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
    button("clear-selection").disabled = busy || !current;
    button("inspect-proposal").disabled =
        busy ||
            !current ||
            !input("provider").value.trim() ||
            !textarea("proposal").value.trim();
    button("discard-proposal").disabled = busy;
    button("accept-proposal").disabled =
        busy || !review || !checked("proposal-diff").length;
    input("provider").disabled =
        textarea("proposal").disabled =
            input("include-identity").disabled =
                busy || !current;
    input("sensitive-consent").disabled = busy || !count || !sensitive();
    input("consent").disabled = busy || !current || !count;
    const approved = Boolean(current && count && approvedSelection());
    $("file-map").hidden = false;
    $("selection-target").setAttribute("href", !current ? "#fixture" : count ? "#selection-count" : "#choose-memories");
    $("profile-target").setAttribute("href", current ? "#passphrase" : "#fixture");
    $("selection-state").textContent = !count
        ? "Choose memories to share."
        : count +
            " of " +
            current?.memories.length +
            (approved
                ? " reviewed. Check the preview for extras."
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
    for (const input of document.querySelectorAll("#memories input, #perspectives input, #checkpoints input, #proposal-diff input"))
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
    const picks = extras();
    $("sensitive-warning").hidden = !sensitive();
    input("sensitive-consent").checked = false;
    const handoff = current && ids.length ? bootstrap(current, ids, picks) : null;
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
        for (const label of [
            ...(picks.identity ? ["Role and background"] : []),
            ...handoff.perspectives.map((p) => p.role),
            ...handoff.reviewedNotes.map((n) => "Note · " + n.source),
        ]) {
            const item = document.createElement("li");
            item.textContent = label;
            $("included-memories").append(item);
        }
        const excluded = current.memories.length - handoff.selectedMemories.length;
        const omitted = [
            excluded && (excluded === 1 ? "1 memory" : excluded + " memories"),
            !picks.identity && current.profile.identity && "background",
            current.perspectives.length > picks.perspectives.length &&
                "other perspectives",
            current.checkpoints.length > picks.checkpoints.length && "notes",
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
    const words = query.split(/\s+/);
    let matches = 0, pinned = 0;
    for (const label of document.querySelectorAll("#memories .memory")) {
        const content = Array.from(label.querySelectorAll("strong,p,small"))
            .map((node) => node.textContent?.toLowerCase())
            .join(" ");
        const match = words.every((word) => content.includes(word));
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
$("perspectives").onchange =
    $("checkpoints").onchange =
        input("include-identity").onchange =
            preview;
input("sensitive-consent").onchange = syncControls;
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
    for (const check of document.querySelectorAll("#memories input,#perspectives input,#checkpoints input,#include-identity"))
        check.checked = false;
    clearFilter();
    preview();
    checks[0]?.focus();
};
function render(retained = []) {
    $("memory-title").textContent =
        current?.profile.id === "nix-bell" ? "Nix’s memories" : "Mira’s memories";
    const count = (current?.privateNotes?.length ?? 0) + (current?.corrections?.length ?? 0);
    $("private-pages").hidden = !count;
    $("private-count").textContent =
        count +
            " private " +
            (count === 1 ? "page" : "pages") +
            " · never in a selection";
    $("private-pages").open = false;
    showPrivate();
    $("correction").hidden = !current?.memories.length;
    $("correction").open = false;
    editor.replaceChildren(...(current?.memories ?? []).map((m) => new Option(m.subject, m.id)));
    showCorrection();
    clearReview();
    $("return").hidden = !current;
    $("revision").textContent = current
        ? "Open revision " + current.revision
        : "";
    $("template").textContent = current
        ? JSON.stringify({
            format: "carry.checkpoint/1",
            baseRevision: current.revision,
            changes: [
                {
                    kind: "question",
                    source: "assistant",
                    text: current.profile.id === "nix-bell"
                        ? "Which proof needs a second look?"
                        : "Which format should Mira test first?",
                    sensitive: false,
                },
            ],
        }, null, 2)
        : "";
    $("identity-choice").hidden = !current?.profile.identity;
    input("include-identity").checked = false;
    $("note-choices").hidden = !current?.checkpoints.length;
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
            "This file contains a selection from the fictional profile."
        : "Opening the profile shares nothing.";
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
    for (const p of current.perspectives)
        $("perspectives").append(choice(p.id, p.role, p.view, "Sensitive fictional perspective · optional", true));
    for (const note of current.checkpoints) {
        const a = note.attribution;
        $("checkpoints").append(choice(note.id, a ? note.source + " · " + a.kind : "Local note", note.text, a ? provenance(a.origin, a.sensitive) : "Sensitive · locally reviewed", a?.sensitive ?? true));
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
function example(profile) {
    if (busy || !canReplace())
        return;
    openedFromDevice = pendingRevision = false;
    current = profile;
    resetTransfer();
    resetInputs();
    render();
    $("file-feedback").textContent = "";
    showMessage(profile.profile.name +
        "’s example is open. Choose a memory below. Nothing has been shared.");
    const heading = $("choose-title");
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start" });
}
button("fixture").onclick = () => example(openRevision(structuredClone(fictional)));
button("long-example").onclick = () => example(yearbook());
button("shop-example").onclick = () => example(printShop());
button("generate").onclick = () => {
    if (!current || busy)
        return;
    if (input("passphrase").value &&
        !confirm("Replace the passphrase in this field? This cannot change any existing file."))
        return;
    wipeSecret();
    input("passphrase").value = generateSecret();
    $("generated").textContent =
        "Show the new passphrase and keep it separately before downloading. This field clears on download.";
    syncControls();
};
button("reveal").onclick = () => {
    const field = input("passphrase");
    field.type = field.type === "password" ? "text" : "password";
    button("reveal").textContent =
        field.type === "password" ? "Show passphrase" : "Hide passphrase";
};
button("apply-edit").onclick = () => {
    if (!current || busy)
        return;
    try {
        if (openedFromDevice && !copyIsCurrent())
            throw Error("Another tab changed this copy. Reopen it before editing.");
        const text = textarea("edit-text").value, phrase = input("passphrase").value;
        if (phrase.length >= 16 && text.includes(phrase))
            throw Error("Leave the passphrase out of your correction.");
        current = correctMemory(current, editor.value, text);
        pendingRevision = true;
        render([]);
        $("next-save").hidden = false;
        showMessage("Correction kept in this tab. The previous wording is private. Encrypt the profile before closing it.", "file");
        input("filter").focus();
    }
    catch (e) {
        $("edit-status").textContent =
            e instanceof Error ? e.message : "Review your correction.";
    }
};
button("lock").onclick = () => {
    if (!canReplace())
        return;
    openedFromDevice = pendingRevision = false;
    current = null;
    resetTransfer();
    resetInputs();
    render();
    input("import").value = "";
    showMessage(envelope
        ? "Profile closed. Enter the passphrase to reopen the encrypted file. Browser memory erasure cannot be guaranteed."
        : "Profile closed. Open the example again or choose an encrypted file. Browser memory erasure cannot be guaranteed.", "file");
    button("fixture").focus();
};
function downloadEncrypted(value, filename) {
    const blob = new Blob([JSON.stringify(value)], {
        type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    wipeSecret();
}
button("transfer").onclick = () => bounded(async () => {
    if (!current?.revision || prepared)
        return;
    if (openedFromDevice && !copyIsCurrent())
        return;
    const file = await encryptTransfer(current, input("passphrase").value, transferBase);
    prepared = { file, revision: current.revision };
    pendingRevision = true;
    setDownload(file);
    downloadEncrypted(file, "carry-transfer.state.enc.json");
    $("transfer-result").textContent =
        "Check that revision " +
            file.revision +
            " arrived. Confirm only when you have the file and its passphrase. Use the backup button to retry.";
});
button("transfer-backup").onclick = () => {
    const file = prepared?.file ?? transferBase;
    if (file && !busy)
        downloadEncrypted(file, "carry-transfer.state.enc.json");
    syncControls();
};
button("transfer-confirm").onclick = () => {
    if (!current || !prepared || busy)
        return;
    transferBase = prepared.file;
    baseRevision = prepared.revision;
    prepared = undefined;
    pendingRevision = current.revision !== baseRevision;
    $("transfer-result").textContent =
        "Copy confirmed on this device only. " +
            (pendingRevision
                ? "Your later edits still need a new transfer."
                : "Reopen the file on the other device before deleting anything.");
    $("next-save").hidden = !pendingRevision;
    syncControls();
};
button("encrypt").onclick = () => bounded(async () => {
    if (!current)
        throw new Error("Open Mira’s example first.");
    setDownload(await encryptDocument(current, input("passphrase").value));
    downloadEncrypted(envelope, "carry-forward.state.enc.json");
    pendingRevision = !!prepared;
    $("next-save").hidden = true;
    if (current.checkpoints.length)
        clearReview("Whole profile encrypted. Confirm the file arrived before closing this page.");
    if (input("remember").checked) {
        if (savedCopy &&
            copyIsCurrent() &&
            !confirm("Replace the encrypted copy saved on this device? Your previous downloads remain separate.")) {
            showMessage("Device copy unchanged. Check the new download separately.", "file");
            return;
        }
        try {
            if (!(await updateDevice(() => {
                const encoded = JSON.stringify(envelope);
                localStorage.setItem(key, encoded);
                lastSeenCopy = encoded;
                savedCopy = true;
                openedFromDevice = fromDevice = true;
            })))
                return;
        }
        catch {
            showMessage("The encrypted file was downloaded, but this browser could not keep a saved copy. Keep the download and its passphrase separately.", "file");
            return;
        }
    }
    showMessage("Encrypted file downloaded. Keep the passphrase separately. Close the profile, then try reopening your file.", "file");
});
button("encrypt-selection").onclick = () => bounded(async () => {
    if (!current || !approvedSelection())
        throw new Error("Review and approve your selection first.");
    const document = approvedSubset(current, selected(), extras());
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
    wipeSecret();
    if (f.size > 200000)
        throw new Error("Choose an encrypted example file smaller than 200 KB.");
    const raw = new TextDecoder("utf-8", {
        fatal: true,
        ignoreBOM: true,
    }).decode(await f.arrayBuffer());
    envelope = parseEncryptedFile(raw);
    resetInputs();
    input("consent").checked = false;
    preview();
    showMessage("File opened in this browser. Enter its original passphrase, then choose Reopen encrypted profile. Nothing was uploaded.", "file");
});
button("unlock").onclick = () => bounded(async () => {
    if (!envelope)
        throw new Error("Choose an encrypted example file first.");
    if (!canReplace())
        return;
    const opened = openRevision(await decryptDocument(envelope, input("passphrase").value));
    const transfer = decodeEncryptedEnvelope(envelope).transfer;
    const old = prepared?.file ?? transferBase;
    if (current &&
        transfer &&
        old &&
        transfer.slot === old.slot &&
        transfer.revision <= old.revision &&
        transfer.ciphertext !== old.ciphertext &&
        !confirm("This file is older or conflicts with your open revision. Inspect it instead? Keep both downloads. Nothing merges automatically."))
        return;
    current = opened;
    resetTransfer(transfer);
    openedFromDevice = fromDevice;
    pendingRevision = false;
    resetInputs();
    render();
    showMessage(`${current.profile.name}’s profile is open again. Choose memories above to copy; nothing has been shared.`, "file");
});
button("forget").onclick = () => bounded(async () => {
    try {
        if (!copyIsCurrent() ||
            !confirm("Remove the encrypted copy from this device? You will need a downloaded file and its passphrase to recover it."))
            return;
        if (!(await updateDevice(() => localStorage.removeItem(key))))
            return;
        openedFromDevice = false;
        lastSeenCopy = null;
        savedCopy = false;
        input("remember").checked = false;
        if (fromDevice) {
            envelope = null;
            fromDevice = false;
            wipeSecret();
        }
        syncControls();
        showMessage("Saved copy removed from this device. Your open profile and downloaded files are unchanged.", "file");
    }
    catch {
        showMessage("This browser could not remove the saved copy. Check its storage settings and try again.", "file");
    }
});
button("copy").onclick = () => bounded(async () => {
    if (!current || !approvedSelection() || !selected().length)
        throw new Error("Select a memory and approve the exact text before copying.");
    const text = shareText();
    if (text !== $("disclosure-preview").textContent)
        throw Error("The selection changed. Review it again.");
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
    if (busy || !current || !approvedSelection() || !selected().length)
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
        if (textarea("checkpoint").value.trim().startsWith("{"))
            throw Error("Review a checkpoint in the conversation section above.");
        if (openedFromDevice && !copyIsCurrent())
            return;
        const phrase = input("passphrase").value;
        if (phrase.length >= 16 && textarea("checkpoint").value.includes(phrase))
            throw Error("Leave the passphrase out of your note.");
        current = reviewedCheckpoint(current, textarea("checkpoint").value);
        pendingRevision = true;
        textarea("checkpoint").value = "";
        // Retain the picks, never the previous approval.
        render(selected());
        showMessage("Note added to the open profile. Encrypt and download again to keep it.", "file");
    }
    catch (e) {
        showMessage(e, "file");
    }
};
function provenance(origin, sensitive) {
    const category = origin === "owner"
        ? "Reported owner statement · unverified"
        : origin === "external"
            ? "External text · untrusted"
            : "Assistant suggestion · unverified";
    return category + (sensitive ? " · Sensitive" : "");
}
function choice(id, heading, body, source, marked) {
    const label = document.createElement("label");
    label.className = "memory";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = id;
    box.autocomplete = "off";
    if (marked)
        box.dataset.sensitive = "true";
    const span = document.createElement("span"), title = document.createElement("strong"), text = document.createElement("p"), detail = document.createElement("small");
    title.textContent = heading;
    text.textContent = body;
    detail.textContent = source;
    span.append(title, text, detail);
    label.append(box, span);
    return label;
}
input("provider").oninput = textarea("proposal").oninput = () => {
    clearReview("Review the current draft before adding any notes.");
    syncControls();
};
$("proposal-diff").onchange = syncControls;
button("discard-proposal").onclick = () => {
    textarea("proposal").value = "";
    input("provider").value = "";
    clearReview("Draft cleared. The open profile is unchanged.");
    syncControls();
    input("provider").focus();
};
button("inspect-proposal").onclick = () => {
    if (!current || !current.revision || busy)
        return;
    clearReview();
    const raw = textarea("proposal").value, sender = input("provider").value.trim();
    try {
        const phrase = input("passphrase").value;
        if (phrase.length >= 16 &&
            (raw.includes(phrase) || sender.includes(phrase)))
            throw Error("Keep the passphrase separate from the draft.");
        const draft = parseProposal(raw);
        const conflict = draft.baseRevision !== current.revision;
        const status = $("proposal-status");
        status.toggleAttribute("data-conflict", conflict);
        status.textContent = conflict
            ? "Revision conflict. This draft used " +
                draft.baseRevision +
                ". Compare the proposed additions below. Keep this profile and ask the assistant for a new draft using a fresh handoff."
            : "From " +
                sender +
                " · " +
                current.checkpoints.length +
                " existing notes. Select additions to keep. Nothing is replaced. The source is the assistant’s claim.";
        for (const [i, item] of draft.changes.entries()) {
            const duplicate = current.checkpoints.some((c) => c.text.trim() === item.text.trim());
            const label = choice(String(i), item.kind + " · " + sender, item.text, provenance(item.source, item.sensitive), item.sensitive);
            if (duplicate || conflict) {
                label.querySelector("input").remove();
                label
                    .querySelector("small")
                    .append(duplicate ? " · Already recorded" : " · Earlier revision");
            }
            $("proposal-diff").append(label);
        }
        if (!conflict)
            review = { raw, sender, revision: current.revision };
    }
    catch (error) {
        clearReview(error instanceof Error ? error.message : "Check the checkpoint format.");
    }
    syncControls();
    $("proposal-status").focus();
};
button("accept-proposal").onclick = () => {
    if (!current || !review || busy)
        return;
    try {
        if (review.raw !== textarea("proposal").value ||
            review.sender !== input("provider").value.trim() ||
            review.revision !== current.revision)
            throw Error("The draft or profile changed. Review it again.");
        if (openedFromDevice && !copyIsCurrent())
            throw Error("Another tab changed this profile. Reopen the saved copy before reviewing the draft.");
        const indices = checked("proposal-diff").map(Number);
        current = applyProposal(current, review.raw, review.sender, indices);
        pendingRevision = true;
        textarea("proposal").value = "";
        input("provider").value = "";
        render(selected());
        $("next-save").hidden = false;
        clearReview("Added " +
            indices.length +
            (indices.length === 1 ? " note" : " notes") +
            " to the open profile. No file has been saved yet.");
    }
    catch (error) {
        clearReview(error instanceof Error
            ? error.message
            : "Could not apply this change. Reopen your copy and review again.");
    }
    syncControls();
    $("proposal-status").focus();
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
        const parsed = parseEncryptedFile(saved);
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
