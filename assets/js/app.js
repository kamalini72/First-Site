/* ==========================================================================
   Kamalini's Ranna Ghor — shared interactions (no dependencies)
   1. helpers & shared UI · 2. home & biye · 3. credits · 4. recipe page
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pad = (n) => String(n).padStart(2, '0');
  const escHtml = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (err) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (err) {
        /* storage may be unavailable — carry on without persistence */
      }
    },
  };

  function readJson(id) {
    const el = document.getElementById(id);
    if (!el) return null;
    try {
      return JSON.parse(el.textContent);
    } catch (err) {
      return null;
    }
  }

  function formatMinutes(mins) {
    if (mins >= 60) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m ? `${h} hr ${m} min` : `${h} hr`;
    }
    return `${mins} min`;
  }

  const ICON = {
    clock:
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.2v5.2l3.3 2"/></svg>',
    flame:
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c2 3.5 5 5.4 5 9a5 5 0 0 1-10 0c0-2 1-3.4 2.2-4.8.3 1.3.9 2.1 1.8 2.6C11.4 7.6 10.8 5.2 12 3Z"/></svg>',
    users:
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 19.5V18a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1.5"/><circle cx="9.5" cy="7.5" r="3.2"/><path d="M17 11.5a3.3 3.3 0 0 0 0-6.4M21 19.5V18a4 4 0 0 0-3-3.8"/></svg>',
    search:
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    play: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none"/></svg>',
    pause:
      '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5v14M15.5 5v14"/></svg>',
    leaf: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19c0-8 5-14 14-14 0 9-5 14-14 14Z"/><path d="M5 19c3-5 6.5-8.5 11-11"/></svg>',
  };

  let toastTimer = null;
  function toast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 3200);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      /* fall through to legacy copy */
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (err) {
      return false;
    }
  }

  /* ---------- Header, nav & reveal ---------- */
  function initChrome() {
    const header = document.getElementById('siteHeader');
    const nav = document.getElementById('siteNav');
    const toggle = document.getElementById('navToggle');

    const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (nav && toggle) {
      const closeNav = () => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      };
      toggle.addEventListener('click', () => {
        const open = !nav.classList.contains('is-open');
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      document.addEventListener('click', (e) => {
        if (!nav.classList.contains('is-open')) return;
        if (!nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) {
          closeNav();
          toggle.focus();
        }
      });
      $$('a', nav).forEach((a) => a.addEventListener('click', closeNav));
      window.addEventListener('resize', () => {
        if (window.innerWidth > 980) closeNav();
      });
    }

    // "Surprise me" nav link: jump straight to a random recipe.
    const randomLink = $('[data-random-link]');
    if (randomLink) {
      const home = readJson('recipe-data');
      const pool = Array.isArray(home) ? home.map((r) => r.slug) : [];
      const base = randomLink.dataset.randomBase || 'recipes/';
      randomLink.addEventListener('click', (e) => {
        e.preventDefault();
        const single = document.body.dataset.randomSlug;
        let slug = single || rand(pool) || 'kosha-mangsho';
        if (slug === window.__rgCurrentSlug) slug = slug === 'kosha-mangsho' ? 'shorshe-ilish' : 'kosha-mangsho';
        if (pool.length > 1) {
          let guard = 0;
          while (slug === window.__rgCurrentSlug && guard < 12) {
            slug = rand(pool);
            guard += 1;
          }
        }
        window.location.href = base + slug + '.html';
      });
    }
  }

  function initReveal() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (reduceMotion() || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    );
    items.forEach((el) => io.observe(el));
    // Visual safety net: make sure anything already on screen becomes visible quickly.
    window.setTimeout(() => {
      items.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('is-visible');
      });
    }, 1400);
  }

  /* ---------- Favourites, cooked counter & confetti ---------- */
  let favs = new Set(store.get('rg:favs', []));

  function syncFavs() {
    $$('[data-fav]').forEach((btn) => {
      const on = favs.has(btn.dataset.fav);
      btn.setAttribute('aria-pressed', String(on));
      const label = btn.querySelector('.fav-label');
      if (label) label.textContent = on ? 'Saved' : 'Save';
      if (!label) {
        const card = btn.closest('.r-card');
        const cardTitle = card ? card.querySelector('.r-card-title') : null;
        const name = cardTitle ? cardTitle.textContent.trim() : btn.dataset.fav.replace(/-/g, ' ');
        btn.setAttribute('aria-label', on ? `Remove ${name} from favourites` : `Save ${name} to favourites`);
        btn.title = on ? 'Remove from favourites' : 'Save to favourites';
      }
    });
  }

  function fireConfetti(opts = {}) {
    if (reduceMotion()) return;
    const cs = getComputedStyle(document.body);
    const vars = ['--c1', '--c2', '--c3', '--c4', '--accent', '--gold'];
    const palette = (opts.colors || vars.map((v) => cs.getPropertyValue(v).trim())).filter(Boolean);
    const colors = palette.length >= 3 ? palette : ['#7b1e24', '#d79a1b', '#23503f', '#f3c35b', '#fdf1d8'];
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    const count = opts.count || 84;
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement('i');
      p.className = 'confetti-piece';
      const size = 6 + Math.random() * 8;
      p.style.left = `${(Math.random() * 100).toFixed(2)}vw`;
      p.style.width = `${size.toFixed(1)}px`;
      p.style.height = `${(size * (Math.random() < 0.4 ? 1 : 1.7)).toFixed(1)}px`;
      p.style.background = colors[i % colors.length];
      if (Math.random() < 0.32) p.style.borderRadius = '50%';
      if (Math.random() < 0.2) {
        p.style.background = 'transparent';
        p.style.border = `2px solid ${colors[i % colors.length]}`;
      }
      p.style.setProperty('--drift', `${(Math.random() * 260 - 130).toFixed(0)}px`);
      p.style.setProperty('--spin', `${(Math.random() * 900 - 450).toFixed(0)}deg`);
      p.style.animationDuration = `${(2.3 + Math.random() * 1.7).toFixed(2)}s`;
      p.style.animationDelay = `${(Math.random() * 0.25).toFixed(2)}s`;
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    window.setTimeout(() => layer.remove(), 5000);
  }

  /* ---------- 2. Home: picker, explorer, thali ---------- */
  function initHome() {
    const grid = document.getElementById('recipeGrid');
    if (!grid) return;
    const recipeData = readJson('recipe-data');
    const allRecipes = Array.isArray(recipeData) ? recipeData : [];

    initExplorer(grid);
    initPicker(allRecipes);
    initThali(allRecipes);
  }

  function initExplorer(grid) {
    const cards = $$('.r-card', grid);
    const search = document.getElementById('recipeSearch');
    const countEl = document.getElementById('resultCount');
    const empty = document.getElementById('emptyState');
    const clearBtn = document.getElementById('clearFilters');
    const clearBtn2 = $('[data-clear-filters]');
    const dietBtns = $$('[data-filter-diet]');
    const catBtns = $$('[data-filter-cat]');
    const diffSel = document.getElementById('difficultyFilter');
    const weddingChk = document.getElementById('weddingOnly');
    const cats = new Set(catBtns.map((b) => b.dataset.filterCat));
    const state = { q: '', cat: 'all', diet: 'all', difficulty: 'all', wedding: false };

    // Deep links such as index.html?cat=fish#recipes
    try {
      const params = new URLSearchParams(window.location.search);
      const cat = params.get('cat');
      if (cat && cats.has(cat)) state.cat = cat;
      const q = params.get('q');
      if (q) {
        state.q = q;
        if (search) search.value = q;
      }
    } catch (err) {
      /* ignore malformed query strings */
    }

    function syncControls() {
      catBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filterCat === state.cat)));
      dietBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filterDiet === state.diet)));
      if (diffSel) diffSel.value = state.difficulty;
      if (weddingChk) weddingChk.checked = state.wedding;
    }

    function pushUrl() {
      try {
        const url = new URL(window.location.href);
        if (state.cat === 'all') url.searchParams.delete('cat');
        else url.searchParams.set('cat', state.cat);
        window.history.replaceState(null, '', url.pathname + url.search);
      } catch (err) {
        /* history API can be restricted on file:// — filters still work */
      }
    }

    function apply() {
      const tokens = state.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let visible = 0;
      cards.forEach((card) => {
        const hay = card.dataset.search || '';
        let show = true;
        if (state.cat !== 'all' && card.dataset.category !== state.cat) show = false;
        if (show && state.diet !== 'all' && card.dataset.diet !== state.diet) show = false;
        if (show && state.difficulty !== 'all' && card.dataset.difficulty !== state.difficulty) show = false;
        if (show && state.wedding && card.dataset.wedding !== 'true') show = false;
        if (show && tokens.length) show = tokens.every((t) => hay.includes(t));
        card.classList.toggle('is-hidden', !show);
        if (show) {
          visible += 1;
          card.classList.remove('reveal');
          card.classList.add('is-visible');
        }
      });
      if (countEl) countEl.innerHTML = `Showing <strong>${visible}</strong> of ${cards.length} recipes`;
      if (empty) empty.hidden = visible !== 0;
      const active =
        state.q.trim() !== '' || state.cat !== 'all' || state.diet !== 'all' || state.difficulty !== 'all' || state.wedding;
      if (clearBtn) clearBtn.hidden = !active;
    }

    function reset() {
      state.q = '';
      state.cat = 'all';
      state.diet = 'all';
      state.difficulty = 'all';
      state.wedding = false;
      if (search) search.value = '';
      syncControls();
      pushUrl();
      apply();
    }

    if (search) {
      search.addEventListener('input', () => {
        state.q = search.value;
        apply();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
        const t = e.target;
        const tag = t && t.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
        e.preventDefault();
        search.focus();
        search.select();
      });
    }
    catBtns.forEach((btn) =>
      btn.addEventListener('click', () => {
        state.cat = btn.dataset.filterCat;
        syncControls();
        pushUrl();
        apply();
      }),
    );
    dietBtns.forEach((btn) =>
      btn.addEventListener('click', () => {
        state.diet = btn.dataset.filterDiet;
        syncControls();
        apply();
      }),
    );
    if (diffSel)
      diffSel.addEventListener('change', () => {
        state.difficulty = diffSel.value;
        apply();
      });
    if (weddingChk)
      weddingChk.addEventListener('change', () => {
        state.wedding = weddingChk.checked;
        apply();
      });
    [clearBtn, clearBtn2].forEach((b) => b && b.addEventListener('click', reset));

    syncControls();
    apply();
  }

  const PICK_KICKERS = ['Today’s pick', 'From the pot', 'Fresh off the stove', 'A little craving', 'On the menu tonight'];

  function initPicker(allRecipes) {
    const card = document.getElementById('pickCard');
    if (!card || !allRecipes.length) return;
    const els = {
      card,
      media: document.getElementById('pickMedia'),
      img: document.getElementById('pickImg'),
      stamp: document.getElementById('pickStamp'),
      kicker: document.getElementById('pickKicker'),
      title: document.getElementById('pickTitle'),
      bn: document.getElementById('pickBn'),
      text: document.getElementById('pickText'),
      meta: document.getElementById('pickMeta'),
      open: document.getElementById('pickOpen'),
      hint: document.getElementById('pickHint'),
      btn: document.getElementById('pickBtn'),
      vegBtn: document.getElementById('pickVegBtn'),
    };
    const titleLink = els.title ? els.title.querySelector('a') : null;
    const vegPool = allRecipes.filter((r) => r.diet === 'veg');
    let vegOnly = false;
    let busy = false;
    let currentSlug = (els.media.getAttribute('href') || '').split('/').pop().replace('.html', '');
    window.__rgCurrentSlug = currentSlug;

    function renderPick(r, kicker) {
      currentSlug = r.slug;
      window.__rgCurrentSlug = r.slug;
      els.img.src = r.image;
      els.img.alt = `${r.title} — ${r.bengali}`;
      els.stamp.textContent = r.categoryLabel;
      els.media.href = r.url;
      if (titleLink) {
        titleLink.textContent = r.title;
        titleLink.href = r.url;
      }
      els.bn.textContent = r.bengali;
      els.text.textContent = r.card;
      els.meta.innerHTML = `<span>${ICON.clock} ${escHtml(r.totalLabel)}</span><span>${ICON.flame} ${escHtml(r.spiceLabel)}</span><span>${ICON.users} Serves ${escHtml(r.serves)}</span>`;
      els.open.href = r.url;
      if (els.kicker) els.kicker.textContent = kicker;
      if (els.hint) els.hint.textContent = `${r.title} · ${r.categoryLabel} · ${r.diet === 'veg' ? 'veg' : 'non-veg'} — tap again for another.`;
    }

    function pickABite() {
      if (busy) return;
      const pool = vegOnly ? vegPool : allRecipes;
      if (!pool.length) return;
      busy = true;
      els.btn.disabled = true;
      const draw = () => {
        let choice = rand(pool);
        let guard = 0;
        while (pool.length > 1 && choice.slug === currentSlug && guard < 24) {
          choice = rand(pool);
          guard += 1;
        }
        return choice;
      };
      const finalPick = draw();
      if (reduceMotion()) {
        renderPick(finalPick, rand(PICK_KICKERS));
        busy = false;
        els.btn.disabled = false;
        return;
      }
      els.card.classList.add('is-picking');
      let ticks = 0;
      const spin = window.setInterval(() => {
        renderPick(rand(pool), 'Picking something good…');
        ticks += 1;
        if (ticks >= 7) {
          window.clearInterval(spin);
          els.card.classList.remove('is-picking');
          renderPick(finalPick, rand(PICK_KICKERS));
          busy = false;
          els.btn.disabled = false;
        }
      }, 70);
    }

    els.btn.addEventListener('click', pickABite);
    if (els.vegBtn)
      els.vegBtn.addEventListener('click', () => {
        vegOnly = !vegOnly;
        els.vegBtn.setAttribute('aria-pressed', String(vegOnly));
        if (els.hint)
          els.hint.textContent = vegOnly
            ? `Veg-only pot: ${vegPool.length} dishes. Tap “Pick a recipe” again.`
            : `${allRecipes.length} dishes in the pot. One is about to land on your plate.`;
      });
  }

  function initThali(allRecipes) {
    const plate = document.getElementById('thaliPlate');
    const data = readJson('thali-data');
    if (!plate || !data || !allRecipes.length) return;
    const bySlug = Object.fromEntries(allRecipes.map((r) => [r.slug, r]));
    const sortBy = (key) => (a, b) => Number(a.dataset[key]) - Number(b.dataset[key]);
    const bowls = $$('[data-thali-bowl]', plate).sort(sortBy('thaliBowl'));
    const links = $$('[data-thali-link]').sort(sortBy('thaliLink'));
    const times = $$('[data-thali-time]').sort(sortBy('thaliTime'));
    const totalEl = document.getElementById('thaliTotal');
    const btn = document.getElementById('thaliBtn');
    const vegBtn = document.getElementById('thaliVegBtn');
    let veg = false;
    let current = bowls
      .map((b) => (b.getAttribute('href') || '').split('/').pop().replace('.html', ''))
      .filter((s) => bySlug[s]);

    function choose() {
      const used = new Set();
      return data.groups
        .map((group, gi) => {
          let slugs = group.slugs.filter((s) => bySlug[s]);
          if (veg) {
            if (gi === 2) slugs = Array.from(new Set([...slugs.filter((s) => bySlug[s].diet === 'veg'), ...data.vegMains]));
            slugs = slugs.filter((s) => bySlug[s].diet === 'veg');
          }
          let pool = slugs.filter((s) => !used.has(s));
          if (!pool.length) pool = slugs;
          if (!pool.length) return null;
          const slug = rand(pool);
          used.add(slug);
          return bySlug[slug];
        })
        .filter(Boolean);
    }

    function render(picks) {
      if (picks.length < bowls.length) return;
      current = picks.map((r) => r.slug);
      bowls.forEach((bowl, i) => {
        const r = picks[i];
        bowl.href = r.url;
        bowl.title = r.title;
        const img = bowl.querySelector('img');
        if (img) {
          img.src = r.image;
          img.alt = r.title;
        }
        if (!reduceMotion()) {
          bowl.classList.remove('is-swapping');
          void bowl.offsetWidth;
          bowl.classList.add('is-swapping');
        }
      });
      links.forEach((a, i) => {
        const r = picks[i];
        a.href = r.url;
        a.textContent = r.title;
      });
      times.forEach((t, i) => {
        const r = picks[i];
        t.textContent = r.totalLabel;
      });
      const total = picks.reduce((sum, r) => sum + r.total, 0);
      if (totalEl) totalEl.innerHTML = `Total cooking time: <strong>${formatMinutes(total)}</strong>`;
    }

    function suggest() {
      let picks = choose();
      let attempt = 0;
      while (picks.length === current.length && picks.map((r) => r.slug).join('|') === current.join('|') && attempt < 8) {
        picks = choose();
        attempt += 1;
      }
      render(picks);
    }

    if (btn) btn.addEventListener('click', suggest);
    if (vegBtn)
      vegBtn.addEventListener('click', () => {
        veg = !veg;
        vegBtn.setAttribute('aria-pressed', String(veg));
        vegBtn.innerHTML = `${ICON.leaf} ${veg ? 'Veg thali' : 'Veg only'}`;
        suggest();
      });
  }

  /* ---------- 2b. Biye Bari menu builder ---------- */
  function initMenuBuilder() {
    const card = document.getElementById('menuCard');
    const data = readJson('wedding-data');
    if (!card || !data || !Array.isArray(data.dishes)) return;
    const groups = data.groups || [];
    const inputs = $$('.menu-dish input[type="checkbox"]');
    const pickCount = document.getElementById('menuPickCount');
    const cardTitle = document.getElementById('menuCardTitle');
    const cardSub = document.getElementById('menuCardSub');
    const cardGroups = document.getElementById('menuCardGroups');
    const cardNote = document.getElementById('menuCardNote');
    const range = document.getElementById('guestRange');
    const output = document.getElementById('guestCount');
    const minus = document.getElementById('guestMinus');
    const plus = document.getElementById('guestPlus');
    const clearBtn = document.getElementById('menuClear');
    const surpriseBtn = document.getElementById('menuSurprise');
    const copyBtn = document.getElementById('menuCopy');
    const printBtn = document.getElementById('menuPrint');
    const validSlugs = new Set(data.dishes.map((d) => d.slug));

    const saved = store.get('rg:menu', null);
    let guest = 200;
    let selected = new Set(inputs.filter((i) => i.checked).map((i) => i.value));
    if (saved && typeof saved === 'object') {
      if (typeof saved.guest === 'number' && saved.guest >= 50 && saved.guest <= 1000) guest = saved.guest;
      if (Array.isArray(saved.selected)) selected = new Set(saved.selected.filter((s) => validSlugs.has(s)));
    }
    if (range) range.value = String(guest);
    inputs.forEach((input) => {
      input.checked = selected.has(input.value);
    });

    const noteFor = (count) => {
      if (count === 0) return 'Pick a few dishes from the list and your feast will appear here.';
      if (count <= 3) return 'A gentle, intimate spread — perfect for a small gathering.';
      if (count <= 6) return 'A generous Bengali table — add one more sweet if you are feeling grand.';
      return 'A grand feast — cook in batches and keep the steam rolling.';
    };

    function render() {
      const dishes = data.dishes.filter((d) => selected.has(d.slug));
      const count = dishes.length;
      const total = dishes.reduce((sum, d) => sum + d.total, 0);
      if (pickCount) pickCount.textContent = `(${count} chosen)`;
      if (cardTitle) cardTitle.textContent = `For ${guest.toLocaleString('en-US')} guests`;
      if (cardSub) cardSub.textContent = `${count} ${count === 1 ? 'dish' : 'dishes'} · ${formatMinutes(total)} of kitchen time`;
      if (cardNote) cardNote.textContent = noteFor(count);
      if (cardGroups) {
        cardGroups.replaceChildren();
        if (!count) {
          const empty = document.createElement('p');
          empty.className = 'menu-group-empty';
          empty.textContent = 'Your menu is still empty — choose a few dishes from the list to begin.';
          cardGroups.appendChild(empty);
        } else {
          groups.forEach((g) => {
            const list = dishes.filter((d) => d.menuGroup === g.id);
            if (!list.length) return;
            const wrap = document.createElement('div');
            wrap.className = 'menu-group';
            const title = document.createElement('p');
            title.className = 'menu-group-title';
            title.textContent = g.label;
            const ul = document.createElement('ul');
            ul.className = 'menu-group-list';
            list.forEach((d) => {
              const li = document.createElement('li');
              const strong = document.createElement('strong');
              strong.textContent = d.title;
              const em = document.createElement('em');
              em.lang = 'bn';
              em.textContent = d.bengali;
              li.append(strong, em);
              ul.appendChild(li);
            });
            wrap.append(title, ul);
            cardGroups.appendChild(wrap);
          });
        }
      }
      store.set('rg:menu', { guest, selected: [...selected] });
    }

    inputs.forEach((input) =>
      input.addEventListener('change', () => {
        if (input.checked) selected.add(input.value);
        else selected.delete(input.value);
        render();
      }),
    );

    function setGuest(value) {
      guest = Math.min(1000, Math.max(50, Math.round(value / 50) * 50));
      if (range) range.value = String(guest);
      if (output) output.textContent = String(guest);
      render();
    }
    if (range) {
      range.addEventListener('input', () => setGuest(Number(range.value)));
      if (output) output.textContent = String(guest);
    }
    if (minus) minus.addEventListener('click', () => setGuest(guest - 50));
    if (plus) plus.addEventListener('click', () => setGuest(guest + 50));

    if (clearBtn)
      clearBtn.addEventListener('click', () => {
        selected = new Set();
        inputs.forEach((i) => {
          i.checked = false;
        });
        render();
      });

    if (surpriseBtn)
      surpriseBtn.addEventListener('click', () => {
        const inGroup = (id) => data.dishes.filter((d) => d.menuGroup === id);
        const chosen = new Set();
        const add = (dish) => dish && chosen.add(dish.slug);
        add(rand(inGroup('breads')));
        add(rand(inGroup('rice')));
        const mains = inGroup('mains');
        const vegMains = mains.filter((d) => d.diet === 'veg');
        const nonVegMains = mains.filter((d) => d.diet !== 'veg');
        add(rand(vegMains));
        add(rand(nonVegMains));
        add(rand(mains));
        add(rand(inGroup('starters')));
        const sweets = inGroup('sweets');
        add(rand(sweets));
        if (sweets.length > 1 && Math.random() < 0.65) {
          const second = rand(sweets);
          if (second) chosen.add(second.slug);
        }
        selected = chosen;
        inputs.forEach((i) => {
          i.checked = selected.has(i.value);
        });
        render();
        toast('A balanced feast, picked for you — swap anything you like');
      });

    function menuText() {
      const dishes = data.dishes.filter((d) => selected.has(d.slug));
      const total = dishes.reduce((sum, d) => sum + d.total, 0);
      const lines = ['শুভ বিবাহ — BIYE BARI MENU', `For ${guest.toLocaleString('en-US')} guests`, `${dishes.length} dishes · ${formatMinutes(total)} of kitchen time`, ''];
      groups.forEach((g) => {
        const list = dishes.filter((d) => d.menuGroup === g.id);
        if (!list.length) return;
        lines.push(`— ${g.label} —`);
        list.forEach((d) => lines.push(`• ${d.title} (${d.bengali})`));
        lines.push('');
      });
      if (!dishes.length) lines.push('(No dishes chosen yet)', '');
      lines.push('Kamalini’s Ranna Ghor · কমলিনীর রান্নাঘর');
      return lines.join('\n');
    }

    if (copyBtn)
      copyBtn.addEventListener('click', async () => {
        const ok = await copyText(menuText());
        toast(ok ? 'Menu copied — paste it into the family group' : 'Copy failed — select the card text and copy it manually');
      });

    if (printBtn)
      printBtn.addEventListener('click', () => {
        document.body.classList.add('printing-menu');
        const cleanup = () => document.body.classList.remove('printing-menu');
        window.addEventListener('afterprint', cleanup, { once: true });
        window.print();
        window.setTimeout(cleanup, 2500);
      });

    render();
  }

  /* ---------- 3. Credits ---------- */
  function initCredits() {
    const input = document.getElementById('creditSearch');
    if (!input) return;
    const rows = $$('[data-credit-row]');
    const groups = $$('[data-credit-group]');
    const countEl = document.getElementById('creditCount');
    const empty = document.getElementById('creditEmpty');
    const clear = document.getElementById('creditClear');
    const totalRows = rows.length;
    const totalGroups = groups.length;

    function apply() {
      const tokens = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let visible = 0;
      let visibleGroups = 0;
      rows.forEach((row) => {
        const show = tokens.every((t) => (row.dataset.search || '').includes(t));
        row.classList.toggle('is-hidden', !show);
        if (show) visible += 1;
      });
      groups.forEach((g) => {
        const any = g.querySelector('[data-credit-row]:not(.is-hidden)');
        g.classList.toggle('is-hidden', !any);
        if (any) visibleGroups += 1;
      });
      if (countEl)
        countEl.textContent =
          visible === totalRows
            ? `Showing all ${totalRows} photographs across ${totalGroups} recipes`
            : `Showing ${visible} of ${totalRows} photographs across ${visibleGroups} ${visibleGroups === 1 ? 'recipe' : 'recipes'}`;
      if (empty) empty.hidden = visible !== 0;
    }

    input.addEventListener('input', apply);
    if (clear)
      clear.addEventListener('click', () => {
        input.value = '';
        apply();
        input.focus();
      });
  }

  /* ---------- 4. Recipe page ---------- */
  function initRecipe() {
    const root = document.getElementById('recipePage');
    if (!root) return;
    const data = readJson('recipe-data');
    if (!data) return;
    const slug = root.dataset.slug || data.slug;
    window.__rgCurrentSlug = slug;
    const gallery = Array.isArray(data.gallery) ? data.gallery : [];
    const steps = Array.isArray(data.steps) ? data.steps : [];
    const baseServings = Number(root.dataset.baseServings) || 4;
    const MIN_SERVINGS = 2;
    const MAX_SERVINGS = 12;

    function lockScroll() {
      document.body.classList.add('is-locked');
    }
    function unlockScroll() {
      document.body.classList.remove('is-locked');
    }
    function trapFocus(e, rootEl) {
      if (e.key !== 'Tab' || !rootEl) return;
      const focusable = $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', rootEl).filter(
        (el) => el.getClientRects().length > 0,
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    /* ----- Servings scaler ----- */
    const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    function formatQty(v) {
      if (!isFinite(v)) return '';
      if (v >= 20) return String(Math.round(v));
      const rounded = Math.round(v * 100) / 100;
      const whole = Math.floor(rounded + 1e-9);
      const frac = Math.round((rounded - whole) * 100) / 100;
      if (frac === 0) return String(whole);
      if (FRACTIONS[frac]) return whole === 0 ? FRACTIONS[frac] : `${whole}${FRACTIONS[frac]}`;
      return String(Number(rounded.toFixed(2)));
    }

    const servingsValue = document.getElementById('servingsValue');
    const heroServes = document.getElementById('heroServes');
    const cookServes = document.getElementById('cookServes');
    const minusBtn = document.getElementById('servingsMinus');
    const plusBtn = document.getElementById('servingsPlus');
    const resetBtn = document.getElementById('servingsReset');
    const scaleNote = document.getElementById('scaleNote');
    let servings = baseServings;

    function applyServings() {
      const scale = servings / baseServings;
      $$('.ing-qty[data-qty]').forEach((el) => {
        const base = parseFloat(el.dataset.qty);
        if (isFinite(base)) el.textContent = formatQty(base * scale);
      });
      [servingsValue, heroServes, cookServes].forEach((el) => {
        if (el) el.textContent = String(servings);
      });
      if (minusBtn) minusBtn.disabled = servings <= MIN_SERVINGS;
      if (plusBtn) plusBtn.disabled = servings >= MAX_SERVINGS;
      if (resetBtn) resetBtn.hidden = servings === baseServings;
      if (scaleNote) {
        scaleNote.hidden = scale === 1;
        scaleNote.textContent = `Scaled ×${Number(scale.toFixed(2))} for ${servings} servings`;
      }
    }
    minusBtn?.addEventListener('click', () => {
      if (servings > MIN_SERVINGS) {
        servings -= 1;
        applyServings();
      }
    });
    plusBtn?.addEventListener('click', () => {
      if (servings < MAX_SERVINGS) {
        servings += 1;
        applyServings();
      }
    });
    resetBtn?.addEventListener('click', () => {
      servings = baseServings;
      applyServings();
    });
    applyServings();

    /* ----- Ingredient checklist ----- */
    const ingChecks = $$('.ing-check');
    const ingTotal = ingChecks.length;
    const ingProgress = document.getElementById('ingProgress');
    const ingProgressBar = document.getElementById('ingProgressBar');
    const ingProgressText = document.getElementById('ingProgressText');
    const asideIngCount = document.getElementById('asideIngCount');
    const asideIngBar = document.getElementById('asideIngBar');
    const clearIng = document.getElementById('clearIngChecks');
    const savedIng = store.get('rg:ing:' + slug, []);
    const ingState = new Set(Array.isArray(savedIng) ? savedIng : []);

    ingChecks.forEach((cb) => {
      const on = ingState.has(cb.dataset.ingId);
      cb.checked = on;
      const li = cb.closest('.ing-item');
      if (li) li.classList.toggle('is-checked', on);
      cb.addEventListener('change', () => {
        if (cb.checked) ingState.add(cb.dataset.ingId);
        else ingState.delete(cb.dataset.ingId);
        if (li) li.classList.toggle('is-checked', cb.checked);
        updateIng();
      });
    });

    function updateIng() {
      let done = 0;
      ingChecks.forEach((cb) => {
        if (cb.checked) done += 1;
      });
      const pct = ingTotal ? (done / ingTotal) * 100 : 0;
      if (ingProgress) ingProgress.style.width = `${pct}%`;
      if (ingProgressBar) ingProgressBar.setAttribute('aria-valuenow', String(done));
      if (ingProgressText) ingProgressText.textContent = `${done} of ${ingTotal} prepped`;
      if (asideIngCount) asideIngCount.textContent = `${done} / ${ingTotal}`;
      if (asideIngBar) asideIngBar.style.width = `${pct}%`;
      store.set('rg:ing:' + slug, [...ingState]);
    }
    clearIng?.addEventListener('click', () => {
      ingState.clear();
      ingChecks.forEach((cb) => {
        cb.checked = false;
        const li = cb.closest('.ing-item');
        if (li) li.classList.remove('is-checked');
      });
      updateIng();
      toast('Ingredient checklist cleared');
    });
    updateIng();

    /* ----- Step tracker ----- */
    const stepChecks = $$('.step-check');
    const stepTotal = stepChecks.length;
    const stepProgress = document.getElementById('stepProgress');
    const stepProgressBar = document.getElementById('stepProgressBar');
    const stepProgressText = document.getElementById('stepProgressText');
    const asideStepCount = document.getElementById('asideStepCount');
    const asideStepBar = document.getElementById('asideStepBar');
    const savedSteps = store.get('rg:steps:' + slug, []);
    const stepState = new Set(Array.isArray(savedSteps) ? savedSteps : []);

    stepChecks.forEach((cb) => {
      const on = stepState.has(cb.dataset.stepId);
      cb.checked = on;
      const card = cb.closest('.step-card');
      if (card) card.classList.toggle('is-done', on);
      cb.addEventListener('change', () => {
        if (cb.checked) stepState.add(cb.dataset.stepId);
        else stepState.delete(cb.dataset.stepId);
        if (card) card.classList.toggle('is-done', cb.checked);
        updateSteps();
      });
    });

    function updateSteps() {
      let done = 0;
      stepChecks.forEach((cb) => {
        if (cb.checked) done += 1;
      });
      const pct = stepTotal ? (done / stepTotal) * 100 : 0;
      if (stepProgress) stepProgress.style.width = `${pct}%`;
      if (stepProgressBar) stepProgressBar.setAttribute('aria-valuenow', String(done));
      if (stepProgressText) stepProgressText.textContent = `${done} of ${stepTotal} steps done`;
      if (asideStepCount) asideStepCount.textContent = `${done} / ${stepTotal}`;
      if (asideStepBar) asideStepBar.style.width = `${pct}%`;
      store.set('rg:steps:' + slug, [...stepState]);
    }
    updateSteps();

    /* ----- Photo switcher & lightbox ----- */
    const mainPhoto = document.getElementById('mainPhoto');
    const mainBtn = mainPhoto ? mainPhoto.closest('.recipe-main-btn') : null;
    const mainCaption = document.getElementById('mainCaption');
    const mainCount = document.querySelector('.main-count');
    const thumbs = $$('.recipe-thumb[data-thumb]');
    const lb = document.getElementById('lightbox');
    let activePhoto = 0;
    let lbIndex = 0;
    let lbOpen = false;
    let lbLastFocus = null;

    gallery.forEach((g) => {
      const im = new Image();
      im.src = g.src;
    });

    function showPhoto(i) {
      if (!gallery.length) return;
      activePhoto = (i + gallery.length) % gallery.length;
      const g = gallery[activePhoto];
      if (mainPhoto) {
        mainPhoto.src = g.src;
        mainPhoto.alt = g.caption;
      }
      if (mainCaption) mainCaption.textContent = g.caption;
      if (mainCount) mainCount.innerHTML = `${ICON.search} ${activePhoto + 1} / ${gallery.length}`;
      if (mainBtn) {
        mainBtn.dataset.lightbox = String(activePhoto);
        mainBtn.dataset.caption = g.caption;
        mainBtn.setAttribute('aria-label', `Open photo ${activePhoto + 1}: ${g.caption}`);
      }
      thumbs.forEach((t, ti) => {
        const on = ti === activePhoto;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-pressed', String(on));
      });
    }

    function showLightbox(i) {
      if (!lb || !gallery.length) return;
      lbIndex = (i + gallery.length) % gallery.length;
      const g = gallery[lbIndex];
      const img = document.getElementById('lightImg');
      const cap = document.getElementById('lightCaption');
      const cnt = document.getElementById('lightCount');
      if (img) {
        img.src = g.src;
        img.alt = g.caption;
      }
      if (cap) cap.textContent = g.caption;
      if (cnt) cnt.textContent = `Photo ${lbIndex + 1} of ${gallery.length}`;
      const neighbours = [gallery[(lbIndex - 1 + gallery.length) % gallery.length], gallery[(lbIndex + 1) % gallery.length]];
      neighbours.forEach((n) => {
        const im = new Image();
        im.src = n.src;
      });
    }

    function openLightbox(i) {
      if (!lb) return;
      lbLastFocus = document.activeElement;
      lbOpen = true;
      showLightbox(i);
      lb.hidden = false;
      lockScroll();
      const closeBtn = lb.querySelector('[data-close-lightbox]');
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    function closeLightbox() {
      if (!lb || !lbOpen) return;
      lbOpen = false;
      lb.hidden = true;
      if (!cookOpen) unlockScroll();
      if (lbLastFocus && typeof lbLastFocus.focus === 'function') lbLastFocus.focus({ preventScroll: true });
    }

    thumbs.forEach((btn) =>
      btn.addEventListener('click', () => {
        showPhoto(Number(btn.dataset.thumb) || 0);
      }),
    );
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-lightbox]');
      if (trigger) {
        e.preventDefault();
        openLightbox(Number(trigger.dataset.lightbox) || 0);
      }
    });
    document.getElementById('lightPrev')?.addEventListener('click', () => showLightbox(lbIndex - 1));
    document.getElementById('lightNext')?.addEventListener('click', () => showLightbox(lbIndex + 1));
    lb?.querySelector('[data-close-lightbox]')?.addEventListener('click', closeLightbox);
    lb?.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });

    // Swipe through photos on touch screens
    let touchX = null;
    let touchY = null;
    lb?.addEventListener(
      'touchstart',
      (e) => {
        const t = e.changedTouches[0];
        touchX = t.clientX;
        touchY = t.clientY;
      },
      { passive: true },
    );
    lb?.addEventListener(
      'touchend',
      (e) => {
        if (touchX == null) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - touchX;
        const dy = t.clientY - touchY;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) showLightbox(lbIndex + (dx < 0 ? 1 : -1));
        touchX = null;
        touchY = null;
      },
      { passive: true },
    );
    showPhoto(0);

    /* ----- Cooked counter, share, print ----- */
    const cookedBtn = document.getElementById('cookedBtn');
    const cookedLabel = document.getElementById('cookedLabel');
    let cookedSet = new Set(store.get('rg:cooked', []));

    function syncCooked() {
      if (!cookedBtn) return;
      const on = cookedSet.has(slug);
      cookedBtn.setAttribute('aria-pressed', String(on));
      if (cookedLabel) cookedLabel.textContent = on ? 'You cooked this! Shabash' : 'I cooked this!';
    }
    function markCooked(on) {
      if (on) cookedSet.add(slug);
      else cookedSet.delete(slug);
      store.set('rg:cooked', [...cookedSet]);
      syncCooked();
    }
    syncCooked();
    cookedBtn?.addEventListener('click', () => {
      const on = !cookedSet.has(slug);
      markCooked(on);
      if (on) {
        fireConfetti();
        toast('অভিনন্দন! One more Bengali dish in your kitchen.');
      } else {
        toast('Unmarked — tell us when you cook it again.');
      }
    });

    async function sharePage() {
      const url = window.location.href;
      const title = `${data.title} — Kamalini's Ranna Ghor`;
      const text = `A recipe from Kamalini's Ranna Ghor: ${data.title}`;
      if (navigator.share) {
        try {
          await navigator.share({ title, text, url });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      const ok = await copyText(url);
      toast(ok ? 'Link copied — share it with family' : 'Copy the link from the address bar to share');
    }

    document.addEventListener('click', (e) => {
      const shareBtn = e.target.closest('[data-share]');
      if (shareBtn) {
        e.preventDefault();
        sharePage();
        return;
      }
      const printBtn = e.target.closest('[data-print]');
      if (printBtn) {
        e.preventDefault();
        window.print();
        return;
      }
      const cookBtn = e.target.closest('[data-open-cook]');
      if (cookBtn) {
        e.preventDefault();
        openCook(Number(cookBtn.dataset.openCook) || 0, cookBtn.dataset.autostart === '1');
      }
    });

    /* ----- Cook Mode ----- */
    const cook = document.getElementById('cookMode');
    const cookShell = cook ? cook.querySelector('.cook-shell') : null;
    const ce = {
      stepLabel: document.getElementById('cookStepLabel'),
      stepText: document.getElementById('cookStepText'),
      stepCount: document.getElementById('cookStepCount'),
      progress: document.getElementById('cookProgress'),
      timerBox: document.getElementById('cookTimerBox'),
      timerClock: document.getElementById('timerClock'),
      timerStatus: document.getElementById('timerStatus'),
      timerTitle: document.getElementById('timerTitle'),
      timerNote: document.getElementById('timerNote'),
      timerControls: document.getElementById('cookTimerControls'),
      timerStart: document.getElementById('timerStart'),
      timerReset: document.getElementById('timerReset'),
      timerPlus: document.getElementById('timerPlus'),
      dial: document.getElementById('timerDial'),
      prev: document.getElementById('cookPrev'),
      next: document.getElementById('cookNext'),
      dots: document.getElementById('cookDots'),
      finish: document.getElementById('cookFinish'),
      close: cook ? cook.querySelector('[data-close-cook]') : null,
      main: cook ? cook.querySelector('.cook-main') : null,
    };
    const CIRC = 2 * Math.PI * 52;
    const timers = new Map();
    let tickHandle = null;
    let cookIndex = 0;
    let cookOpen = false;
    let cookLastFocus = null;
    let audioCtx = null;
    let dotEls = [];

    function formatTimerLabel(sec) {
      if (sec < 60) return `${sec} sec`;
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return s ? `${m} min ${s} sec` : `${m} min`;
    }

    function initAudio() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
      } catch (err) {
        /* sound is a nice-to-have; timers still work visually */
      }
    }

    function beep() {
      try {
        if (!audioCtx) initAudio();
        if (!audioCtx) return;
        const now = audioCtx.currentTime;
        [0, 0.34, 0.68].forEach((offset, k) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.value = k === 1 ? 1046.5 : 880;
          gain.gain.setValueAtTime(0.0001, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.3, now + offset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.3);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.32);
        });
      } catch (err) {
        /* ignore audio failures */
      }
    }

    function timerDone(i) {
      beep();
      if (navigator.vibrate) {
        try {
          navigator.vibrate([180, 90, 180]);
        } catch (err) {
          /* vibration unsupported */
        }
      }
      const viewing = cookOpen && cookIndex === i;
      toast(viewing ? `Timer done — step ${i + 1} is ready` : `Timer done — step ${i + 1} is ready (open Cook Mode to check)`);
    }

    function anyTimerRunning() {
      let running = false;
      timers.forEach((t) => {
        if (t.running) running = true;
      });
      return running;
    }

    function tickTimers() {
      const now = Date.now();
      const finished = [];
      timers.forEach((t, i) => {
        if (!t.running) return;
        t.remainingMs = Math.max(0, t.endsAt - now);
        if (t.remainingMs <= 0) {
          t.running = false;
          t.done = true;
          t.endsAt = null;
          t.remainingMs = 0;
          finished.push(i);
        }
      });
      finished.forEach(timerDone);
      if (cookOpen) updateTimerUI();
      if (!anyTimerRunning() && tickHandle) {
        window.clearInterval(tickHandle);
        tickHandle = null;
      }
    }

    function ensureTicker() {
      if (!tickHandle) tickHandle = window.setInterval(tickTimers, 250);
    }

    function startOrPauseTimer(i) {
      const step = steps[i];
      if (!step || !step.timer) return;
      initAudio();
      const now = Date.now();
      const baseMs = step.timer * 1000;
      let t = timers.get(i);
      if (!t || t.done) {
        t = { totalMs: baseMs, remainingMs: baseMs, endsAt: now + baseMs, running: true, done: false };
        timers.set(i, t);
      } else if (t.running) {
        t.remainingMs = Math.max(0, t.endsAt - now);
        t.endsAt = null;
        t.running = false;
      } else {
        t.endsAt = now + t.remainingMs;
        t.running = true;
      }
      ensureTicker();
      updateTimerUI();
    }

    function resetTimer(i) {
      timers.delete(i);
      updateTimerUI();
      if (!anyTimerRunning() && tickHandle) {
        window.clearInterval(tickHandle);
        tickHandle = null;
      }
    }

    function addMinute(i) {
      const step = steps[i];
      if (!step || !step.timer) return;
      const addMs = 60000;
      const baseMs = step.timer * 1000;
      let t = timers.get(i);
      if (!t || t.done) {
        t = { totalMs: baseMs + addMs, remainingMs: baseMs + addMs, endsAt: null, running: false, done: false };
        timers.set(i, t);
      } else {
        t.totalMs += addMs;
        if (t.running) t.endsAt += addMs;
        else t.remainingMs += addMs;
      }
      updateTimerUI();
      toast('Added 1 minute');
    }

    function updateTimerUI() {
      if (!cookOpen || !ce.timerBox) return;
      const step = steps[cookIndex];
      const t = timers.get(cookIndex);
      if (!step || !step.timer) {
        ce.timerBox.className = 'cook-timer is-idle';
        if (ce.timerControls) ce.timerControls.hidden = true;
        if (ce.timerClock) ce.timerClock.textContent = '--:--';
        if (ce.timerStatus) ce.timerStatus.textContent = 'No timer';
        if (ce.timerTitle) ce.timerTitle.textContent = 'No timer for this step';
        if (ce.timerNote) ce.timerNote.textContent = 'Read the step and press Next when you are ready.';
        if (ce.dial) ce.dial.style.strokeDashoffset = String(CIRC);
        return;
      }
      if (ce.timerControls) ce.timerControls.hidden = false;
      const totalMs = t ? t.totalMs : step.timer * 1000;
      const remainingMs = t ? (t.running ? Math.max(0, t.endsAt - Date.now()) : Math.max(0, t.remainingMs)) : totalMs;
      const running = !!(t && t.running && !t.done);
      const done = !!(t && t.done);
      const ratio = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
      if (ce.dial) ce.dial.style.strokeDashoffset = String(CIRC * (1 - ratio));
      const secs = Math.ceil(remainingMs / 1000);
      if (ce.timerClock) ce.timerClock.textContent = `${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`;
      ce.timerBox.className = `cook-timer ${done ? 'is-done' : running ? 'is-running' : t ? 'is-paused' : 'is-ready'}`;
      if (ce.timerStatus) ce.timerStatus.textContent = done ? 'Done' : running ? 'Running' : t ? 'Paused' : 'Ready';
      if (done) {
        if (ce.timerTitle) ce.timerTitle.textContent = 'Timer finished';
        if (ce.timerNote) ce.timerNote.textContent = 'Time is up — check the dish, then press Next when you are ready.';
      } else if (running) {
        if (ce.timerTitle) ce.timerTitle.textContent = 'Timer running';
        if (ce.timerNote) ce.timerNote.textContent = 'You can move between steps — the timer keeps counting and will ring when done.';
      } else if (t) {
        if (ce.timerTitle) ce.timerTitle.textContent = 'Timer paused';
        if (ce.timerNote) ce.timerNote.textContent = 'Press start to carry on, or add a minute if you need it.';
      } else {
        if (ce.timerTitle) ce.timerTitle.textContent = `Timer for this step · ${formatTimerLabel(step.timer)}`;
        if (ce.timerNote) ce.timerNote.textContent = 'Start the timer when the step begins. It will ring when time is up.';
      }
      if (ce.timerStart) {
        if (done) ce.timerStart.innerHTML = `${ICON.play} Restart timer`;
        else if (running) ce.timerStart.innerHTML = `${ICON.pause} Pause`;
        else ce.timerStart.innerHTML = `${ICON.play} Start timer`;
      }
    }

    function buildDots() {
      if (!ce.dots) return;
      ce.dots.replaceChildren();
      dotEls = steps.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cook-dot';
        b.textContent = String(i + 1);
        b.setAttribute('aria-label', `Go to step ${i + 1}`);
        b.addEventListener('click', () => cookGo(i));
        ce.dots.appendChild(b);
        return b;
      });
    }

    function renderDots() {
      dotEls.forEach((b, i) => {
        b.classList.toggle('is-current', i === cookIndex);
        b.classList.toggle('is-done', stepState.has(String(i)));
        if (i === cookIndex) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      const active = dotEls[cookIndex];
      if (active && cookOpen) {
        try {
          active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        } catch (err) {
          /* older browsers */
        }
      }
    }

    function renderCookStep() {
      const s = steps[cookIndex];
      if (!s) return;
      if (ce.stepLabel) ce.stepLabel.textContent = `Step ${pad(cookIndex + 1)}`;
      if (ce.stepText) ce.stepText.textContent = s.text;
      if (ce.stepCount) ce.stepCount.textContent = `Step ${cookIndex + 1} of ${steps.length}`;
      if (ce.progress) ce.progress.style.width = `${((cookIndex + 1) / steps.length) * 100}%`;
      if (ce.prev) ce.prev.disabled = cookIndex === 0;
      if (ce.next) ce.next.disabled = cookIndex === steps.length - 1;
      if (ce.main) ce.main.scrollTop = 0;
      renderDots();
      updateTimerUI();
    }

    function cookGo(i) {
      if (!cookOpen) return;
      cookIndex = Math.max(0, Math.min(steps.length - 1, i));
      renderCookStep();
    }

    function openCook(i, autostart) {
      if (!cook) return;
      if (lbOpen) closeLightbox();
      cookLastFocus = document.activeElement;
      cookIndex = Math.max(0, Math.min(steps.length - 1, i || 0));
      cookOpen = true;
      cook.hidden = false;
      lockScroll();
      renderCookStep();
      if (ce.close) ce.close.focus({ preventScroll: true });
      if (autostart && steps[cookIndex] && steps[cookIndex].timer) startOrPauseTimer(cookIndex);
    }

    function closeCook() {
      if (!cook || !cookOpen) return;
      cookOpen = false;
      cook.hidden = true;
      if (!lbOpen) unlockScroll();
      if (cookLastFocus && typeof cookLastFocus.focus === 'function') cookLastFocus.focus({ preventScroll: true });
    }

    function finishCook() {
      markCooked(true);
      closeCook();
      fireConfetti();
      toast(`অভিনন্দন! ${data.title} is ready — you cooked it.`);
    }

    if (cook) {
      buildDots();
      ce.close?.addEventListener('click', closeCook);
      ce.prev?.addEventListener('click', () => cookGo(cookIndex - 1));
      ce.next?.addEventListener('click', () => cookGo(cookIndex + 1));
      ce.timerStart?.addEventListener('click', () => startOrPauseTimer(cookIndex));
      ce.timerReset?.addEventListener('click', () => resetTimer(cookIndex));
      ce.timerPlus?.addEventListener('click', () => addMinute(cookIndex));
      ce.finish?.addEventListener('click', finishCook);
      cook.addEventListener('click', (e) => {
        if (e.target === cook) closeCook();
      });
      stepChecks.forEach((cb) => cb.addEventListener('change', renderDots));
      cookOpen = false;
    }
    // If a timer is still counting, make sure its ticker is alive when the page regains focus.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && anyTimerRunning()) {
        tickTimers();
        ensureTicker();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (lbOpen) {
          closeLightbox();
          return;
        }
        if (cookOpen) {
          closeCook();
          return;
        }
      }
      if (cookOpen) {
        const tag = e.target && e.target.tagName;
        const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
        if (e.key === 'ArrowRight' && !typing && cookIndex < steps.length - 1) {
          e.preventDefault();
          cookGo(cookIndex + 1);
        } else if (e.key === 'ArrowLeft' && !typing && cookIndex > 0) {
          e.preventDefault();
          cookGo(cookIndex - 1);
        } else if (e.key === 'Tab') {
          trapFocus(e, cookShell);
        }
        return;
      }
      if (lbOpen) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          showLightbox(lbIndex + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          showLightbox(lbIndex - 1);
        } else if (e.key === 'Tab') {
          trapFocus(e, lb);
        }
      }
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initChrome();
    syncFavs();
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fav]');
      if (!btn) return;
      e.preventDefault();
      const s = btn.dataset.fav;
      if (favs.has(s)) {
        favs.delete(s);
        toast('Removed from favourites');
      } else {
        favs.add(s);
        toast('Saved to your favourites');
      }
      store.set('rg:favs', [...favs]);
      syncFavs();
    });

    const page = document.body.dataset.page;
    if (page === 'home' || document.getElementById('recipeGrid')) initHome();
    if (page === 'biye' || document.getElementById('menuCard')) initMenuBuilder();
    if (page === 'recipes' || document.getElementById('recipePage')) initRecipe();
    initCredits();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
