#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const BUILD_TARGET = process.argv[2] || 'all';
const SRC_DIR = __dirname;
const DIST_DIR = path.join(SRC_DIR, 'dist');

// Read version from package.json (single source of truth)
const packageJson = JSON.parse(fs.readFileSync(path.join(SRC_DIR, 'package.json'), 'utf8'));
const VERSION = packageJson.version;

// Source directory structure (use single unified source - prefer firefox for browser API compatibility)
const SOURCE_DIR = path.join(SRC_DIR, 'base');

// Directories to copy from source
const DIRS_TO_COPY = [
  'src',
  'assets'
];

// Files to copy from root
const ROOT_FILES_TO_COPY = [
  'LICENSE',
  'README.md'
];

// Polyfill source (copied into dist if available)
const POLYFILL_SRC = path.join(SRC_DIR, 'node_modules/webextension-polyfill/dist/browser-polyfill.js');
const POLYFILL_DEST_RELATIVE = path.join('src', 'vendor', 'browser-polyfill.js');

/**
 * Create manifest for a specific browser
 * @param {string} browser - 'chrome' or 'firefox'
 * @returns {object} Manifest object
 */
function createManifest(browser) {
  const manifest = {
    manifest_version: 3,
    name: "MinTube",
    description: "Make youtube less distracting by hiding and modifying various elements such as thumbnails, shorts, recommendations etc.",
    version: VERSION,
    icons: {
      "32": "assets/icons/icon.png",
      "64": "assets/icons/icon@2x.png"
    },
    action: {
      default_icon: "assets/icons/icon.png",
      default_title: "MinTube",
      default_popup: "src/popup/popup.html"
    },
    permissions: ["activeTab", "storage", "tabs"],
    host_permissions: ["*://*.youtube.com/*"],
    content_scripts: [
      {
        matches: ["*://*.youtube.com/*"],
        js: [
          "src/vendor/browser-polyfill.js",
          "src/content/constants.js",
          "src/content/main.js"
        ]
      }
    ]
  };

  // Add Firefox-specific settings
  if (browser === 'firefox') {
    manifest.browser_specific_settings = {
      gecko: {
        // Declares that MinTube collects no personal data. Required by AMO; once shipped,
        // every later version must keep it.
        // https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/
        data_collection_permissions: { required: ["none"] },
        id: "{4a8e4a26-171e-438f-90ef-d3f3f4b652b4}",
        strict_min_version: "109.0"
      }
    };
  }

  return manifest;
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  ensureDir(destDir);
  fs.copyFileSync(src, dest);
}

function copyDirectory(src, dest) {
  ensureDir(dest);
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      copyFile(srcPath, destPath);
    }
  }
}

function buildBrowser(browser) {
  console.log(`Building for ${browser}...`);
  
  const browserDir = path.join(DIST_DIR, browser);
  
  // Clean existing build
  if (fs.existsSync(browserDir)) {
    fs.rmSync(browserDir, { recursive: true, force: true });
  }
  ensureDir(browserDir);
  
  // Copy source directories
  for (const dir of DIRS_TO_COPY) {
    const src = path.join(SOURCE_DIR, dir);
    const dest = path.join(browserDir, dir);
    if (fs.existsSync(src)) {
      copyDirectory(src, dest);
    }
  }
  
  // Copy root files
  for (const file of ROOT_FILES_TO_COPY) {
    const src = path.join(SRC_DIR, file);
    const dest = path.join(browserDir, file);
    if (fs.existsSync(src)) {
      copyFile(src, dest);
    }
  }

  // Copy polyfill if present
  if (fs.existsSync(POLYFILL_SRC)) {
    const polyfillDest = path.join(browserDir, POLYFILL_DEST_RELATIVE);
    ensureDir(path.dirname(polyfillDest));
    copyFile(POLYFILL_SRC, polyfillDest);
  }
  
  // Write browser-specific manifest
  const manifest = createManifest(browser);
  fs.writeFileSync(
    path.join(browserDir, 'manifest.json'),
    JSON.stringify(manifest, null, 4)
  );
  
  console.log(`✓ ${browser} build complete: ${browserDir}`);
}

// Main build logic
if (BUILD_TARGET === 'chrome') {
  buildBrowser('chrome');
} else if (BUILD_TARGET === 'firefox') {
  buildBrowser('firefox');
} else if (BUILD_TARGET === 'all') {
  buildBrowser('chrome');
  buildBrowser('firefox');
  console.log('\n✓ All builds complete!');
  console.log(`  Chrome: dist/chrome/`);
  console.log(`  Firefox: dist/firefox/`);
} else {
  console.error(`Unknown target: ${BUILD_TARGET}`);
  console.error('Usage: node build.js [chrome|firefox|all]');
  process.exit(1);
}

