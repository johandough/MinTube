## [V2.2.2] - 2026-12-25

### Fixed

* **Collapsed Sidebar:** "Hide Shorts" and "Hide HomePage" now also hide their links in YouTube's collapsed (icons-only) sidebar.

## [V2.2.1] - 2026-12-21

### Added

* **About Page:** An info icon in the popup now opens an About page with the option descriptions and this changelog.
* **Dark Theme:** The popup now follows your browser's dark theme.

### Changed

* **Popup Polish:** Grouped toggles, consistent sizing, and a styled footer in the popup.
* **On/Off Switch:** The power button in the popup is now a green switch.
* **Reset to Defaults:** Now a simple text link that shows only when your settings differ from the defaults.

## [V2.2] - 2026-12-16

This release gives **Shorts and Playables their own toggles**, hides **more distractions** (Shorts in search results and the autoplay "Up next" card), and moves the build to **WXT and TypeScript** with automated store publishing.

### Added

* **Hide Playables Toggle:** Playables (YouTube's mini-games) now have their own switch, separate from Shorts. Both are on by default.
* **Shorts in Search Results:** "Hide Shorts" now also hides the Shorts shelves that appear in search results.
* **Autoplay "Up next" Card:** "Hide Suggested Videos" now also hides the "Up next" countdown that appears when a video ends.
* **Option Descriptions:** The README now explains in plain words what each option hides.
* **Firefox Data Collection Declaration:** The Firefox manifest now declares that MinTube collects no data, as Firefox Add-ons requires.

### Changed

* **Shorts and Playables Split:** The old combined shelves setting was replaced by "Hide Shorts" and "Hide Playables". Your saved choice carries over to both.
* **Minimum Browser Versions:** Firefox 121 or later (was 109) and Chrome 105 or later, needed for the CSS used to find Shorts and Playables shelves.
* **Build and Code:** The extension is now built with [WXT](https://wxt.dev) and written in TypeScript. Releases are published to Firefox Add-ons and the Chrome Web Store automatically. No change to how the extension behaves.
* **Version Number:** Updated the project version to `V2.2`.

## [V2.1] - 2025-11-04

This release focuses heavily on improving **cross-tab synchronization** of user settings, adding **better customization options**, and updating underlying code structure to make cross-browser development easy.

### Added

* **Reset Button:** Introduced a dedicated button to reset all user settings to their default values.
* **New Default Settings:** Implemented new, optimized default configuration settings according to input from reviews.
* **Cross-Platform Work Polyfill:** Centralized and implemented a polyfill for cross-platform functionality to ensure consistent behavior.

### Changed

* **Settings Synchronization:** Settings changes now persist and apply **across all browser tabs** even when they are not in focus.
* **Settings Renaming:** Renamed the settings related to video types for clarity:
* **Thumbnail Selectors:** Updated the logic and elements used for selecting and hiding video thumbnails.
* **Version Number:** Updated the project version to `V2.1`.