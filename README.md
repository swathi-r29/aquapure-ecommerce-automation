# AquaPure — E-Commerce Water Purifier Platform & AI Automation

A ₹0-cost, full-stack B2C & B2B water purifier e-commerce ecosystem built with **React Native (Expo)**, **React + Tailwind CSS (Vercel)**, **Firebase (Auth, Firestore, FCM)**, and automated **AI social media posting** (**GitHub Actions + Gemini/Groq + Pollinations AI + Meta Graph API + WAHA**).

---

## Repository Structure

| Folder | Purpose |
| :--- | :--- |
| `califnco-mobile/` | Cross-platform Android app (React Native + Expo) with Customer & B2B Dealer portals |
| `califnco-admin/` | Real-time Admin Dashboard (React + Vite + Tailwind CSS), deployed live on Vercel |
| `califnco-ai-poster/` | Daily AI Instagram & WhatsApp Status (WAHA) automation pipeline + n8n workflow template |
| `califnco-seeder/` | Firestore catalog seeder (`52` products across 5 categories) |
| `califnco-lead-bot/` | Optional Instagram DM / lead auto-responder webhook & simulator |
| `.github/workflows/` | Scheduled daily GitHub Actions workflow (`daily-instagram-post.yml`) |

---

## Key Features

### 1. Mobile App (`califnco-mobile`)
* **Customer Portal:**
  * **52-item catalog** across Water Purifiers, Water Dispensers, Booster Pumps, Filter Cartridges, and Spares & Fittings.
  * Search, category filters, sort & price-range filters, wishlist, saved addresses, and doorstep technician/service booking.
  * Cart with **AquaPure Care AMC (+₹1,999)** & `AQUAPURE10` coupon, Checkout with **Razorpay Test Mode** (`rzp_test_AquaPure14999`), live Order Timeline, and GST Tax Invoice sharing.
  * **OpenStreetMap Nominatim** GPS reverse-geocoding and address search.
  * **Notifications:** Firebase Cloud Messaging (**FCM**) device token sync (`google-services.json` + `fcmToken` in Firestore), local alerts, **EmailJS** email alerts, and **TextBee** SMS alerts.
* **Authorized Dealer Portal (`role: "dealer"`):**
  * Separate dealer registration & Business/GST KYC submission synced live to Admin for approval/rejection.
  * Wholesale pricing (`who`), product-specific **MOQ** enforcement (`min`), batch margin estimator, **Net-30 Commercial Credit** / Razorpay checkout, and B2B order history.
* **App Polish Bonus:**
  * **Dark Mode** toggle, **Image Lightbox / Zoom** (`1x`–`2.5x`), **Referral System** (`AQUA-...` + Share), and **Animations**.

### 2. Admin Panel (`califnco-admin`)
* Deployed live on Vercel: `https://califnco-admin-89zcrhpgr-swathi-r29s-projects.vercel.app`
* Real-time Firestore `onSnapshot` listeners for:
  * **Orders Monitor** (newest-first, status filter, sort by date/amount, live status updates)
  * **Dealer Requests** (approve/reject dealers with KYC/GST details)
  * **Service Desk** (manage technician booking tickets)
  * **Products** (live edit retail price, wholesale price, and MOQ)
  * **AI Leads** (view auto-replied leads)

### 3. Daily AI Automation (`califnco-ai-poster` + `.github/workflows`)
* **Scheduled Daily Workflow:** Runs automatically via GitHub Actions (`cron: '30 4 * * *'` — 10:00 AM IST) or locally (`node poster.js --now`).
* **Smart Catalog Rotation:** Reads `products` and `instagram_posts` in Firestore to pick an unposted product each day without duplicates.
* **AI Caption + Hashtags:** Uses **Gemini (`gemini-3.5-flash-lite`)** with automatic **Groq (`openai/gpt-oss-20b`)** fallback.
* **AI Image + CDN:** Generates studio product photography via **Pollinations AI** and uploads to **ImgBB** for a static public URL.
* **Publishing:** Posts to **Instagram** via Meta Graph API (`v21.0` 2-step `/media` + `/media_publish`) and optionally posts to **WhatsApp Status** via **WAHA** (Docker).

---

## Zero-Cost Alternatives & Reasons

* **Pollinations AI (instead of Hugging Face Inference API):** Hugging Face `FLUX.1-schnell` returned HTTP `410` (deprecated on `hf-inference`), so Pollinations AI was used at ₹0 cost alongside ImgBB for Meta Graph API compatibility.
* **Firebase Firestore (instead of Google Sheets):** Mobile App, Admin Panel, and AI Poster share a single live Firestore database (`products` & `instagram_posts`) at ₹0 on the Spark plan.
* **OpenStreetMap Nominatim (instead of Google Maps):** Zero-cost GPS reverse-geocoding and Indian address search without requiring a billing card.

---

## Local Setup

### Seed Catalog (already seeded)
```bash
cd califnco-seeder
npm install
node seed.js
```

### Run Admin Panel
```bash
cd califnco-admin
npm install
npm run dev
```

### Run Mobile App
```bash
cd califnco-mobile
npm install
# Create .env with EXPO_PUBLIC_EMAILJS_* and EXPO_PUBLIC_TEXTBEE_* keys
npx expo start
```

### Run AI Poster + WAHA WhatsApp Status
```bash
# Optional: start WAHA via Docker for WhatsApp Status
docker run -d --name waha -p 3000:3000 devlikeapro/waha

cd califnco-ai-poster
npm install
# Create .env with GEMINI_API_KEY, GROQ_API_KEY, IMGBB_API_KEY, IG_USER_ID, IG_ACCESS_TOKEN (and optional WAHA_*)
node poster.js --now
```
