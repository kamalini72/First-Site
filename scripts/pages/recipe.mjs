// Individual recipe page: themed hero, verse with source, scaler, step tracker, cook mode, gallery and pairings.
import { esc, icon, motif, quoteCard, recipeCard, jsonForScript, formatMinutes, totalTime, spiceInfo, spiceMeter } from '../render.mjs';

const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' };

function fmtBaseQty(qty) {
  if (qty == null) return '';
  const whole = Math.floor(qty);
  const frac = Math.round((qty - whole) * 100) / 100;
  if (whole === 0) return FRACTIONS[frac] || String(qty);
  return `${whole}${FRACTIONS[frac] || (frac ? frac.toString().slice(1) : '')}`;
}

function timerLabel(sec) {
  if (!sec) return '';
  if (sec < 60) return `${sec} sec`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m} min ${s} sec` : `${m} min`;
}

export function renderRecipe(r, allRecipes) {
  const n = allRecipes.length;
  const prev = allRecipes[(r.index - 1 + n) % n];
  const next = allRecipes[(r.index + 1) % n];
  const bySlug = Object.fromEntries(allRecipes.map((x) => [x.slug, x]));
  const t = r.themeMeta;
  const gal = r.gallery;
  const ingCount = r.ingredientGroups.reduce((sum, g) => sum + g.items.length, 0);
  const stepCount = r.steps.length;
  const pairings = r.pairings.map((s) => bySlug[s]).filter(Boolean);
  let related = allRecipes.filter((x) => x.slug !== r.slug && x.category === r.category && !r.pairings.includes(x.slug));
  if (related.length < 3) {
    const extra = allRecipes.filter((x) => x.slug !== r.slug && x.theme === r.theme && !related.includes(x) && !r.pairings.includes(x.slug));
    related = [...related, ...extra];
  }
  related = related.slice(0, 3);

  const motes = Array.from({ length: 10 }, (_, i) => `<span class="mote" style="--i:${i}"></span>`).join('');
  const bandWords = Array.from({ length: 6 }, () => `<span class="band-item">${motif(r.theme)} ${esc(t.mood)}</span>`).join('');

  const groupsHtml = r.ingredientGroups
    .map((g, gi) => {
      const items = g.items
        .map((it, ii) => {
          const [qty, unit, name, note] = it;
          const qtyHtml =
            qty == null
              ? ''
              : `<span class="ing-qty-wrap"><span class="ing-qty" data-qty="${qty}" data-unit="${esc(unit)}">${fmtBaseQty(qty)}</span> <span class="ing-unit" data-unit-label="${esc(unit)}">${esc(unit)}</span></span> `;
          return `<li class="ing-item"><label class="ing-label"><input type="checkbox" class="ing-check" data-ing-id="${gi}-${ii}"><span class="ing-box" aria-hidden="true">${icon('check')}</span><span class="ing-text">${qtyHtml}<span class="ing-name">${esc(name)}</span>${note ? `<span class="ing-note">${esc(note)}</span>` : ''}</span></label></li>`;
        })
        .join('');
      return `<div class="ing-group"><h3 class="ing-group-title">${esc(g.title)}</h3><ul class="ing-list">${items}</ul></div>`;
    })
    .join('');

  const stepsHtml = r.steps
    .map((s, i) => {
      const timer = s.timer ? `<span class="step-timer">${icon('timer')} ${timerLabel(s.timer)}</span>` : '';
      return `<li class="step-card reveal" data-step="${i}" id="step-${i}">
        <div class="step-rail" aria-hidden="true"><span class="step-num">${String(i + 1).padStart(2, '0')}</span><span class="step-line"></span></div>
        <div class="step-body">
          <p class="step-text">${esc(s.text)}</p>
          <div class="step-foot">
            <div class="step-tags">${timer}<label class="step-done"><input type="checkbox" class="step-check" data-step-id="${i}"><span class="ing-box" aria-hidden="true">${icon('check')}</span><span>Mark done</span></label></div>
            <button class="btn btn-soft btn-sm" type="button" data-open-cook="${i}"${s.timer ? ' data-autostart="1"' : ''}>${icon('play')} ${s.timer ? 'Cook with timer' : 'Cook this step'}</button>
          </div>
        </div>
      </li>`;
    })
    .join('');

  const thumbsHtml = gal
    .map(
      (g, i) => `<button class="recipe-thumb${i === 0 ? ' is-active' : ''}" type="button" data-thumb="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}" aria-label="Show photo ${i + 1}: ${esc(g.caption)}">
        <img src="../${esc(g.src)}" alt="" width="1200" height="900" loading="lazy">
      </button>`,
    )
    .join('');

  const galleryHtml = gal
    .map(
      (g, i) => `<figure class="gallery-card reveal">
        <button class="gallery-btn" type="button" data-lightbox="${i}" data-caption="${esc(g.caption)}" aria-label="Open photo ${i + 1}: ${esc(g.caption)}">
          <img src="../${esc(g.src)}" alt="${esc(g.caption)}" width="1200" height="900" loading="lazy">
          <span class="gallery-zoom">${icon('search')} View</span>
        </button>
        <figcaption><span class="gallery-num">0${i + 1}</span> ${esc(g.caption)}</figcaption>
      </figure>`,
    )
    .join('');

  const tipsHtml = r.tips
    .map(
      (tip, i) => `<article class="tip-card reveal" style="--i:${i}">
        <span class="tip-num">${icon('sparkle')} Cook's note 0${i + 1}</span>
        <h3>${esc(tip.title)}</h3>
        <p>${esc(tip.text)}</p>
      </article>`,
    )
    .join('');

  const cookIngsHtml = r.ingredientGroups
    .map((g) => {
      const items = g.items
        .map((it) => {
          const [qty, unit, name, note] = it;
          const qtyHtml =
            qty == null
              ? ''
              : `<span class="ing-qty-wrap"><span class="ing-qty" data-qty="${qty}" data-unit="${esc(unit)}">${fmtBaseQty(qty)}</span> <span class="ing-unit" data-unit-label="${esc(unit)}">${esc(unit)}</span></span> `;
          return `<li>${qtyHtml}${esc(name)}${note ? ` <em>(${esc(note)})</em>` : ''}</li>`;
        })
        .join('');
      return `<div class="cook-ing-group"><p>${esc(g.title)}</p><ul>${items}</ul></div>`;
    })
    .join('');

  const clientData = {
    slug: r.slug,
    title: r.title,
    theme: r.theme,
    baseServings: r.serves,
    steps: r.steps,
    gallery: gal.map((g) => ({ src: `../${g.src}`, caption: g.caption })),
  };

  const content = `
  <article class="recipe" id="recipePage" data-slug="${esc(r.slug)}" data-title="${esc(r.title)}" data-base-servings="${r.serves}" data-min-servings="2" data-max-servings="12" data-total-steps="${stepCount}" data-total-ings="${ingCount}">
    <section class="recipe-hero theme-scope">
      <div class="motes" aria-hidden="true">${motes}</div>
      <div class="hero-watermark" aria-hidden="true">${icon(t.motif)}</div>
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="../index.html">${icon('home')} Home</a><span aria-hidden="true">/</span>
          <a href="../index.html?cat=${esc(r.category)}#recipes">${esc(r.categoryLabel)}</a><span aria-hidden="true">/</span>
          <span aria-current="page">${esc(r.title)}</span>
        </nav>
        <div class="recipe-hero-grid">
          <div class="recipe-hero-copy">
            <div class="hero-badges">
              <span class="badge badge--accent">${motif(r.theme)} ${esc(r.categoryLabel)}</span>
              ${r.wedding ? `<a class="badge badge--gold" href="../biye-bari.html">${icon('sparkle')} Biye Bari dish</a>` : ''}
              <span class="badge badge--plain">${esc(r.course)}</span>
              <span class="badge badge--plain">${r.diet === 'veg' ? `${icon('leaf')} Veg` : 'Non-veg'}</span>
            </div>
            <h1 class="recipe-title">${esc(r.title)}</h1>
            <p class="recipe-bn" lang="bn">${esc(r.bengali)}</p>
            <p class="recipe-hero-card">${esc(r.card)}</p>
            ${quoteCard(r.quote, 'quote-card--recipe')}
            <ul class="fact-row" aria-label="Recipe at a glance">
              <li><span class="fact-ic">${icon('clock')}</span><span><small>Total time</small><strong>${formatMinutes(totalTime(r))}</strong></span></li>
              <li><span class="fact-ic">${icon('users')}</span><span><small>Serves</small><strong><span id="heroServes">${r.serves}</span> <span class="fact-extra">· scales 2–12</span></strong></span></li>
              <li><span class="fact-ic">${icon('chef')}</span><span><small>Difficulty</small><strong>${esc(r.difficulty)}</strong></span></li>
              <li><span class="fact-ic">${icon('flame')}</span><span><small>Spice · ${spiceInfo(r.spice)}</small>${spiceMeter(r.spice)}</span></li>
            </ul>
            <div class="hero-actions">
              <button class="btn btn-primary" type="button" data-open-cook="0">${icon('chef')} Cook Mode</button>
              <button class="btn btn-soft" type="button" data-fav="${esc(r.slug)}" aria-pressed="false">${icon('heart')} <span class="fav-label">Save</span></button>
              <button class="btn btn-ghost" type="button" data-share>${icon('share')} Share</button>
              <button class="btn btn-ghost" type="button" data-print>${icon('print')} Print</button>
            </div>
          </div>
          <div class="recipe-hero-visual">
            <figure class="recipe-main-figure">
              <button class="recipe-main-btn" type="button" data-lightbox="0" data-caption="${esc(gal[0].caption)}" aria-label="Open photo 1: ${esc(gal[0].caption)}">
                <img id="mainPhoto" src="../${esc(gal[0].src)}" alt="${esc(gal[0].caption)}" width="1200" height="900" fetchpriority="high">
              </button>
              <span class="main-count">${icon('search')} 1 / ${gal.length}</span>
              <span class="hero-mood-pill">${motif(r.theme)} ${esc(t.label)}</span>
            </figure>
            <div class="recipe-thumbs" role="group" aria-label="More photos">${thumbsHtml}</div>
            <p class="hero-photo-caption">${icon('sparkle')} <span id="mainCaption">${esc(gal[0].caption)}</span></p>
          </div>
        </div>
      </div>
      <div class="recipe-band" aria-hidden="true"><div class="recipe-band-track">${bandWords}${bandWords.replace(/class="band-item"/g, 'class="band-item" aria-hidden="true"')}</div></div>
    </section>

    <div class="container recipe-layout">
      <div class="recipe-main">
        <section class="recipe-section reveal" id="story">
          <p class="eyebrow">${motif(r.theme)} The story</p>
          <h2 class="recipe-h2">Why ${esc(r.title)} belongs on <em>your table</em>.</h2>
          <p class="story-lead">${esc(r.story)}</p>
          <dl class="story-meta">
            <div><dt>Region</dt><dd>${esc(r.region)}</dd></div>
            <div><dt>Course</dt><dd>${esc(r.course)}</dd></div>
            <div><dt>Kitchen</dt><dd>${esc(t.label)}</dd></div>
            <div><dt>Best for</dt><dd>${r.wedding ? 'Wedding feasts & celebrations' : r.category === 'sweets' || r.category === 'pitha' ? 'Sweet moments & tea time' : 'Everyday plates & family lunches'}</dd></div>
          </dl>
          ${
            r.weddingNote
              ? `<aside class="wedding-note"><span class="wedding-note-icon">${icon('sparkle')}</span><div><strong>From the biye bari</strong><p>${esc(r.weddingNote)}</p><a class="text-link" href="../biye-bari.html">Explore the Biye Bari feast ${icon('arrowRight')}</a></div></aside>`
              : ''
          }
        </section>

        <section class="recipe-section panel" id="ingredients">
          <div class="panel-head">
            <div>
              <p class="eyebrow">${motif(r.theme)} What you'll need</p>
              <h2 class="recipe-h2">Ingredients</h2>
              <p class="panel-sub">Base recipe serves ${r.serves}. Scale it for 2 to 12 people — the quantities update live.</p>
            </div>
            <div class="servings-widget" role="group" aria-label="Adjust servings">
              <span class="servings-label">Servings</span>
              <div class="servings-controls">
                <button type="button" class="round-btn" id="servingsMinus" aria-label="Decrease servings">${icon('minus')}</button>
                <output class="servings-value" id="servingsValue" aria-live="polite">${r.serves}</output>
                <button type="button" class="round-btn" id="servingsPlus" aria-label="Increase servings">${icon('plus')}</button>
              </div>
              <button type="button" class="text-link servings-reset" id="servingsReset" hidden>Reset to ${r.serves}</button>
            </div>
          </div>
          <div class="prep-progress">
            <div class="prep-progress-top"><span>${icon('check')} Prep tracker</span><strong id="ingProgressText">0 of ${ingCount} prepped</strong></div>
            <div class="progress" role="progressbar" aria-label="Ingredients prepped" aria-valuemin="0" aria-valuemax="${ingCount}" aria-valuenow="0" id="ingProgressBar"><span id="ingProgress"></span></div>
          </div>
          <div class="ing-groups">${groupsHtml}</div>
          <div class="panel-foot">
            <button class="text-link" type="button" id="clearIngChecks">${icon('reset')} Untick all ingredients</button>
            <span class="scale-note" id="scaleNote" hidden></span>
          </div>
        </section>

        <section class="recipe-section" id="method">
          <div class="section-head-row">
            <div>
              <p class="eyebrow">${motif(r.theme)} Step by step</p>
              <h2 class="recipe-h2">Method</h2>
              <p class="sec-sub">Read through once, then open Cook Mode for large steps, keyboard navigation and built-in timers.</p>
            </div>
            <button class="btn btn-primary btn-sm" type="button" data-open-cook="0">${icon('chef')} Cook Mode</button>
          </div>
          <div class="prep-progress prep-progress--steps">
            <div class="prep-progress-top"><span>${icon('chef')} Method tracker</span><strong id="stepProgressText">0 of ${stepCount} steps done</strong></div>
            <div class="progress" role="progressbar" aria-label="Steps completed" aria-valuemin="0" aria-valuemax="${stepCount}" aria-valuenow="0" id="stepProgressBar"><span id="stepProgress"></span></div>
          </div>
          <ol class="step-list" id="stepList">${stepsHtml}</ol>
        </section>

        <section class="recipe-section" id="tips">
          <p class="eyebrow">${motif(r.theme)} Cook's notes</p>
          <h2 class="recipe-h2">Three things that make <em>all the difference</em>.</h2>
          <div class="tips-grid">${tipsHtml}</div>
        </section>

        <section class="recipe-section" id="gallery">
          <div class="section-head-row">
            <div>
              <p class="eyebrow">${motif(r.theme)} From the kitchen</p>
              <h2 class="recipe-h2">Gallery</h2>
              <p class="sec-sub">Tap any photo to open it larger. Photograph credits and licences are on the <a class="text-link" href="../credits.html">credits page</a>.</p>
            </div>
          </div>
          <div class="gallery-grid">${galleryHtml}</div>
        </section>

        <section class="recipe-section" id="pairings">
          <p class="eyebrow">${motif(r.theme)} Serve it with</p>
          <h2 class="recipe-h2">Plate companions for <em>${esc(r.title)}</em>.</h2>
          <div class="pairing-grid">${pairings.map((p) => recipeCard(p, '../', { compact: true })).join('')}</div>
        </section>

        <section class="recipe-section related" id="related">
          <p class="eyebrow">${motif(r.theme)} Keep exploring</p>
          <h2 class="recipe-h2">More from <em>${esc(r.categoryLabel)}</em>.</h2>
          <div class="pairing-grid">${related.map((p) => recipeCard(p, '../', { compact: true })).join('')}</div>
        </section>

        <nav class="recipe-pager" aria-label="Previous and next recipe">
          <a class="pager-card pager-card--prev" href="${prev.slug}.html">
            <img class="pager-img" src="../assets/images/recipes/${prev.slug}-1.jpg" alt="" width="1200" height="900" loading="lazy">
            <span class="pager-label">${icon('arrowLeft')} Previous recipe</span>
            <strong>${esc(prev.title)}</strong>
            <em lang="bn">${esc(prev.bengali)}</em>
          </a>
          <a class="pager-card pager-card--next" href="${next.slug}.html">
            <img class="pager-img" src="../assets/images/recipes/${next.slug}-1.jpg" alt="" width="1200" height="900" loading="lazy">
            <span class="pager-label">Next recipe ${icon('arrowRight')}</span>
            <strong>${esc(next.title)}</strong>
            <em lang="bn">${esc(next.bengali)}</em>
          </a>
        </nav>
      </div>

      <aside class="recipe-aside" aria-label="Cooking toolkit">
        <div class="sticky-box">
          <div class="toolkit-card">
            <div class="toolkit-mood">
              <span class="mood-icon">${motif(r.theme)}</span>
              <div><span class="toolkit-label">Page mood · ${esc(t.label)}</span><p>${esc(t.mood)}</p></div>
            </div>
            <p class="toolkit-note">${esc(t.note)}</p>
            <div class="toolkit-progress">
              <div class="toolkit-progress-row"><span>Ingredients prepped</span><strong id="asideIngCount">0 / ${ingCount}</strong></div>
              <div class="progress"><span id="asideIngBar"></span></div>
              <div class="toolkit-progress-row"><span>Steps done</span><strong id="asideStepCount">0 / ${stepCount}</strong></div>
              <div class="progress"><span id="asideStepBar"></span></div>
            </div>
            <button class="btn btn-primary btn-block" type="button" data-open-cook="0">${icon('chef')} Start Cook Mode</button>
            <button class="btn btn-soft btn-block" type="button" id="cookedBtn" aria-pressed="false">${icon('utensils')} <span id="cookedLabel">I cooked this!</span></button>
            <div class="toolkit-row">
              <button class="btn btn-ghost btn-sm" type="button" data-fav="${esc(r.slug)}" aria-pressed="false">${icon('heart')} <span class="fav-label">Save</span></button>
              <button class="btn btn-ghost btn-sm" type="button" data-share>${icon('share')} Share</button>
              <button class="btn btn-ghost btn-sm" type="button" data-print>${icon('print')} Print</button>
            </div>
            <p class="toolkit-foot">${icon('sparkle')} Saved in this browser only — no account, no tracking.</p>
          </div>
          <nav class="jump-card" aria-label="On this page">
            <p class="jump-title">On this page</p>
            <a href="#story">${icon('book')} The story</a>
            <a href="#ingredients">${icon('utensils')} Ingredients</a>
            <a href="#method">${icon('chef')} Method</a>
            <a href="#tips">${icon('sparkle')} Cook's notes</a>
            <a href="#gallery">${icon('search')} Gallery</a>
            <a href="#pairings">${icon('heart')} Serve it with</a>
          </nav>
        </div>
      </aside>
    </div>

    <div class="mobile-cook-bar" aria-label="Quick recipe actions">
      <button class="btn btn-primary btn-sm" type="button" data-open-cook="0">${icon('chef')} Cook Mode</button>
      <button class="icon-btn" type="button" data-fav="${esc(r.slug)}" aria-pressed="false" aria-label="Save recipe">${icon('heart')}</button>
      <button class="icon-btn" type="button" data-share aria-label="Share recipe">${icon('share')}</button>
    </div>

    <div class="overlay cook-overlay" id="cookMode" hidden>
      <div class="cook-shell" role="dialog" aria-modal="true" aria-labelledby="cookTitle">
        <header class="cook-head">
          <div>
            <p class="cook-kicker">${motif(r.theme)} Cook Mode · ${esc(t.label)}</p>
            <h2 id="cookTitle">${esc(r.title)}</h2>
          </div>
          <div class="cook-head-actions">
            <span class="cook-step-count" id="cookStepCount">Step 1 of ${stepCount}</span>
            <button class="icon-btn icon-btn--dark" type="button" data-close-cook aria-label="Close Cook Mode">${icon('close')}</button>
          </div>
        </header>
        <div class="cook-progress"><span id="cookProgress"></span></div>
        <div class="cook-body">
          <div class="cook-main">
            <p class="cook-step-label" id="cookStepLabel">Step 01</p>
            <p class="cook-step-text" id="cookStepText"></p>
            <div class="cook-timer is-idle" id="cookTimerBox">
              <div class="timer-dial">
                <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="dial-bg" cx="60" cy="60" r="52"/><circle class="dial-fg" id="timerDial" cx="60" cy="60" r="52"/></svg>
                <div class="timer-display"><span id="timerClock">--:--</span><small id="timerStatus">No timer</small></div>
              </div>
              <div class="timer-copy">
                <p class="timer-title" id="timerTitle">No timer for this step</p>
                <p class="timer-note" id="timerNote">Read the step and press Next when you are ready.</p>
              </div>
            </div>
            <div class="cook-timer-controls" id="cookTimerControls" hidden>
              <button class="btn btn-primary" type="button" id="timerStart">${icon('play')} Start timer</button>
              <button class="btn btn-ghost" type="button" id="timerReset">${icon('reset')} Reset</button>
              <button class="btn btn-ghost" type="button" id="timerPlus">${icon('plus')} 1 min</button>
            </div>
            <div class="cook-nav">
              <button class="btn btn-ghost" type="button" id="cookPrev">${icon('arrowLeft')} Previous</button>
              <button class="btn btn-primary" type="button" id="cookNext">Next step ${icon('arrowRight')}</button>
            </div>
            <p class="cook-hint">${icon('sparkle')} Use ← → arrow keys to move between steps. Timers keep counting while you cook.</p>
          </div>
          <aside class="cook-side" aria-label="Ingredients at a glance">
            <p class="cook-side-title">${icon('utensils')} Ingredients at a glance · serves <span id="cookServes">${r.serves}</span></p>
            <div class="cook-ings">${cookIngsHtml}</div>
          </aside>
        </div>
        <footer class="cook-foot">
          <div class="cook-dots" id="cookDots" role="group" aria-label="Jump to step"></div>
          <button class="btn btn-soft" type="button" id="cookFinish">${icon('check')} Finish cooking</button>
        </footer>
      </div>
    </div>

    <div class="overlay lightbox" id="lightbox" hidden>
      <div class="lightbox-shell" role="dialog" aria-modal="true" aria-label="Photo gallery">
        <button class="icon-btn icon-btn--dark lightbox-close" type="button" data-close-lightbox aria-label="Close gallery">${icon('close')}</button>
        <button class="lightbox-nav lightbox-prev" type="button" id="lightPrev" aria-label="Previous photo">${icon('chevronLeft')}</button>
        <figure class="lightbox-figure">
          <img id="lightImg" src="" alt="">
          <figcaption><span id="lightCaption"></span><small id="lightCount"></small></figcaption>
        </figure>
        <button class="lightbox-nav lightbox-next" type="button" id="lightNext" aria-label="Next photo">${icon('chevronRight')}</button>
      </div>
    </div>

    <script type="application/json" id="recipe-data">${jsonForScript(clientData)}</script>
  </article>
  `;

  return {
    content,
    title: `${r.title} — ${r.bengali}`,
    description: `${r.card} Traditional Bengali ${r.title} recipe with ingredients, step-by-step method, tips and photos.`,
    bodyClass: 'recipe-page',
    bodyAttrs: `data-theme="${esc(r.theme)}"`,
    canonicalPath: `recipes/${r.slug}.html`,
    ogImage: `assets/images/recipes/${r.slug}-1.jpg`,
    randomSlug: r.slug,
  };
}
