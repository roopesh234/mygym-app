# MY-G-YM

A fitness web app: BMI calculator, weight tracking with charts, 3D muscle explorer, cardio logging, and AI-powered nutrition tips. Accounts, JWT auth, and optional **PostgreSQL** (with **JSON file** fallback) for local development.

## Features

- **Auth** — Register, login, protected routes, session stored in `localStorage`.
- **Home** — Hub with links to each module.
- **BMI** — TDEE, targets, caloric delta; profile can be **saved to the server** and reused for AI prompts.
- **Weight** — Log weight, **line chart** (Recharts), table with **edit** and **delete**; filtered API queries (date range, min/max kg, note search).
- **3D Gym** — Three.js + React Three Fiber body model and muscle focus.
- **Cardio** — Intensity and activity presets; feeds AI context.
- **Intake (AI)** — Suggests meals via **OpenAI** through a **server proxy** (API key never exposed in the client).

## UI & motion

- **Route transitions** — [Motion](https://motion.dev/) (`motion` on npm) powers enter/exit animations between pages: `AnimatePresence` + `motion/react` in `Layout.tsx` (keyed by `location.pathname`, `mode="wait"`). On navigation, the window also **scrolls to top** (`behavior: "smooth"`, or `auto` when reduced motion is preferred).
- **Login / Signup** — `AuthGymBackdrop` uses Motion for floating fitness emojis and a **spring “bounce”** on **background** clicks (not on the form). Reduced motion: static, low-contrast emojis, no float/bounce.
- **Custom cursor** — The default pointer uses a **👊 (oncoming fist)** emoji in a small SVG, variable `--cursor-strength` in `src/index.css` (32×32, hotspot near center). Text fields use the text caret; disabled controls use `not-allowed`. Browsers that cannot render emoji cursors fall back to the system default.
- **Smooth behavior** — `scroll-behavior: smooth` on `html`, plus CSS transitions on links, buttons, and cards (`--ease-smooth`, `--ease-out-soft`, `--dur-fast` / `--dur-med`).
- **Accessibility** — OS **Reduce motion** shortens or disables Motion transitions via `useReducedMotion()`, and global CSS under `prefers-reduced-motion` still tones down non-Motion effects.

## Tech stack

| Layer | Technology |
|--------|------------|
| **UI** | React 19, TypeScript, Vite 8, React Router 7 |
| **Animation** | [Motion](https://motion.dev/) (`motion`, `import { motion, AnimatePresence } from "motion/react"`) — page transitions + `useReducedMotion` |
| **Styling** | Global CSS, CSS variables, responsive layout, safe-area insets, custom 👊 cursor, smooth transitions |
| **Charts** | Recharts |
| **3D** | Three.js, `@react-three/fiber`, `@react-three/drei` |
| **API** | Node.js, Express 5, `cors`, `jsonwebtoken`, `bcryptjs`, `zod` |
| **Data** | PostgreSQL (`pg`) or `server/data/*.json` if DB unavailable |
| **Native shell** | Capacitor 7 (Android / iOS), `webDir: dist` |
| **AI** | OpenAI SDK server-side only |

## System design (high level)

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────────────────┐
│   Browser   │     │  Vite (dev)  │     │  Express API (server/ai.mjs) │
│  or Capac.  │────▶│  proxy /api  │────▶│  /api/auth, /api/weight,     │
│             │     │  or static   │     │  /api/fitness-profile,     │
└─────────────┘     └──────────────┘     │  /api/ai/suggest, /api/health│
        │                    │         └──────────────┬──────────────┘
        │  VITE_API_BASE     │                        │
        │  (prod / mobile)   │                        ▼
        └────────────────────┴──────────────  PostgreSQL or JSON files
                                               OpenAI (from .env)
```

- **Development:** Vite serves the SPA and **proxies** `http://127.0.0.1:5173/api/*` → `http://127.0.0.1:8787` (Express). No `VITE_API_BASE` needed.
- **Production (split hosts):** Build the client with `VITE_API_BASE=https://your-api.example.com` so all `fetch` calls use that origin; enable **CORS** on the API (this project uses `cors({ origin: true })`).
- **Production (same origin):** Serve `dist/` and reverse-proxy `/api` to the Node process; leave `VITE_API_BASE` unset and use the same site origin.
- **Capacitor:** The app is a static bundle; the device has no Vite proxy — set **`VITE_API_BASE`** to your deployed API URL before `npm run build` (and `cap sync`).

## Requirements

- **Node.js** 20+ recommended  
- **npm**  
- Optional: **PostgreSQL** (see `.env.example`)  
- Optional: **OpenAI API key** for Intake / AI features

## Quick start

```bash
git clone <repo-url>
cd mygym-app
cp .env.example .env
# Edit .env: OPENAI_API_KEY, DATABASE_URL, JWT_SECRET, etc.

npm install
npm run dev
```

- **Web UI:** [http://127.0.0.1:5173](http://127.0.0.1:5173) (Vite + API via proxy)  
- **API alone:** `npm run dev:api` → [http://127.0.0.1:8787](http://127.0.0.1:8787) (`/api/health` for a quick check)  
- **Phone on same Wi‑Fi:** `npm run dev` exposes the dev server on your LAN (`host: true` in Vite) — open the “Network” URL on the device. For API calls, keep using the same machine; ensure firewall allows 5173/8787 if needed.

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | API (`server/ai.mjs`) + Vite together |
| `npm run dev:web` | Vite only (expect 502 on `/api` if API is off) |
| `npm run dev:api` | Express only on port 8787 (or `AI_SERVER_PORT`) |
| `npm run build` | Typecheck + production Vite build → `dist/` |
| `npm run preview` | Preview `dist/` locally |
| `npm run lint` | ESLint |
| `npm run mobile:sync` | `build` + `cap sync` |

## Environment variables

Copy `.env.example` to `.env`. Important keys:

- **`OPENAI_API_KEY`** — Intake / AI (server only).  
- **`JWT_SECRET`** — Sign auth tokens; **change in production**.  
- **`DATABASE_URL`** — PostgreSQL; if connection fails, the app falls back to `server/data/*.json`.  
- **`AI_SERVER_PORT`** — API listen port (default `8787`).  
- **`VITE_PUBLIC_BASE_URL`** — Vite `base` for **production** asset paths (e.g. GitHub Pages subpath).  
- **`VITE_API_BASE`** — Full origin of the API for **static deploys / Capacitor** with no same-origin proxy (no trailing slash).

## Deployment notes

### Netlify (frontend) + Render (API)

Netlify only hosts the **static React app**. The Express API (`server/ai.mjs`) must run on a Node host (e.g. [Render](https://render.com)) — otherwise `/api/*` returns Netlify’s HTML 404 page and login fails.

1. **Deploy the API on Render** — connect this repo and use the included `render.yaml`, or create a Web Service with `npm start`. Set `OPENAI_API_KEY` and `JWT_SECRET` in Render env vars.
2. **Copy the Render URL** (e.g. `https://my-g-ym-api.onrender.com`).
3. **In Netlify → Site configuration → Environment variables**, add:
   - `NETLIFY_API_PROXY_URL` = your Render URL (no trailing slash)
4. **Trigger a new Netlify deploy** (Deploys → Trigger deploy). The build writes `dist/_redirects` to proxy `/api/*` to Render.

Local dev is unchanged: `npm run dev` runs Vite + API with the dev proxy.

### General

1. **Build the client** with the correct `VITE_PUBLIC_BASE_URL` for your host (if not served from `/`).  
2. **Run the API** with Node (`npm start` or a process manager) and production secrets.  
3. **HTTPS** in production.  
4. **SPA routing:** Static hosts must **fallback to `index.html`** for client-side routes — handled automatically for Netlify via the build script.  
5. **CORS:** If you set `VITE_API_BASE` instead of `NETLIFY_API_PROXY_URL`, the browser calls the API cross-origin; this project enables `cors({ origin: true })` for that case.

## Project layout (abbrev.)

```
mygym-app/
├── index.html
├── src/
│   ├── App.tsx              # routes
│   ├── main.tsx
│   ├── index.css
│   ├── lib/
│   │   ├── apiBase.ts       # VITE_API_BASE helper
│   │   ├── authApi.ts
│   │   ├── weightApi.ts
│   │   └── fitnessProfileApi.ts
│   ├── pages/               # feature screens
│   ├── context/             # auth + fitness profile
│   └── components/          # Layout (Motion page transitions), 3D, AI panel, …
└── server/
    ├── ai.mjs               # Express app
    └── db.mjs               # Postgres + file persistence
```

## Troubleshooting

### `401` on `/api/weight` (or other protected routes)

Protected endpoints require a valid JWT. The app sends `Authorization: Bearer <token>` after you log in.

- **From the UI:** If you see 401, log out and sign in again (old tokens may be invalid if `JWT_SECRET` changed, or the session expired). Token lifetime is controlled by `JWT_EXPIRES_IN` (default `7d`).
- **From Postman / curl:** You must add the header manually, e.g. `Authorization: Bearer <paste token from app after login>` (check DevTools → Network on a working request, or copy from `localStorage` key `mygym.auth.token` while logged in).
- **Dev stack:** `npm run dev` must be running (API on port **8787** and Vite on **5173**). If the API is down, the proxy can fail; check the terminal for errors.

## License / author

Project by **Roopesh S** — see footer in the app for contact links.
