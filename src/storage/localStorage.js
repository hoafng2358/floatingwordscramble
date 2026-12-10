const STORAGE_KEYS = {
  SENTENCE_SETS: 'fws_sentence_sets_v1',
  SETTINGS: 'fws_game_settings_v1',
  ACTIVE_FONT_ID: 'fws_active_font_id_v1',
};

export const DEFAULT_SENTENCE_SETS = [
  {
    id: 'set-grade6-daily',
    name: 'Grade 6 - Unit 1: My New School & Daily Routines',
    sentences: [
      'She is reading a book in the library.',
      'We always do our homework after dinner.',
      'My new school has a large playground.',
      'They are playing football in the schoolyard.',
      'How do you go to school every morning?',
      'Phong usually wears his uniform on Mondays.'
    ]
  },
  {
    id: 'set-grade7-hobbies',
    name: 'Grade 7 - Unit 2: Healthy Living & Hobbies',
    sentences: [
      'Collecting stamps is my favorite hobby.',
      'You should eat more vegetables and fruit.',
      'My brother enjoys building models in his free time.',
      'Do you like swimming or cycling on weekends?',
      'Getting enough sleep helps you stay healthy.'
    ]
  },
  {
    id: 'set-grade8-leisure',
    name: 'Grade 8 - Unit 3: Leisure Time & Teenagers',
    sentences: [
      'Teenagers often hang out with friends at the mall.',
      'She prefers reading novels to watching television.',
      'We are preparing for our English speaking contest.',
      'Could you tell me the way to the museum?',
      'Learning English through games makes lessons exciting!'
    ]
  }
];

export const DEFAULT_SETTINGS = {
  selectedSetId: 'set-grade6-daily',
  gameMode: 'single', // 'single' | 'pvp'
  questionOrder: 'sequential', // 'sequential' | 'random'
  floatingSpeed: 'normal', // 'slow' | 'normal' | 'fast'
  soundEnabled: true,
  pvpMode: 'first-to-finish', // 'first-to-finish' | 'score-challenge'
  countdownEnabled: false,
  countdownSeconds: 180, // 3 minutes default
  tieBreakerRule: 'accuracy', // 'accuracy' | 'draw'
};

export function loadSentenceSets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SENTENCE_SETS);
    if (!raw) {
      saveSentenceSets(DEFAULT_SENTENCE_SETS);
      return DEFAULT_SENTENCE_SETS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return DEFAULT_SENTENCE_SETS;
    }
    return parsed;
  } catch (err) {
    console.error('Failed to load sentence sets:', err);
    return DEFAULT_SENTENCE_SETS;
  }
}

export function saveSentenceSets(sets) {
  try {
    localStorage.setItem(STORAGE_KEYS.SENTENCE_SETS, JSON.stringify(sets));
  } catch (err) {
    console.error('Failed to save sentence sets:', err);
  }
}

export function loadGameSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (err) {
    console.error('Failed to load settings:', err);
    return DEFAULT_SETTINGS;
  }
}

export function saveGameSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings:', err);
  }
}

export function getActiveFontId() {
  return localStorage.getItem(STORAGE_KEYS.ACTIVE_FONT_ID) || 'default';
}

export function setActiveFontId(fontId) {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_FONT_ID, fontId || 'default');
}
