const fs = require('fs');
const path = require('path');

// Parse .env
const envPath = path.join(__dirname, '.env');
const env = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
const getVal = (k) => {
  const m = env.match(new RegExp(`^\\s*${k}\\s*=\\s*(.*)$`, 'm'));
  return m ? m[1].replace(/^['"]|['"]$/g, '').trim() : '';
};

const groqKey = getVal('GROQ_API_KEY');
const geminiKey = getVal('GEMINI_API_KEY');

async function check() {
  console.log('--- Checking Groq Models ---');
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${groqKey}` }
    });
    const data = await res.json();
    if (data.error) {
      console.log('Groq Error:', data.error.message);
    } else {
      const models = data.data
        .map((m) => m.id)
        .filter((id) => !/whisper|vision|guard/i.test(id));
      console.log('Active Groq Models:', models);
    }
  } catch (err) {
    console.log('Groq Fetch Error:', err.message);
  }

  console.log('\n--- Checking Gemini Models ---');
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${geminiKey}`);
    const data = await res.json();
    if (data.error) {
      console.log('Gemini Error:', data.error.message);
    } else {
      const models = data.models
        .filter((m) => m.supportedGenerationMethods?.includes('generateContent'))
        .map((m) => m.name.replace('models/', ''));
      console.log('Active Gemini Models:', models);
    }
  } catch (err) {
    console.log('Gemini Fetch Error:', err.message);
  }
}

check();