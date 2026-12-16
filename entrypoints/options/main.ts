import { marked } from "marked";
import changelog from "@/CHANGELOG.md?raw";
import { optionDescriptions } from "@/utils/options";

const list = document.getElementById("options")!;
for (const { label, description } of optionDescriptions) {
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    detail.textContent = description;
    list.append(term, detail);
}

// CHANGELOG.md is bundled at build time from this repository. Parse its HTML with DOMParser
// (inert: no scripts run) instead of setting innerHTML, which AMO's linter flags.
const html = marked.parse(changelog, { async: false });
document.getElementById("changelog")!.append(...new DOMParser().parseFromString(html, "text/html").body.childNodes);
