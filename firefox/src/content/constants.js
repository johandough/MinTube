// Define default settings once
const defaultSettings = {
    enableExtension: true,
    hideThumbnails: true,
    hideNonVidShelves: true,
    hideRelatedVids: true,
    hideHomePage: false,
};

// General constants
const extensionName = "MinTube";

// Selector constants
const thumbnailSelectors = [
    "ytd-thumbnail",
    ".yt-lockup-view-model-wiz__content-image",
    "#thumbnail",
];
const nonVidShelfSelectors = [
    "ytd-rich-section-renderer",
    "ytd-reel-shelf-renderer",
    'a.yt-simple-endpoint[title="Shorts"]',
];
const relatedVidsSelectors = ["#related", ".ytp-ce-element"];
const homePageSelectors = ['ytd-browse[page-subtype="home"]'];

// Stylesheet element constants
const stylesheetID = "mintube-extension-styles";
