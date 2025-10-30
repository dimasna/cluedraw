/**
 * ClueDraw - Server
 * 
 * A Reddit Devvit app where players create drawings and guess each other's words.
 * 
 * Architecture:
 * - Express server handling API endpoints
 * - Redis for data persistence (player profiles, drawings, attempts)
 * - Reddit API integration for posts and user authentication
 * - Daily reset system for attempt limits
 * - XP and leveling system with tier unlocks
 * - Achievement tracking
 * 
 * Key Features:
 * - Multi-sketch drawing system (1-4 sketches per drawing)
 * - Three difficulty tiers (Easy, Medium, Hard)
 * - Daily attempt limits (3 per drawing)
 * - XP rewards based on tier and attempt number
 * - Streak system with bonus rewards
 * - Leaderboard ranking by level and XP
 */

import express from 'express';
import { InitResponse, IncrementResponse, DecrementResponse } from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
import { initializeWordPools, getRandomWord } from './core/words';
import { getAllAchievements, getAchievementById } from './core/achievements';
import type { HintSuggestion, PlayerProfile, DrawingSubmission, Drawing, Achievement } from '../shared/types/models';
import { PlayerProfileStore, LeaderboardStore, DrawingStore, GuessAttemptStore, AchievementStore } from './core/redis';

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

// No daily reset middleware needed - attempt limits removed

const router = express.Router();

/**
 * Helper function to update daily login tracking
 * Called when user performs an activity (guess or create drawing)
 */
async function updateDailyLogin(
  userId: string,
  playerStore: PlayerProfileStore,
  leaderboardStore: LeaderboardStore
): Promise<void> {
  const profile = await playerStore.get(userId);
  if (!profile) return;
  
  const today = new Date().toISOString().split('T')[0];
  const lastLoginDay = profile.lastLoginDate.split('T')[0];
  
  // Only update if it's a new day
  if (today !== lastLoginDay) {
    // Calculate days since last login
    const lastLogin = new Date(lastLoginDay || '');
    const todayDate = new Date(today || '');
    const daysDiff = Math.floor((todayDate.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));
    
    // Award daily login bonus (5 XP)
    profile.totalXP += 5;
    profile.currentXP += 5;
    
    console.log(`🎁 Daily login bonus awarded to ${userId}: +5 XP`);
    
    // Check for level up
    const xpPerLevel = 50;
    while (profile.currentXP >= xpPerLevel) {
      profile.level += 1;
      profile.currentXP -= xpPerLevel;
      
      console.log(`⬆️ Level up! ${userId} reached level ${profile.level}`);
      
      // Update tier based on level
      if (profile.level >= 26) {
        profile.tier = 3;
      } else if (profile.level >= 11) {
        profile.tier = 2;
      }
    }
    
    // Handle streak logic
    if (daysDiff === 1) {
      // Consecutive day - increment streak
      profile.streak += 1;
      
      // Track highest streak for achievements
      const achievementStore = new AchievementStore(redis as any);
      const highestStreak = await achievementStore.getProgress(userId, 'streak_highest');
      if (profile.streak > highestStreak) {
        await achievementStore.setProgress(userId, 'streak_highest', profile.streak);
        
        // Update progress for all streak achievements
        await achievementStore.setProgress(userId, 'streak_3', profile.streak);
        await achievementStore.setProgress(userId, 'streak_7', profile.streak);
        await achievementStore.setProgress(userId, 'streak_14', profile.streak);
      }
      
      // Check for 7-day streak completion
      if (profile.streak === 7) {
        profile.totalXP += 140;
        profile.currentXP += 140;
        
        console.log(`🔥 7-day streak completed by ${userId}! Bonus: +140 XP`);
        
        // Check for level up again after streak bonus
        while (profile.currentXP >= xpPerLevel) {
          profile.level += 1;
          profile.currentXP -= xpPerLevel;
          
          console.log(`⬆️ Level up! ${userId} reached level ${profile.level}`);
          
          if (profile.level >= 26) {
            profile.tier = 3;
          } else if (profile.level >= 11) {
            profile.tier = 2;
          }
        }
        
        // Reset streak to 0 after completion
        profile.streak = 0;
      }
    } else {
      // Missed a day - reset streak to 1
      profile.streak = 1;
    }
    
    // Update last login date
    profile.lastLoginDate = new Date().toISOString();
    
    // Save updated profile
    await playerStore.set(profile);
    await leaderboardStore.updatePlayer(userId, profile.level, profile.totalXP);
  }
}

