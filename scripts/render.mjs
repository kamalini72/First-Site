// Shared HTML helpers: icons, layout shell, cards and quote blocks.
import { SITE, CATEGORIES, PAGE_QUOTES, THEMES } from './config.mjs';

export const esc = (value = '') =>
  String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

export const jsonForScript = (value) =>
  JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

const ICONS = {
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2v5.2l3.3 2"/>',
  users: '<path d="M16 19.5V18a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1.5"/><circle cx="9.5" cy="7.5" r="3.2"/><path d="M17 11.5a3.3 3.3 0 0 0 0-6.4M21 19.5V18a4 4 0 0 0-3-3.8"/>',
  flame: '<path d="M12 3c2 3.5 5 5.4 5 9a5 5 0 0 1-10 0c0-2 1-3.4 2.2-4.8.3 1.3.9 2.1 1.8 2.6C11.4 7.6 10.8 5.2 12 3Z"/>',
  leaf: '<path d="M5 19c0-8 5-14 14-14 0 9-5 14-14 14Z"/><path d="M5 19c3-5 6.5-8.5 11-11"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  share: '<circle cx="6" cy="12" r="2.3"/><circle cx="17.5" cy="6" r="2.3"/><circle cx="17.5" cy="18" r="2.3"/><path d="m8 11 7.5-4M8 13l7.5 4"/>',
  print: '<path d="M7 9V4h10v5M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>',
  play: '<path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14"/>',
  reset: '<path d="M4.5 12a7.5 7.5 0 1 1 2.2 5.3"/><path d="M4 6v6h6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  sparkle: '<path d="M11 3l1.8 5.4L18 10l-5.2 1.6L11 17l-1.8-5.4L5 10l5.2-1.6L11 3Z"/><path d="M19 15.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.7M9 3h6M12 3v2"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  chef: '<path d="M7 20.5h10M8 20.5v-7.2A5 5 0 0 1 6.2 8a4 4 0 0 1 7-2.4A4 4 0 0 1 20 8a5 5 0 0 1-1.8 5.3v7.2"/><path d="M8 15.5h8"/>',
  chevronLeft: '<path d="m14.5 6-6 6 6 6"/>',
  chevronRight: '<path d="m9.5 6 6 6-6 6"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  utensils: '<path d="M6 3v7a2.5 2.5 0 0 0 5 0V3M8.5 3v18M17.5 3c-1.7 1.2-2.5 3-2.5 5.2 0 1.6.8 2.8 2.5 3.3V21"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M12 9v11M4 13h16M12 9c-2-4-6-4-6-1.5S9 9 12 9Zm0 0c2-4 6-4 6-1.5S15 9 12 9Z"/>',
  // Motifs (larger, decorative)
  steam: '<path d="M8 3.5c-1.7 2.2 1.7 3.6 0 6s1.7 3.8 0 6M12 2.5c-1.7 2.2 1.7 3.6 0 6s1.7 3.8 0 6M16 3.5c-1.7 2.2 1.7 3.6 0 6s1.7 3.8 0 6"/><path d="M6 19.5h12"/>',
  sun: '<circle cx="12" cy="12" r="4.6"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
  palm: '<path d="M12 21c0-6 .7-10 3-14M12 21c0-5-.5-8.5-2.5-12"/><path d="M15 7c-2-2.2-5-1.2-6.5 1M15 7c.5-3 3.4-4.2 6-2.6M15 7c2.4-1 4.8.3 5.4 2.6M9.5 9C6.6 7.8 3.9 9.3 3.5 12M9.5 9c-2.6-.8-4.8.4-5.8 2.6"/><path d="M19 21h-9"/>',
  wave: '<path d="M2.5 8c2-2 4-2 6 0s4 2 6 0 4-2 7 0M2.5 13c2-2 4-2 6 0s4 2 6 0 4-2 7 0M2.5 18c2-2 4-2 6 0s4 2 6 0 4-2 7 0"/>',
  leaf: '<path d="M4.5 19.5c0-9 5.5-15 15-15 0 9.5-6 15-15 15Z"/><path d="M4.5 19.5C7.8 14 12 10.4 16.5 7.8M9 15.5l-.5-3.8M12.8 12l-.6-3.8"/>',
  bloom: '<circle cx="12" cy="7" r="3"/><circle cx="17.2" cy="10.8" r="3"/><circle cx="15.2" cy="17" r="3"/><circle cx="8.8" cy="17" r="3"/><circle cx="6.8" cy="10.8" r="3"/><circle cx="12" cy="12.5" r="2.2"/>',
  lotus: '<path d="M12 20c-4.8 0-8.5-2.6-9.5-6.2 3.3-.3 6.2.8 8.2 2.8M12 20c4.8 0 8.5-2.6 9.5-6.2-3.3-.3-6.2.8-8.2 2.8"/><path d="M12 20c-3.8-2.6-5.5-6.2-5-10.2 2.2 1.2 3.8 3.2 5 6 1.2-2.8 2.8-4.8 5-6 .5 4-1.2 7.6-5 10.2Z"/><path d="M12 20c-1.6-3.2-1.6-6.6 0-9.5 1.6 2.9 1.6 6.3 0 9.5Z"/>',
  snow: '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9 4.2l3 2.6 3-2.6M9 19.8l3-2.6 3 2.6M3.8 11.8l1.2-3.4 3.5-.3M20.2 12.2l-1.2 3.4-3.5.3M4.5 13.5l3.5.3L9.2 17M19.5 10.5l-3.5-.3L15 8.2"/>',
  confetti: '<path d="m4 20 4-11 7 7-11 4Z"/><path d="M13 4c1.8.5 3 1.7 3.5 3.5M17 3c.5.8.8 1.7 1 2.6M18.5 10.5c1.2-.2 2.3.2 3.2 1M17 15.5c1.1.6 1.8 1.5 2.2 2.7"/><circle cx="9.5" cy="5.5" r=".8" fill="currentColor" stroke="none"/>',
  mango: '<path d="M7.5 20c-3-2.8-3.2-8.2.2-11.6 2.6-2.6 6.2-2.6 8.4-.5 2.2-1 4.4-.7 5.4.7-1.2 1-2.6 1-4 .4 1.5 4.4-1 10.2-6.2 11-1.5.2-2.8-.2-3.8 0Z"/><path d="M12.5 8c.4-2.5 2.2-4.3 4.8-4.8"/>',
  citrus: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="7.3"/><path d="M12 4.7v14.6M4.7 12h14.6M6.8 6.8l10.4 10.4M17.2 6.8 6.8 17.2"/>',
};

