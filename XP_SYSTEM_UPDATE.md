# XP System Update - October 30, 2025

## Summary of Changes

This update simplifies the XP and game mechanics system based on user feedback:

### 1. ✅ Removed Attempt Limits
- **Before**: Players had 3 attempts per drawing per day, with daily reset at midnight UTC
- **After**: Unlimited attempts - players can guess as many times as they want
- **Impact**: 
  - Removed daily reset middleware
  - Removed attempt locking logic
  - Simplified attempt tracking (only tracks if already guessed correctly)
  - Players can only guess each drawing correctly once

### 2. ✅ Flat XP for Guessers
- **Before**: XP varied by attempt number (1st: 5/10/15, 2nd: 3/7/11, 3rd: 2/5/8)
- **After**: Flat XP based only on tier
  - **Easy**: 5 XP
  - **Medium**: 10 XP
  - **Hard**: 15 XP
- **First solver bonus**: Still awards +5 XP (total: 10/15/20 XP)
- **Impact**: Encourages experimentation without penalty for multiple attempts

### 3. ✅ Creator XP Only on First Solve
- **Status**: Already implemented correctly
- Creator earns XP only when the first person guesses correctly
- XP based on tier and sketch count:
  - **Easy**: 10-20 XP (1-4 sketches)
  - **Medium**: 15-25 XP (1-4 sketches)
  - **Hard**: 20-30 XP (1-4 sketches)

### 4. ✅ Daily Login Tracking
- **Before**: Daily login bonus awarded on profile fetch
- **After**: Daily login counted when user performs activity (guess or create drawing)
- **Implementation**: 
  - New `updateDailyLogin()` helper function
  - Called in guess endpoint when correct guess is made
  - Called in drawing submission endpoint when drawing is created
  - Awards +5 XP daily login bonus
  - Tracks streak for consecutive days
  - Awards 140 XP for 7-day streak completion

### 5. ✅ UI Simplification
- **Simplified DrawingViewer header**:
  - Removed XP badge (⭐ showing current XP)
  - Removed tries counter (🎯 X/3)
  - Kept "← Main Menu" button for easy navigation
- **Result**: Cleaner, more focused guessing interface with essential navigation

## Technical Changes

### Modified Files

#### `src/server/index.ts`
1. **Added `updateDailyLogin()` helper function** (lines ~70-140)
   - Checks if it's a new day since last login
   - Awards daily login bonus (+5 XP)
   - Updates streak tracking
   - Handles 7-day streak bonus (+140 XP)
   - Updates player profile and leaderboard

2. **Updated `/api/drawing/:id/guess` endpoint**
   - Removed daily attempt limit checks
   - Removed attempt locking logic
   - Changed to flat XP rates by tier
   - Added check to prevent guessing if already guessed correctly
   - Calls `updateDailyLogin()` on correct guess
   - Simplified response (no more attemptsRemaining or isLocked)

3. **Updated `/api/drawing/submit` endpoint**
   - Calls `updateDailyLogin()` when drawing is created
   - Tracks activity for daily login bonus

4. **Updated `/api/drawing/:id/attempts` endpoint**
   - Simplified to only return if user has guessed correctly
   - Removed daily attempt tracking
   - Always returns `isLocked: false` and `dailyAttempts: 0`

5. **Removed daily reset middleware**
   - No longer needed since there are no daily limits
   - Removed `DailyResetStore` import

#### `src/client/components/DrawingViewer.tsx`
1. **Simplified header section**
   - Kept "← Main Menu" button for navigation
   - Removed XP badge display
   - Removed tries counter (X/3)
   - Removed `playerXP` state variable
   - Removed `formatResetTime` function
   - Simplified profile fetch to only get username

2. **Removed locked state UI**
   - Removed countdown timer for reset
   - Removed locked message display

3. **Updated attempt tracking**
   - Always sets `dailyAttempts: 0` and `isLocked: false`
   - Only tracks if already guessed correctly

#### `src/client/components/HowToPlay.tsx`
- Updated text from "You have 3 attempts per day per drawing" to "You can guess as many times as you want (but only solve each drawing once)"

### XP Calculation Summary

#### Guesser XP (Flat Rates)
```typescript
const tierBaseXP = {
  easy: 5,
  medium: 10,
  hard: 15,
};

// First solver bonus: +5 XP
// Total for first solver: 10/15/20 XP
```

#### Creator XP (First Solve Only)
```typescript
const creatorBaseXP = {
  easy: [10, 13, 16, 20],    // 1-4 sketches
  medium: [15, 18, 21, 25],  // 1-4 sketches
  hard: [20, 23, 26, 30],    // 1-4 sketches
};
```

## Migration Notes

### Existing Players
- No data migration needed
- Existing attempt records remain in Redis but are only used to track if already guessed correctly
- Daily attempt counters are ignored
- Lock flags are ignored

### Documentation Updates Still Needed
- ⚠️ **README.md**: Remove all references to "3 attempts per day", update XP calculations, remove daily reset info

## Testing Checklist

- [ ] Verify header is clean (Main Menu button only, no XP or tries counter)
- [ ] Verify unlimited guessing works
- [ ] Verify flat XP rates are applied correctly
- [ ] Verify first solver bonus still works (+5 XP)
- [ ] Verify creator XP only awarded on first solve
- [ ] Verify daily login bonus on guess activity
- [ ] Verify daily login bonus on drawing creation
- [ ] Verify streak tracking still works
- [ ] Verify 7-day streak bonus still works
- [ ] Verify players can't guess the same drawing twice
- [ ] Verify players can't guess their own drawings
- [ ] Verify leaderboard updates correctly
- [ ] Verify achievement tracking still works

## Benefits

1. **Simpler System**: No complex attempt tracking or daily resets
2. **More Engaging**: Players can keep trying without waiting
3. **Fairer XP**: No penalty for learning or experimenting
4. **Better Activity Tracking**: Daily login tied to actual gameplay
5. **Reduced Complexity**: Less code to maintain and debug
6. **Cleaner UI**: Removed distracting header elements for better focus

## Backward Compatibility

The changes are backward compatible:
- Existing Redis data structures remain unchanged
- Old attempt records are simply ignored (except for hasGuessedCorrectly flag)
- No breaking changes to API response types
- Client can continue to receive attemptsRemaining and isLocked (always 0 and false)
