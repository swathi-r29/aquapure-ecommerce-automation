# AquaPure — Water Purifier Store & AI Poster

Android e-commerce app, Vercel admin panel, and daily Instagram/WhatsApp automation built for a water purifier business using free-tier tools.

Admin Panel (live): https://califnco-admin-89zcrhpgr-swathi-r29s-projects.vercel.app

## Project Folders

- `califnco-mobile/` — React Native (Expo) Android app for Customers and B2B Dealers
- `califnco-admin/` — React + Vite + Tailwind admin dashboard deployed on Vercel
- `califnco-ai-poster/` — Node.js script (and `n8n-workflow.json`) that picks a product daily, generates an image and caption, and posts to Instagram and WhatsApp Status
- `califnco-seeder/` — One-time script to seed 52 products into Firestore
- `califnco-lead-bot/` — Optional Instagram DM auto-reply webhook/simulator
- `.github/workflows/daily-instagram-post.yml` — GitHub Actions cron running daily at 10:00 AM IST

## What Each Part Does

### Mobile App (`califnco-mobile`)
- **Customer flow:** Browse 52 items (purifiers, dispensers, pumps, filter cartridges, spares), search/filter by category and price, add to wishlist, pick delivery address via OpenStreetMap GPS/search, toggle 1-year AMC (+₹1,999) and `AQUAPURE10` coupon, pay via Razorpay Test Mode (`rzp_test_AquaPure14999`), view order timeline + GST invoice, and book technician visits.
- **Dealer flow:** Separate `dealer` signup with GST/business KYC. Dealers stay on a pending screen until approved in the Admin Panel, then unlock wholesale prices, per-product MOQs, bulk cart, and Net-30 credit or Razorpay checkout.
- **Notifications:** Firebase Cloud Messaging (`google-services.json` + `fcmToken` saved in Firestore `users`), in-app local notifications, EmailJS for email, and TextBee for SMS.
- **Extra UI features:** Dark mode toggle, tap-to-zoom image lightbox (1x–2.5x), referral code sharing, and basic screen/modal animations.

### Admin Panel (`califnco-admin`)
- Uses Firestore `onSnapshot` listeners so new orders, dealer signups, and service tickets appear without refreshing.
- Supports updating order status, filtering/sorting orders, approving or rejecting dealers, resolving service tickets, and editing product retail/wholesale prices and MOQs.

### Daily AI Poster (`califnco-ai-poster`)
- Reads `products` and `instagram_posts` from Firestore so it doesn't repeat the same product until all 52 are posted.
- Generates captions + 8 hashtags using Gemini (`gemini-3.5-flash-lite`) with Groq (`openai/gpt-oss-20b`) as fallback.
- Generates a square product image via Pollinations AI, uploads it to ImgBB for a public URL, publishes to Instagram via Meta Graph API v21.0, and optionally posts to WhatsApp Status through a local WAHA Docker container (`WAHA_STATUS_CONTACTS` restricts who sees the status).

## Free Tool Substitutions

- **Pollinations AI instead of Hugging Face Inference API:** `FLUX.1-schnell` on `hf-inference` returned HTTP 410 (deprecated), so I switched to Pollinations AI + ImgBB hosting.
- **Firestore instead of Google Sheets:** Kept the product catalog and post log in Firestore so the mobile app, admin panel, and poster script read from the same database.
- **OpenStreetMap Nominatim instead of Google Maps:** Used for GPS reverse-geocoding and address search without needing a billing card.

## Running Locally

**Seed products (already seeded):**
```bash
cd califnco-seeder
npm install
node seed.js
```

**Admin panel:**
```bash
cd califnco-admin
npm install
npm run dev
```

**Mobile app:**
```bash
cd califnco-mobile
npm install
# add EXPO_PUBLIC_EMAILJS_* and EXPO_PUBLIC_TEXTBEE_* to .env
npx expo start
```

**AI poster (+ optional WAHA):**
```bash
# optional: start WAHA locally for WhatsApp Status
docker run -d --name waha -p 3000:3000 devlikeapro/waha

cd califnco-ai-poster
npm install
# add GEMINI_API_KEY, GROQ_API_KEY, IMGBB_API_KEY, IG_USER_ID, IG_ACCESS_TOKEN (and WAHA_* if using WAHA) to .env
node poster.js --now
```
