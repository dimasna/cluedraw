# Requirements Document

## Introduction

This document specifies the requirements for transforming the existing Devvit React application into a Draw & Guess game. The game allows Reddit users to create rebus-style drawings where words are broken into sketches with optional letter substitutions, and other users attempt to guess the original word. The system includes progression mechanics, XP rewards, daily attempt limits, streak bonuses, and leaderboards.

## Glossary

- **System**: The Draw & Guess Game application running on Reddit via Devvit
- **Player**: A Reddit user interacting with the System
- **Creator**: A Player who creates a drawing
- **Guesser**: A Player who attempts to guess a drawing
- **Drawing**: A submission containing one or more sketches representing a word
- **Sketch**: An individual canvas drawing that represents part or all of a word
- **Tier**: A difficulty level (Easy, Medium, Hard) that determines word complexity and XP rewards
- **XP**: Experience points earned through gameplay activities
- **Daily Attempt**: A guess attempt that counts toward the daily limit of 3 per drawing
- **Lifetime Attempt**: The total number of guess attempts on a specific drawing across all time
- **Streak**: Consecutive days of login activity
- **Letter Substitution**: Replacing or removing one character in a word part for drawing purposes
- **Hint**: System-generated suggestion for breaking down a word into sketches

## Requirements

### Requirement 1

**User Story:** As a Player, I want to create drawings with multiple sketches representing a word, so that I can challenge other players and earn XP when they guess correctly

#### Acceptance Criteria

1. WHEN a Player initiates drawing creation, THE System SHALL assign a random word from the Player's available tier pool
2. WHEN a word is assigned, THE System SHALL allow the Player to add sketches dynamically up to a maximum of 4 sketches
3. WHEN the Player adds a sketch, THE System SHALL generate and display hint suggestions for breaking down the word
4. WHEN the Player draws on a sketch canvas, THE System SHALL provide black color and an eraser tool
5. WHEN the Player is drawing any sketch, THE System SHALL enforce a time limit of 60 seconds per sketch
6. WHEN the Player completes a sketch, THE System SHALL allow the Player to restart that specific sketch if desired
7. WHEN the Player completes all sketches, THE System SHALL display a preview of all sketches before submission
8. WHEN the Player submits the drawing, THE System SHALL post it to the subreddit as a new post with an unsolved status

### Requirement 2

**User Story:** As a Creator, I want to use letter substitutions in my sketches, so that I can create more creative rebus-style puzzles

#### Acceptance Criteria

1. WHEN the System generates hints, THE System SHALL include options with exactly one character replacement or removal per sketch
2. WHEN a sketch requires letter substitution, THE System SHALL display the substitution rule below the canvas (e.g., "T = R")
3. WHEN the Player submits a drawing, THE System SHALL store the letter substitution metadata with each sketch
4. WHEN a Guesser views the drawing, THE System SHALL display the letter substitution clues for each sketch

### Requirement 3

**User Story:** As a Guesser, I want to view and guess drawings from subreddit posts with daily attempt limits, so that I can earn XP while having fair gameplay constraints

#### Acceptance Criteria

1. WHEN a Guesser views a drawing post in the subreddit, THE System SHALL display all sketches and letter substitution clues
2. WHEN a Guesser views a drawing, THE System SHALL show remaining daily attempts (Today: X/3) and total lifetime attempts
3. WHEN a Guesser has used 3 daily attempts on a drawing, THE System SHALL lock the drawing until midnight UTC reset
4. WHEN a locked drawing is viewed, THE System SHALL display a countdown timer until the next reset
5. WHEN a Guesser submits a guess, THE System SHALL normalize the input (lowercase, trim spaces) and compare with the answer
6. WHEN a guess is correct, THE System SHALL provide immediate positive feedback and display the answer
7. WHEN a guess is incorrect, THE System SHALL provide immediate negative feedback and show remaining attempts

### Requirement 4

**User Story:** As a Guesser, I want to earn XP based on my guess accuracy and attempt count, so that I am rewarded for solving puzzles efficiently

#### Acceptance Criteria

