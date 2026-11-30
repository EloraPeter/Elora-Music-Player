# Elora Music Player

A browser-based music player with a curated collection of local audio tracks and album art.

## Features

- Play and pause, skip forward and back, and track progress.
- Shuffle, repeat, and volume controls.
- Search the included songs and add tracks to a queue.
- Switch between light and dark themes.
- Browse the featured, album, and single-track sections.

## Run locally

No build step or package installation is required. Open `index.html` in a modern browser, or serve the repository root with a static file server. Audio, images, and styles are stored in the repository under `assets/`.

## Files

- `index.html` — player interface and featured music
- `script.js` — playlist, search, playback, queue, and theme behavior
- `style.css` — responsive layout and player styling
- `assets/images/` — cover art
- `assets/music/` — audio files

## Notes

Playback depends on the browser's audio support. Track availability is limited to the media bundled with the project; the app does not stream from a music service or provide a server-side library.
