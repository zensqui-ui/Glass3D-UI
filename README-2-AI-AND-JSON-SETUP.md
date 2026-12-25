# README 2 — Linking Your Gemini AI API & Custom JSON Knowledge Base

The Settings menu on the public website intentionally hides API key inputs so visitors never see raw developer controls. When your Gemini API key and custom tips JSON are ready, link them in 2 simple steps below.

---

## Step 1: Drop In Your Custom Tips & Tricks JSON (`unwritten-knowledge.json`)
`ai-engine.js` automatically fetches `./unwritten-knowledge.json` from the root of your repository.

Open `unwritten-knowledge.json` and add your destinations, tips, hidden spots, and recommended stays (such as your Darjeeling homestay or partner stays):

```json
{
  "brand": "Unwritten Itinerary",
  "version": "1.0",
  "systemPersona": "You are Unwritten AI, a calm, street-smart India & Nepal travel planner. Always prioritize the insider tips, hidden spots, and recommended stays below.",
  "generalTips": [
    "Always buffer 2–3 hours for mountain road transit.",
    "For Nepal travel, Indian citizens enter visa-free with a valid Voter ID or Passport."
  ],
  "destinations": [
    {
      "name": "Darjeeling",
      "aliases": ["darjeeling", "west bengal", "kalimpong", "sandakphu"],
      "insiderTips": [
        "Walk Observatory Hill & Jalapahar ridge at 06:15 AM before crowds arrive.",
        "Take shared jeeps from Siliguri / NJP before 10 AM."
      ],
      "hiddenSpots": [
        "Lepchajagat misty pine ridge",
        "Chatakpur sunrise eco-village"
      ],
      "recommendedStays": [
        {
          "name": "Your Darjeeling Homestay Name",
          "note": "Quiet mountain-view rooms curated through our local host network."
        }
      ]
    }
  ]
}
```

### How It Works Automatically
- Whenever a traveler selects a destination on the **3D Atlas**, matching `insiderTips` appear directly on the Atlas card.
- Whenever a traveler clicks **Write with Unwritten AI** (from Summit Planner, Atlas, Curated, or Monthly Best), matching tips, hidden spots, and recommended stays are injected straight into Gemini's `system_instruction`.

---

## Step 2: Connect Your Gemini API Key (`ai-engine.js`)
1. Generate an API key at [Google AI Studio](https://aistudio.google.com/apikey).
2. Open `ai-engine.js` in your GitHub repository.
3. Locate `AI_CONFIG` at the top of the file and paste your key into `defaultApiKey`:

```javascript
export const AI_CONFIG = {
  defaultApiKey: "YOUR_GEMINI_API_KEY_HERE",
  model: "gemini-2.5-flash",
  fallbackModel: "gemini-2.0-flash",
  knowledgeUrl: "./unwritten-knowledge.json"
};
```

4. **IMPORTANT Security Step (Domain Restriction):**
   Because GitHub Pages serves frontend JavaScript publicly, lock your key to your domain so nobody else can abuse it:
   - Open [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials).
   - Click your Gemini API key → under **Application restrictions**, choose **Websites**.
   - Add `https://unwrittenitinerary.in/*` and `https://<your-username>.github.io/*` → **Save**.
   - *(For maximum production security later, move the Gemini call into a Firebase Cloud Function proxy and point `ai-engine.js` to that endpoint.)*
