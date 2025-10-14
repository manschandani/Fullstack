# Reading Compass (The Scriptorium)

A minimal full‑stack app that recommends Books, Light Novels, and Academic Papers using Google’s Gemini API with web grounding. It’s a classic MPA (multi‑page app): Express serves static pages and proxies API calls; the browser renders UI and calls the proxy.

## What this project does
- Lets users search a topic and get 3 grounded recommendations (with optional citations when provided by the model)
- Generates quick synopses for featured items
- Generates creative title ideas + taglines from a short concept

## Folder layout
- `server.js` – Express server, static hosting, and Gemini proxy route
- `public/` – Frontend MPA assets
  - `index.html` – Home (search, hero slider, topic discovery, recent updates)
  - `results.html` – Results page (renders recommendations, loading/error states)
  - `featured.html` – Featured lists with smooth scrolling sliders
  - `about.html` – Project info/mission
  - `app.js` – Shared frontend logic for all pages (DOM wiring, fetches, sliders)
- `package.json` – Node app definition and deps
- `.env` – Local environment variables (not committed); see `.env.example`

## Backend architecture (Express proxy)
- Static hosting: `express.static('public')`
- HTML routes: `/`, `/results`, `/featured`, `/about` return their respective HTML files
- API proxy: `POST /api/gemini-proxy`
  - Forwards the request body to Google Generative Language API `v1beta` model `gemini-2.5-flash-preview-05-20:generateContent`
  - Adds `?key=<GEMINI_API_KEY>` from `.env`
  - Returns status and JSON body transparently to the browser
- CORS: Allowed for all origins (dev convenience)

Environment variables
- `GEMINI_API_KEY` – Google Generative Language API key
- `PORT` – Local port (default 3000)

Notes
- `fetch` is used in Node. Use Node 18+ (native fetch) or add a polyfill if you must run older Node versions.
- `body-parser` is required in `server.js` but isn’t declared in `package.json`. You can either `npm i body-parser` or remove it and use `app.use(express.json())` instead (Express 4.16+).

## Frontend architecture (MPA + shared JS)
- Pages are plain HTML with Tailwind via CDN. There’s no build step.
- `public/app.js` (loaded as a module) attaches helpers to `window` and manipulates the DOM.
- Configuration: `PROXY_URL` is set to `http://localhost:3000/api/gemini-proxy`.
- Key flows
  - Search: `handleSearchSubmit()` → navigate to `/results?query=...&category=...`
  - Results page init: `initializeResultsPage()` → reads query params → calls `searchForRecommendations()`
  - Recommendations: Calls the proxy with a structured prompt requesting a strict JSON array of 3 items; robustly extracts/validates JSON; renders cards + optional citations
  - Quick synopsis: `generateQuickSynopsis(id, title, category)` → short 3‑sentence blurb
  - Title idea: `generateTitleIdea()` → strict JSON object `{ title, tagline }`
- UI niceties: Hero slider (discrete jump), featured sliders (continuous scroll), topic discovery grid, recent updates mock data.

## Data flow
1. User action in the browser (search button, featured click)
2. Frontend builds a payload for Gemini and POSTs to `/api/gemini-proxy`
3. Server forwards to Google API with the secret key
4. Google API responds → server relays status + JSON
5. Frontend parses, validates, and renders results

## Run it locally (Windows PowerShell)
1. Create `.env` from the example and add your key
2. Install dependencies
3. Start the server

```powershell
Copy-Item .env.example .env
# Edit .env and set GEMINI_API_KEY

npm install
npm start
# Open http://localhost:3000
```

## API endpoint
- `POST /api/gemini-proxy`
- Body: For Gemini `generateContent` `v1beta`:
  - `{ contents: [{ parts: [{ text: "...user prompt..." }] }], systemInstruction: { parts: [{ text: "...system prompt..." }] }, tools?: [{ google_search: {} }] }`
- Forwards to: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=YOUR_KEY`

## Observations and suggested improvements
- Replace `body-parser` with built‑in `express.json()` and drop the extra dependency
- Consider using a relative `PROXY_URL = "/api/gemini-proxy"` so the app works behind reverse proxies and in production
- Restrict CORS in production (currently `*`)
- Add minimal error UI for network timeouts and non‑200 statuses (basic version exists; could show retry CTA)
- Pin Node version (e.g., engines: { node: ">=18" }) in `package.json`
- Add basic integration test that hits the proxy with a stubbed response

## Intent summary
This project aims to be a “reading compass” that unifies recommendations across fiction, light novels, and academic literature. It emphasizes grounded, up‑to‑date suggestions (via Google Search tooling) while keeping the API key protected behind a Node proxy. The UX is intentionally simple, fast to load, and framework‑free.