export function icon(name, cls = '') {
  return `<svg class="ic${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.sparkle}</svg>`;
}

export const motif = (themeKey) => icon(THEMES[themeKey]?.motif || 'sparkle', 'ic-motif');

export const LOGO_SVG = `<svg class="brand-svg" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
  <circle cx="24" cy="24" r="23" fill="var(--maroon)"/>
  <circle cx="24" cy="24" r="20.3" fill="none" stroke="var(--turmeric)" stroke-width=".8" stroke-dasharray="1.3 2.7" stroke-linecap="round"/>
  <path d="M13 25h22c-.4 7.4-4.4 11.6-11 11.6S13.4 32.4 13 25Z" fill="#fff7e7"/>
  <path d="M10.5 25h27" stroke="#fff7e7" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M18 19.2c-1.6-2 1.6-3.3 0-5.6M24 18.6c-1.7-2.2 1.7-3.6 0-6M30 19.2c-1.6-2 1.6-3.3 0-5.6" fill="none" stroke="#f3c35b" stroke-width="1.7" stroke-linecap="round"/>
  <path d="M19.5 29.6c2.8 2.2 6.2 2.2 9 0" fill="none" stroke="var(--maroon)" stroke-width="1.4" stroke-linecap="round"/>
</svg>`;

let sealSeq = 0;
export function sealSvg() {
  const id = `sealCircle${sealSeq++ || ''}`;
  return `<svg class="seal-svg" viewBox="0 0 140 140" aria-hidden="true">
  <defs><path id="${id}" d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0"/></defs>
  <circle cx="70" cy="70" r="68" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 5" opacity=".55"/>
  <circle cx="70" cy="70" r="42" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/>
  <text class="seal-text" fill="currentColor"><textPath href="#${id}" startOffset="0%">TRADITIONAL BENGALI KITCHEN · কমলিনীর রান্নাঘর · </textPath></text>
  <g transform="translate(70 70)" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
    <path d="M-11 4h22c-.5 8-4.5 12-11 12S-10.5 12-11 4Z" fill="currentColor" fill-opacity=".14"/>
    <path d="M-15 4h30M-5 -3c-1.6-2 1.6-3.3 0-5.5M5 -3c-1.6-2 1.6-3.3 0-5.5M0 -2c-1.6-2 1.6-3.3 0-5.5"/>
  </g>
</svg>`;
}

export function spiceInfo(level) {
  return { 0: 'No heat', 1: 'Gentle', 2: 'Medium', 3: 'Fiery' }[level] || 'Gentle';
}

export function spiceMeter(level, cls = '') {
  const dots = [1, 2, 3].map((n) => `<span class="spice-dot${n <= level ? ' is-on' : ''}"></span>`).join('');
  return `<span class="spice-meter ${cls}" role="img" aria-label="Spice level: ${spiceInfo(level)}">${dots}</span>`;
}

