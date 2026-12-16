import { resolve } from "node:path";
import { defineConfig } from "wxt";
import { extensionName } from "./utils/constants.js";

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
        ...(browser === "firefox" && {
            browser_specific_settings: {
                gecko: {
                    // No personal data collected; required by AMO and must stay in every later version.
                    data_collection_permissions: { required: ["none"] },
                    id: "{4a8e4a26-171e-438f-90ef-d3f3f4b652b4}",
                    strict_min_version: "109.0",
                },
            },
        }),
    }),

    hooks: {
        // Ship LICENSE and README.md in each build, as the old build.js did.
        "build:publicAssets": (_wxt, files) => {
            for (const file of ["LICENSE", "README.md"]) {
                files.push({ absoluteSrc: resolve(file), relativeDest: file });
            }
        },
    },
});
