// ============================================================================
// data.js — Default memories, superlatives, pact items, SVG poster art,
// localStorage persistence & shareable URL hash encoding
// ============================================================================

const STORAGE_KEY = 'midnight_2027_bsfs_v2';

export const DEFAULT_CONFIG = {
  squadName: 'My Ride-or-Dies',
  fromName: 'Your Favorite Chaotic Human',
  skyWord: 'BESTIES',
  letter:
    "Thank you for every teasing session, playful beating, awful joke, endless belly laugh, and every single drop of hot tea we spilled this year. If 2026 was a movie, you were literally the whole soundtrack and the comedy relief. Here's to louder laughs, spicier gossip, bolder risks, and making 2027 our absolute peak era together."
};

export const POLAROIDS = [
  {
    id: 'p1',
    date: 'MEMORY 01',
    caption: 'All smiles before the roasting',
    stamp: 'Tea HQ',
    note: 'Two minutes of posing like angels, followed by two hours of spilling the hottest tea, cracking inside jokes, and roasting each other with zero mercy.',
    tilt: -2.4,
    art: 'assets/memories/mem-1.jpg',
    pos: 'center 22%'
  },
  {
    id: 'p2',
    date: 'MEMORY 02',
    caption: 'Partners in crime & gossip',
    stamp: 'Spilling Tea',
    note: 'Whenever we catch up, the tea gets served piping hot. Endless giggles, dramatic whispering, and laughing until our cheeks actually hurt.',
    tilt: 2.1,
    art: 'assets/memories/mem-2.jpg',
    pos: 'center 24%'
  },
  {
    id: 'p3',
    date: 'TEACHER’S DAY',
    caption: 'Ma’am’s “innocent” victim',
    stamp: 'Caught Live',
    note: 'That sweet "I did nothing wrong" face fooled nobody. Behind that innocent smile is someone who starts half the teasing and escapes every beating!',
    tilt: -1.6,
    art: 'assets/memories/mem-3.jpg',
    pos: 'center 26%'
  },
  {
    id: 'p4',
    date: 'TEACHER’S DAY',
    caption: 'Official ear-pulling ceremony',
    stamp: 'Playful Beating',
    note: 'Proof that zero excuses can save you from a classic ear-twist! Still grinning straight through the beating while the whole squad cracked up.',
    tilt: 2.6,
    art: 'assets/memories/mem-4.jpg',
    pos: 'center 26%'
  },
  {
    id: 'p5',
    date: 'SQUAD HANG',
    caption: 'The gossip committee',
    stamp: 'Zero Filter',
    note: 'Four legends, one tiny couch, unlimited jokes, and enough spicy tea to keep the group chat busy well into 2027.',
    tilt: -2.0,
    art: 'assets/memories/mem-5.jpg',
    pos: 'center 22%'
  },
  {
    id: 'p6',
    date: 'NIGHT VIBES',
    caption: 'Late-night jokes & drama',
    stamp: 'No Chill',
    note: 'We spent ten minutes just "saying bye" and somehow squeezed in three more rounds of teasing, fresh rumors, and loud uncontrollable laughs.',
    tilt: 1.9,
    art: 'assets/memories/mem-6.jpg',
    pos: 'center 22%'
  },
  {
    id: 'p7',
    date: 'FULL CREW',
    caption: 'Whole gang, max chaos',
    stamp: 'Core Squad',
    note: 'Put all of us in one room and the volume shoots to 100 — nonstop teasing, friendly smacks, belly laughs, and hot tea pouring nonstop.',
    tilt: -1.5,
    art: 'assets/memories/mem-7.jpg',
    pos: 'center 20%'
  },
  {
    id: 'p8',
    date: 'TRIO CHAOS',
    caption: 'Trouble, tripled',
    stamp: 'Certified Chaos',
    note: 'Three brains sharing one questionable idea. One second we’re posing with thumbs up, the next someone’s getting playfully beaten for a terrible joke.',
    tilt: 2.3,
    art: 'assets/memories/mem-8.jpg',
    pos: 'center 22%'
  },
  {
    id: 'p9',
    date: 'CELEBRATION',
    caption: 'Cake, music & pure roasts',
    stamp: 'Best Day Ever',
    note: 'Loud speaker, yellow cake, playful scoldings, endless inside jokes, and the loudest laughs of the entire year. Unbeatable crew forever!',
    tilt: -2.2,
    art: 'assets/memories/mem-9.jpg',
    pos: 'center 22%'
  }
];

export const AWARDS = [
  {
    id: 'a1',
    emoji: '🏆',
    category: 'MOST RELIABLE LIE',
    title: '“I’m literally 5 mins away”',
    sub: '(Has not left the house yet)'
  },
  {
    id: 'a2',
    emoji: '🛋️',
    category: 'PHD IN VIBES',
    title: 'The Unofficial Therapist',
    sub: 'Free advice + brutal honesty 24/7'
  },
  {
    id: 'a3',
    emoji: '✈️',
    category: '2027 PROMOTION',
    title: 'World Tour Co-Captain',
    sub: 'Making the group chat trip real'
  },
  {
    id: 'a4',
    emoji: '📱',
    category: 'HALL OF FAME',
    title: 'Emergency Meme Dealer',
    sub: 'Saving our sanity every single week'
  }
];

export const PACT_ITEMS = [
  'At least ONE trip that actually leaves the group chat',
  'Say YES to spontaneous late-night food runs',
  'Never ghost when someone sends "bro call me"',
  'Take more blurry candid pics together',
  'Hype each other up louder than the doubters'
];

export const DEFAULT_WISHES = [
  { text: 'Finally making the group trip real!', author: 'Squad', color: 'amber', emoji: '✈️' },
  { text: 'Peace, wealth & zero toxic energy', author: '2027', color: 'rose', emoji: '✨' },
  { text: 'More rooftop nights like this', author: 'Always', color: 'peach', emoji: '🥂' },
  { text: 'Health & crazy wins for everyone', author: 'Us', color: 'mint', emoji: '🫶' }
];

// Base64 URL-safe encode/decode for shareable links
export function encodeShareConfig(config) {
  try {
    const json = JSON.stringify({
      s: config.squadName,
      f: config.fromName,
      w: config.skyWord,
      l: config.letter
    });
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeShareConfig(hashStr) {
  try {
    const match = hashStr.match(/#cfg=([A-Za-z0-9\-_]+)/);
    if (!match) return null;
    const base64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes));
    return {
      squadName: typeof data.s === 'string' ? data.s.slice(0, 32) : DEFAULT_CONFIG.squadName,
      fromName: typeof data.f === 'string' ? data.f.slice(0, 24) : DEFAULT_CONFIG.fromName,
      skyWord: typeof data.w === 'string' ? data.w.slice(0, 12) : DEFAULT_CONFIG.skyWord,
      letter: typeof data.l === 'string' ? data.l.slice(0, 500) : DEFAULT_CONFIG.letter
    };
  } catch {
    return null;
  }
}

export function loadState() {
  const fromHash = decodeShareConfig(window.location.hash || '');
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {};
  } catch {
    stored = {};
  }

  return {
    config: {
      ...DEFAULT_CONFIG,
      ...(stored.config || {}),
      ...(fromHash || {})
    },
    wishes: Array.isArray(stored.wishes) && stored.wishes.length ? stored.wishes : [...DEFAULT_WISHES],
    pact: Array.isArray(stored.pact) ? stored.pact : [],
    cheers: typeof stored.cheers === 'number' ? stored.cheers : 0,
    photos: stored.photos && typeof stored.photos === 'object' ? stored.photos : {}
  };
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors if user uploads huge photos
  }
}
