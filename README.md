# MinTube

Web extension to make youtube less addictive, possible productive

## What each option hides

<!-- options:start -->
| Option | What it does |
| --- | --- |
| On/off switch | Turns all of MinTube on or off. |
| Hide Thumbnails | Hides video thumbnails on home, search, channel and watch pages, so you pick videos by title. |
| Black & White Images | Shows every image on YouTube in grayscale. |
| Hide Shorts | Hides Shorts shelves (home, subscriptions, search results, channel pages, next to videos) and the Shorts link in the sidebar. On by default. |
| Hide Playables | Hides Playables (mini-game) shelves on the home page and the Playables link in the sidebar. On by default. |
| Hide Suggested Videos | Hides the recommended videos next to or below the video you're watching, the creator's end-screen cards, the grid of suggestions when a video ends, and the autoplay "Up next" countdown. |
| Hide HomePage | Hides the home page feed and the Home link in the sidebar. |
<!-- options:end -->

MinTube only hides things on the page. Links and URLs still work, and a channel's own Shorts tab stays visible.

## Building

Requires Node.js 22 and npm. Built with [WXT](https://wxt.dev).

```sh
npm ci
npm run dev             # Chrome with live reload (npm run dev:firefox for Firefox)
npm run build:all       # unpacked builds in dist/chrome and dist/firefox
npm run package:all     # dist/chrome.zip, dist/firefox.zip and dist/sources.zip
```

## Selectors

### Thumbnails

| Selector                                   | Description                                 |
| ------------------------------------------ | ------------------------------------------- |
| `ytd-thumbnail`                            | General thumbnail for videos across website |
| `.yt-lockup-view-model-wiz__content-image` | Appeared once when loading YouTube          |
| `#thumbnail`                               | Common div container for thumbnail elements |

### Shorts

| Selector                                                    | Description                                       |
| ----------------------------------------------------------- | ------------------------------------------------- |
| `ytd-reel-shelf-renderer`                                   | Reels/Shorts shelf typically on subscription page |
| `ytd-rich-section-renderer:has(ytd-reel-shelf-renderer)`    | Home page sections containing a Shorts shelf      |
| `ytd-rich-section-renderer:has(ytm-shorts-lockup-view-model)` | Home page sections containing Shorts items      |
| `a.yt-simple-endpoint[title="Shorts"]`                      | Shorts link in the expanded sidebar               |
| `ytd-mini-guide-entry-renderer:has(a[href^="/shorts"])`     | Shorts link in the collapsed sidebar              |
| `grid-shelf-view-model:has(ytm-shorts-lockup-view-model)`   | Shorts shelves in search results                  |

### Playables

| Selector                                                     | Description                                 |
| ------------------------------------------------------------ | ------------------------------------------- |
| `ytd-rich-section-renderer:has(mini-game-card-view-model)`   | Home page sections holding Playables game cards |
| `ytd-rich-section-renderer:has(a[href*="/playables"])`       | Home page sections linking to Playables     |
| `a.yt-simple-endpoint[title="Playables"]`                    | Playables link in the sidebar navigation    |

### Related Videos

| Selector                    | Description                                              |
| --------------------------- | -------------------------------------------------------- |
| `#related`                  | Related videos section on watch page beneath main video  |
| `.ytp-ce-element`           | End video suggestion (typically set by content creators) |
| `div.videowall-endscreen`   | Parent container for YouTube's post-video suggestions    |
| `div.ytp-endscreen-content` | Child container for YouTube's post-video suggestions     |
| `.ytp-autonav-endscreen-countdown-overlay` | Autoplay "Up next" countdown when a video ends |

### HomePage

| Selector                                    | Description                            |
| ------------------------------------------- | -------------------------------------- |
| `ytd-browse[page-subtype=&quot;home&quot;]` | Main browse container on the home page |
| `a.yt-simple-endpoint[title="Home"]`        | Home link in the sidebar navigation    |
| `ytd-mini-guide-entry-renderer a[aria-label="Home"]` | Home link in the collapsed sidebar |
