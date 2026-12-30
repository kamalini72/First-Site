# AGENTS.md — working on Kamalini's Ranna Ghor

This file is the operating manual for coding agents (and humans) working in this repository. Read it before changing anything.

## 1. What this is

A hand-built, static Bengali recipe site for **Kamalini's Ranna Ghor / কমলিনীর রান্নাঘর**, published with GitHub Pages at <https://kamalini72.github.io/First-Site/>.

- **38 recipes**, **114 photographs** (3 per recipe), **10 Biye Bari Specials** plus **4 extra wedding-tagged dishes**.
- **No framework, no bundler, no npm dependencies.** One hand-written stylesheet (`assets/css/style.css`), one dependency-free script (`assets/js/app.js`), and a zero-dependency Node ESM generator in `scripts/`.
- The HTML files at the repo root and in `recipes/` are **generated output**. `assets/`, `data/`, `scripts/` and `.github/` are the sources.

## 2. The golden rule

> **Never hand-edit the generated HTML** (`index.html`, `biye-bari.html`, `credits.html`, `404.html`, `recipes/*.html`, `sitemap.xml`, `robots.txt`) **or the images in `assets/images/recipes/`** unless the task is explicitly about a one-off hotfix. Change `data/`, `scripts/` or `assets/css|js`, then run the build and commit the regenerated HTML with the source change.

`assets/css/style.css` and `assets/js/app.js` are hand-authored sources and are **not** processed by the build — edit them directly.

## 3. Quick commands

Run everything from the repository root.

```powershell
# Regenerate every HTML page, sitemap.xml and robots.txt (validates data first)
node scripts/build.mjs

# Syntax-check the browser script
node --check assets/js/app.js

# Local preview (any static server works)
python -m http.server 8080 --bind 127.0.0.1
# then open http://127.0.0.1:8080/
```

Requirements: **Node 18+** (ESM with dynamic `import()`) for the build; Python (or any static server) only for previewing. There is no `package.json`, no lockfile and no test runner.

Windows notes for this machine:

- `git` is not on `PATH`; use `C:\Users\kamal\AppData\Local\GitHubDesktop\app-4.0.1\resources\app\git\cmd\git.exe`.
- Prefix Python commands with `$env:PYTHONUTF8='1'` when they print Bengali text.
- Do not commit scratch files (mobile test harnesses, screenshots, temp HTML). The repo root should contain only the files listed in section 4.

## 4. Repository map

```text
index.html, biye-bari.html, credits.html, 404.html, recipes/*.html   GENERATED — do not hand-edit
sitemap.xml, robots.txt, .nojekyll                                   GENERATED (build.mjs)
assets/css/style.css        hand-written styles (tokens, 12 themes, layout, print, reduced motion)
assets/js/app.js            hand-written interactions, one IIFE, no dependencies
assets/favicon.svg          hand-drawn handi mark
assets/images/recipes/      <slug>-<1|2|3>.jpg — 114 local 1200×900 JPEGs (3 per recipe)
data/recipes/*.mjs          16 recipe modules; each default-exports an array of recipe objects
data/recipes/quotes.mjs     QUOTES keyed by slug -> { bn, en, by }
data/credits.json           114 attribution records (one per image)
scripts/build.mjs           generator + data validation
scripts/config.mjs          SITE, CATEGORIES, DIFFICULTIES, PAGE_QUOTES, THEMES, RECIPE_THEMES, WEDDING_EXTRAS, SITE_PAGES
scripts/render.mjs          esc/jsonForScript, icons/motifs, sealSvg(), quoteCard(), recipeCard(), clientRecipe(), layout()
scripts/pages/home.mjs      home page markup + #recipe-data and #thali-data JSON
scripts/pages/biye.mjs      Biye Bari page + #wedding-data JSON
scripts/pages/recipe.mjs    recipe page template + #recipe-data JSON
scripts/pages/extras.mjs    credits page and 404 page
.github/workflows/pages.yml deploys the repo root to GitHub Pages on push to main
```

The recipe modules listed in `RECIPE_FILES` inside `scripts/build.mjs` are: `biye-a/b/c/d`, `fish-a/b`, `meat-a/b`, `veg-a/b`, `rice-a`, `sweets-a/b`, `pitha-a/b`, `chutney-a`.

## 5. Build invariants (enforced by `scripts/build.mjs`)

