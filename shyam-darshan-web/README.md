# Shyam Darshan — React PWA

A browser based photo studio for creating daily devotional stories. Photos are processed on the device.

## Development

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Production

```bash
npm run build
npm run preview
```

Deploy the contents of `dist/` to a static host at the domain root using HTTPS. The service worker is enabled in production builds and caches the app, including its fonts, after the first successful online visit. Localhost also supports service workers for preview.

The interface includes Home, Studio and Story pages with animated navigation. The app respects the device’s reduced motion preference.

## Features

- Select or drag and drop a JPG, PNG or WEBP photo up to 15 MB.
- Create a 1080 × 1920 story with a blurred background, a central crop, Hindi devotional text and the local date.
- Preview and download the story as a JPEG.
- Install the app where the browser supports PWA installation.
- Switch between light and dark themes. The choice is saved on the device.
- Share the generated JPEG through the device share sheet. Select Instagram Stories if offered. Browsers without file sharing download the JPEG for manual upload.

## Structure

- `src/main.jsx` contains the React pages and photo workflow.
- `src/DarshanArtwork.jsx` contains the temple illustration and lotus mark.
- `src/content.json` contains interface text, Hindi months and story labels.
- `src/pages.jsx` contains the page layouts.
- `src/ThemeToggle.jsx` handles the theme preference.
- `src/renderStory.js` draws the story on a canvas.
- `src/styles.css` contains the responsive styling.
- `src/service-worker.js` handles offline access.
- `vite.config.js` generates the production service worker and its asset cache.
- `public/` contains the manifest and app icons.
- `scripts/generate_icons.py` regenerates the PNG icons.

The app has no backend or access code protection. Photos remain on the device and are not stored by the app. The original reference image has not been supplied, so the layout remains an approximation.
