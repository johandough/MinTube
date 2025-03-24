document.addEventListener("DOMContentLoaded", function () {
    console.log("PopUp Loaded");
    // Get toggles
    const hideThumbnailsToggle = document.getElementById("hideThumbnails");
    const hideNonVidShelfsToggle = document.getElementById("hideNonVidShelfs");
    const hideRecommendationsToggle = document.getElementById(
        "hideRecommendations"
    );

    // Load settings from browser storage
    browser.storage.sync
        .get({
            hideThumbnails: true,
            hideNonVidShelfs: true,
            hideRecommendations: true,
        })
        .then((items) => {
            // Update displayed toggles to reflect loaded settings
            hideThumbnailsToggle.checked = items.hideThumbnails;
            hideNonVidShelfsToggle.checked = items.hideNonVidShelfs;
            hideRecommendationsToggle.checked = items.hideRecommendations;
        });

    // Save/sync settings and send message to content script if on youtube.com
    function saveSettings() {
        browser.storage.sync
            .set({
                hideThumbnails: hideThumbnailsToggle.checked,
                hideNonVidShelfs: hideNonVidShelfsToggle.checked,
                hideRecommendations: hideRecommendationsToggle.checked,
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
                                    hideThumbnails:
                                        hideThumbnailsToggle.checked,
                                    hideNonVidShelfs:
                                        hideNonVidShelfsToggle.checked,
                                    hideRecommendations:
                                        hideRecommendationsToggle.checked,
                                },
                            });
                        }
                    });
            });
    }

    // Add le event listeners to le toggles
    hideThumbnailsToggle.addEventListener("change", saveSettings);
    hideNonVidShelfsToggle.addEventListener("change", saveSettings);
    hideRecommendationsToggle.addEventListener("change", saveSettings);
});
