# README 1 — GitHub Pages Hosting & Firebase Connection Guide

This guide explains how to deploy **Unwritten Itinerary** directly to GitHub Pages and link your Firebase project (`unwritten-iternarary`) for live Phone OTP, Email login, Firestore database, and profile avatar storage.

---

## Step 1: Upload to GitHub & Turn On GitHub Pages
1. Unzip `unwritten-itinerary-v26.2.0.zip`.
2. Open your GitHub repository → click **Add file → Upload files**.
3. Drag **all files and the `images/` folder** directly into the **root** of your repository (make sure `index.html` is at the top level, not inside an extra subfolder) and click **Commit changes**.
4. Go to **Repository → Settings → Pages**.
5. Under **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` → Folder: `/ (root)` → click **Save**.
6. Your site will go live in 1–2 minutes at `https://<your-username>.github.io/<repo-name>/` (or your custom domain `https://unwrittenitinerary.in`).

---

## Step 2: Authorize Your Domain in Firebase (Required for Live OTP!)
Your Firebase v13.5.1 CDN config is already pre-wired inside `firebase-bridge.js` for project **`unwritten-iternarary`**.

1. Open [Firebase Console](https://console.firebase.google.com/) and select **`unwritten-iternarary`**.
2. Go to **Build → Authentication → Settings → Authorized domains**.
3. Click **Add domain** and add:
   - `<your-username>.github.io`
   - `unwrittenitinerary.in` (if using your custom domain)

---

## Step 3: Enable Sign-In Methods
1. Go to **Build → Authentication → Sign-in method**.
2. Enable **Phone** (for real SMS OTP login and Local Insider verification).
3. Enable **Email/Password** and switch ON **Email link (passwordless sign-in)**.
4. Click **Save**.

---

## Step 4: Create Cloud Firestore & Publish Security Rules
1. Go to **Build → Firestore Database → Create database**.
2. Choose **`asia-south1 (Mumbai)`** for fast latency across India & Nepal, and start in **Production Mode**.
3. Open the **Rules** tab, paste the entire contents of `firestore.rules` (included in this ZIP), and click **Publish**.

### Collections Created Automatically
- `users/{uid}` — Traveler profile, meal/vibe/music preferences, active membership plan (`free` / `pro` / `premium` / `elite`).
- `users/{uid}/itineraries/{id}` — Saved places and AI itineraries.
- `locals/{localId}` — Dual-OTP verified Local Insiders (phone numbers are masked publicly).
- `locals/{localId}/messages/{msgId}` — In-App direct chat messages.

---

## Step 5: Enable Firebase Storage (For Profile Avatars)
1. Go to **Build → Storage → Get Started**.
2. Choose the same region (`asia-south1`) and publish default authenticated rules so signed-in users can upload avatar photos under `profiles/{uid}/`.
