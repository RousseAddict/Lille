# Lille map reports

On the hosted site, select **Report** (flag or P), then tap a visible surface or use **Pin center**. Move the pin or preview the view before publishing. On a French browser the form is in French. A click on **Publish on GitHub** creates a public issue via the Lille GitHub App. No visitor login or device location is needed. The local build and offline HTML offer a prefilled GitHub form for manual submission.

The link contains approximate latitude and longitude, height in the model, camera and light. It contains no comment. Reopening a link never submits a report. The mobile renderer may simplify small details.

## Operation

GitHub Pages builds the frontend. The Worker is deployed separately. To update the Worker after changing `reports/worker.js`, `reports/github.js` or `src/reportData.js`, run these commands with Node 22 and Wrangler 4 on the authenticated deployment machine.

```sh
node tests/reports.js
cd reports
wrangler whoami
wrangler deploy
```

The worker URL is configured in `src/report.js`. The production origin and repository are fixed in `src/reportData.js`. The health check at `/health` checks secret presence only. To disable publishing, remove the Worker secret named `GITHUB_APP` or suspend the GitHub App installation.

The SQLite-backed Durable Object stores report hashes, daily client hashes, timestamps and issue numbers. The next request prunes records at least an hour old. The Worker allows 15 submissions per IP hash in a rolling five-minute window and 40 across the repository in a rolling hour. HTTP 429 responses include the wait in seconds in `Retry-After`. The form keeps the draft, shows the local retry time and offers a prefilled link for manual submission on GitHub. Identical retries return the existing issue number. After an ambiguous failure, check GitHub before resubmitting. CORS limits browser origins and does not authenticate a visitor.

## First installation only

For a new deployment, log in with `wrangler login` and deploy the Worker before setting up GitHub. Update the URL in `src/report.js` and the inactive webhook URL in `reports/setup.mjs` if the hostname changes. From the repository root, run `node reports/setup.mjs`. Open the one-time local URL as the repository owner and install the private app on **RousseAddict/Lille** only. The setup process checks the installation, then passes the signing key to Wrangler over stdin. Do not repeat setup to publish ordinary code changes.

The GitHub App requires issue write access and GitHub's standard read-only metadata permission. Keep signing keys out of Pages, Git, and build logs. The browser test in `tests/reportBrowser.js` intercepts submissions. The Worker tests use an ephemeral signing key, in-memory SQLite and a simulated GitHub API.
