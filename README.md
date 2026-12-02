# Elora Music Player

A browser-based music player with a curated collection of local audio tracks and album art.

## Features

- Play and pause, skip forward and back, and track progress.
- Shuffle, repeat, and volume controls.
- Search the included songs and add tracks to a queue.
- Switch between light and dark themes.
- Browse the featured, album, and single-track sections.
- Add songs and cover art from **Manage music**; added tracks join search, the full library, playback, and queue.

## Run locally

No build step or package installation is required. Serve the repository root from `localhost` or a static host, then open `index.html`. The library editor uses browser storage and may not work when opening files directly with `file://`.

## Files

- `index.html` — player interface and featured music
- `script.js` — playlist, search, playback, queue, and theme behavior
- `admin.html` and `admin.js` — browser-local music library manager
- `catalog-storage.js` — IndexedDB storage for added audio and artwork
- `style.css` — responsive layout and player styling
- `assets/images/` — cover art
- `assets/music/` — audio files

## Notes

Added tracks are private to the current browser profile and device. They are not uploaded, shared with visitors, or synchronized. Clearing site data or switching browsers can remove access to them. Use only audio and artwork you have permission to store and play. This static prototype does not stream from a music service.
