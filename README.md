# HairStudio AI

AI hairstyle, hair-colour and facial-hair simulator for men and women. You upload a photo, pick from 192 hairstyles, 50 colours and 18 colour techniques, add a beard, moustache and eyebrow colour, and the app produces an edited photo of **you**. Your face, skin tone, expression, clothes and background stay the same.

- **Frontend:** React 19 + Vite. Plain CSS, with dark and light modes and responsive layouts.
- **Backend:** Node 18+ with no dependencies (`server/`). It holds the API key, checks uploads and calls the AI service.
- **AI:** real image-to-image **editing** through OpenAI GPT Image (`/v1/images/edits`) or Google Gemini "Nano Banana" (`generateContent`). It never uses text-to-image generation and never puts an overlay or filter on the photo.

## Run it

**Quickest (no install):** the zip includes a ready-built app in `dist/`.
```bash
npm start                 # → http://localhost:8787  (works without npm install)
```
You can also double-click `dist/index.html` to browse the interface. Uploading and generating need the server running.

**Development:**

```bash
npm install
cp .env.example .env      # then add ONE key: OPENAI_API_KEY=… or GEMINI_API_KEY=…
npm run dev               # web app → http://localhost:5173 (API on :8787)
```

Production:

```bash
npm run build
npm start                 # serves the built app + API on http://localhost:8787
```

Tests: `npm test` checks the catalogue, the prompt builder and input validation.

### Demo mode
If no key is set, the app runs in **demo mode**, and an amber badge in the header says so. You can still go through every step. The server checks your selections and returns the exact instructions it would send to the AI. The "result" is your original photo with a large **DEMO MODE – No AI transformation was performed** stamp on it. Demo mode never claims that a real transformation happened. The **AI setup** page (`#/setup`) explains how to connect a provider.

### Adding your API key securely
- Keys go only in `.env` (this file is listed in .gitignore) or in your host's environment variables.
- Only `server/` reads them. The browser calls `/api/*` on your own server and never sees a key.
- Model names can be changed in `.env` (`OPENAI_IMAGE_MODEL`, `GEMINI_IMAGE_MODEL`). The defaults are `gpt-image-2.6-sunburst` and `gemini-3.1-flash-image`.

## Project structure

```
server/
  index.js        HTTP server: /api/status, /api/generate, static hosting, security headers, rate limit
  prompt.js       Validates a "look" and builds the edit instruction (catalogue ids + HEX only)
  providers.js    OpenAI + Gemini image-editing clients, error mapping, provider selection
src/
  data/           hairstyles.js · colours.js (colours, techniques, beards, moustaches, brows) · referenceImages.js
  lib/            store.jsx (app state + generate) · api.js · image.js (resize, demo stamp) · summary.js · storage.js
  components/     HairstyleBrowser, StyleArt, ColourStudio, FacialHairStudio, UploadPanel, BeforeAfter, Layout, Icon
  pages/          Home, Explore, Colours, Studio (9-step wizard), Results, InfoPages (Privacy, Setup)
tests/            node:test unit tests
```

## Adding hairstyles, colours and reference photos
- **New hairstyle:** add the name to a group in `src/data/hairstyles.js` and a one-line visual description in `DESCRIPTIONS`. The app works out the id, tags, filters, card art and AI prompt from that. The frontend and backend share these files, so you never edit the same data twice.
- **Reference photos:** every card shows an illustration generated from the style's attributes. To show a real photo instead, put it in `public/hairstyles/` and map the id to it in `src/data/referenceImages.js`. Run `npm run list-ids` to see all ids. Only use photos you own or have a licence for.
- **Colours / techniques / beard styles:** add entries in `src/data/colours.js`.

## Privacy and security
- Photos are resized in the browser (longest side up to 1536 px) and kept in memory. They are sent only when you click Generate, and the server handles them in memory: it never writes them to disk or logs them.
- "Delete my images" removes the photo and every result at once. Reloading the page does the same.
- The server checks uploads by file signature (JPG/PNG/WEBP only, 10 MB max). Request bodies have a size limit, and each IP is limited to `RATE_LIMIT_PER_HOUR` generations.
- Free text from the browser never reaches the model, only catalogue ids and validated HEX colours.
- The server sends a Content Security Policy, `X-Frame-Options: DENY`, `nosniff` and `no-referrer`.
- Photos are never used for training. Check your AI provider's API data policy as well.
- When you deploy, run behind HTTPS (most hosts provide it) and set the keys as environment variables.

## Notes
- The AI results are previews. How good they are depends on the provider, the model and the photo. Clear, front-facing, well-lit photos work best.
- If your provider rejects a photo under its safety policy, the app shows a friendly message instead of crashing.

## Troubleshooting: blank screen
- **You opened the source `index.html` directly.** It needs a build step. Run `npm start` instead, or open `dist/index.html`.
- **The site is hosted in a sub-folder** (for example GitHub Pages). Builds use relative paths now, so upload the contents of `dist/`.
- **"Server is not running" notice.** A static host only serves the interface. Uploads and AI generation need `server/` running somewhere (Render, Railway, Fly.io, a VPS…) with `npm start`.
- **Anything else** now shows an error screen with a "Reset app & reload" button instead of a blank page.
