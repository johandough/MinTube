document.addEventListener("DOMContentLoaded", function () {
    // Get toggles
    const powerToggle = document.getElementById("powerToggle");
    const hideThumbnailsToggle = document.getElementById("hideThumbnails");
    const grayscaleImagesToggle = document.getElementById("grayscaleImages");
    const hideNonVidShelvesToggle =
        document.getElementById("hideNonVidShelves");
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
            hideNonVidShelvesToggle.checked = items.hideNonVidShelves;
            hideRelatedVidsToggle.checked = items.hideRelatedVids;
            hideHomePageToggle.checked = items.hideHomePage;
        });

    // Save/sync settings and send message to content script if on youtube.com
    function saveSettings() {
        browser.storage.sync
            .set({
                enableExtension: powerToggle.checked,

                hideThumbnails: hideThumbnailsToggle.checked,
                grayscaleImages: grayscaleImagesToggle.checked,
                hideNonVidShelves: hideNonVidShelvesToggle.checked,
                hideRelatedVids: hideRelatedVidsToggle.checked,
                hideHomePage: hideHomePageToggle.checked,
            })
            .then(() => {
                // Message content script
                browser.tabs
                    .query({ active: true, currentWindow: true })
                    .then((tabs) => {
                        if (tabs[0].url.includes("youtube.com")) {
                            browser.tabs.sendMessage(tabs[0].id, {
                                command: "updateSettings",
                                settings: {
                                    enableExtension: powerToggle.checked,

                                    hideThumbnails:
                                        hideThumbnailsToggle.checked,
                                    grayscaleImages:
                                        grayscaleImagesToggle.checked,
                                    hideNonVidShelves:
                                        hideNonVidShelvesToggle.checked,
                                    hideRelatedVids:
                                        hideRelatedVidsToggle.checked,
                                    hideHomePage: hideHomePageToggle.checked,
                                },
                            });
                        }
                    });
            });
    }

    // Add le event listeners to le toggles
    powerToggle.addEventListener("change", saveSettings);

    hideThumbnailsToggle.addEventListener("change", saveSettings);
    grayscaleImagesToggle.addEventListener("change", saveSettings);
    hideNonVidShelvesToggle.addEventListener("change", saveSettings);
    hideRelatedVidsToggle.addEventListener("change", saveSettings);
    hideHomePageToggle.addEventListener("change", saveSettings);

    // Reset to default settings
    resetDefaultsBtn.addEventListener("click", function () {
        browser.tabs
            .query({ active: true, currentWindow: true })
            .then((tabs) => {
                const activeTab = tabs[0];
                if (activeTab && activeTab.url && activeTab.url.includes("youtube.com")) {
                    return browser.tabs.sendMessage(activeTab.id, {
                        command: "resetSettings",
                    });
                }
            })
            .then(() => {
                // Reload settings from storage to reflect defaults in the UI
                return browser.storage.sync.get(defaultSettings);
            })
            .then((items) => {
                powerToggle.checked = items.enableExtension;

                hideThumbnailsToggle.checked = items.hideThumbnails;
                grayscaleImagesToggle.checked = items.grayscaleImages;
                hideNonVidShelvesToggle.checked = items.hideNonVidShelves;
                hideRelatedVidsToggle.checked = items.hideRelatedVids;
                hideHomePageToggle.checked = items.hideHomePage;
            });
    });
});
