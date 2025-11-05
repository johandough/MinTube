[V2.1] - 2025-11-04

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