// Unwritten Itinerary — app.js (v5)
// Complete Modular Controller:
//   - Slow reverse-scroll Discover (Pure Ocean entry -> 155vh scenic breathers -> 8,849m Everest)
//   - Soundscape defaults to ON at calm 50% quieter volume (26%), mute toggle in Top Bar & Settings
//   - Single-line Altitude rail (no foreground meter numbers, no 8,849m on Kurinji card)
//   - Custom Liquid Glass Calendar Popover (no native browser date popup)
//   - Rock-steady Viewport-Locked 3D Atlas with Throw of Fate & Reset View
//   - Dynamic ./site-content.json loader (Monthly Best, Curated Packages & Destination Photos)
//   - 55+ Indian Official & Regional Languages searchable dropdown, 18 Expertises, 100-char min bio
//   - 100% In-App Locals VoIP & Chat, 3-Tab Profile Drawer, Firebase v13.5.1 CDN, UnwrittenAIEngine

import { Hero3DScene } from "./hero-3d.js?v=26.2.0";
import { BiomesEngine } from "./biomes-engine.js?v=26.2.0";
import { AudioEngine } from "./audio-engine.js?v=26.2.0";
import { Atlas3D } from "./atlas-3d.js?v=26.2.0";
import { ATLAS_FEATURES } from "./india-nepal-data.js?v=26.2.0";
import { UnwrittenFirebase } from "./firebase-bridge.js?v=26.2.0";
import { UnwrittenAIEngine } from "./ai-engine.js?v=26.2.0";
import { startRazorpayUpgrade } from "./razorpay-bridge.js?v=26.2.0";

const HOLIDAYS_PRIMARY = [
  { id: "xmas", name: "Christmas Break", dateLabel: "Dec 25–28", start: "2026-12-25", end: "2026-12-28", dest: "Gokarna & Karwar" },
  { id: "newyear", name: "New Year Escape", dateLabel: "Dec 31–Jan 3", start: "2026-12-31", end: "2027-01-03", dest: "Varkala Cliffs" },
  { id: "pongal", name: "Pongal / Sankranti", dateLabel: "Jan 14–17", start: "2027-01-14", end: "2027-01-17", dest: "Chettinad & Kumbakonam" },
  { id: "repday", name: "Republic Day", dateLabel: "Jan 23–26", start: "2027-01-23", end: "2027-01-26", dest: "Hampi Boulders" },
  { id: "vasant", name: "Vasant Panchami", dateLabel: "Feb 11–14", start: "2027-02-11", end: "2027-02-14", dest: "Udaipur Lakes" }
];

const HOLIDAYS_MORE = [
  { name: "Lohri / Makar Sankranti", dateLabel: "Jan 13–15, 2027", start: "2027-01-13", end: "2027-01-15", dest: "Amritsar & Dalhousie" },
  { name: "Pongal / Mattu Pongal", dateLabel: "Jan 14–17, 2027", start: "2027-01-14", end: "2027-01-17", dest: "Chettinad & Kumbakonam" },
  { name: "Republic Day Long Break", dateLabel: "Jan 23–26, 2027", start: "2027-01-23", end: "2027-01-26", dest: "Hampi Boulders" },
  { name: "Thaipusam / Vasant Panchami", dateLabel: "Feb 11–14, 2027", start: "2027-02-11", end: "2027-02-14", dest: "Udaipur & Kumbhalgarh" },
  { name: "Maha Shivratri", dateLabel: "Mar 5–7, 2027", start: "2027-03-05", end: "2027-03-07", dest: "Rishikesh & Chopta" },
  { name: "Holi / Dol Purnima", dateLabel: "Mar 20–23, 2027", start: "2027-03-20", end: "2027-03-23", dest: "Pushkar & Jaipur" },
  { name: "Good Friday / Easter", dateLabel: "Mar 26–29, 2027", start: "2027-03-26", end: "2027-03-29", dest: "Munnar & Varkala" },
  { name: "Ugadi / Gudi Padwa", dateLabel: "Apr 7–9, 2027", start: "2027-04-07", end: "2027-04-09", dest: "Chikmagalur Coffee" },
  { name: "Puthandu / Vishu / Baisakhi / Bihu", dateLabel: "Apr 14–18, 2027", start: "2027-04-14", end: "2027-04-18", dest: "Darjeeling & Kalimpong" },
  { name: "Mahavir Jayanti", dateLabel: "Apr 19–21, 2027", start: "2027-04-19", end: "2027-04-21", dest: "Mount Abu & Ranakpur" },
  { name: "May Day / Maharashtra Day", dateLabel: "May 1–3, 2027", start: "2027-05-01", end: "2027-05-03", dest: "Kodaikanal & Vattakanal" },
  { name: "Buddha Purnima", dateLabel: "May 20–23, 2027", start: "2027-05-20", end: "2027-05-23", dest: "Ziro Valley & Tawang" },
  { name: "Eid-ul-Adha Break", dateLabel: "Jun 16–19, 2027", start: "2027-06-16", end: "2027-06-19", dest: "Leh & Nubra Valley" },
  { name: "Rath Yatra / Monsoon Escape", dateLabel: "Jul 6–9, 2027", start: "2027-07-06", end: "2027-07-09", dest: "Puri, Chilika & Konark" },
  { name: "Independence Day Weekend", dateLabel: "Aug 14–16, 2027", start: "2027-08-14", end: "2027-08-16", dest: "Valley of Flowers & Spiti" },
  { name: "Raksha Bandhan / Parsi New Year", dateLabel: "Aug 17–19, 2027", start: "2027-08-17", end: "2027-08-19", dest: "Coorg & Kabini" },
  { name: "Janmashtami Break", dateLabel: "Aug 25–27, 2027", start: "2027-08-25", end: "2027-08-27", dest: "Gokarna & Dandeli" },
  { name: "Onam Long Weekend", dateLabel: "Sep 11–14, 2027", start: "2027-09-11", end: "2027-09-14", dest: "Alleppey & Munroe Island" },
  { name: "Ganesh Chaturthi", dateLabel: "Sep 4–7, 2027", start: "2027-09-04", end: "2027-09-07", dest: "Konkan Coast & Goa" },
  { name: "Gandhi Jayanti Weekend", dateLabel: "Oct 2–4, 2027", start: "2027-10-02", end: "2027-10-04", dest: "Dzükou Valley & Shillong" },
  { name: "Navratri / Durga Puja / Dussehra", dateLabel: "Oct 9–12, 2027", start: "2027-10-09", end: "2027-10-12", dest: "Sikkim & Sandakphu" },
  { name: "Diwali / Deepavali Break", dateLabel: "Oct 29–Nov 1, 2027", start: "2027-10-29", end: "2027-11-01", dest: "Jaisalmer & Rann of Kutch" },
  { name: "Guru Nanak Jayanti / Kartik Purnima", dateLabel: "Nov 13–15, 2027", start: "2027-11-13", end: "2027-11-15", dest: "Varanasi & Pokhara (Nepal)" },
  { name: "Christmas & Year-End", dateLabel: "Dec 24–28, 2027", start: "2027-12-24", end: "2027-12-28", dest: "Andaman & Havelock" }
];

const DEFAULT_MONTHLY_BEST = [
  { tag: "Dec · Coastal", title: "Gokarna Reset", desc: "Cliffside walks, Om Beach sunsets & quiet homestays.", days: "4D / 3N", cost: "₹9,500", photo: "" },
  { tag: "Dec · Heritage", title: "Hampi Boulders", desc: "Sunrise over Matanga Hill, coracle rides & temple lanes.", days: "3D / 2N", cost: "₹8,200", photo: "" },
  { tag: "Jan · East Hills", title: "Darjeeling Fog", desc: "First-flush tea estates, Tiger Hill & Batasia loops.", days: "4D / 3N", cost: "₹14,000", photo: "" },
  { tag: "Jan · Desert", title: "Jaisalmer Dunes", desc: "Sam sand ridges, desert starlight camp & golden forts.", days: "4D / 3N", cost: "₹16,500", photo: "" },
  { tag: "Feb · Nepal", title: "Pokhara & Mustang", desc: "No visa required — Voter ID / Passport entry for Indians.", days: "6D / 5N", cost: "₹28,000", photo: "" },
  { tag: "Feb · Backwaters", title: "Varkala & Munroe", desc: "Red laterite cliffs, sunrise kayaking & coastal seafood.", days: "4D / 3N", cost: "₹11,500", photo: "" },
  { tag: "Mar · Forest", title: "Meghalaya Roots", desc: "Living root bridges, glass-clear Dawki & Shillong cafés.", days: "5D / 4N", cost: "₹21,000", photo: "" },
  { tag: "Mar · High Alpine", title: "Spiti Winter Trail", desc: "Monasteries on cliff edges, Key Gompa & Milky Way skies.", days: "6D / 5N", cost: "₹26,500", photo: "" }
];

const DEFAULT_CURATED_ROUTES = [
  { id: "c1", title: "Gokarna Coastal Reset", region: "Karnataka", days: "4 Days", budget: "₹9,500", photo: "", tags: ["Beach", "Slow", "Solo-friendly"], desc: "Swap loud clubs for quiet cliff trails linking Kudle, Om, Half-Moon, and Paradise beaches." },
  { id: "c2", title: "Spiti Starlight Circuit", region: "Himachal Pradesh", days: "6 Days", budget: "₹26,500", photo: "", tags: ["High Altitude", "Roadtrip", "Monasteries"], desc: "Navigate Kaza, Key Monastery, Hikkim's highest post office, and frozen turquoise passes." },
  { id: "c3", title: "Darjeeling Tea & Fog", region: "West Bengal", days: "4 Days", budget: "₹14,000", photo: "", tags: ["Hills", "Heritage", "Tea"], desc: "Wake early to Kanchenjunga alpenglow, ride narrow-gauge rails, and sip estate Oolong with locals." },
  { id: "c4", title: "Hampi Boulders & Blues", region: "Karnataka", days: "3 Days", budget: "₹8,200", photo: "", tags: ["Heritage", "Bouldering", "Photography"], desc: "Two sides of the Tungabhadra: sunrise granite ridges, Vijayanagara ruins, and riverside cafés." },
  { id: "c5", title: "Ziro Valley Drift", region: "Arunachal Pradesh", days: "5 Days", budget: "₹22,000", photo: "", tags: ["Offbeat", "Culture", "Pine Forests"], desc: "Meet Apatani village elders, stroll flooded paddy bunds, and explore mist-draped bamboo groves." },
  { id: "c6", title: "Mustang & Pokhara (Nepal)", region: "Nepal", days: "6 Days", budget: "₹28,000", photo: "", tags: ["No Visa", "Mountains", "Treks"], desc: "Annapurna reflections over Phewa Lake, Marpha apple orchards, and stark Kali Gandaki ridges." }
];

const PREF_MEALS = ["Veg", "Non-Veg", "Vegan", "Jain", "Eggetarian"];
const PREF_VIBES = [
  "#Beaches", "#Mountains", "#Foodie", "#Heritage", "#Roadtrips",
  "#Nightlife", "#Solo", "#Photography", "#Spirituality", "#Offbeat",
  "#Trekking", "#Camping", "#Backpacking", "#SlowTravel", "#Cafes",
  "#Wildlife", "#Waterfalls", "#Stargazing", "#Architecture", "#LocalCulture"
];
const PREF_MUSIC_GENRES = [
  "#Indie", "#LoFi", "#Folk", "#Rock", "#Classical", "#Electronic",
  "#Acoustic", "#Sufi", "#Pop", "#Jazz", "#Ambient", "#Podcasts", "#Roadtrip_Anthems"
];
const PREF_MUSIC_ARTISTS = [
  "#AR_Rahman", "#Ilaiyaraaja", "#Anirudh", "#Yuvan", "#Harris_Jayaraj",
  "#Santhosh_Narayanan", "#GV_Prakash", "#Pradeep_Kumar", "#Sid_Sriram",
  "#Mohit_Chauhan", "#Arijit_Singh", "#Amit_Trivedi", "#Pritam", "#Shreya_Ghoshal",
  "#Devi_Sri_Prasad", "#Thaman", "#MM_Keeravani", "#Sushin_Shyam", "#Thaikkudam_Bridge",
  "#Agam", "#Masala_Coffee", "#Lucky_Ali", "#Prateek_Kuhad", "#The_Local_Train",
  "#When_Chai_Met_Toast", "#Anuv_Jain", "#Papon", "#Coke_Studio", "#Kailash_Kher",
  "#Vishal_Shekhar", "#Shankar_Ehsaan_Loy", "#SPB", "#KS_Chithra", "#Hariharan", "#Sonu_Nigam", "#KK"
];
const PREF_PACE = ["Slow & Unhurried", "Balanced", "Packed Explorer"];
const PREF_STAY = ["Homestays", "Hostels", "Boutique Hotels", "Eco-Camps", "Luxury Resorts"];
const PREF_COMPANION = ["Solo", "Couple", "Friends", "Family"];
const PREF_TRANSIT = ["Trains (IRCTC)", "Roadtrip / Bike", "Flights", "Overnight Buses"];

// 55+ Indian Official (8th Schedule) + Unofficial / Regional / Tribal + Nepal Languages
const ALL_INDIAN_LANGUAGES = [
  "English", "Tamil", "Hindi", "Nepali", "Malayalam", "Kannada", "Telugu",
  "Bengali", "Marathi", "Gujarati", "Punjabi", "Odia", "Assamese", "Urdu",
  "Konkani", "Kashmiri", "Sindhi", "Sanskrit", "Maithili", "Dogri", "Manipuri (Meitei)",
  "Bodo", "Santali", "Badaga", "Irula", "Toda", "Kota", "Tulu", "Kodava (Coorgi)",
  "Khasi", "Garo", "Mizo", "Kokborok", "Ao", "Angami", "Nagamese", "Sikkimese (Bhutia)",
  "Lepcha", "Limbu", "Sherpa", "Tamang", "Newari", "Ladakhi (Bhoti)", "Tibetan",
  "Garhwali", "Kumaoni", "Pahari", "Rajasthani", "Marwari", "Mewari", "Bhojpuri",
  "Awadhi", "Chhattisgarhi", "Haryanvi", "Kutchi", "Saurashtra", "Gondi", "Bhili", "Mundari"
];

const LOCAL_EXPERTISE = [
  "Food & Street Eats", "Hidden Cafés", "Offbeat Mountain Roads", "High-Altitude Treks",
  "Heritage & Temples", "Permits & Border Info", "Budget Homestays", "Boutique Stays",
  "Photography & Sunrise Spots", "Bike & Scooter Rentals", "Train & Bus Connections",
  "Solo Female Safety", "Wildlife & Nature Trails", "Local Crafts & Markets",
  "Festivals & Culture", "Nightlife & Live Music", "Monsoon & Snow Conditions", "Emergency & Local Contacts"
];

