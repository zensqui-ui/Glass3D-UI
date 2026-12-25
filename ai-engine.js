// Unwritten Itinerary — ai-engine.js
// Plug-and-play Gemini API + Custom JSON Knowledge Base (unwritten-knowledge.json)
//
// HOW TO PLUG IN YOUR GEMINI API KEY:
//   Option A (Quickest): Open Profile -> Settings -> paste your Gemini API Key (saved in browser).
//   Option B (Default for your site): Paste your key or proxy URL in AI_CONFIG below.
//   Tip: For a public GitHub Pages site, consider restricting your API key to your domain
//        (unwrittenitinerary.in / *.github.io) in Google AI Studio / Google Cloud Console!

export const AI_CONFIG = {
  // Optional: set a default Gemini API key or leave empty to enter in Settings
  defaultApiKey: "",
  // Recommended fast Gemini model
  model: "gemini-2.5-flash",
  // Fallback model if 2.5-flash is unavailable on a key
  fallbackModel: "gemini-2.0-flash",
  // Path to your custom tips & tricks JSON file in the repository root
  knowledgeUrl: "./unwritten-knowledge.json"
};

const CUSTOM_JSON_STORAGE_KEY = "uw_custom_knowledge_json";

export class UnwrittenAIEngine {
  constructor() {
    this.knowledge = null;
    this.source = "loading";
    this.apiKey = localStorage.getItem("uw_gemini_key") || AI_CONFIG.defaultApiKey || "";
  }

  async init() {
    // 1. Check if user uploaded a custom override JSON in Settings
    const localRaw = localStorage.getItem(CUSTOM_JSON_STORAGE_KEY);
    if (localRaw) {
      try {
        this.knowledge = JSON.parse(localRaw);
        this.source = "custom-upload";
        return this.knowledge;
      } catch {}
    }
    // 2. Load ./unwritten-knowledge.json from repo root
    try {
      const res = await fetch(AI_CONFIG.knowledgeUrl, { cache: "no-store" });
      if (res.ok) {
        this.knowledge = await res.json();
        this.source = "repo-json";
        return this.knowledge;
      }
    } catch (err) {
      console.warn("Could not fetch unwritten-knowledge.json:", err);
    }
    this.source = "builtin";
    this.knowledge = {
      systemPersona: "You are Unwritten AI, a practical India & Nepal travel planner.",
      generalTips: [],
      destinations: []
    };
    return this.knowledge;
  }

  setApiKey(key) {
    this.apiKey = String(key || "").trim();
    localStorage.setItem("uw_gemini_key", this.apiKey);
  }

  setCustomKnowledge(jsonObj) {
    this.knowledge = jsonObj;
    this.source = "custom-upload";
    localStorage.setItem(CUSTOM_JSON_STORAGE_KEY, JSON.stringify(jsonObj));
  }

  resetKnowledgeToRepo() {
    localStorage.removeItem(CUSTOM_JSON_STORAGE_KEY);
    return this.init();
  }

  getStatusSummary() {
    const destCount = this.knowledge?.destinations?.length || 0;
    const keyState = this.apiKey ? "Gemini Key Active" : "Offline Preview Mode";
    return `${keyState} · JSON: ${destCount} destinations (${this.source})`;
  }

  // Match relevant custom tips, hidden spots, and stays from unwritten-knowledge.json
  findMatchingKnowledge(placeText) {
    const q = String(placeText || "").toLowerCase();
    const dests = this.knowledge?.destinations || [];
    const matched = dests.filter((d) => {
      if (q.includes(String(d.name || "").toLowerCase())) return true;
      return (d.aliases || []).some((a) => q.includes(String(a).toLowerCase()));
    });
    return {
      persona: this.knowledge?.systemPersona || "",
      generalTips: this.knowledge?.generalTips || [],
      matched
    };
  }

  buildSystemInstruction(placeText, prefs) {
    const kb = this.findMatchingKnowledge(placeText);
    const blocks = [
      kb.persona || "You are Unwritten AI, a calm, practical India & Nepal travel planner.",
      `Traveler Preferences: Meal=${prefs?.meal || "Veg"}, Vibes=${(prefs?.vibes || []).join(", ")}, Music=${(prefs?.music || []).join(", ")}.`,
      kb.generalTips.length ? "General Unwritten Rules:\n- " + kb.generalTips.join("\n- ") : ""
    ];

    if (kb.matched.length) {
      blocks.push("CUSTOM INSIDER KNOWLEDGE (PRIORITIZE THESE TIPS, HIDDEN SPOTS & STAYS):");
      kb.matched.forEach((d) => {
        blocks.push(`Destination: ${d.name}`);
        if (d.insiderTips?.length) blocks.push("Tips:\n- " + d.insiderTips.join("\n- "));
        if (d.hiddenSpots?.length) blocks.push("Hidden Spots:\n- " + d.hiddenSpots.join("\n- "));
        if (d.recommendedStays?.length) {
          blocks.push("Recommended Stays:\n- " + d.recommendedStays.map((s) => `${s.name}: ${s.note}`).join("\n- "));
        }
      });
    }
    return blocks.filter(Boolean).join("\n\n");
  }

