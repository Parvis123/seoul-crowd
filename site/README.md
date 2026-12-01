# Seoul crowd: the site

Is it hell-train time at your station? The first screen says how full the trains on Seoul Metro's Lines 1 to 8 usually are right now, each way, and when it eases. A second screen is a table of how crowded the city's busy places are, most crowded first, with the forecast for each. The data is collected by the scripts on the `main` branch; this folder is the website that reads it.

## Run it

```
npm install
npm run dev
```

The site reads its data straight from the `main` branch on GitHub, so a local copy shows live numbers.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site at `localhost:5173/seoul-crowd/` |
| `npm test` | Runs the model's tests |
| `npm run lint` | Checks the code with oxlint |
| `npm run build` | Type-checks and builds into `dist` |

The same three checks run on GitHub on every push to `dev` (`.github/workflows/site.yml`).

## How it is put together

- **`src/model`** holds everything the site knows, as plain classes with no React in them. `Place` and `Station` are the two things on the page. `PlaceDirectory` and `StationDirectory` build them from the collector's files and deal with the quirks in the city's data. `Network` joins the two and searches stations. `route.ts` works out the order of stops along each line, which is how a direction gets its name ("toward Oido"), and `crowding.ts` holds how full the trains are.
- **`src/api/queries.ts`** fetches the three data files with React Query and hands them to the model.
- **`src/components`** is the page, one section per file. `App.tsx` only arranges the two screens, `train-screen.tsx` and `places-screen.tsx`. `place-sheet.tsx` is the panel for one place.
- **`src/lib`** has the text in both languages (`i18n.ts`), the state kept in the address (`address.ts`).

## Links

What you are looking at is kept in the address, so any view can be sent to someone:

| Address | Opens |
|---|---|
| `?station=사당` | The trains at Sadang |
| `?view=places` | The table of crowded places |
| `?view=places&place=POI014` | A place's panel |
| `?lang=ko` | The site in Korean |

## Installing it, and using it offline

The built site is a progressive web app: a browser can install it like an app, and it opens with no connection, showing the last readings it saw. `public/sw.js` is the service worker that does this, with its three caching rules written at the top. It is only switched on in the built site, not under `npm run dev`. To try it locally, run `npm run build` and then `npx vite preview`.

## What the numbers leave out

- **Places:** the head count is the city's estimate from mobile phone data and includes residents at home, so each place is also compared with its own usual for the hour.
- **Only what the data supports is shown.** Lines outside Seoul Metro's 1 to 8 have no train figures, so their stations are left out.
- **Train crowding** is Seoul Metro's average for each half hour on Lines 1 to 8, published a few times a year. It is a usual day, not this moment.
