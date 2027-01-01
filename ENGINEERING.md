# Engineering baseline

Use a supported Node version from `package.json` and pnpm 12.31.0. Install with `pnpm install --frozen-lockfile`. The pinned cf 1.4.0 CLI selects Wrangler 4.177.0 for bundling. The reviewed esbuild and workerd build policy stays in `pnpm-workspace.yaml`.

| Command | Verifies or does |
| --- | --- |
| `pnpm dev` | Strictly checks/emits local source, then starts `cf dev`. |
| `pnpm source:write` | Strictly checks Worker/browser source and emits committed readable distributions in memory. |
| `pnpm check:types` | Checks configuration-derived bindings and both strict compiler environments, then rejects stale generated files. |
| `pnpm lint` | TypeScript semantic unused-local/parameter checks over maintained Worker/browser source. This initial scoped lint is not an ESLint claim. |
| `pnpm format:check` / `pnpm format` | Checks/formats the maintained sources/configuration/build gates listed in `scripts/format-source.mjs`. |
| `pnpm test` | Runs existing Node behavior and release-boundary tests. |
| `pnpm check` | Types, generated parity, semantic lint, formatting and tests. |
| `pnpm build` | Check generated bindings and source, run `cf build --mode production` and preview the prebuilt upload without provisioning. |
| `pnpm run deploy` | Existing exact clean pushed-main guard, quality/build gates, upload and live identity/sharing checks. |

Set `STATE_FIRST_EDIT_AT` to the first edit in UTC and carry it through retries. The 120 seconds include checking the changed workflow live.

Use a repository-only Issues writer in `STATE_ISSUES_TOKEN` for comments on [#31](https://github.com/loftwah/app-composer-state/issues/31). The reporter checks the run ID before retrying and leaves failed alerts pending. It cannot open an issue or use the release login.

Deployment captures the reviewed SHA, tracked source tree and both `cloudflare.config.ts` and `wrangler.config.ts` before quality/build checks. Immediately before upload it rechecks main/HEAD/origin-main, the origin URL, clean status, configuration bytes and every tracked file's actual bytes/type, including edits hidden by assume-unchanged or skip-worktree. The release passes its candidate through `STATE_BUILD_SHA` at build time. Local builds default to `local`. The release confirms that the bundle contains the reviewed SHA before uploading the same prebuilt output with provisioning disabled. Release regressions run the real deploy script and Git against fictional fixtures with a failing upload sentinel; they never upload or contact a provider.

`pnpm generate-types` produces `.cloudflare/types/index.d.ts` from the Worker configuration. Both the type check and source generation refresh it. Worker compilation uses Workers globals. Browser compilation uses DOM globals in `tsconfig.browser.json`.

Maintained browser source: `src/browser/navigation.ts` → `public/brand/navigation.js`; `client.mts`/`vault.mts` → `public/client.mjs`/`vault.mjs`. `lib/publisher.mts` produces its `.mjs` and `.d.mts` together; declarations no longer independently assert an unchecked implementation. Build/check never write a temporary project or require a compiler in the deployed browser. Edit the TS/MTS source, run `pnpm source:write`, and commit the reviewed source and output together.

Scope exceptions remain explicit: small Node distribution/test tools are JavaScript; shared launcher/sharing/performance files and vendor bundles retain their existing independent copied-source/provenance boundaries and notices. The launcher is checked and copied from Composer; no runtime Composer dependency is added. Legacy tooling outside the formatter's listed scope is not claimed to be newly formatted. Wider #175 coverage and Composer's verified Get Ready snapshot integration remain separate gates.

The vault receives imported JSON as unknown, then validates the existing bounded fictional-only document/envelope before typed use. AES-GCM/PBKDF2 parameters, passphrase/key boundaries and no-network CSP are unchanged. Passing these checks is not security acceptance for real sensitive records; #31–34 remain open.

## Recovery

To restore a prior release, revert the affected change on main, repeat the synthetic browser checks and run the reviewed release from clean pushed main. Confirm that `/build.json` reports the exact revision and `syntheticOnly: true`. Never use real records in a recovery check.

## Check one fictional export

Run `node --test tests/vault.test.mjs` while editing selection or recovery.
The fixture selects one fictional memory, encrypts that subset and opens it
again. The original must still open after a wrong passphrase or unsupported
version. Keep the release checks and browser journey for publication. Never
use a personal vault to reproduce an error.

For the interface check, import `checkHandoff` from `scripts/check-handoff.mjs` and pass a fresh Playwright page already on the selected origin. Use a separate disposable context per viewport and close it after the check. It creates and removes its own fictional saved copy, reopens downloaded files, adds a fictional note and checks that the existing choices survive while approval resets.

## Fictional checkpoint replay

The clipboard payload is `carry.bootstrap/1`. Its return template uses `carry.checkpoint/1`, the exact base revision and one to eight changes. Each change has a kind (fact, decision, task or question), claimed source (owner, assistant or external), plain text up to 400 characters and a boolean sensitivity marker. The sender is entered locally. Reviewed additions preserve their submitted source, base revision and text. Nothing in a checkpoint can edit the profile, existing memories or perspectives.

The parser rejects unknown fields, duplicate fields and changes, unsupported versions, links and common instruction or secret markers. Content checks cannot establish safety or truth. The app never executes a draft. Read every addition before approving it and recheck its sensitivity before sharing. Keep old files separate. Local saved-copy changes use a browser lock and compare the saved ciphertext with the last observed copy. Without browser locking, keep the downloaded file. Independent files have no global conflict detection.

Use a fresh Playwright browser context for each replay, with a new page already on the app origin. Import `checkCheckpoint(page)` and `checkRevisionRace(page)` from `scripts/check-checkpoint.mjs`. The first exercise can run offline after page load. It rejects malformed, hostile and stale proposals, saves two selected notes, reopens the downloaded encrypted profile and resumes with one note. The second opens another tab in the same disposable context, saves a newer copy and checks that the stale tab cannot replace it after exporting a selection. Run the original `checkHandoff` separately for legacy recovery. These scripts simulate both assistants and do not prove provider support.

The review on 28 December 2026 covered the exact disclosure, permissions, approval of individual additions and encrypted saving. Chromium at 320 and 1400 pixels and WebKit at 390 covered the synthetic workflow, keyboard selection, withheld items and stale revisions. Physical devices and independent security review remain outstanding.
