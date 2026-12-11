# ScrollScope

> **CSS Scroll-Driven Animation (`scroll()` / `view()`) & `animation-range` Visual Studio** — Debug `animation-timeline: view()` and `animation-range` (`entry`, `contain`, `cover`, `exit`) visually, inspect GPU-composited progress curves, and export zero-JS **Native CSS `@supports`**, **Tailwind v4 `@utility`**, and **React TSX** with `prefers-reduced-motion` guards.

Built with **TypeScript** (Next.js 15 + React 19 + Tailwind CSS), reusable components from **RenderJoy** (`sound-engine.ts`) and **RenderJet** (`SpatialScrollStage.tsx`), and a lightweight **FastAPI** (`Python`) backend.

---

## Screenshots

### Studio Overview
![ScrollScope Studio Overview](docs/screenshots/01-studio-overview.png)

### Full Workbench & Metallic Footer
![ScrollScope Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Key Features

- **CSS `view()` & `scroll()` Timeline Engine (`lib/scrollEngine.ts`)**:
  - Maps `entry`, `contain`, `cover`, and `exit` range keywords onto a normalized viewport traversal axis.
  - Evaluates linear, ease-out, and cubic-smooth scroll-scrubbed progress $p \in [0, 1]$.
- **Interactive Scroll Stage (`components/renderjet/SpatialScrollStage.tsx`)**:
  - Adapted from **RenderJet** spatial card physics — scrub `0%`–`100%` to watch target elements animate through active ranges in real time.
- **`shadcn/ui` Scroll Progress Area Chart (`components/ScrollRangeAreaChart.tsx`)**:
  - Plots `p(scroll)` across `0%`–`100%` with an active scroll marker and hover crosshair.
- **Reusable Personal Packages Integrated**:
  - **RenderJet** (`SpatialScrollStage.tsx`) and **RenderJoy** (`lib/renderjoy/sound-engine.ts`).
- **Multi-Format Code Exporter (`components/ScrollCodeExport.tsx`)**:
  - One-click copy & download for **Native CSS `@supports (animation-timeline: ...)`**, **Tailwind v4 `@utility`**, and **React TSX**, with a `prefers-reduced-motion` guard.
- **Lightweight FastAPI Backend (`backend/main.py`)**:
  - Serves curated & custom scroll timelines (`GET /api/timelines`, `POST /api/timelines`, `DELETE /api/timelines/{id}`).

---

## Quick Start

### 1. Frontend (Next.js + TypeScript)
```bash
npm install
npm run dev
# Open http://localhost:8097
```

### 2. Backend (FastAPI + Python, optional)
```bash
python3 -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt
backend/.venv/bin/uvicorn backend.main:app --host 127.0.0.1 --port 8098
```

### 3. Run Tests & Typecheck
```bash
npm run typecheck
npm test
npm run build
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## Author

Built by **Jatin Sharma** ([https://jatinsh.netlify.app/](https://jatinsh.netlify.app/)) • MIT License
