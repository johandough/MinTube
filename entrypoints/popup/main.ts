import { browser } from "wxt/browser";
import { defaultSettings, migrateSettings, type Settings } from "@/utils/constants";

document.addEventListener("DOMContentLoaded", function () {
    // Get toggles
    const powerToggle = document.getElementById("powerToggle") as HTMLInputElement;
    const hideThumbnailsToggle = document.getElementById("hideThumbnails") as HTMLInputElement;
    const grayscaleImagesToggle = document.getElementById("grayscaleImages") as HTMLInputElement;
    const hideShortsToggle = document.getElementById("hideShorts") as HTMLInputElement;
    const hidePlayablesToggle = document.getElementById("hidePlayables") as HTMLInputElement;
    const hideRelatedVidsToggle = document.getElementById("hideRelatedVids") as HTMLInputElement;
    const hideHomePageToggle = document.getElementById("hideHomePage") as HTMLInputElement;
    const resetDefaultsBtn = document.getElementById("resetDefaultsBtn") as HTMLButtonElement;
    const aboutBtn = document.getElementById("aboutBtn") as HTMLButtonElement;

    // Load settings from browser storage
    migrateSettings()
        .catch(() => {})
        .then(() => browser.storage.sync.get(defaultSettings))
        .then((stored) => {
            const items = stored as Settings;
            // Update displayed toggles to reflect loaded settings
            powerToggle.checked = items.enableExtension;

            hideThumbnailsToggle.checked = items.hideThumbnails;
            grayscaleImagesToggle.checked = items.grayscaleImages;
            hideShortsToggle.checked = items.hideShorts;
            hidePlayablesToggle.checked = items.hidePlayables;
            hideRelatedVidsToggle.checked = items.hideRelatedVids;
            hideHomePageToggle.checked = items.hideHomePage;
            updateResetButton();
        });

    function readToggles(): Settings {
        return {
            enableExtension: powerToggle.checked,

            hideThumbnails: hideThumbnailsToggle.checked,
            grayscaleImages: grayscaleImagesToggle.checked,
            hideShorts: hideShortsToggle.checked,
            hidePlayables: hidePlayablesToggle.checked,
            hideRelatedVids: hideRelatedVidsToggle.checked,
            hideHomePage: hideHomePageToggle.checked,
        };
    }

    // Show Reset only when a setting differs from the defaults
    function updateResetButton() {
        const settings = readToggles();
        const keys = Object.keys(defaultSettings) as (keyof Settings)[];
        resetDefaultsBtn.hidden = keys.every((key) => settings[key] === defaultSettings[key]);
    }

    // Save/sync settings and send message to content script on all YouTube tabs
    function saveSettings() {
        const newSettings = readToggles();
        updateResetButton();

        browser.storage.sync
            .set(newSettings)
            .then(() => {
                // Send update message to content scripts in all YouTube tabs
                browser.tabs
                    .query({ url: "*://*.youtube.com/*" })
                    .then((tabs) => {
                        tabs.forEach((tab) => {
                            browser.tabs.sendMessage(tab.id!, {
                                command: "updateSettings",
                                settings: newSettings,
                            }).catch(() => {
                                // Ignore errors (e.g., tab not ready, content script not loaded)
                            });
                        });
                    })
                    .catch(() => {
                        // Ignore query errors
                    });
            });
    }

    // Add le event listeners to le toggles
    powerToggle.addEventListener("change", saveSettings);

    hideThumbnailsToggle.addEventListener("change", saveSettings);
    grayscaleImagesToggle.addEventListener("change", saveSettings);
    hideShortsToggle.addEventListener("change", saveSettings);
    hidePlayablesToggle.addEventListener("change", saveSettings);
    hideRelatedVidsToggle.addEventListener("change", saveSettings);
    hideHomePageToggle.addEventListener("change", saveSettings);

    // Open the About page (the extension's options page)
    aboutBtn.addEventListener("click", function () {
        browser.runtime.openOptionsPage().then(() => window.close());
    });

    // Reset to default settings
    resetDefaultsBtn.addEventListener("click", function () {
        // Reset storage first
        browser.storage.sync
            .set({ ...defaultSettings })
            .then(() => {
                // Send reset message to all YouTube tabs
                return browser.tabs.query({ url: "*://*.youtube.com/*" });
            })
            .then((tabs) => {
                // Send message to all YouTube tabs
                tabs.forEach((tab) => {
                    browser.tabs.sendMessage(tab.id!, {
                        command: "resetSettings",
                    }).catch(() => {
                        // Ignore errors (e.g., tab not ready, content script not loaded)
                    });
                });
                // Reload settings from storage to reflect defaults in the UI
                return browser.storage.sync.get(defaultSettings);
            })
            .then((stored) => {
                const items = stored as Settings;
                powerToggle.checked = items.enableExtension;

                hideThumbnailsToggle.checked = items.hideThumbnails;
                grayscaleImagesToggle.checked = items.grayscaleImages;
                hideShortsToggle.checked = items.hideShorts;
                hidePlayablesToggle.checked = items.hidePlayables;
                hideRelatedVidsToggle.checked = items.hideRelatedVids;
                hideHomePageToggle.checked = items.hideHomePage;
                updateResetButton();
            });
    });
});