const PLANS = [
  {
    id: "free", name: "Free", price: "₹0 / year", note: "Forever free",
    features: [
      "Interactive 3D Atlas & Throw of Fate",
      "Basic Unwritten AI Day-by-Day Itineraries",
      "Browse Curated Packages & Holiday Calendar"
    ]
  },
  {
    id: "pro", name: "Pro", price: "₹99 / year", note: "Great for occasional trips",
    features: [
      "100 Mins In-App Local Calls / year",
      "200 In-App Local Human Chats / year",
      "300 Custom Unwritten AI Chat messages / year"
    ]
  },
  {
    id: "premium", name: "Premium", price: "₹299 / year", note: "Most popular",
    features: [
      "300 Mins In-App Local Calls / year",
      "500 In-App Local Human Chats / year",
      "1,000 Custom Unwritten AI Chat messages / year"
    ]
  },
  {
    id: "elite", name: "Elite", price: "₹599 / year", note: "Unlimited AI & Local Chats",
    features: [
      "600 Mins In-App Local Calls / year",
      "Unlimited In-App Local Human Chats",
      "Unlimited Custom Unwritten AI Chat + Priority Support"
    ]
  }
];

const BIOME_META = [
  { p: 0.0, name: "Oceans & Coastlines" },
  { p: 0.25, name: "Rivers & Valleys" },
  { p: 0.50, name: "Deserts & Dunes" },
  { p: 0.75, name: "Forests & Waterfalls" },
  { p: 1.0, name: "High Mountains" }
];

const ADMIN_EMAIL = "mickyjayasankar@gmail.com";
const ADMIN_CRED_HASHES = ['99a6a8fcecd139462f558122e773407c34fa0425e19e3faeae3ee6f3e8927a3f', 'f84b800d4ae8290be481fad3bfb1ee24df6faf14f8afd56afe1391c5b588011e'];

const DEFAULT_LOCALS = [
  {
    id: "loc_alien_pdkt",
    ownerEmail: "mickyjayasankar@gmail.com",
    displayName: "Alien",
    avatar: "./images/alien-avatar.svg",
    city: "Pudukkottai",
    state: "Tamil Nadu",
    languages: ["Tamil", "English", "Hindi", "Nepali", "Malayalam", "Kannada"],
    expertise: ["Heritage & Temples", "High-Altitude Treks", "Offbeat Mountain Roads", "Food & Street Eats", "Photography & Sunrise Spots"],
    bio: "Architect, high-altitude Himalayan trekker, and founder of Unwritten Itinerary. Happy to help with heritage trails, quiet mountain routes, Darjeeling stays, and Himalayan trek planning across India & Nepal.",
    maskedPhone: "+91 ••••••2496",
    phoneVerified: true,
    emailVerified: true,
    uiStarVerified: true,
    ratingAvg: 5.0,
    ratingCount: 1
  }
];

const store = {
  get(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; }
  },
  set(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }
};

const state = {
  view: "discover",
  theme: store.get("uw_theme", "light"),
  reducedMotion: store.get("uw_reduced_motion", false),
  dockPinned: store.get("uw_dock_pinned", false),
  plan: store.get("uw_plan", "free"),
  prefs: Object.assign({ displayName: "", meal: "Veg", vibes: ["#Mountains", "#Foodie"], music: ["#Indie", "#LoFi"], artists: [], pace: "Balanced", stays: ["Homestays"], companion: "Solo", transit: ["Trains (IRCTC)"] }, store.get("uw_prefs", {})),
  extraCallMins: store.get("uw_extra_mins", 0),
  saved: store.get("uw_saved", []),
  locals: (() => {
    const s = store.get("uw_locals", null);
    if (!Array.isArray(s) || !s.length) { store.set("uw_locals", DEFAULT_LOCALS); return DEFAULT_LOCALS; }
    const seen = new Set();
    const clean = [];
    for (const item of s) {
      if (!item || !item.displayName) continue;
      const key = String(item.id || item.displayName).toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      if (item.id === "loc_alien_pdkt" || String(item.displayName).toLowerCase() === "alien") {
        clean.push({ ...DEFAULT_LOCALS[0], ...item, ownerEmail: ADMIN_EMAIL, uiStarVerified: item.uiStarVerified !== false });
      } else {
        clean.push({ ...item, uiStarVerified: Boolean(item.uiStarVerified), ratingAvg: Number(item.ratingAvg || 0), ratingCount: Number(item.ratingCount || 0) });
      }
    }
    if (!clean.length) { store.set("uw_locals", DEFAULT_LOCALS); return DEFAULT_LOCALS; }
    store.set("uw_locals", clean);
    return clean;
  })(),
  isAdmin: store.get("uw_is_admin", false),
  chats: store.get("uw_local_chats", {}),
  user: null,
  userStateId: null,
  selectedAtlas: ATLAS_FEATURES.find((f) => f.id === "MP") || ATLAS_FEATURES[0],
  activeAiContext: null,
  activeChatLocal: null,
  voipTimerId: null,
  voipSeconds: 0,
  locReg: {
    langs: ["Tamil", "English"],
    expertise: ["Food & Street Eats", "Offbeat Mountain Roads"],
    phoneVerified: false,
    emailVerified: false,
    demoPhoneCode: "",
    demoEmailCode: ""
  },
  demoAuthCode: "",
  pendingAuthPhone: "",
  siteContent: {
    monthlyBestLabel: "Dec 2026 – Jan 2027",
    monthlyBest: DEFAULT_MONTHLY_BEST,
    curatedRoutes: DEFAULT_CURATED_ROUTES
  },
  cal: {
    openFor: null,
    viewYear: 2026,
    viewMonth: 11 // 0-indexed (11 = December)
  }
};

const hero3dCanvas = document.getElementById("hero3d-canvas");
const biomeCanvas = document.getElementById("biome-canvas");
const hero3d = new Hero3DScene(hero3dCanvas);
const biomes = new BiomesEngine(biomeCanvas);
biomes.setActive(false);
const audio = new AudioEngine();
const aiEngine = new UnwrittenAIEngine();
let atlas = null;


