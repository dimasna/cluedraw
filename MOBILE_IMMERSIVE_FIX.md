# Mobile Immersive Mode Fix

## Problem
The DrawingCreator component was not rendering on the Reddit mobile app when using `#mode=create` in the entryUrl for immersive mode.

## Root Cause
The issue was caused by using:
1. **Hardcoded absolute URL** - The entryUrl was hardcoded to a specific development URL instead of using the current page URL
2. **Hash parameters** - Using `#mode=create` which doesn't work reliably on mobile Reddit apps

## Solution
Changed the implementation to:
1. **Dynamic URL construction** - Build the immersive URL from the current page URL
2. **Query parameters** - Use `?mode=create` instead of `#mode=create` for better cross-platform compatibility
3. **Fallback handling** - Added fallback to direct navigation if immersive mode fails

## Changes Made

### HomeScreen.tsx
- Changed from hardcoded URL to dynamic URL construction using `window.location.href`
- Switched from hash parameter (`#mode=create`) to query parameter (`?mode=create`)
- Added fallback to direct navigation if emitEffect is not available or fails

### App.tsx
- Updated to check for `?mode=create` query parameter first
- Kept backwards compatibility with hash parameter for existing links
- Both methods now properly load the DrawingCreator component

## Testing
To test the fix:
1. Run `npm run dev` to start the development server
2. Open the app on mobile Reddit app
3. Click "Create Drawing" button
4. The DrawingCreator should now load in immersive mode

## Technical Details
Query parameters (`?mode=create`) are more reliable than hash parameters (`#mode=create`) because:
- They're part of the URL that gets sent to the server
- They work consistently across all platforms (web, iOS, Android)
- They're easier to parse and handle in both client and server code
