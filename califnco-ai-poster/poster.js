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

// Load .env
for (const envCandidate of [
  path.join(__dirname, '.env'),
  path.join(__dirname, '..', 'califnco-lead-bot', '.env')
]) {
  if (fs.existsSync(envCandidate)) {
    fs.readFileSync(envCandidate, 'utf8')
      .split(/\r?\n/)
      .forEach((line) => {
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (m && !process.env[m[1]]) {
          process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '').trim();
        }
      });
  }
}

console.log('[Debug] GEMINI_API_KEY loaded:', Boolean(process.env.GEMINI_API_KEY));
console.log('[Debug] GROQ_API_KEY loaded:', Boolean(process.env.GROQ_API_KEY));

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

// Fetch catalog products and rotate unposted ones
async function pickDailyProduct() {
  const prodSnap = await getDocs(collection(db, 'products'));
  const products = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  if (products.length === 0) {
    throw new Error('No products found in Firestore products collection.');
  }

  const postSnap = await getDocs(collection(db, 'instagram_posts'));
  const postedIds = new Set(postSnap.docs.map((d) => d.data().productId));

  const unposted = products.filter((p) => !postedIds.has(p.id));
  const pool = unposted.length > 0 ? unposted : products;
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return pool[dayIndex % pool.length];
}

async function generateCaptionWithGemini(prompt) {
  const rawKey = process.env.GEMINI_API_KEY;
  if (!rawKey) return null;
  const key = rawKey.trim();

  const models = ['gemini-3.5-flash-lite', 'gemini-flash-latest'];
  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 450 }
        })
      });
      if (res.ok) {
        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return text;
      }
    } catch {
      // Continue to next model
    }
  }
  return null;
}

async function generateCaptionWithGroq(prompt) {
  const rawKey = process.env.GROQ_API_KEY;
  if (!rawKey) return null;
  const key = rawKey.trim();

  const models = ['openai/gpt-oss-20b', 'qwen/qwen3.8-27b'];
  for (const model of models) {
    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens: 600,
          messages: [{ role: 'user', content: prompt }]
        })
      });

      if (res.ok) {
        const data = await res.json();
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return text;
      }
    } catch {
      // Continue to next model
    }
  }
  return null;
}

async function generateCaption(product) {
  const prompt = `Write an engaging Instagram post caption (short 2-3 sentences + 8 relevant hashtags) for this water treatment product:
Product: ${product.name}
Category: ${product.cat}
Retail Price: INR ${Number(product.ret || 0).toLocaleString('en-IN')}
Dealer Wholesale Price: INR ${Number(product.who || 0).toLocaleString('en-IN')} (MOQ: ${product.min || 1} units)

Ensure the caption concludes cleanly with the hashtags. Do not cut off mid-sentence.`;

  try {
    const gem = await generateCaptionWithGemini(prompt);
    if (gem) return { caption: gem, provider: 'gemini-ai' };
  } catch (err) {
    console.warn('[Caption] Gemini exception:', err.message);
  }

  try {
    const groq = await generateCaptionWithGroq(prompt);
    if (groq) return { caption: groq, provider: 'groq-ai' };
  } catch (err) {
    console.warn('[Caption] Groq exception:', err.message);
  }

  return {
    provider: 'catalog-fallback',
    caption: `Pure Water. Better Living. 💧 Meet the ${product.name} (${product.cat}) — available now at ₹${Number(product.ret || 0).toLocaleString('en-IN')} retail (Wholesale B2B: ₹${Number(product.who || 0).toLocaleString('en-IN')}). Order today on the AquaPure app!\n\n#AquaPure #WaterPurifier #CleanWater #ROPump #WaterDispenser #HealthyLiving #Bengaluru`
  };
}

async function uploadBufferToImgBB(base64Image) {
  const rawKey = process.env.IMGBB_API_KEY;
  if (!rawKey) return null;
  const imgbbKey = rawKey.trim();

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const form = new URLSearchParams();
      form.append('key', imgbbKey);
      form.append('image', base64Image);

      const res = await fetch('https://api.imgbb.com/1/upload', {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(60000)
      });
      if (!res.ok) throw new Error(`ImgBB upload failed: ${res.status}`);
      const data = await res.json();
      return data.data?.url || null;
    } catch (err) {
      if (attempt === 3) throw err;
      console.warn(`[Image] ImgBB upload attempt ${attempt} failed (${err.message}), retrying...`);
      await new Promise((r) => setTimeout(r, attempt * 3000));
    }
  }
  return null;
}

