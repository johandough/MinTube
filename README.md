# MinTube

Web extension to make youtube less addictive, possible productive

## Selectors

### Thumbnails

| Selector                                   | Description                                 |
| ------------------------------------------ | ------------------------------------------- |
| `ytd-thumbnail`                            | General thumbnail for videos across website |
| `.yt-lockup-view-model-wiz__content-image` | Appeared once when loading YouTube          |
| `#thumbnail`                               | Common div container for thumbnail elements |

### Shorts

| Selector                                         | Description                                         |
| ------------------------------------------------ | --------------------------------------------------- |
| `ytd-rich-section-renderer:has(...)`             | Home page shelves containing Shorts                 |
| `ytd-reel-shelf-renderer`                        | Reels/Shorts shelf typically on subscription page   |
| `a.yt-simple-endpoint[title=&quot;Shorts&quot;]` | Shorts link in the sidebar navigation               |

### Playables

| Selector                                          | Description                                |
| ------------------------------------------------- | ------------------------------------------ |
| `ytd-rich-section-renderer:has(a[href*=playables])` | Home page shelves containing Playables     |
| `a.yt-simple-endpoint[title="Playables"]`         | Playables link in the sidebar navigation   |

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
