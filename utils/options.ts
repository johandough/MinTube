// What each popup option hides. The single source for the About page and the README table:
// the build fails if the README table between the options markers doesn't match readmeOptionsTable().
export const optionDescriptions = [
    { label: "On/off switch", description: "Turns all of MinTube on or off." },
    {
        label: "Hide Thumbnails",
        description: "Hides video thumbnails on home, search, channel and watch pages, so you pick videos by title.",
    },
    { label: "Black & White Images", description: "Shows every image on YouTube in grayscale." },
    {
        label: "Hide Shorts",
        description:
            "Hides Shorts shelves (home, subscriptions, search results, channel pages, next to videos) and the Shorts link in the sidebar. On by default.",
    },
    {
        label: "Hide Playables",
        description:
            "Hides Playables (mini-game) shelves on the home page and the Playables link in the sidebar. On by default.",
    },
    {
        label: "Hide Suggested Videos",
        description:
            "Hides the recommended videos next to or below the video you're watching, the creator's end-screen cards, the grid of suggestions when a video ends, and the autoplay \"Up next\" countdown.",
    },
    { label: "Hide HomePage", description: "Hides the home page feed and the Home link in the sidebar." },
];

export const readmeOptionsStart = "<!-- options:start -->";
export const readmeOptionsEnd = "<!-- options:end -->";

/** The README's "What each option hides" table, as Markdown. */
export function readmeOptionsTable(): string {
    const rows = optionDescriptions.map((o) => `| ${o.label} | ${o.description} |`);
    return ["| Option | What it does |", "| --- | --- |", ...rows].join("\n");
}