router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    
    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const [count, username] = await Promise.all([
        redis.get('count'),
        reddit.getCurrentUsername(),
      ]);

      res.json({
        type: 'init',
        postId: postId,
        count: count ? parseInt(count) : 0,
        username: username ?? 'anonymous',
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);

// Get post context data (including drawingId from postData)
router.get<
  unknown,
  { postId: string; postData: any; drawingId?: string | undefined } | { status: string; message: string }
>('/api/post/context', async (_req, res): Promise<void> => {
  try {
    const { postId, postData } = context;

    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId not found in context',
      });
      return;
    }

    // Extract drawingId from postData if available
    const drawingId = postData?.drawingId as string | undefined;

    const response: { postId: string; postData: any; drawingId?: string | undefined } = {
      postId,
      postData: postData || {},
    };

    if (drawingId) {
      response.drawingId = drawingId;
    }

    res.json(response);
  } catch (error) {
    console.error('Error fetching post context:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch post context',
    });
  }
});

router.post<{ postId: string }, IncrementResponse | { status: string; message: string }, unknown>(
  '/api/increment',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', 1),
      postId,
      type: 'increment',
    });
  }
);

router.post<{ postId: string }, DecrementResponse | { status: string; message: string }, unknown>(
  '/api/decrement',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', -1),
      postId,
      type: 'decrement',
    });
  }
);

router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    const post = await createPost();

    console.log(`Welcome post created in subreddit ${context.subredditName} with id ${post.id} by ${username}`);

    res.json({
      status: 'success',
      message: `Welcome post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating welcome post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create welcome post',
    });
  }
});

router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    
    if (!username) {
      res.json({
        showToast: {
          text: 'You must be logged in to create a drawing!',
          appearance: 'error',
        },
      });
      return;
    }

    const post = await createPost();

    console.log(`Drawing post created by ${username} with id ${post.id}`);

    res.json({
      showToast: {
        text: 'Drawing post created! 🎉',
        appearance: 'success',
      },
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating drawing post: ${error}`);
    res.json({
      showToast: {
        text: 'Failed to create post. Please try again!',
        appearance: 'error',
      },
    });
  }
});

router.post('/internal/menu/open-drawing-session', async (_req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    
    if (!username) {
      res.json({
        showToast: {
          text: 'You must be logged in to create a drawing!',
          appearance: 'error',
        },
      });
      return;
    }

    res.json({
      openWebView: {
        entrypoint: 'drawing',
      },
    });
  } catch (error) {
    console.error(`Error opening drawing session: ${error}`);
    res.json({
      showToast: {
        text: 'Failed to open drawing session!',
        appearance: 'error',
      },
    });
  }
});

// Word database endpoints
router.post('/api/words/initialize', async (_req, res): Promise<void> => {
  try {
    await initializeWordPools(redis);
    res.json({
      status: 'success',
      message: 'Word pools initialized',
    });
  } catch (error) {
    console.error(`Error initializing word pools: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to initialize word pools',
    });
  }
});

router.post<
  unknown,
  { word: string; tier: string; hints: HintSuggestion[] } | { status: string; message: string },
  { playerLevel: number }
>('/api/drawing/request-word', async (req, res): Promise<void> => {
  try {
    const { playerLevel } = req.body;
    
    if (typeof playerLevel !== 'number' || playerLevel < 1) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid player level',
      });
      return;
    }
    
    // Determine available tiers based on player level
    let tier: 'easy' | 'medium' | 'hard' = 'easy';
    
    if (playerLevel >= 26) {
      // Level 26+: Can access all tiers, randomly select
      const tiers: ('easy' | 'medium' | 'hard')[] = ['easy', 'medium', 'hard'];
      const selected = tiers[Math.floor(Math.random() * tiers.length)];
      if (selected) tier = selected;
    } else if (playerLevel >= 11) {
      // Level 11-25: Can access easy and medium
      const tiers: ('easy' | 'medium')[] = ['easy', 'medium'];
      const selected = tiers[Math.floor(Math.random() * tiers.length)];
      if (selected) tier = selected;
    }
    
    const wordData = getRandomWord(tier);
    
    res.json({
      word: wordData.word,
      tier: wordData.tier,
      hints: wordData.hints,
    });
  } catch (error) {
    console.error(`Error requesting word: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get word',
    });
  }
});

