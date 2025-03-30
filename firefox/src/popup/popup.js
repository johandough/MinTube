document.addEventListener("DOMContentLoaded", function () {
    // Get toggles
    const powerToggle = document.getElementById("powerToggle");
    const hideThumbnailsToggle = document.getElementById("hideThumbnails");
    const grayscaleImagesToggle = document.getElementById("grayscaleImages");
    const hideNonVidShelvesToggle =
        document.getElementById("hideNonVidShelves");
    const hideRelatedVidsToggle = document.getElementById("hideRelatedVids");
    const hideHomePageToggle = document.getElementById("hideHomePage");

    // Load settings from browser storage
    browser.storage.sync
        .get({
            enableExtension: true,

            hideThumbnails: true,
            grayscaleImages: false,
            hideNonVidShelves: true,
            hideRelatedVids: true,
            hideHomePage: false,
        })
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
});
