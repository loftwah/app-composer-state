# Copying one fictional memory

[Carry / forward #49](https://github.com/loftwah/app-composer-state/issues/49) · [Portfolio inventory #1125](https://github.com/loftwah/app-composer/issues/1125) · [Mini apps #2030](https://github.com/loftwah/app-composer/issues/2030)

[Open the fictional example](https://ai.loftwah.com/). The public page has one local visitor role. Composer links to that separate origin. The browser owns the files and optional saved ciphertext. Use only Mira’s fictional example and made-up notes and passphrases.

| Surface | Review | Treatment |
| --- | --- | --- |
| Entrance | Try both themes, Solid and the opening links. Open and close Mira’s example and expand the perspectives. | Opening controls can use blur. Reduced transparency, increased contrast, forced colours and Solid keep them opaque. |
| Choose memories | Filter the list, keep a checked item visible through no matches, add a fictional checkpoint, clear the selection. | Selection, approval and preview remain opaque. Checkpoints reset approval. |
| Copy | Review exact text, approve it, deny the clipboard and choose Select reviewed text. Uncheck approval. | Only the approved preview is selected. The browser’s own Copy command remains a separate action. |
| Files | Download the full example or an approved subset. Open the subset in a fresh profile. Try a wrong passphrase, recover and close. Test an invalid file, saved copy and removal. | Opaque fields, progress and result. Closing clears displayed values and the file picker. It cannot clear an external clipboard or erase downloaded files. |
| Apps and optional performance view | Open Apps or add `?vitals=1` and open Page performance. Dismiss with Escape. | Opaque backdrops cover the profile. Focus returns to the trigger. |
| Footer | The page share action uses published metadata. Health and build are JSON responses. | Public share controls support blur. They remain separate from the approved handoff. |

The [WebKit interaction](review.webm) shows the fictional profile, blocked copy, manual selection, Apps and closure. The clipboard was stubbed. The matched captures compare public 06df02d and the local change.

| Browser | Before | After |
| --- | --- | --- |
| Chrome 1440 × 844 | [Before](before-1440.jpg) | [After](after-1440.jpg) |
| WebKit touch 390 × 844 | [Before](before-390.jpg) | [After](after-390.jpg) |

Run `node scripts/check-privacy.browser.mjs https://ai.loftwah.com` with Playwright installed or PLAYWRIGHT_MODULE pointing to the installed module. Repeat the [existing handoff replay](../../ENGINEERING.md#check-one-fictional-export) for the optional saved copy. Use isolated profiles. These checks do not establish suitability for real records or physical device acceptance.

See [Switching between an imported file and a saved copy](saved/README.md) for the later review, recording, matched views and measurements.