// Player management endpoints
router.get<unknown, PlayerProfile | { status: string; message: string }>(
  '/api/player/profile',
  async (_req, res): Promise<void> => {
    try {
      const username = await reddit.getCurrentUsername();
      if (!username) {
        res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
        return;
      }

      const userId = username; // Using username as userId for simplicity
      const playerStore = new PlayerProfileStore(redis as any);
      const leaderboardStore = new LeaderboardStore(redis as any);
      
      let profile = await playerStore.get(userId);
      
      // First-time player initialization
      if (!profile) {
        profile = {
          userId,
          username,
          level: 1,
          totalXP: 0,
          currentXP: 0,
          tier: 1,
          streak: 0,
          lastLoginDate: new Date().toISOString(),
          totalDrawingsCreated: 0,
          totalCorrectGuesses: 0,
          achievements: [],
          createdAt: new Date().toISOString(),
        };
        
        await playerStore.set(profile);
        await leaderboardStore.updatePlayer(userId, profile.level, profile.totalXP);
        
        console.log(`🎉 New player initialized: ${username} (${userId})`);
        
        res.json(profile);
        return;
      }
      
      // Check for daily login bonus and streak tracking
      const today = new Date().toISOString().split('T')[0];
      const lastLoginDay = profile.lastLoginDate.split('T')[0];
      
      if (today !== lastLoginDay) {
        // Calculate days since last login
        const lastLogin = new Date(lastLoginDay || '');
        const todayDate = new Date(today || '');
        const daysDiff = Math.floor((todayDate.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));
        
        // Award daily login bonus (5 XP)
        profile.totalXP += 5;
        profile.currentXP += 5;
        
        console.log(`🎁 Daily login bonus awarded to ${username}: +5 XP`);
        
        // Check for level up
        const xpPerLevel = 50;
        while (profile.currentXP >= xpPerLevel) {
          profile.level += 1;
          profile.currentXP -= xpPerLevel;
          
          console.log(`⬆️ Level up! ${username} reached level ${profile.level}`);
          
          // Update tier based on level
          if (profile.level >= 26) {
            profile.tier = 3;
          } else if (profile.level >= 11) {
            profile.tier = 2;
          }
        }
        
        // Handle streak logic
        if (daysDiff === 1) {
          // Consecutive day - increment streak
          profile.streak += 1;
          
          // Track highest streak for achievements
          const achievementStore = new AchievementStore(redis as any);
          const highestStreak = await achievementStore.getProgress(userId, 'streak_highest');
          if (profile.streak > highestStreak) {
            await achievementStore.setProgress(userId, 'streak_highest', profile.streak);
            
            // Update progress for all streak achievements
            await achievementStore.setProgress(userId, 'streak_3', profile.streak);
            await achievementStore.setProgress(userId, 'streak_7', profile.streak);
            await achievementStore.setProgress(userId, 'streak_14', profile.streak);
          }
          
          // Check for 7-day streak completion
          if (profile.streak === 7) {
            profile.totalXP += 140;
            profile.currentXP += 140;
            
            console.log(`🔥 7-day streak completed by ${username}! Bonus: +140 XP`);
            
            // Check for level up again after streak bonus
            while (profile.currentXP >= xpPerLevel) {
              profile.level += 1;
              profile.currentXP -= xpPerLevel;
              
              console.log(`⬆️ Level up! ${username} reached level ${profile.level}`);
              
              if (profile.level >= 26) {
                profile.tier = 3;
              } else if (profile.level >= 11) {
                profile.tier = 2;
              }
            }
            
            // Reset streak to 0 after completion
            profile.streak = 0;
          }
        } else {
          // Missed a day - reset streak to 1
          profile.streak = 1;
        }
        
        // Update last login date
        profile.lastLoginDate = new Date().toISOString();
        
        // Save updated profile
        await playerStore.set(profile);
        await leaderboardStore.updatePlayer(userId, profile.level, profile.totalXP);
      }
      
      res.json(profile);
    } catch (error) {
      console.error(`Error fetching player profile: ${error}`);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch player profile',
      });
    }
  }
);

// Get player's drawings
router.get<unknown, Drawing[] | { status: string; message: string }>(
  '/api/player/my-drawings',
  async (_req, res): Promise<void> => {
    try {
      const username = await reddit.getCurrentUsername();
      if (!username) {
        res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
        return;
      }

      const userId = username;
      const drawingStore = new DrawingStore(redis as any);
      
      // Get all drawings by this user
      const drawings = await drawingStore.getByCreator(userId);
      
      res.json(drawings);
    } catch (error) {
      console.error(`Error fetching user drawings: ${error}`);
      res.status(500).json({
        status: 'error',
        message: 'Failed to fetch drawings',
      });
    }
  }
);

router.get<
  unknown,
  { rank: number; userId: string; username: string; level: number; totalXP: number }[] | { status: string; message: string }