1. WHEN a Guesser submits a correct answer on the first daily attempt for an Easy drawing, THE System SHALL award 5 XP
2. WHEN a Guesser submits a correct answer on the first daily attempt for a Medium drawing, THE System SHALL award 10 XP
3. WHEN a Guesser submits a correct answer on the first daily attempt for a Hard drawing, THE System SHALL award 15 XP
4. WHEN a Guesser submits a correct answer on the second daily attempt for an Easy drawing, THE System SHALL award 3 XP
5. WHEN a Guesser submits a correct answer on the second daily attempt for a Medium drawing, THE System SHALL award 7 XP
6. WHEN a Guesser submits a correct answer on the second daily attempt for a Hard drawing, THE System SHALL award 11 XP
7. WHEN a Guesser submits a correct answer on the third daily attempt for an Easy drawing, THE System SHALL award 2 XP
8. WHEN a Guesser submits a correct answer on the third daily attempt for a Medium drawing, THE System SHALL award 5 XP
9. WHEN a Guesser submits a correct answer on the third daily attempt for a Hard drawing, THE System SHALL award 8 XP
10. WHEN a Guesser has used 3 daily attempts and attempts again after the daily reset, THE System SHALL reduce the base XP by 1 with a minimum of 1 XP
11. WHEN a Guesser is the first person to correctly guess a drawing, THE System SHALL award an additional 5 XP bonus

### Requirement 5

**User Story:** As a Creator, I want to earn XP when someone first guesses my drawing correctly, so that I am rewarded for creating quality puzzles

#### Acceptance Criteria

1. WHEN the first correct guess occurs on a Creator's Easy single-sketch drawing, THE System SHALL award the Creator 10 XP
2. WHEN the first correct guess occurs on a Creator's Easy 2-sketch drawing, THE System SHALL award the Creator 13 XP
3. WHEN the first correct guess occurs on a Creator's Easy 3-sketch drawing, THE System SHALL award the Creator 16 XP
4. WHEN the first correct guess occurs on a Creator's Easy 4-sketch drawing, THE System SHALL award the Creator 20 XP
5. WHEN the first correct guess occurs on a Creator's Medium single-sketch drawing, THE System SHALL award the Creator 15 XP
6. WHEN the first correct guess occurs on a Creator's Medium 2-sketch drawing, THE System SHALL award the Creator 18 XP
7. WHEN the first correct guess occurs on a Creator's Medium 3-sketch drawing, THE System SHALL award the Creator 21 XP
8. WHEN the first correct guess occurs on a Creator's Medium 4-sketch drawing, THE System SHALL award the Creator 25 XP
9. WHEN the first correct guess occurs on a Creator's Hard single-sketch drawing, THE System SHALL award the Creator 20 XP
10. WHEN the first correct guess occurs on a Creator's Hard 2-sketch drawing, THE System SHALL award the Creator 23 XP
11. WHEN the first correct guess occurs on a Creator's Hard 3-sketch drawing, THE System SHALL award the Creator 26 XP
12. WHEN the first correct guess occurs on a Creator's Hard 4-sketch drawing, THE System SHALL award the Creator 30 XP
13. WHEN a drawing receives subsequent correct guesses after the first, THE System SHALL NOT award additional XP to the Creator

### Requirement 6

**User Story:** As a Player, I want to progress through difficulty tiers by leveling up, so that I can access more challenging words and earn higher XP rewards

#### Acceptance Criteria

1. WHEN a Player is at level 1 through 10, THE System SHALL classify the Player as Tier 1 (Easy)
2. WHEN a Player is at level 11 through 25, THE System SHALL classify the Player as Tier 2 (Medium)
3. WHEN a Player is at level 26 or higher, THE System SHALL classify the Player as Tier 3 (Hard)
4. WHEN a Player reaches level 11, THE System SHALL unlock Medium difficulty words for drawing creation
5. WHEN a Player reaches level 26, THE System SHALL unlock Hard difficulty words for drawing creation
6. WHEN a Player at level 1-10 creates a drawing, THE System SHALL only provide Easy tier words
7. WHEN a Player at level 11-25 creates a drawing, THE System SHALL provide Easy and Medium tier words
8. WHEN a Player at level 26+ creates a drawing, THE System SHALL provide Easy, Medium, and Hard tier words
9. WHEN a Player earns XP, THE System SHALL add the XP to the Player's total XP
10. WHEN a Player's total XP reaches the level requirement, THE System SHALL increment the Player's level by 1
11. WHEN a Player levels up, THE System SHALL require 50 additional XP for the next level
12. WHEN a Player levels up to level 11 or 26, THE System SHALL display a tier unlock notification

