// Unwritten Itinerary — firebase-bridge.js
// Live Firebase v13.5.1 Modular CDN SDK (no npm / build tools required)

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js";
import {
  getAuth,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-storage.js";

// Safe runtime Firebase config — ZERO API keys hardcoded in GitHub!
// Admin can set the Firebase Web API Key in Profile -> Settings (Dev Mode),
// or add a gitignored `firebase-config.local.js` file locally.
const savedFbKey = (() => {
  try { return localStorage.getItem("uw_fb_api_key") || ""; } catch { return ""; }
})();
const firebaseConfig = Object.assign({
  apiKey: savedFbKey,
  authDomain: "unwritten-iternarary.firebaseapp.com",
  projectId: "unwritten-iternarary",
  storageBucket: "unwritten-iternarary.firebasestorage.app",
  messagingSenderId: "778053428381",
  appId: "1:778053428381:web:fbe6f168f8818e2698a074",
  measurementId: "G-1QS96B1LYB"
}, window.UNWRITTEN_FIREBASE_CONFIG || {});

let app = null;
let analytics = null;
let auth = null;
let db = null;
let storage = null;
let recaptchaVerifier = null;
let phoneConfirm = null;
let localPhoneConfirm = null;

try {
  if (firebaseConfig.apiKey) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  try { analytics = getAnalytics(app); } catch {}
  }
} catch (err) {
  console.warn("Firebase init notice:", err);
}

function normalizePhone(raw) {
  const cleaned = String(raw || "").replace(/[^\d+]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.length === 10) return "+91" + cleaned;
  return "+" + cleaned;
}

function ensureRecaptcha() {
  if (!auth) throw new Error("Firebase Web API Key not set yet. Paste your Firebase Web API Key in Profile → Settings (Dev Mode) or in firebase-bridge.js.");
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", { size: "invisible" });
  }
  return recaptchaVerifier;
}