>('/api/player/leaderboard', async (_req, res): Promise<void> => {
  try {
    const leaderboardStore = new LeaderboardStore(redis as any);
    const playerStore = new PlayerProfileStore(redis as any);
    
    // Get top 100 player IDs from sorted set
    const topPlayerIds = await leaderboardStore.getTop(100);
    
    // Fetch player profiles for each ID
    const leaderboardEntries = await Promise.all(
      topPlayerIds.map(async (userId, index) => {
        const profile = await playerStore.get(userId);
        if (!profile) {
          return null;
        }
        
        return {
          rank: index + 1,
          userId: profile.userId,
          username: profile.username,
          level: profile.level,
          totalXP: profile.totalXP,
        };
      })
    );
    
    // Filter out null entries (in case a profile wasn't found)
    const validEntries = leaderboardEntries.filter(entry => entry !== null);
    
    res.json(validEntries);
  } catch (error) {
    console.error(`Error fetching leaderboard: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch leaderboard',
    });
  }
});

router.post<
  unknown,
  { newLevel: number; newXP: number; leveledUp: boolean; tierUnlocked?: number } | { status: string; message: string },
  { xp: number; source: string }
>('/api/player/update-xp', async (req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated',
      });
      return;
    }

    const { xp, source } = req.body;
    
    if (typeof xp !== 'number' || xp < 0) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid XP amount',
      });
      return;
    }
    
    const userId = username;
    const playerStore = new PlayerProfileStore(redis as any);
    const leaderboardStore = new LeaderboardStore(redis as any);
    
    let profile = await playerStore.get(userId);
    if (!profile) {
      res.status(404).json({
        status: 'error',
        message: 'Player profile not found',
      });
      return;
    }
    
    const oldTier = profile.tier;
    
    // Add XP
    profile.totalXP += xp;
    profile.currentXP += xp;
    
    // Check for level up (50 XP per level)
    const xpPerLevel = 50;
    let leveledUp = false;
    
    while (profile.currentXP >= xpPerLevel) {
      profile.level += 1;
      profile.currentXP -= xpPerLevel;
      leveledUp = true;
      
      // Update tier based on level
      if (profile.level >= 26) {
        profile.tier = 3;
      } else if (profile.level >= 11) {
        profile.tier = 2;
      }
    }
    
    // Save updated profile
    await playerStore.set(profile);
    await leaderboardStore.updatePlayer(userId, profile.level, profile.totalXP);
    
    const response: {
      newLevel: number;
      newXP: number;
      leveledUp: boolean;
      tierUnlocked?: number;
    } = {
      newLevel: profile.level,
      newXP: profile.totalXP,
      leveledUp,
    };
    
    // Check if tier was unlocked
    if (oldTier !== profile.tier && (profile.tier === 2 || profile.tier === 3)) {
      response.tierUnlocked = profile.tier;
    }
    
    console.log(`Player ${userId} gained ${xp} XP from ${source}. New level: ${profile.level}, Total XP: ${profile.totalXP}`);
    
    res.json(response);
  } catch (error) {
    console.error(`Error updating player XP: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to update player XP',
    });
  }
});

// Drawing retrieval endpoint
router.get<
  { id: string },
  Drawing | { status: string; message: string }
>('/api/drawing/:id', async (req, res): Promise<void> => {
  try {
    const { id } = req.params;
    
    if (!id) {
      res.status(400).json({
        status: 'error',
        message: 'Drawing ID is required',
      });
      return;
    }
    
    const drawingStore = new DrawingStore(redis as any);
    const drawing = await drawingStore.get(id);
    
    if (!drawing) {
      res.status(404).json({
        status: 'error',
        message: 'Drawing not found',
      });
      return;
    }
    
    res.json(drawing);
  } catch (error) {
    console.error(`Error fetching drawing: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch drawing',
    });
  }
});

// Attempt tracking endpoint
router.get<
  { id: string },
  { dailyAttempts: number; totalAttempts: number; isLocked: boolean; resetTime?: string; hasGuessedCorrectly?: boolean } | { status: string; message: string }
>('/api/drawing/:id/attempts', async (req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated',
      });
      return;
    }

    const { id } = req.params;
    
    if (!id) {
      res.status(400).json({
        status: 'error',
        message: 'Drawing ID is required',
      });
      return;
    }
    
    const userId = username;
    const attemptStore = new GuessAttemptStore(redis as any);
    let attempt = await attemptStore.get(userId, id);
    
    // If no attempt record exists, create default
    if (!attempt) {
      attempt = {
        drawingId: id,
        userId,
        dailyAttempts: 0,
        totalAttempts: 0,
        lastAttemptDate: new Date().toISOString(),
        isLocked: false,
      };
    }
    
    // Check if user has already guessed correctly
    const hasGuessedCorrectly = attempt.hasGuessedCorrectly || false;
    
    const response: { dailyAttempts: number; totalAttempts: number; isLocked: boolean; resetTime?: string; hasGuessedCorrectly?: boolean } = {
      dailyAttempts: 0, // No daily limit
      totalAttempts: attempt.totalAttempts,
      isLocked: false, // Never locked
      hasGuessedCorrectly,
    };
    
    res.json(response);
  } catch (error) {
    console.error(`Error fetching attempts: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch attempts',
    });
  }
});

