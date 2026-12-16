# MinTube

Web extension to make youtube less addictive, possible productive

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
| `yt-tab-shape[tab-title="Shorts"]`                          | Shorts tab on channel pages                       |
| `a.yt-simple-endpoint[title="Shorts"]`                      | Shorts link in the sidebar navigation             |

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
