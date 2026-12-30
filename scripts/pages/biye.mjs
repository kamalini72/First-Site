// Biye Bari page: wedding feast showcase, course timeline, 10 specials, extras and menu builder.
import { PAGE_QUOTES, WEDDING_EXTRAS } from '../config.mjs';
import { esc, icon, quoteCard, recipeCard, jsonForScript, clientRecipe, sealSvg, formatMinutes, totalTime } from '../render.mjs';

const MENU_GROUPS = [
  { id: 'starters', label: 'শুরু · Starters' },
  { id: 'breads', label: 'লুচি-ডাল · Breads & dal' },
  { id: 'rice', label: 'পোলাও-ভাত · Rice & pulao' },
  { id: 'mains', label: 'মূল পদ · Mains' },
  { id: 'sweets', label: 'মিষ্টি · Sweets' },
];

function menuGroupOf(r) {
  if (r.course === 'Dessert') return 'sweets';
  if (r.course === 'Starter') return 'starters';
  if (r.course === 'Dals' || r.course === 'Breads') return 'breads';
  if (r.course === 'Rice') return 'rice';
  return 'mains';
}

const DEFAULT_MENU = ['luchi', 'cholar-dal', 'basanti-pulao', 'kosha-mangsho', 'chingri-malai-curry', 'chhanar-dalna', 'rajbhog', 'bhapa-doi'];

const COURSES = [
  {
    num: '01',
    time: 'Morning',
    title: 'Jolkhabar — the wedding breakfast',
    bn: 'জলখাবার',
    text: 'Before the rituals begin, the house wakes to luchi frying in a giant kadai, thick cholar dal with coconut and raisins, and begun bhaja straight from the pan.',
    links: ['luchi', 'cholar-dal', 'begun-bhaja'],
    icon: 'sun',
  },
  {
    num: '02',
    time: 'Starters',
    title: 'The curtain-raisers',
    bn: 'শুরুর পদ',
    text: 'Parcels of bhetki paturi are steamed in banana leaf and opened at the table, so the first thing guests meet is the perfume of mustard and coconut.',
    links: ['bhetki-paturi'],
    icon: 'leaf',
  },
  {
    num: '03',
    time: 'The main feast',
    title: 'The mains — kosha, korma and creamy curries',
    bn: 'মূল পদ',
    text: 'This is the heart of the biye bari plate: slow-simmered kosha mangsho, pale and fragrant chicken rezala, chingri malai curry and morog polao, with a niramish dalna for the veg side.',
    links: ['kosha-mangsho', 'chicken-rezala', 'chingri-malai-curry', 'dhakaiya-morog-polao', 'chhanar-dalna'],
    icon: 'steam',
  },
  {
    num: '04',
    time: 'Rice & breads',
    title: 'Pulao, biryani and the eternal luchi',
    bn: 'পোলাও-ভাত',
    text: 'Basanti pulao glows yellow with saffron and raisins; Kolkata mutton biryani arrives with its famous aloo and egg. And there is always more luchi, because someone always asks.',
    links: ['basanti-pulao', 'kolkata-mutton-biryani', 'luchi'],
    icon: 'sun',
  },
  {
    num: '05',
    time: 'The sweet finish',
    title: 'Mishti — the last, best course',
    bn: 'মিষ্টি',
    text: 'Rajbhog soaked in rose syrup, bhapa doi chilled in clay pots, or a warm bowl of payesh. No one leaves a Bengali wedding without something sweet on the way out.',
    links: ['rajbhog', 'bhapa-doi', 'mishti-doi', 'payesh'],
    icon: 'bloom',
  },
];

const WISDOM = [
  { icon: 'clock', title: 'Cook the dal a day ahead', text: 'Cholar dal thickens and deepens overnight. Make it the day before, thin it with a splash of hot water and finish with ghee just before serving.' },
  { icon: 'users', title: 'Luchi is a live performance', text: 'Fry luchi close to serving time and keep them warm in a covered casserole lined with a napkin. They are never as good cold.' },
  { icon: 'timer', title: 'Dum is patience, not heat', text: 'For biryani and morog polao, put a heavy tawa under the handi and keep the flame at its lowest. The steam does the cooking.' },
  { icon: 'heart', title: 'Balance the plate', text: 'A wedding menu needs contrast: one fiery dish, one creamy one, one sweetish pulao, something tangy, and a cool sweet at the end. Our menu builder starts with that balance.' },
];

