(() => {
    console.log("YouTube Focus Extension - Content Script Loaded");
    /* -------------------------- Settings section -------------------------- */
    // Create settings variable (with defaults)
    var settings = {
        hideThumbnails: true,
        hideNonVidShelfs: true,
        hideRecommendations: true,
    };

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

                // Apply settings
                hideElementsUsingSettings();
            })
            .catch((error) => {
                console.error("FocusTube error: ", error);
            });
    }

    /* -------------------------- Selector and Styling section -------------------------- */
    // Initialize thumbnail selectors for each element
    const thumbnailSelectors = [
        "ytd-thumbnail",
        ".yt-lockup-view-model-wiz__content-image",
    ];
    const nonVidShelfSelectors = [
        "ytd-rich-shelf-renderer",
        "ytd-reel-shelf-renderer",
    ];
    const recommendSelectors = ['ytd-browse[page-subtype="home"]', "#related"]; //"ytd-watch-next-secondary-results-renderer"\

    // Initialize stylesheet
    const stylesheetID = "youtube-focus-extension-styles";
    const stylesheet = getOrCreateStylesheet();

    /**
     * Get the stylesheet to be used or create it if it does not exist
     * @returns {Element} The stylesheet element used by the extension
     */
    function getOrCreateStylesheet() {
        var stylesheetElement;
        if (!document.getElementById(stylesheetID)) {
            // If stylesheet does not exist create one and append it
            stylesheetElement = document.createElement("style");
            stylesheetElement.id = stylesheetID;
            document.head.appendChild(stylesheetElement);
        } else {
            // Else retrieve it
            stylesheetElement = document.getElementById(stylesheetID);
        }
        return stylesheetElement;
    }

    /**
     * Build a collection of selectors for elements user wants to hide
     * @returns {string[]} A string of selectors
     */
    function buildListOfSelectors() {
        var listOfSelectors = [];
        if (settings.hideThumbnails)
            listOfSelectors.push.apply(listOfSelectors, thumbnailSelectors);
        if (settings.hideNonVidShelfs)
            listOfSelectors.push.apply(listOfSelectors, nonVidShelfSelectors);
        if (settings.hideRecommendations)
            listOfSelectors.push.apply(listOfSelectors, recommendSelectors);
        console.log(listOfSelectors);
        return listOfSelectors;
    }

    /**
     * Set CSS display value for select DOM elements
     * @param {String[]} listOfSelectors Selectors for DOM elements to set
     * @param {String[]} displayValue CSS display value to set matching elements to
     */
    function setDisplayOfElements(listOfSelectors, displayValue) {
        var stylesheetContent = "";
        stylesheetContent += listOfSelectors.join(", ");
        stylesheetContent += ` { display: ${displayValue} !important }`;
        stylesheet.textContent = stylesheetContent;
        console.log(stylesheet.textContent);
    }

    /**
     * Hide all elements according to settings
     */
    function hideElementsUsingSettings() {
        const listOfSelectorsToHide = buildListOfSelectors();
        setDisplayOfElements(listOfSelectorsToHide, "none");
    }

    /* -------------------------- Run section -------------------------- */
    hideElementsUsingSettings();
    loadSettings();
    // Listen for messages from popup
    browser.runtime.onMessage.addListener((message) => {
        if (message.command === "updateSettings") {
            settings = message.settings;
            hideElementsUsingSettings();
            return Promise.resolve({ status: "Settings Applied" });
        }
    });
})();
