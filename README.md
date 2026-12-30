# Kamalini's Ranna Ghor · কমলিনীর রান্নাঘর

A hand-built, static Bengali kitchen — **38 traditional recipes**, **114 photographs**, a **Biye Bari (wedding feast) special**, and plenty of small interactive touches — made to be shared with family on a phone.

**Live site:** https://kamalini72.github.io/First-Site/

---

## What's inside

- **38 recipes** across 8 shelves — Biye Bari, Fish & Seafood, Meat & Eggs, Veg & Dal, Rice & Breads, Sweets, Pitha & Snacks, Chutney & Drinks. Every recipe has 3 photographs, a story, step-by-step method, tips to lean on, and plate companions.
- **Biye Bari special** — 10 wedding-feast classics plus 4 more wedding-table favourites, a 5-course guide, and a wedding menu builder.
- **A Bengali verse on every page** — each recipe carries a short verse with an English rendering and a named source. 33 are original verses, honestly labelled **"Ranna Ghor rhyme"**; 5 are traditional or attributed pieces (Rabindranath Tagore, a Bengali nursery rhyme, Bengali proverbs). Pages carry their own lines too (a proverb on the home page, the Taittiriya Upanishad on the Biye Bari page, Chandidas on the credits page).
- **12 visual themes** — `royal`, `saffron`, `coconut`, `river`, `garden`, `rose`, `clay`, `puja`, `winter`, `street`, `mango`, `lime`. Each recipe picks a palette, mood line, motif and confetti colours that suit the dish; the theme is set on the page's `<body>` and drives the hero palette, decorative motes and celebration confetti.
- **Mobile first** — touch-sized controls, collapsible menu, a fixed Cook Mode bar at the bottom of recipe pages on phones, a bottom-sheet Cook Mode that fills the screen, and layouts checked from 360 px phones up to wide desktops.
- **Accessible** — semantic headings and landmarks, skip link, visible focus rings, ARIA state on every toggle, keyboard support (Esc, arrow keys, `/` to search, focus trapping in overlays) and a full `prefers-reduced-motion` path.

## Things to play with

| Page | What you can do |
| --- | --- |
| Home | Search and filter recipes (category, diet, difficulty, Biye Bari only), shareable `?cat=` links, press `/` to jump to the search box. Use **Ranna Ghor Roulette** (or *Veg only* mode) to have a dish picked for you. Build a **five-bowl thali** — rice/bread, veg/dal, main, sweet, chutney or drink — with an optional pure-veg thali and a running cook-time total. |
| Recipe pages | Scale servings (2–12) and watch every quantity update live with friendly fractions. Tick off ingredients and steps as you go; progress is saved in your browser. Open **Cook Mode** for large step-by-step text, per-step timers that keep counting across steps, a timed beep (Web Audio) and a gentle vibration, plus keyboard navigation. Browse the photo gallery and lightbox (swipe works on touch screens). Save favourites, mark **I cooked this!**, share, copy or print. |
| Biye Bari | Meet the 10 Biye Bari specials and 4 extra wedding dishes, then plan a feast in the **menu builder**: pick dishes, set the guest count (50–1000), see the menu card form by course (starters, breads & dal, rice & pulao, mains, sweets), let *Surprise me* balance a menu, then copy it to the family group or print it as an invitation-style card. Your menu is kept in your browser. |
| Credits | Search all 114 photo credits by dish, photographer or licence. Every photograph links to its original file and licence. |
| 404 | A friendly "dish not found" page with a random-route home. |

