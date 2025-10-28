/**
 * Word database with hints for the Draw & Guess Game
 */

import type { HintSuggestion, LetterSubstitution } from '../../shared/types/models.js';

export interface WordData {
  word: string;
  tier: 'easy' | 'medium' | 'hard';
  hints: HintSuggestion[];
}

/**
 * Validates that a substitution involves exactly one character
 */
function validateSubstitution(sub: LetterSubstitution): boolean {
  return sub.original.length === 1 && sub.replacement.length <= 1;
}

/**
 * Creates a letter substitution object
 */
function createSubstitution(original: string, replacement: string): LetterSubstitution {
  const sub: LetterSubstitution = {
    original,
    replacement,
    display: replacement === '' ? `${original} = (remove)` : `${original} = ${replacement}`,
  };
  
  if (!validateSubstitution(sub)) {
    throw new Error(`Invalid substitution: ${original} -> ${replacement}. Must be exactly one character.`);
  }
  
  return sub;
}

/**
 * Easy tier words (levels 1-10)
 */
export const EASY_WORDS: WordData[] = [
  {
    word: 'SUNFLOWER',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['SUN', 'FLOWER'],
        substitutions: [],
        description: 'Draw the sun and a flower',
      },
      {
        type: 'alternative',
        breakdown: ['SON', 'FLOWER'],
        substitutions: [createSubstitution('U', 'O')],
        description: 'Draw a son and a flower (U = O)',
      },
    ],
  },
  {
    word: 'RAINBOW',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['RAIN', 'BOW'],
        substitutions: [],
        description: 'Draw rain and a bow',
      },
    ],
  },
  {
    word: 'FOOTBALL',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['FOOT', 'BALL'],
        substitutions: [],
        description: 'Draw a foot and a ball',
      },
    ],
  },
  {
    word: 'BUTTERFLY',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['BUTTER', 'FLY'],
        substitutions: [],
        description: 'Draw butter and a fly',
      },
    ],
  },
  {
    word: 'SNOWMAN',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['SNOW', 'MAN'],
        substitutions: [],
        description: 'Draw snow and a man',
      },
    ],
  },
  {
    word: 'STARFISH',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['STAR', 'FISH'],
        substitutions: [],
        description: 'Draw a star and a fish',
      },
    ],
  },
  {
    word: 'CUPCAKE',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['CUP', 'CAKE'],
        substitutions: [],
        description: 'Draw a cup and a cake',
      },
    ],
  },
  {
    word: 'FIREFLY',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['FIRE', 'FLY'],
        substitutions: [],
        description: 'Draw fire and a fly',
      },
    ],
  },
  {
    word: 'MOONLIGHT',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['MOON', 'LIGHT'],
        substitutions: [],
        description: 'Draw the moon and light',
      },
    ],
  },
  {
    word: 'SEASHELL',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['SEA', 'SHELL'],
        substitutions: [],
        description: 'Draw the sea and a shell',
      },
    ],
  },
];

/**
 * Medium tier words (levels 11-25)
 */
export const MEDIUM_WORDS: WordData[] = [
  {
    word: 'NIGHTMARE',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['NIGHT', 'MARE'],
        substitutions: [],
        description: 'Draw night and a mare (female horse)',
      },
      {
        type: 'alternative',
        breakdown: ['KNIGHT', 'MARE'],
        substitutions: [createSubstitution('I', 'K')],
        description: 'Draw a knight and a mare (I = K)',
      },
    ],
  },
  {
    word: 'UNDERSTAND',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['UNDER', 'STAND'],
        substitutions: [],
        description: 'Draw something under and someone standing',
      },
    ],
  },
  {
    word: 'BREAKFAST',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['BREAK', 'FAST'],
        substitutions: [],
        description: 'Draw something breaking and fast movement',
      },
    ],
  },
  {
    word: 'OUTSTANDING',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['OUT', 'STANDING'],
        substitutions: [],
        description: 'Draw out and someone standing',
      },
    ],
  },
  {
    word: 'WATERFALL',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['WATER', 'FALL'],
        substitutions: [],
        description: 'Draw water and falling',
      },
    ],
  },
  {
    word: 'LIGHTHOUSE',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['LIGHT', 'HOUSE'],
        substitutions: [],
        description: 'Draw light and a house',
      },
    ],
  },
  {
    word: 'HANDSHAKE',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['HAND', 'SHAKE'],
        substitutions: [],
        description: 'Draw a hand and shaking',
      },
    ],
  },
  {
    word: 'KEYBOARD',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['KEY', 'BOARD'],
        substitutions: [],
        description: 'Draw a key and a board',
      },
    ],
  },
  {
    word: 'BACKPACK',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['BACK', 'PACK'],
        substitutions: [],
        description: 'Draw a back and a pack',
      },
    ],
  },
  {
    word: 'EYEBROW',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['EYE', 'BROW'],
        substitutions: [],
        description: 'Draw an eye and a brow',
      },
      {
        type: 'alternative',
        breakdown: ['I', 'BROW'],
        substitutions: [createSubstitution('E', '')],
        description: 'Draw the letter I and a brow (remove E)',
      },
    ],
  },
];