export function totalTime(r) {
  return r.prepMin + r.cookMin;
}

export function formatMinutes(mins) {
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h} hr ${m} min` : `${h} hr`;
  }
  return `${mins} min`;
}

export function quoteCard(q, extraClass = '') {
  return `<figure class="quote-card ${extraClass}">
    <span class="quote-mark" aria-hidden="true">“</span>
    <blockquote>
      <p class="quote-bn" lang="bn">${esc(q.bn).replace(/\n/g, '<br>')}</p>
      <p class="quote-en">${esc(q.en)}</p>
    </blockquote>
    <figcaption class="quote-source">${icon('book')}<span><span class="quote-source-label">Source</span> ${esc(q.by)}</span></figcaption>
  </figure>`;
}

export function recipeCard(r, prefix = '', { compact = false, reveal = true } = {}) {
  const img = `${prefix}assets/images/recipes/${r.slug}-1.jpg`;
  const href = `${prefix}recipes/${r.slug}.html`;
  const cls = `r-card${compact ? ' r-card--compact' : ''}${reveal ? ' reveal' : ''}`;
  const searchText = [r.title, r.bengali, r.card, r.region, r.categoryLabel, r.slug.replace(/-/g, ' '), ...r.ingredientGroups.flatMap((g) => g.items.map((i) => i[2]))].join(' ').toLowerCase();
  return `<article class="${cls}" data-slug="${esc(r.slug)}" data-category="${esc(r.category)}" data-diet="${esc(r.diet)}" data-wedding="${r.wedding ? 'true' : 'false'}" data-difficulty="${esc(r.difficulty)}" data-spice="${r.spice}" data-time="${totalTime(r)}" data-search="${esc(searchText)}">
    <div class="r-card-media">
      <a class="r-card-img" href="${href}" tabindex="-1" aria-hidden="true"><img src="${img}" alt="" width="1200" height="900" loading="lazy" decoding="async"></a>
      ${r.wedding ? `<span class="ribbon">${icon('sparkle')} Biye Bari</span>` : ''}
      <button class="fav-btn card-fav" type="button" data-fav="${esc(r.slug)}" aria-pressed="false" aria-label="Save ${esc(r.title)} to favourites">${icon('heart')}</button>
      <span class="r-card-cat">${esc(r.categoryShort)}</span>
      ${compact ? '' : `<span class="r-card-veg${r.diet === 'veg' ? ' is-veg' : ''}">${icon('leaf')} ${r.diet === 'veg' ? 'Veg' : 'Non-veg'}</span>`}
    </div>
    <div class="r-card-body">
      ${compact ? '' : `<div class="r-card-kicker"><span>${esc(r.course)}</span><span class="dot">·</span><span>${esc(r.region)}</span></div>`}
      <h3 class="r-card-title"><a href="${href}">${esc(r.title)}</a></h3>
      <p class="r-card-bn" lang="bn">${esc(r.bengali)}</p>
      <p class="r-card-text">${esc(r.card)}</p>
      <ul class="r-card-meta" aria-label="Recipe facts">
        <li>${icon('clock')} ${formatMinutes(totalTime(r))}</li>
        <li>${icon('flame')} ${spiceInfo(r.spice)}</li>
        <li>${icon('users')} Serves ${r.serves}</li>
      </ul>
      <div class="r-card-foot">
        <span class="r-card-level">${esc(r.difficulty)}</span>
        <span class="r-card-go">Open recipe ${icon('arrowRight')}</span>
      </div>
    </div>
  </article>`;
}

function header(prefix, page, randomSlug) {
  const nav = [
    ['home', `${prefix}index.html`, 'Home'],
    ['biye', `${prefix}biye-bari.html`, 'Biye Bari'],
    ['recipes', `${prefix}index.html#recipes`, 'Recipes'],
    ['surprise', `${prefix}index.html#picker`, 'Surprise me'],
    ['credits', `${prefix}credits.html`, 'Credits'],
  ];
  const links = nav
    .map(([key, href, label]) =>
      key === 'surprise'
        ? `<a href="${href}" data-random-link data-random-base="${prefix}recipes/">${label} ${icon('sparkle')}</a>`
        : `<a href="${href}"${page === key ? ' class="is-active" aria-current="page"' : ''}>${label}</a>`,
    )
    .join('');
  return `<header class="site-header" id="siteHeader">
    <div class="container header-inner">
      <a class="brand" href="${prefix}index.html" aria-label="${esc(SITE.name)} — home">
        ${LOGO_SVG}
        <span class="brand-text">
          <span class="brand-en">Kamalini's <em>Ranna Ghor</em></span>
          <span class="brand-bn" lang="bn">${SITE.bnName}</span>
        </span>
      </a>
      <nav class="site-nav" id="siteNav" aria-label="Primary">${links}</nav>
      <button class="nav-toggle" id="navToggle" type="button" aria-controls="siteNav" aria-expanded="false" aria-label="Open menu">${icon('menu')}</button>
    </div>
  </header>`;
}