function buildProductImagePrompt(product) {
  const cat = (product.cat || '').toLowerCase();
  const name = (product.name || '').toLowerCase();

  let hardwareDesc = `sleek modern ${product.name} home RO UV water purifier machine with digital display`;
  if (name.includes('ionizer') || name.includes('alkaline')) {
    hardwareDesc = 'silver countertop alkaline water ionizer machine with front digital display and metallic spout';
  } else if (name.includes('pump') || cat.includes('pump')) {
    hardwareDesc = 'industrial black and copper RO booster pump motor hardware unit';
  } else if (name.includes('dispenser') || cat.includes('dispenser')) {
    hardwareDesc = 'modern stainless steel hot and cold water dispenser machine';
  } else if (name.includes('membrane') || name.includes('cartridge') || cat.includes('filter')) {
    hardwareDesc = 'clean blue and white cylindrical reverse osmosis membrane filter cartridge';
  } else if (cat.includes('spare') || name.includes('valve') || name.includes('switch') || name.includes('tap') || name.includes('tds')) {
    hardwareDesc = `precision ${product.name} stainless steel and brass water purifier component`;
  }

  return `Commercial studio product photography of ${hardwareDesc}, crisp focus, soft studio lighting, pure white seamless background, 8k, no text, no watermark`;
}

async function generateProductImage(product) {
  let arrayBuffer = null;
  let imageProvider = null;

  // 1. Primary: AI-generated studio product image via Pollinations AI
  const prompt = buildProductImagePrompt(product);
  const seed = Math.floor(Math.random() * 800000) + 100000;
  const aiUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true&seed=${seed}`;

  console.log(`[Image] Generating AI product photo via Pollinations (${product.name})...`);
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const aiRes = await fetch(aiUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/124.0.0.0 Safari/537.36'
        },
        signal: AbortSignal.timeout(60000)
      });
      const ct = aiRes.headers.get('content-type') || '';
      if (aiRes.ok && ct.startsWith('image/')) {
        arrayBuffer = await aiRes.arrayBuffer();
        imageProvider = 'ai-pollinations+imgbb';
        console.log('[Image] AI product image generated successfully.');
        break;
      } else {
        console.warn(`[Image] Pollinations attempt ${attempt} returned HTTP ${aiRes.status} (${ct})`);
      }
    } catch (e) {
      console.warn(`[Image] Pollinations AI attempt ${attempt} error:`, e.message);
    }
    if (attempt === 1) await new Promise((r) => setTimeout(r, 2000));
  }

  // 2. Fallback: Verified product image from Firestore ('img' field)
  let catalogUrl = product.img || product.imageUrl || product.image;
  if (!arrayBuffer && catalogUrl && typeof catalogUrl === 'string' && catalogUrl.startsWith('http')) {
    if (catalogUrl.includes('images.unsplash.com')) {
      const baseUrl = catalogUrl.split('?')[0];
      catalogUrl = `${baseUrl}?w=1080&h=1080&fit=crop&crop=entropy&fm=jpg&q=85`;
    }

    console.log(`[Image] Falling back to catalog image: ${catalogUrl}`);
    try {
      const res = await fetch(catalogUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Referer: 'https://unsplash.com/',
          Accept: 'image/jpeg,image/*;q=0.8'
        },
        signal: AbortSignal.timeout(20000)
      });
      if (res.ok) {
        arrayBuffer = await res.arrayBuffer();
        imageProvider = 'catalog-fallback+imgbb';
      }
    } catch (err) {
      console.warn(`[Image] Catalog fallback error: ${err.message}`);
    }
  }

  if (!arrayBuffer) {
    throw new Error('Image acquisition failed.');
  }

  // 3. Upload to ImgBB CDN to get a static direct link for Meta Graph API & WAHA
  const buffer = Buffer.from(arrayBuffer);
  const base64Image = buffer.toString('base64');

  console.log('[Image] Uploading binary buffer to ImgBB CDN...');
  let directCdnUrl = null;
  try {
    directCdnUrl = await uploadBufferToImgBB(base64Image);
  } catch (err) {
    console.warn(`[Image] ImgBB unavailable (${err.message}), using direct AI/source URL fallback.`);
  }

  if (directCdnUrl) {
    return {
      imageUrl: directCdnUrl,
      imageProvider
    };
  }

  const fallbackDirectUrl = imageProvider?.startsWith('ai-pollinations') ? aiUrl : catalogUrl;
  if (!fallbackDirectUrl) {
    throw new Error('ImgBB upload failed and no direct fallback URL available.');
  }

  return {
    imageUrl: fallbackDirectUrl,
    imageProvider: imageProvider?.startsWith('ai-pollinations') ? 'ai-pollinations-direct' : 'catalog-direct'
  };
}
async function publishToInstagram(imageUrl, caption) {
  const rawId = process.env.IG_USER_ID;
  const rawToken = process.env.IG_ACCESS_TOKEN;
  const igUserId = rawId ? rawId.trim() : null;
  const igToken = rawToken ? rawToken.trim() : null;

  if (!igUserId || !igToken || !imageUrl.startsWith('http')) {
    return {
      published: false,
      reason: 'IG_USER_ID / IG_ACCESS_TOKEN not configured (dry-run logged to Firestore)'
    };
  }

  console.log('[Instagram] Step 1: Creating media container...');
  const createUrl = `https://graph.facebook.com/v21.0/${igUserId}/media`;
  const createRes = await fetch(createUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      image_url: imageUrl,
      caption,
      access_token: igToken
    })
  });
  const createData = await createRes.json();
  if (!createRes.ok || !createData.id) {
    throw new Error(`Meta Graph create failed: ${JSON.stringify(createData)}`);
  }

  console.log(`[Instagram] Container ID: ${createData.id}. Waiting 6 seconds for Meta ingestion...`);
  await new Promise((r) => setTimeout(r, 6000));

  console.log('[Instagram] Step 2: Publishing media container...');
  const publishUrl = `https://graph.facebook.com/v21.0/${igUserId}/media_publish`;
  const pubRes = await fetch(publishUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      creation_id: createData.id,
      access_token: igToken
    })
  });
  const pubData = await pubRes.json();
  if (!pubRes.ok || !pubData.id) {
    throw new Error(`Meta Graph publish failed: ${JSON.stringify(pubData)}`);
  }

  return { published: true, igMediaId: pubData.id };
}

