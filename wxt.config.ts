import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "wxt";
import { extensionName } from "./utils/constants";
import { readmeOptionsEnd, readmeOptionsStart, readmeOptionsTable } from "./utils/options";

// Docs: https://wxt.dev/guide/essentials/config/manifest
export default defineConfig({
    // Write the same paths build.js (removed) used (dist/chrome, dist/firefox, dist/<browser>.zip),
    // so the publish workflow and the manifest checks keep working unchanged.
    outDir: "dist",
    outDirTemplate: "{{browser}}",
    zip: {
        artifactTemplate: "{{browser}}.zip",
        sourcesTemplate: "sources.zip",
    },

    // Keep the built code readable, as it was before bundling (easier store review and debugging).
    vite: () => ({ build: { minify: false } }),

    // WXT defaults Firefox to MV2; MinTube ships MV3 everywhere.
    manifestVersion: 3,

    manifest: ({ browser }) => ({
        name: extensionName,
        description:
            "Make youtube less distracting by hiding and modifying various elements such as thumbnails, shorts, recommendations etc.",
        icons: {
            32: "assets/icons/icon.png",
            64: "assets/icons/icon@2x.png",
        },
        action: {
            default_icon: "assets/icons/icon.png",
        },
        permissions: ["activeTab", "storage", "tabs"],
        host_permissions: ["*://*.youtube.com/*"],
        // The :has() selectors need Chrome 105+ (Firefox 121+, below).
        ...(browser !== "firefox" && { minimum_chrome_version: "105" }),
        ...(browser === "firefox" && {
            browser_specific_settings: {
                gecko: {
                    // No personal data collected; required by AMO and must stay in every later version.
                    data_collection_permissions: { required: ["none"] },
                    id: "{4a8e4a26-171e-438f-90ef-d3f3f4b652b4}",
                    strict_min_version: "121.0",
                },
            },
        }),
    }),

    hooks: {
        // The About page and the README share utils/options.ts; stop the build if the README table drifts.
        "build:before": () => {
            const readme = readFileSync(resolve("README.md"), "utf8");
            const start = readme.indexOf(readmeOptionsStart);
            const end = readme.indexOf(readmeOptionsEnd);
            const table = start < 0 || end < 0 ? null : readme.slice(start + readmeOptionsStart.length, end).trim();
            if (table !== readmeOptionsTable()) {
                throw new Error(
                    `README.md's options table doesn't match utils/options.ts. Put this between ${readmeOptionsStart} and ${readmeOptionsEnd}:\n\n${readmeOptionsTable()}\n`,
                );
            }
        },
        // Ship LICENSE and README.md in each build, as the old build.js did.
        "build:publicAssets": (_wxt, files) => {
            for (const file of ["LICENSE", "README.md"]) {
                files.push({ absoluteSrc: resolve(file), relativeDest: file });
            }
        },
    },
});