Small conveniences: the "Surprise me" item in the header opens a random recipe (never the page you're already on), and favourites / checklists / menu choices persist via `localStorage` where available.

---

## Project structure

```text
.
├── index.html              home (explorer, picker, thali, story)
├── biye-bari.html          wedding feast + menu builder
├── credits.html            all 114 photo credits with search
├── 404.html
├── recipes/                38 generated recipe pages
├── assets/
│   ├── css/style.css       one hand-written stylesheet (tokens, themes, layout, print)
│   ├── js/app.js           one dependency-free script (all interactions)
│   ├── favicon.svg
│   └── images/recipes/     114 local 1200×900 JPEGs (3 per recipe)
├── data/
│   ├── credits.json        attribution for every photograph
│   └── recipes/            recipe data modules + quotes.mjs
├── scripts/
│   ├── build.mjs           zero-dependency Node generator
│   ├── config.mjs          site metadata, categories, themes, page quotes
│   ├── render.mjs          icons, motifs, cards, layout, helpers
│   └── pages/              home.mjs · biye.mjs · recipe.mjs · extras.mjs
├── .github/workflows/pages.yml   deploys the repo to GitHub Pages on push
├── sitemap.xml, robots.txt, .nojekyll
├── AGENTS.md               operating manual for coding agents working on this repo
└── README.md
```

The HTML pages are **generated output** — edit the data and templates in `data/` and `scripts/`, then rebuild. `assets/` is served as-is and is not processed by the build.

## Local development

No npm install, no framework, no dependencies — just Node (18+) for the generator and any static file server.

```powershell
# 1. Regenerate the HTML pages after editing recipes/templates
node scripts/build.mjs

# 2. Serve the folder locally (any static server will do)
python -m http.server 8080

# 3. Open http://localhost:8080/
```

You can also just open `index.html` in a browser, though `localStorage`, clipboard and share features behave best over `http://localhost` or HTTPS.

### Editing content

- **A recipe** lives in one of the modules in `data/recipes/` (for example `biye-a.mjs`, `fish-a.mjs`). Each entry follows the shape: `slug, title, bengali, category, wedding?, diet, region, course, serves, prepMin, cookMin, difficulty, spice, card, story, weddingNote?, ingredientGroups[{ title, items: [[qty, unit, name, note?]] }], steps[{ text, timer? }], tips[{ title, text }], pairings[slug]`. A `timer` is in seconds; set `qty` to `null` for "to taste" ingredients. The build validates slugs, categories, pairings, servings, images and quotes before writing anything.
- **Verses** are in `data/recipes/quotes.mjs`, keyed by recipe slug as `{ bn, en, by }`. Keep `by` accurate: the 33 original verses say `Ranna Ghor rhyme`; only use a real attribution when the line is genuinely from that source. Page-level quotes live in `PAGE_QUOTES` inside `scripts/config.mjs`.
- **Themes** are in `scripts/config.mjs`: `THEMES` holds each palette's colours, mood, note and motif name; `RECIPE_THEMES` maps every slug to its theme.
- **Photographs** — names are `assets/images/recipes/<slug>-<1|2|3>.jpg`; credits live in `data/credits.json` (one record per image with original title, author, licence, licence URL and source URL). If you add or swap a photo, update its credit record too.
- **Wedding menu** — the 10 Biye Bari specials are the recipes flagged `wedding: true` in the recipe data; `WEDDING_EXTRAS` in `scripts/config.mjs` adds the 4 extra wedding-tagged dishes. The menu builder reads the embedded `#wedding-data` JSON built from those.

## Photo credits & licensing

- The recipes, stories, original verses and site design belong to **Kamalini's Ranna Ghor**.
- The **114 photographs are not ours**. Each was sourced from [Wikimedia Commons](https://commons.wikimedia.org/), centre-cropped to a 4:3 frame and saved as a 1200 × 900 JPEG for fast mobile loading. Each image keeps its original licence: the set includes CC BY-SA 4.0, CC BY 3.0, CC BY 2.0, CC BY 4.0, CC BY-SA 3.0 and CC0 works.
- Full attribution — original file title, author, licence and links to both the file and the licence deed — is on [`credits.html`](credits.html) and in `data/credits.json`. If you reuse a photograph elsewhere, follow the licence shown beside it (attribution and share-alike where applicable).
- Fonts are loaded from Google Fonts: **Fraunces** (display), **Hind Siliguri** (UI/Bengali) and **Tiro Bangla** (Bengali quotes). Everything else — SVG motifs, alpana, kantha and pot illustrations, icons, favicon — is hand-drawn for this site.

## Deployment (GitHub Pages)

The site is plain static files with **relative paths**, so it works from a project subpath such as `https://kamalini72.github.io/First-Site/`.

- **Pages source:** GitHub Actions. `.github/workflows/pages.yml` checks out the repository, uploads the generated site as the Pages artifact and deploys it with `actions/deploy-pages` on every push to `main` (or manually from the Actions tab).
- In **Settings → Pages**, the source is set to **GitHub Actions**; `https_enforced` is on.
- `.nojekyll` is committed as well, so the files are served as-is even if the source is ever switched back to "Deploy from a branch".
- `sitemap.xml` points search engines at the deployed URLs; `robots.txt` allows crawling and references the sitemap.

No build step runs on Pages — the generated HTML in the repository is the site, so remember to run `node scripts/build.mjs` and commit the regenerated files after any content change. The workflow then publishes the new commit automatically.

---

কমলিনীর রান্নাঘরে স্বাগতম — enjoy, and shubho ranna! 🍛