/**
 * Hard tier words (levels 26+)
 */
export const HARD_WORDS: WordData[] = [
  {
    word: 'MISUNDERSTAND',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['MISS', 'UNDER', 'STAND'],
        substitutions: [],
        description: 'Draw miss, under, and stand',
      },
    ],
  },
  {
    word: 'NEVERTHELESS',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['NEVER', 'THE', 'LESS'],
        substitutions: [],
        description: 'Draw never, the, and less',
      },
    ],
  },
  {
    word: 'EXTRAORDINARY',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['EXTRA', 'ORDINARY'],
        substitutions: [],
        description: 'Draw extra and ordinary',
      },
    ],
  },
  {
    word: 'OVERWHELM',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['OVER', 'WHELM'],
        substitutions: [],
        description: 'Draw over and whelm (to engulf)',
      },
    ],
  },
  {
    word: 'THUNDERSTORM',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['THUNDER', 'STORM'],
        substitutions: [],
        description: 'Draw thunder and a storm',
      },
    ],
  },
  {
    word: 'GRASSHOPPER',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['GRASS', 'HOPPER'],
        substitutions: [],
        description: 'Draw grass and a hopper',
      },
    ],
  },
  {
    word: 'SKATEBOARD',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['SKATE', 'BOARD'],
        substitutions: [],
        description: 'Draw a skate and a board',
      },
    ],
  },
  {
    word: 'FINGERPRINT',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['FINGER', 'PRINT'],
        substitutions: [],
        description: 'Draw a finger and print',
      },
    ],
  },
  {
    word: 'EARTHQUAKE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['EARTH', 'QUAKE'],
        substitutions: [],
        description: 'Draw earth and quake',
      },
    ],
  },
  {
    word: 'STRAWBERRY',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['STRAW', 'BERRY'],
        substitutions: [],
        description: 'Draw a straw and a berry',
      },
    ],
  },
];

/**
 * Get all words for a specific tier
 */
export function getWordsByTier(tier: 'easy' | 'medium' | 'hard'): WordData[] {
  switch (tier) {
    case 'easy':
      return EASY_WORDS;
    case 'medium':
      return MEDIUM_WORDS;
    case 'hard':
      return HARD_WORDS;
  }
}

/**
 * Get a random word from a specific tier
 */
export function getRandomWord(tier: 'easy' | 'medium' | 'hard'): WordData {
  const words = getWordsByTier(tier);
  const randomIndex = Math.floor(Math.random() * words.length);
  const word = words[randomIndex];
  if (!word) {
    throw new Error(`No words available for tier: ${tier}`);
  }
  return word;
}

/**
 * Get all words across all tiers
 */
export function getAllWords(): WordData[] {
  return [...EASY_WORDS, ...MEDIUM_WORDS, ...HARD_WORDS];
}

/**
 * Find word data by word string
 */
export function findWordData(word: string): WordData | undefined {
  return getAllWords().find(w => w.word.toUpperCase() === word.toUpperCase());
}

/**
 * Initialize word pools in Redis
 */
export async function initializeWordPools(redis: any): Promise<void> {
  // Store words as JSON arrays in Redis
  const easyWords = EASY_WORDS.map(w => w.word);
  const mediumWords = MEDIUM_WORDS.map(w => w.word);
  const hardWords = HARD_WORDS.map(w => w.word);
  
  await redis.set('words:easy', JSON.stringify(easyWords));
  await redis.set('words:medium', JSON.stringify(mediumWords));
  await redis.set('words:hard', JSON.stringify(hardWords));
  
  console.log(`Initialized word pools: ${easyWords.length} easy, ${mediumWords.length} medium, ${hardWords.length} hard`);
}