async function postToWhatsAppStatus(imageUrl, caption) {
  const wahaUrl = (process.env.WAHA_API_URL || 'http://localhost:3000').replace(/\/$/, '');
  let session = process.env.WAHA_SESSION || 'default';
  const apiKey = process.env.WAHA_API_KEY?.trim();

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers['X-Api-Key'] = apiKey;

  try {
    let sessRes = await fetch(`${wahaUrl}/api/sessions/${session}`, {
      headers,
      signal: AbortSignal.timeout(3000)
    });
    if (sessRes.status === 404) {
      const listRes = await fetch(`${wahaUrl}/api/sessions?all=true`, {
        headers,
        signal: AbortSignal.timeout(3000)
      });
      if (listRes.ok) {
        const sessions = await listRes.json();
        const working = Array.isArray(sessions)
          ? sessions.find((s) => s.status === 'WORKING')
          : null;
        if (working?.name) {
          session = working.name;
          sessRes = { ok: true, json: async () => working };
        }
      }
    }
    if (!sessRes.ok) {
      return { posted: false, reason: `WAHA session check returned HTTP ${sessRes.status}` };
    }
    const sessData = await sessRes.json();
    if (sessData.status !== 'WORKING') {
      return { posted: false, reason: `WAHA session status is ${sessData.status || 'unknown'}` };
    }

    const contactsRaw = (process.env.WAHA_STATUS_CONTACTS || '').trim();
    const contacts = contactsRaw
      ? contactsRaw
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean)
          .map((c) => (c.includes('@') ? c : `${c.replace(/\D/g, '')}@c.us`))
      : null;

    const payload = {
      file: {
        url: imageUrl,
        mimetype: 'image/jpeg',
        filename: 'aquapure-daily.jpg'
      },
      caption: caption.slice(0, 700)
    };
    if (contacts && contacts.length > 0) {
      payload.contacts = contacts;
    }

    const res = await fetch(`${wahaUrl}/api/${session}/status/image`, {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { posted: false, reason: `WAHA HTTP ${res.status}: ${JSON.stringify(data)}` };
    }
    return { posted: true, messageId: data.id || null };
  } catch (err) {
    return { posted: false, reason: `WAHA unreachable (${err.message})` };
  }
}

async function runDailyPost({ dryRun = false } = {}) {
  console.log('--- AquaPure Daily AI Instagram + WhatsApp Poster ---');
  const product = await pickDailyProduct();
  console.log(`Selected Product: ${product.name} (${product.cat})`);

  const { caption, provider } = await generateCaption(product);
  console.log(`AI Caption (${provider}):\n${caption}\n`);

  const { imageUrl, imageProvider } = await generateProductImage(product);
  console.log(`AI Image (${imageProvider}): ${imageUrl}`);

  if (dryRun) {
    console.log('[Dry Run] Skipping Instagram/WAHA publish and Firestore write.');
    return { dryRun: true, productName: product.name, captionProvider: provider, imageProvider, imageUrl };
  }

  const igResult = await publishToInstagram(imageUrl, caption);
  console.log('Instagram Status:', igResult);

  const waResult = await postToWhatsAppStatus(imageUrl, caption);
  console.log('WhatsApp Status (WAHA):', waResult);

  const docRef = await addDoc(collection(db, 'instagram_posts'), {
    productId: product.id,
    productName: product.name,
    category: product.cat,
    caption,
    captionProvider: provider,
    imageUrl,
    imageProvider,
    igMediaId: igResult.igMediaId || null,
    whatsappStatus: waResult.posted ? 'published' : 'skipped',
    status: igResult.published ? 'published' : 'generated_ready',
    createdAt: serverTimestamp()
  });

  console.log(`Logged to Firestore instagram_posts/${docRef.id}`);
  return { igResult, waResult };
}

const isDryRun = process.argv.includes('--dry-run');
if (process.argv.includes('--now') || isDryRun) {
  runDailyPost({ dryRun: isDryRun })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
} else {
  console.log('Starting daily scheduler (runs every 24h)...');
  runDailyPost().catch(console.error);
  setInterval(() => {
    runDailyPost().catch(console.error);
  }, 24 * 60 * 60 * 1000);
}