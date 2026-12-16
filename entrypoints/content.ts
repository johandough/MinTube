import { browser } from "wxt/browser";
import { defineContentScript } from "wxt/utils/define-content-script";
import {
    defaultSettings,
    extensionName,
    homePageSelectors,
    migrateSettings,
    type Message,
    playablesSelectors,
    relatedVidsSelectors,
    shortsSelectors,
    type Settings,
    stylesheetID,
    thumbnailSelectors,
} from "@/utils/constants";

export default defineContentScript({
    matches: ["*://*.youtube.com/*"],
    main,
});

function main() {
    /* -------------------------- Settings section -------------------------- */
    // Create settings variable (with defaults)
    let settings = { ...defaultSettings };

    /**
     * Load settings from browser storage
     */
    function loadSettings() {
        browser.storage.sync
            .get(defaultSettings)
            .then((stored) => {
                const items = stored as Settings;
                // Update displayed toggles to reflect loaded settings
                settings.enableExtension = items.enableExtension;

                settings.hideThumbnails = items.hideThumbnails;
                settings.grayscaleImages = items.grayscaleImages;
                settings.hideShorts = items.hideShorts;
                settings.hidePlayables = items.hidePlayables;
                settings.hideRelatedVids = items.hideRelatedVids;
                settings.hideHomePage = items.hideHomePage;

                // Apply settings
                updateStyles();
            })
            .catch((error) => {
                console.error(`${extensionName} error: `, error);
            });
    }

    /* -------------------------- Selector and Styling section -------------------------- */
    /**
     * Get the stylesheet to be used or create it if it does not exist
     * @returns {HTMLStyleElement} The stylesheet element used by the extension
     */
    function getOrCreateStylesheet(): HTMLStyleElement {
        let stylesheetElement: HTMLStyleElement;
        if (!document.getElementById(stylesheetID)) {
            // If stylesheet does not exist create one and append it
            stylesheetElement = document.createElement("style");
            stylesheetElement.id = stylesheetID;
            document.head.appendChild(stylesheetElement);
        } else {
            // Else retrieve it
            stylesheetElement = document.getElementById(stylesheetID) as HTMLStyleElement;
        }
        return stylesheetElement;
    }

    /**
     * Build a collection of selectors for elements user wants to hide
     * @returns {string[]} A string of selectors
     */
    function buildListOfSelectors(): string[] {
        let listOfSelectors: string[] = [];
        if (settings.hideThumbnails)
            listOfSelectors.push.apply(listOfSelectors, thumbnailSelectors);
        if (settings.hideShorts)
            listOfSelectors.push.apply(listOfSelectors, shortsSelectors);
        if (settings.hidePlayables)
            listOfSelectors.push.apply(listOfSelectors, playablesSelectors);
        if (settings.hideRelatedVids)
            listOfSelectors.push.apply(listOfSelectors, relatedVidsSelectors);
        if (settings.hideHomePage)
            listOfSelectors.push.apply(listOfSelectors, homePageSelectors);
        return listOfSelectors;
    }

    /**
     * Set CSS display value for select DOM elements
     * @param {String[]} listOfSelectors Selectors for DOM elements to set
     * @param {String[]} displayValue CSS display value to set matching elements to
     */
    function setDisplayOfElements(listOfSelectors: string[], displayValue: string) {
        // One rule per selector so an unsupported selector only drops itself
        stylesheet.textContent += listOfSelectors
            .map((selector) => `${selector} { display: ${displayValue} !important }\n`)
            .join("");
    }

    /**
     * Hide all elements according to settings
     */
    function updateStyles() {
        stylesheet.textContent = "";
        if (settings.enableExtension) {
            // Grayscale images
            if (settings.grayscaleImages) {
                stylesheet.textContent += `
                img {
                    filter: grayscale(100%);
                }`;
            }
            // Hide selected elements
            const listOfSelectorsToHide = buildListOfSelectors();
            setDisplayOfElements(listOfSelectorsToHide, "none");
        }
    }

    /* -------------------------- Run section -------------------------- */
    // Create stylesheet
    const stylesheet = getOrCreateStylesheet();

    // Load and use settings
    migrateSettings().catch(() => {}).then(loadSettings);
    updateStyles();

    // Listen for storage changes (so tabs update when settings change from other tabs/popups)
    browser.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === "sync") {
            // Reload settings when storage changes
            loadSettings();
        }
    });

    // Reload settings when tab becomes visible (for inactive/background tabs)
    document.addEventListener("visibilitychange", () => {
        if (!document.hidden) {
            // Tab became visible, reload settings to ensure they're up to date
            loadSettings();
        }
    });

    // Also reload settings when window regains focus (additional safety check)
    window.addEventListener("focus", () => {
        loadSettings();
    });

    // Listen for messages from popup
    browser.runtime.onMessage.addListener((message: Message) => {
        if (message.command === "updateSettings") {
            settings = message.settings;
            updateStyles();
            return Promise.resolve({ status: "Settings Applied" });
        } else if (message.command === "resetSettings") {
            // Persist defaults and apply immediately
            return browser.storage.sync
                .set({ ...defaultSettings })
                .then(() => {
                    settings = { ...defaultSettings };
                    updateStyles();
                    return { status: "Settings Reset" };
                });
        }
    });
}