// Guess validation and XP award endpoint
router.post<
  { id: string },
  { correct: boolean; xpAwarded: number; attemptsRemaining: number; isLocked: boolean; answer?: string; creatorXP?: number } | { status: string; message: string },
  { guess: string }
>('/api/drawing/:id/guess', async (req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated',
      });
      return;
    }

    const { id } = req.params;
    const { guess } = req.body;
    
    if (!id || !guess) {
      res.status(400).json({
        status: 'error',
        message: 'Drawing ID and guess are required',
      });
      return;
    }
    
    const userId = username;
    const drawingStore = new DrawingStore(redis as any);
    const attemptStore = new GuessAttemptStore(redis as any);
    const playerStore = new PlayerProfileStore(redis as any);
    const leaderboardStore = new LeaderboardStore(redis as any);
    
    // Get drawing
    const drawing = await drawingStore.get(id);
    if (!drawing) {
      res.status(404).json({
        status: 'error',
        message: 'Drawing not found',
      });
      return;
    }
    
    // Check if user is the creator
    if (drawing.creatorId === userId) {
      res.status(403).json({
        status: 'error',
        message: 'Cannot guess your own drawing',
      });
      return;
    }
    
    // Get or create attempt record
    let attempt = await attemptStore.get(userId, id);
    if (!attempt) {
      attempt = {
        drawingId: id,
        userId,
        dailyAttempts: 0,
        totalAttempts: 0,
        lastAttemptDate: new Date().toISOString(),
        isLocked: false,
      };
    }
    
    // Check if user already guessed correctly
    if (attempt.hasGuessedCorrectly) {
      res.status(400).json({
        status: 'error',
        message: 'You have already guessed this drawing correctly',
      });
      return;
    }
    
    // Normalize guess (lowercase, trim)
    const normalizedGuess = guess.trim().toLowerCase();
    const normalizedAnswer = drawing.word.trim().toLowerCase();
    
    // Increment attempts
    attempt.totalAttempts += 1;
    attempt.lastAttemptDate = new Date().toISOString();
    
    // Check if correct
    const isCorrect = normalizedGuess === normalizedAnswer;
    
    if (!isCorrect) {
      // Incorrect guess - save attempt
      await attemptStore.set(attempt);
      
      console.log(`❌ Incorrect guess by ${userId} for drawing ${id}: "${guess}" (answer: "${drawing.word}")`);
      
      res.json({
        correct: false,
        xpAwarded: 0,
        attemptsRemaining: 0, // No limit
        isLocked: false,
      });
      return;
    }
    
    // Correct guess - mark as guessed correctly
    attempt.hasGuessedCorrectly = true;
    await attemptStore.set(attempt);
    
    // Update daily login for guesser (activity detected)
    await updateDailyLogin(userId, playerStore, leaderboardStore);
    
    // Calculate XP - flat rate based on tier only
    let guesserXP = 0;
    let creatorXP = 0;
    
    // Flat XP by tier (no attempt-based variation)
    const tierBaseXP = {
      easy: 5,
      medium: 10,
      hard: 15,
    };
    
    guesserXP = tierBaseXP[drawing.tier];
    
    // Check if first correct guess
    const isFirstCorrectGuess = !drawing.isSolved;
    
    if (isFirstCorrectGuess) {
      // Award first guess bonus to guesser
      guesserXP += 5;
      
      // Track first guess for achievements
      const achievementStore = new AchievementStore(redis as any);
      const firstGuessCount = await achievementStore.getProgress(userId, 'first_guesses');
      await achievementStore.setProgress(userId, 'first_guesses', firstGuessCount + 1);
      
      // Calculate creator XP based on tier and sketch count
      const creatorBaseXP = {
        easy: [10, 13, 16, 20],
        medium: [15, 18, 21, 25],
        hard: [20, 23, 26, 30],
      };
      
      const sketchIndex = Math.min(drawing.sketchCount - 1, 3); // 0-3
      creatorXP = creatorBaseXP[drawing.tier][sketchIndex] || 10;
      
      // Mark drawing as solved
      await drawingStore.markSolved(id, userId);
      
      // Award creator XP
      const creatorProfile = await playerStore.get(drawing.creatorId);
      if (creatorProfile) {
        creatorProfile.totalXP += creatorXP;
        creatorProfile.currentXP += creatorXP;
        
        // Check for level up
        const xpPerLevel = 50;
        while (creatorProfile.currentXP >= xpPerLevel) {
          creatorProfile.level += 1;
          creatorProfile.currentXP -= xpPerLevel;
          
          if (creatorProfile.level >= 26) {
            creatorProfile.tier = 3;
          } else if (creatorProfile.level >= 11) {
            creatorProfile.tier = 2;
          }
        }
        
        await playerStore.set(creatorProfile);
        await leaderboardStore.updatePlayer(drawing.creatorId, creatorProfile.level, creatorProfile.totalXP);
      }
    }
    
    // Award guesser XP
    const guesserProfile = await playerStore.get(userId);
    if (guesserProfile) {
      guesserProfile.totalXP += guesserXP;
      guesserProfile.currentXP += guesserXP;
      guesserProfile.totalCorrectGuesses += 1;
      
      // Check for level up
      const xpPerLevel = 50;
      while (guesserProfile.currentXP >= xpPerLevel) {
        guesserProfile.level += 1;
        guesserProfile.currentXP -= xpPerLevel;
        
        if (guesserProfile.level >= 26) {
          guesserProfile.tier = 3;
        } else if (guesserProfile.level >= 11) {
          guesserProfile.tier = 2;
        }
      }
      
      await playerStore.set(guesserProfile);
      await leaderboardStore.updatePlayer(userId, guesserProfile.level, guesserProfile.totalXP);
    }
    
    console.log(`✅ Correct guess by ${userId} for drawing ${id}! Guesser XP: +${guesserXP}, Creator XP: +${creatorXP}${isFirstCorrectGuess ? ' (FIRST SOLVE!)' : ''}`);
    
    const correctResponse: {
      correct: boolean;
      xpAwarded: number;
      attemptsRemaining: number;
      isLocked: boolean;
      answer: string;
      creatorXP?: number;
    } = {
      correct: true,
      xpAwarded: guesserXP,
      attemptsRemaining: 0, // No limit
      isLocked: false,
      answer: drawing.word,
    };
    
    if (isFirstCorrectGuess) {
      correctResponse.creatorXP = creatorXP;
    }
    
    res.json(correctResponse);
  } catch (error) {
    console.error(`Error processing guess: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to process guess',
    });
  }
});

// Achievement check and unlock endpoint
router.post<
  unknown,
  { unlocked: boolean; xpAwarded: number; achievement?: Achievement } | { status: string; message: string },
  { userId: string }
>('/api/achievements/check', async (_req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated',
      });
      return;
    }

    const userId = username;
    const achievementStore = new AchievementStore(redis as any);
    const playerStore = new PlayerProfileStore(redis as any);
    const leaderboardStore = new LeaderboardStore(redis as any);
    
    // Get player profile
    const profile = await playerStore.get(userId);
    if (!profile) {
      res.status(404).json({
        status: 'error',
        message: 'Player profile not found',
      });
      return;
    }
    
    // Get all achievements
    const allAchievements = getAllAchievements();
    
    // Get already unlocked achievements
    const unlocked = await achievementStore.getUnlocked(userId);
    
    // Check each achievement
    const newlyUnlocked: Achievement[] = [];
    
    for (const achievement of allAchievements) {
      // Skip if already unlocked
      if (unlocked.includes(achievement.id)) {
        continue;
      }
      
      let currentProgress = 0;
      let requirementMet = false;
      
      switch (achievement.requirement.type) {
        case 'drawings_created':
          currentProgress = profile.totalDrawingsCreated;
          requirementMet = currentProgress >= achievement.requirement.target;
          break;
        case 'correct_guesses':
          currentProgress = profile.totalCorrectGuesses;
          requirementMet = currentProgress >= achievement.requirement.target;
          break;
        case 'level_reached':
          currentProgress = profile.level;
          requirementMet = currentProgress >= achievement.requirement.target;
          break;
        case 'streak_completed':
          currentProgress = await achievementStore.getProgress(userId, achievement.id);
          requirementMet = currentProgress >= achievement.requirement.target;
          break;
        case 'first_guesses':
          currentProgress = await achievementStore.getProgress(userId, achievement.id);
          requirementMet = currentProgress >= achievement.requirement.target;
          break;
      }
      
      if (requirementMet) {
        // Unlock achievement
        await achievementStore.unlock(userId, achievement.id);
        
        // Award XP
        profile.totalXP += achievement.xpReward;
        profile.currentXP += achievement.xpReward;
        
        // Check for level up
        const xpPerLevel = 50;
        while (profile.currentXP >= xpPerLevel) {
          profile.level += 1;
          profile.currentXP -= xpPerLevel;
          
          if (profile.level >= 26) {
            profile.tier = 3;
          } else if (profile.level >= 11) {
            profile.tier = 2;
          }
        }
        
        newlyUnlocked.push(achievement);
        
        console.log(`Achievement unlocked: ${achievement.id} for user ${userId}. XP awarded: ${achievement.xpReward}`);
      }
    }
    
    // Save updated profile if any achievements were unlocked
    if (newlyUnlocked.length > 0) {
      await playerStore.set(profile);
      await leaderboardStore.updatePlayer(userId, profile.level, profile.totalXP);
    }
    
    // Return first newly unlocked achievement (for notification)
    if (newlyUnlocked.length > 0) {
      const firstUnlocked = newlyUnlocked[0];
      if (firstUnlocked) {
        res.json({
          unlocked: true,
          xpAwarded: firstUnlocked.xpReward,
          achievement: firstUnlocked,
        });
      } else {
        res.json({
          unlocked: false,
          xpAwarded: 0,
        });
      }
    } else {
      res.json({
        unlocked: false,
        xpAwarded: 0,
      });
    }
  } catch (error) {
    console.error(`Error checking achievements: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to check achievements',
    });
  }
});

