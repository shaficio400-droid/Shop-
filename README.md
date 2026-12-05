# Shop — premium mobile grocery app UI

A mobile-first shopping/pantry app built with React + TypeScript + Vite. No login, signup or
authentication anywhere — the app opens straight into the experience and keeps everything
on-device via `localStorage`.

## Screens

- **Home** — greeting header, weekly budget hero with animated progress, search, quick metrics,
  a categorized shopping list you can tick off, a "frequently bought" rail and a promo card.
- **Explore** — searchable product grid with category chips and quantity steppers that add
  straight to the shopping list.
- **Alerts** — filterable notification feed (All / Unread), read states and "mark all read".
- **Profile** — gradient profile card, weekly stats, dark-mode switch, budget stepper,
  notification toggle, about sheet and a reset action.

Bottom navigation is a floating glass bar with a sliding active pill, icon lift and an unread badge.

## Stack

| Concern    | Choice                                        |
| ---------- | --------------------------------------------- |
| UI         | React 19 + TypeScript (strict)                |
| Build      | Vite                                          |
| Styling    | Hand-written CSS design system (no framework) |
| Motion     | CSS keyframes + transitions, reduced-motion safe |
| State      | React context + `localStorage` persistence    |
| Icons      | Custom inline SVG set (no icon dependency)    |
| Serving    | `server.mjs` static server with SPA fallback  |

## Scripts

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit
npm run build      # typecheck + production bundle into dist/
npm start          # serve dist/ on $PORT (default 3000)
```

## Design system

Tokens live at the top of `src/styles.css`: neutral canvas, indigo → violet brand gradient, warm
coral accent, layered soft shadows, 18–26px radii, and a fluid type scale with tabular numerals
for prices. Light and dark palettes are driven by `data-theme` on `<html>`.

## Catalog

`src/data.ts` seeds the catalog from `shop_list.csv` (Somali household staples such as Bariis,
Saliida cadeey, Baasto and Qaxwo) plus a few fresh goods, with prices used for budget maths.
