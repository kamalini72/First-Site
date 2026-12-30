// Build the static site: node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, CATEGORIES, CATEGORY_LABEL, CATEGORY_BN, THEMES, RECIPE_THEMES, DIFFICULTIES } from './config.mjs';
import { layout, recipeCard, esc, formatMinutes, spiceInfo, jsonForScript } from './render.mjs';
import { renderHome } from './pages/home.mjs';
import { renderBiye } from './pages/biye.mjs';
import { renderRecipe } from './pages/recipe.mjs';
import { renderCredits, render404 } from './pages/extras.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RECIPE_FILES = [
  'biye-a.mjs', 'biye-b.mjs', 'biye-c.mjs', 'biye-d.mjs',
  'fish-a.mjs', 'fish-b.mjs',
  'meat-a.mjs', 'meat-b.mjs',
  'veg-a.mjs', 'veg-b.mjs',
  'rice-a.mjs',
  'sweets-a.mjs', 'sweets-b.mjs',
  'pitha-a.mjs', 'pitha-b.mjs',
  'chutney-a.mjs',
];

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const write = (rel, text) => {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
  return text.length;
};

function fail(msg) {
  console.error(`\n✗ BUILD FAILED: ${msg}`);
  process.exit(1);
}

function validate(recipes) {
  if (recipes.length !== 38) fail(`expected 38 recipes, found ${recipes.length}`);
  const slugs = new Set();
  const problems = [];
  for (const r of recipes) {
    const at = `[${r.slug || '?'}]`;
    if (!r.slug || slugs.has(r.slug)) problems.push(`${at} missing or duplicate slug`);
    slugs.add(r.slug);
    for (const key of ['title', 'bengali', 'category', 'diet', 'region', 'course', 'difficulty', 'card', 'story']) {
      if (!r[key]) problems.push(`${at} missing ${key}`);
    }
    if (!['veg', 'nonveg'].includes(r.diet)) problems.push(`${at} bad diet ${r.diet}`);
    if (!CATEGORY_LABEL[r.category]) problems.push(`${at} bad category ${r.category}`);
    if (!DIFFICULTIES.includes(r.difficulty)) problems.push(`${at} bad difficulty ${r.difficulty}`);
    if (r.serves !== 4) problems.push(`${at} base servings expected 4, got ${r.serves}`);
    if (!(r.prepMin >= 0) || !(r.cookMin >= 0) || r.prepMin + r.cookMin <= 0) problems.push(`${at} bad times`);
    if (!(r.spice >= 0 && r.spice <= 3)) problems.push(`${at} bad spice`);
    if (!Array.isArray(r.ingredientGroups) || !r.ingredientGroups.length) problems.push(`${at} no ingredients`);
    for (const g of r.ingredientGroups || []) {
      if (!g.title || !Array.isArray(g.items) || !g.items.length) problems.push(`${at} bad ingredient group`);
      for (const it of g.items || []) {
        if (!Array.isArray(it) || it.length < 3) problems.push(`${at} bad ingredient item ${JSON.stringify(it)}`);
        else if (it[0] !== null && typeof it[0] !== 'number') problems.push(`${at} qty not number/null: ${JSON.stringify(it)}`);
        if (it[0] !== null && !it[1]) problems.push(`${at} unit missing for ${JSON.stringify(it)}`);
      }
    }
    if (!Array.isArray(r.steps) || r.steps.length < 4) problems.push(`${at} fewer than 4 steps`);
    for (const s of r.steps || []) {
      if (!s.text) problems.push(`${at} step without text`);
      if (s.timer != null && !(s.timer > 0)) problems.push(`${at} bad timer`);
    }
    if (!Array.isArray(r.tips) || r.tips.length < 2) problems.push(`${at} fewer than 2 tips`);
    if (!Array.isArray(r.pairings) || r.pairings.length < 2) problems.push(`${at} pairings missing`);
    if (!RECIPE_THEMES[r.slug] || !THEMES[RECIPE_THEMES[r.slug]]) problems.push(`${at} no theme`);
  }
  for (const r of recipes) {
    for (const p of r.pairings || []) if (!slugs.has(p)) problems.push(`[${r.slug}] unknown pairing ${p}`);
    if (r.wedding && !r.weddingNote) problems.push(`[${r.slug}] wedding recipe needs weddingNote`);
  }
  if (problems.length) fail(`data problems:\n  - ${problems.join('\n  - ')}`);
}