export function renderBiye(recipes) {
  const bySlug = Object.fromEntries(recipes.map((r) => [r.slug, r]));
  const biyeSpecials = recipes.filter((r) => r.category === 'biye');
  const weddingRecipes = recipes.filter((r) => r.wedding);
  const extras = WEDDING_EXTRAS.map((slug) => bySlug[slug]).filter(Boolean);

  const heroImages = ['kosha-mangsho', 'basanti-pulao', 'rajbhog', 'chingri-malai-curry'].map((s) => bySlug[s]);
  const hero = heroImages[0];

  const tickerItems = weddingRecipes
    .map((r) => `<span class="ticker-item">${esc(r.title)} <b lang="bn">${esc(r.bengali)}</b> <i class="ticker-star" aria-hidden="true">✦</i></span>`)
    .join('');

  const courseCards = COURSES.map((c) => {
    const links = c.links.map((s) => bySlug[s]).filter(Boolean).map((r) => `<a class="course-link" href="recipes/${r.slug}.html"><img src="assets/images/recipes/${r.slug}-1.jpg" alt="" width="80" height="80" loading="lazy"><span>${esc(r.title)}</span></a>`).join('');
    return `<article class="course-card reveal">
      <div class="course-head">
        <span class="course-num">${c.num}</span>
        <span class="course-icon">${icon(c.icon)}</span>
        <span class="course-time">${esc(c.time)}</span>
      </div>
      <p class="course-bn" lang="bn">${esc(c.bn)}</p>
      <h3>${esc(c.title)}</h3>
      <p>${esc(c.text)}</p>
      <div class="course-links">${links}</div>
    </article>`;
  }).join('');

  const specialCards = biyeSpecials.map((r) => recipeCard(r, '')).join('');
  const extraCards = extras.map((r) => recipeCard(r, '', { compact: true })).join('');

  const pickerItems = weddingRecipes
    .map((r) => {
      const checked = DEFAULT_MENU.includes(r.slug) ? ' checked' : '';
      return `<label class="menu-dish" data-menu-dish="${esc(r.slug)}">
        <input type="checkbox" value="${esc(r.slug)}"${checked}>
        <span class="menu-dish-check" aria-hidden="true">${icon('check')}</span>
        <img src="assets/images/recipes/${r.slug}-1.jpg" alt="" width="120" height="120" loading="lazy">
        <span class="menu-dish-info"><strong>${esc(r.title)}</strong><small>${esc(r.categoryShort)} · ${formatMinutes(totalTime(r))}${r.wedding && r.category !== 'biye' ? ' · wedding extra' : ''}</small></span>
      </label>`;
    })
    .join('');

  const clientWedding = weddingRecipes.map((r) => ({
    ...clientRecipe(r),
    menuGroup: menuGroupOf(r),
    weddingNote: r.weddingNote || '',
  }));

  const content = `
  <section class="biye-hero">
    <div class="biye-hero-pattern" aria-hidden="true"></div>
    <div class="container biye-hero-grid">
      <div class="biye-hero-copy">
        <p class="eyebrow eyebrow--gold">${icon('sparkle')} বিয়েবাড়ির রান্নাঘর <span class="eyebrow-dot">·</span> The wedding kitchen</p>
        <h1>The <em>Biye Bari</em> feast.</h1>
        <p class="biye-hero-bn" lang="bn">বিয়ে বাড়ির ঢাক-ঢোল, আর রসনায় বাংলার স্বাদ।</p>
        <p class="biye-hero-lead">A Bengali wedding is measured in many things, but mostly in courses. Luchi that must puff, dal thick with coconut, rice perfumed with saffron and ghee, a great brass bowl of kosha mangsho, and a sweet that sends everyone home happy. Here are the ten Biye Bari Specials, four more wedding-table favourites, and a menu builder to plan your own feast.</p>
        <ul class="biye-stats">
          <li><strong>${biyeSpecials.length}</strong><span>Biye Bari specials</span></li>
          <li><strong>${weddingRecipes.length}</strong><span>wedding-tagged dishes</span></li>
          <li><strong>5</strong><span>courses to plan</span></li>
        </ul>
        <div class="biye-hero-cta">
          <a class="btn btn-gold" href="#menuBuilder">Build your wedding menu ${icon('arrowRight')}</a>
          <a class="btn btn-outline-light" href="#specials">See the 10 specials ${icon('sparkle')}</a>
        </div>
      </div>
      <div class="biye-hero-art">
        <div class="biye-collage">
          <figure class="biye-photo biye-photo--main"><img src="assets/images/recipes/${hero.slug}-1.jpg" alt="${esc(hero.title)}" width="1200" height="900" fetchpriority="high"></figure>
          <figure class="biye-photo biye-photo--tr"><img src="assets/images/recipes/${heroImages[1].slug}-1.jpg" alt="${esc(heroImages[1].title)}" width="1200" height="900"></figure>
          <figure class="biye-photo biye-photo--br"><img src="assets/images/recipes/${heroImages[2].slug}-1.jpg" alt="${esc(heroImages[2].title)}" width="1200" height="900"></figure>
          <figure class="biye-photo biye-photo--bl"><img src="assets/images/recipes/${heroImages[3].slug}-1.jpg" alt="${esc(heroImages[3].title)}" width="1200" height="900"></figure>
          <div class="biye-seal" aria-hidden="true">${sealSvg()}</div>
          <span class="biye-stamp" lang="bn">শুভ বিবাহ</span>
        </div>
      </div>
    </div>
    <div class="container biye-hero-quote">
      ${quoteCard(PAGE_QUOTES.biye, 'quote-card--onDark')}
    </div>
  </section>

  <div class="ticker ticker--gold" role="presentation">
    <div class="ticker-track">${tickerItems}${tickerItems.replace(/class="ticker-item"/g, 'class="ticker-item" aria-hidden="true"')}</div>
  </div>

  <section class="section biye-courses" id="courses">
    <div class="container">
      <header class="sec-head reveal">
        <div>
          <p class="eyebrow">${icon('utensils')} Course by course</p>
          <h2>A wedding feast, <em>from morning luchi to midnight mishti</em>.</h2>
        </div>
        <p class="sec-sub">Every Bengali wedding has its own rhythm, but the arc is always the same: something fried and warm to begin, something steamed and fragrant, a main course built for rice, and a sweet finish. Open any dish below to jump straight to its recipe.</p>
      </header>
      <div class="course-grid">${courseCards}</div>
    </div>
  </section>

  <section class="section biye-specials" id="specials">
    <div class="container">
      <header class="sec-head sec-head--center reveal">
        <p class="eyebrow">${icon('sparkle')} The main event</p>
        <h2>The ${biyeSpecials.length} <em>Biye Bari Specials</em></h2>
        <p class="sec-sub">Ten dishes that define the Bengali wedding table — with home-sized recipes, step-by-step method, servings that scale and a Bengali verse for each.</p>
      </header>
      <div class="recipe-grid recipe-grid--biye">${specialCards}</div>
    </div>
  </section>

  <section class="biye-extras">
    <div class="biye-extras-pattern" aria-hidden="true"></div>
    <div class="container">
      <header class="sec-head sec-head--center sec-head--light reveal">
        <p class="eyebrow eyebrow--gold">${icon('sparkle')} Also on the wedding table</p>
        <h2>Four more <em>wedding-table favourites</em></h2>
        <p class="sec-sub">Not in the inner circle of ten, but no Bengali wedding spread feels complete without them.</p>
      </header>
      <div class="recipe-grid recipe-grid--four">${extraCards}</div>
    </div>
  </section>

  <section class="section menu-builder" id="menuBuilder">
    <div class="container">
      <header class="sec-head sec-head--center reveal">
        <p class="eyebrow">${icon('gift')} Wedding menu builder</p>
        <h2>Plan your own <em>biye bari menu</em>.</h2>
        <p class="sec-sub">Choose the dishes, set the guest count, and watch your menu turn into a little invitation card. Copy it into your notes or print it for the family group chat.</p>
      </header>
      <div class="menu-builder-grid">
        <div class="menu-picker-col reveal">
          <div class="guest-panel">
            <div class="guest-copy">
              <p class="panel-label">How many guests?</p>
              <p class="guest-note">A number for your menu card. Recipes scale individually on each dish page.</p>
            </div>
            <div class="guest-controls">
              <button class="round-btn" type="button" id="guestMinus" aria-label="Remove 50 guests">${icon('minus')}</button>
              <output class="guest-output" id="guestCount" for="guestRange">200</output>
              <button class="round-btn" type="button" id="guestPlus" aria-label="Add 50 guests">${icon('plus')}</button>
            </div>
            <input class="guest-range" type="range" id="guestRange" min="50" max="1000" step="50" value="200" aria-label="Number of wedding guests">
            <div class="guest-scale"><span>50</span><span>500</span><span>1000</span></div>
          </div>

          <div class="menu-picker-head">
            <div>
              <p class="panel-label">Pick your dishes <span class="muted" id="menuPickCount">(8 chosen)</span></p>
              <p class="guest-note">Tap a dish to add or remove it from your card. The 14 wedding-tagged recipes are all here.</p>
            </div>
            <div class="menu-picker-actions">
              <button class="text-link text-link--dark" type="button" id="menuSurprise">${icon('sparkle')} Surprise me</button>
              <button class="text-link text-link--dark" type="button" id="menuClear">${icon('reset')} Clear</button>
            </div>
          </div>
          <div class="menu-dish-grid" id="menuDishGrid">${pickerItems}</div>
          <p class="menu-hint">${icon('leaf')} Tip: a balanced feast usually has 1–2 breads or rice dishes, 2–3 mains (at least one veg), a starter, and 1–2 sweets.</p>
        </div>

        <div class="menu-card-col reveal">
          <div class="menu-card" id="menuCard" aria-live="polite">
            <div class="menu-card-border">
              <p class="menu-card-bn" lang="bn">শুভ বিবাহ</p>
              <p class="menu-card-kicker">BIYE BARI MENU</p>
              <h3 class="menu-card-title" id="menuCardTitle">For 200 guests</h3>
              <p class="menu-card-sub" id="menuCardSub">${DEFAULT_MENU.length} dishes · ${formatMinutes(DEFAULT_MENU.reduce((s, slug) => s + totalTime(bySlug[slug]), 0))} of kitchen time</p>
              <div class="menu-card-rule" aria-hidden="true">${icon('lotus')}</div>
              <div class="menu-card-groups" id="menuCardGroups"></div>
              <p class="menu-card-note" id="menuCardNote">A grand feast — cook in batches and keep the steam rolling.</p>
              <div class="menu-card-foot">
                <span>${icon('sparkle')} Kamalini's Ranna Ghor</span>
                <span lang="bn">কমলিনীর রান্নাঘর</span>
              </div>
            </div>
          </div>
          <div class="menu-card-actions">
            <button class="btn btn-primary" type="button" id="menuCopy">${icon('copy')} Copy menu</button>
            <button class="btn btn-ghost" type="button" id="menuPrint">${icon('print')} Print card</button>
          </div>
          <p class="menu-card-fineprint">Printing works best in landscape or portrait A4. Your menu lives only on this page — copy it to keep it.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section biye-wisdom">
    <div class="container">
      <header class="sec-head sec-head--center reveal">
        <p class="eyebrow">${icon('chef')} From the wedding kitchen</p>
        <h2>Four things <em>biye bari cooks</em> know.</h2>
      </header>
      <div class="wisdom-grid">
        ${WISDOM.map((w, i) => `<article class="wisdom-card reveal" style="--i:${i}">
          <span class="wisdom-icon">${icon(w.icon)}</span>
          <h3>${esc(w.title)}</h3>
          <p>${esc(w.text)}</p>
        </article>`).join('')}
      </div>
      <div class="biye-bottom-cta reveal">
        <p class="eyebrow eyebrow--gold">${icon('sparkle')} Now start cooking</p>
        <h2>Pick a dish. <em>Light the stove.</em></h2>
        <div class="biye-bottom-actions">
          <a class="btn btn-gold" href="index.html#recipes">Browse all ${recipes.length} recipes ${icon('arrowRight')}</a>
          <a class="btn btn-outline-light" href="index.html#thali">Build a thali instead</a>
        </div>
      </div>
    </div>
  </section>

  <script type="application/json" id="wedding-data">${jsonForScript({ dishes: clientWedding, groups: MENU_GROUPS, defaults: DEFAULT_MENU })}</script>
  `;

  return { content, extraHead: '', bodyClass: 'biye-page' };
}
