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
];
export const playablesSelectors = [
    'ytd-rich-section-renderer:has(a[href*="/playables"])',
    'a.yt-simple-endpoint[title="Playables"]',
];
export const relatedVidsSelectors = [
    "#related",
    ".ytp-ce-element",
    "div.videowall-endscreen",
    "div.ytp-endscreen-content",
];
export const homePageSelectors = [
    'ytd-browse[page-subtype="home"]',
    'a.yt-simple-endpoint[title="Home"]',
];

// Stylesheet element constants
export const stylesheetID = "mintube-extension-styles";
