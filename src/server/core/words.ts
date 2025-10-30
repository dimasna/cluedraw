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
  {
    word: 'HOTDOG',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['HOT', 'DOG'],
        substitutions: [],
        description: 'Draw hot and a dog',
      },
    ],
  },
  {
    word: 'BASEBALL',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['BASE', 'BALL'],
        substitutions: [],
        description: 'Draw a base and a ball',
      },
    ],
  },
  {
    word: 'PANCAKE',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['PAN', 'CAKE'],
        substitutions: [],
        description: 'Draw a pan and a cake',
      },
    ],
  },
  {
    word: 'DOORBELL',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['DOOR', 'BELL'],
        substitutions: [],
        description: 'Draw a door and a bell',
      },
    ],
  },
  {
    word: 'TOOTHBRUSH',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['TOOTH', 'BRUSH'],
        substitutions: [],
        description: 'Draw a tooth and a brush',
      },
    ],
  },
  {
    word: 'MAILBOX',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['MAIL', 'BOX'],
        substitutions: [],
        description: 'Draw mail and a box',
      },
    ],
  },
  {
    word: 'SANDBOX',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['SAND', 'BOX'],
        substitutions: [],
        description: 'Draw sand and a box',
      },
    ],
  },
  {
    word: 'POPCORN',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['POP', 'CORN'],
        substitutions: [],
        description: 'Draw pop and corn',
      },
    ],
  },
  {
    word: 'BEEHIVE',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['BEE', 'HIVE'],
        substitutions: [],
        description: 'Draw a bee and a hive',
      },
    ],
  },
  {
    word: 'ICECREAM',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['ICE', 'CREAM'],
        substitutions: [],
        description: 'Draw ice and cream',
      },
    ],
  },
  {
    word: 'TEACUP',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['TEA', 'CUP'],
        substitutions: [],
        description: 'Draw tea and a cup',
      },
    ],
  },
  {
    word: 'BOOKWORM',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['BOOK', 'WORM'],
        substitutions: [],
        description: 'Draw a book and a worm',
      },
    ],
  },
  {
    word: 'CAMPFIRE',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['CAMP', 'FIRE'],
        substitutions: [],
        description: 'Draw a camp and fire',
      },
    ],
  },
  {
    word: 'GOLDFISH',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['GOLD', 'FISH'],
        substitutions: [],
        description: 'Draw gold and a fish',
      },
    ],
  },
  {
    word: 'LADYBUG',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['LADY', 'BUG'],
        substitutions: [],
        description: 'Draw a lady and a bug',
      },
    ],
  },
  {
    word: 'BLUEBERRY',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['BLUE', 'BERRY'],
        substitutions: [],
        description: 'Draw blue and a berry',
      },
    ],
  },
  {
    word: 'AIRPLANE',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['AIR', 'PLANE'],
        substitutions: [],
        description: 'Draw air and a plane',
      },
    ],
  },
  {
    word: 'BIRTHDAY',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['BIRTH', 'DAY'],
        substitutions: [],
        description: 'Draw birth and day',
      },
    ],
  },
  {
    word: 'SUNSHINE',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['SUN', 'SHINE'],
        substitutions: [],
        description: 'Draw the sun and shine',
      },
    ],
  },
  {
    word: 'JELLYFISH',
    tier: 'easy',
    hints: [
      {
        type: 'primary',
        breakdown: ['JELLY', 'FISH'],
        substitutions: [],
        description: 'Draw jelly and a fish',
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
  {
    word: 'SIDEWALK',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['SIDE', 'WALK'],
        substitutions: [],
        description: 'Draw side and walk',
      },
    ],
  },
  {
    word: 'MOONWALK',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['MOON', 'WALK'],
        substitutions: [],
        description: 'Draw the moon and walk',
      },
    ],
  },
  {
    word: 'FIREPLACE',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['FIRE', 'PLACE'],
        substitutions: [],
        description: 'Draw fire and a place',
      },
    ],
  },
  {
    word: 'NOTEBOOK',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['NOTE', 'BOOK'],
        substitutions: [],
        description: 'Draw a note and a book',
      },
    ],
  },
  {
    word: 'SNOWBALL',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['SNOW', 'BALL'],
        substitutions: [],
        description: 'Draw snow and a ball',
      },
    ],
  },
  {
    word: 'UPSTAIRS',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['UP', 'STAIRS'],
        substitutions: [],
        description: 'Draw up and stairs',
      },
    ],
  },
  {
    word: 'DOWNHILL',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['DOWN', 'HILL'],
        substitutions: [],
        description: 'Draw down and a hill',
      },
    ],
  },
  {
    word: 'OVERCOAT',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['OVER', 'COAT'],
        substitutions: [],
        description: 'Draw over and a coat',
      },
    ],
  },
  {
    word: 'UNDERGROUND',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['UNDER', 'GROUND'],
        substitutions: [],
        description: 'Draw under and ground',
      },
    ],
  },
  {
    word: 'SUNGLASSES',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['SUN', 'GLASSES'],
        substitutions: [],
        description: 'Draw the sun and glasses',
      },
    ],
  },
  {
    word: 'HORSESHOE',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['HORSE', 'SHOE'],
        substitutions: [],
        description: 'Draw a horse and a shoe',
      },
    ],
  },
  {
    word: 'DRAGONFLY',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['DRAGON', 'FLY'],
        substitutions: [],
        description: 'Draw a dragon and a fly',
      },
    ],
  },
  {
    word: 'PINEAPPLE',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['PINE', 'APPLE'],
        substitutions: [],
        description: 'Draw a pine and an apple',
      },
    ],
  },
  {
    word: 'BLACKBOARD',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['BLACK', 'BOARD'],
        substitutions: [],
        description: 'Draw black and a board',
      },
    ],
  },
  {
    word: 'CLOCKWORK',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['CLOCK', 'WORK'],
        substitutions: [],
        description: 'Draw a clock and work',
      },
    ],
  },
  {
    word: 'CROSSWORD',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['CROSS', 'WORD'],
        substitutions: [],
        description: 'Draw a cross and a word',
      },
    ],
  },
  {
    word: 'FOOTSTEP',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['FOOT', 'STEP'],
        substitutions: [],
        description: 'Draw a foot and a step',
      },
    ],
  },
  {
    word: 'HEADPHONE',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['HEAD', 'PHONE'],
        substitutions: [],
        description: 'Draw a head and a phone',
      },
    ],
  },
  {
    word: 'MOONBEAM',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['MOON', 'BEAM'],
        substitutions: [],
        description: 'Draw the moon and a beam',
      },
    ],
  },
  {
    word: 'PAINTBRUSH',
    tier: 'medium',
    hints: [
      {
        type: 'primary',
        breakdown: ['PAINT', 'BRUSH'],
        substitutions: [],
        description: 'Draw paint and a brush',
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
  {
    word: 'ROLLERCOASTER',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['ROLLER', 'COASTER'],
        substitutions: [],
        description: 'Draw a roller and a coaster',
      },
    ],
  },
  {
    word: 'CANDLESTICK',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['CANDLE', 'STICK'],
        substitutions: [],
        description: 'Draw a candle and a stick',
      },
    ],
  },
  {
    word: 'CHESSBOARD',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['CHESS', 'BOARD'],
        substitutions: [],
        description: 'Draw chess and a board',
      },
    ],
  },
  {
    word: 'CLOCKTOWER',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['CLOCK', 'TOWER'],
        substitutions: [],
        description: 'Draw a clock and a tower',
      },
    ],
  },
  {
    word: 'COUNTRYSIDE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['COUNTRY', 'SIDE'],
        substitutions: [],
        description: 'Draw country and side',
      },
    ],
  },
  {
    word: 'DRAGONBOAT',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['DRAGON', 'BOAT'],
        substitutions: [],
        description: 'Draw a dragon and a boat',
      },
    ],
  },
  {
    word: 'GINGERBREAD',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['GINGER', 'BREAD'],
        substitutions: [],
        description: 'Draw ginger and bread',
      },
    ],
  },
  {
    word: 'HUMMINGBIRD',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['HUMMING', 'BIRD'],
        substitutions: [],
        description: 'Draw humming and a bird',
      },
    ],
  },
  {
    word: 'MARKETPLACE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['MARKET', 'PLACE'],
        substitutions: [],
        description: 'Draw a market and a place',
      },
    ],
  },
  {
    word: 'MASTERPIECE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['MASTER', 'PIECE'],
        substitutions: [],
        description: 'Draw a master and a piece',
      },
    ],
  },
  {
    word: 'PEPPERMINT',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['PEPPER', 'MINT'],
        substitutions: [],
        description: 'Draw pepper and mint',
      },
    ],
  },
  {
    word: 'QUICKSAND',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['QUICK', 'SAND'],
        substitutions: [],
        description: 'Draw quick and sand',
      },
    ],
  },
  {
    word: 'RATTLESNAKE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['RATTLE', 'SNAKE'],
        substitutions: [],
        description: 'Draw a rattle and a snake',
      },
    ],
  },
  {
    word: 'SCARECROW',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['SCARE', 'CROW'],
        substitutions: [],
        description: 'Draw scare and a crow',
      },
    ],
  },
  {
    word: 'SILVERWARE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['SILVER', 'WARE'],
        substitutions: [],
        description: 'Draw silver and ware',
      },
    ],
  },
  {
    word: 'SNOWFLAKE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['SNOW', 'FLAKE'],
        substitutions: [],
        description: 'Draw snow and a flake',
      },
    ],
  },
  {
    word: 'SPACESHIP',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['SPACE', 'SHIP'],
        substitutions: [],
        description: 'Draw space and a ship',
      },
    ],
  },
  {
    word: 'TABLESPOON',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['TABLE', 'SPOON'],
        substitutions: [],
        description: 'Draw a table and a spoon',
      },
    ],
  },
  {
    word: 'TOOTHPASTE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['TOOTH', 'PASTE'],
        substitutions: [],
        description: 'Draw a tooth and paste',
      },
    ],
  },
  {
    word: 'TURTLENECK',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['TURTLE', 'NECK'],
        substitutions: [],
        description: 'Draw a turtle and a neck',
      },
    ],
  },
  {
    word: 'WALLPAPER',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['WALL', 'PAPER'],
        substitutions: [],
        description: 'Draw a wall and paper',
      },
    ],
  },
  {
    word: 'WINDMILL',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['WIND', 'MILL'],
        substitutions: [],
        description: 'Draw wind and a mill',
      },
    ],
  },
  {
    word: 'WOODPECKER',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['WOOD', 'PECKER'],
        substitutions: [],
        description: 'Draw wood and a pecker',
      },
    ],
  },
  {
    word: 'WONDERLAND',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['WONDER', 'LAND'],
        substitutions: [],
        description: 'Draw wonder and land',
      },
    ],
  },
  {
    word: 'YELLOWSTONE',
    tier: 'hard',
    hints: [
      {
        type: 'primary',
        breakdown: ['YELLOW', 'STONE'],
        substitutions: [],
        description: 'Draw yellow and a stone',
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
