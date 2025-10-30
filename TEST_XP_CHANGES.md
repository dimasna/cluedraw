# Testing XP System Changes

## Quick Test Plan

### 1. Test Unlimited Guessing
- [ ] Open a drawing post
- [ ] Verify header is clean (Main Menu button only, no XP badge or tries counter)
- [ ] Make multiple incorrect guesses (should work without limit)
- [ ] Verify no "locked" message appears
- [ ] Make a correct guess
- [ ] Try to guess again - should show "You already guessed this correctly"

### 2. Test Flat XP Rates
- [ ] Guess an Easy drawing correctly → Should get 5 XP
- [ ] Guess a Medium drawing correctly → Should get 10 XP
- [ ] Guess a Hard drawing correctly → Should get 15 XP
- [ ] Be first to solve → Should get +5 XP bonus (10/15/20 total)

### 3. Test Creator XP
- [ ] Create a drawing
- [ ] Have someone else guess it correctly (first time) → Creator gets XP
- [ ] Have another person guess it correctly → Creator gets NO additional XP
- [ ] Verify creator XP matches tier and sketch count

### 4. Test Daily Login on Activity
- [ ] Create a drawing → Should trigger daily login check
- [ ] Guess a drawing correctly → Should trigger daily login check
- [ ] Verify +5 XP daily bonus awarded (once per day)
- [ ] Verify streak increments on consecutive days
- [ ] Verify 7-day streak awards 140 XP bonus

### 5. Test Edge Cases
- [ ] Try to guess your own drawing → Should show "You created this drawing"
- [ ] Try to guess a drawing you already solved → Should show "You already guessed this correctly"
- [ ] Verify XP calculations are correct across all tiers
- [ ] Verify leaderboard updates after XP gains

## Expected Behavior

### Guesser XP Table
| Tier | Base XP | First Solver Bonus | Total (First) |
|------|---------|-------------------|---------------|
| Easy | 5 | +5 | 10 |
| Medium | 10 | +5 | 15 |
| Hard | 15 | +5 | 20 |

### Creator XP Table
| Tier | 1 Sketch | 2 Sketches | 3 Sketches | 4 Sketches |
|------|----------|------------|------------|------------|
| Easy | 10 | 13 | 16 | 20 |
| Medium | 15 | 18 | 21 | 25 |
| Hard | 20 | 23 | 26 | 30 |

### Daily Login
- **Trigger**: Creating a drawing OR guessing correctly
- **Bonus**: +5 XP (once per day)
- **Streak**: Increments on consecutive days
- **7-Day Bonus**: +140 XP when streak reaches 7

## Console Logs to Check

Look for these log messages in the server console:

```
🎁 Daily login bonus awarded to [username]: +5 XP
✅ Correct guess by [username] for drawing [id]! Guesser XP: +X, Creator XP: +Y (FIRST SOLVE!)
✅ Correct guess by [username] for drawing [id]! Guesser XP: +X, Creator XP: +0
⬆️ Level up! [username] reached level X
🔥 7-day streak completed by [username]! Bonus: +140 XP
```

## Regression Tests

Verify these existing features still work:
- [ ] Achievement tracking
- [ ] Leaderboard ranking
- [ ] Level progression
- [ ] Tier unlocks (11, 26)
- [ ] Drawing creation
- [ ] Sketch rendering
- [ ] Profile stats
- [ ] Notifications

## Known Issues to Watch For

1. **Double daily login bonus**: Make sure it only awards once per day
2. **Streak reset**: Verify streak resets correctly if a day is missed
3. **Creator XP duplication**: Ensure creator only gets XP on first solve
4. **Already guessed detection**: Make sure users can't solve the same drawing twice