  async callGemini(userPrompt, systemInstruction) {
    if (!this.apiKey) return null;
    const models = [AI_CONFIG.model, AI_CONFIG.fallbackModel];
    for (const model of models) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(this.apiKey)}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }]
          })
        });
        if (!res.ok) continue;
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return { text, model };
      } catch {}
    }
    return null;
  }

  async generateItinerary(ctx, prefs) {
    const d1 = new Date(ctx.start), d2 = new Date(ctx.end);
    const days = (!isNaN(d1) && !isNaN(d2)) ? Math.max(2, Math.min(12, Math.round((d2 - d1) / 86400000) + 1)) : 4;
    const sys = this.buildSystemInstruction(ctx.place, prefs);
    const prompt = `Build a clear, day-by-day ${days}-day itinerary for ${ctx.place} (${ctx.start || "upcoming break"} to ${ctx.end || ""}) with a per-person budget of ₹${ctx.budget || 18000}. Include transit pacing, meal ideas (${prefs?.meal || "Veg"}), daily INR estimate, and weave in any matching Unwritten Insider Tips / Hidden Spots.`;

    const live = await this.callGemini(prompt, sys);
    if (live) return { text: live.text, mode: `Live Gemini (${live.model}) + JSON KB` };

    // Clean smart fallback that ALSO weaves in matching unwritten-knowledge.json tips!
    const kb = this.findMatchingKnowledge(ctx.place);
    const perDay = Math.round((ctx.budget || 18000) / days);
    const lines = [
      `UNWRITTEN ITINERARY · ${ctx.place.toUpperCase()}`,
      `Window: ${ctx.start || "Flexible"} → ${ctx.end || ""} (${days} days)  |  Budget: ₹${Number(ctx.budget || 18000).toLocaleString("en-IN")} (~₹${perDay.toLocaleString("en-IN")}/day)`,
      `Tailored to: ${prefs?.meal || "Veg"} meals · Vibes: ${(prefs?.vibes || []).join(", ") || "#Mountains, #Foodie"}`,
      ctx.entryNote ? `Border Note: ${ctx.entryNote}` : "",
      ""
    ];

    if (kb.matched.length) {
      const m = kb.matched[0];
      lines.push(`★ UNWRITTEN INSIDER TIPS (${m.name} from unwritten-knowledge.json):`);
      (m.insiderTips || []).forEach((t) => lines.push(`• ${t}`));
      if (m.hiddenSpots?.length) lines.push(`Hidden Spots: ${m.hiddenSpots.join(" · ")}`);
      if (m.recommendedStays?.length) {
        m.recommendedStays.forEach((s) => lines.push(`Recommended Stay: ${s.name} — ${s.note}`));
      }
      lines.push("");
    }

    lines.push(
      `Day 1 — Arrive & Unwind`,
      `• Arrive mid-morning, check in, and enjoy a relaxed ${(prefs?.meal || "Veg").toLowerCase()} lunch.`,
      `• Late afternoon orientation walk around the quietest viewpoint or market lane.`,
      `• Early regional dinner (~₹${Math.round(perDay * 0.45).toLocaleString("en-IN")} stay + ₹${Math.round(perDay * 0.25).toLocaleString("en-IN")} food).`,
      ""
    );
    for (let d = 2; d < days; d++) {
      lines.push(
        `Day ${d} — Core Trail & Local Rhythm`,
        `• Early 06:30 AM start to beat day-tripper crowds at the signature ridge/heritage spot.`,
        `• Midday break at a local-run café; check in with a Local Insider for live road conditions.`,
        `• Golden-hour hidden detour + unhurried evening.`,
        ""
      );
    }
    lines.push(
      `Day ${days} — Sunrise Ritual & Return`,
      `• Slow morning coffee/chai, pick up one regional craft/spice pack, and depart comfortably.`,
      "",
      `(Add your Gemini API key in Profile → Settings to switch from Preview Mode to Live Gemini AI.)`
    );
    return { text: lines.filter(Boolean).join("\n"), mode: kb.matched.length ? "JSON Knowledge Preview" : "Offline Preview" };
  }

  async askFollowUp(ctx, question, prefs) {
    const sys = this.buildSystemInstruction(ctx.place, prefs);
    const prompt = `Follow-up question about the ${ctx.place} itinerary (${prefs?.meal || "Veg"} meals, budget ₹${ctx.budget || 18000}): ${question}. Answer concisely with actionable local advice.`;
    const live = await this.callGemini(prompt, sys);
    if (live) return live.text;

    const kb = this.findMatchingKnowledge(ctx.place);
    const extraTip = kb.matched[0]?.insiderTips?.[0] ? ` Also note: ${kb.matched[0].insiderTips[0]}` : "";
    return `For ${ctx.place} (${prefs?.meal || "Veg"} preference): regarding "${question}", schedule it for Day 2 morning when crowds are lightest and confirm live local timings with a verified insider in the Locals tab.${extraTip}`;
  }

  async generateStructuredItinerary(ctx, prefs) {
    const d1 = new Date(ctx.start), d2 = new Date(ctx.end);
    const daysCount = (!isNaN(d1) && !isNaN(d2)) ? Math.max(2, Math.min(10, Math.round((d2 - d1) / 86400000) + 1)) : 4;
    const budget = Math.max(3000, Number(ctx.budget || 18000));
    const perDay = Math.round(budget / daysCount);
    const kb = this.findMatchingKnowledge(ctx.place);
    const matched = kb.matched[0] || null;

    if (this.apiKey) {
      const res = await this.generateItinerary(ctx, prefs);
      return {
        mode: res.mode,
        rawText: res.text,
        place: ctx.place,
        daysCount,
        budget,
        perDay,
        entryNote: ctx.entryNote || "",
        tips: matched?.insiderTips || kb.generalTips.slice(0, 3),
        hiddenSpots: matched?.hiddenSpots || [],
        stays: matched?.recommendedStays || [],
        days: null
      };
    }

    const meal = prefs?.meal || "Veg";
    const vibes = (prefs?.vibes || []).slice(0, 3).join(" · ") || "#Mountains · #Foodie";
    const days = [];
    for (let d = 1; d <= daysCount; d++) {
      if (d === 1) {
        days.push({
          day: 1,
          title: "Arrival, Slow Check-In & First Sunset",
          morning: `Arrive in ${ctx.place}, drop bags at a quiet local stay, and unwind over a fresh ${meal.toLowerCase()} lunch.`,
          afternoon: `Unhurried orientation walk through the calmest heritage lane or ridge viewpoint away from tour buses.`,
          evening: `Golden-hour chai + regional ${meal.toLowerCase()} dinner.`,
          estCost: `~₹${perDay.toLocaleString("en-IN")}`
        });
      } else if (d === daysCount) {
        days.push({
          day: d,
          title: "Sunrise Ritual & Comfortable Departure",
          morning: `Early sunrise coffee/chai at a quiet vantage point before town wakes up.`,
          afternoon: `Pick up one local craft or spice pack, then depart comfortably with a 2-hour transit buffer.`,
          evening: `Return journey.`,
          estCost: `~₹${Math.round(perDay * 0.75).toLocaleString("en-IN")}`
        });
      } else {
        const spot = matched?.hiddenSpots?.[(d - 2) % (matched.hiddenSpots.length || 1)] || `Signature offbeat ridge / valley loop`;
        days.push({
          day: d,
          title: d === 2 ? "Signature Trail & Local Rhythm" : `Hidden Detour · Day ${d}`,
          morning: `Start by 06:30 AM to beat crowds and explore ${spot}.`,
          afternoon: `Relaxed midday break at a local-run café (${vibes}). Check live road/weather notes with a verified Local Insider.`,
          evening: `Sunset viewpoint + slow dinner featuring regional specialties.`,
          estCost: `~₹${perDay.toLocaleString("en-IN")}`
        });
      }
    }

    const rawText = [
      `UNWRITTEN ITINERARY · ${ctx.place.toUpperCase()} (${daysCount} Days · ₹${budget.toLocaleString("en-IN")})`,
      ...days.map((x) => `\nDay ${x.day} — ${x.title} (${x.estCost})\n• Morning: ${x.morning}\n• Afternoon: ${x.afternoon}\n• Evening: ${x.evening}`)
    ].join("\n");

    return {
      mode: matched ? "JSON Insider Knowledge" : "Unwritten Structured Plan",
      rawText,
      place: ctx.place,
      daysCount,
      budget,
      perDay,
      entryNote: ctx.entryNote || "",
      tips: matched?.insiderTips?.length ? matched.insiderTips : kb.generalTips.slice(0, 3),
      hiddenSpots: matched?.hiddenSpots || [],
      stays: matched?.recommendedStays || [],
      days
    };
  }
}
