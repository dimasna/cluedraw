/**
 * Redis helper functions and key patterns for the Draw & Guess Game
 */

import type { RedisClient } from '@devvit/public-api';
import type {
  PlayerProfile,
  Drawing,
  GuessAttempt,
} from '../../shared/types/models.js';

/**
 * Redis Key Patterns
 */
export const RedisKeys = {
  // Player data
  player: (userId: string) => `player:${userId}`,
  
  // Drawing data
  drawing: (drawingId: string) => `drawing:${drawingId}`,
  drawingsByCreator: (userId: string) => `drawings:by:creator:${userId}`,
  drawingsUnsolved: () => `drawings:unsolved`,
  drawingsByTier: (tier: string) => `drawings:by:tier:${tier}`,
  
  // Attempt tracking
  attempts: (userId: string, drawingId: string) => `attempts:${userId}:${drawingId}`,
  
  // Leaderboard
  leaderboard: () => `leaderboard`,
  
  // Word pools
  wordsEasy: () => `words:easy`,
  wordsMedium: () => `words:medium`,
  wordsHard: () => `words:hard`,
  
  // Achievements
  achievements: (userId: string) => `achievements:${userId}`,
  achievementProgress: (userId: string, achievementId: string) => 
    `achievement:progress:${userId}:${achievementId}`,
  
  // Daily reset
  dailyResetFlag: () => `daily:reset:flag`,
} as const;

/**
 * Player Profile Operations
 */
export class PlayerProfileStore {
  constructor(private redis: RedisClient) {}

  async get(userId: string): Promise<PlayerProfile | null> {
    const data = await this.redis.hGetAll(RedisKeys.player(userId));
    if (!data || Object.keys(data).length === 0) {
      return null;
    }
    
    return {
      userId: data.userId || '',
      username: data.username || '',
      level: parseInt(data.level || '1'),
      totalXP: parseInt(data.totalXP || '0'),
      currentXP: parseInt(data.currentXP || '0'),
      tier: parseInt(data.tier || '1') as 1 | 2 | 3,
      streak: parseInt(data.streak || '0'),
      lastLoginDate: data.lastLoginDate || '',
      totalDrawingsCreated: parseInt(data.totalDrawingsCreated || '0'),
      totalCorrectGuesses: parseInt(data.totalCorrectGuesses || '0'),
      achievements: data.achievements ? JSON.parse(data.achievements) : [],
      createdAt: data.createdAt || '',
    };
  }

  async set(profile: PlayerProfile): Promise<void> {
    await this.redis.hSet(RedisKeys.player(profile.userId), {
      userId: profile.userId,
      username: profile.username,
      level: profile.level.toString(),
      totalXP: profile.totalXP.toString(),
      currentXP: profile.currentXP.toString(),
      tier: profile.tier.toString(),
      streak: profile.streak.toString(),
      lastLoginDate: profile.lastLoginDate,
      totalDrawingsCreated: profile.totalDrawingsCreated.toString(),
      totalCorrectGuesses: profile.totalCorrectGuesses.toString(),
      achievements: JSON.stringify(profile.achievements),
      createdAt: profile.createdAt,
    });
  }

  async update(userId: string, updates: Partial<PlayerProfile>): Promise<void> {
    const profile = await this.get(userId);
    if (!profile) {
      throw new Error(`Player profile not found: ${userId}`);
    }
    
    const updated = { ...profile, ...updates };
    await this.set(updated);
  }

  async incrementXP(userId: string, xp: number): Promise<PlayerProfile> {
    const profile = await this.get(userId);
    if (!profile) {
      throw new Error(`Player profile not found: ${userId}`);
    }
    
    profile.totalXP += xp;
    profile.currentXP += xp;
    
    // Check for level up (50 XP per level)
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
    
    await this.set(profile);
    return profile;
  }
}

/**
 * Drawing Operations
 */
export class DrawingStore {
  constructor(private redis: RedisClient) {}

