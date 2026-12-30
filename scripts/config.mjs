// Shared site configuration for the Ranna Ghor static-site generator.
export const SITE = {
  name: "Kamalini's Ranna Ghor",
  shortName: 'Ranna Ghor',
  bnName: 'কমলিনীর রান্নাঘর',
  tagline: 'Traditional Bengali recipes — from everyday thalis to the grandest biye-bari feast.',
  owner: 'Kamalini',
  baseUrl: 'https://kamalini72.github.io/First-Site/',
  year: 2026,
  description:
    'A hand-built Bengali kitchen by Kamalini: 38 traditional recipes, 114 photographs, wedding-feast specials, step-by-step cook mode and a biye-bari menu planner.',
};

export const CATEGORIES = [
  { id: 'biye', label: 'Biye Bari Special', short: 'Biye Bari', bn: 'বিয়েবাড়ি স্পেশাল', blurb: 'The ten dishes that define a Bengali wedding feast.' },
  { id: 'fish', label: 'Fish & Seafood', short: 'Fish & Seafood', bn: 'মাছ', blurb: 'River fish, prawns and the mustard-and-coconut magic of Bengal.' },
  { id: 'meat', label: 'Meat & Eggs', short: 'Meat & Eggs', bn: 'মাংস ও ডিম', blurb: 'Slow-cooked mutton, Kolkata biryani, chaap and dimer kosha.' },
  { id: 'veg', label: 'Veg & Dal', short: 'Veg & Dal', bn: 'নিরামিষ', blurb: 'Niramish comfort: shukto, posto, dalna and the wedding dal.' },
  { id: 'rice', label: 'Rice & Breads', short: 'Rice & Breads', bn: 'ভাত-রুটি', blurb: 'Luchi, kochuri and the pujo-perfect bhoger khichuri.' },
  { id: 'sweets', label: 'Sweets', short: 'Sweets', bn: 'মিষ্টি', blurb: 'Mishti doi, rosogolla, sandesh and slow-cooked payesh.' },
  { id: 'pitha', label: 'Pitha & Snacks', short: 'Pitha & Snacks', bn: 'পিঠে-নাশতা', blurb: 'Winter pithas and Kolkata street snacks, made at home.' },
  { id: 'chutney', label: 'Chutney & Drinks', short: 'Chutney & Drinks', bn: 'আচার-পানীয়', blurb: 'The sweet-sour finish and a fragrant summer cooler.' },
];

export const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));
export const CATEGORY_BN = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.bn]));

export const DIFFICULTIES = ['Easy', 'Medium', 'Project'];

// Page-level verses, shown with their source (never a website).
export const PAGE_QUOTES = {
  home: {
    bn: 'বাঙালির বারো মাসে তেরো পার্বণ',
    en: 'Thirteen festivals in twelve months — and a feast for every one of them.',
    by: 'Bengali proverb (প্রবাদ)',
  },
  biye: {
    bn: 'অন্নং ন নিন্দ্যাৎ। তদ্ ব্রতम्।',
    en: 'Let no one despise food; that is the vow.',
    by: 'Taittiriya Upanishad (তৈত্তিরীয় উপনিষদ)',
  },
  credits: {
    bn: 'সবার উপরে মানুষ সত্য, তাহার উপরে নাই।',
    en: 'Truth stands above all; above truth there is nothing.',
    by: 'Chandidas — Sri Krishna Kirtan (শ্রীকৃষ্ণকীর্তন)',
  },
  notFound: {
    bn: 'পথ ভুলে এসেছ? চিন্তা নেই — ফিরে চলো রান্নাঘরে।',
    en: 'Lost your way? Never mind — come back to the kitchen.',
    by: 'Ranna Ghor rhyme',
  },
};

