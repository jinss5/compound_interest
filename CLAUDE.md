# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Summary

The Compound Interest Simulator is a client-rendered React + TypeScript application that models long-term portfolio growth using compound returns, recurring contributions, and selectable contribution/compounding frequencies. All calculations run locally in the browser with no backend required.

Core priorities: fast recalculation on input change, strong visual storytelling via interactive charts, clean separation of financial logic from UI, mobile-responsive and accessible.

## Architecture

Next.js 16 App Router with TypeScript, Tailwind CSS v4, and Recharts for visualization.

**Layer separation (strictly enforced):**
- **Domain layer** — pure TypeScript financial calculation engine. No React, no side effects. All business math lives here and must be unit-testable in isolation.
- **State layer** — Zustand store (preferred) or React local state. Normalizes and validates inputs before passing to the calculation engine.
- **Presentation layer** — React components. Must not contain business math directly.
- **Visualization layer** — Recharts-based chart components fed from calculation engine output.
- **Utility layer** — currency formatting, percentage parsing, input validation helpers.

**Data flow:** user input → state update → normalize/validate → calculation engine → time-series output → derived metrics → chart + summary re-render.

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v4 |
| State | Zustand |
| Charts | Recharts |
| Unit tests | Vitest |
| Component tests | React Testing Library |
| E2E tests | Playwright |
| Deployment | Vercel |

## Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run lint     # Run ESLint
```

## Key Conventions

- `src/app/` — App Router root. `layout.tsx` is the root layout; `page.tsx` is the `/` route.
- `src/app/globals.css` — uses `@import "tailwindcss"` (Tailwind v4 syntax, not `@tailwind` directives).
- Path alias `@/*` maps to `src/*`.
- Fonts loaded via `next/font/google` (Geist Sans + Geist Mono) as CSS variables in the root layout.

## V1 Scope

**In scope:** fixed-return mode, preset variable-return mode, contribution and compounding frequency selection.

**Out of scope:** authentication, database persistence, server-side calculations, brokerage/market data integrations, Monte Carlo simulation, tax-aware modeling.
