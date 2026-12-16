#!/usr/bin/env node
// Checks whether Firefox Add-ons (AMO) already has a version of the add-on, so a re-run of the
// publish workflow can skip `web-ext sign` instead of failing on a duplicate version.
// Writes exists=true|false to $GITHUB_OUTPUT. Exits 1 if the version exists but was disabled
// (rejected), since AMO never accepts the same version number twice: bump the version instead.
// Docs: https://mozilla.github.io/addons-server/topics/api/addons.html#versions-list
//       https://mozilla.github.io/addons-server/topics/api/auth.html
//
// Env: WEB_EXT_API_KEY (JWT issuer), WEB_EXT_API_SECRET (JWT secret)
// Usage: node amo-version-exists.js <add-on guid> <version>

const crypto = require('crypto');
const fs = require('fs');

const API = process.env.AMO_API_BASE || 'https://addons.mozilla.org'; // override only for local testing

function jwt(issuer, secret) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const unsigned = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({
    iss: issuer,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + 60,
  })}`;
  return `${unsigned}.${crypto.createHmac('sha256', secret).update(unsigned).digest('base64url')}`;
}

async function getJson(url, issuer, secret) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { Authorization: `JWT ${jwt(issuer, secret)}` } });
      if (res.ok) return res.json();
      if (res.status !== 429 && res.status < 500) {
        throw Object.assign(new Error(`GET ${url} failed (${res.status}): ${await res.text()}`), { fatal: true });
      }
      if (i >= 4) throw new Error(`GET ${url} failed (${res.status})`);
      console.log(`GET ${url} returned ${res.status}; retrying...`);
    } catch (err) {
      if (err.fatal || i >= 4) throw err;
      console.log(`GET ${url} failed (${err.message}); retrying...`);
    }
    await new Promise((r) => setTimeout(r, 5000 * 2 ** (i - 1)));
  }
}

async function main() {
  const [guid, version] = process.argv.slice(2);
  if (!guid || !version) throw new Error('Usage: amo-version-exists.js <add-on guid> <version>');
  const issuer = process.env.WEB_EXT_API_KEY;
  const secret = process.env.WEB_EXT_API_SECRET;
  if (!issuer || !secret) throw new Error('Missing WEB_EXT_API_KEY or WEB_EXT_API_SECRET');

  // all_with_unlisted needs the add-on's author credentials and includes versions awaiting review.
  let url = `${API}/api/v5/addons/addon/${encodeURIComponent(guid)}/versions/?filter=all_with_unlisted&page_size=50`;
  let found;
  while (url && !found) {
    const page = await getJson(url, issuer, secret);
    found = (page.results || []).find((v) => v.version === version);
    url = page.next;
  }

  const output = (value) => {
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `exists=${value}\n`);
  };
  if (!found) {
    console.log(`AMO has no version ${version} yet; submitting.`);
    return output(false);
  }
  const status = found.file && found.file.status;
  if (status === 'disabled') {
    throw new Error(`AMO already has version ${version} but it is disabled (rejected). Bump the version to resubmit.`);
  }
  console.log(`AMO already has version ${version} (file status: ${status}); skipping submission.`);
  output(true);
}

main().catch((err) => {
  console.error(`::error::${err.message}`);
  process.exit(1);
});