### Requirement 7

**User Story:** As a Player, I want daily login bonuses and streak rewards, so that I am incentivized to play consistently

#### Acceptance Criteria

1. WHEN a Player opens the app, THE System SHALL award 5 XP as a daily login bonus
2. WHEN a Player logs in on consecutive days, THE System SHALL increment the streak counter by 1
3. WHEN a Player misses a day, THE System SHALL reset the streak counter to 1
4. WHEN a Player completes a 7-day consecutive login streak, THE System SHALL award 140 XP as a one-time bonus
5. WHEN a Player completes a 7-day streak, THE System SHALL reset the streak counter to 0 and allow the bonus to be earned again

### Requirement 8

**User Story:** As a Player, I want to see my rank on an all-time leaderboard, so that I can compare my progress with other players

#### Acceptance Criteria

1. WHEN the leaderboard is displayed, THE System SHALL rank Players first by level in descending order
2. WHEN two Players have the same level, THE System SHALL rank them by total XP in descending order
3. WHEN the leaderboard is displayed, THE System SHALL show the top 100 Players
4. WHEN a Player levels up, THE System SHALL recalculate the Player's leaderboard rank
5. WHEN a Player earns XP, THE System SHALL recalculate the Player's leaderboard rank

### Requirement 9

**User Story:** As a Player, I want to unlock achievements for completing specific milestones, so that I have additional goals and rewards

#### Acceptance Criteria

1. WHEN a Player completes an achievement requirement, THE System SHALL mark the achievement as unlocked
2. WHEN an achievement is unlocked, THE System SHALL award the associated XP to the Player
3. WHEN an achievement is unlocked, THE System SHALL display a notification to the Player
4. WHEN a Player views achievements, THE System SHALL display progress toward incomplete achievements

### Requirement 10

**User Story:** As a Player, I want daily attempt limits to reset at midnight, so that I can continue guessing drawings each day

#### Acceptance Criteria

1. WHEN midnight UTC occurs, THE System SHALL reset all daily attempt counters to 0 for all Players
2. WHEN midnight UTC occurs, THE System SHALL preserve all lifetime attempt counters
3. WHEN a reset occurs, THE System SHALL unlock all previously locked drawings for new attempts

### Requirement 11

**User Story:** As a Player, I want to see drawing instructions and hints during creation, so that I understand how to create effective rebus puzzles

#### Acceptance Criteria

1. WHEN a Player is drawing a sketch, THE System SHALL display "Draw: [WORD_PART]" as an instruction
2. WHEN a sketch requires letter substitution, THE System SHALL display the substitution rule (e.g., "T = R") below the canvas
3. WHEN the System generates hints, THE System SHALL provide a primary hint without substitutions when possible
4. WHEN the System generates hints, THE System SHALL provide alternative hints with one-character substitutions
5. WHEN hints are displayed, THE System SHALL validate that each substitution involves exactly one character

### Requirement 12

**User Story:** As a Player, I want drawings to be stored with all metadata, so that the game state persists correctly

#### Acceptance Criteria

1. WHEN a drawing is submitted, THE System SHALL store all sketch data as SVG format
2. WHEN a drawing is submitted, THE System SHALL store the correct answer word
3. WHEN a drawing is submitted, THE System SHALL store the tier difficulty
4. WHEN a drawing is submitted, THE System SHALL store the sketch count
5. WHEN a drawing is submitted, THE System SHALL store letter substitution metadata for each sketch
6. WHEN a drawing is submitted, THE System SHALL store the Creator's user ID
7. WHEN a drawing is submitted, THE System SHALL store the creation timestamp
8. WHEN a drawing is submitted, THE System SHALL initialize the solved status as false
