# Clarity Log Sentinel

Manager-friendly QA dashboard for Tajawal Hotels production and staging logs.

## What is implemented

- React + Tailwind dashboard with top controls:
  - Environment (Prod/Staging)
  - Bucket (default Quickwit-hotels)
  - Service Name (Extranet, Enigma, Checkout, Payments, Search API)
  - Log Level (ERROR/WARN)
  - Time Range presets (Last 5m, 15m, 1h, 24h)
  - Okta Session input (full Cookie header paste)
- UAE absolute time conversion to format: YYYY-MM-DD HH:mm:ss (UTC+4)
- Node.js/Express backend proxy endpoint:
  - POST /api/analyze
  - accepts selections + time range + oktaSession
   - executes Grafana datasource queries at /api/ds/query using datasource UID
   - maps bucket labels to datasource UIDs:
      - Prod: Quickwit-hotels
      - Staging: hotels-consolelogs-staging-logs
- AI explainer service:
  - sends ERROR context to OpenAI when OPENAI_API_KEY is configured
  - fallback PM explanation when key is missing/unavailable
- Traceback logic:
  - inspects logs up to 10 seconds before each ERROR/WARN target
  - identifies first likely failure in chain
- Output table columns:
  - UAE Time | Level | PM-Friendly Meaning | Potential Root Cause | Direct Grafana Link

## Project structure

- apps/web: React dashboard
- apps/api: Express backend bridge
- packages/shared: shared TypeScript contracts

## Quick start

1. Install dependencies

   npm install

2. Configure environment

   cp .env.example .env

3. Run web + api together

   npm run dev

4. Open dashboard

   http://localhost:5173

## Build validation

npm run build

## API contract

POST /api/analyze

Request JSON:

{
  "environment": "prod",
  "bucket": "Quickwit-hotels",
  "serviceName": "Extranet",
  "logLevel": "ERROR",
  "timeRange": {
    "from": "2026-04-20 12:00:00",
    "to": "2026-04-20 12:15:00"
  },
  "oktaSession": "sessionid=...; grafana_session=..."
}

## Where to find your Okta cookie exactly

Use the same browser profile already signed in to Grafana Prod or Staging.

1. Open target Grafana domain:
   - Prod: https://grafana-prod-devops.tajawal.io
   - Staging: https://grafana-staging.tajawal.io
2. Open browser DevTools:
   - macOS shortcut: Cmd + Option + I
3. Go to Application tab:
   - Storage > Cookies > select the Grafana domain
4. Locate active session cookie:
   - common names include grafana_session or org-specific Okta session cookie
5. For full and reliable paste format, use Network tab:
   - refresh the page
   - click any request to the same Grafana domain
   - copy the request header named Cookie
6. Paste that complete Cookie header value into the dashboard field:
   - Okta Session Cookie (full Cookie header)

Security note:
- Treat this cookie as a live credential.
- Never share it in chat, tickets, or logs.

## Current implementation notes

- Direct Grafana links are generated from your provided Prod/Staging Explore templates.
- Backend now queries Grafana datasource directly; ensure your pasted Cookie header is active for selected environment.
- To use real AI output, set OPENAI_API_KEY in .env.