  async get(drawingId: string): Promise<Drawing | null> {
    const data = await this.redis.hGetAll(RedisKeys.drawing(drawingId));
    if (!data || Object.keys(data).length === 0) {
      return null;
    }
    
    const drawing: Drawing = {
      id: data.id || '',
      creatorId: data.creatorId || '',
      creatorUsername: data.creatorUsername || data.creatorId || '',
      word: data.word || '',
      tier: (data.tier || 'easy') as 'easy' | 'medium' | 'hard',
      sketches: JSON.parse(data.sketches || '[]'),
      sketchCount: parseInt(data.sketchCount || '0'),
      isSolved: data.isSolved === 'true',
      createdAt: data.createdAt || '',
      postId: data.postId || '',
    };
    
    if (data.firstCorrectGuesserId) {
      drawing.firstCorrectGuesserId = data.firstCorrectGuesserId;
    }
    
    return drawing;
  }

  async set(drawing: Drawing): Promise<void> {
    await this.redis.hSet(RedisKeys.drawing(drawing.id), {
      id: drawing.id,
      creatorId: drawing.creatorId,
      creatorUsername: drawing.creatorUsername,
      word: drawing.word,
      tier: drawing.tier,
      sketches: JSON.stringify(drawing.sketches),
      sketchCount: drawing.sketchCount.toString(),
      isSolved: drawing.isSolved.toString(),
      firstCorrectGuesserId: drawing.firstCorrectGuesserId || '',
      createdAt: drawing.createdAt,
      postId: drawing.postId,
    });
    
    // Maintain a list of drawing IDs for this creator
    const listKey = `creator_drawings_list:${drawing.creatorId}`;
    const existingIdsStr = await this.redis.get(listKey);
    const existingIds: string[] = existingIdsStr ? JSON.parse(existingIdsStr) : [];
    
    if (!existingIds.includes(drawing.id)) {
      existingIds.push(drawing.id);
      await this.redis.set(listKey, JSON.stringify(existingIds));
    }
    
    // Also maintain a global list of all drawings for migration purposes
    const globalListKey = 'all_drawings_list';
    const globalIdsStr = await this.redis.get(globalListKey);
    const globalIds: string[] = globalIdsStr ? JSON.parse(globalIdsStr) : [];
    
    if (!globalIds.includes(drawing.id)) {
      globalIds.push(drawing.id);
      await this.redis.set(globalListKey, JSON.stringify(globalIds));
    }
    
    // Add to indexes (using simple string keys for now)
    const creatorDrawingsKey = `${RedisKeys.drawingsByCreator(drawing.creatorId)}:${drawing.id}`;
    await this.redis.set(creatorDrawingsKey, drawing.id);
    
    const tierDrawingsKey = `${RedisKeys.drawingsByTier(drawing.tier)}:${drawing.id}`;
    await this.redis.set(tierDrawingsKey, drawing.id);
    
    if (!drawing.isSolved) {
      const unsolvedKey = `${RedisKeys.drawingsUnsolved()}:${drawing.id}`;
      await this.redis.set(unsolvedKey, drawing.id);
    }
  }

  async markSolved(drawingId: string, guesserId: string): Promise<void> {
    const drawing = await this.get(drawingId);
    if (!drawing) {
      throw new Error(`Drawing not found: ${drawingId}`);
    }
    
    drawing.isSolved = true;
    drawing.firstCorrectGuesserId = guesserId;
    
    await this.redis.hSet(RedisKeys.drawing(drawingId), {
      isSolved: 'true',
      firstCorrectGuesserId: guesserId,
    });
    
    // Remove from unsolved index
    const unsolvedKey = `${RedisKeys.drawingsUnsolved()}:${drawingId}`;
    await this.redis.del(unsolvedKey);
  }

  async getByCreator(creatorId: string): Promise<Drawing[]> {
    const drawings: Drawing[] = [];
    
    // Get the list of drawing IDs for this creator
    const listKey = `creator_drawings_list:${creatorId}`;
    let drawingIdsStr = await this.redis.get(listKey);
    
    if (!drawingIdsStr) {
      // Fallback: scan all drawings from global list and filter by creator
      const globalListKey = 'all_drawings_list';
      const globalIdsStr = await this.redis.get(globalListKey);
      
      if (globalIdsStr) {
        const allDrawingIds: string[] = JSON.parse(globalIdsStr);
        const creatorDrawingIds: string[] = [];
        
        // Filter drawings by creator
        for (const drawingId of allDrawingIds) {
          const drawing = await this.get(drawingId);
          if (drawing && drawing.creatorId === creatorId) {
            drawings.push(drawing);
            creatorDrawingIds.push(drawingId);
          }
        }
        
        // Cache the creator's drawing list for next time
        if (creatorDrawingIds.length > 0) {
          await this.redis.set(listKey, JSON.stringify(creatorDrawingIds));
        }
      }
    } else {
      // Use the cached list
      const drawingIds: string[] = JSON.parse(drawingIdsStr);
      
      for (const drawingId of drawingIds) {
        const drawing = await this.get(drawingId);
        if (drawing) {
          drawings.push(drawing);
        }
      }
    }
    
    // Sort by creation date (newest first)
    drawings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    return drawings;
  }
}