// Twelve visual moods. Each recipe page gets its own palette, motif, micro-animations and copy tone.
export const THEMES = {
  royal: {
    label: 'Royal Feast',
    mood: 'Slow-simmered · regal · celebratory',
    note: 'Styled like a brass handi at a winter wedding: deep maroon, saffron gold and slow rising steam.',
    motif: 'steam',
    colors: ['#7a1f2b', '#c9942f', '#f3dfd3', '#3d1419'],
  },
  saffron: {
    label: 'Saffron Sunshine',
    mood: 'Golden · fragrant · generous',
    note: 'Warm saffron and ghee-gold, with sunshine motes that drift like the aroma of toasted rice.',
    motif: 'sun',
    colors: ['#9a5607', '#d9a11c', '#fae6b8', '#5a2c08'],
  },
  coconut: {
    label: 'Coconut Coast',
    mood: 'Silky · mellow · coastal',
    note: 'Backwater teal and coconut cream, with soft bubbles that rise like a gentle simmer.',
    motif: 'palm',
    colors: ['#0f6b63', '#e3a72f', '#d6efe6', '#0b3a38'],
  },
  river: {
    label: 'River & Mustard',
    mood: 'Bright · punchy · monsoon-fresh',
    note: 'River-blue and mustard-gold, with drifting droplets that echo a rainy Bengali afternoon.',
    motif: 'wave',
    colors: ['#1c5d73', '#d9a21a', '#d9ebef', '#0f3542'],
  },
  garden: {
    label: 'Kitchen Garden',
    mood: 'Earthy · gentle · everyday',
    note: 'Leaf green and turmeric, with leaves that sway as if a window is open beside the stove.',
    motif: 'leaf',
    colors: ['#2b6a3e', '#d69a1c', '#e2efd9', '#173a24'],
  },
  rose: {
    label: 'Rose & Cream',
    mood: 'Soft · sweet · hand-shaped',
    note: 'Rose, cream and a little caramel gold, with petals that flutter down like a plate being passed around.',
    motif: 'bloom',
    colors: ['#a33a56', '#d1953c', '#f8dfe1', '#521b2c'],
  },
  clay: {
    label: 'Clay Pot Sunday',
    mood: 'Smoky · homely · unhurried',
    note: 'Terracotta and mustard, with lazy steam and warm specks that drift up from the stove.',
    motif: 'steam',
    colors: ['#9b4526', '#d2a126', '#f7e0cf', '#4a1f12'],
  },
  puja: {
    label: 'Puja Bhog',
    mood: 'Sunlit · ghee-rich · auspicious',
    note: 'Turmeric yellow and banana-leaf green, with diya-like sparkles for a pujo morning.',
    motif: 'lotus',
    colors: ['#a8640a', '#3d7a3f', '#fae7b5', '#5a3105'],
  },
  winter: {
    label: 'Winter Jaggery',
    mood: 'Cosy · caramelly · nostalgic',
    note: 'Date-palm jaggery and cream, with tiny winter sparkles that settle like frost on a morning window.',
    motif: 'snow',
    colors: ['#7a4a25', '#d59e2e', '#f3e3cd', '#3f2412'],
  },
  street: {
    label: 'Street Carnival',
    mood: 'Bright · crunchy · full of chatter',
    note: 'Tomato red, street yellow and a playful pop of confetti — built to feel like a Kolkata pavement snack.',
    motif: 'confetti',
    colors: ['#c5372b', '#f0b323', '#ffe6c7', '#4a1410'],
  },
  mango: {
    label: 'Mango Season',
    mood: 'Tangy · sticky · sun-ripe',
    note: 'Amber and jaggery gold, with slow-drifting sunshine dots like ripe mangoes in a bowl.',
    motif: 'mango',
    colors: ['#b36a0a', '#d8a416', '#fbe3b3', '#5a2e05'],
  },
  lime: {
    label: 'Lime Cooler',
    mood: 'Crisp · fragrant · ice-cold',
    note: 'Gondhoraj green and pale citrus, with crisp bubbles that fizz upward like a chilled sharbat.',
    motif: 'citrus',
    colors: ['#3f7a2e', '#8fa82c', '#e4f2d0', '#234218'],
  },
};

export const RECIPE_THEMES = {
  'kosha-mangsho': 'royal',
  'basanti-pulao': 'saffron',
  'dhakaiya-morog-polao': 'royal',
  'chingri-malai-curry': 'coconut',
  'chhanar-dalna': 'garden',
  'mochar-ghonto': 'garden',
  'chicken-rezala': 'royal',
  'bhetki-paturi': 'river',
  'bhapa-doi': 'rose',
  'rajbhog': 'saffron',
  'shorshe-ilish': 'river',
  'doi-maach': 'clay',
  'macher-jhol': 'clay',
  'pabda-jhal': 'river',
  'daab-chingri': 'coconut',
  'kolkata-mutton-biryani': 'royal',
  'dimer-kosha': 'clay',
  'mangshor-jhol': 'clay',
  'chicken-chaap': 'royal',
  'shukto': 'garden',
  'aloo-posto': 'garden',
  'dhokar-dalna': 'garden',
  'aloo-phulkopir-dalna': 'garden',
  'begun-bhaja': 'garden',
  'cholar-dal': 'garden',
  'luchi': 'saffron',
  'bhoger-khichuri': 'puja',
  'koraishutir-kochuri': 'winter',
  'mishti-doi': 'rose',
  'rosogolla': 'rose',
  'sandesh': 'rose',
  'payesh': 'rose',
  'patishapta': 'winter',
  'chitoi-pitha': 'winter',
  'jhalmuri': 'street',
  'mughlai-paratha': 'street',
  'aamer-chutney': 'mango',
  'gondhoraj-sharbat': 'lime',
};

// All wedding-tagged recipes: the 10 biye specials plus 4 extras.
export const WEDDING_EXTRAS = ['shorshe-ilish', 'kolkata-mutton-biryani', 'cholar-dal', 'luchi'];

export const SITE_PAGES = ['index.html', 'biye-bari.html', 'credits.html'];