export const UnwrittenFirebase = {
  projectId: firebaseConfig.projectId,
  isReady: () => Boolean(app && auth && db),

  onAuthChange(cb) {
    if (!auth) return () => {};
    return onAuthStateChanged(auth, async (user) => {
      if (!user) return cb({ user: null, profile: null });
      let profile = null;
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (snap.exists()) profile = snap.data();
      } catch {}
      cb({ user, profile });
    });
  },

  async sendPhoneOtp(rawPhone, isLocal = false) {
    const phone = normalizePhone(rawPhone);
    const verifier = ensureRecaptcha();
    const res = await signInWithPhoneNumber(auth, phone, verifier);
    if (isLocal) localPhoneConfirm = res;
    else phoneConfirm = res;
    return { phone, sent: true };
  },

  async verifyPhoneOtp(code, isLocal = false) {
    const target = isLocal ? localPhoneConfirm : phoneConfirm;
    if (!target) throw new Error("Request Phone OTP first.");
    const cred = await target.confirm(String(code).trim());
    return cred.user;
  },

  async sendEmailOtpLink(email) {
    await sendSignInLinkToEmail(auth, email.trim(), {
      url: window.location.origin + window.location.pathname,
      handleCodeInApp: true
    });
    localStorage.setItem("unwritten_email_link_addr", email.trim());
    return { sent: true };
  },

  async completeEmailLinkIfPresent() {
    if (!auth || !isSignInWithEmailLink(auth, window.location.href)) return null;
    let email = localStorage.getItem("unwritten_email_link_addr");
    if (!email) email = window.prompt("Confirm your email to finish sign-in:");
    if (!email) return null;
    const cred = await signInWithEmailLink(auth, email, window.location.href);
    localStorage.removeItem("unwritten_email_link_addr");
    window.history.replaceState({}, document.title, window.location.pathname);
    return cred.user;
  },

  async signInWithEmail(email, password) {
    if (!auth) throw new Error("Firebase Web API Key not set yet. Paste your Firebase Web API Key in Profile → Settings (Dev Mode) or in firebase-bridge.js.");
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { user: cred.user };
  },

  async signUpWithEmail(email, password, displayName = "") {
    if (!auth) throw new Error("Firebase Web API Key not set yet. Paste your Firebase Web API Key in Profile → Settings (Dev Mode) or in firebase-bridge.js.");
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (displayName) {
      try { await updateProfile(cred.user, { displayName: displayName.trim() }); } catch {}
    }
    try { await sendEmailVerification(cred.user); } catch {}
    return { user: cred.user, verificationSent: true };
  },

  async resetPasswordEmail(email) {
    if (!auth) throw new Error("Firebase Web API Key not set yet. Paste your Firebase Web API Key in Profile → Settings (Dev Mode) or in firebase-bridge.js.");
    await sendPasswordResetEmail(auth, email.trim());
    return { sent: true };
  },

  async signInWithGoogle() {
    if (!auth) throw new Error("Firebase Web API Key not set yet. Paste your Firebase Web API Key in Profile → Settings (Dev Mode) or in firebase-bridge.js.");
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    return { user: cred.user };
  },

  async logout() {
    if (auth) await signOut(auth);
  },

  async saveUserProfile(uid, data) {
    if (!db || !uid) return false;
    await setDoc(doc(db, "users", uid), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  },

  async saveLocalInsider(data) {
    if (!db) throw new Error("Firestore unavailable");
    const digits = String(data.phone || "").replace(/\D/g, "");
    const maskedPhone = "+91 ••••••" + (digits.slice(-4) || "0000");
    const payload = {
      displayName: data.displayName,
      city: data.city,
      state: data.state || "",
      languages: data.languages || [],
      expertise: data.expertise || [],
      bio: data.bio || "",
      maskedPhone,
      phoneVerified: Boolean(data.phoneVerified),
      emailVerified: Boolean(data.emailVerified),
      uiStarVerified: Boolean(data.uiStarVerified),
      ratingAvg: Number(data.ratingAvg || 0),
      ratingCount: Number(data.ratingCount || 0),
      inAppVoiceEnabled: true,
      inAppChatEnabled: true,
      uid: auth?.currentUser?.uid || null,
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(collection(db, "locals"), payload);
    return { id: docRef.id, ...payload };
  },

  async fetchLocalInsiders() {
    if (!db) return [];
    const q = query(collection(db, "locals"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  async updateLocalInsider(id, patch) {
    if (!db || !id) return false;
    await setDoc(doc(db, "locals", String(id)), { ...patch, updatedAt: serverTimestamp() }, { merge: true });
    return true;
  },

  async deleteLocalInsider(id) {
    if (!db || !id) return false;
    await deleteDoc(doc(db, "locals", String(id)));
    return true;
  },

  async sendLocalChatMessage(localId, senderName, text) {
    if (!db) return null;
    const msg = {
      senderName: senderName || "Traveler",
      senderUid: auth?.currentUser?.uid || "guest",
      text,
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(collection(db, "locals", String(localId), "messages"), msg);
    return { id: docRef.id, ...msg };
  },

  async fetchLocalChatMessages(localId) {
    if (!db) return [];
    const q = query(collection(db, "locals", String(localId), "messages"), orderBy("createdAt", "asc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  async saveItinerary(uid, itinerary) {
    if (!db || !uid) return null;
    const docRef = await addDoc(collection(db, "users", uid, "itineraries"), {
      ...itinerary,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  },

  async fetchUserItineraries(uid) {
    if (!db || !uid) return [];
    const q = query(collection(db, "users", uid, "itineraries"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  async uploadProfilePhoto(uid, file) {
    if (!storage || !uid || !file) return null;
    const fileRef = ref(storage, `profiles/${uid}/avatar_${Date.now()}`);
    await uploadBytes(fileRef, file);
    return await getDownloadURL(fileRef);
  }
};

window.UnwrittenFirebase = UnwrittenFirebase;
