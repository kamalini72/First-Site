// Home page: hero, recipe roulette, filterable recipe box, biye-bari band, thali generator and story.
import { SITE, CATEGORIES, PAGE_QUOTES } from '../config.mjs';
import { esc, icon, motif, quoteCard, recipeCard, jsonForScript, clientRecipe, sealSvg, formatMinutes, totalTime, spiceInfo } from '../render.mjs';

const TICKER = [
  ['Kosha Mangsho', 'কষা মাংস'],
  ['Shorshe Ilish', 'সর্ষে ইলিশ'],
  ['Basanti Pulao', 'বাসন্তী পোলাও'],
  ['Chingri Malai Curry', 'চিংড়ি মালাই কারি'],
  ['Luchi', 'লুচি'],
  ['Cholar Dal', 'ছোলার ডাল'],
  ['Kolkata Biryani', 'কলকাতা বিরিয়ানি'],
  ['Mishti Doi', 'মিষ্টি দই'],
  ['Patishapta', 'পাটিসাপটা'],
  ['Jhalmuri', 'ঝালমুড়ি'],
  ['Aamer Chutney', 'আমের চাটনি'],
  ['Gondhoraj Sharbat', 'গন্ধরাজ শরবত'],
];

const THALI_GROUPS = [
  { role: 'Rice or bread', slugs: ['basanti-pulao', 'luchi', 'bhoger-khichuri', 'koraishutir-kochuri', 'dhakaiya-morog-polao'] },
  { role: 'Vegetable or dal', slugs: ['shukto', 'aloo-posto', 'dhokar-dalna', 'cholar-dal', 'begun-bhaja', 'aloo-phulkopir-dalna', 'mochar-ghonto', 'chhanar-dalna'] },
  { role: 'Main dish', slugs: ['kosha-mangsho', 'shorshe-ilish', 'chingri-malai-curry', 'doi-maach', 'mangshor-jhol', 'chicken-rezala', 'daab-chingri', 'pabda-jhal'] },
  { role: 'Sweet', slugs: ['mishti-doi', 'rosogolla', 'sandesh', 'payesh', 'bhapa-doi', 'rajbhog'] },
  { role: 'Chutney or drink', slugs: ['aamer-chutney', 'gondhoraj-sharbat'] },
];
const VEG_MAINS = ['chhanar-dalna', 'dhokar-dalna', 'mochar-ghonto', 'aloo-posto', 'shukto', 'aloo-phulkopir-dalna'];

