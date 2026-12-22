import { browser } from "wxt/browser";
import { defaultSettings, migrateSettings, type Settings } from "@/utils/constants";

// How long Undo is offered after a reset
const undoDurationMs = 6000;

document.addEventListener("DOMContentLoaded", function () {
    const getToggle = (id: string) => document.getElementById(id) as HTMLInputElement;

    // The toggle for each setting
    const toggles: Record<keyof Settings, HTMLInputElement> = {
        enableExtension: getToggle("powerToggle"),

        hideThumbnails: getToggle("hideThumbnails"),
        grayscaleImages: getToggle("grayscaleImages"),
        hideShorts: getToggle("hideShorts"),
        hidePlayables: getToggle("hidePlayables"),
        hideRelatedVids: getToggle("hideRelatedVids"),
        hideHomePage: getToggle("hideHomePage"),
    };
    const settingKeys = Object.keys(toggles) as (keyof Settings)[];
    const resetDefaultsBtn = document.getElementById("resetDefaultsBtn") as HTMLButtonElement;
    const aboutBtn = document.getElementById("aboutBtn") as HTMLButtonElement;

    // Settings from before a reset, while Undo is offered
    let undoSettings: Settings | null = null;
    let undoTimer: number | undefined;

    function readToggles(): Settings {
        const settings = { ...defaultSettings };
        for (const key of settingKeys) settings[key] = toggles[key].checked;
        return settings;
    }

    function showSettings(settings: Settings) {
        for (const key of settingKeys) toggles[key].checked = settings[key];
        updateResetButton();
    }

    // Offer Undo right after a reset, otherwise Reset if any setting differs from the defaults
    function updateResetButton() {
        const isDefault = settingKeys.every((key) => toggles[key].checked === defaultSettings[key]);
        resetDefaultsBtn.textContent = undoSettings ? "Undo" : "Reset to defaults";
        resetDefaultsBtn.hidden = !undoSettings && isDefault;
    }

    function clearUndo() {
        clearTimeout(undoTimer);
        undoSettings = null;
        updateResetButton();
    }

    // Load settings from browser storage
    migrateSettings()
        .catch(() => {})
        .then(() => browser.storage.sync.get(defaultSettings))
        .then((stored) => showSettings(stored as Settings));

    // Save/sync settings and send message to content script on all YouTube tabs
    function saveSettings() {
        const newSettings = readToggles();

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
    for (const key of settingKeys) {
        toggles[key].addEventListener("change", () => {
            // Undoing now would also discard this change, so stop offering it
            clearUndo();
            saveSettings();
        });
    }

    // Open the About page (the extension's options page)
    aboutBtn.addEventListener("click", function () {
        browser.runtime.openOptionsPage().then(() => window.close());
    });

    // Reset to default settings, or undo the reset
    resetDefaultsBtn.addEventListener("click", function () {
        if (undoSettings) {
            const previousSettings = undoSettings;
            clearUndo();
            showSettings(previousSettings);
        } else {
            undoSettings = readToggles();
            undoTimer = window.setTimeout(clearUndo, undoDurationMs);
            showSettings(defaultSettings);
        }
        saveSettings();
    });
});