// Subtle mellow UI click sound on button taps across the app
let uiAudioCtx = null;
function playMellowClick() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!uiAudioCtx) uiAudioCtx = new AC();
    if (uiAudioCtx.state === "suspended") uiAudioCtx.resume();
    const now = uiAudioCtx.currentTime;
    const osc = uiAudioCtx.createOscillator();
    const g = uiAudioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
    g.gain.setValueAtTime(0.035, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(g);
    g.connect(uiAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch {}
}

function toast(msg) {
  const wrap = document.getElementById("toast-wrap");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 0.3s"; }, 2600);
  setTimeout(() => el.remove(), 3000);
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

function formatINR(n) { return "₹" + Number(n || 0).toLocaleString("en-IN"); }

function formatDateNice(iso) {
  if (!iso) return "Select date";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function toIsoDate(y, mZero, d) {
  return `${y}-${String(mZero + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function budgetTierLabel(val) {
  if (val < 8000) return "Backpacker";
  if (val < 20000) return "Smart Comfort";
  if (val < 40000) return "Boutique";
  return "Luxury / Expedition";
}

function moveSegPill(segEl, pillEl, activeBtn) {
  if (!segEl || !pillEl || !activeBtn) return;
  const sRect = segEl.getBoundingClientRect();
  const bRect = activeBtn.getBoundingClientRect();
  pillEl.style.width = `${bRect.width}px`;
  pillEl.style.transform = `translateX(${bRect.left - sRect.left - 4}px)`;
}

function openModal(id) { document.getElementById(id)?.classList.add("is-open"); }
function closeModal(id) { document.getElementById(id)?.classList.remove("is-open"); }

function updateBadges() {
  document.getElementById("locals-count-badge").textContent = String(state.locals.length);
  document.getElementById("saved-count-badge").textContent = String(state.saved.length);
}

function syncAudioUI({ enabled, unlocked }) {
  const btn = document.getElementById("btn-sound");
  const lbl = document.getElementById("sound-label");
  const sw = document.getElementById("sw-sound");
  if (btn) btn.classList.toggle("is-on", enabled);
  if (sw) sw.classList.toggle("is-on", enabled);
  if (lbl) lbl.textContent = !enabled ? "Muted" : unlocked ? "Audio On" : "Audio Ready";
}

function applyTheme(theme) {
  state.theme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = state.theme;
  store.set("uw_theme", state.theme);
  const dark = state.theme === "dark";
  const tBtn = document.getElementById("btn-theme"); if (tBtn) tBtn.setAttribute("aria-pressed", dark ? "true" : "false");
  document.getElementById("sw-dark")?.classList.toggle("is-on", dark);
  hero3d.setTheme(dark);
  biomes.setTheme(dark);
  if (atlas) atlas.setTheme(dark);
}

function applyReducedMotion(flag) {
  state.reducedMotion = Boolean(flag);
  document.documentElement.dataset.reducedMotion = state.reducedMotion ? "on" : "off";
  store.set("uw_reduced_motion", state.reducedMotion);
  document.getElementById("sw-motion")?.classList.toggle("is-on", state.reducedMotion);
  hero3d.setReducedMotion(state.reducedMotion);
  biomes.setReducedMotion(state.reducedMotion);
}

const VIEW_ORDER = ["discover", "atlas", "curated", "locals", "saved", "about"];

function syncDockPill() {
  const idx = Math.max(0, VIEW_ORDER.indexOf(state.view));
  const pill = document.getElementById("dock-active-pill");
  if (pill) pill.style.transform = `translateY(${idx * 48}px)`;
  document.querySelectorAll(".dock-item[data-view]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.view === state.view);
  });
}

function switchView(viewName, scrollToBottomOnAbout = true) {
  if (!VIEW_ORDER.includes(viewName)) viewName = "discover";
  state.view = viewName;
  audio.playChime("tap");
  closeCalendar();

  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("is-active", v.id === `view-${viewName}`));
  syncDockPill();
  if (state.isAdmin) applyAdminMode(true);

  const onDiscover = viewName === "discover";
  const onAbout = viewName === "about";
  const onAtlas = viewName === "atlas";
  document.body.classList.toggle("no-scroll", onAtlas && window.innerWidth > 980);
  document.body.classList.toggle("on-about", onAbout);

  // Switch live WebGL backdrop canvases
  hero3dCanvas.style.display = onDiscover ? "block" : "none";
  hero3d.setActive(onDiscover);

  biomeCanvas.style.display = onAbout ? "block" : "none";
  biomes.setActive(onAbout);

  // Pure Optical Liquid Glass ONLY on About Us! Everywhere else uses Pink-Orange Frosted Glass.
  
  // Sound ONLY on About Us page — default ON when opening About Us (user can mute anytime)!
  if (typeof audio.setPageSilent === "function") audio.setPageSilent(!onAbout);
  if (onAbout && audio.enabled && !audio.unlocked) audio.tryUnlock();
  document.getElementById("btn-sound")?.classList.toggle("hidden", !onAbout);

  // Show Altitude readout, right-edge altitude orb rail, and Scroll Up pill ONLY on About Us!
  document.getElementById("ascend-pill")?.classList.toggle("hidden", !onAbout);
  document.getElementById("alt-readout")?.classList.toggle("hidden", !onAbout);
  document.getElementById("dock-edge-rail")?.classList.toggle("hidden", !onAbout);

  if (onAbout) {
    requestAnimationFrame(() => {
      if (scrollToBottomOnAbout) {
        const maxS = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: maxS, behavior: "instant" });
      }
      updateAboutScroll();
    });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  updateDiscover3DStage();
  detectUserLocationForAtlas();
  if (!store.get("uw_mode_chosen", false)) {
    document.getElementById("mode-chooser-modal")?.classList.remove("hidden");
  }
  }

  if (onAtlas) {
    requestAnimationFrame(() => {
      if (!atlas) initAtlas();
      else atlas.handleResize();
      const seg = document.getElementById("atlas-seg");
      moveSegPill(seg, document.getElementById("atlas-seg-pill"), seg.querySelector(".seg-btn.is-active"));
    });
  }
}

// Piecewise plateau mapping so every biome card sits over 100% pure matching scenery:
//   - Ocean Landing + Neithal card -> LOCKED at 0.00 (100% Ocean, ZERO River!)
//   - Breather 1 -> smooth fade 0.00 -> 0.25
//   - Marutham card -> LOCKED at 0.25 (100% River!)
//   - Breather 2 -> smooth fade 0.25 -> 0.50
//   - Paalai card -> LOCKED at 0.50 (100% Desert!)
//   - Breather 3 -> smooth fade 0.50 -> 0.75
//   - Mullai card -> LOCKED at 0.75 (100% Forest & Waterfall!)
//   - Breather 4 -> smooth fade 0.75 -> 1.00
//   - Kurinji card -> LOCKED at 1.00 (100% Everest Summit!)
function mapScrollToBiomePlateau(rawP) {
  const seg = (a, b, v0, v1) => v0 + ((rawP - a) / (b - a)) * (v1 - v0);
  if (rawP <= 0.16) return 0.0;
  if (rawP <= 0.29) return seg(0.16, 0.29, 0.0, 0.25);
  if (rawP <= 0.39) return 0.25;
  if (rawP <= 0.51) return seg(0.39, 0.51, 0.25, 0.50);
  if (rawP <= 0.61) return 0.50;
  if (rawP <= 0.73) return seg(0.61, 0.73, 0.50, 0.75);
  if (rawP <= 0.83) return 0.75;
  if (rawP <= 0.93) return seg(0.83, 0.93, 0.75, 1.00);
  return 1.0;
}


function updateDiscover3DStage() {
  if (state.view !== "discover") return;
  const bikeEl = document.getElementById("stage-bike");
  const carEl  = document.getElementById("planner-anchor");
  const vh = window.innerHeight || 800;
  let stage = 0; // Solo Hiker at top
  if (carEl && carEl.getBoundingClientRect().top < vh * 0.55) {
    stage = 2;   // Page 3: Family / Friends Car at Build Your Next Itinerary
  } else if (bikeEl && bikeEl.getBoundingClientRect().top < vh * 0.55) {
    stage = 1;   // Page 2: Couple on Motorbike at Handpicked Windows & Philosophy
  }
  hero3d.setStage(stage);
}

function updateAboutScroll() {
  if (state.view !== "about") return;
  const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const sy = Math.max(0, Math.min(maxS, window.scrollY));
  const rawP = 1 - sy / maxS;
  const biomeP = mapScrollToBiomePlateau(rawP);

  biomes.setProgress(biomeP);
  audio.setProgress(biomeP);

  const pct = (rawP * 100).toFixed(1) + "%";
  const orb = document.getElementById("dock-edge-orb");
  const fill = document.getElementById("dock-edge-fill");
  if (fill) fill.style.height = pct;
  if (orb) {
    orb.style.bottom = pct;
    const orbCol = biomeP < 0.15 ? "#0ea5e9" : biomeP < 0.40 ? "#10b981" : biomeP < 0.65 ? "#f59e0b" : biomeP < 0.90 ? "#14b8a6" : "#9765E0";
    orb.style.background = orbCol;
    orb.style.boxShadow = `0 0 0 4px ${orbCol}55, 0 0 14px ${orbCol}`;
  }

  const nearest = BIOME_META.reduce((best, b) => Math.abs(b.p - biomeP) < Math.abs(best.p - biomeP) ? b : best, BIOME_META[0]);
  const altText = document.getElementById("alt-text");
  if (altText) altText.textContent = nearest.name;

  const vh = window.innerHeight || 800;
  document.querySelectorAll("#view-about [data-reveal-card]").forEach((card) => {
    const r = card.getBoundingClientRect();
    const center = r.top + r.height * 0.5;
    const distNorm = Math.abs(center - vh * 0.5) / (vh * 0.52);
    const vis = state.reducedMotion ? 1 : Math.max(0, Math.min(1, 1.28 - distNorm * 1.28));
    card.style.opacity = vis.toFixed(3);
    const shift = (1 - vis) * 28;
    card.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
  });

  // Hide centered "Scroll Up to Ascend ↑" pill smoothly once user starts ascending
  const pill = document.getElementById("ascend-pill");
  if (pill) {
    const distFromBottom = maxS - sy;
    if (distFromBottom > 140 || rawP > 0.03) pill.classList.add("is-hidden");
    else pill.classList.remove("is-hidden");
  }
}



// ======================== CUSTOM LIQUID GLASS CALENDAR POPOVER ========================
function setPlanDates(startIso, endIso) {
  if (startIso) {
    document.getElementById("plan-start").value = startIso;
    document.getElementById("lbl-plan-start").textContent = formatDateNice(startIso);
  }
  if (endIso) {
    document.getElementById("plan-end").value = endIso;
    document.getElementById("lbl-plan-end").textContent = formatDateNice(endIso);
  }
}

function renderCalendar() {
  const { viewYear, viewMonth } = state.cal;
  const titleEl = document.getElementById("cal-month-title");
  titleEl.textContent = new Date(viewYear, viewMonth, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const startVal = document.getElementById("plan-start").value;
  const endVal = document.getElementById("plan-end").value;
  document.getElementById("cal-range-summary").textContent = `${formatDateNice(startVal)} → ${formatDateNice(endVal)}`;

  const firstDow = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevDays = new Date(viewYear, viewMonth, 0).getDate();

  const cells = [];
  for (let i = firstDow - 1; i >= 0; i--) {
    const d = prevDays - i;
    const pm = viewMonth === 0 ? 11 : viewMonth - 1;
    const py = viewMonth === 0 ? viewYear - 1 : viewYear;
    cells.push({ iso: toIsoDate(py, pm, d), day: d, other: true });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ iso: toIsoDate(viewYear, viewMonth, d), day: d, other: false });
  }
  const rem = 42 - cells.length;
  for (let d = 1; d <= rem; d++) {
    const nm = viewMonth === 11 ? 0 : viewMonth + 1;
    const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
    cells.push({ iso: toIsoDate(ny, nm, d), day: d, other: true });
  }

  const grid = document.getElementById("cal-days");
  grid.innerHTML = cells.map((c) => {
    const isEdge = c.iso === startVal || c.iso === endVal;
    const inRange = startVal && endVal && c.iso > startVal && c.iso < endVal;
    const cls = ["cal-day", c.other ? "is-other" : "", inRange ? "is-in-range" : "", isEdge ? "is-edge" : ""].filter(Boolean).join(" ");
    return `<button type="button" class="${cls}" data-iso="${c.iso}">${c.day}</button>`;
  }).join("");

  grid.querySelectorAll(".cal-day").forEach((b) => {
    b.addEventListener("click", () => {
      const picked = b.dataset.iso;
      let s = document.getElementById("plan-start").value;
      let e = document.getElementById("plan-end").value;
      if (state.cal.openFor === "start") {
        s = picked;
        if (!e || e < s) e = s;
        state.cal.openFor = "end";
      } else {
        if (picked < s) { e = s; s = picked; }
        else e = picked;
      }
      setPlanDates(s, e);
      renderCalendar();
      audio.playChime("tap");
    });
  });
}

function openCalendar(which, triggerEl) {
  const pop = document.getElementById("cal-popover");
  state.cal.openFor = which;
  const curIso = document.getElementById(which === "start" ? "plan-start" : "plan-end").value;
  if (curIso) {
    const [y, m] = curIso.split("-").map(Number);
    if (y && m) { state.cal.viewYear = y; state.cal.viewMonth = m - 1; }
  }
  document.getElementById("btn-pick-start").classList.toggle("is-active", which === "start");
  document.getElementById("btn-pick-end").classList.toggle("is-active", which === "end");
  renderCalendar();
  pop.classList.remove("hidden");

  const r = triggerEl.getBoundingClientRect();
  const pw = pop.offsetWidth || 340;
  const ph = pop.offsetHeight || 340;
  let left = Math.min(window.innerWidth - pw - 16, Math.max(12, r.left));
  let top = r.bottom + 8;
  if (top + ph > window.innerHeight - 16) top = Math.max(16, r.top - ph - 8);
  pop.style.left = `${left}px`;
  pop.style.top = `${top}px`;
}

function closeCalendar() {
  document.getElementById("cal-popover")?.classList.add("hidden");
  document.getElementById("btn-pick-start")?.classList.remove("is-active");
  document.getElementById("btn-pick-end")?.classList.remove("is-active");
  state.cal.openFor = null;
}

function initPlanner() {
  setPlanDates("2026-12-25", "2026-12-28");

  const strip = document.getElementById("holidays-strip");
  strip.innerHTML = HOLIDAYS_PRIMARY.map((h, i) => `
    <button type="button" class="holiday-chip ${i === 0 ? "is-selected" : ""}" data-hid="${h.id}">
      <strong>${escapeHtml(h.name)}</strong>
      <small>${escapeHtml(h.dateLabel)}</small>
    </button>
  `).join("") + `<button type="button" class="btn-secondary holiday-more-inline" id="btn-more-holidays">More Holidays +</button>`;

  strip.querySelectorAll(".holiday-chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      strip.querySelectorAll(".holiday-chip").forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      const h = HOLIDAYS_PRIMARY.find((x) => x.id === btn.dataset.hid);
      if (h) {
        setPlanDates(h.start, h.end);
        document.getElementById("plan-dest").value = h.dest;
        toast(`Selected ${h.name} · ${h.dest}`);
        audio.playChime("tap");
      }
    });
  });

  const moreGrid = document.getElementById("more-holidays-grid");
  moreGrid.innerHTML = HOLIDAYS_MORE.map((h, i) => `
    <button type="button" class="std-card" style="text-align:left;cursor:pointer;" data-more-idx="${i}">
      <span class="mini-tag">${escapeHtml(h.dateLabel)}</span>
      <h3 style="font-size:15.5px;">${escapeHtml(h.name)}</h3>
      <p style="font-size:12.5px;">Suggested: ${escapeHtml(h.dest)}</p>
    </button>
  `).join("");
  moreGrid.querySelectorAll("[data-more-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const h = HOLIDAYS_MORE[Number(btn.dataset.moreIdx)];
      setPlanDates(h.start, h.end);
      document.getElementById("plan-dest").value = h.dest;
      closeModal("holidays-modal");
      toast(`Applied ${h.name}`);
      audio.playChime("tap");
    });
  });

  document.getElementById("btn-pick-start").addEventListener("click", (e) => {
    e.stopPropagation();
    openCalendar("start", e.currentTarget);
  });
  document.getElementById("btn-pick-end").addEventListener("click", (e) => {
    e.stopPropagation();
    openCalendar("end", e.currentTarget);
  });
  document.getElementById("cal-prev").addEventListener("click", () => {
    if (state.cal.viewMonth === 0) { state.cal.viewMonth = 11; state.cal.viewYear--; }
    else state.cal.viewMonth--;
    renderCalendar();
  });
  document.getElementById("cal-next").addEventListener("click", () => {
    if (state.cal.viewMonth === 11) { state.cal.viewMonth = 0; state.cal.viewYear++; }
    else state.cal.viewMonth++;
    renderCalendar();
  });
  document.getElementById("cal-done-btn").addEventListener("click", closeCalendar);
  document.querySelectorAll("[data-cal-days]").forEach((b) => {
    b.addEventListener("click", () => {
      const days = Number(b.dataset.calDays) - 1;
      const s = document.getElementById("plan-start").value || "2026-12-25";
      const [y, m, d] = s.split("-").map(Number);
      const dt = new Date(y, m - 1, d + days);
      setPlanDates(s, toIsoDate(dt.getFullYear(), dt.getMonth(), dt.getDate()));
      renderCalendar();
      audio.playChime("tap");
    });
  });
  document.addEventListener("click", (e) => {
    const pop = document.getElementById("cal-popover");
    if (!pop.classList.contains("hidden") && !pop.contains(e.target) && !e.target.closest(".date-trigger-btn")) {
      closeCalendar();
    }
  });

  const budgetSlider = document.getElementById("plan-budget");
  budgetSlider.addEventListener("input", () => {
    const val = Number(budgetSlider.value);
    document.getElementById("budget-value").textContent = formatINR(val);
    document.getElementById("budget-tier").textContent = budgetTierLabel(val);
  });

  const consoleEl = document.getElementById("planner-console");
  consoleEl.addEventListener("pointermove", (e) => {
    if (state.reducedMotion || window.innerWidth < 800) return;
    const r = consoleEl.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    consoleEl.style.transform = `rotateY(${(px * 4.0).toFixed(2)}deg) rotateX(${(-py * 4.0).toFixed(2)}deg)`;
  });
  consoleEl.addEventListener("pointerleave", () => { consoleEl.style.transform = ""; });

  document.getElementById("btn-more-holidays").addEventListener("click", () => openModal("holidays-modal"));
  document.getElementById("btn-jump-atlas").addEventListener("click", () => switchView("atlas"));
  bindHoldToTrigger(document.getElementById("btn-summit-ai"), () => {
    const dest = document.getElementById("plan-dest").value.trim() || "Darjeeling Tea Ridges";
    const start = document.getElementById("plan-start").value;
    const end = document.getElementById("plan-end").value;
    const budget = Number(document.getElementById("plan-budget").value);
    openAiWriter({ place: dest, start, end, budget, entryNote: "" });
  });
}

// ======================== DYNAMIC SITE-CONTENT.JSON LOADER ========================
async function loadSiteContent() {
  try {
    const res = await fetch("./site-content.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (data.monthlyBestLabel) state.siteContent.monthlyBestLabel = data.monthlyBestLabel;
      if (Array.isArray(data.monthlyBest) && data.monthlyBest.length) state.siteContent.monthlyBest = data.monthlyBest;
      if (Array.isArray(data.curatedRoutes) && data.curatedRoutes.length) state.siteContent.curatedRoutes = data.curatedRoutes;
    }
  } catch {}
}

let marqueeStarted = false;
function initMarquee() {
  const track = document.getElementById("marquee-track");
  const viewport = document.getElementById("marquee-viewport");
  const lbl = document.getElementById("marquee-month-label");
  if (lbl) lbl.textContent = state.siteContent.monthlyBestLabel;

  const list = state.siteContent.monthlyBest;
  const renderItems = (items) => items.map((w) => `
    <button type="button" class="window-card" data-win-title="${escapeHtml(w.title)}">
      ${w.photo ? `<img class="window-photo" src="${escapeHtml(w.photo)}" alt="${escapeHtml(w.title)}" loading="lazy" />` : ""}
      <span class="w-tag">${escapeHtml(w.tag)}</span>
      <h4>${escapeHtml(w.title)}</h4>
      <p>${escapeHtml(w.desc)}</p>
      <div class="w-foot"><span>${escapeHtml(w.days)}</span><strong>${escapeHtml(w.cost)}</strong></div>
    </button>
  `).join("");
  track.innerHTML = renderItems(list) + renderItems(list);

  let offset = 0, scrollBoost = 0, dragging = false, dragMoved = false, startX = 0, startOffset = 0;

  track.querySelectorAll(".window-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (dragging && dragMoved) return;
      openAiWriter({
        place: card.dataset.winTitle,
        start: document.getElementById("plan-start").value,
        end: document.getElementById("plan-end").value,
        budget: Number(document.getElementById("plan-budget").value)
      });
    });
  });

  if (marqueeStarted) return;
  marqueeStarted = true;

  window.addEventListener("wheel", (e) => {
    if (state.view !== "discover") return;
    scrollBoost = Math.min(8, scrollBoost + Math.abs(e.deltaY) * 0.018);
  }, { passive: true });

  viewport.addEventListener("pointerdown", (e) => { dragging = true; dragMoved = false; startX = e.clientX; startOffset = offset; });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) dragMoved = true;
    offset = startOffset - dx;
  });
  window.addEventListener("pointerup", () => { dragging = false; });

  const step = () => {
    const halfW = track.scrollWidth / 2;
    if (!state.reducedMotion && !dragging && halfW > 0 && state.view === "discover") {
      offset += 0.55 + scrollBoost;
      scrollBoost *= 0.92;
    }
    if (halfW > 0) {
      if (offset >= halfW) offset -= halfW;
      if (offset < 0) offset += halfW;
      track.style.transform = `translate3d(${-offset.toFixed(1)}px, 0, 0)`;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ======================== ATLAS ========================

function renderFellowTravelers(placeName, realTravelers = []) {
  const listEl = document.getElementById("atlas-fellow-list");
  const lblEl  = document.getElementById("atlas-fellow-label");
  const avEl   = document.getElementById("atlas-fellow-avatars");
  if (!listEl || !lblEl) return;
  if (!realTravelers.length) {
    lblEl.textContent = `Fellow travelers heading to ${placeName} (0)`;
    if (avEl) avEl.innerHTML = `<i>+</i>`;
    listEl.innerHTML = `
      <div class="zw-fellow-row" style="color:var(--text-muted);">
        <span>No travelers have shared dates for ${escapeHtml(placeName)} yet. When travelers plan here, their profile photos &amp; dates appear here.</span>
      </div>
    `;
    return;
  }
  lblEl.textContent = `${realTravelers.length} fellow travelers heading to ${placeName}`;
  if (avEl) {
    avEl.innerHTML = realTravelers.slice(0, 3).map((u) =>
      u.photoURL ? `<img src="${escapeHtml(u.photoURL)}" alt="" style="width:22px;height:22px;border-radius:50%;object-fit:cover;border:1.5px solid var(--surface);margin-left:-6px;" />` : `<i>${escapeHtml((u.name || "T").slice(0, 1).toUpperCase())}</i>`
    ).join("");
  }
  listEl.innerHTML = realTravelers.map((f) => `
    <div class="zw-fellow-row">
      <span><strong>${escapeHtml(f.name)}</strong> · <small style="color:var(--text-muted);">${escapeHtml(f.window || "")}</small></span>
      <span class="mini-tag">${escapeHtml(f.vibe || "#Explorer")}</span>
    </div>
  `).join("");
}

function syncAtlasPanel(feat) {
  if (!feat) return;
  state.selectedAtlas = feat;
  const regMap = { N: "NORTH INDIA", S: "SOUTH INDIA", E: "EAST / NORTHEAST", W: "WEST / CENTRAL", INTL: "NEIGHBOR COUNTRY · NO VISA" };
  document.getElementById("atlas-det-region").textContent = feat.isUT ? "UNION TERRITORY" : (regMap[feat.region] || "INDIA");
  document.getElementById("atlas-det-name").textContent = feat.name;
  document.getElementById("atlas-det-tagline").textContent = feat.tagline || "Explore offbeat landscapes and verified local guidance.";
  document.getElementById("atlas-det-capital").textContent = feat.capital || feat.name;
  const lat = feat.center?.[1]?.toFixed(2) ?? "22.00";
  const lon = feat.center?.[0]?.toFixed(2) ?? "79.00";
  document.getElementById("atlas-det-coord").textContent = `${lat}°N, ${lon}°E`;
  document.getElementById("atlas-coords-hud").textContent = `${lat}°N · ${lon}°E`;

  const entryEl = document.getElementById("atlas-det-entry");
  if (feat.entryNote) { entryEl.textContent = feat.entryNote; entryEl.classList.remove("hidden"); }
  else { entryEl.classList.add("hidden"); }

  const kb = aiEngine.findMatchingKnowledge(feat.name);
  const tips = kb.matched[0]?.insiderTips?.length
    ? kb.matched[0].insiderTips
    : (feat.tips || [
        "Tips — Local permit, season & transport insight coming soon.",
        "Tips — Insider stay & meal recommendation coming soon.",
        "Tips — Recommended day-by-day route pace coming soon."
      ]);
  document.getElementById("atlas-det-tips").innerHTML = tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("");
  document.getElementById("atlas-here-pill")?.classList.toggle("hidden", !state.userStateId || feat.id !== state.userStateId);
  renderFellowTravelers(feat.name);
}

function initAtlas() {
  const container = document.getElementById("atlas-container");
  atlas = new Atlas3D(container, {
    onSelect: (feat) => syncAtlasPanel(feat),
    onHover: (feat) => {
      const lat = feat.center?.[1]?.toFixed(2) ?? "22.00";
      const lon = feat.center?.[0]?.toFixed(2) ?? "79.00";
      document.getElementById("atlas-coords-hud").textContent = `${feat.name} · ${lat}°N · ${lon}°E`;
    },
    onTick: () => audio.playChime("spinTick"),
    onLockIn: (feat) => {
      audio.playChime("lockIn");
      toast(`Throw of Fate landed on ${feat.name}!`);
    }
  });
  atlas.setTheme(state.theme === "dark");
  syncAtlasPanel(state.selectedAtlas);

  const seg = document.getElementById("atlas-seg");
  const pill = document.getElementById("atlas-seg-pill");
  const zoneBar = document.getElementById("regional-zone-bar");
  seg.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      seg.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      moveSegPill(seg, pill, btn);
      const mode = btn.dataset.filter;
      zoneBar.classList.toggle("hidden", mode !== "regional");
      if (mode === "regional") {
        zoneBar.querySelectorAll(".zone-btn").forEach((b) => b.classList.remove("is-active"));
        atlas.setFilter("regional", []);
        showZonesSummary([]);
      } else {
        atlas.setFilter(mode);
      }
      audio.playChime("tap");
    });
  });

  const showZonesSummary = (zones) => {
    const names = { S: "South", N: "North", E: "East", W: "West" };
    if (!zones.length) {
      document.getElementById("atlas-det-region").textContent = "REGIONAL FILTER";
      document.getElementById("atlas-det-name").textContent = "Select a Region";
      document.getElementById("atlas-det-tagline").textContent = "Tap South, North, East, or West above to highlight regions (tap again to unselect).";
      document.getElementById("atlas-det-capital").textContent = "None Selected";
      document.getElementById("atlas-det-coord").textContent = "All India View";
      document.getElementById("atlas-det-entry").classList.add("hidden");
      renderFellowTravelers("India");
      return;
    }
    const label = zones.map((z) => names[z] || z).join(" + ") + " India";
    document.getElementById("atlas-det-region").textContent = "SELECTED REGION" + (zones.length > 1 ? "S" : "");
    document.getElementById("atlas-det-name").textContent = label;
    document.getElementById("atlas-det-tagline").textContent = "Highlighted on map. Tap any state or Union Territory pin, or press Throw of Fate · Spin.";
    document.getElementById("atlas-det-capital").textContent = zones.length === 1 ? "Single Zone" : `${zones.length} Zones`;
    document.getElementById("atlas-det-coord").textContent = zones.length === 1 ? "Zoomed to Region" : "Multi-Region View";
    document.getElementById("atlas-det-entry").classList.add("hidden");
    renderFellowTravelers(label);
  };

  zoneBar.querySelectorAll(".zone-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("is-active");
      const activeZones = Array.from(zoneBar.querySelectorAll(".zone-btn.is-active")).map((b) => b.dataset.zone);
      atlas.setFilter("regional", activeZones);
      showZonesSummary(activeZones);
      audio.playChime("tap");
    });
  });

  document.getElementById("btn-atlas-spin").addEventListener("click", () => atlas.spin());
  document.getElementById("btn-atlas-spin-hud").addEventListener("click", () => atlas.spin());
  document.getElementById("btn-atlas-reset").addEventListener("click", () => {
    atlas.resetView();
    toast("Atlas view reset");
  });
  bindHoldToTrigger(document.getElementById("btn-atlas-ai"), () => {
    const f = state.selectedAtlas;
    openAiWriter({
      place: f.name + (f.capital ? ` (${f.capital})` : ""),
      start: document.getElementById("plan-start").value,
      end: document.getElementById("plan-end").value,
      budget: Number(document.getElementById("plan-budget").value),
      entryNote: f.entryNote || ""
    });
  });
  document.getElementById("btn-atlas-save").addEventListener("click", () => {
    const f = state.selectedAtlas;
    saveItem({
      id: "place_" + f.id,
      title: f.name,
      subtitle: f.capital + " · " + f.tagline,
      type: "Place",
      body: f.tips?.join("\n") || f.tagline,
      createdAt: new Date().toLocaleDateString("en-IN")
    });
  });
}

// ======================== CURATED, LOCALS, SAVED ========================
function renderCurated() {
  const grid = document.getElementById("curated-grid");
  const routes = state.siteContent.curatedRoutes;
  grid.innerHTML = routes.map((c) => `
    <div class="std-card">
      ${c.photo ? `<img class="card-photo" src="${escapeHtml(c.photo)}" alt="${escapeHtml(c.title)}" loading="lazy" />` : ""}
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="state-tag">${escapeHtml(c.region)}</span>
        <span class="mono" style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(c.days)} · ${escapeHtml(c.budget)}</span>
      </div>
      <h3>${escapeHtml(c.title)}</h3>
      <p>${escapeHtml(c.desc)}</p>
      <div class="tag-row">${(c.tags || []).map((t) => `<span class="mini-tag">${escapeHtml(t)}</span>`).join("")}</div>
      <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;">
        <button type="button" class="btn-primary" style="flex:1;padding:9px 12px;font-size:12.5px;" data-cur-ai="${escapeHtml(c.id)}">Write AI Plan</button>
        <button type="button" class="btn-secondary" style="padding:9px 12px;font-size:12.5px;" data-cur-save="${escapeHtml(c.id)}">Save</button>
      </div>
    </div>
  `).join("");

  grid.querySelectorAll("[data-cur-ai]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = routes.find((x) => x.id === btn.dataset.curAi);
      if (c) openAiWriter({ place: c.title, start: "2027-01-14", end: "2027-01-18", budget: Number(String(c.budget).replace(/[^\d]/g, "")) || 15000 });
    });
  });
  grid.querySelectorAll("[data-cur-save]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const c = routes.find((x) => x.id === btn.dataset.curSave);
      if (c) saveItem({ id: c.id, title: c.title, subtitle: `${c.region} · ${c.days} · ${c.budget}`, type: "Curated", body: c.desc, createdAt: new Date().toLocaleDateString("en-IN") });
    });
  });
}

const UI_STAR_SVG = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="uiBadgeG" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FF2E93"/><stop offset="100%" stop-color="#38BDF8"/></linearGradient></defs><path d="M12 2L14.9 7.8L21.3 8.8L16.6 13.3L17.7 19.7L12 16.7L6.3 19.7L7.4 13.3L2.7 8.8L9.1 7.8L12 2Z" fill="url(#uiBadgeG)"/><text x="12" y="14.2" text-anchor="middle" fill="#FFFFFF" font-size="7.2" font-weight="900" font-family="Inter,sans-serif">UI</text></svg>`;

function renderLocals() {
  const wrap = document.getElementById("locals-content");
  const clearBtn = document.getElementById("btn-clear-locals");
  if (clearBtn) clearBtn.classList.toggle("hidden", !state.isAdmin || state.locals.length === 0);
  updateBadges();

  if (!state.locals.length) {
    wrap.innerHTML = `
      <div class="empty-state">
        <span class="state-tag">Verified Directory · Firestore Ready</span>
        <h3 style="margin:0;font-size:20px;">No Local Insiders Registered Yet</h3>
        <p style="margin:0;max-width:480px;color:var(--text-soft);font-size:14px;">Only genuine signed-in members who complete verification appear here.</p>
        <button type="button" class="btn-primary" id="btn-empty-reg-local">+ Become a Local Insider</button>
      </div>
    `;
    document.getElementById("btn-empty-reg-local")?.addEventListener("click", () => openLocalRegFlow());
    return;
  }

  // Sort: UI Star Verified first, then highest rating
  const sorted = [...state.locals].sort((a, b) => (Number(Boolean(b.uiStarVerified)) - Number(Boolean(a.uiStarVerified))) || (Number(b.ratingAvg || 0) - Number(a.ratingAvg || 0)));

  wrap.innerHTML = `<div class="cards-grid">${sorted.map((loc) => {
    const isStar = Boolean(loc.uiStarVerified);
    const avg = Number(loc.ratingAvg || 0);
    const cnt = Number(loc.ratingCount || 0);
    const ratingText = cnt > 0 ? `★ ${avg.toFixed(1)} <small style="color:var(--text-muted);font-weight:500;">(${cnt} ${cnt === 1 ? "rating" : "ratings"})</small>` : `<span style="color:var(--text-muted);font-weight:600;">★ New Insider</span>`;
    return `
    <div class="std-card" style="${isStar ? "border-color:rgba(255,46,147,0.45);box-shadow:0 12px 32px rgba(255,46,147,0.10);" : ""}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        ${isStar
          ? `<span class="ui-star-badge" title="Official UI Star Verified by Admin">${UI_STAR_SVG}<span>UI Verified</span></span>`
          : `<span class="basic-tick-badge" title="Verified Local Member">✓ Verified</span>`}
        <span class="mono" style="font-size:11px;color:var(--text-muted);">${escapeHtml(loc.maskedPhone || "+91 ••••••XXXX")}</span>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        ${loc.avatar ? `<img src="${escapeHtml(loc.avatar)}" alt="${escapeHtml(loc.displayName)}" style="width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid ${isStar ? "#FF2E93" : "var(--teal)"};flex-shrink:0;" />` : `<div style="width:46px;height:46px;border-radius:50%;background:var(--surface-muted);border:2px solid var(--teal);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;flex-shrink:0;">${escapeHtml((loc.displayName || "L").slice(0, 1).toUpperCase())}</div>`}
        <div>
          <h3 style="margin:0;">${escapeHtml(loc.displayName)}</h3>
          <p style="margin:2px 0 0;font-weight:600;color:var(--text);font-size:12.5px;">${escapeHtml(loc.city)}${loc.state ? ", " + escapeHtml(loc.state) : ""}</p>
        </div>
      </div>

      <div class="local-rating-row">
        <span class="local-stars">${ratingText}</span>
        <button type="button" class="btn-secondary" style="padding:4px 10px;font-size:11px;" data-rate-id="${escapeHtml(loc.id)}">★ Rate</button>
      </div>

      <p>${escapeHtml(loc.bio || "Ready to help with local food, stays, roads & permits.")}</p>
      <div class="tag-row">${(loc.languages || []).map((l) => `<span class="mini-tag">${escapeHtml(l)}</span>`).join("")}</div>
      <div class="tag-row">${(loc.expertise || []).map((e) => `<span class="mini-tag" style="border-color:rgba(151,101,224,0.45);color:var(--accent);">${escapeHtml(e)}</span>`).join("")}</div>
      <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;flex-wrap:wrap;">
        ${state.plan === "elite"
          ? `<button type="button" class="btn-primary" style="flex:1;padding:9px 10px;font-size:12px;" data-call-id="${escapeHtml(loc.id)}">Call Now</button>`
          : ""}
        ${["pro", "premium", "elite"].includes(state.plan)
          ? `<button type="button" class="${state.plan === "elite" ? "btn-secondary" : "btn-primary"}" style="flex:1;padding:9px 10px;font-size:12px;" data-sched-id="${escapeHtml(loc.id)}">Schedule Call</button>
             <button type="button" class="btn-secondary" style="flex:1;padding:9px 10px;font-size:12px;" data-chat-id="${escapeHtml(loc.id)}">Chat</button>`
          : `<button type="button" class="btn-primary" style="flex:1;padding:9px 10px;font-size:12px;" data-loc-upgrade="1">Upgrade to Schedule / Chat</button>`}
      </div>

      ${state.isAdmin ? `
      <div class="admin-verify-bar">
        <button type="button" class="${isStar ? "btn-secondary" : "btn-primary"}" style="flex:1;padding:7px 10px;font-size:11.5px;" data-admin-star="${escapeHtml(loc.id)}">
          ${isStar ? "✕ Revoke UI Star Verified" : "★ Grant UI Star Verified"}
        </button>
        ${loc.id === "loc_alien_pdkt" ? `<button type="button" class="btn-secondary" style="padding:7px 11px;font-size:11.5px;border-color:var(--pink);color:var(--pink);" data-edit-alien="1">✎ Edit</button>` : ""}
      </div>` : ""}
    </div>`;
  }).join("")}</div>`;

  wrap.querySelectorAll("[data-call-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const loc = state.locals.find((l) => String(l.id) === btn.dataset.callId);
      if (loc) startInAppCall(loc);
    });
  });
  wrap.querySelectorAll("[data-chat-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const loc = state.locals.find((l) => String(l.id) === btn.dataset.chatId);
      if (loc) openInAppChat(loc);
    });
  });
  wrap.querySelectorAll("[data-sched-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const loc = state.locals.find((l) => String(l.id) === btn.dataset.schedId);
      if (loc) openScheduleCallModal(loc);
    });
  });
  wrap.querySelectorAll("[data-rate-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const loc = state.locals.find((l) => String(l.id) === btn.dataset.rateId);
      if (loc) openRateLocalModal(loc);
    });
  });
  wrap.querySelectorAll("[data-admin-star]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!state.isAdmin) return toast("Only Admin can grant or revoke UI Star Verified.");
      const loc = state.locals.find((l) => String(l.id) === btn.dataset.adminStar);
      if (!loc) return;
      loc.uiStarVerified = !Boolean(loc.uiStarVerified);
      store.set("uw_locals", state.locals);
      try { await UnwrittenFirebase.updateLocalInsider(loc.id, { uiStarVerified: loc.uiStarVerified }); } catch {}
      renderLocals();
      toast(loc.uiStarVerified ? `★ Granted UI Star Verified to ${loc.displayName}!` : `Removed UI Star Verified from ${loc.displayName}`);
      audio.playChime("verified");
    });
  });
  wrap.querySelectorAll("[data-edit-alien]").forEach((btn) => {
    btn.addEventListener("click", () => openEditAlienModal());
  });
  wrap.querySelectorAll("[data-loc-upgrade]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProfileDrawer();
      const plansBtn = document.querySelector('#profile-seg [data-ptab="plans"]');
      if (plansBtn) plansBtn.click();
    });
  });
}

