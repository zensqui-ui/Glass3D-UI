# README 3 — How to Add Cities, Curated Routes, Monthly Best & Photos

You do **NOT** need to edit HTML, CSS, or JavaScript to add new cities, curated packages, destination photos, or Monthly Best picks. Everything is managed inside **`site-content.json`** and the **`images/`** folder.

---

## Step 1: Prepare & Upload Your Destination Photo
1. Pick a clean horizontal photo for your city (e.g., `darjeeling.jpg` or `darjeeling.webp`).
   - Recommended size: **800–1200px wide**, compressed under **300 KB** for fast loading.
2. Upload the photo inside the **`images/`** folder in your GitHub repository:
   - Example path: `images/darjeeling.jpg`
3. Reference it in `site-content.json` as `"photo": "images/darjeeling.jpg"`.
   - You can also paste any direct `https://...` image URL if hosted elsewhere.

---

## Step 2: Add a New City to "Curated Routes" (`site-content.json`)
Open `site-content.json`, find the `"curatedRoutes"` list, and add a new object using this exact format (example: **Darjeeling**):

```json
    {
      "id": "c7",
      "title": "Darjeeling Tea & Ridge Escape",
      "region": "West Bengal",
      "days": "4 Days",
      "budget": "₹14,000",
      "photo": "images/darjeeling.jpg",
      "tags": ["Hills", "Tea", "Heritage", "Slow"],
      "desc": "Wake up to Kanchenjunga sunrise, stroll Observatory Hill before crowds arrive, and stay in quiet ridge-facing homestays."
    }
```

### Field-by-Field Guide
| Field | What to type | Example |
| :--- | :--- | :--- |
| `"id"` | Unique short ID (never repeat an existing ID) | `"c7"`, `"c8"`, `"c9"` |
| `"title"` | Package / city card headline | `"Darjeeling Tea & Ridge Escape"` |
| `"region"` | State or Country badge shown at top-left | `"West Bengal"` or `"Nepal"` |
| `"days"` | Trip duration label | `"4 Days"` or `"5D / 4N"` |
| `"budget"` | Estimated per-person cost in INR | `"₹14,000"` |
| `"photo"` | Image path inside `images/` folder (or `""` if none) | `"images/darjeeling.jpg"` |
| `"tags"` | 2 to 4 short highlight chips | `["Hills", "Tea", "Offbeat"]` |
| `"desc"` | 1–2 crisp sentences describing the experience | `"Wake up to Kanchenjunga sunrise..."` |

---

## Step 3: Add or Update "Monthly Best" (Discover Marquee)
In the same `site-content.json` file, edit `"monthlyBestLabel"` and `"monthlyBest"`:

```json
  "monthlyBestLabel": "Jan 2027 – Feb 2027",
  "monthlyBest": [
    {
      "tag": "Jan · East Hills",
      "title": "Darjeeling Fog",
      "desc": "First-flush tea estates, Tiger Hill & quiet ridge homestays.",
      "days": "4D / 3N",
      "cost": "₹14,000",
      "photo": "images/darjeeling.jpg"
    }
  ]
```

---

## Step 4: Validate & Publish to GitHub
1. Make sure every `{ ... }` block has a **comma `,`** after it **except the very last item** before `]`.
2. (Optional) Paste your edited `site-content.json` into [jsonlint.com](https://jsonlint.com/) to verify there are no syntax errors.
3. Commit `site-content.json` and your new photo inside `images/` to GitHub — your live website updates automatically in ~60 seconds!
