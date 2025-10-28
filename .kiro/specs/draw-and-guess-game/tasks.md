# Implementation Plan

- [x] 1. Set up data models and Redis schema
  - Create TypeScript interfaces for all data models (PlayerProfile, Drawing, Sketch, GuessAttempt, Achievement, etc.)
  - Define Redis key patterns and data structure
  - Implement Redis helper functions for common operations (get, set, update)
  - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7, 12.8_

- [x] 2. Implement word database and hint system
  - [x] 2.1 Create word pool data structure with tiers
    - Define word lists for Easy, Medium, and Hard tiers
    - Store words in Redis sets (`words:easy`, `words:medium`, `words:hard`)
    - _Requirements: 6.6, 6.7, 6.8_
  
  - [x] 2.2 Implement hint generation logic
    - Create hint data structure with word breakdowns and substitutions
    - Validate that substitutions are exactly one character
    - Store hints with word data
    - _Requirements: 2.1, 11.3, 11.4, 11.5_

- [x] 3. Build player management system
  - [x] 3.1 Implement player profile creation and retrieval
    - Create `/api/player/profile` endpoint
    - Handle first-time player initialization
    - Store player data in Redis
    - _Requirements: 6.1, 6.2, 6.3_
  
  - [x] 3.2 Implement daily login bonus and streak tracking
    - Check last login date on profile retrieval
    - Award 5 XP for daily login
    - Increment or reset streak counter
    - Award 140 XP for 7-day streak completion
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_
  
  - [x] 3.3 Implement XP and level progression system
    - Create `/api/player/update-xp` endpoint
    - Calculate level based on total XP (50 XP per level)
    - Check for tier unlocks at levels 11 and 26
    - Update player level and tier in Redis
    - _Requirements: 6.9, 6.10, 6.11, 6.12_

- [x] 4. Build drawing creation system
  - [x] 4.1 Implement word assignment endpoint
    - Create `/api/drawing/request-word` endpoint
    - Select random word based on player tier
    - Return word with hints
    - _Requirements: 1.1, 1.3, 6.6, 6.7, 6.8_
  
  - [x] 4.2 Build DrawingCanvas component
    - Create HTML5 canvas with touch and mouse support
    - Implement black pen drawing tool
    - Implement eraser tool
    - Add 60-second timer per sketch
    - Export canvas to SVG format
    - _Requirements: 1.4, 1.5_
  
  - [x] 4.3 Build DrawingCreator component
    - Create multi-step UI for drawing creation
    - Allow dynamic sketch addition (max 4)
    - Display word part and substitution for each sketch
    - Implement restart functionality for individual sketches
    - Show preview of all sketches before submission
    - _Requirements: 1.2, 1.6, 1.7, 2.2, 11.1, 11.2_
  
  - [x] 4.4 Implement drawing submission endpoint
    - Create `/api/drawing/submit` endpoint
    - Store drawing data in Redis with all metadata
    - Create Reddit post with drawing data
    - Initialize drawing as unsolved
    - _Requirements: 1.8, 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7, 12.8_

- [x] 5. Build guessing system
  - [x] 5.1 Implement drawing retrieval endpoint
    - Create `/api/drawing/:id` endpoint
    - Fetch drawing data from Redis
    - Return sketches with substitution clues
    - _Requirements: 2.4, 3.1_
  
  - [x] 5.2 Build DrawingViewer component
    - Display all sketches in sequence
    - Show letter substitution clues
    - Display attempt counters (daily and total)
    - Show lock status and countdown timer
    - _Requirements: 3.1, 3.2, 3.4, 3.5_
  
  - [x] 5.3 Build GuessInput component
    - Create text input for guess submission
    - Show remaining attempts
    - Display instant feedback (correct/incorrect)
    - Disable input when locked
    - _Requirements: 3.6, 3.7, 3.8_
  
  - [x] 5.4 Implement attempt tracking system
    - Create `/api/drawing/:id/attempts` endpoint
    - Track daily and lifetime attempts per user per drawing
    - Implement lock logic after 3 daily attempts
    - Store attempt data in Redis
    - _Requirements: 3.2, 3.3, 3.4_
  
  - [x] 5.5 Implement guess validation and XP award logic
    - Create `/api/drawing/:id/guess` endpoint
    - Normalize guess input (lowercase, trim)
    - Compare with correct answer
    - Calculate XP based on tier, attempt number, and penalty rules
    - Award guesser XP with first guess bonus
    - Award creator XP on first correct guess only
    - Update drawing solved status
    - Increment attempt counters
    - _Requirements: 3.6, 3.7, 3.8, 4.1-4.11, 5.1-5.13_

