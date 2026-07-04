# Beeceptor HTTP Callout Automation

An end-to-end Playwright automation script for Beeceptor's HTTP Callout feature.
Built as part of Beeceptor's Software Developer Intern pre-screening assignment.

## What it does

This script automates the full lifecycle of testing an HTTP Callout rule on Beeceptor:

1. **Creates** a mock rule with a GET `/` condition, an instant mock response,
   and an HTTP Callout configured to POST to a webhook.site endpoint with a
   custom JSON payload.
2. **Triggers** the rule by sending a real request to the mock endpoint.
3. **Verifies** the callout actually fired by querying webhook.site's API and
   confirming a POST request was received.
4. **Cleans up** by deleting all mock rules from the endpoint.

## Prerequisites

- Node.js installed
- A Beeceptor account with a mock endpoint already created
- A webhook.site URL (no signup needed) to use as the callout target

## Setup

```bash
npm install
npx playwright install
```

You'll also need an `auth.json` file containing your logged-in Beeceptor session.
Generate it by running:

```bash
npx playwright open --channel=chrome --save-storage=auth.json https://beeceptor.com
```

Log in manually in the browser window that opens, then close it.

## Configuration

Edit the top of `beeceptor-callout.js` to set your own values:

```javascript
const WEBHOOK_TOKEN = 'your-webhook-site-token';
const ENDPOINT_URL = 'https://your-endpoint.free.beeceptor.com/';
```

## Running

```bash
node beeceptor-callout.js
```

## Running

```bash
node beeceptor-callout.js
```

Expected output:

```
Step 1: Creating mock rule...
✅ Rule created
Step 2: Triggering endpoint...
Instant response: {"message": "This is an instant response!"}
Step 3: Verifying callout...
✅ SUCCESS: Callout verified
Step 4: Cleaning up (deleting rule)...
✅ All rules deleted
Done!
```
## Notes

- The callout uses a **custom payload** rather than "forward original payload,"
  since the trigger request (a GET) has no body to forward.
- Verification uses webhook.site's public API to check for the POST request
  rather than relying on Beeceptor's dashboard, since callout execution logs
  may not be visible on the free tier.