# Testing Guide for ClueDraw

## Quick Start Testing

### 1. Start Development Server

```bash
npm run dev
```

This will start three processes:
- **CLIENT**: Watches and builds client code
- **SERVER**: Watches and builds server code  
- **DEVVIT**: Runs the Devvit playtest environment

### 2. Open Playtest URL

The terminal will display a URL like:
```
https://www.reddit.com/r/cluedraw_dev?playtest=cluedraw
```

Open this URL in your browser to test the app.

## Test Scenarios

### Scenario 1: First-Time Player Experience

**Goal**: Verify new player onboarding and initial state

1. Open the app for the first time
2. **Expected**: 
   - Player profile is created automatically
   - Level 1, 0 XP
   - Tier 1 (Easy)
   - 5 XP daily login bonus awarded
   - Streak counter at 1

### Scenario 2: Create Your First Drawing

**Goal**: Test the complete drawing creation flow

1. Click "Create Drawing" button
2. **Expected**: Word assigned from Easy tier
3. Draw on the canvas using the pen tool
4. **Expected**: 60-second timer starts
5. Test the eraser tool
6. Click "Next" to complete the sketch
7. **Optional**: Add more sketches (up to 4 total)
8. Click "Preview" to see all sketches
9. Click "Submit"
10. **Expected**: 
    - Drawing is saved
    - Reddit post is created
    - You're returned to home screen

### Scenario 3: Guess a Drawing

**Goal**: Test the guessing flow and XP rewards

1. Navigate to a drawing post (create one first if needed)
2. **Expected**: 
   - All sketches are displayed
   - Letter substitution clues shown (if applicable)
   - Attempt counter shows "Today: 0/3"
3. Enter a guess in the input field
4. Submit an incorrect guess
5. **Expected**: 
   - "Incorrect" feedback shown
   - Attempt counter updates to "Today: 1/3"
6. Submit the correct guess
7. **Expected**: 
   - "Correct!" feedback shown
   - XP awarded based on tier and attempt number
   - Drawing marked as solved

### Scenario 4: Level Progression

**Goal**: Test XP accumulation and leveling up

1. Earn XP through guessing or creating drawings
2. **Expected**: Progress bar fills up
3. Reach 50 XP total
4. **Expected**: 
   - Level increases to 2
   - Notification shows "Level Up!"
   - Progress bar resets for next level
5. Continue to level 11
6. **Expected**: 
   - Tier 2 (Medium) unlocked
   - Notification shows tier unlock
   - Medium words available for drawing

### Scenario 5: Daily Attempt Limits

**Goal**: Test the 3-attempt daily limit and locking

1. Find a drawing you haven't guessed
2. Submit 3 incorrect guesses
3. **Expected**: 
   - Attempt counter shows "Today: 3/3"
   - Drawing becomes locked
   - Input field is disabled
   - Countdown timer shows time until reset
4. Try to submit another guess
5. **Expected**: Cannot submit (input disabled)

### Scenario 6: Streak System

**Goal**: Test daily login bonuses and streaks

1. Open the app on Day 1
2. **Expected**: 5 XP awarded, streak = 1
3. Close and reopen the app on the same day
4. **Expected**: No additional XP, streak still 1
5. Open the app on Day 2 (next day)
6. **Expected**: 5 XP awarded, streak = 2
7. Continue for 7 consecutive days
8. **Expected**: 
   - On Day 7: 5 XP + 140 XP streak bonus
   - Streak resets to 0
   - Can earn streak bonus again

### Scenario 7: Leaderboard

**Goal**: Test leaderboard ranking and updates

1. Click "Leaderboard" from home screen
2. **Expected**: 
   - Top 100 players displayed
   - Ranked by level (descending), then XP
   - Current player highlighted
3. Earn XP or level up
4. Refresh leaderboard
5. **Expected**: Your rank updates accordingly

### Scenario 8: Achievements

**Goal**: Test achievement unlocking

1. Click "Achievements" from profile screen
2. **Expected**: All 20 achievements displayed
3. Complete an achievement requirement (e.g., create 5 drawings)
4. **Expected**: 
   - Achievement unlocks
   - XP reward awarded
   - Notification appears
   - Achievement marked as complete

### Scenario 9: Creator XP Rewards

**Goal**: Test XP rewards for drawing creators

1. Create a drawing
2. Have another player (or test account) guess it correctly
3. **Expected**: 
   - Creator receives XP based on tier and sketch count
   - Only awarded on first correct guess
4. Have another player guess the same drawing
5. **Expected**: Creator receives no additional XP

### Scenario 10: Mobile Responsiveness

**Goal**: Test on mobile devices

1. Open the app on a mobile browser
2. Test drawing with touch input
3. **Expected**: 
   - Touch drawing works smoothly
   - Canvas responds to touch events
   - Layouts are responsive
   - Buttons are easy to tap

## Testing Tips

### Simulating Multiple Players

To test multiplayer features:
1. Use multiple Reddit accounts
2. Open the app in different browsers/incognito windows
3. Test interactions between players (creating/guessing)

### Simulating Daily Reset

The daily reset happens at midnight UTC. To test:
1. Temporarily modify the reset logic in `src/server/core/redis.ts`
2. Or wait for actual midnight UTC
3. Or manually clear Redis keys for testing

### Checking Redis Data

To inspect Redis data during testing:
1. Use Devvit's Redis debugging tools
2. Check console logs for Redis operations
3. Verify data persistence across sessions

### Common Issues

**App doesn't load**
- Ensure `npm run dev` is running
- Check all three processes are active
- Refresh the browser

**Drawing doesn't save**
- Check browser console for errors
- Verify Redis is enabled in devvit.json
- Check server logs

**XP not awarded**
- Verify guess is correct (case-insensitive)
- Check attempt limits haven't been exceeded
- Verify player profile exists

**Leaderboard not updating**
- Ensure Redis sorted set is configured
- Check score calculation logic
- Verify updates happen on XP gain

## Performance Testing

### Canvas Performance
- Draw complex paths (100+ strokes)
- Test on low-end mobile devices
- Verify no lag or stuttering

### API Response Times
- Monitor network tab in browser
- Ensure responses < 1 second
- Check for timeout errors

### Memory Usage
- Play for extended period (30+ minutes)
- Check for memory leaks
- Verify smooth performance throughout

## Debugging

### Client-Side Debugging
```javascript
// Add to client code for debugging
console.log('Player data:', playerData);
console.log('Drawing data:', drawingData);
```

### Server-Side Debugging
```typescript
// Add to server endpoints
console.log('Request body:', req.body);
console.log('Redis data:', await redis.get(key));
```

### Network Debugging
- Open browser DevTools (F12)
- Go to Network tab
- Filter by "api" to see API calls
- Check request/response data

## Automated Testing

While manual testing is important, consider:
- Unit tests for core logic (XP calculation, level progression)
- Integration tests for API endpoints
- E2E tests for critical user flows

Run tests with:
```bash
npm run test
```

## Reporting Issues

When reporting issues, include:
- Steps to reproduce
- Expected vs actual behavior
- Browser/device information
- Console errors (if any)
- Screenshots/videos (if applicable)
