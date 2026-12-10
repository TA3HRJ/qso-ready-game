# Contributing / Katkı rehberi

Thanks for helping with QSO Ready Game. By contributing you agree that your work is released under the MIT license.

## Quick start

1. Fork and clone the repository.
2. Edit the sources in `qsoready/src/` (`head.html`, `head.js`, `tail.js`), never the generated `qso-ready.html`, `src/game.js` or `docs/index.html`.
3. Build: `cat src/head.js src/tail.js > src/game.js && python3 build.py ../shackvault/out` (from `qsoready/`).
4. Run `AUDIT/test-all.sh "short note"`. It must end with `hata yok` (no errors). It needs Node, Playwright with Chromium, and Python 3. Install Playwright from the repo root with `npm install && npx playwright install chromium`.
5. Add a line to `AUDIT/LOG.md` for a user-visible change, including any limit you know about.
6. Open a pull request. Keep it focused: one change per PR.

## Rules of the house

- **Honest data.** Values come from a manual or product page, with the source in the record. Otherwise set `verified: false` and a `verify` note. Device data changes are reviewed by the maintainer.
- **Both languages.** Every message lives in the Turkish and the English table. A missing key is a bug (`p6/scan.js` checks it).
- **Show, don't warn.** If a player cannot see a problem, fix the drawing or the wording; do not stack warnings. Finding the fault is part of the game.
- **Phone first.** Check 390 px wide screens as well as desktop.
- **No secrets, no personal data** in code, logs or screenshots.

## Bugs and ideas

Open an issue with the mission, the steps and a screenshot. The report button (bug icon) in the game copies the context for you.
