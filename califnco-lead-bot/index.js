const http = require('http');
const fs = require('fs');
const path = require('path');
const { initializeApp } = require('firebase/app');
const {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  serverTimestamp
} = require('firebase/firestore');

// Load .env if present (zero-dependency)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    });
}

const firebaseConfig = {
  apiKey: 'AIzaSyBaNADezpGCzO7K0kC6c0iPLVARHMaIKyU',
  authDomain: 'water-purifiers-e14ae.firebaseapp.com',
  projectId: 'water-purifiers-e14ae',
  storageBucket: 'water-purifiers-e14ae.firebasestorage.app',
  messagingSenderId: '856746150445',
  appId: '1:856746150445:web:42a7a053d48d4d610c06a4'
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const ADMIN_URL =
  process.env.ADMIN_DASHBOARD_URL ||
  'https://califnco-admin-g07wob7s4-swathi-r29s-projects.vercel.app';
const PORT = Number(process.env.PORT || 3001);

async function loadCatalogContext() {
  const snap = await getDocs(collection(db, 'products'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

function classifyIntent(message) {
  const lower = message.toLowerCase();
  if (/dealer|bulk|wholesale|b2b|moq|minimum|resell|distributor/.test(lower)) {
    return 'dealer_bulk';
  }
  if (/service|repair|leak|install|technician|complaint|warranty|amc/.test(lower)) {
    return 'service_support';
  }
  if (/price|cost|rate|how much|lph|gpd|ro|membrane|filter|dispenser|pump|tap/.test(lower)) {
    return 'pricing';
  }
  return 'general';
}

function findMatchingProducts(message, catalog) {
  const tokens = message
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !['what', 'is', 'the', 'of', 'for', 'and', 'do', 'you', 'in', 'to', 'price', 'cost'].includes(t));

  if (tokens.length === 0) return [];

  const scored = catalog
    .map((p) => {
      const hay = `${p.name} ${p.cat}`.toLowerCase();
      let score = 0;
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 1;
      }
      return { product: p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((x) => x.product);
}

function buildSystemPrompt(catalog, matched) {
  const highlighted = (matched.length > 0 ? matched : catalog.slice(0, 8))
    .map(
      (p) =>
        `- ${p.name} (${p.cat}): Retail ₹${p.ret}, Dealer/Wholesale ₹${p.who}, Dealer MOQ: ${p.min} pcs`
    )
    .join('\n');

  return `You are the Califnco Water AI Sales & Service Assistant replying to Instagram DMs and customer leads.
Keep replies concise (2-4 sentences), polite, and accurate using ONLY the Califnco catalog figures below.
- Dealer/B2B inquiries: mention wholesale pricing and MOQ (Minimum Order Quantity), plus Dealer Mode in the Califnco Water mobile app.
- Service/repair inquiries: direct them to tap "Book Water Purifier Service" in the Califnco Water app, which syncs directly to our Service Desk (${ADMIN_URL}).

Relevant Califnco Catalog Items:
${highlighted}`;
}

async function generateWithGemini(systemPrompt, userMessage) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 250 }
    })
  });

  if (!res.ok) {
    throw new Error(`Gemini API ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
}

let cachedGroqModel = null;

async function getAvailableGroqModel(key) {
  if (cachedGroqModel) return cachedGroqModel;
  const res = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) return 'llama-3.3-70b-versatile';
  const data = await res.json();
  const models = (data.data || [])
    .map((m) => m.id)
    .filter(
      (id) =>
        id &&
        !/whisper|tts|guard|safeguard|prompt-guard|orpheus/i.test(id)
    );
  const preferred =
    models.find((id) => /llama.*70b|llama.*8b|qwen|gpt-oss/i.test(id)) ||
    models[0];
  cachedGroqModel = preferred || 'llama-3.3-70b-versatile';
  return cachedGroqModel;
}

async function generateWithGroq(systemPrompt, userMessage) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;

  const modelId = await getAvailableGroqModel(key);
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      model: modelId,
      temperature: 0.3,
      max_tokens: 250,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]
    })
  });

  if (!res.ok) {
    throw new Error(`Groq API ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || null;
}

async function generateWithOpenAI(systemPrompt, userMessage) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      max_tokens: 250,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ]
    })
  });

  if (!res.ok) {
    throw new Error(`OpenAI API ${res.status}: ${await res.text()}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || null;
}

function generateCatalogFallbackReply(intent, matched, catalog) {
  if (intent === 'service_support') {
    return `Sorry to hear you're having trouble! You can book a technician visit directly in the Califnco Water app using "Book Water Purifier Service" — your ticket syncs live to our Service Desk (${ADMIN_URL}) for next-available slot dispatch.`;
  }

  if (intent === 'dealer_bulk') {
    const sample = matched[0] || catalog[0];
    const sampleInfo = sample
      ? ` For example, ${sample.name} is ₹${sample.who?.toLocaleString('en-IN')} wholesale (MOQ: ${sample.min} pcs) vs ₹${sample.ret?.toLocaleString('en-IN')} retail.`
      : '';
    return `Yes, Califnco Water supplies in bulk to B2B dealers at wholesale rates with product-specific MOQs.${sampleInfo} Switch to "Dealer Mode" in the Califnco Water app to view full wholesale pricing and place bulk orders directly.`;
  }

  if (matched.length > 0) {
    const top = matched[0];
    return `The ${top.name} (${top.cat}) is priced at ₹${top.ret?.toLocaleString('en-IN')} retail, or ₹${top.who?.toLocaleString('en-IN')} for B2B dealers (MOQ: ${top.min} pcs). You can order it directly from the Califnco Water app!`;
  }

  return `Thanks for reaching out to Califnco Water! We offer 52+ RO purifiers, dispensers, booster pumps, membranes, and spares at both retail and dealer wholesale rates. Let us know which model you need pricing or service for!`;
}