The build fails loudly if any of these break — update the checks **and** the copy/README counts when you intentionally change the numbers:

- Exactly **38 recipes**, unique slugs, **14** with `wedding: true` (10 of them are the Biye Bari Specials with `category: 'biye'`; 4 are `WEDDING_EXTRAS`).
- Exactly **3 gallery images per recipe** → `data/credits.json` must contain exactly `38 × 3 = 114` records, and each image file must exist at `assets/images/recipes/<slug>-<index>.jpg`.
- Every recipe has a valid `category` (see `CATEGORIES`), `diet` (`veg` | `nonveg`), `difficulty` (`Easy` | `Medium` | `Project`), `serves: 4` (the scaler assumes a base of 4), `spice` 0–3, prep/cook minutes summing to > 0.
- At least 4 steps, at least 2 tips, at least 2 `pairings`, and every pairing slug must exist.
- Every recipe has a `theme` in `RECIPE_THEMES` that exists in `THEMES`, and a complete verse `{ bn, en, by }` in `QUOTES`.
- Every `wedding: true` recipe has a `weddingNote`.
- Ingredient items are `[qty, unit, name, note?]`; `qty` is a number or `null` (for "to taste"), and `unit` is required whenever `qty` is a number.

`validate()` also checks the module list indirectly: a new recipe file only gets picked up if it is added to `RECIPE_FILES` in `scripts/build.mjs`.

## 6. Changing content

### Recipe shape

```js
{
  slug: 'kosha-mangsho',            // kebab-case; drives URL, image names, localStorage keys
  title: 'Kosha Mangsho',
  bengali: 'কষা মাংস',
  category: 'biye',                 // biye | fish | meat | veg | rice | sweets | pitha | chutney
  wedding: true,                    // optional; adds Biye Bari treatment
  weddingNote: '…',                 // required when wedding is true
  diet: 'nonveg',                   // veg | nonveg — drives filters, picker veg mode and thali veg mode
  region: 'Kolkata & undivided Bengal',
  course: 'Main course',
  serves: 4,                        // must stay 4
  prepMin: 20, cookMin: 80,         // either may be 0, never both zero
  difficulty: 'Medium',
  spice: 2,
  card: 'One or two lines shown on recipe cards and the picker.',
  story: 'Paragraph shown in the recipe story section.',
  ingredientGroups: [{ title: 'For the marinade', items: [[750, 'g', 'mutton', 'curry cut, bone-in'], [null, '', 'salt', 'to taste']] }],
  steps: [{ text: '…', timer: 900 }], // timer is optional, in SECONDS
  tips: [{ title: '…', text: '…' }],
  pairings: ['basanti-pulao', 'luchi', 'cholar-dal'],
}
```

The build enriches each recipe with `index`, `categoryLabel`, `categoryShort`, `categoryBn`, `theme`, `themeMeta`, `quote`, and `gallery` (`[{ src, caption, credit }]`, where `src` is `assets/images/recipes/<slug>-<n>.jpg`).

### Verses and attribution policy (important)

- Verses live in `data/recipes/quotes.mjs` as `QUOTES[slug] = { bn, en, by }`; page-level lines live in `PAGE_QUOTES` in `scripts/config.mjs`.
- The 33 original “Ranna Ghor rhyme” verses are **original writing** and must stay labelled exactly **`by: 'Ranna Ghor rhyme'`**. **Never** attribute an original verse to Tagore, a proverb, an Upanishad or any other real source.
- The 5 non-original entries are real attributions: `shorshe-ilish` (Tagore — ‘Brishti Pore Tapur Tupur’, *Shishu*), `gondhoraj-sharbat` (Tagore — ‘Esho Hey Boishakh’, *Gitabitan*), `dimer-kosha` (Bengali nursery rhyme), `macher-jhol` and `payesh` (Bengali proverb). If you add or change a verse, `by` must name the work/collection/tradition — **never a website or URL**.
- `quoteCard()` and the recipe template render the verse, English rendering and a `Source` line; keep the source label visible.

### Themes

- `THEMES` in `scripts/config.mjs` defines 12 palettes (`royal`, `saffron`, `coconut`, `river`, `garden`, `rose`, `clay`, `puja`, `winter`, `street`, `mango`, `lime`). Each has `label`, `mood`, `note`, `motif` (icon name used by `motif()` in `render.mjs`), and four confetti colours.
- `RECIPE_THEMES` maps every slug to one theme. The build emits `class="recipe-page theme-<theme>"` and `data-theme="<theme>"` on the `<body>`; CSS theme blocks and `app.js` confetti both read from that.
- All 12 themes should remain in use (the build only warns if one is unused).

