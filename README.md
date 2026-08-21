# Slingshot Sort

Drag-and-drop board for sorting Slingshot Pinball's (San Jose) machine
lineup into **Fast (A)** and **Slow (B)**.

## Run it

Machine data comes from Pinball Map's API via a small serverless proxy at
`api/machines.js` (needed because Pinball Map now requires an API token,
and that token must never reach the browser — see "Data source note"
below). That means local dev needs `vercel dev` rather than plain `vite`,
so the `/api/*` route is actually served:

```
npm install
cp .env.example .env
# put a token from https://pinballmap.com/api_token into .env
vercel dev
```

Then open the URL it prints (usually http://localhost:3000).

To ship a static build:

```
npm run build
npm run preview
```

(`npm run preview` only serves the static frontend — it won't proxy
`/api/machines`, so live data fetches will fail unless you're testing
against a deployed `api/machines.js`.)

## Structure

```
src/
  data/
    machines.js     the machine list (swap for a live API call later)
    columns.js       column config: ids, labels, accent colors, order
  hooks/
    useBoard.js       all drag/drop state, independent of rendering
  components/
    Header.jsx        marquee title bar
    Column.jsx         one droppable column
    MachineCard.jsx      one draggable card
  App.jsx             composes hook + components
  main.jsx             mounts App
  styles/index.css     design tokens + all styling
```

The split is deliberate: `data/` doesn't know about React, `hooks/`
doesn't know about markup, and `components/` don't know where the data
came from. That makes each piece easy to swap independently as this
grows — a few concrete next steps:

- **Live data**: replace the static array in `data/machines.js` with a
  fetch to Pinball Map's API
  (`GET /api/v1/locations/25732/machine_details.json`) inside a small
  `data/fetchMachines.js`, and call it from a `useEffect` in `App.jsx`
  (or a data-loading hook) instead of importing the array directly.
- **Persistence**: `useBoard.js` is the only place that touches state —
  add `localStorage` (browser) or a backend call there without touching
  any component.
- **More columns**: add an entry to `COLUMNS` / `COLUMN_ORDER` in
  `data/columns.js`. Nothing else needs to change.
- **Filtering/search**: add a `search` field to `useBoard`'s state and
  filter `machineIds` before passing them to `<Column>`.

## Data source note

Pinball Map's location page blocks automated scraping, so the seed list
in `data/machines.js` was hand-compiled from Pinball Map's public search
results and sites that mirror its data (Pinside, Kineticist). Pinball
Map currently shows 36 machines at this location; this snapshot has the
29 we could verify by name. Cross-check against the live map before
relying on it for anything important:
https://pinballmap.com/map/?by_location_id=25732

Pinball Map's API now requires an `api_token` on every read endpoint, and
their terms require the token stay server-side (never in browser JS). See
`api/machines.js` for the proxy and the "Run it" section above for local
setup.
# slingshot-sort
