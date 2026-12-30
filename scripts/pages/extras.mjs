// Credits and 404 pages.
import { SITE, PAGE_QUOTES } from '../config.mjs';
import { esc, icon, quoteCard, recipeCard, formatMinutes } from '../render.mjs';

export function renderCredits(energized) {
  const { recipes, credits } = energized;
  const bySlug = Object.fromEntries(recipes.map((r) => [r.slug, r]));
  const grouped = new Map();
  for (const c of credits) {
    if (!grouped.has(c.slug)) grouped.set(c.slug, []);
    grouped.get(c.slug).push(c);
  }
  const withPhotos = recipes.filter((r) => grouped.has(r.slug));
  const groupCount = withPhotos.length;
  const groups = withPhotos
    .map((r) => {
      const rows = grouped
        .get(r.slug)
        .sort((a, b) => a.index - b.index)
        .map((c) => {
          const search = [r.title, r.bengali, c.caption, c.title, c.author, c.license, c.slug].join(' ').toLowerCase();
          return `<li class="credit-row" data-credit-row data-search="${esc(search)}">
            <a class="credit-thumb" href="assets/images/recipes/${esc(c.slug)}-${c.index}.jpg" target="_blank" rel="noopener"><img src="assets/images/recipes/${esc(c.slug)}-${c.index}.jpg" alt="${esc(c.caption)}" width="1200" height="900" loading="lazy"><span>0${c.index}</span></a>
            <div class="credit-info">
              <p class="credit-caption">“${esc(c.caption)}”</p>
              <p class="credit-file"><a href="${esc(c.sourceUrl)}" target="_blank" rel="noopener">${esc(c.title.replace(/^File:/, ''))} ${icon('external')}</a></p>
              <p class="credit-by">by <strong>${esc(c.author || 'Wikimedia Commons contributor')}</strong> · <a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener license">${esc(c.license)}</a></p>
            </div>
          </li>`;
        })
        .join('');
      return `<section class="credit-group" data-credit-group data-slug="${esc(r.slug)}">
        <div class="credit-group-head">
          <a class="credit-group-title" href="recipes/${r.slug}.html"><span>${esc(r.title)}</span><em lang="bn">${esc(r.bengali)}</em></a>
          <a class="text-link" href="recipes/${r.slug}.html">Open recipe ${icon('arrowRight')}</a>
        </div>
        <ul class="credit-list">${rows}</ul>
      </section>`;
    })
    .join('');

  const content = `
  <section class="page-hero page-hero--credits">
    <div class="page-hero-decor" aria-hidden="true">${icon('heart')}${icon('lotus')}${icon('sparkle')}</div>
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">${icon('home')} Home</a><span aria-hidden="true">/</span><span aria-current="page">Credits</span></nav>
      <div class="page-hero-grid">
        <div class="page-hero-copy">
          <p class="eyebrow">${icon('heart')} With gratitude</p>
          <h1>Photo credits <em>&amp; thanks</em>.</h1>
          <p class="page-hero-lead">The recipes and words on this site belong to Kamalini's Ranna Ghor. The photographs do not — they were generously shared by Wikimedia Commons contributors under open licences. Every picture is credited below with its original title, author, licence and source link.</p>
          <ul class="page-hero-stats">
            <li><strong>${credits.length}</strong><span>photographs</span></li>
            <li><strong>${groupCount}</strong><span>recipes pictured</span></li>
            <li><strong>${new Set(credits.map((c) => c.author)).size}</strong><span>contributors</span></li>
          </ul>
        </div>
        <div class="page-hero-quote">${quoteCard(PAGE_QUOTES.credits, 'quote-card--recipe')}</div>
      </div>
    </div>
  </section>

  <section class="section credits-section">
    <div class="container">
      <div class="credits-toolbar">
        <label class="search-box" for="creditSearch">
          ${icon('search')}
          <span class="sr-only">Search credits</span>
          <input id="creditSearch" type="search" placeholder="Filter by dish, photographer or licence…" autocomplete="off" spellcheck="false">
        </label>
        <p id="creditCount" aria-live="polite">Showing all ${credits.length} photographs across ${groupCount} recipes</p>
      </div>
      <p class="credits-note">${icon('sparkle')} <span>How the photos were prepared: each was downloaded from Wikimedia Commons, gently centre-cropped to a 4:3 frame and saved as a 1200 × 900 JPEG for quick mobile loading. No photograph is claimed as our own, and each remains under the licence shown beside it.</span></p>
      <div class="credit-groups" id="creditGroups">${groups}</div>
      <div class="empty-state" id="creditEmpty" hidden>
        <span class="empty-icon">${icon('search')}</span>
        <h3>No photograph matches that search</h3>
        <p>Try a dish name, a contributor's name, or a licence such as “CC BY-SA 4.0”.</p>
        <button class="btn btn-primary" type="button" id="creditClear">Show all credits ${icon('arrowRight')}</button>
      </div>
    </div>
  </section>
  `;

  return {
    content,
    title: 'Photo credits & licences',
    description: `Photograph credits, authors and open licences for the ${credits.length} images on Kamalini's Ranna Ghor.`,
    canonicalPath: 'credits.html',
    randomSlug: 'kosha-mangsho',
  };
}

