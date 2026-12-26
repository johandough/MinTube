import { browser } from "wxt/browser";

export type Settings = {
    enableExtension: boolean;

    hideThumbnails: boolean;
    grayscaleImages: boolean;
    hideShorts: boolean;
    hidePlayables: boolean;
    hideRelatedVids: boolean;
    hideHomePage: boolean;
};

// Messages the popup sends to the content script
export type Message =
    | { command: "updateSettings"; settings: Settings }
    | { command: "resetSettings" };

// Define default settings once
export const defaultSettings: Settings = {
    enableExtension: true,

    hideThumbnails: false,
    grayscaleImages: false,
    hideShorts: true,
    hidePlayables: true,
    hideRelatedVids: false,
    hideHomePage: false,
};

// General constants
export const extensionName = "MinTube";

// Selector constants
export const thumbnailSelectors = [
    "ytd-thumbnail",
    ".yt-lockup-view-model-wiz__content-image",
    "#thumbnail",
    "yt-thumbnail-view-model",
    ".yt-lockup-view-model__content-image",
    "yt-touch-feedback-shape"
];
export const shortsSelectors = [
    "ytd-reel-shelf-renderer",
    "ytd-rich-section-renderer:has(ytd-reel-shelf-renderer)",
    "ytd-rich-section-renderer:has(ytm-shorts-lockup-view-model)",
    'a.yt-simple-endpoint[title="Shorts"]',
    // Collapsed sidebar: its links have no title (inspected live 2026-12-25)
    'ytd-mini-guide-entry-renderer a[aria-label="Shorts"]',
    // Shorts shelf in search results (markup inspected live on youtube.com/results, 2026-12-16)
    "grid-shelf-view-model:has(ytm-shorts-lockup-view-model)",
];
export const playablesSelectors = [
    'ytd-rich-section-renderer:has(mini-game-card-view-model)',
    'ytd-rich-section-renderer:has(a[href*="/playables"])',
    'a.yt-simple-endpoint[title="Playables"]',
];
export const relatedVidsSelectors = [
    "#related",
    ".ytp-ce-element",
    "div.videowall-endscreen",
    "div.ytp-endscreen-content",
    // Autoplay "Up next" countdown at the end of a video (inspected live 2026-12-16)
    ".ytp-autonav-endscreen-countdown-overlay",
];
export const homePageSelectors = [
    'ytd-browse[page-subtype="home"]',
    'a.yt-simple-endpoint[title="Home"]',
    // Collapsed sidebar: its links have no title (inspected live 2026-12-25)
    'ytd-mini-guide-entry-renderer a[aria-label="Home"]',
];

// Stylesheet element constants
export const stylesheetID = "mintube-extension-styles";

/**
 * 2.2.0 split hideNonVidShelves into hideShorts and hidePlayables. Carry a saved value over to
 * both new keys once, then remove the old key, so users keep their choice.
 */
export async function migrateSettings(): Promise<void> {
    const { hideNonVidShelves } = await browser.storage.sync.get("hideNonVidShelves");
    if (typeof hideNonVidShelves !== "boolean") return;
    await browser.storage.sync.set({ hideShorts: hideNonVidShelves, hidePlayables: hideNonVidShelves });
    await browser.storage.sync.remove("hideNonVidShelves");
}
