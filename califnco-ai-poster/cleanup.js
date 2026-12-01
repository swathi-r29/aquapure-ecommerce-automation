const fs = require('fs');
const path = require('path');
const { initializeApp } = require('firebase/app');
const {
  getFirestore,
  collection,
  getDocs,
  deleteDoc,
  doc
} = require('firebase/firestore');

// Load .env
const envPath = path.join(__dirname, '.env');
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
const getVal = (k) => {
  const m = env.match(new RegExp(`^\\s*${k}\\s*=\\s*(.*)$`, 'm'));
  return m ? m[1].replace(/^['"]|['"]$/g, '').trim() : '';
};

const igToken = getVal('IG_ACCESS_TOKEN');
const igUserId = getVal('IG_USER_ID');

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

// Products you want to KEEP
const KEEP_NAMES = [
  'quick connect push-fit elbow & tee connector',
  'aquadesk tabletop mini cold dispenser'
];

function shouldKeep(text) {
  if (!text) return false;
  const lower = text.toLowerCase();
  return KEEP_NAMES.some((k) => lower.includes(k) || lower.includes(k.replace('connector', 'connectors')));
}

async function cleanInstagram() {
  console.log('--- Checking Instagram Posts ---');
  if (!igUserId || !igToken) {
    console.log('Instagram credentials missing in .env. Skipping Instagram cleanup.');
    return;
  }

  const url = `https://graph.facebook.com/v21.0/${igUserId}/media?fields=id,caption,permalink&limit=50&access_token=${igToken}`;
  const res = await fetch(url);
  const data = await res.json();
  const items = data.data || [];

  console.log(`Found ${items.length} posts on Instagram.`);

  for (const item of items) {
    const caption = item.caption || '';
    if (shouldKeep(caption)) {
      console.log(`[KEEP] IG Media ID ${item.id} (${caption.slice(0, 45)}...)`);
      continue;
    }

    console.log(`[DELETE] Attempting to delete IG Media ID ${item.id}...`);
    try {
      const delRes = await fetch(`https://graph.facebook.com/v21.0/${item.id}?access_token=${igToken}`, {
        method: 'DELETE'
      });
      const delData = await delRes.json();
      if (delData.success) {
        console.log(`  -> Successfully deleted from Instagram.`);
      } else {
        console.warn(`  -> Meta API refused deletion (${delData.error?.message || 'Permission restriction'}). Delete this post manually in the Instagram app.`);
      }
    } catch (e) {
      console.warn(`  -> Network error deleting IG post: ${e.message}`);
    }
  }
}

async function cleanFirestore() {
  console.log('\n--- Cleaning Firestore instagram_posts ---');
  const snap = await getDocs(collection(db, 'instagram_posts'));
  console.log(`Found ${snap.docs.length} documents in instagram_posts.`);

  let deletedCount = 0;
  let keptCount = 0;

  for (const d of snap.docs) {
    const data = d.data();
    const productName = data.productName || data.caption || '';

    if (shouldKeep(productName)) {
      console.log(`[KEEP] Firestore doc ${d.id}: ${data.productName}`);
      keptCount++;
    } else {
      console.log(`[DELETE] Removing doc ${d.id}: ${data.productName}`);
      await deleteDoc(doc(db, 'instagram_posts', d.id));
      deletedCount++;
    }
  }

  console.log(`\nFirestore cleanup complete: Kept ${keptCount}, Deleted ${deletedCount}.`);
}

async function run() {
  await cleanInstagram();
  await cleanFirestore();
  console.log('\nAll cleanup steps finished.');
}

run().catch(console.error);