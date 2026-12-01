# Califnco AI Lead Automation (`califnco-lead-bot`)

Standalone Node.js automation service that handles incoming Instagram DMs / lead inquiries using live Califnco product context from Firestore, replies with accurate retail/wholesale pricing, dealer MOQ terms, or Service Desk links, and logs every lead to the Firestore `leads` collection.

## Setup

```bash
cd califnco-lead-bot
npm install
```

Optional: copy `.env.example` to `.env` and set `GEMINI_API_KEY` or `OPENAI_API_KEY`. When no API key is set, the bot uses its built-in catalog-aware fallback responder so simulation and webhook testing still work out of the box.

## Run Simulation Mode

Simulates incoming Instagram DMs, generates AI replies using live Firestore product pricing, and writes lead documents to Firestore `leads`:

```bash
npm run simulate
```

## Run Webhook Server Mode

Starts an HTTP listener at `http://localhost:3001/webhook/instagram`:

```bash
npm start
```

Test with a `POST` request:

```bash
curl -X POST http://localhost:3001/webhook/instagram \
  -H "Content-Type: application/json" \
  -d '{"senderHandle":"@aqua_buyer","message":"What is the price of the 50 LPH RO plant?"}'
```
