#!/usr/bin/env node
// Uploads a zip to the Chrome Web Store (API v2) and submits it for review.
// Auth: a service account linked in the Developer Dashboard (Account section).
// Docs: https://developer.chrome.com/docs/webstore/using-api
//       https://developer.chrome.com/docs/webstore/service-accounts
//
// Env: CHROME_SERVICE_ACCOUNT_KEY (JSON key), CHROME_PUBLISHER_ID, CHROME_EXTENSION_ID
// Usage: node chrome-publish.js <path-to-zip> <version>
//
// Safe to re-run: if this version is already submitted or published it does nothing, and if the
// store refuses the upload because this version was already uploaded, it goes on to submit it.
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

class ApiError extends Error {
  constructor(message, status, text) {
    super(message);
    this.status = status;
    this.text = text;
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
  if (!res.ok) throw new ApiError(`${method} ${url} failed (${res.status}): ${text}`, res.status, text);
  return json;
}

// True if `revision` (an ItemRevisionStatus) holds `version` in a state that needs no new submission.
function holdsVersion(revision, version) {
  if (!revision || ['REJECTED', 'CANCELLED'].includes(revision.state)) return false;
  return (revision.distributionChannels || []).some((c) => c.crxVersion === version);
}

async function main() {
  const [zipPath, version] = process.argv.slice(2);
  if (!zipPath || !fs.existsSync(zipPath)) throw new Error(`Zip not found: ${zipPath}`);
  if (!version) throw new Error('Missing version argument');

  const key = JSON.parse(requireEnv('CHROME_SERVICE_ACCOUNT_KEY'));
  const item = `publishers/${requireEnv('CHROME_PUBLISHER_ID')}/items/${requireEnv('CHROME_EXTENSION_ID')}`;
  const token = await getAccessToken(key);

  // A previous run may have got this far already (e.g. the job failed after submitting).
  const before = await call(token, 'GET', `${API}/v2/${item}:fetchStatus`);
  for (const [label, revision] of [
    ['published', before.publishedItemRevisionStatus],
    ['submitted', before.submittedItemRevisionStatus],
  ]) {
    if (holdsVersion(revision, version)) {
      console.log(`Version ${version} is already ${label} (state: ${revision.state}); nothing to do.`);
      return;
    }
  }

  console.log(`Uploading ${zipPath}...`);
  let upload;
  try {
    upload = await call(token, 'POST', `${API}/upload/v2/${item}:upload`, fs.readFileSync(zipPath));
  } catch (err) {
    // The store refuses a version that isn't higher than the last upload. Because this version
    // wasn't found as submitted or published above, that means a previous run uploaded it but
    // didn't submit it, so the draft already holds it: go on and submit.
    if (!(err instanceof ApiError && err.status === 400 && /version/i.test(err.text))) throw err;
    console.log(`Upload refused as a repeat version, so the draft should already hold ${version}: ${err.text}`);
  }

  if (upload) {
    console.log(JSON.stringify(upload));
    let state = upload.uploadState;
    for (let i = 0; state === 'IN_PROGRESS' && i < 30; i++) {
      await sleep(10000);
      const status = await call(token, 'GET', `${API}/v2/${item}:fetchStatus`);
      state = status.lastAsyncUploadState;
      console.log(`Upload state: ${state}`);
    }
    if (state !== 'SUCCEEDED') throw new Error(`Upload did not succeed (state: ${state})`);
  }

  console.log('Submitting for review...');
  const publish = await call(token, 'POST', `${API}/v2/${item}:publish`);
  console.log(JSON.stringify(publish));
  if (['REJECTED', 'CANCELLED'].includes(publish.state)) {
    throw new Error(`Publish returned state ${publish.state}`);
  }
  console.log(`Chrome Web Store state: ${publish.state}`);
}

main().catch((err) => {
  console.error(`::error::${err.message}`);
  process.exit(1);
});
