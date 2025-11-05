// Define default settings once
const defaultSettings = {
    enableExtension: true,

    hideThumbnails: false,
    grayscaleImages: false,
    hideNonVidShelves: true,
    hideRelatedVids: false,
    hideHomePage: false,
};

// General constants
const extensionName = "MinTube";

// Selector constants
const thumbnailSelectors = [
    "ytd-thumbnail",
    ".yt-lockup-view-model-wiz__content-image",
    "#thumbnail",
    "yt-thumbnail-view-model",
    ".yt-lockup-view-model__content-image",
    "yt-touch-feedback-shape"
];
const nonVidShelfSelectors = [
    "ytd-rich-section-renderer",
    "ytd-reel-shelf-renderer",
    'a.yt-simple-endpoint[title="Shorts"]',
];
const relatedVidsSelectors = [
    "#related",
    ".ytp-ce-element",
    "div.videowall-endscreen",
    "div.ytp-endscreen-content",
];
const homePageSelectors = [
    'ytd-browse[page-subtype="home"]',
    'a.yt-simple-endpoint[title="Home"]',
];

// Stylesheet element constants
const stylesheetID = "mintube-extension-styles";
