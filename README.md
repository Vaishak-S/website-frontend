# TRIUNPH Motorcycles: Daytona 660 site and configurator

A full-stack portfolio project modelled on the layout and user flow of a premium motorcycle maker's model page,
under an original fictional brand (**TRIUNPH**). It covers the Daytona 660 overview, specs, accessories catalogue
and a 5-step bike configurator. The **Akrapovič Racing Line (Titanium)** full system is offered as an accessory
and is drawn live on the bike.

> Not affiliated with Triumph Motorcycles Ltd. Model names are used only to describe the motorcycle. Specs are
> published figures, the Akrapovič price comes from the retailer listing (slickshop.in), and other accessory
> prices are indicative demo values.

## Features

| Area | What it shows |
|---|---|
| **Overview page** | Utility bar, main nav with mega menu, sticky model sub-nav (Customize / Enquire Now), neon hero, intro, feature carousel with tabs (Engine/Technology/Chassis/Value/A2) and animated visuals, price card, detail gallery, range card, news, CTA tiles, footer |
| **In Detail** | Colour swatches re-paint the bike; key figures strip; collapsible spec tables served by the API |
| **Accessories** | 32 accessories in 9 categories, filter chips, search, sort, and "Add to build" deep links into the configurator |
| **Configurator** | Bike → Colour → Packs → Accessories → Summary, like the reference flow. Sticky total bar with a price breakdown drawer, flip and full-screen view, and a localStorage draft |
| **Parametric bike render** | `BikeSVG.tsx` is a hand-built SVG. Paint and **every visual accessory** (Akrapovič silencer + titanium headers, belly pan, seat cowl, tinted screen, tail tidy, LED indicators, tank bag, tail pack, protectors) change the drawing. No photos needed |
| **Server-authoritative pricing** | `/api/quote` validates the selection, removes duplicate pack items and applies pack discounts. The client estimate mirrors it for instant feedback |
| **Save and share builds** | `POST /api/builds` returns a 6-character code. `/build/:code` shows a shareable build page, and builds can be re-opened in the configurator |
| **Enquiries** | Validated form (name/email/phone/city) linked to a build code and stored in SQLite |
| **Feel the sound** | Section on the Race Kit page: a round Start Engine button inside rings that react to the stock vs Akrapovič Racing Line recordings: inner rings follow the bass bands and outer rings the treble, bass shakes the graphic, gear shifts and throttle blips fire shockwaves, and engine pitch sets the ripple speed. Each exhaust has its own style: thin, buzzy ripples for stock; a heavy, glowing, swirling vortex for the Akrapovič that morphs in when you switch (features pre-computed by `scripts/analyse_exhaust_audio.py`; loudness-matched recordings; live crossfade when switching) |
| **Finance calculator** | EMI estimate with the Akrapovič system optionally rolled into the loan |

## Changing the logo

Every logo on the site is loaded from `images/logo/` at build time:

| File | Where it appears |
|---|---|
| `TRIUNPH-logo-white.png` | Header and footer (dark backgrounds) |
| `TRIUNPH-logo-black.png` | Any light-background placement (`<Brand dark />`) |
| `TRIUNPH-favicon.svg` | Browser-tab icon |

Replace a file and keep its name, then restart `./dev.sh` or rebuild. To use different file names, edit the three imports in
`frontend/src/lib/brand.ts`. No other code changes are needed. The other files in `images/logo/` (emblems, JPGs) are
exports for use outside the site.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, @fontsource (Barlow / Barlow Condensed)
- **Backend:** FastAPI, SQLModel (SQLAlchemy + Pydantic v2), SQLite, Uvicorn
- **Tests:** pytest + FastAPI TestClient (in-memory SQLite)

```
TRIUNPH-moto/
├── backend/
│   ├── app/
│   │   ├── main.py        # routes, validation, SPA serving
│   │   ├── models.py      # SQLModel tables
│   │   ├── pricing.py     # quote engine (single source of truth)
│   │   ├── db.py          # engine + idempotent seeding
│   │   └── seed_data.py   # model, colours, packs, accessories
│   └── tests/test_api.py
└── frontend/
    └── src/
        ├── components/    # Header, Footer, BikeSVG, FeatureCarousel, EngineSound, EnquireModal, Brand
        ├── pages/         # Overview, InDetail, Accessories, Configurator, BuildView, Sound, Offers
        └── lib/           # typed API client, catalogue hook + price estimator
```

## Run it (macOS / Linux)

Requires Python 3.9+ and Node 20+ (`python3 --version`, `node --version`).

**One-time setup**
```bash
cd backend && python3 -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt && cd ..
cd frontend && npm install && cd ..
```

**Development (hot reload): two terminals**
```bash
# terminal 1
cd backend && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000
# terminal 2
cd frontend && npm run dev            # http://localhost:5173 (proxies /api to :8000)
```

**Development, one command:** `./dev.sh` (or `./dev.sh --lan` for your phone). It starts both servers with live reload on http://localhost:5173: frontend edits appear instantly, and the backend restarts when Python files change.

**Production-style (single server)**
```bash
cd frontend && npm run build && cd ..
cd backend && source .venv/bin/activate && uvicorn app.main:app --port 8000   # http://localhost:8000
```

Or use `./run.sh`, which installs anything missing, builds the frontend and starts the server.

**View on your phone:** run `./run.sh --lan` with the phone on the same Wi-Fi, then open the printed
`http://<laptop-wifi-ip>:8000` address. Use the laptop's local Wi-Fi IP, not its public IP.

**Static demo (no backend)**
```bash
cd frontend && npm run build:static   # dist-static/index.html: one self-contained file
```
In this build the API is mocked in the browser (`src/lib/mockApi.ts`), with builds and enquiries kept in
localStorage. It's handy for sharing a demo. A prebuilt copy is in `demo/TRIUNPH Daytona 660 demo.html`.

**Tests**
```bash
cd backend && source .venv/bin/activate && pytest -q
```

Interactive API docs are at http://localhost:8000/docs.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/models/{slug}` | Model, specs, colours |
| GET | `/api/models/{slug}/accessories?category=&q=` | Accessories + category counts |
| GET | `/api/models/{slug}/packs` | Packs with gross/discounted price |
| POST | `/api/quote` | Validate selection, return line items and total |
| POST | `/api/builds` | Save build, return share code |
| GET | `/api/builds/{code}` | Load a saved build (re-priced) |
| POST | `/api/enquiries` | Create dealer enquiry |

## Resume bullets

- Built a full-stack motorcycle configurator (React + TypeScript + FastAPI + SQLite) modelled on a premium OEM model page: 7 routes, a 5-step configurator, a 32-item accessory catalogue, and shareable saved builds.
- Designed a parametric SVG renderer that redraws the bike live for 3 paint schemes and 11 visual accessories, including an aftermarket Akrapovič titanium exhaust, so no product photography is needed.
- Implemented server-authoritative pricing with pack de-duplication and discounts, mirrored client-side for instant UI feedback, and covered it with pytest integration tests.
- Built an audio-reactive "Feel the sound" exhaust comparison (canvas rings driven by offline FFT analysis (14 frequency bands, spectral-flux onsets, pitch) of the recordings, loudness-matched recordings, crossfade switching), plus an EMI calculator.
