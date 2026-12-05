export interface LockScreenConfig {
  title: string;
  subtitle: string;
  promptText: string;
  unlockWord: string;
  footerText: string;
}

export interface DesktopConfig {
  brandName: string;
  wrappedAppName: string;
  quizAppName: string;
  terminalAppName: string;
}

export interface LoveWrappedConfig {
  pageTitle: string;
  heroTitle: string;
  heroSubtitleSuffix: string;
  partnerAInitial: string;
  partnerBInitial: string;
  partnerAName: string;
  partnerBName: string;
  partnerAWords: string;
  partnerBWords: string;
  partnerAPercent: number;
  partnerBPercent: number;
  quickMessages: string;
  quickCalls: string;
  quickLoveWords: string;
  quickDaysTogether: string;
  memoriesTitle: string;
  memoriesButtonText: string;
  collageTitle: string;
  collageSubtitle: string;
  galleryTitle: string;
  gallerySubtitle: string;
  footerTitle: string;
  footerSubtitle: string;
}

export interface SongMetadata {
  title: string;
  artist: string;
  filename: string;
  spotifyUrl?: string;
}

export type StatTileType = 'counter' | 'date' | 'location' | 'text' | 'progress';

export interface StatMetadata {
  title: string;
  subtitle: string;
  icon: string;
  type: StatTileType;
  value: string;
  max?: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  emoji: string;
}

export interface QuizConfig {
  title: string;
  questions: QuizQuestion[];
}

export interface TerminalCustomCommand {
  command: string;
  description: string;
  output: string[];
}

export type TerminalListKey =
  | 'pickup'
  | 'date'
  | 'memory'
  | 'fortune'
  | 'kiss'
  | 'hug'
  | 'compliment'
  | 'poem'
  | 'quote'
  | 'song'
  | 'future'
  | 'mood'
  | 'weather';

export interface TerminalConfig {
  title: string;
  welcomeLines: string[];
  statsLines: {
    daysTogether: string;
    messagesSent: string;
    callsMade: string;
    emojisShared: string;
    loveYouCount: string;
    happinessLevel: string;
  };
  lists: Record<TerminalListKey, string[]>;
  customCommands: TerminalCustomCommand[];
}

export interface SiteMetadata {
  lockScreen: LockScreenConfig;
  desktop: DesktopConfig;
  loveWrapped: LoveWrappedConfig;
  songs: SongMetadata[];
  stats: StatMetadata[];
  quiz: QuizConfig;
  terminal: TerminalConfig;
}

export const IMAGE_SLOTS = [
  { name: 'collage.jpg', label: 'Collage / Memories Modal' },
  { name: 'memory1.jpg', label: 'Memory 1 (Song 1 Card)' },
  { name: 'memory2.jpg', label: 'Memory 2 (Song 2 Card)' },
  { name: 'memory3.jpg', label: 'Memory 3 (Song 3 Card)' },
  { name: 'memory4.jpg', label: 'Memory 4 (Song 4 Card)' },
  { name: 'memory5.jpg', label: 'Memory 5 (Song 5 Card)' },
  { name: 'memory6.jpg', label: 'Memory 6 (Song 6 Card)' },
] as const;

export const SONG_SLOTS = [
  { name: 'song1.mp3', label: 'Song 1' },
  { name: 'song2.mp3', label: 'Song 2' },
  { name: 'song3.mp3', label: 'Song 3' },
  { name: 'song4.mp3', label: 'Song 4' },
  { name: 'song5.mp3', label: 'Song 5' },
  { name: 'song6.mp3', label: 'Song 6' },
] as const;

