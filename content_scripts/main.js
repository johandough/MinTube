(() => {
    console.log("--------------SCRIPT RELOADED--------------");

    /* -------------------------- Settings section -------------------------- */
    var settings = {
        hideThumbnails: true,
        hideNonVidShelfs: true,
        hideRecommendations: true,
    };

    /**
     * Reload hidden elements based on settings value
     */
    function useSettings() {
        showAllHidden();
        buildAndHideElements();
    }

    /**
     * Load settings from browser storage
     */
    function loadSettings() {
        browser.storage.sync
            .get({
                hideThumbnails: true,
                hideNonVidShelfs: true,
                hideRecommendations: true,
            })
            .then((items) => {
                // Update displayed toggles to reflect loaded settings
                settings.hideThumbnails = items.hideThumbnails;
                settings.hideNonVidShelfs = items.hideNonVidShelfs;
                settings.hideRecommendations = items.hideRecommendations;
            });
    }

    /* -------------------------- Selectors section -------------------------- */
    const thumbnailSelectors = ["ytd-thumbnail"];
    const nonVidShelfSelectors = [
        "ytd-rich-shelf-renderer",
        "ytd-reel-shelf-renderer",
    ];
    const recommendSelectors = ['ytd-browse[page-subtype="home"]', "#related"]; //"ytd-watch-next-secondary-results-renderer"\

    /**
     * Build a collection of selectors for elements user wants to hide
     * @param {boolean} forceTrigger
     * @returns {string[]} A string of selectors
     */
    function buildSelectors(forceTrigger) {
        selectorsToHide = [];
        if (settings.hideThumbnails || forceTrigger)
            thumbnailSelectors.forEach((selector) => {
                selectorsToHide.push(selector);
            });
        if (settings.hideNonVidShelfs || forceTrigger)
            nonVidShelfSelectors.forEach((selector) => {
                selectorsToHide.push(selector);
            });
        if (settings.hideRecommendations || forceTrigger)
            recommendSelectors.forEach((selector) => {
                selectorsToHide.push(selector);
            });
        return selectorsToHide;
    }

    /**
     * Set CSS display value for select DOM elements
     * @param {String[]} elementSelectors Selectors for DOM elements to use
     * @param {String[]} displayValue CSS display value to set matching elements to
     */
    function setDisplayOfElements(elementSelectors, displayValue) {
        elementSelectors.forEach((selector) => {
            const elements = document.querySelectorAll(selector);
            console.log(
                `Found ${elements.length} elements w selector: ${selector}`
            );
            elements.forEach((element) => {
                element.style.display = displayValue;
            });
        });
    }

    /**
     * Hide all elements according to settings
     */
    function buildAndHideElements() {
        const selectorsToHide = buildSelectors();
        setDisplayOfElements(selectorsToHide, "none");
    }

    /**
     * Show all elements
     */
    function showAllHidden() {
        console.log("Show All");
        allSelectors = buildSelectors(true);
        setDisplayOfElements(selectorsToHide, "block");
    }

    // Set up observer
    const observer = new MutationObserver((mutations) => {
        let shouldHide = false;

        mutations.forEach((mutation) => {
            if (mutation.addedNodes.length) {
                shouldHide = true;
            }
        });

        if (shouldHide) {
            buildAndHideElements();
        }
    });

    /* -------------------------- Run section -------------------------- */
    // Listen for messages from popup
    browser.runtime.onMessage.addListener((message) => {
        console.log(`Message received: ${message.command}`);
        if (message.command === "updateSettings") {
            settings = message.settings;
            useSettings();
            return Promise.resolve({ status: "Settings Applied" });
        }
    });

    loadSettings();

    // Run initially
    buildAndHideElements();

    // Start observing the document with the configured parameters
    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });
})();