let activeRateLocal = null;
let pendingStarValue = 5;
function openRateLocalModal(loc) {
  activeRateLocal = loc;
  pendingStarValue = 5;
  document.getElementById("rate-local-title").textContent = `Rate ${loc.displayName}`;
  document.getElementById("rate-review-note").value = "";
  document.querySelectorAll("#rate-star-picker .rate-star-btn").forEach((b) => {
    b.classList.toggle("is-lit", Number(b.dataset.star) <= pendingStarValue);
  });
  openModal("rate-local-modal");
}

function openLocalRegFlow() {
  if (!state.user && !state.isAdmin) {
    toast("Please sign in first to register as a Local Insider.");
    openModal("auth-modal");
    return;
  }
  openModal("local-reg-modal");
}

function renderSaved() {
  const wrap = document.getElementById("saved-content");
  updateBadges();
  if (!state.saved.length) {
    wrap.innerHTML = `
      <div class="empty-state">
        <span class="state-tag">Empty Archive</span>
        <h3 style="margin:0;font-size:20px;">No Saved Trips Yet</h3>
        <p style="margin:0;max-width:440px;color:var(--text-soft);font-size:14px;">Save any place from the 3D Atlas, any Curated route, or your generated Unwritten AI itineraries here.</p>
        <button type="button" class="btn-primary" id="btn-empty-go-atlas">Explore Atlas</button>
      </div>
    `;
    document.getElementById("btn-empty-go-atlas")?.addEventListener("click", () => switchView("atlas"));
    return;
  }

  wrap.innerHTML = `<div class="cards-grid">${state.saved.map((item, idx) => `
    <div class="std-card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="state-tag">${escapeHtml(item.type)}</span>
        <span class="mono" style="font-size:10.5px;color:var(--text-muted);">${escapeHtml(item.createdAt || "")}</span>
      </div>
      <h3>${escapeHtml(item.title)}</h3>
      <p style="font-size:12.5px;font-weight:600;color:var(--text);">${escapeHtml(item.subtitle || "")}</p>
      <p style="max-height:84px;overflow:hidden;">${escapeHtml((item.body || "").slice(0, 180))}${(item.body || "").length > 180 ? "…" : ""}</p>
      <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;">
        <button type="button" class="btn-primary" style="flex:1;padding:9px;font-size:12px;" data-reopen="${idx}">Open</button>
        <button type="button" class="btn-secondary" style="padding:9px 12px;font-size:12px;" data-del-save="${idx}">Remove</button>
      </div>
    </div>
  `).join("")}</div>`;

  wrap.querySelectorAll("[data-reopen]").forEach((b) => {
    b.addEventListener("click", () => {
      const it = state.saved[Number(b.dataset.reopen)];
      if (!it) return;
      state.activeAiContext = { place: it.title, subtitle: it.subtitle, body: it.body, plan: it.plan || null };
      document.getElementById("ai-modal-title").textContent = it.title;
      document.getElementById("ai-modal-meta").innerHTML = `<span class="mini-tag">${escapeHtml(it.type)}</span>${it.subtitle ? `<span class="mini-tag">${escapeHtml(it.subtitle)}</span>` : ""}`;
      document.getElementById("ai-output").innerHTML = renderStructuredPlanHTML(it.plan, it.body);
      document.getElementById("ai-chat-log").innerHTML = "";
      openModal("ai-modal");
    });
  });
  wrap.querySelectorAll("[data-del-save]").forEach((b) => {
    b.addEventListener("click", () => {
      state.saved.splice(Number(b.dataset.delSave), 1);
      store.set("uw_saved", state.saved);
      renderSaved();
      toast("Removed from Saved");
    });
  });
}