// Achievement endpoints
router.get<
  unknown,
  { achievements: Achievement[]; unlocked: string[]; progress: Record<string, number>; claimed: string[] } | { status: string; message: string }
>('/api/achievements', async (_req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated',
      });
      return;
    }

    const userId = username;
    const achievementStore = new AchievementStore(redis as any);
    const playerStore = new PlayerProfileStore(redis as any);
    
    // Get all achievements
    const allAchievements = getAllAchievements();
    
    // Get unlocked achievements
    const unlocked = await achievementStore.getUnlocked(userId);
    
    // Get player profile for progress calculation
    const profile = await playerStore.get(userId);
    
    // Calculate progress for each achievement
    const progress: Record<string, number> = {};
    
    if (profile) {
      for (const achievement of allAchievements) {
        let currentProgress = 0;
        
        switch (achievement.requirement.type) {
          case 'drawings_created':
            currentProgress = profile.totalDrawingsCreated;
            break;
          case 'correct_guesses':
            currentProgress = profile.totalCorrectGuesses;
            break;
          case 'level_reached':
            currentProgress = profile.level;
            break;
          case 'streak_completed':
            // For streaks, we need to track the highest streak achieved
            currentProgress = await achievementStore.getProgress(userId, achievement.id);
            break;
          case 'first_guesses':
            // Track first guesses separately
            currentProgress = await achievementStore.getProgress(userId, achievement.id);
            break;
        }
        
        progress[achievement.id] = currentProgress;
      }
    }
    
    // Get claimed achievements
    const claimed = await achievementStore.getClaimed(userId);
    
    res.json({
      achievements: allAchievements,
      unlocked,
      progress,
      claimed,
    });
  } catch (error) {
    console.error(`Error fetching achievements: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch achievements',
    });
  }
});

// Claim achievement XP
router.post<
  unknown,
  { success: boolean; xpAwarded: number } | { status: string; message: string },
  { achievementId: string }
>('/api/achievements/claim', async (req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated',
      });
      return;
    }

    const { achievementId } = req.body;
    if (!achievementId) {
      res.status(400).json({
        status: 'error',
        message: 'Achievement ID is required',
      });
      return;
    }

    const userId = username;
    const achievementStore = new AchievementStore(redis as any);
    const playerStore = new PlayerProfileStore(redis as any);
    
    // Check if achievement is unlocked
    const unlocked = await achievementStore.getUnlocked(userId);
    if (!unlocked.includes(achievementId)) {
      res.status(400).json({
        status: 'error',
        message: 'Achievement not unlocked',
      });
      return;
    }
    
    // Check if already claimed
    const claimed = await achievementStore.getClaimed(userId);
    if (claimed.includes(achievementId)) {
      res.status(400).json({
        status: 'error',
        message: 'Achievement already claimed',
      });
      return;
    }
    
    // Get achievement details
    const achievement = getAchievementById(achievementId);
    if (!achievement) {
      res.status(404).json({
        status: 'error',
        message: 'Achievement not found',
      });
      return;
    }
    
    // Mark as claimed
    await achievementStore.markClaimed(userId, achievementId);
    
    // Award XP
    const profile = await playerStore.get(userId);
    if (profile) {
      profile.totalXP += achievement.xpReward;
      profile.currentXP += achievement.xpReward;
      
      // Check for level up
      const xpPerLevel = 50;
      while (profile.currentXP >= xpPerLevel) {
        profile.level += 1;
        profile.currentXP -= xpPerLevel;
        
        // Update tier based on level
        if (profile.level >= 26) {
          profile.tier = 3;
        } else if (profile.level >= 11) {
          profile.tier = 2;
        }
      }
      
      await playerStore.set(profile);
      
      const leaderboardStore = new LeaderboardStore(redis as any);
      await leaderboardStore.updatePlayer(userId, profile.level, profile.totalXP);
    }
    
    res.json({
      success: true,
      xpAwarded: achievement.xpReward,
    });
  } catch (error) {
    console.error(`Error claiming achievement: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to claim achievement',
    });
  }
});