export const DEFAULT_STATS: StatMetadata[] = [
  { title: 'Days Together', value: '', subtitle: 'and counting... 💕', icon: '📅', type: 'counter' },
  { title: 'Relationship Started', value: '', subtitle: 'best decision ever', icon: '🌟', type: 'date' },
  { title: 'First Date', value: '', subtitle: 'Christmas magic ✨', icon: '🎄', type: 'date' },
  { title: 'First Kiss', value: '', subtitle: 'butterflies everywhere', icon: '💋', type: 'location' },
  { title: 'First Hug', value: '', subtitle: 'home in your arms', icon: '🤗', type: 'location' },
  { title: 'Best Day', value: '', subtitle: 'guess what happened... 😉', icon: '🎉', type: 'date' },
  { title: 'Most Used Word', value: '', subtitle: 'so stubborn! 😂', icon: '💬', type: 'text' },
  { title: 'Total Messages', value: '', subtitle: 'never running out of words', icon: '📱', type: 'progress', max: 700000 },
  { title: 'Her Words', value: '', subtitle: 'always has more to say 💖', icon: '👩‍💋‍👨', type: 'progress', max: 40000 },
  { title: 'His Words', value: '', subtitle: 'quality over quantity 😎', icon: '👨‍💋‍👩', type: 'progress', max: 40000 },
  { title: 'Reels Shared', value: '', subtitle: 'sharing laughs daily', icon: '🎬', type: 'progress', max: 20000 },
  { title: 'Love Count', value: '', subtitle: 'never enough I love yous', icon: '❤️', type: 'progress', max: 15000 },
  { title: 'I Love You Count', value: '', subtitle: 'the perfect number 😏', icon: '💘', type: 'counter' },
  { title: 'Busiest Day', value: '', subtitle: 'starting weeks with love', icon: '📆', type: 'text' },
  { title: 'Longest Call', value: '', subtitle: "time flies when you're happy", icon: '📞', type: 'counter' },
  { title: 'Total Calls', value: '', subtitle: 'hearing your voice daily', icon: '☎️', type: 'progress', max: 500 },
  { title: 'Emojis Sent', value: '', subtitle: 'expressing love in pixels', icon: '😍', type: 'progress', max: 5000 },
  { title: 'Top Song', value: '', subtitle: 'our repeat anthem', icon: '🎵', type: 'text' },
];

export const DEFAULT_QUIZ_QUESTIONS: QuizQuestion[] = [
  { question: 'How much we have texted in total?', options: ['600,000', '150,000', '650,000', '400,000'], correct: 2, emoji: '💬' },
  { question: 'Which emoji we have used the most?', options: ['♥', '😭', '🫠', '🙂'], correct: 1, emoji: '😭' },
  { question: 'Who uses more words per message?', options: ['Partner A', 'Partner B', 'Equal'], correct: 0, emoji: '📝' },
  { question: 'Who has criticized more?', options: ['Partner A', 'Partner B', 'Equal'], correct: 2, emoji: '🤔' },
  { question: 'Who has complimented more?', options: ['Partner A', 'Partner B', 'Equal'], correct: 1, emoji: '🥰' },
  { question: 'Who has messaged more?', options: ['Partner A', 'Partner B', 'Equal'], correct: 0, emoji: '📱' },
  { question: 'Most used word of Partner A?', options: ['Hi', 'Bye', 'No', 'shut up'], correct: 0, emoji: '🗣️' },
  { question: 'Most used word of Partner B?', options: ['YOO', 'damnn', 'sorry', 'love you'], correct: 3, emoji: '💭' },
  { question: 'Do we have same interest love?', options: ['Yes', 'No'], correct: 1, emoji: '🎯' },
  { question: 'Who is more supportive?', options: ['Partner A', 'Partner B'], correct: 0, emoji: '🤝' },
  {
    question: 'Advice for Partner B in relationship that Partner A wants to give?',
    options: ['continue being supportive', 'more openness to feelings', 'have more patience', 'I like him as he is!!'],
    correct: 3,
    emoji: '💝',
  },
];

export const TERMINAL_COMMAND_META: { key: TerminalListKey; label: string; description: string }[] = [
  { key: 'pickup', label: 'pickup', description: 'Romantic pickup lines' },
  { key: 'date', label: 'date', description: 'Future date ideas' },
  { key: 'memory', label: 'memory', description: 'Random shared memories' },
  { key: 'fortune', label: 'fortune', description: 'Love fortunes' },
  { key: 'kiss', label: 'kiss', description: 'Virtual kisses' },
  { key: 'hug', label: 'hug', description: 'Virtual warm hugs' },
  { key: 'compliment', label: 'compliment', description: 'Sweet compliments' },
  { key: 'poem', label: 'poem', description: 'Love poems' },
  { key: 'quote', label: 'quote', description: 'Romantic quotes' },
  { key: 'song', label: 'song', description: 'Recommended songs' },
  { key: 'future', label: 'future', description: 'Future predictions' },
  { key: 'mood', label: 'mood', description: 'Romantic mood presets' },
  { key: 'weather', label: 'weather', description: 'Love weather forecasts' },
];