async function saveItem(item) {
  if (!state.saved.some((s) => s.id === item.id)) {
    state.saved.unshift(item);
    store.set("uw_saved", state.saved);
    if (state.user?.uid) {
      try { await UnwrittenFirebase.saveItinerary(state.user.uid, item); } catch {}
    }
    toast(`Saved "${item.title}"`);
    audio.playChime("verified");
    renderSaved();
  } else {
    toast("Already saved in Archive");
  }
}


let activeSchedLocal = null;
let selectedSchedSlot = "Today · 7:30 PM IST";
function openScheduleCallModal(loc) {
  activeSchedLocal = loc;
  document.getElementById("sched-local-name").textContent = `Schedule with ${loc.displayName}`;
  document.getElementById("sched-custom-time").value = "";
  openModal("schedule-call-modal");
}

function bindHoldToTrigger(btnEl, onComplete) {
  if (!btnEl) return;
  const fill = btnEl.querySelector(".zw-hold-fill");
  let raf = 0, startT = 0, holding = false, done = false;
  const HOLD_MS = 620;

  const reset = () => {
    holding = false;
    cancelAnimationFrame(raf);
    if (fill) fill.style.width = "0%";
  };
  const step = (now) => {
    if (!holding) return;
    const pct = Math.min(100, ((now - startT) / HOLD_MS) * 100);
    if (fill) fill.style.width = pct.toFixed(1) + "%";
    if (pct >= 100) {
      done = true;
      reset();
      onComplete();
      return;
    }
    raf = requestAnimationFrame(step);
  };
  btnEl.addEventListener("pointerdown", () => {
    done = false; holding = true; startT = performance.now();
    raf = requestAnimationFrame(step);
  });
  btnEl.addEventListener("pointerup", () => {
    if (!done && holding) toast("Hold button briefly to write with Unwritten AI");
    reset();
  });
  btnEl.addEventListener("pointerleave", reset);
  btnEl.addEventListener("pointercancel", reset);
}

function startInAppCall(loc) {
  document.getElementById("voip-avatar").textContent = (loc.displayName || "L").slice(0, 1).toUpperCase();
  document.getElementById("voip-name").textContent = loc.displayName;
  document.getElementById("voip-status").textContent = "Connecting via encrypted In-App VoIP…";
  document.getElementById("voip-timer").textContent = "00:00";
  state.voipSeconds = 0;
  clearInterval(state.voipTimerId);
  openModal("voip-modal");
  audio.playChime("tap");

  setTimeout(() => {
    if (!document.getElementById("voip-modal").classList.contains("is-open")) return;
    document.getElementById("voip-status").textContent = "Connected (In-App VoIP · Phone Number Masked)";
    audio.playChime("lockIn");
    state.voipTimerId = setInterval(() => {
      state.voipSeconds++;
      const m = String(Math.floor(state.voipSeconds / 60)).padStart(2, "0");
      const s = String(state.voipSeconds % 60).padStart(2, "0");
      document.getElementById("voip-timer").textContent = `${m}:${s}`;
    }, 1000);
  }, 1100);
}

async function openInAppChat(loc) {
  state.activeChatLocal = loc;
  document.getElementById("chat-target-name").textContent = `${loc.displayName} · ${loc.city}`;
  openModal("chat-modal");
  if (!state.chats[loc.id]) {
    state.chats[loc.id] = [{ who: "them", text: `Hi! I'm ${loc.displayName} in ${loc.city}. Ask me anything about local roads, stays, or food.` }];
  }
  try {
    const cloudMsgs = await UnwrittenFirebase.fetchLocalChatMessages(loc.id);
    if (cloudMsgs.length) {
      state.chats[loc.id] = cloudMsgs.map((m) => ({
        who: m.senderUid === (state.user?.uid || "guest") ? "me" : "them",
        text: m.text
      }));
    }
  } catch {}
  renderLocalChatLog();
}

function renderLocalChatLog() {
  const loc = state.activeChatLocal;
  if (!loc) return;
  const log = document.getElementById("local-chat-log");
  log.innerHTML = (state.chats[loc.id] || []).map((m) => `<div class="chat-bubble ${m.who}">${escapeHtml(m.text)}</div>`).join("");
  const stream = document.getElementById("ai-chat-stream");
      if (stream) stream.scrollTop = stream.scrollHeight;
      else log.scrollTop = log.scrollHeight;
}