function footer(prefix) {
  const catLinks = CATEGORIES.map((c) => `<li><a href="${prefix}index.html?cat=${c.id}#recipes">${esc(c.label)}</a></li>`).join('');
  return `<footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <a class="brand brand--footer" href="${prefix}index.html" aria-label="${esc(SITE.name)} — home">
            ${LOGO_SVG}
            <span class="brand-text">
              <span class="brand-en">Kamalini's <em>Ranna Ghor</em></span>
              <span class="brand-bn" lang="bn">${SITE.bnName}</span>
            </span>
          </a>
          <p>${esc(SITE.tagline)}</p>
          <p class="footer-bn" lang="bn">রান্না হোক ভালোবাসায়, পরিবেশন হোক যত্নে।</p>
        </div>
        <div class="footer-col">
          <h3>Explore</h3>
          <ul>
            <li><a href="${prefix}index.html">Home</a></li>
            <li><a href="${prefix}index.html#recipes">All 38 recipes</a></li>
            <li><a href="${prefix}biye-bari.html">Biye Bari feast</a></li>
            <li><a href="${prefix}biye-bari.html#menuBuilder">Wedding menu builder</a></li>
            <li><a href="${prefix}index.html#picker">What should I cook?</a></li>
          </ul>
        </div>
        <div class="footer-col">
          <h3>Kitchen shelves</h3>
          <ul class="footer-cats">${catLinks}</ul>
        </div>
        <div class="footer-col">
          <h3>A note on pictures</h3>
          <p>Every photograph is used with thanks to its Wikimedia Commons contributor, under the licence noted beside it.</p>
          <p><a class="text-link" href="${prefix}credits.html">Photo credits &amp; licences ${icon('arrowUpRight')}</a></p>
          <p class="footer-small">This is a static, hand-built recipe book. No ads, no tracking, no accounts — favourites and cooked counts stay in your browser.</p>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© ${SITE.year} ${esc(SITE.name)} · Made with স্নেহ (affection) by ${esc(SITE.owner)}.</p>
        <p><a href="#main">Back to top ${icon('arrowUpRight')}</a></p>
      </div>
    </div>
  </footer>`;
}

export function layout({
  title,
  description,
  prefix = '',
  page = 'home',
  bodyClass = '',
  bodyAttrs = '',
  content,
  canonicalPath = '',
  ogImage = 'assets/images/recipes/kosha-mangsho-1.jpg',
  randomSlug = 'kosha-mangsho',
  extraHead = '',
}) {
  const fullTitle = title === SITE.name ? `${SITE.name} — ${SITE.bnName}` : `${title} | ${SITE.name}`;
  const canonical = `${SITE.baseUrl}${canonicalPath}`;
  const ogImageAbs = `${SITE.baseUrl}${ogImage}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="#7b1e24">
  <meta name="color-scheme" content="light">
  <link rel="canonical" href="${esc(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(SITE.name)}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImageAbs)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..900;1,9..144,400..800&family=Hind+Siliguri:wght@300;400;500;600;700&family=Tiro+Bangla:ital@0;1&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${prefix}assets/css/style.css">
  <script>document.documentElement.classList.add('js');</script>
  ${extraHead}
</head>
<body class="${esc(bodyClass)}" data-page="${esc(page)}" data-random-slug="${esc(randomSlug)}" ${bodyAttrs}>
  <a class="skip-link" href="#main">Skip to content</a>
  ${header(prefix, page, randomSlug)}
  <main id="main">
${content}
  </main>
  ${footer(prefix)}
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <script src="${prefix}assets/js/app.js" defer></script>
</body>
</html>
`;
}

export function pageQuote(key) {
  return quoteCard(PAGE_QUOTES[key]);
}

export function clientRecipe(r, prefix = '') {
  return {
    slug: r.slug,
    title: r.title,
    bengali: r.bengali,
    card: r.card,
    category: r.category,
    categoryLabel: r.categoryLabel,
    wedding: !!r.wedding,
    diet: r.diet,
    spice: r.spice,
    spiceLabel: spiceInfo(r.spice),
    difficulty: r.difficulty,
    total: totalTime(r),
    totalLabel: formatMinutes(totalTime(r)),
    serves: r.serves,
    region: r.region,
    course: r.course,
    theme: r.theme,
    image: `${prefix}assets/images/recipes/${r.slug}-1.jpg`,
    url: `${prefix}recipes/${r.slug}.html`,
  };
}