// Drawing submission endpoint
router.post<
  unknown,
  { postId: string; drawingId: string } | { status: string; message: string },
  DrawingSubmission
>('/api/drawing/submit', async (req, res): Promise<void> => {
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated',
      });
      return;
    }

    const { word, tier, sketches } = req.body;
    
    // Validate submission
    if (!word || !tier || !sketches || sketches.length === 0) {
      res.status(400).json({
        status: 'error',
        message: 'Invalid drawing submission',
      });
      return;
    }

    if (sketches.length > 4) {
      res.status(400).json({
        status: 'error',
        message: 'Maximum 4 sketches allowed',
      });
      return;
    }

    // Validate all sketches have SVG data
    const incompleteSketches = sketches.filter(s => !s.svgData);
    if (incompleteSketches.length > 0) {
      res.status(400).json({
        status: 'error',
        message: 'All sketches must have drawing data',
      });
      return;
    }

    const userId = username;
    const drawingId = `drawing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Create drawing object
    const drawing: Drawing = {
      id: drawingId,
      creatorId: userId,
      creatorUsername: username,
      word: word.toUpperCase(),
      tier,
      sketches,
      sketchCount: sketches.length,
      isSolved: false,
      createdAt: new Date().toISOString(),
      postId: '', // Will be set after post creation
    };

    // Create Reddit post with drawing data
    try {
      // Generate engaging post title based on tier and sketch count
      const tierEmojis = {
        easy: '🟢',
        medium: '🟡',
        hard: '🔴',
      };
      const tierEmoji = tierEmojis[tier];
      
      // Create engaging splash screen descriptions
      const splashDescriptions = {
        easy: 'A fun puzzle to warm up your brain! Perfect for beginners.',
        medium: 'Can you crack this challenge? Test your skills!',
        hard: 'Only the sharpest minds will solve this! Are you ready?',
      };
      
      const splashHeadings = {
        easy: '🟢 Easy Challenge',
        medium: '🟡 Medium Challenge',
        hard: '🔴 Hard Challenge',
      };
      
      const post = await reddit.submitCustomPost({
        title: `${tierEmoji} ClueDraw - ${tier.toUpperCase()} (${sketches.length} sketch${sketches.length > 1 ? 'es' : ''})`,
        subredditName: context.subredditName || 'test',
        splash: {
          appDisplayName: 'ClueDraw',
          backgroundUri: 'default-splash.png',
          buttonLabel: '🎮 Play Now',
          description: splashDescriptions[tier],
          heading: splashHeadings[tier],
          appIconUri: 'default-icon.png',
        },
        postData: {
          drawingId: drawingId,
          tier: tier,
          sketchCount: sketches.length,
          createdAt: drawing.createdAt,
        },
      });

      drawing.postId = post.id;
      
      console.log(`Created post ${post.id} for drawing ${drawingId} by ${userId}`);
    } catch (postError) {
      console.error('Error creating post:', postError);
      // Continue even if post creation fails - we can still store the drawing
      drawing.postId = 'post_creation_failed';
    }

    // Store drawing in Redis
    const drawingStore = new DrawingStore(redis as any);
    await drawingStore.set(drawing);

    // Update player stats
    const playerStore = new PlayerProfileStore(redis as any);
    const leaderboardStore = new LeaderboardStore(redis as any);
    
    // Update daily login (activity detected)
    await updateDailyLogin(userId, playerStore, leaderboardStore);
    
    const profile = await playerStore.get(userId);
    if (profile) {
      profile.totalDrawingsCreated += 1;
      await playerStore.set(profile);
    }

    console.log(`Drawing ${drawingId} created by ${userId} for word ${word}`);

    res.json({
      postId: drawing.postId,
      drawingId: drawing.id,
    });
  } catch (error) {
    console.error(`Error submitting drawing: ${error}`);
    res.status(500).json({
      status: 'error',
      message: 'Failed to submit drawing',
    });
  }
});

// Use router middleware
app.use(router);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
