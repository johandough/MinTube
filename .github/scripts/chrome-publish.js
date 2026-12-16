#!/usr/bin/env node
// Uploads a zip to the Chrome Web Store (API v2) and submits it for review.
// Auth: a service account linked in the Developer Dashboard (Account section).
// Docs: https://developer.chrome.com/docs/webstore/using-api
//       https://developer.chrome.com/docs/webstore/service-accounts
//
// Env: CHROME_SERVICE_ACCOUNT_KEY (JSON key), CHROME_PUBLISHER_ID, CHROME_EXTENSION_ID
// Usage: node chrome-publish.js <path-to-zip>

const crypto = require('crypto');
const fs = require('fs');

const SCOPE = 'https://www.googleapis.com/auth/chromewebstore';
const API = process.env.CHROME_API_BASE || 'https://chromewebstore.googleapis.com'; // override only for local testing

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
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

  const res = await fetch(key.token_uri || 'https://oauth2.googleapis.com/token', {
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
  const res = await fetch(url, {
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

async function main() {
  const zipPath = process.argv[2];
  if (!zipPath || !fs.existsSync(zipPath)) throw new Error(`Zip not found: ${zipPath}`);

  const key = JSON.parse(requireEnv('CHROME_SERVICE_ACCOUNT_KEY'));
  const item = `publishers/${requireEnv('CHROME_PUBLISHER_ID')}/items/${requireEnv('CHROME_EXTENSION_ID')}`;
  const token = await getAccessToken(key);

  console.log(`Uploading ${zipPath}...`);
  const upload = await call(token, 'POST', `${API}/upload/v2/${item}:upload`, fs.readFileSync(zipPath));
  console.log(JSON.stringify(upload));

  let state = upload.uploadState;
  for (let i = 0; state === 'IN_PROGRESS' && i < 30; i++) {
    await new Promise((r) => setTimeout(r, 10000));
    const status = await call(token, 'GET', `${API}/v2/${item}:fetchStatus`);
    state = status.lastAsyncUploadState;
    console.log(`Upload state: ${state}`);
  }
  if (state !== 'SUCCEEDED') throw new Error(`Upload did not succeed (state: ${state})`);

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
