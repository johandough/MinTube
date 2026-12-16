# Releasing

Day-to-day PRs target the long-lived `next` branch, including the ones the PR factory opens.
`next` collects changes until you're ready to ship. Merging to `main` publishes automatically
(`.github/workflows/publish.yml`):

1. On `next`, bump `version` in `package.json` (if it isn't bumped already).
2. Open a PR from `next` into `main`. The **Version bumped** check requires the bump (PRs that
   only touch `.github/` are exempt).
3. Merge. The workflow builds both zips, submits them to the Chrome Web Store and Firefox Add-ons,
   then tags `vX.Y.Z` and creates a GitHub Release with the zips attached.
4. Both stores review submissions, so the new version goes live after review, not instantly.
5. Keep `next` going: merge `main` back into it if anything landed on `main` directly.

If the tag for the current version already exists, the workflow does nothing. If one store fails,
re-run the failed jobs from the Actions run; the release job runs once both stores succeed. Re-runs
are safe: each store job skips a version that store already has.

To test without publishing: Actions → Publish → Run workflow (leave **dry_run** checked). The zips
are attached to the run as an artifact.

## One-time setup

Add these as repository secrets (Settings → Secrets and variables → Actions):

| Secret | Value |
| --- | --- |
| `CHROME_SERVICE_ACCOUNT_KEY` | Full contents of the service account's JSON key file |
| `CHROME_PUBLISHER_ID` | Developer Dashboard → Publisher → Settings |
| `CHROME_EXTENSION_ID` | The 32-character item ID (Developer Dashboard → item → Package) |
| `AMO_JWT_ISSUER` | AMO API key ("JWT issuer", looks like `user:12345:67`) |
| `AMO_JWT_SECRET` | AMO API secret ("JWT secret") |

### Chrome Web Store (service account)

From [Use a service account with the Chrome Web Store API](https://developer.chrome.com/docs/webstore/service-accounts):

1. In the [Google Cloud Console](https://console.cloud.google.com/), create or pick a project and
   enable the **Chrome Web Store API**.
2. Create a service account (IAM & Admin → Service Accounts). It needs no project roles.
3. In the [Developer Dashboard](https://chrome.google.com/webstore/devconsole), open **Account** and
   add the service account's email. Only one service account can be linked per publisher.
4. On the service account, create a JSON key (Keys → Add key → JSON) and paste the whole file into
   the `CHROME_SERVICE_ACCOUNT_KEY` secret. Delete the downloaded file afterwards.

A service account avoids OAuth refresh tokens, which can expire.

### Firefox Add-ons

1. Sign in to addons.mozilla.org with the account that owns MinTube.
2. Open [Manage API Keys](https://addons.mozilla.org/developers/addon/api/key/) and generate
   credentials. Copy the JWT issuer into `AMO_JWT_ISSUER` and the JWT secret into `AMO_JWT_SECRET`.