export function render404(recipes) {
  const picks = ['bhapa-doi', 'jhalmuri', 'gondhoraj-sharbat'].map((s) => recipes.find((r) => r.slug === s)).filter(Boolean);
  const content = `
  <section class="notfound">
    <div class="notfound-decor" aria-hidden="true"><span>৪০৪</span></div>
    <div class="container notfound-grid">
      <div class="notfound-copy">
        <p class="eyebrow">${icon('sparkle')} 404 · Dish not found</p>
        <h1>This page has <em>wandered off</em> the thali.</h1>
        <p class="notfound-bn" lang="bn">উৎসবের ভিড়ে হারিয়ে গেল পৃষ্ঠাটি।</p>
        <p>Maybe the link was typed with a little too much chilli in it. The kitchen is still very much open — head back home, explore the wedding feast, or let us choose something delicious for you.</p>
        ${quoteCard(PAGE_QUOTES.notFound, 'quote-card--recipe')}
        <div class="notfound-actions">
          <a class="btn btn-primary" href="index.html">${icon('home')} Back to the kitchen</a>
          <a class="btn btn-ghost" href="biye-bari.html">Visit Biye Bari ${icon('sparkle')}</a>
          <a class="btn btn-ghost" href="index.html#recipes">Browse all ${recipes.length} recipes ${icon('arrowRight')}</a>
        </div>
      </div>
      <div class="notfound-art" aria-hidden="true">
        <figure class="notfound-photo notfound-photo--1"><img src="assets/images/recipes/bhapa-doi-1.jpg" alt="" width="1200" height="900"></figure>
        <figure class="notfound-photo notfound-photo--2"><img src="assets/images/recipes/jhalmuri-1.jpg" alt="" width="1200" height="900"></figure>
        <figure class="notfound-photo notfound-photo--3"><img src="assets/images/recipes/gondhoraj-sharbat-1.jpg" alt="" width="1200" height="900"></figure>
        <span class="notfound-stamp" lang="bn">উফ!</span>
      </div>
    </div>
  </section>
  <section class="section notfound-picks">
    <div class="container">
      <header class="sec-head sec-head--center">
        <p class="eyebrow">${icon('utensils')} While you are here</p>
        <h2>Three good places to <em>start again</em>.</h2>
      </header>
      <div class="pairing-grid pairing-grid--three">${picks.map((r) => recipeCard(r, '', { compact: true, reveal: false })).join('')}</div>
    </div>
  </section>
  `;
  return {
    content,
    title: 'Page not found (404)',
    description: 'This page could not be found. Return to Kamalini\'s Ranna Ghor to browse traditional Bengali recipes.',
    canonicalPath: '404.html',
    extraHead: '<meta name="robots" content="noindex">',
    randomSlug: 'kosha-mangsho',
  };
}
