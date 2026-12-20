# Switch between a file and a saved copy

[Open Carry / forward](https://ai.loftwah.com/#save-file) · [Release 6a68e8a](https://github.com/loftwah/app-composer-state/commit/6a68e8a0f4f6ab8f118c76e165398d9df6a5a958) · [Whole app inventory](../README.md) · [Watch the nine-second switch](switch.webm)

A visitor who saved Mira’s four fictional memories could download just one and reopen it. Getting back to the saved whole profile took a reload. [Use saved copy](switch.jpg) now makes that choice explicit while the profile is closed. It clears the file picker, empties the passphrase field and puts focus there. The saved profile stays locked until the visitor supplies its passphrase.

| Screen on 20 December 2026 | Before 36b88da | After 6a68e8a |
| --- | --- | --- |
| Chromium 1440 × 844, dark | [Restore](before-1440-dark-restore.jpg) | [Restore](after-1440-dark-restore.jpg) |
| WebKit 390 × 844, light | [Restore](before-390-light-restore.jpg) | [Restore](after-390-light-restore.jpg) |

The recording uses the public example with an isolated browser and a saved fictional profile. It shows a local selection file, the switch to the saved copy and removal. The passphrase field stays empty throughout the recording. The example text in the field is the page’s placeholder.

## What the checks covered

- [Composer’s explanation](https://composer.loftwah.com/state) opens the independent Worker. Following the link and returning passed on desktop and phone layouts. There is one local visitor role and no mounted vault. The Worker reported `syntheticOnly: true`.
- An independent visitor replay in Chrome at 1366 and WebKit at 390 restored all four memories after the switch. A separate clean context opened the selection file. The wrong phrase kept it closed. The correct phrase exposed exactly the selected last memory. Closing it cleared the view. Neither viewport overflowed.
- The browser tests exercised an empty list, filter and no matches, checking and clearing a selection, preview, consent, a fictional note, clipboard denial and manual selection, a successful clipboard stub and withdrawing consent. A subset left out the note. A rejected file never reopened an earlier file. Opening and closing Apps and Page performance restored keyboard focus.
- A loaded tab could still export the whole profile and a selection offline. Removing a saved copy outside the page produced an explicit message when the visitor tried to use it. The profile stayed closed. Sharing the public page used a cancellation stub and a denied clipboard. Only the public URL appeared in the fallback.
- The opening and public sharing groups can use regular blur. [Solid](390-solid.jpg) turns it off. Fields, selection, file controls and previews remain opaque. Both dialogs have opaque backdrops. The optional diagnostics button now sits after the footer, away from the controls it used to cover on small screens. Tests included light, dark, reduced motion and transparency, more contrast, forced colours, keyboard and touch, accessible names and 200% CSS zoom.

## Measurements

[Earlier runs](before.json) · [Release runs](after.json) · [Saved controls](extra.json)

Foreground checks used computed text colours against the middle of rendered controls with glyphs and icons hidden. The lowest public control reading changed from 6.17 to 5.01 to 1. The saved controls stayed at or above 6.64 to 1. The diagnostics control stayed above 11 to 1. Earlier samples measured it over five scroll positions. It now occupies its own space at the end of the page.

Three runs per browser per release used the same machine, public content and browser configuration. Each array records the median and 95th percentile in milliseconds and count above 34ms for 49 frame intervals scrolling down and back in 24px steps. The median of the three 95th percentiles held at 16.8ms on desktop, held at 16.7ms at 320 and rose from 20 to 22ms on WebKit. No interval in the released set exceeded 34ms. This is a short comparison under local load.

Use fresh browser contexts with Playwright installed or set PLAYWRIGHT_MODULE to its module path. Run these commands from the repository.

```sh
node scripts/check-saved.browser.mjs https://ai.loftwah.com
node scripts/check-privacy.browser.mjs https://ai.loftwah.com
```

These checks used only the built-in fictional example. Real records remain out of scope. No security certification, physical device test, spoken screen reader output or native share delivery is claimed. The [portfolio header review](https://github.com/loftwah/app-composer/issues/2181) remains separate.
