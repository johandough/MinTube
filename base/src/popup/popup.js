document.addEventListener("DOMContentLoaded", function () {
    // Get toggles
    const powerToggle = document.getElementById("powerToggle");
    const hideThumbnailsToggle = document.getElementById("hideThumbnails");
    const grayscaleImagesToggle = document.getElementById("grayscaleImages");
    const hideShortsToggle = document.getElementById("hideShorts");
    const hidePlayablesToggle = document.getElementById("hidePlayables");
    const hideRelatedVidsToggle = document.getElementById("hideRelatedVids");
    const hideHomePageToggle = document.getElementById("hideHomePage");
    const resetDefaultsBtn = document.getElementById("resetDefaultsBtn");

    // Load settings from browser storage
    browser.storage.sync
        .get(defaultSettings)
        .then((items) => {
            // Update displayed toggles to reflect loaded settings
            powerToggle.checked = items.enableExtension;

            hideThumbnailsToggle.checked = items.hideThumbnails;
            grayscaleImagesToggle.checked = items.grayscaleImages;
            hideShortsToggle.checked = items.hideShorts;
            hidePlayablesToggle.checked = items.hidePlayables;
            hideRelatedVidsToggle.checked = items.hideRelatedVids;
            hideHomePageToggle.checked = items.hideHomePage;
        });

    // Save/sync settings and send message to content script on all YouTube tabs
    function saveSettings() {
        const newSettings = {
            enableExtension: powerToggle.checked,

            hideThumbnails: hideThumbnailsToggle.checked,
            grayscaleImages: grayscaleImagesToggle.checked,
            hideShorts: hideShortsToggle.checked,
            hidePlayables: hidePlayablesToggle.checked,
            hideRelatedVids: hideRelatedVidsToggle.checked,
            hideHomePage: hideHomePageToggle.checked,
        };

        browser.storage.sync
            .set(newSettings)
            .then(() => {
                // Send update message to content scripts in all YouTube tabs
                browser.tabs
                    .query({ url: "*://*.youtube.com/*" })
                    .then((tabs) => {
                        tabs.forEach((tab) => {
                            browser.tabs.sendMessage(tab.id, {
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
                    browser.tabs.sendMessage(tab.id, {
                        command: "resetSettings",
                    }).catch(() => {
                        // Ignore errors (e.g., tab not ready, content script not loaded)
                    });
                });
                // Reload settings from storage to reflect defaults in the UI
                return browser.storage.sync.get(defaultSettings);
            })
            .then((items) => {
                powerToggle.checked = items.enableExtension;

                hideThumbnailsToggle.checked = items.hideThumbnails;
                grayscaleImagesToggle.checked = items.grayscaleImages;
                hideShortsToggle.checked = items.hideShorts;
                hidePlayablesToggle.checked = items.hidePlayables;
                hideRelatedVidsToggle.checked = items.hideRelatedVids;
                hideHomePageToggle.checked = items.hideHomePage;
            });
    });
});