/**
 * Guess Attempt Operations
 */
export class GuessAttemptStore {
  constructor(private redis: RedisClient) {}

  async get(userId: string, drawingId: string): Promise<GuessAttempt | null> {
    const data = await this.redis.hGetAll(RedisKeys.attempts(userId, drawingId));
    if (!data || Object.keys(data).length === 0) {
      return null;
    }
    
    return {
      drawingId: data.drawingId || '',
      userId: data.userId || '',
      dailyAttempts: parseInt(data.dailyAttempts || '0'),
      totalAttempts: parseInt(data.totalAttempts || '0'),
      lastAttemptDate: data.lastAttemptDate || '',
      isLocked: data.isLocked === 'true',
      hasGuessedCorrectly: data.hasGuessedCorrectly === 'true',
    };
  }

  async set(attempt: GuessAttempt): Promise<void> {
    await this.redis.hSet(RedisKeys.attempts(attempt.userId, attempt.drawingId), {
      drawingId: attempt.drawingId,
      userId: attempt.userId,
      dailyAttempts: attempt.dailyAttempts.toString(),
      totalAttempts: attempt.totalAttempts.toString(),
      lastAttemptDate: attempt.lastAttemptDate,
      isLocked: attempt.isLocked.toString(),
      hasGuessedCorrectly: (attempt.hasGuessedCorrectly || false).toString(),
    });
  }

  async incrementAttempts(userId: string, drawingId: string): Promise<GuessAttempt> {
    let attempt = await this.get(userId, drawingId);
    
    if (!attempt) {
      attempt = {
        drawingId,
        userId,
        dailyAttempts: 0,
        totalAttempts: 0,
        lastAttemptDate: new Date().toISOString(),
        isLocked: false,
      };
    }
    
    attempt.dailyAttempts += 1;
    attempt.totalAttempts += 1;
    attempt.lastAttemptDate = new Date().toISOString();
    
    // Lock after 3 daily attempts
    if (attempt.dailyAttempts >= 3) {
      attempt.isLocked = true;
    }
    
    await this.set(attempt);
    return attempt;
  }

  async resetDailyAttempts(userId: string, drawingId: string): Promise<void> {
    const attempt = await this.get(userId, drawingId);
    if (attempt) {
      attempt.dailyAttempts = 0;
      attempt.isLocked = false;
      await this.set(attempt);
    }
  }
}

/**
 * Leaderboard Operations
 */
export class LeaderboardStore {
  constructor(private redis: RedisClient) {}

  async updatePlayer(userId: string, level: number, totalXP: number): Promise<void> {
    // Composite score: level * 1000000 + totalXP
    const score = level * 1000000 + totalXP;
    await this.redis.zAdd(RedisKeys.leaderboard(), {
      member: userId,
      score,
    });
  }

  async getTop(limit: number = 100): Promise<string[]> {
    // Use zRange with reverse option to get highest scores first
    const members = await this.redis.zRange(RedisKeys.leaderboard(), 0, limit - 1, {
      reverse: true,
      by: 'rank',
    });
    return members.map(m => m.member);
  }

  async getRank(userId: string): Promise<number | null> {
    const rank = await this.redis.zRank(RedisKeys.leaderboard(), userId);
    return rank !== undefined ? rank + 1 : null;
  }
}

/**
 * Word Pool Operations
 */
export class WordPoolStore {
  constructor(private redis: RedisClient) {}