// Case-insensitive & typo-tolerant fuzzy matcher so "darjeling" / "Darjeeling" links everywhere
function normStr(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
function editDist(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}
function findMatchingLocals(placeText) {
  const tokens = String(placeText || "").toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  if (!tokens.length) return [];
  return state.locals.filter((loc) => {
    const cityN = normStr(loc.city);
    const stateN = normStr(loc.state);
    return tokens.some((tok) => {
      if (cityN && (cityN.includes(tok) || tok.includes(cityN) || (tok.length >= 5 && editDist(tok, cityN) <= 2))) return true;
      if (stateN && (stateN.includes(tok) || tok.includes(stateN))) return true;
      return false;
    });
  });
}

function syncAiPlanGate() {
  const isPaid = ["pro", "premium", "elite"].includes(state.plan);
  document.getElementById("ai-chat-form").classList.toggle("hidden", !isPaid);
  document.getElementById("ai-chat-locked").classList.toggle("hidden", isPaid);
}


function renderStructuredPlanHTML(plan, fallbackText = "") {
  const parts = [];
  if (plan?.tips?.length) {
    parts.push(`
      <div class="ai-tips-card">
        <strong>★ Insider Tips${plan.hiddenSpots?.length ? " &amp; Hidden Spots" : ""}</strong>
        <ul>${plan.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
        ${plan.hiddenSpots?.length ? `<div class="tag-row">${plan.hiddenSpots.map((h) => `<span class="mini-tag">${escapeHtml(h)}</span>`).join("")}</div>` : ""}
      </div>
    `);
  }
  if (plan?.days?.length) {
    plan.days.forEach((d) => {
      parts.push(`
        <div class="ai-day-card">
          <div class="ai-day-head">
            <span class="ai-day-badge">DAY ${d.day}</span>
            <strong style="font-size:14px;flex:1;">${escapeHtml(d.title)}</strong>
            <span class="mono" style="font-size:11px;color:var(--accent);font-weight:700;">${escapeHtml(d.estCost || "")}</span>
          </div>
          <ul class="ai-day-slots">
            <li><strong>Morning:</strong> ${escapeHtml(d.morning)}</li>
            <li><strong>Afternoon:</strong> ${escapeHtml(d.afternoon)}</li>
            <li><strong>Evening:</strong> ${escapeHtml(d.evening)}</li>
          </ul>
        </div>
      `);
    });
  } else {
    parts.push(`<div class="ai-day-card" style="white-space:pre-wrap;font-size:13.5px;line-height:1.6;">${escapeHtml(plan?.rawText || fallbackText)}</div>`);
  }
  return parts.join("");
}

async function openAiWriter(ctx) {
  state.activeAiContext = { ...ctx, budget: Math.max(3000, Number(ctx.budget || 18000)) };
  document.getElementById("ai-modal-title").textContent = state.activeAiContext.place;
  document.getElementById("ai-modal-engine-label").innerHTML = `<svg class="uw-ai-mark" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/><path d="M7 15.5V9.5C7 8.1 8.1 7 9.5 7C10.9 7 12 8.1 12 9.5V15.5M16.5 7.5V15.5M14.5 11.5H18.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>Unwritten AI`;
  document.getElementById("ai-live-budget").textContent = formatINR(state.activeAiContext.budget);
  document.getElementById("ai-modal-meta").innerHTML = `
    <span class="mini-tag">${escapeHtml(state.activeAiContext.start || "Flexible")} → ${escapeHtml(state.activeAiContext.end || "")}</span>
    <span class="mini-tag">${escapeHtml(budgetTierLabel(state.activeAiContext.budget))}</span>
    <span class="mini-tag">${escapeHtml(state.prefs.meal)}</span>
    ${state.activeAiContext.entryNote ? `<span class="mini-tag" style="color:#136e32;border-color:#1fa34a;">Voter ID / Passport OK</span>` : ""}
  `;
  syncAiPlanGate();

  const out = document.getElementById("ai-output");
  document.getElementById("ai-chat-log").innerHTML = "";
  out.innerHTML = `<div class="ai-day-card"><p style="margin:0;color:var(--text-soft);">Writing your structured Unwritten Itinerary…</p></div>`;
  openModal("ai-modal");
  audio.playChime("lockIn");

  const plan = await aiEngine.generateStructuredItinerary(state.activeAiContext, state.prefs);
  state.activeAiContext.body = plan.rawText;
  state.activeAiContext.plan = plan;
  document.getElementById("ai-modal-engine-label").innerHTML = `<svg class="uw-ai-mark" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.8"/><path d="M7 15.5V9.5C7 8.1 8.1 7 9.5 7C10.9 7 12 8.1 12 9.5V15.5M16.5 7.5V15.5M14.5 11.5H18.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>Unwritten AI`;

  const parts = [];
  if (plan.tips?.length) {
    parts.push(`
      <div class="ai-tips-card">
        <strong>★ Insider Tips${plan.hiddenSpots?.length ? " &amp; Hidden Spots" : ""}</strong>
        <ul>${plan.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
        ${plan.hiddenSpots?.length ? `<div class="tag-row">${plan.hiddenSpots.map((h) => `<span class="mini-tag">${escapeHtml(h)}</span>`).join("")}</div>` : ""}
      </div>
    `);
  }
  if (plan.days?.length) {
    plan.days.forEach((d) => {
      parts.push(`
        <div class="ai-day-card">
          <div class="ai-day-head">
            <span class="ai-day-badge">DAY ${d.day}</span>
            <strong style="font-size:14px;flex:1;">${escapeHtml(d.title)}</strong>
            <span class="mono" style="font-size:11px;color:var(--accent);font-weight:700;">${escapeHtml(d.estCost)}</span>
          </div>
          <ul class="ai-day-slots">
            <li><strong>Morning:</strong> ${escapeHtml(d.morning)}</li>
            <li><strong>Afternoon:</strong> ${escapeHtml(d.afternoon)}</li>
            <li><strong>Evening:</strong> ${escapeHtml(d.evening)}</li>
          </ul>
        </div>
      `);
    });
  } else {
    parts.push(`<div class="ai-day-card" style="white-space:pre-wrap;font-size:13.5px;line-height:1.6;">${escapeHtml(plan.rawText)}</div>`);
  }
  out.innerHTML = parts.join("");

  // Show Matched Local Insiders (case-insensitive & typo-tolerant!)
  const matchedLocals = findMatchingLocals(state.activeAiContext.place);
  const locBox = document.getElementById("ai-matched-locals");
  if (matchedLocals.length) {
    locBox.classList.remove("hidden");
    locBox.innerHTML = `
      <small class="mono" style="font-size:10px;color:var(--accent);text-transform:uppercase;font-weight:700;">Verified Local Insiders in ${escapeHtml(state.activeAiContext.place)}</small>
      ${matchedLocals.slice(0, 2).map((l) => `
        <div class="ai-local-row">
          <div><strong style="font-size:13px;">${escapeHtml(l.displayName)}</strong> <small style="color:var(--text-muted);">· ${escapeHtml(l.city)}${l.state ? ", " + escapeHtml(l.state) : ""}</small></div>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn-primary" style="padding:5px 12px;font-size:11px;" data-ai-call="${escapeHtml(l.id)}">Call Local</button>
            <button type="button" class="btn-secondary" style="padding:5px 12px;font-size:11px;" data-ai-chat="${escapeHtml(l.id)}">Chat</button>
          </div>
        </div>
      `).join("")}
    `;
    locBox.querySelectorAll("[data-ai-call]").forEach((b) => b.addEventListener("click", () => {
      const loc = state.locals.find((x) => String(x.id) === b.dataset.aiCall);
      if (loc) { closeModal("ai-modal"); startInAppCall(loc); }
    }));
    locBox.querySelectorAll("[data-ai-chat]").forEach((b) => b.addEventListener("click", () => {
      const loc = state.locals.find((x) => String(x.id) === b.dataset.aiChat);
      if (loc) { closeModal("ai-modal"); openInAppChat(loc); }
    }));
  } else {
    locBox.classList.add("hidden");
  }
}

// ======================== PROFILE, PLANS & SETTINGS ========================
function renderPrefsUI() {
  document.getElementById("prof-display-name").value = state.prefs.displayName || "";
  const iniEl = document.getElementById("avatar-preview-initials");
  const avImg = document.getElementById("avatar-preview-img");
  if (iniEl) iniEl.textContent = (state.prefs.displayName || "U").slice(0, 1).toUpperCase();
  if (state.prefs.avatarDataUrl && avImg) { avImg.src = state.prefs.avatarDataUrl; avImg.classList.remove("hidden"); iniEl?.classList.add("hidden"); }

  const makeChips = (containerId, options, selected, isSingle, prefKey) => {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = options.map((opt) => {
      const on = isSingle ? selected === opt : (selected || []).includes(opt);
      return `<button type="button" class="pick-chip ${on ? "is-selected" : ""}" data-val="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`;
    }).join("");
    el.querySelectorAll(".pick-chip").forEach((b) => {
      b.addEventListener("click", () => {
        const v = b.dataset.val;
        if (isSingle) {
          state.prefs[prefKey] = v;
        } else {
          if (!Array.isArray(state.prefs[prefKey])) state.prefs[prefKey] = [];
          const arr = state.prefs[prefKey];
          const i = arr.indexOf(v);
          if (i >= 0) arr.splice(i, 1); else arr.push(v);
        }
        renderPrefsUI();
      });
    });
  };

  makeChips("pref-meals", PREF_MEALS, state.prefs.meal, true, "meal");
  makeChips("pref-vibes", PREF_VIBES, state.prefs.vibes, false, "vibes");
  makeChips("pref-music", PREF_MUSIC_GENRES, state.prefs.music, false, "music");
  const mq = (document.getElementById("music-search-input")?.value || "").trim().toLowerCase();
  const artistsFiltered = mq ? PREF_MUSIC_ARTISTS.filter((x) => x.toLowerCase().includes(mq)) : PREF_MUSIC_ARTISTS;
  makeChips("pref-music-more", artistsFiltered, state.prefs.artists, false, "artists");
  makeChips("pref-pace", PREF_PACE, state.prefs.pace, true, "pace");
  makeChips("pref-stay", PREF_STAY, state.prefs.stays, false, "stays");
  makeChips("pref-companion", PREF_COMPANION, state.prefs.companion, true, "companion");
  makeChips("pref-transit", PREF_TRANSIT, state.prefs.transit, false, "transit");
}

function renderPlans() {
  const wrap = document.getElementById("plans-list");
  const isPaid = ["pro", "premium", "elite"].includes(state.plan);
  wrap.innerHTML = PLANS.map((p) => {
    const cur = state.plan === p.id;
    return `
      <div class="plan-card ${cur ? "is-current" : ""}">
        <div class="plan-row"><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.price)}</span></div>
        <small style="color:var(--text-muted);">${escapeHtml(p.note)}</small>
        <ul>${p.features.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>
        <button type="button" class="${cur ? "btn-secondary" : "btn-primary"}" data-pick-plan="${p.id}" style="padding:9px;font-size:12.5px;">
          ${cur ? "Current Active Plan" : `Choose ${p.name}`}
        </button>
      </div>
    `;
  }).join("") + `
    <div class="plan-card" style="border-style:dashed;border-color:var(--pink);">
      <div class="plan-row"><strong>Call Top-Up (+100 Mins)</strong><span>₹99</span></div>
      <small style="color:var(--text-muted);">Add 100 extra In-App Local Call minutes anytime.${state.extraCallMins ? ` (Active Balance: +${state.extraCallMins} mins)` : ""}</small>
      <p style="margin:0;font-size:12px;color:var(--text-soft);">${isPaid ? "Available for your active annual plan." : "Requires an active Pro, Premium, or Elite plan to top up."}</p>
      <button type="button" class="${isPaid ? "btn-primary" : "btn-secondary"}" id="btn-buy-topup" ${isPaid ? "" : "disabled style='opacity:0.55;cursor:not-allowed;'"} style="padding:9px;font-size:12.5px;">
        ${isPaid ? "+ Add 100 Mins (₹99)" : "Upgrade Plan to Unlock Top-Up"}
      </button>
    </div>
  `;
  document.getElementById("auth-plan-badge").textContent = state.plan.toUpperCase();

  document.getElementById("btn-buy-topup")?.addEventListener("click", () => {
    if (!["pro", "premium", "elite"].includes(state.plan)) {
      return toast("Top-Up requires an active Pro, Premium, or Elite plan.");
    }
    startRazorpayUpgrade(
      "topup_100",
      {
        uid: state.user?.uid || "guest",
        name: state.prefs.displayName || state.user?.displayName || "",
        email: state.user?.email || "",
        phone: state.user?.phoneNumber || ""
      },
      {
        onSuccess: ({ mode }) => {
          state.extraCallMins = Number(state.extraCallMins || 0) + 100;
          store.set("uw_extra_mins", state.extraCallMins);
          renderPlans();
          toast(`Added +100 In-App Call Minutes${mode === "live" ? " (Razorpay Verified)" : ""}!`);
          audio.playChime("verified");
        },
        onDismiss: () => toast("Top-up cancelled"),
        onError: (msg) => toast(msg || "Top-up failed")
      }
    );
  });

  wrap.querySelectorAll("[data-pick-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetPlan = btn.dataset.pickPlan;
      if (targetPlan === state.plan) return;
      startRazorpayUpgrade(
        targetPlan,
        {
          uid: state.user?.uid || "guest",
          name: state.prefs.displayName || state.user?.displayName || "",
          email: state.user?.email || "",
          phone: state.user?.phoneNumber || ""
        },
        {
          onSuccess: async ({ planId, paymentId, mode }) => {
            state.plan = planId;
            store.set("uw_plan", state.plan);
            if (state.user?.uid) {
              try {
                await UnwrittenFirebase.saveUserProfile(state.user.uid, {
                  plan: state.plan,
                  lastPaymentId: paymentId || null,
                  planUpdatedAt: new Date().toISOString()
                });
              } catch {}
            }
            renderPlans();
            syncAiPlanGate();
            renderLocals();
            const suffix = mode === "live" ? " (Razorpay Verified)" : "";
            toast(`Activated ${state.plan.toUpperCase()} plan${suffix}`);
            audio.playChime("verified");
          },
          onDismiss: () => toast("Checkout closed — plan unchanged"),
          onError: (msg) => toast(msg || "Payment could not be completed")
        }
      );
    });
  });
}

function downloadLogoSvg(mode = "light") {
  const bg = mode === "dark" ? "#0B0E14" : "#9765E0";
  const fg = "#FFFFFF";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none"><rect width="256" height="256" rx="64" fill="${bg}"/><path d="M72 184V112C72 78.8629 98.8629 52 132 52C165.137 52 192 78.8629 192 112V184" stroke="${fg}" stroke-width="26" stroke-linecap="round"/><circle cx="132" cy="172" r="18" fill="${fg}"/></svg>`;
  const blob = new Blob([svg], { type: "image/svg+xml" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `unwritten-itinerary-logo-${mode}.svg`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast(`Downloaded ${mode} SVG logo`);
}

function openProfileDrawer() {
  document.getElementById("profile-scrim").classList.add("is-open");
  document.getElementById("profile-drawer").classList.add("is-open");
  requestAnimationFrame(() => {
    const seg = document.getElementById("profile-seg");
    moveSegPill(seg, document.getElementById("profile-seg-pill"), seg.querySelector(".seg-btn.is-active"));
  });
}
function closeProfileDrawer() {
  document.getElementById("profile-scrim").classList.remove("is-open");
  document.getElementById("profile-drawer").classList.remove("is-open");
}

// ======================== LOCAL INSIDER DUAL-OTP MODAL (55+ LANG DROPDOWN + 100-CHAR BIO) ========================
function initLocalRegUI() {
  const renderLangs = (filter = "") => {
    const q = filter.trim().toLowerCase();
    const list = q ? ALL_INDIAN_LANGUAGES.filter((l) => l.toLowerCase().includes(q)) : ALL_INDIAN_LANGUAGES;
    const container = document.getElementById("loc-langs");
    container.innerHTML = list.map((lang) => {
      const sel = state.locReg.langs.includes(lang);
      return `<button type="button" class="lang-opt-btn ${sel ? "is-selected" : ""}" data-lang="${escapeHtml(lang)}">${escapeHtml(lang)}</button>`;
    }).join("");
    container.querySelectorAll(".lang-opt-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const val = b.dataset.lang;
        const i = state.locReg.langs.indexOf(val);
        if (i >= 0) state.locReg.langs.splice(i, 1);
        else state.locReg.langs.push(val);
        renderLangs(document.getElementById("lang-search-input").value);
        syncSelectedLangs();
      });
    });
  };

  const syncSelectedLangs = () => {
    const arr = state.locReg.langs;
    document.getElementById("lang-dd-summary").textContent = arr.length
      ? `${arr.slice(0, 3).join(", ")}${arr.length > 3 ? ` +${arr.length - 3}` : ""} (${arr.length} selected)`
      : "Select languages spoken...";
    document.getElementById("loc-langs-selected").innerHTML = arr.map((l) => `<span class="mini-tag">${escapeHtml(l)}</span>`).join("");
  };

  document.getElementById("btn-toggle-lang-dd").addEventListener("click", () => {
    document.getElementById("lang-dd-menu").classList.toggle("hidden");
  });
  document.getElementById("lang-search-input").addEventListener("input", (e) => renderLangs(e.target.value));
  renderLangs("");
  syncSelectedLangs();

  const renderExpertise = () => {
    const el = document.getElementById("loc-expertise");
    el.innerHTML = LOCAL_EXPERTISE.map((v) => `<button type="button" class="pick-chip ${state.locReg.expertise.includes(v) ? "is-selected" : ""}" data-v="${escapeHtml(v)}">${escapeHtml(v)}</button>`).join("");
    el.querySelectorAll(".pick-chip").forEach((b) => {
      b.addEventListener("click", () => {
        const val = b.dataset.v;
        const i = state.locReg.expertise.indexOf(val);
        if (i >= 0) state.locReg.expertise.splice(i, 1); else state.locReg.expertise.push(val);
        renderExpertise();
      });
    });
  };
  renderExpertise();

  // Minimum 100-character live bio counter
  const bioEl = document.getElementById("loc-bio");
  const counterWrap = document.getElementById("loc-bio-counter");
  const countSpan = document.getElementById("loc-bio-count");
  const updateBioCount = () => {
    const len = bioEl.value.trim().length;
    countSpan.textContent = `${len} / 100`;
    counterWrap.classList.toggle("is-ok", len >= 100);
  };
  bioEl.addEventListener("input", updateBioCount);
  updateBioCount();

  document.getElementById("btn-loc-send-phone").addEventListener("click", async () => {
    const ph = document.getElementById("loc-phone").value.trim();
    if (ph.length < 8) return toast("Enter a valid phone number first");
    try {
      await UnwrittenFirebase.sendPhoneOtp(ph, true);
      toast("Live Firebase SMS OTP sent to phone!");
    } catch {
      state.locReg.demoPhoneCode = String(Math.floor(100000 + Math.random() * 899999));
      toast(`Preview Phone OTP: ${state.locReg.demoPhoneCode}`);
    }
    audio.playChime("tap");
  });

  document.getElementById("btn-loc-verify-phone").addEventListener("click", async () => {
    const code = document.getElementById("loc-phone-code").value.trim();
    if (!code) return toast("Enter Phone OTP code");
    try {
      await UnwrittenFirebase.verifyPhoneOtp(code, true);
      state.locReg.phoneVerified = true;
    } catch {
      if (state.locReg.demoPhoneCode && code === state.locReg.demoPhoneCode) state.locReg.phoneVerified = true;
      else return toast("Invalid Phone OTP");
    }
    document.getElementById("loc-phone-badge").textContent = "✓ Verified";
    audio.playChime("verified");
    toast("Phone OTP verified!");
  });

  document.getElementById("btn-loc-send-email").addEventListener("click", () => {
    const em = document.getElementById("loc-email").value.trim();
    if (!em.includes("@")) return toast("Enter a valid email ID");
    state.locReg.demoEmailCode = String(Math.floor(100000 + Math.random() * 899999));
    toast(`Email OTP sent (Preview code: ${state.locReg.demoEmailCode})`);
    audio.playChime("tap");
  });

  document.getElementById("btn-loc-verify-email").addEventListener("click", () => {
    const code = document.getElementById("loc-email-code").value.trim();
    if (state.locReg.demoEmailCode && code === state.locReg.demoEmailCode) {
      state.locReg.emailVerified = true;
      document.getElementById("loc-email-badge").textContent = "✓ Verified";
      audio.playChime("verified");
      toast("Email OTP verified!");
    } else toast("Invalid Email OTP");
  });

  document.getElementById("btn-loc-submit").addEventListener("click", async () => {
    const name = document.getElementById("loc-name").value.trim();
    const city = document.getElementById("loc-city").value.trim();
    const st = document.getElementById("loc-state").value.trim();
    const phone = document.getElementById("loc-phone").value.trim();
    const bio = bioEl.value.trim();
    if (!name || !city) return toast("Please fill Display Name & City");
    if (!state.locReg.langs.length) return toast("Select at least one language spoken");
    if (bio.length < 100) return toast(`Please write at least 100 characters about how you help travelers (${bio.length}/100)`);
    if (!state.locReg.phoneVerified || !state.locReg.emailVerified) {
      return toast("Both Phone OTP and Email OTP must be verified first!");
    }
    const digits = phone.replace(/\D/g, "");
    const maskedPhone = "+91 ••••••" + (digits.slice(-4) || "0000");
    const dup = state.locals.find((x) =>
      String(x.displayName || "").toLowerCase() === name.toLowerCase() &&
      String(x.city || "").toLowerCase() === city.toLowerCase()
    );
    if (dup) return toast("This Local Insider profile already exists — duplicates are not allowed.");
    let rec = {
      id: "loc_" + Date.now(),
      displayName: name, city, state: st,
      languages: [...state.locReg.langs],
      expertise: [...state.locReg.expertise],
      bio, maskedPhone, phoneVerified: true, emailVerified: true,
      uiStarVerified: false, ratingAvg: 0, ratingCount: 0
    };
    try {
      rec = await UnwrittenFirebase.saveLocalInsider({ ...rec, phone });
      toast("Published to Firestore `locals`!");
    } catch {
      toast("Saved locally (Authorize domain & publish firestore.rules for cloud sync)");
    }
    state.locals.unshift(rec);
    store.set("uw_locals", state.locals);
    state.locReg.phoneVerified = false;
    state.locReg.emailVerified = false;
    document.getElementById("loc-phone-badge").textContent = "";
    document.getElementById("loc-email-badge").textContent = "";
    closeModal("local-reg-modal");
    renderLocals();
    audio.playChime("verified");
  });
}