export function renderHome(recipes) {
  const bySlug = Object.fromEntries(recipes.map((r) => [r.slug, r]));
  const catCounts = Object.fromEntries(CATEGORIES.map((c) => [c.id, recipes.filter((r) => r.category === c.id).length]));
  const weddingCount = recipes.filter((r) => r.wedding).length;
  const totalMins = recipes.reduce((sum, r) => sum + totalTime(r), 0);
  const pick = recipes.find((r) => r.slug === 'shorshe-ilish') || recipes[0];

  const tickerItems = (hidden = false) => TICKER.map(([en, bn]) => `<span class="ticker-item"${hidden ? ' aria-hidden="true"' : ''}>${esc(en)} <b lang="bn">${esc(bn)}</b> <i class="ticker-star" aria-hidden="true">✦</i></span>`).join('');

  const catChips = CATEGORIES.map((c) => `<button class="chip" type="button" data-filter-cat="${c.id}" aria-pressed="false">${esc(c.label)} <span class="chip-count">${catCounts[c.id]}</span></button>`).join('');

  const biyeTen = recipes.filter((r) => r.category === 'biye').map((r) => `<li><a href="recipes/${r.slug}.html"><span>${esc(r.title)}</span><b lang="bn">${esc(r.bengali)}</b></a></li>`).join('');

  const initialThali = ['luchi', 'shukto', 'kosha-mangsho', 'mishti-doi', 'aamer-chutney'].map((s) => bySlug[s]);
  const thaliBowlPositions = [1, 2, 5, 4, 3];
  const thaliBowls = initialThali.map((r, i) => `<a class="thali-bowl thali-bowl--${thaliBowlPositions[i]}" href="${clientRecipe(r).url}" data-thali-bowl="${i}" title="${esc(r.title)}"><img src="${clientRecipe(r).image}" alt="${esc(r.title)}" width="600" height="600" loading="lazy"></a>`).join('');
  const thaliList = initialThali.map((r, i) => `<li data-thali-row="${i}"><span class="thali-role">${esc(THALI_GROUPS[i].role)}</span><a href="recipes/${r.slug}.html" data-thali-link="${i}">${esc(r.title)}</a><span class="thali-time" data-thali-time="${i}">${formatMinutes(totalTime(r))}</span></li>`).join('');

  const clientData = recipes.map((r) => clientRecipe(r));
  const thaliClient = {
    groups: THALI_GROUPS.map((g) => ({ role: g.role, slugs: g.slugs })),
    vegMains: VEG_MAINS,
  };

  const gridCards = recipes.map((r) => recipeCard(r, '')).join('');

  const howCards = [
    { iconName: 'users', title: 'Scale for your table', text: 'Every ingredient list scales live from 2 to 12 servings. The masala, the fish, the rice — all keep their proportions.' },
    { iconName: 'timer', title: 'Cook Mode & timers', text: 'Step into a calm, full-screen cooking view with big type, next/prev steps and built-in countdown timers that beep when it is time.' },
    { iconName: 'heart', title: 'Your kitchen memory', text: 'Save favourites, tick off ingredients, and press “I cooked this!” to keep a little count of the dishes you have brought to the table.' },
    { iconName: 'sparkle', title: 'A page with a mood', text: 'Each recipe carries its own Bengali verse, palette, motif and tiny animations — slow steam for kosha, fizz for gondhoraj sharbat.' },
  ];

  const content = `
  <section class="hero home-hero">
    <div class="hero-decor" aria-hidden="true">
      <span class="decor-ring decor-ring--1"></span>
      <span class="decor-ring decor-ring--2"></span>
      <span class="decor-leaf decor-leaf--1">${icon('leaf')}</span>
      <span class="decor-leaf decor-leaf--2">${icon('lotus')}</span>
    </div>
    <div class="container hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">${icon('sparkle')} ${SITE.bnName} <span class="eyebrow-dot">·</span> A hand-built Bengali kitchen</p>
        <h1>From everyday <em>thalis</em> to the grandest <span class="hl">biye-bari</span> feast.</h1>
        <p class="hero-lead">Thirty-eight recipes from Bengal's kitchens — the slow, glossy kosha mangsho, the mustardy shorshe ilish, luchi still puffing in the kadai, and sweets that taste of a winter afternoon. Cooked at home, written with care, and served with a little poetry.</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#recipes">Explore ${recipes.length} recipes ${icon('arrowRight')}</a>
          <a class="btn btn-ghost" href="biye-bari.html">Plan a wedding feast ${icon('sparkle')}</a>
        </div>
        <ul class="hero-stats" aria-label="Site highlights">
          <li><strong>${recipes.length}</strong><span>recipes</span></li>
          <li><strong>${recipes.length * 3}</strong><span>photographs</span></li>
          <li><strong>${weddingCount}</strong><span>biye-bari dishes</span></li>
          <li><strong>${formatMinutes(totalMins)}</strong><span>of cooking</span></li>
        </ul>
      </div>
      <div class="hero-art">
        <div class="hero-collage">
          <figure class="collage-main">
            <img src="assets/images/recipes/kosha-mangsho-1.jpg" alt="Kosha mangsho, dark and glossy mutton curry" width="1200" height="900" fetchpriority="high">
          </figure>
          <figure class="collage-sub collage-sub--top">
            <img src="assets/images/recipes/mishti-doi-1.jpg" alt="Mishti doi in a clay pot" width="1200" height="900">
          </figure>
          <figure class="collage-sub collage-sub--bottom">
            <img src="assets/images/recipes/shorshe-ilish-1.jpg" alt="Shorshe ilish, hilsa in mustard gravy" width="1200" height="900">
          </figure>
          <div class="hero-seal" aria-hidden="true">${sealSvg()}</div>
          <a class="hero-tag hero-tag--1" href="recipes/kosha-mangsho.html"><span class="tag-dot"></span> Slow-cooked <b>Kosha Mangsho</b></a>
          <a class="hero-tag hero-tag--2" href="recipes/mishti-doi.html"><span class="tag-dot"></span> Clay-pot <b>Mishti Doi</b></a>
          <span class="hero-spark hero-spark--1" aria-hidden="true">✦</span>
          <span class="hero-spark hero-spark--2" aria-hidden="true">✦</span>
        </div>
      </div>
    </div>
    <div class="container hero-quote-wrap">
      ${quoteCard(PAGE_QUOTES.home, 'quote-card--hero')}
    </div>
  </section>

  <div class="ticker" role="presentation">
    <div class="ticker-track">${tickerItems()}${tickerItems(true)}</div>
  </div>

  <section class="section picker" id="picker">
    <div class="container picker-grid">
      <div class="picker-copy reveal">
        <p class="eyebrow eyebrow--light">${icon('sparkle')} Ranna Ghor roulette</p>
        <h2>What should I cook <em>today?</em></h2>
        <p>Some days the menu decides itself. Tap the button and let the kitchen pick a dish for you — wedding feast or weeknight comfort, sweet or fiery.</p>
        <div class="picker-actions">
          <button class="btn btn-light" type="button" id="pickBtn">${icon('sparkle')} Pick a recipe for me</button>
          <button class="btn btn-outline-light" type="button" id="pickVegBtn" aria-pressed="false">${icon('leaf')} Veg only</button>
        </div>
        <p class="picker-hint" id="pickHint">38 dishes in the pot. One is about to land on your plate.</p>
      </div>
      <div class="picker-stage reveal">
        <article class="pick-card" id="pickCard" aria-live="polite">
          <a class="pick-media" id="pickMedia" href="recipes/${pick.slug}.html" tabindex="-1" aria-hidden="true">
            <img id="pickImg" src="assets/images/recipes/${pick.slug}-1.jpg" alt="" width="1200" height="900">
            <span class="pick-stamp" id="pickStamp">${esc(pick.categoryShort)}</span>
          </a>
          <div class="pick-body">
            <p class="pick-kicker" id="pickKicker">A good place to start</p>
            <h3 class="pick-title" id="pickTitle"><a href="recipes/${pick.slug}.html">${esc(pick.title)}</a></h3>
            <p class="pick-bn" id="pickBn" lang="bn">${esc(pick.bengali)}</p>
            <p class="pick-text" id="pickText">${esc(pick.card)}</p>
            <div class="pick-meta" id="pickMeta">
              <span>${icon('clock')} ${formatMinutes(totalTime(pick))}</span>
              <span>${icon('flame')} ${spiceInfo(pick.spice)}</span>
              <span>${icon('users')} Serves ${pick.serves}</span>
            </div>
            <a class="btn btn-primary btn-sm" id="pickOpen" href="recipes/${pick.slug}.html">Open recipe ${icon('arrowRight')}</a>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section class="section recipes" id="recipes">
    <div class="container">
      <header class="sec-head reveal">
        <div>
          <p class="eyebrow">${icon('utensils')} The recipe box</p>
          <h2>Find your next <em>plate</em>.</h2>
        </div>
        <p class="sec-sub">Search by name or ingredient, pick a mood by category, or filter down to pure-veg, biye-bari or quick-to-make. Every card opens a full recipe with images, tips, timers and a Bengali verse.</p>
      </header>

      <div class="explorer" id="explorer">
        <div class="explorer-top">
          <label class="search-box" for="recipeSearch">
            ${icon('search')}
            <span class="sr-only">Search recipes</span>
            <input id="recipeSearch" type="search" placeholder="Search recipes, Bengali names, ingredients…" autocomplete="off" spellcheck="false">
            <kbd aria-hidden="true">/</kbd>
          </label>
          <div class="explorer-toggles">
            <div class="segmented" role="group" aria-label="Diet filter">
              <button type="button" data-filter-diet="all" aria-pressed="true">All</button>
              <button type="button" data-filter-diet="veg" aria-pressed="false">${icon('leaf')} Veg</button>
              <button type="button" data-filter-diet="nonveg" aria-pressed="false">Non-veg</button>
            </div>
            <label class="select-wrap">
              <span class="sr-only">Difficulty</span>
              <select id="difficultyFilter">
                <option value="all">Any difficulty</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Project">Weekend project</option>
              </select>
            </label>
            <label class="switch">
              <input type="checkbox" id="weddingOnly">
              <span class="switch-track" aria-hidden="true"></span>
              <span>Biye Bari only</span>
            </label>
          </div>
        </div>
        <div class="chip-row" role="group" aria-label="Recipe categories">
          <button class="chip" type="button" data-filter-cat="all" aria-pressed="true">All recipes <span class="chip-count">${recipes.length}</span></button>
          ${catChips}
        </div>
        <div class="explorer-status">
          <p id="resultCount" aria-live="polite">Showing ${recipes.length} of ${recipes.length} recipes</p>
          <button class="text-link" type="button" id="clearFilters" hidden>Clear all filters ${icon('close')}</button>
        </div>
        <div class="recipe-grid" id="recipeGrid">
          ${gridCards}
        </div>
        <div class="empty-state" id="emptyState" hidden>
          <span class="empty-icon">${icon('search')}</span>
          <h3>No dish on this shelf yet</h3>
          <p>Try a shorter search, or loosen one of the filters. The kitchen is generous — there is always something to cook.</p>
          <button class="btn btn-primary" type="button" data-clear-filters>Show all ${recipes.length} recipes ${icon('arrowRight')}</button>
        </div>
      </div>
    </div>
  </section>

  <section class="biye-band" id="biye">
    <div class="biye-band-pattern" aria-hidden="true"></div>
    <div class="container biye-band-grid">
      <div class="biye-fan reveal" aria-hidden="true">
        <figure class="fan-card fan-card--left"><img src="assets/images/recipes/rajbhog-1.jpg" alt="" width="1200" height="900" loading="lazy"></figure>
        <figure class="fan-card fan-card--center"><img src="assets/images/recipes/kosha-mangsho-1.jpg" alt="" width="1200" height="900" loading="lazy"></figure>
        <figure class="fan-card fan-card--right"><img src="assets/images/recipes/basanti-pulao-1.jpg" alt="" width="1200" height="900" loading="lazy"></figure>
        <span class="fan-stamp" lang="bn">বিয়ে বাড়ি</span>
      </div>
      <div class="biye-copy reveal">
        <p class="eyebrow eyebrow--gold">${icon('sparkle')} Biye Bari Special</p>
        <h2>The table Bengal <em>clears its calendar</em> for.</h2>
        <p>At a Bengali wedding, the feast is not a side note — it is the main event. The luchi must puff, the dal must be thick with coconut, the rice must smell of saffron and ghee, and there must always, always be a sweet to finish. We have gathered ten wedding classics, plus four more dishes that belong on the same table.</p>
        ${quoteCard(PAGE_QUOTES.biye, 'quote-card--dark quote-card--mini')}
        <ul class="biye-menu-list">${biyeTen}</ul>
        <div class="biye-cta">
          <a class="btn btn-gold" href="biye-bari.html">Enter the Biye Bari feast ${icon('arrowRight')}</a>
          <a class="btn btn-outline-light" href="biye-bari.html#menuBuilder">Build your wedding menu ${icon('utensils')}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="section thali-section" id="thali">
    <div class="container">
      <header class="sec-head sec-head--center reveal">
        <p class="eyebrow">${icon('utensils')} Thali planner</p>
        <h2>Let the kitchen build <em>today's thali</em>.</h2>
        <p class="sec-sub">A little rice or bread, a vegetable or dal, a main dish, a sweet, and something tangy to finish. Press the button as often as you like — every thali is a balanced Bengali plate.</p>
      </header>
      <div class="thali-grid">
        <div class="thali-plate-wrap reveal">
          <div class="thali-plate" id="thaliPlate">
            <span class="thali-rim" aria-hidden="true"></span>
            ${thaliBowls}
            <span class="thali-spark thali-spark--1" aria-hidden="true">✦</span>
            <span class="thali-spark thali-spark--2" aria-hidden="true">✦</span>
          </div>
          <p class="thali-caption">${icon('leaf')} A balanced Bengali thali, chosen fresh from the recipe box.</p>
        </div>
        <div class="thali-panel reveal">
          <p class="eyebrow">On today's plate</p>
          <h3>Your <em>suggested</em> thali</h3>
          <ol class="thali-list" id="thaliList">${thaliList}</ol>
          <p class="thali-total" id="thaliTotal">Total cooking time: <strong>${formatMinutes(initialThali.reduce((s, r) => s + totalTime(r), 0))}</strong></p>
          <div class="thali-actions">
            <button class="btn btn-primary" type="button" id="thaliBtn">${icon('reset')} Suggest another thali</button>
            <button class="btn btn-ghost" type="button" id="thaliVegBtn" aria-pressed="false">${icon('leaf')} Veg only</button>
          </div>
          <p class="thali-hint">A thali is a suggestion, not a rule — swap anything you like by opening the recipe and exploring its pairings.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section story" id="about">
    <div class="container story-grid">
      <div class="story-art reveal">
        <div class="story-card">
          <span class="story-alpana" aria-hidden="true">${sealSvg()}</span>
          <span class="story-letter" lang="bn" aria-hidden="true">ক</span>
          <p class="story-card-bn" lang="bn">কমলিনীর রান্নাঘর</p>
          <p class="story-card-en">Kamalini's Ranna Ghor</p>
        </div>
        <figure class="story-photo story-photo--1"><img src="assets/images/recipes/luchi-1.jpg" alt="Puffed golden luchi" width="1200" height="900" loading="lazy"></figure>
        <figure class="story-photo story-photo--2"><img src="assets/images/recipes/payesh-1.jpg" alt="Payesh, Bengali rice pudding" width="1200" height="900" loading="lazy"></figure>
      </div>
      <div class="story-copy reveal">
        <p class="eyebrow">${icon('heart')} About Kamalini</p>
        <h2>A kitchen built on <em>memory</em>, measured in pinches.</h2>
        <p>Some recipes are written down. Others are remembered by the sound of mustard oil heating, or the smell of a pan of onions turning the colour of a wedding feast. <strong>Kamalini's Ranna Ghor</strong> is a home for both: the slow dishes that take an afternoon, and the ten-minute aloo posto that makes an ordinary Tuesday feel looked after.</p>
        <p>Every recipe here is written to be cooked at home. The steps are patient, the tips are honest, and the verses are there because a Bengali kitchen has always had a little poetry in it. Nothing is hidden behind a paywall; nothing is made by a machine in a hurry.</p>
        <p class="story-sign">— Kamalini <span lang="bn">(কমলিনী)</span></p>
        <ul class="story-values">
          <li>${icon('book')}<span><strong>38 tested-style recipes</strong> from everyday fish curries to wedding sweets.</span></li>
          <li>${icon('leaf')}<span><strong>Veg-friendly by design</strong> — filter pure-veg dishes in one tap, or cook the niramish side of a feast.</span></li>
          <li>${icon('sparkle')}<span><strong>Poetry on every page</strong> — a Bengali verse with its source, chosen to match the dish.</span></li>
        </ul>
        <a class="text-link" href="credits.html">Meet the photographers behind the pictures ${icon('arrowUpRight')}</a>
      </div>
    </div>
  </section>

  <section class="section how" id="how">
    <div class="container">
      <header class="sec-head sec-head--center reveal">
        <p class="eyebrow">${icon('chef')} How this kitchen works</p>
        <h2>More than a recipe <em>list</em>.</h2>
      </header>
      <div class="how-grid">
        ${howCards.map((c, i) => `<article class="how-card reveal" style="--i:${i}">
          <span class="how-icon">${icon(c.iconName)}</span>
          <span class="how-num">0${i + 1}</span>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.text)}</p>
        </article>`).join('')}
      </div>
      <div class="home-cta reveal">
        <div>
          <p class="eyebrow">${icon('sparkle')} Hungry yet?</p>
          <h2>The stove is warm. <em>Start cooking.</em></h2>
        </div>
        <div class="home-cta-actions">
          <a class="btn btn-primary" href="#recipes">Browse recipes ${icon('arrowRight')}</a>
          <a class="btn btn-ghost" href="biye-bari.html">Visit Biye Bari ${icon('sparkle')}</a>
        </div>
      </div>
    </div>
  </section>

  <script type="application/json" id="recipe-data">${jsonForScript(clientData)}</script>
  <script type="application/json" id="thali-data">${jsonForScript(thaliClient)}</script>
  `;

  return { content, extraHead: '' };
}