  async addWords(tier: 'easy' | 'medium' | 'hard', words: string[]): Promise<void> {
    const key = tier === 'easy' ? RedisKeys.wordsEasy() :
                tier === 'medium' ? RedisKeys.wordsMedium() :
                RedisKeys.wordsHard();
    
    // Store words as a JSON array
    await this.redis.set(key, JSON.stringify(words));
  }

  async getRandomWord(tier: 'easy' | 'medium' | 'hard'): Promise<string | null> {
    const key = tier === 'easy' ? RedisKeys.wordsEasy() :
                tier === 'medium' ? RedisKeys.wordsMedium() :
                RedisKeys.wordsHard();
    
    const wordsJson = await this.redis.get(key);
    if (!wordsJson) {
      return null;
    }
    
    const words: string[] = JSON.parse(wordsJson);
    if (words.length === 0) {
      return null;
    }
    
    const randomIndex = Math.floor(Math.random() * words.length);
    const word = words[randomIndex];
    return word || null;
  }
}

/**
 * Achievement Operations
 */
export class AchievementStore {
  constructor(private redis: RedisClient) {}

  async getUnlocked(userId: string): Promise<string[]> {
    const achievementsJson = await this.redis.get(RedisKeys.achievements(userId));
    if (!achievementsJson) {
      return [];
    }
    return JSON.parse(achievementsJson);
  }

  async unlock(userId: string, achievementId: string): Promise<void> {
    const unlocked = await this.getUnlocked(userId);
    if (!unlocked.includes(achievementId)) {
      unlocked.push(achievementId);
      await this.redis.set(RedisKeys.achievements(userId), JSON.stringify(unlocked));
    }
  }

  async isUnlocked(userId: string, achievementId: string): Promise<boolean> {
    const unlocked = await this.getUnlocked(userId);
    return unlocked.includes(achievementId);
  }

  async getProgress(userId: string, achievementId: string): Promise<number> {
    const progress = await this.redis.get(RedisKeys.achievementProgress(userId, achievementId));
    return progress ? parseInt(progress) : 0;
  }

  async setProgress(userId: string, achievementId: string, progress: number): Promise<void> {
    await this.redis.set(RedisKeys.achievementProgress(userId, achievementId), progress.toString());
  }

  async getClaimed(userId: string): Promise<string[]> {
    const claimedKey = `achievements_claimed:${userId}`;
    const claimedJson = await this.redis.get(claimedKey);
    if (!claimedJson) {
      return [];
    }
    return JSON.parse(claimedJson);
  }

  async markClaimed(userId: string, achievementId: string): Promise<void> {
    const claimed = await this.getClaimed(userId);
    if (!claimed.includes(achievementId)) {
      claimed.push(achievementId);
      const claimedKey = `achievements_claimed:${userId}`;
      await this.redis.set(claimedKey, JSON.stringify(claimed));
    }
  }
}

/**
 * Daily Reset Operations
 */
export class DailyResetStore {
  constructor(private redis: RedisClient) {}

  async getLastResetDate(): Promise<string | null> {
    const date = await this.redis.get(RedisKeys.dailyResetFlag());
    return date || null;
  }

  async setResetDate(date: string): Promise<void> {
    await this.redis.set(RedisKeys.dailyResetFlag(), date);
  }

  async shouldReset(): Promise<boolean> {
    const lastReset = await this.getLastResetDate();
    if (!lastReset) {
      return true;
    }
    
    const lastResetDate = new Date(lastReset);
    const today = new Date();
    
    // Check if date has changed (UTC)
    return lastResetDate.toISOString().split('T')[0] !== today.toISOString().split('T')[0];
  }

  /**
   * Reset all daily attempt counters while preserving lifetime attempts
   * This should be called when a date change is detected
   */
  async resetAllDailyAttempts(): Promise<void> {
    // Get all attempt keys by scanning for the pattern "attempts:*"
    // Note: Devvit Redis has limited scanning capabilities
    // We'll need to track attempt keys separately or reset them on-demand
    
    // For now, we'll rely on individual endpoint checks to reset attempts
    // when they detect a date change. This is more efficient than scanning
    // all keys in Redis.
    
    // Update the reset flag to current date
    const today = new Date().toISOString().split('T')[0];
    await this.setResetDate(today || '');
  }
}