// ======================== WIRE EVENTS ========================

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function applyAdminMode(flag) {
  state.isAdmin = Boolean(flag);
  store.set("uw_is_admin", state.isAdmin);
  document.getElementById("dev-mode-panel")?.classList.toggle("hidden", !state.isAdmin);
  if (state.isAdmin) {
    state.plan = "elite";
    store.set("uw_plan", "elite");
    document.getElementById("auth-user-name").textContent = "Alien (DEV MODE)";
    document.getElementById("top-avatar-label").textContent = "⚡ DEV";
    document.getElementById("auth-user-sub").textContent = ADMIN_EMAIL + " · Full Admin Access";
    document.getElementById("btn-sign-out")?.classList.remove("hidden");
    renderPlans();
    syncAiPlanGate();
  }
  renderLocals();
}

function openEditAlienModal() {
  const loc = state.locals.find((l) => l.id === "loc_alien_pdkt" || l.ownerEmail === ADMIN_EMAIL) || state.locals[0];
  if (!loc) return;
  document.getElementById("edit-loc-name").value = loc.displayName || "Alien";
  document.getElementById("edit-loc-city").value = loc.city || "Pudukkottai";
  document.getElementById("edit-loc-langs").value = (loc.languages || []).join(", ");
  document.getElementById("edit-loc-exp").value = (loc.expertise || []).join(", ");
  document.getElementById("edit-loc-bio").value = loc.bio || "";
  openModal("edit-local-modal");
}

