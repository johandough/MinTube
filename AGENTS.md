# AGENTS.md

MinTube is a Manifest V3 browser extension (Chrome and Firefox) that hides distracting parts of
YouTube. Built with [WXT](https://wxt.dev) and plain TypeScript, no UI framework.

## Commands

Node.js 22 and npm.

```sh
npm ci              # install; rerun after switching branches if dependencies changed
npm run dev         # Chrome with live reload (dev:firefox for Firefox)
npm run compile     # type check
npm run build:all   # dist/chrome and dist/firefox
```

There are no automated tests. Before opening a PR, run `compile` and `build:all`, and check popup
or page changes in Chrome and Firefox (popup changes in light and dark mode). Say in the PR what
you didn't check.

## Layout

- `entrypoints/content.ts`: runs on YouTube; hides elements by writing CSS rules into one `<style>` tag.
- `entrypoints/popup/`: the toggles. Saves settings and messages open YouTube tabs.
- `entrypoints/options/`: the About page (option descriptions and `CHANGELOG.md`).
- `utils/constants.ts`: `Settings`, `defaultSettings`, YouTube selectors, settings migration.
- `utils/options.ts`: option descriptions, shared by the About page and the README.
- `wxt.config.ts`: manifest and build hooks. There is no `manifest.json` to edit.

## Conventions

- **Adding or renaming an option:** settings are listed by hand, so update `utils/constants.ts`,
  the popup HTML and `main.ts` (load, save, listener, reset), `content.ts` (`loadSettings` and
  `buildListOfSelectors`) and `utils/options.ts`.
- **README options table:** must match `utils/options.ts` or the build fails and prints the right table.
- **Setting keys are stored in users' browsers.** Renaming or splitting one needs a migration; see
  `migrateSettings()`.
- **Selectors:** check them on live YouTube, and update the selector tables in the README.
- **Popup colors:** use the `--mt-*` variables in `popup/style.css`, and give new ones a dark value.
- **No `innerHTML`:** Mozilla's add-on linter flags it.
- **Permissions and data collection:** don't add permissions or collect data without asking. The
  Firefox manifest declares that no data is collected.

## Pull requests

- Branch from `next` and target `next`, not `main`. **Merging to `main` publishes to both stores**
  (see `.github/RELEASING.md`).
- Keep PRs small, with no unrelated changes.
- Add user-visible changes to the unreleased entry at the top of `CHANGELOG.md`. Users read it on
  the About page, so write it for them and leave out internal changes.
- `next` needs one version bump per release, not one per PR. If its `package.json` version is
  already above `main`'s, leave it.
