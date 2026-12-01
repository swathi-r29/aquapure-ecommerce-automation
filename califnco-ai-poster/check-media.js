const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

const getVal = (k) => {
  const m = env.match(new RegExp(`^\\s*${k}\\s*=\\s*(.*)$`, 'm'));
  return m ? m[1].replace(/^['"]|['"]$/g, '').trim() : '';
};

const id = getVal('IG_USER_ID');
const token = getVal('IG_ACCESS_TOKEN');

async function checkMedia() {
  const url = `https://graph.facebook.com/v21.0/${id}?fields=media_count,media{id,caption,media_type,timestamp,permalink}&access_token=${token}`;
  const res = await fetch(url);
  const data = await res.json();

  console.log('--- Instagram Account Audit ---');
  console.log('Meta Official Media Count:', data.media_count);

  const items = data.media?.data || [];
  console.log(`Live Accessible Posts (${items.length}):\n`);

  items.forEach((item, index) => {
    const snippet = (item.caption || '').replace(/\n/g, ' ').slice(0, 50);
    console.log(`${index + 1}. [${item.id}] Type: ${item.media_type}`);
    console.log(`   Caption: "${snippet}..."`);
    console.log(`   Link: ${item.permalink || 'N/A'}\n`);
  });
}

checkMedia().catch((err) => console.error('Error:', err.message));