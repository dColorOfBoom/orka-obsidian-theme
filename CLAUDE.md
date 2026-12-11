# ORKA theme

The theme half of ORKA (sibling repo: `dColorOfBoom/orka-helper`, the plugin). Built for the owner's own vault, and published for anyone.

The run log lives in the helper repo: start every run by reading its `CLAUDE.md` and the top Run entry in its `docs/HANDOFF.md`, and end every run with a dated Run entry there. Releasing steps are in the helper's `CLAUDE.md` too.

## Layout
- `theme.css`: the whole theme. The Border theme (MIT) comes first, then the ORKA layer from `vl-fonts.css` on. Border is trimmed: its Style Settings are frozen at their defaults (rules for options ORKA never shows are gone; a default option's class became `:not(.orka-x)`, same weight). There are no `@settings` blocks: ORKA's settings live in ORKA Helper, which puts the `vl-*` classes on the body. Change Border's part only to trim it further, and prove it with `npm run same-look`.
- `manifest.json`, `CHANGELOG.md`: a push to `main` that changes the version publishes a release (`.github/workflows/release.yml`).
- `starter/`, `SETUP.md`: starter notes and the paste-into-Claude setup prompt.
- `test/theme.test.js`: checks on the CSS text.
- `test/render.test.js`: rendered checks. Real panes from the vault (`test/fixtures/`, every word turned into x's) are drawn with Obsidian's own `app.css` and `theme.css` in headless Chromium, light and dark, desktop and phone width. They check the Background eyes, the to-do circles, the date chips and the phone width. The first test per pane checks the page draws the sizes the live app drew.
- `test/same-look.js`: draws every fixture with `theme.css` from a git ref and from the working copy and lists what differs. Use it for any clean-up that should change nothing on screen.
- `test/support/`: the drawing and measuring code. `obsidian-app-css.js` downloads Obsidian's release and reads `app.css` out of it into `test/.cache` (not committed: it's Obsidian's).
- `test/vendor/dataview.css`: Dataview's styles (MIT), so Home's lists draw as in the app.

## Running the tests
`npm install`, then `npm test` (about 10 s; the first run downloads about 9 MB). Without Playwright's own browser, set `CHROME_PATH` to any Chrome or Chromium (in the cloud workspace: `/usr/bin/google-chrome`), or run `npx playwright install chromium`. Screenshots of every variant land in `test/output/`.

## New fixtures
1. In Obsidian on the PC: open the note, Ctrl+Shift+I, Console. Paste `test/capture/orka-capture.js` (the console asks you to type "allow pasting" once), press Enter.
2. Run `orkaCap('<name>')` with the note in the view mode you want. It writes `~/Claude Files/orka-fixtures/<name>.json`, with every letter turned into x and every digit into 0.
3. `node test/capture/import.js <files>` writes `test/fixtures/<name>.html` and the entry in `fixtures.json`.
Fixtures keep their Obsidian version; `app.css` is fetched for that version. Re-capture when Obsidian's page structure changes.

## Conventions
- A feature that replaces an old one removes the old one's rules in the same change. (The coloured-dot rules stayed after the eye replaced the dots, and collapsed the eye: the 1.3.7 bug.)
- Clean-ups prove they change nothing: `npm run same-look` before committing.
- A visual bug gets a rendered check before the fix, so the check is seen failing first.
- Never write the owner's real name, or a path from the owner's PC, anywhere in this repo (files, commit messages, the run log). Say "the owner" and "the vault".
- Comments are plain English, short sentences, no jargon.
- Never claim a test passed without running it.
