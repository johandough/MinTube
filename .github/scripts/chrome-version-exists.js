#!/usr/bin/env node
// Checks whether the Chrome Web Store already has a version submitted or published, so a re-run
// of the publish workflow can skip `wxt submit` instead of failing on a duplicate version.
// Writes exists=true|false to $GITHUB_OUTPUT.
//
// With --submit-draft, it instead submits the item's current draft for review, then fails unless
// the submitted revision holds <version>. The workflow uses this when `wxt submit` fails, to cover
// a previous run that uploaded this version but failed before submitting it: the store then
// refuses the repeat upload, but the draft already holds the version.
// Auth: a service account linked in the Developer Dashboard (Account section).
// Docs: https://developer.chrome.com/docs/webstore/using-api
//       https://developer.chrome.com/docs/webstore/service-accounts
//
// Env: CHROME_SERVICE_ACCOUNT_KEY (JSON key), CHROME_PUBLISHER_ID, CHROME_EXTENSION_ID
// Usage: node chrome-version-exists.js <version> [--submit-draft]
//
// Network errors, 429s and 5xx responses are retried.

const crypto = require('crypto');
const fs = require('fs');

const SCOPE = 'https://www.googleapis.com/auth/chromewebstore';
const API = process.env.CHROME_API_BASE || 'https://chromewebstore.googleapis.com'; // override only for local testing

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// fetch with retries for network errors, 429 and 5xx. Bodies here are Buffers, so they can be resent.
async function fetchWithRetry(url, options, attempts = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, options);
      if ((res.status === 429 || res.status >= 500) && i < attempts) {
        console.log(`${options.method} ${url} returned ${res.status}; retrying (${i}/${attempts - 1})...`);
      } else {
        return res;
      }
    } catch (err) {
      if (i >= attempts) throw err;
      console.log(`${options.method} ${url} failed (${err.message}); retrying (${i}/${attempts - 1})...`);
    }
    await sleep(5000 * 2 ** (i - 1));
  }
}

async function getAccessToken(key) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: key.client_email,
    scope: SCOPE,
    aud: key.token_uri || 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = crypto.sign('RSA-SHA256', Buffer.from(unsigned), key.private_key).toString('base64url');

  const res = await fetchWithRetry(key.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`Token request failed (${res.status}): ${JSON.stringify(body)}`);
  return body.access_token;
}

async function call(token, method, url, body) {
  const res = await fetchWithRetry(url, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    body,
    duplex: body ? 'half' : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  if (!res.ok) throw new Error(`${method} ${url} failed (${res.status}): ${text}`);
  return json;
}

// True if `revision` (an ItemRevisionStatus) holds `version` in a state that needs no new submission.
function holdsVersion(revision, version) {
  if (!revision || ['REJECTED', 'CANCELLED'].includes(revision.state)) return false;
  return (revision.distributionChannels || []).some((c) => c.crxVersion === version);
}

async function main() {
  const [version, mode] = process.argv.slice(2);
  if (!version) throw new Error('Missing version argument');

  const key = JSON.parse(requireEnv('CHROME_SERVICE_ACCOUNT_KEY'));
  const item = `publishers/${requireEnv('CHROME_PUBLISHER_ID')}/items/${requireEnv('CHROME_EXTENSION_ID')}`;
  const token = await getAccessToken(key);

  if (mode === '--submit-draft') {
    console.log('Submitting the current draft for review...');
    const publish = await call(token, 'POST', `${API}/v2/${item}:publish`);
    console.log(JSON.stringify(publish));
    const after = await call(token, 'GET', `${API}/v2/${item}:fetchStatus`);
    if (!holdsVersion(after.submittedItemRevisionStatus, version) && !holdsVersion(after.publishedItemRevisionStatus, version)) {
      throw new Error(`The draft did not hold version ${version}, so it was not this run's upload. See the wxt submit error above.`);
    }
    console.log(`Version ${version} submitted from the draft.`);
    return;
  }

  const status = await call(token, 'GET', `${API}/v2/${item}:fetchStatus`);
  let exists = false;
  for (const [label, revision] of [
    ['published', status.publishedItemRevisionStatus],
    ['submitted', status.submittedItemRevisionStatus],
  ]) {
    if (holdsVersion(revision, version)) {
      console.log(`Version ${version} is already ${label} (state: ${revision.state}); skipping submit.`);
      exists = true;
    }
  }
  if (!exists) console.log(`Version ${version} is not on the Chrome Web Store yet.`);
  fs.appendFileSync(requireEnv('GITHUB_OUTPUT'), `exists=${exists}\n`);
}

main().catch((err) => {
  console.error(`::error::${err.message}`);
  process.exit(1);
});