### Photographs and credits

- Images are local Wikimedia Commons photos, centre-cropped to 4:3 and saved as 1200×900 JPEGs; names are fixed as `<slug>-1.jpg` … `<slug>-3.jpg`.
- Every image has a record in `data/credits.json`: `slug`, `index`, `caption`, `title` (original Commons file title), `author`, `license`, `licenseUrl`, `sourceUrl`.
- **If you add or replace an image, update its credit record in the same change.** Never remove attribution, never claim a Commons photo as the site's own. The credits page (`credits.html`) and `#recipe-data` galleries are built from this JSON.
- Public-domain/CC0 and CC BY / CC BY-SA licences are all present; preserve the exact licence string and URLs.

### Wedding menu builder

- `biye.mjs` embeds `#wedding-data` with `dishes` (all 14 wedding-tagged recipes, each with `menuGroup` among `starters | breads | rice | mains | sweets`, `total`, `totalLabel`, `url`, `bengali`, `title`, `diet`), `groups` (display labels for those groups) and `defaults` (the default 8-dish menu).
- `WEDDING_EXTRAS` in `scripts/config.mjs` holds the 4 extra slugs that are wedding-tagged but not Biye Bari Specials.

## 7. Client-side architecture (`assets/js/app.js`)

A single IIFE with sections: helpers → header/nav/reveal/favourites/confetti → home (explorer, picker, thali) → Biye Bari menu builder → credits → recipe page → boot. Keep it dependency-free ES2019+ that runs directly in browsers (no build step for JS).

- Boot dispatch uses `document.body.dataset.page` plus presence of `#recipeGrid`, `#menuCard`, `#recipePage`, `#creditSearch`.
- **Shared UI:** toast `#toast`; nav `#navToggle` + `#siteNav` (`.is-open`, `aria-expanded`, Esc / outside click / link click / resize close); random nav link `[data-random-link]` (uses `data-random-base` and `body[data-random-slug]`, avoiding `window.__rgCurrentSlug`); reveal via `html.reveal-ready` + `.reveal.is-visible` (IntersectionObserver with a timed fallback; skipped on reduced motion); favourites `[data-fav]` (`aria-pressed`, `.fav-label`, localStorage `rg:favs`); confetti via `.confetti-layer` / `.confetti-piece` appended to `<body>`.
- **Home:** embedded JSON `#recipe-data` (array of `clientRecipe` objects: `slug,title,bengali,card,category,categoryLabel,wedding,diet,spice,spiceLabel,difficulty,total,totalLabel,serves,region,course,theme,image,url`). `image` is `assets/images/recipes/<slug>-1.jpg`, `url` is `recipes/<slug>.html`.
  - Explorer: `#recipeSearch` over card `data-search`, category chips `[data-filter-cat]`, diet `[data-filter-diet]`, `#difficultyFilter`, `#weddingOnly`, `#resultCount`, `#emptyState`, `#clearFilters`/`[data-clear-filters]`, `?cat=` deep link via `history.replaceState`, `/` focuses search. Cards carry `data-slug/category/diet/wedding/difficulty/search` and `.is-hidden`.
  - Picker: `#pickBtn`, `#pickVegBtn`, `#pickCard`, `#pickMedia`, `#pickImg`, `#pickStamp`, `#pickKicker`, `#pickTitle` (with its `<a>`), `#pickBn`, `#pickText`, `#pickMeta`, `#pickOpen`, `#pickHint`. Trust `diet === 'veg'` for veg mode.
  - Thali: `#thali-data` = `{ groups:[{role, slugs}], vegMains }`; bowls `[data-thali-bowl]`, list links `[data-thali-link]`, times `[data-thali-time]`, `#thaliTotal`, `#thaliBtn`, `#thaliVegBtn`. Bowls are sorted by their `data-thali-*` index attributes; rice/bread, veg/dal, main, sweet, chutney/drink.