- [x] 6. Implement daily reset mechanism
  - Create reset check function that runs on every API call
  - Check `daily:reset:flag` in Redis for date change
  - Reset all daily attempt counters to 0
  - Preserve lifetime attempt counters
  - Update reset flag with current date
  - _Requirements: 10.1, 10.2, 10.3_

- [x] 7. Build leaderboard system
  - [x] 7.1 Implement leaderboard data structure
    - Use Redis sorted set with composite score (level * 1000000 + totalXP)
    - Update leaderboard on XP gain and level up
    - _Requirements: 8.1, 8.2, 8.4, 8.5_
  
  - [x] 7.2 Create leaderboard endpoint
    - Create `/api/player/leaderboard` endpoint
    - Fetch top 100 players from sorted set
    - Return rank, username, level, and total XP
    - _Requirements: 8.3_
  
  - [x] 7.3 Build Leaderboard component
    - Display top 100 players in ranked list
    - Highlight current player's position
    - Show level and XP for each entry
    - _Requirements: 8.1, 8.2, 8.3_

- [x] 8. Build achievement system
  - [x] 8.1 Define achievement data
    - Create 20 achievements with requirements and XP rewards
    - Store achievement definitions in code or Redis
    - _Requirements: 9.1, 9.2_
  
  - [x] 8.2 Implement achievement tracking
    - Create `/api/achievements` endpoint to fetch player achievements
    - Track progress for each achievement type
    - Store unlocked achievements in Redis
    - _Requirements: 9.4_
  
  - [x] 8.3 Implement achievement unlock logic
    - Create `/api/achievements/check` endpoint
    - Check requirements on relevant actions
    - Award XP when achievement unlocked
    - Display unlock notification
    - _Requirements: 9.1, 9.2, 9.3_
  
  - [x] 8.4 Build Achievements component
    - Display all achievements with icons
    - Show progress bars for incomplete achievements
    - Highlight unlocked achievements
    - Display XP rewards
    - _Requirements: 9.4_

- [x] 9. Build UI navigation and screens
  - [x] 9.1 Create App shell with routing
    - Implement main App component with view state management
    - Create navigation between screens
    - Load player data on app initialization
    - _Requirements: 7.1_
  
  - [x] 9.2 Build HomeScreen component
    - Display player level, XP, and progress bar
    - Show current streak counter
    - Add navigation buttons (Create Drawing, Profile, Leaderboard)
    - _Requirements: 6.9, 7.2_
  
  - [x] 9.3 Build ProfileScreen component
    - Display player statistics (level, XP, tier)
    - Show total drawings created and correct guesses
    - Display current streak
    - Show achievement progress summary
    - _Requirements: 6.1, 6.2, 6.3, 7.2_
  
  - [x] 9.4 Build HintDisplay component
    - Display primary hint without substitutions
    - Show alternative hints with substitutions
    - Format letter substitution rules clearly
    - _Requirements: 11.3, 11.4_

- [x] 10. Implement Reddit post integration
  - [x] 10.1 Create post creation logic
    - Generate preview image from sketches
    - Format post content with drawing metadata
    - Use Devvit API to create post in subreddit
    - Store post ID with drawing data
    - _Requirements: 1.8_
  
  - [x] 10.2 Embed drawing viewer in posts
    - Configure Devvit to embed React app in posts
    - Pass drawing ID to client via post context
    - Load drawing data when post is viewed
    - _Requirements: 3.1_

- [x] 11. Add mobile responsiveness and polish
  - [x] 11.1 Implement touch support for canvas
    - Handle touch events for drawing
    - Prevent default touch behaviors (scrolling, zooming)
    - Scale canvas appropriately for mobile screens
    - _Requirements: 1.4_
  
  - [x] 11.2 Create responsive layouts
    - Design mobile-first layouts for all screens
    - Test on various screen sizes
    - Ensure buttons and inputs are touch-friendly
    - _Requirements: 1.4, 3.6_
  
  - [x] 11.3 Add loading states and error handling
    - Show loading indicators during API calls
    - Display error messages for failed operations
    - Implement retry logic for network failures
    - _Requirements: 3.6, 3.7, 3.8_
  
  - [x] 11.4 Create notifications system
    - Display XP gain notifications
    - Show level up notifications
    - Show tier unlock notifications
    - Display achievement unlock notifications
    - _Requirements: 6.12, 9.3_

- [x] 12. Configure Devvit and deployment
  - Update `devvit.json` with required permissions (Redis, Reddit API)
  - Configure post type for drawing posts
  - Set up environment variables if needed
  - Test in Devvit playtest environment
  - _Requirements: All_
