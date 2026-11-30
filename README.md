# HER. — Your Personal Music Universe

A frontend-only, Apple Music-inspired personal music player built with React and Vite.

## Run locally
1. Install Node.js 18+ (20+ recommended).
2. Extract this project.
3. In the project folder run:

```bash
npm install
npm run dev
```

Open the localhost URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Features
- Minimal responsive music-app layout with light and dark themes
- Home, Discover, Library, Made for You and Settings pages
- Import local MP3/audio files and play them with the browser Audio API
- Play/pause, previous/next, seek, volume, shuffle, repeat
- Search imported tracks and sample collection cards
- Favourites and locally saved custom playlists
- Mood selection and personal editable note
- Browser-local preferences (theme, playlists, favourites and note)
- No backend, database, account system, music API or server uploads

## Important notes
- Imported audio files are held as browser object URLs for the current session. Re-import them after refreshing the page.
- Playlist/favourite metadata is saved in localStorage, but the actual audio files are not copied to a server or permanently stored by this app.
- The demo album cards are visual placeholders; real playback requires importing your own audio files.
- Use music files you own or have permission to play.