async function main() {
  const credits = readJson('data/credits.json');
  const { QUOTES } = await import(new URL('../data/recipes/quotes.mjs', import.meta.url));

  let recipes = [];
  for (const file of RECIPE_FILES) {
    const mod = await import(new URL(`../data/recipes/${file}`, import.meta.url));
    recipes.push(...mod.default);
  }
  validate(recipes);

  // Enrich each recipe with theme, categories, verse, gallery and index.
  recipes = recipes.map((r, index) => {
    const theme = RECIPE_THEMES[r.slug];
    const cat = CATEGORIES.find((c) => c.id === r.category);
    const gallery = credits
      .filter((c) => c.slug === r.slug)
      .sort((a, b) => a.index - b.index)
      .map((c) => ({ src: `assets/images/recipes/${c.slug}-${c.index}.jpg`, caption: c.caption, credit: c }));
    if (gallery.length !== 3) fail(`${r.slug} has ${gallery.length} gallery images (expected 3)`);
    for (const g of gallery) {
      if (!fs.existsSync(path.join(ROOT, g.src))) fail(`${r.slug} missing image file ${g.src}`);
    }
    if (!QUOTES[r.slug]) fail(`${r.slug} has no quote/verse`);
    if (!QUOTES[r.slug].bn || !QUOTES[r.slug].en || !QUOTES[r.slug].by) fail(`${r.slug} quote incomplete`);
    return {
      ...r,
      index,
      categoryLabel: cat.label,
      categoryShort: cat.short,
      categoryBn: cat.bn,
      theme,
      themeMeta: THEMES[theme],
      quote: QUOTES[r.slug],
      gallery,
    };
  });

  if (recipes.filter((r) => r.wedding).length !== 14) fail('expected 14 wedding-tagged recipes');
  if (new Set(recipes.map((r) => r.theme)).size !== Object.keys(THEMES).length) {
    console.warn('! Note: not every theme is used by a recipe.');
  }
  if (credits.length !== recipes.length * 3) fail(`credits ${credits.length} != ${recipes.length * 3}`);

  const randomSlug = () => recipes[Math.floor(Math.random() * recipes.length)].slug;

  // ---------- Home ----------
  const home = renderHome(recipes);
  const homeHtml = layout({
    title: SITE.name,
    description: SITE.description,
    canonicalPath: '',
    page: 'home',
    content: home.content,
    extraHead: home.extraHead,
    randomSlug: randomSlug(),
  });
  const homeBytes = write('index.html', homeHtml);

  // ---------- Biye Bari ----------
  const biye = renderBiye(recipes);
  const biyeHtml = layout({
    title: 'Biye Bari Feast — Bengali Wedding Recipes & Menu Planner',
    description: 'The ten Biye Bari Specials and four more wedding-table favourites, with a course-by-course guide and an interactive Bengali wedding menu builder.',
    canonicalPath: 'biye-bari.html',
    page: 'biye',
    bodyClass: biye.bodyClass,
    content: biye.content,
    randomSlug: 'kosha-mangsho',
  });
  const biyeBytes = write('biye-bari.html', biyeHtml);

  // ---------- Recipe pages ----------
  let recipeBytes = 0;
  for (const r of recipes) {
    const rendered = renderRecipe(r, recipes);
    const html = layout({
      title: rendered.title,
      description: rendered.description,
      prefix: '../',
      page: 'recipes',
      bodyClass: `${rendered.bodyClass} theme-${r.theme}`,
      bodyAttrs: rendered.bodyAttrs,
      content: rendered.content,
      canonicalPath: rendered.canonicalPath,
      ogImage: rendered.ogImage,
      randomSlug: randomSlug(),
    });
    recipeBytes += write(`recipes/${r.slug}.html`, html);
  }

  // ---------- Credits & 404 ----------
  const creditsPage = renderCredits({ recipes, credits });
  const creditsHtml = layout({
    title: creditsPage.title,
    description: creditsPage.description,
    canonicalPath: creditsPage.canonicalPath,
    page: 'credits',
    content: creditsPage.content,
    randomSlug: randomSlug(),
  });
  const creditsBytes = write('credits.html', creditsHtml);

  const notFound = render404(recipes);
  const notFoundHtml = layout({
    title: notFound.title,
    description: notFound.description,
    canonicalPath: notFound.canonicalPath,
    page: 'notfound',
    bodyClass: 'notfound-page',
    content: notFound.content,
    extraHead: notFound.extraHead,
    randomSlug: randomSlug(),
  });
  const notFoundBytes = write('404.html', notFoundHtml);

  // ---------- Extras: .nojekyll, robots, sitemap ----------
  write('.nojekyll', '');
  write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.baseUrl}sitemap.xml\n`);
  const urls = [
    ['', '1.0'], ['biye-bari.html', '0.9'], ['credits.html', '0.3'],
    ...recipes.map((r) => [`recipes/${r.slug}.html`, '0.8']),
  ];
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, p]) => `  <url><loc>${SITE.baseUrl}${u}</loc><changefreq>monthly</changefreq><priority>${p}</priority></url>`).join('\n')}\n</urlset>\n`;
  write('sitemap.xml', sitemap);

  console.log(`\n✓ Built ${SITE.name}`);
  console.log(`  index.html        ${String(homeBytes).padStart(7)} bytes`);
  console.log(`  biye-bari.html    ${String(biyeBytes).padStart(7)} bytes`);
  console.log(`  credits.html      ${String(creditsBytes).padStart(7)} bytes`);
  console.log(`  404.html          ${String(notFoundBytes).padStart(7)} bytes`);
  console.log(`  recipes/*.html    ${String(recipeBytes).padStart(7)} bytes across ${recipes.length} pages`);
  console.log(`  images            ${credits.length} photos · ${recipes.filter((r) => r.wedding).length} wedding dishes · ${new Set(recipes.map((r) => r.theme)).size} visual themes`);
  console.log('  Run a local server (e.g. python -m http.server 8080) and open http://localhost:8080/\n');
}

main().catch((err) => fail(err?.stack || String(err)));