- **Biye Bari:** checkboxes `.menu-dish input` (`.menu-dish` wrapper), `#guestRange`, `#guestMinus`, `#guestPlus`, `#guestCount`, `#menuPickCount`, `#menuSurprise`, `#menuClear`, `#menuCard`, `#menuCardTitle`, `#menuCardSub`, `#menuCardGroups`, `#menuCardNote`, `#menuCopy`, `#menuPrint`. Persisted as `rg:menu` (`{ guest, selected }`); guest range 50–1000 in steps of 50. Print adds `body.printing-menu` (see print CSS) and removes it after `afterprint` / a timeout.
- **Recipe page:** reads `#recipe-data` = `{ slug, title, theme, baseServings, steps:[{ text, timer? }], gallery:[{ src, caption }] }` from `#recipePage` (body attrs include `data-slug`, `data-base-servings`, `data-theme`, `data-random-slug`). Gallery `src` values are **relative to the recipe page** (`../assets/images/...`), already prefixed by the template.
  - Servings scaler: `#servingsMinus`, `#servingsPlus`, `#servingsValue`, `#servingsReset`, `#heroServes`, `#cookServes`, `#scaleNote`; scale every `.ing-qty[data-qty]` by `servings / baseServings` (2–12) and render fractions (¼ ½ ¾, e.g. `1½`). The cook-mode ingredient list repeats `.ing-qty`, so it updates automatically.
  - Ingredient checklist: `.ing-check[data-ing-id]` inside `.ing-item`; persisted as `rg:ing:<slug>`; progress `#ingProgressBar` (`aria-valuenow`), `#ingProgress`, `#ingProgressText`, `#asideIngCount`, `#asideIngBar`, `#clearIngChecks`.
  - Step tracker: `.step-check[data-step-id]` inside `.step-card`; persisted as `rg:steps:<slug>`; `#stepProgressBar`, `#stepProgress`, `#stepProgressText`, `#asideStepCount`, `#asideStepBar`; step cards contain `[data-open-cook="<index>"]` buttons, with `data-autostart="1"` on timed steps.
  - Photos: `#mainPhoto`, `#mainCaption`, `.recipe-thumb[data-thumb]` (`.is-active`), main button `[data-lightbox="<i>"]`; lightbox `#lightbox`, `#lightImg`, `#lightCaption`, `#lightCount`, `#lightPrev`, `#lightNext`, `[data-close-lightbox]`; arrow keys, Esc, backdrop click, touch swipe, focus restore.
  - Cook Mode: `#cookMode` (`.cook-shell`), `[data-close-cook]`, `#cookStepLabel`, `#cookStepText`, `#cookStepCount`, `#cookProgress`, `#cookDots` (JS-built `.cook-dot` buttons), `#cookPrev`, `#cookNext`, `#cookFinish`, timer block `#cookTimerBox` (`.is-idle/.is-ready/.is-running/.is-paused/.is-done`), `#timerDial` (circle circumference 2π·52, JS sets `stroke-dashoffset`), `#timerClock`, `#timerStatus`, `#timerTitle`, `#timerNote`, `#cookTimerControls`, `#timerStart`, `#timerReset`, `#timerPlus`. Timers are wall-clock based (`endsAt = Date.now() + …`), keep running while moving between steps, beep via Web Audio on completion (after a user gesture), and `tickTimers` drives the UI. Finish marks the dish cooked, fires confetti and shows a toast.
  - Misc: `[data-share]` (Web Share API → clipboard fallback + toast), `[data-print]` (`window.print()`), `#cookedBtn`/`#cookedLabel` persisted in `rg:cooked`.
- **Credits:** `#creditSearch` filters `[data-credit-row]` by `data-search`; groups `[data-credit-group]` get `.is-hidden` when empty; `#creditCount`, `#creditEmpty`, `#creditClear`.
- **Conventions:** always guard `localStorage` access (private mode), use `[hidden]` for show/hide (global `[hidden] { display: none !important; }` exists), use `escHtml`/`esc` for anything injected as HTML, respect `prefers-reduced-motion` in both JS and CSS, and keep focus management/trapping for overlays (`body.is-locked` locks scroll; `.mobile-cook-bar` hides while locked).

## 8. Templates, paths and CSS gotchas

