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

### Non-Video Shelves / Shorts

| Selector                                         | Description                                         |
| ------------------------------------------------ | --------------------------------------------------- |
| `ytd-rich-section-renderer`                      | Shelves on YouTube home page (shorts and playables) |
| `ytd-reel-shelf-renderer`                        | Reels/Shorts shelf typically on subscription page   |
| `a.yt-simple-endpoint[title=&quot;Shorts&quot;]` | Shorts link in the sidebar navigation               |

### Related Videos

| Selector                    | Description                                              |
| --------------------------- | -------------------------------------------------------- |
| `#related`                  | Related videos section on watch page beneath main video  |
| `.ytp-ce-element`           | End video suggestion (typically set by content creators) |
| `div.videowall-endscreen`   | Parent container for YouTube's post-video suggestions    |
| `div.ytp-endscreen-content` | Child container for YouTube's post-video suggestions     |

### HomePage

| Selector                                    | Description                            |
| ------------------------------------------- | -------------------------------------- |
| `ytd-browse[page-subtype=&quot;home&quot;]` | Main browse container on the home page |
| `a.yt-simple-endpoint[title="Home"]`        | Home link in the sidebar navigation    |