async function handleIncomingLead({ senderHandle, channel = 'instagram_dm', message }, catalog) {
  const intent = classifyIntent(message);
  const matched = findMatchingProducts(message, catalog);
  const systemPrompt = buildSystemPrompt(catalog, matched);

  let aiReply = null;
  let provider = 'catalog-fallback';

  const providers = [
    { name: 'gemini-3.5-flash-lite', enabled: Boolean(process.env.GEMINI_API_KEY), fn: generateWithGemini },
    { name: 'groq-ai', enabled: Boolean(process.env.GROQ_API_KEY), fn: generateWithGroq },
    { name: 'openai-gpt-4o-mini', enabled: Boolean(process.env.OPENAI_API_KEY), fn: generateWithOpenAI }
  ];

  for (const p of providers) {
    if (!p.enabled) continue;
    try {
      const reply = await p.fn(systemPrompt, message);
      if (reply) {
        aiReply = reply;
        provider = p.name;
        break;
      }
    } catch (err) {
      console.warn(`[LLM warning] ${p.name} failed, trying next fallback: ${err.message}`);
    }
  }

  if (!aiReply) {
    aiReply = generateCatalogFallbackReply(intent, matched, catalog);
  }

  const leadDoc = {
    senderHandle,
    channel,
    message,
    intent,
    matchedProducts: matched.map((p) => p.name),
    aiReply,
    provider,
    status: 'replied',
    createdAt: serverTimestamp()
  };

  const ref = await addDoc(collection(db, 'leads'), leadDoc);
  return { id: ref.id, ...leadDoc };
}

async function runSimulation() {
  console.log('Loading Califnco product catalog from Firestore...');
  const catalog = await loadCatalogContext();
  console.log(`Loaded ${catalog.length} products.\n`);

  const sampleInquiries = [
    {
      senderHandle: '@ro_traders_hyd',
      channel: 'instagram_dm',
      message: 'What is the price of the 50 LPH RO plant?'
    },
    {
      senderHandle: '@aqua_zone_dealers',
      channel: 'instagram_dm',
      message: 'Do you supply in bulk to dealers? What are the wholesale terms?'
    },
    {
      senderHandle: '@karthik_homecare',
      channel: 'instagram_dm',
      message: 'My water purifier is leaking and needs filter service. How do I book?'
    }
  ];

  for (const inquiry of sampleInquiries) {
    console.log(`--- Incoming ${inquiry.channel} from ${inquiry.senderHandle} ---`);
    console.log(`DM: "${inquiry.message}"`);
    const result = await handleIncomingLead(inquiry, catalog);
    console.log(`Intent: ${result.intent} | Provider: ${result.provider} | Lead ID: ${result.id}`);
    console.log(`Auto-Reply: "${result.aiReply}"\n`);
  }

  console.log('All simulated leads auto-replied and logged to Firestore "leads" collection.');
  process.exit(0);
}

async function startWebhookServer() {
  const catalog = await loadCatalogContext();
  console.log(`Loaded ${catalog.length} products from Firestore for AI context.`);

  const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true, catalogCount: catalog.length }));
    }

    if (req.method === 'POST' && req.url === '/webhook/instagram') {
      let body = '';
      req.on('data', (chunk) => (body += chunk));
      req.on('end', async () => {
        try {
          const payload = JSON.parse(body || '{}');
          const senderHandle = payload.senderHandle || payload.sender || '@instagram_user';
          const message = payload.message || payload.text || '';
          if (!message.trim()) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'message is required' }));
          }
          const result = await handleIncomingLead(
            { senderHandle, channel: payload.channel || 'instagram_dm', message },
            catalog
          );
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify(result));
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: err.message }));
        }
      });
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });

  server.listen(PORT, () => {
    console.log(`Califnco AI Lead Webhook listening on http://localhost:${PORT}/webhook/instagram`);
  });
}

if (process.argv.includes('--simulate')) {
  runSimulation().catch((err) => {
    console.error(err);
    process.exit(1);
  });
} else {
  startWebhookServer().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
