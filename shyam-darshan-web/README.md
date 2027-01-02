# Shyam Darshan — React PWA

A browser based photo studio for creating daily devotional stories. Photos are processed on the device.

## Development

Use Node.js 22.12 or newer.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

Run `npm run format` to format JavaScript and React files, or
`npm run format:check` to check formatting.

## Production

```bash
npm run build
npm run preview
```

Deploy the contents of `dist/` to a static host at the domain root using HTTPS. The service worker is enabled in production builds and caches the app, including its fonts, after the first successful online visit. Localhost also supports service workers for preview.

## Cloudflare Pages

Connect the GitHub repository in Cloudflare Pages using Git integration.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | `shyam-darshan-web` |
| Framework preset | React (Vite) |
| Build command | `npm run build` |
| Build output directory | `dist` |

No environment variables or API keys are required. Cloudflare Pages serves the
static build over HTTPS. The `public/_headers` file adds security headers and
requires no Pages Functions.

The interface includes Home, Studio and Story pages with animated navigation. The app respects the device’s reduced motion preference.

## Features

- Select or drag and drop a JPG, PNG or WEBP photo up to 15 MB and 40 megapixels.
- Create a 9:16 story with a blurred background, a central crop, Hindi devotional text and the local date. The export uses the source resolution where possible, up to 2160 × 3840.
- Preview and download the story as a lossless PNG.
- Install the app where the browser supports PWA installation.
- Switch between light and dark themes. The choice is saved on the device.
- Share the generated PNG through the device share sheet. Select Instagram Stories if offered. Browsers without file sharing download the PNG for manual upload.

## Structure

| Path | Responsibility |
| --- | --- |
| `src/main.jsx` | React entry point and service worker registration |
| `src/app/` | Application shell, language context and navigation |
| `src/components/` | Shared layout, switches and artwork |
| `src/features/home/` | Home page |
| `src/features/studio/` | Photo validation, crop controls and text editing |
| `src/features/story/` | Canvas rendering, preview and export |
| `src/hooks/` | Shared button effects |
| `src/data/content.json` | Interface text, translations and story labels |
| `src/styles/` | Responsive styles and button effects |
| `src/service-worker.js` | Offline caching |
| `vite.config.js` | Production build and service worker generation |
| `public/` | Manifest, icons and Cloudflare security headers |
| `assets/branding/shyam-logo.jpg` | Source photo for the brand icons |
| `scripts/generate_icons.py` | Regenerate PNG icons on macOS with `sips` |

The app has no backend or access code protection. Photos remain on the device and are not stored by the app. The original reference image has not been supplied, so the layout remains an approximation.