export const DEFAULT_SITE_METADATA: SiteMetadata = {
  lockScreen: {
    title: 'Love OS',
    subtitle: 'Locked with Love 💝',
    promptText: 'Say "open" or "I love you" to unlock your heart',
    unlockWord: 'open, i love you',
    footerText: 'Made with love',
  },
  desktop: {
    brandName: 'Love OS',
    wrappedAppName: 'Love Wrapped 2025',
    quizAppName: 'Guess the Moment',
    terminalAppName: 'Terminal of Love',
  },
  loveWrapped: {
    pageTitle: 'Love Wrapped 2025',
    heroTitle: 'Your Love Story',
    heroSubtitleSuffix: 'days of magic, laughter, and endless love 💕',
    partnerAInitial: 'A',
    partnerBInitial: 'B',
    partnerAName: 'Partner A',
    partnerBName: 'Partner B',
    partnerAWords: '',
    partnerBWords: '',
    partnerAPercent: 50,
    partnerBPercent: 50,
    quickMessages: '',
    quickCalls: '',
    quickLoveWords: '',
    quickDaysTogether: '',
    memoriesTitle: 'Our Precious Memories 💝',
    memoriesButtonText: 'Click to see our memories ✨',
    collageTitle: 'Our Beautiful Journey 💕',
    collageSubtitle: 'Every moment with you is a treasure worth remembering',
    galleryTitle: 'Memory Music Gallery 🎵',
    gallerySubtitle: 'Flip the cards to play our favorite songs',
    footerTitle: "Here's to many more wrapped years together 💕",
    footerSubtitle: 'Every day with you feels like a celebration of love',
  },
  songs: SONG_SLOTS.map((slot) => ({
    title: '',
    artist: '',
    filename: slot.name,
    spotifyUrl: '',
  })),
  stats: DEFAULT_STATS,
  quiz: {
    title: 'Love Quiz',
    questions: DEFAULT_QUIZ_QUESTIONS,
  },
  terminal: {
    title: '💻 Enhanced Terminal of Love',
    welcomeLines: [
      'Love OS Terminal v2.0',
      'Welcome to the Enhanced Terminal of Love 💕',
      'Type "help" to see all available commands',
      '',
    ],
    statsLines: {
      daysTogether: '',
      messagesSent: '',
      callsMade: '',
      emojisShared: '',
      loveYouCount: '',
      happinessLevel: 'Infinite 💖',
    },
    lists: {
      pickup: [],
      date: [],
      memory: [],
      fortune: [],
      kiss: [],
      hug: [],
      compliment: [],
      poem: [],
      quote: [],
      song: [],
      future: [],
      mood: [],
      weather: [],
    },
    customCommands: [],
  },
};

export function mergeSiteMetadataWithDefaults(
  incoming?: Partial<SiteMetadata> | null,
): SiteMetadata {
  if (!incoming) return structuredClone(DEFAULT_SITE_METADATA);

  return {
    lockScreen: {
      ...DEFAULT_SITE_METADATA.lockScreen,
      ...(incoming.lockScreen ?? {}),
    },
    desktop: {
      ...DEFAULT_SITE_METADATA.desktop,
      ...(incoming.desktop ?? {}),
    },
    loveWrapped: {
      ...DEFAULT_SITE_METADATA.loveWrapped,
      ...(incoming.loveWrapped ?? {}),
    },
    songs: SONG_SLOTS.map((slot, idx) => ({
      title: incoming.songs?.[idx]?.title ?? '',
      artist: incoming.songs?.[idx]?.artist ?? '',
      filename: incoming.songs?.[idx]?.filename || slot.name,
      spotifyUrl: incoming.songs?.[idx]?.spotifyUrl ?? '',
    })),
    stats:
      Array.isArray(incoming.stats) && incoming.stats.length > 0
        ? incoming.stats
        : structuredClone(DEFAULT_STATS),
    quiz: {
      title: incoming.quiz?.title || DEFAULT_SITE_METADATA.quiz.title,
      questions:
        Array.isArray(incoming.quiz?.questions) && incoming.quiz.questions.length > 0
          ? incoming.quiz.questions
          : structuredClone(DEFAULT_QUIZ_QUESTIONS),
    },
    terminal: {
      title: incoming.terminal?.title || DEFAULT_SITE_METADATA.terminal.title,
      welcomeLines:
        Array.isArray(incoming.terminal?.welcomeLines) && incoming.terminal.welcomeLines.length > 0
          ? incoming.terminal.welcomeLines
          : [...DEFAULT_SITE_METADATA.terminal.welcomeLines],
      statsLines: {
        ...DEFAULT_SITE_METADATA.terminal.statsLines,
        ...(incoming.terminal?.statsLines ?? {}),
      },
      lists: {
        ...DEFAULT_SITE_METADATA.terminal.lists,
        ...(incoming.terminal?.lists ?? {}),
      },
      customCommands: Array.isArray(incoming.terminal?.customCommands)
        ? incoming.terminal.customCommands
        : [],
    },
  };
}
