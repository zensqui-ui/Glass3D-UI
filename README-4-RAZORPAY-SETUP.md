# README 4 — Razorpay Subscription & Payment Setup (Pro, Premium, Elite)

This guide explains how to connect **Razorpay** to **Unwritten Itinerary** so travelers can upgrade to **Pro (₹299/mo)**, **Premium (₹799/mo)**, or **Elite (₹1,999/mo)** and automatically unlock custom Unwritten AI chat & priority Local Insider features.

---

## Step 1: Create Your Razorpay Account & Get Your Key ID
1. Sign up or log in at [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Switch to **Test Mode** first (top toggle in Dashboard) to test payments without real money.
3. Go to **Account & Settings → API Keys → Generate Key**.
4. Copy your **Key ID** (starts with `rzp_test_...`; later replace with `rzp_live_...` after KYC approval).
   - **Never** paste your **Key Secret** into frontend JavaScript! Key Secret stays strictly on a backend/Firebase Cloud Function.

---

## Step 2: Create Recurring Subscription Plans (Optional for Auto-Renew)
1. In Razorpay Dashboard, go to **Subscriptions → Plans → + New Plan**.
2. Create three monthly INR plans:
   - **Pro:** `₹299 / month` → copy its `plan_...` ID
   - **Premium:** `₹799 / month` → copy its `plan_...` ID
   - **Elite:** `₹1,999 / month` → copy its `plan_...` ID

---

## Step 3: Paste Your Key Into `razorpay-bridge.js`
Open `razorpay-bridge.js` in the root of your GitHub repository and update `RAZORPAY_CONFIG`:

```javascript
export const RAZORPAY_CONFIG = {
  keyId: "rzp_test_YOUR_KEY_ID_HERE", // Change to rzp_live_... when going live
  brandName: "Unwritten Itinerary",
  themeColor: "#FF5500",
  plans: {
    pro:     { name: "Pro Plan",     amountInr: 299,  planId: "plan_PRO_ID",     description: "Unlimited AI Chat, Cloud Sync & Alerts" },
    premium: { name: "Premium Plan", amountInr: 799,  planId: "plan_PREMIUM_ID", description: "Priority In-App Local VoIP & Unlimited Chat" },
    elite:   { name: "Elite Plan",   amountInr: 1999, planId: "plan_ELITE_ID",   description: "Expedition Concierge & 24/7 Route Advisory" }
  }
};
```

### How It Works Automatically
- The official Razorpay Checkout SDK (`https://checkout.razorpay.com/v1/checkout.js`) is already loaded in `index.html`.
- When a traveler opens **Profile → Plans** (or clicks **View Plans** inside Unwritten AI) and chooses **Pro**, **Premium**, or **Elite**, Razorpay Checkout opens with their prefilled name, email, and phone.
- On payment success, `app.js` immediately activates the plan, unlocks custom Unwritten AI chat, and saves `{ plan, paymentId, planUpdatedAt }` to Firestore under `users/{uid}`.

---

## Step 4: Production Security (Recommended Before Public Launch)
For live recurring subscriptions and tamper-proof verification:
1. Deploy a small **Firebase Cloud Function** (`createRazorpaySubscription` & `razorpayWebhook`) using your **Key Secret** stored safely in Firebase Secret Manager.
2. In Razorpay Dashboard → **Account & Settings → Webhooks**, add your Cloud Function webhook URL and subscribe to `subscription.activated`, `subscription.charged`, and `subscription.cancelled` to update `users/{uid}.plan` in Firestore automatically.