function wireEvents() {
  document.addEventListener("click", (e) => { if (e.target.closest("button")) playMellowClick(); }, { passive: true });
  window.addEventListener("pointerdown", (e) => {
    if (state.reducedMotion) return;
    const r = document.createElement("div");
    r.className = "radar-ripple";
    r.style.left = `${e.clientX}px`;
    r.style.top = `${e.clientY}px`;
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 580);
  });

  document.getElementById("brand-home-btn").addEventListener("click", () => switchView("discover", false));
  document.getElementById("btn-hero-start-plan")?.addEventListener("click", () => document.getElementById("planner-anchor")?.scrollIntoView({ behavior: "smooth" }));
  document.getElementById("btn-theme").addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));

  const closeModeChooser = (chosenTheme) => {
    applyTheme(chosenTheme);
    store.set("uw_mode_chosen", true);
    document.getElementById("mode-chooser-modal")?.classList.add("hidden");
    toast(`Switched to ${chosenTheme === "dark" ? "Dark" : "Light"} Mode`);
  };
  document.getElementById("btn-choose-light")?.addEventListener("click", () => closeModeChooser("light"));
  document.getElementById("btn-choose-dark")?.addEventListener("click", () => closeModeChooser("dark"));

  document.getElementById("btn-earn-register")?.addEventListener("click", () => openLocalRegFlow());
  document.getElementById("btn-build-short-trip")?.addEventListener("click", () => {
    const base = document.getElementById("short-trip-city")?.value.trim() || state.selectedAtlas?.name || "India";
    const today = new Date();
    const tmrw = new Date(today.getTime() + 86400000);
    const s = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());
    const e = toIsoDate(tmrw.getFullYear(), tmrw.getMonth(), tmrw.getDate());
    openAiWriter({ place: `2-Day Short Trip near ${base}`, start: s, end: e, budget: 5000, entryNote: "" });
  });
  const toggleSound = () => {
    const on = audio.toggle();
    toast(on ? "5-Biome Nature Soundscape ON" : "Soundscape muted");
  };
  document.getElementById("btn-sound").addEventListener("click", toggleSound);
  document.getElementById("btn-open-profile").addEventListener("click", openProfileDrawer);
  document.getElementById("dock-btn-profile").addEventListener("click", openProfileDrawer);
  document.getElementById("btn-close-profile").addEventListener("click", closeProfileDrawer);
  document.getElementById("profile-scrim").addEventListener("click", closeProfileDrawer);

  const dock = document.getElementById("side-dock");
  dock.classList.toggle("is-pinned", state.dockPinned);
  document.getElementById("btn-dock-pin").addEventListener("click", () => {
    state.dockPinned = !state.dockPinned;
    store.set("uw_dock_pinned", state.dockPinned);
    dock.classList.toggle("is-pinned", state.dockPinned);
  });
  document.querySelectorAll(".dock-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view, btn.dataset.view === "about"));
  });
  document.querySelectorAll("[data-go-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.goView));
  });
  document.querySelectorAll("[data-quick-ai]").forEach((btn) => {
    btn.addEventListener("click", () => openAiWriter({
      place: btn.dataset.quickAi,
      start: document.getElementById("plan-start").value,
      end: document.getElementById("plan-end").value,
      budget: Number(document.getElementById("plan-budget").value)
    }));
  });

  document.getElementById("ascend-pill")?.addEventListener("click", () => {
    const maxS = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: Math.max(0, maxS - window.innerHeight * 0.96), behavior: "smooth" });
  });
  document.getElementById("btn-jump-summit").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.close)));
  document.getElementById("btn-atlas-fellow")?.addEventListener("click", () => {
    document.getElementById("atlas-fellow-list")?.classList.toggle("hidden");
  });
  document.querySelectorAll("#sched-quick-slots .zw-rem-row").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#sched-quick-slots .zw-rem-row").forEach((x) => x.classList.remove("is-selected"));
      b.classList.add("is-selected");
      selectedSchedSlot = b.dataset.slot;
    });
  });
  document.getElementById("btn-confirm-schedule")?.addEventListener("click", () => {
    const custom = document.getElementById("sched-custom-time").value.trim();
    const when = custom || selectedSchedSlot;
    closeModal("schedule-call-modal");
    toast(`Call reminder set with ${activeSchedLocal?.displayName || "Local"} · ${when}`);
  });


  const pSeg = document.getElementById("profile-seg");
  pSeg.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      pSeg.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      moveSegPill(pSeg, document.getElementById("profile-seg-pill"), btn);
      ["profile", "plans", "settings"].forEach((t) => {
        document.getElementById(`ptab-${t}`).classList.toggle("hidden", t !== btn.dataset.ptab);
      });
    });
  });

  document.getElementById("sw-dark").addEventListener("click", () => applyTheme(state.theme === "dark" ? "light" : "dark"));
  document.getElementById("sw-sound").addEventListener("click", toggleSound);
  document.getElementById("sw-motion").addEventListener("click", () => applyReducedMotion(!state.reducedMotion));
  document.getElementById("set-volume").addEventListener("input", (e) => {
    const lvl = Number(e.target.value);
    document.getElementById("vol-pct").textContent = lvl + " / 10";
    audio.setVolume((lvl / 10) * 0.20);
  });
  document.getElementById("btn-edit-display-name")?.addEventListener("click", (e) => {
    const inp = document.getElementById("prof-display-name");
    const btn = e.currentTarget;
    if (inp.hasAttribute("readonly")) {
      inp.removeAttribute("readonly");
      inp.focus();
      inp.select();
      btn.textContent = "✓ Done";
    } else {
      inp.setAttribute("readonly", "readonly");
      state.prefs.displayName = inp.value.trim();
      store.set("uw_prefs", state.prefs);
      document.getElementById("auth-user-name").textContent = state.prefs.displayName || state.user?.displayName || "Guest Explorer";
      btn.textContent = "✎ Edit";
      toast("Display name updated");
    }
  });

  document.getElementById("btn-google-signin")?.addEventListener("click", async () => {
    try {
      const { user } = await UnwrittenFirebase.signInWithGoogle();
      closeModal("auth-modal");
      toast(`Welcome ${user?.displayName || "Explorer"}! Signed in with Google.`);
      audio.playChime("verified");
    } catch (err) {
      toast(err?.message || "Enable Google Sign-In in Firebase Auth & add your Firebase Web API Key in Dev Mode");
    }
  });

  document.getElementById("btn-toggle-more-music")?.addEventListener("click", (e) => {
    const tray = document.getElementById("more-music-tray");
    const hidden = tray.classList.toggle("hidden");
    e.currentTarget.textContent = hidden ? "+ Artists & Directors" : "Hide Artists";
  });
  document.getElementById("music-search-input")?.addEventListener("input", () => renderPrefsUI());

  document.getElementById("prof-avatar-file")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.prefs.avatarDataUrl = reader.result;
      store.set("uw_prefs", state.prefs);
      const img = document.getElementById("avatar-preview-img");
      const ini = document.getElementById("avatar-preview-initials");
      if (img) { img.src = reader.result; img.classList.remove("hidden"); }
      if (ini) ini.classList.add("hidden");
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("btn-save-prefs").addEventListener("click", async () => {
    state.prefs.displayName = document.getElementById("prof-display-name").value.trim();
    store.set("uw_prefs", state.prefs);
    const file = document.getElementById("prof-avatar-file").files?.[0];
    let photoURL = null;
    if (file && state.user?.uid) {
      try { photoURL = await UnwrittenFirebase.uploadProfilePhoto(state.user.uid, file); } catch {}
    }
    if (state.user?.uid) {
      try { await UnwrittenFirebase.saveUserProfile(state.user.uid, { prefs: state.prefs, ...(photoURL ? { photoURL } : {}) }); } catch {}
    }
    document.getElementById("auth-user-name").textContent = state.prefs.displayName || state.user?.displayName || "Guest Explorer";
    toast("Profile preferences saved!");
    audio.playChime("verified");
  });

  document.getElementById("btn-open-auth").addEventListener("click", () => {
    openModal("auth-modal");
    requestAnimationFrame(() => {
      const s = document.getElementById("auth-method-seg");
      moveSegPill(s, document.getElementById("auth-method-pill"), s.querySelector(".seg-btn.is-active"));
    });
  });
  const aSeg = document.getElementById("auth-method-seg");
  aSeg.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      aSeg.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      moveSegPill(aSeg, document.getElementById("auth-method-pill"), btn);
      const isPhone = btn.dataset.amethod === "phone";
      document.getElementById("auth-phone-pane").classList.toggle("hidden", !isPhone);
      document.getElementById("auth-email-pane").classList.toggle("hidden", isPhone);
    });
  });

  document.getElementById("btn-send-phone-otp").addEventListener("click", async () => {
    const ph = document.getElementById("auth-phone-input").value.trim();
    if (ph.length < 8) return toast("Enter valid mobile number");
    state.pendingAuthPhone = ph;
    document.getElementById("auth-phone-otp-wrap").classList.remove("hidden");
    try {
      await UnwrittenFirebase.sendPhoneOtp(ph, false);
      toast("SMS OTP sent to your phone!");
    } catch {
      if (state.isAdmin) {
        state.demoAuthCode = String(Math.floor(100000 + Math.random() * 899999));
        toast(`Dev Mode OTP: ${state.demoAuthCode}`);
      } else {
        document.getElementById("auth-phone-otp-wrap").classList.add("hidden");
        toast("Phone OTP is currently unavailable. Please sign in with Google or Email.");
      }
    }
  });
  document.getElementById("btn-verify-phone-otp").addEventListener("click", async () => {
    const code = document.getElementById("auth-phone-otp").value.trim();
    try {
      await UnwrittenFirebase.verifyPhoneOtp(code, false);
      closeModal("auth-modal");
      toast("Signed in with Firebase Phone OTP!");
    } catch {
      if (state.isAdmin && state.demoAuthCode && code === state.demoAuthCode) {
        state.user = { uid: "preview_local", displayName: state.prefs.displayName || state.pendingAuthPhone };
        document.getElementById("auth-user-name").textContent = state.user.displayName;
        document.getElementById("top-avatar-label").textContent = state.user.displayName.slice(0, 12);
        document.getElementById("btn-sign-out").classList.remove("hidden");
        closeModal("auth-modal");
        toast("Signed in (Preview session)");
        audio.playChime("verified");
      } else toast("Invalid OTP code");
    }
  });
  let emailAuthMode = "signin";
  const setEmailAuthMode = (mode) => {
    emailAuthMode = mode;
    const isUp = mode === "signup";
    document.getElementById("btn-email-mode-signin")?.classList.toggle("is-selected", !isUp);
    document.getElementById("btn-email-mode-signup")?.classList.toggle("is-selected", isUp);
    document.getElementById("auth-signup-name-wrap")?.classList.toggle("hidden", !isUp);
    document.getElementById("auth-pass-confirm-wrap")?.classList.toggle("hidden", !isUp);
    document.getElementById("btn-forgot-password")?.classList.toggle("hidden", isUp);
    document.getElementById("auth-pass-label").textContent = isUp ? "Create Password (min 6 chars)" : "Password";
    document.getElementById("btn-email-submit").textContent = isUp ? "Sign Up & Send Verification Link" : "Sign In with Password";
  };
  document.getElementById("btn-email-mode-signin")?.addEventListener("click", () => setEmailAuthMode("signin"));
  document.getElementById("btn-email-mode-signup")?.addEventListener("click", () => setEmailAuthMode("signup"));

  document.getElementById("btn-forgot-password")?.addEventListener("click", async () => {
    const em = document.getElementById("auth-email-input").value.trim();
    if (!em.includes("@")) return toast("Enter your email address first to reset password");
    try {
      await UnwrittenFirebase.resetPasswordEmail(em);
      toast("Password reset link sent to your email!");
    } catch (err) {
      toast(err.message || "Add Firebase Web API Key in Dev Mode & authorize domain to send reset email");
    }
  });

  document.getElementById("btn-email-submit").addEventListener("click", async () => {
    const em = document.getElementById("auth-email-input").value.trim();
    const pw = document.getElementById("auth-pass-input").value;
    if (!em.includes("@")) return toast("Enter a valid email address");
    if (!pw || pw.length < 6) return toast("Password must be at least 6 characters");

    // Admin Dev Mode check (works directly on Sign In)
    const h = await sha256Hex(em.toLowerCase() + ":" + pw);
    if (ADMIN_CRED_HASHES.includes(h)) {
      state.user = { uid: "admin_alien", email: ADMIN_EMAIL, displayName: "Alien" };
      applyAdminMode(true);
      closeModal("auth-modal");
      toast("⚡ Welcome Alien — Dev Mode Activated!");
      audio.playChime("verified");
      return;
    }

    try {
      if (emailAuthMode === "signup") {
        const confirmPw = document.getElementById("auth-pass-confirm").value;
        if (pw !== confirmPw) return toast("Passwords do not match");
        const name = document.getElementById("auth-signup-name").value.trim() || state.prefs.displayName;
        await UnwrittenFirebase.signUpWithEmail(em, pw, name);
        toast("Account created! One-time verification link sent to your email.");
        closeModal("auth-modal");
      } else {
        await UnwrittenFirebase.signInWithEmail(em, pw);
        toast("Signed in with Email & Password!");
        closeModal("auth-modal");
      }
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        toast("Email already registered — switch to Sign In or click Forgot Password");
        setEmailAuthMode("signin");
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        toast("Invalid email/password. First time? Use Sign Up or Forgot Password.");
      } else {
        toast(err.message || "Email auth requires Firebase Web API Key & Authorized Domain");
      }
    }
  });
  document.getElementById("btn-sign-out").addEventListener("click", async () => {
    try { await UnwrittenFirebase.logout(); } catch {}
    state.user = null;
    applyAdminMode(false);
    document.getElementById("auth-user-name").textContent = "Guest Explorer";
    document.getElementById("top-avatar-label").textContent = "Profile";
    document.getElementById("btn-sign-out").classList.add("hidden");
    toast("Signed out");
  });

  document.getElementById("btn-register-local").addEventListener("click", () => openLocalRegFlow());
  document.getElementById("btn-clear-locals").addEventListener("click", () => {
    state.locals = [];
    store.set("uw_locals", []);
    renderLocals();
    toast("Cleared Local directory");
  });

  document.getElementById("btn-voip-end").addEventListener("click", () => { clearInterval(state.voipTimerId); closeModal("voip-modal"); toast("Call ended"); });
  document.getElementById("btn-voip-mute").addEventListener("click", (e) => { e.currentTarget.textContent = e.currentTarget.textContent === "Mute" ? "Unmute" : "Mute"; });
  document.getElementById("btn-voip-spk").addEventListener("click", (e) => { e.currentTarget.textContent = e.currentTarget.textContent === "Speaker" ? "Earpiece" : "Speaker"; });

  document.getElementById("local-chat-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const inp = document.getElementById("local-chat-input");
    const text = inp.value.trim();
    if (!text || !state.activeChatLocal) return;
    inp.value = "";
    const loc = state.activeChatLocal;
    state.chats[loc.id].push({ who: "me", text });
    store.set("uw_local_chats", state.chats);
    renderLocalChatLog();
    try { await UnwrittenFirebase.sendLocalChatMessage(loc.id, state.prefs.displayName || "Traveler", text); } catch {}
    setTimeout(() => {
      state.chats[loc.id].push({ who: "them", text: `Got your note! I'll share the latest ${loc.city} details right here inside the app.` });
      store.set("uw_local_chats", state.chats);
      renderLocalChatLog();
    }, 850);
  });

  document.getElementById("ai-chat-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const inp = document.getElementById("ai-chat-input");
    const q = inp.value.trim();
    if (!q || !state.activeAiContext) return;
    inp.value = "";
    const log = document.getElementById("ai-chat-log");
    log.innerHTML += `<div class="chat-bubble me">${escapeHtml(q)}</div>`;
    const reply = await aiEngine.askFollowUp(state.activeAiContext, q, state.prefs);
    log.innerHTML += `<div class="chat-bubble them">${escapeHtml(reply)}</div>`;
    const stream = document.getElementById("ai-chat-stream");
      if (stream) stream.scrollTop = stream.scrollHeight;
      else log.scrollTop = log.scrollHeight;
  });
  // Dynamic Budget Bump Down / Up (~10% per tap, rounded to nearest ₹500)
  document.getElementById("btn-ai-bump-down").addEventListener("click", () => {
    if (!state.activeAiContext) return;
    const cur = Number(state.activeAiContext.budget || 18000);
    const nextB = Math.max(3000, Math.round((cur * 0.9) / 500) * 500);
    openAiWriter({ ...state.activeAiContext, budget: nextB === cur ? Math.max(3000, cur - 500) : nextB });
  });
  document.getElementById("btn-ai-bump-up").addEventListener("click", () => {
    if (!state.activeAiContext) return;
    const cur = Number(state.activeAiContext.budget || 18000);
    const nextB = Math.min(200000, Math.round((cur * 1.1) / 500) * 500);
    openAiWriter({ ...state.activeAiContext, budget: nextB === cur ? cur + 500 : nextB });
  });

  // 6 Quick Question Chips (Available to EVERYONE, including Free plan!)
  document.querySelectorAll("#ai-quick-chips [data-ai-q]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!state.activeAiContext) return;
      const q = btn.dataset.aiQ;
      const log = document.getElementById("ai-chat-log");
      log.innerHTML += `<div class="chat-bubble me">${escapeHtml(q)}</div>`;
      const reply = await aiEngine.askFollowUp(state.activeAiContext, q, state.prefs);
      log.innerHTML += `<div class="chat-bubble them">${escapeHtml(reply)}</div>`;
      const stream = document.getElementById("ai-chat-stream");
      if (stream) stream.scrollTop = stream.scrollHeight;
      else log.scrollTop = log.scrollHeight;
      audio.playChime("tap");
    });
  });

  // Upgrade button for Free users inside AI modal
  document.getElementById("btn-ai-upgrade").addEventListener("click", () => {
    closeModal("ai-modal");
    openProfileDrawer();
    const plansBtn = document.querySelector('#profile-seg [data-ptab="plans"]');
    if (plansBtn) plansBtn.click();
  });

  document.getElementById("btn-ai-copy").addEventListener("click", () => {
    navigator.clipboard?.writeText(state.activeAiContext?.body || document.getElementById("ai-output").textContent || "");
    toast("Copied itinerary to clipboard");
  });
  document.getElementById("btn-ai-save").addEventListener("click", (e) => {
    const btn = e.currentTarget;
    btn.classList.add("is-archived");
    setTimeout(() => btn.classList.remove("is-archived"), 700);
    if (!state.activeAiContext) return;
    saveItem({
      id: "ai_" + Date.now(),
      title: state.activeAiContext.place,
      subtitle: `${state.activeAiContext.start || ""} → ${state.activeAiContext.end || ""} · ${formatINR(state.activeAiContext.budget || 18000)}`,
      type: "AI Plan",
      plan: state.activeAiContext?.plan || null,
      body: state.activeAiContext?.body || document.getElementById("ai-output").textContent,
      createdAt: new Date().toLocaleDateString("en-IN")
    });
  });


  document.getElementById("btn-dev-save-fbkey")?.addEventListener("click", () => {
    const k = document.getElementById("dev-fb-key").value.trim();
    if (!k) return toast("Paste your Firebase Web API Key first");
    localStorage.setItem("uw_fb_api_key", k);
    toast("Firebase key saved locally — reloading...");
    setTimeout(() => location.reload(), 600);
  });
  document.getElementById("btn-dev-edit-alien")?.addEventListener("click", () => {
    closeProfileDrawer();
    openEditAlienModal();
  });
  document.querySelectorAll("#rate-star-picker .rate-star-btn").forEach((b) => {
    b.addEventListener("click", () => {
      pendingStarValue = Number(b.dataset.star) || 5;
      document.querySelectorAll("#rate-star-picker .rate-star-btn").forEach((x) => {
        x.classList.toggle("is-lit", Number(x.dataset.star) <= pendingStarValue);
      });
    });
  });

  document.getElementById("btn-submit-rating")?.addEventListener("click", async () => {
    if (!activeRateLocal) return;
    const prevAvg = Number(activeRateLocal.ratingAvg || 0);
    const prevCnt = Number(activeRateLocal.ratingCount || 0);
    const newCnt = prevCnt + 1;
    const newAvg = Number((((prevAvg * prevCnt) + pendingStarValue) / newCnt).toFixed(2));
    activeRateLocal.ratingAvg = newAvg;
    activeRateLocal.ratingCount = newCnt;
    store.set("uw_locals", state.locals);
    try { await UnwrittenFirebase.updateLocalInsider(activeRateLocal.id, { ratingAvg: newAvg, ratingCount: newCnt }); } catch {}
    closeModal("rate-local-modal");
    renderLocals();
    toast(`Rated ${activeRateLocal.displayName} ${pendingStarValue} ★!`);
    audio.playChime("verified");
  });

  document.getElementById("btn-save-edit-local")?.addEventListener("click", () => {
    const loc = state.locals.find((l) => l.id === "loc_alien_pdkt" || l.ownerEmail === ADMIN_EMAIL);
    if (!loc) return;
    loc.displayName = document.getElementById("edit-loc-name").value.trim() || "Alien";
    loc.city = document.getElementById("edit-loc-city").value.trim() || "Pudukkottai";
    loc.languages = document.getElementById("edit-loc-langs").value.split(",").map((s) => s.trim()).filter(Boolean);
    loc.expertise = document.getElementById("edit-loc-exp").value.split(",").map((s) => s.trim()).filter(Boolean);
    loc.bio = document.getElementById("edit-loc-bio").value.trim();
    store.set("uw_locals", state.locals);
    closeModal("edit-local-modal");
    renderLocals();
    toast("Updated Alien's Local Profile!");
  });

  window.addEventListener("scroll", () => { updateAboutScroll(); updateDiscover3DStage(); }, { passive: true });
  window.addEventListener("resize", () => {
    updateAboutScroll();
    syncDockPill();
    document.body.classList.toggle("no-scroll", state.view === "atlas" && window.innerWidth > 980);
  });
}

function detectUserLocationForAtlas() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      let best = null, bestDist = Infinity;
      ATLAS_FEATURES.forEach((f) => {
        if (!f.center) return;
        const d = Math.hypot(f.center[1] - latitude, f.center[0] - longitude);
        if (d < bestDist) { bestDist = d; best = f; }
      });
      if (best && bestDist < 12) {
        state.userStateId = best.id;
        const stInp = document.getElementById("short-trip-city");
        if (stInp && !stInp.value) stInp.value = best.name;
        const stDesc = document.getElementById("short-trip-desc");
        if (stDesc) stDesc.textContent = `Detected location: ${best.name}. Build a quick 1–2 day getaway close to home!`;
        if (atlas) {
          atlas.selectById(best.id, false);
        } else {
          state.selectedAtlas = best;
        }
      }
    },
    () => {},
    { timeout: 6000, maximumAge: 600000 }
  );
}

async function boot() {
  applyTheme(state.theme);
  applyReducedMotion(state.reducedMotion);
  await Promise.all([aiEngine.init(), loadSiteContent()]);

  // Audio runs ONLY on About Us page (silent on Discover landing)
  audio.setPageSilent(true);
  audio.initAutoPlay(syncAudioUI);

  initPlanner();
  initMarquee();
  renderCurated();
  renderLocals();
  renderSaved();
  renderPrefsUI();
  renderPlans();
  initLocalRegUI();
  wireEvents();
  syncDockPill();

  // Land cleanly at top of the new 3D NFT Discover Landing Page
  window.scrollTo({ top: 0, behavior: "instant" });
  updateDiscover3DStage();

  if (UnwrittenFirebase.isReady()) {
    document.getElementById("fb-status-pill").textContent = "LIVE · v13.5.1";
    try { await UnwrittenFirebase.completeEmailLinkIfPresent(); } catch {}
    UnwrittenFirebase.onAuthChange(({ user, profile }) => {
      state.user = user;
      if (user) {
        const label = profile?.prefs?.displayName || user.displayName || user.phoneNumber || user.email || "Traveler";
        document.getElementById("auth-user-name").textContent = label;
        document.getElementById("top-avatar-label").textContent = label.slice(0, 12);
        document.getElementById("auth-user-sub").textContent = user.email || user.phoneNumber || "Verified account";
        document.getElementById("btn-sign-out").classList.remove("hidden");
        if (profile?.plan) { state.plan = profile.plan; renderPlans(); }
        if (profile?.prefs) { state.prefs = { ...state.prefs, ...profile.prefs }; renderPrefsUI(); }
      }
    });
    try {
      const cloudLocals = (await UnwrittenFirebase.fetchLocalInsiders()).map((x) => (String(x.displayName || "").toLowerCase() === "vicky" ? { ...DEFAULT_LOCALS[0], id: x.id } : x));
      if (cloudLocals.length) {
        state.locals = cloudLocals;
        store.set("uw_locals", cloudLocals);
        renderLocals();
      }
    } catch {}
  }
}

boot();