- **Relative paths:** root pages use prefix `''`; recipe pages use prefix `'../'`. All internal links are relative so the site works under `/First-Site/`. Never introduce root-relative (`/assets/...`) URLs.
- Client JSON embedded in root pages (`#recipe-data` on home, `#wedding-data`) uses paths relative to the site root (`assets/images/...`, `recipes/<slug>.html`). Recipe-page `#recipe-data` gallery `src` values are relative to `recipes/` (`../assets/...`).
- **Do not put relative `url(...)` values inside CSS custom properties.** A `var(--pager-img)` holding a relative URL resolves against `/assets/css/style.css`, producing `/assets/assets/...` 404s. Use an `<img>` (as `.pager-card` now does) or set an inline `style="background-image:url(...)"` on the element itself.
- **Unique SVG IDs:** if an inline SVG with `<defs>`/`id` is used more than once on a page, generate it with a counter (see `sealSvg()` in `render.mjs`). Duplicate IDs are a regression.
- Reveal animation: `.reveal` elements are only hidden after JS adds `reveal-ready` to `<html>`, so content stays visible with JS disabled. Keep `initReveal()` resilient (try/catch, fallback timeout).
- Print styles live under `@media print` in `style.css`; `.printing-menu` on `<body>` swaps to the print-only menu card on the Biye Bari page.
- Responsive breakpoints: `1120px`, `980px`, `760px`, `560px`, `380px`, plus `prefers-reduced-motion`. The fixed `.mobile-cook-bar` is shown **only ≤760px**; the full-screen bottom-sheet Cook Mode also kicks in at ≤760px. Category chips wrap on phones (no horizontal scrollers hiding filters).
- Fonts are loaded from Google Fonts (`Fraunces`, `Hind Siliguri`, `Tiro Bangla`) in `render.mjs` `layout()`. Everything else is hand-drawn SVG.

## 9. Verification checklist (manual, since there is no test suite)

After any change, run `node scripts/build.mjs`, serve locally, and in a browser (desktop + a ~390 px viewport or a resized window/iframe):

1. Console is clean on home, Biye Bari, credits, one recipe page per affected theme, and 404 (`404.html`).
2. Home: search, each filter, category deep link `?cat=fish`, clear filters, empty state, `/` shortcut; picker (normal + veg-only) swaps card and links; thali generator and veg thali replace all five bowls, links, times and total.
3. Biye Bari: 14 dishes listed, menu card groups update, guest ± controls, Surprise me, Clear, Copy, Print.
4. Recipe: thumbnails swap the main photo; lightbox opens/navigates/closes (arrows, Esc, backdrop); servings scaler updates ingredient quantities and Cook Mode quantities; checklists persist after reload; Cook Mode steps, timers (start/pause/reset/+1 min, timer-done state), close/reopen; Cooked/Share/Print.
5. Credits search and clear; empty state.
6. A quick link check: every `href`/`src` and CSS `url(...)` in the generated HTML resolves to an existing file, and no page has duplicate `id` attributes.
7. Commit the regenerated HTML together with the source change.

## 10. Deployment

- Remote: `https://github.com/kamalini72/First-Site.git`, branch `main`, public repo.
- Pages URL: `https://kamalini72.github.io/First-Site/` (HTTPS enforced). `SITE.baseUrl` in `scripts/config.mjs` is the single place that URL is defined.
- Pages source is **GitHub Actions**: `.github/workflows/pages.yml` runs on every push to `main` (and `workflow_dispatch`), uploads the repository root as the Pages artifact and deploys it with `actions/deploy-pages`. `.nojekyll` is still generated as a fallback.
- Pushing to `main` is the deploy. After pushing, check the **Actions** tab (or the workflow run for the new commit). GitHub-hosted runners can occasionally queue during platform incidents; a queued run is not a repo failure — wait and re-check rather than changing repo settings.
- Credentials: Git Credential Manager handles GitHub auth in this environment. Never write tokens or credentials into the repo, scripts, or committed files.

## 11. Style of work in this repo

- Keep the existing visual identity: warm ivory / deep maroon / turmeric / deep green, Fraunces + Hind Siliguri + Tiro Bangla, hand-drawn SVG motifs, generous rounding, soft paper shadows.
- Match surrounding code style: 2-space indent, single quotes in JS, template literals in generator templates, CSS one-block-per-line style for sections already written that way.
- Keep Bengali text intact (UTF-8, no transliteration errors); check that new copy reads naturally in both English and Bengali.
- Do not introduce npm packages, CSS frameworks, analytics, trackers or external image hosts.
- If a structural change alters counts or workflows, update `README.md` (and this file) in the same commit.
