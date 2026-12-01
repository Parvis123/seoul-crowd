# Seoul crowd: the site

Is it hell-train time at your station? The first screen says how full the trains on Seoul Metro's Lines 1 to 8 usually are right now, each way, and when it eases. A second screen maps how crowded the city's busy places are and plays the city's forecast. The data is collected by the scripts on the `main` branch; this folder is the website that reads it.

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

- **`src/model`** holds everything the site knows, as plain classes with no React in them. `Place` and `Station` are the two things on the page. `PlaceDirectory` and `StationDirectory` build them from the collector's files and deal with the quirks in the city's data. `Network` joins the two: which places are named after which stations, what is near a point, and one search across both. `Measure` is a way to rank places (people, visitors, against usual). `route.ts` works out the order of stops along each line so the map can draw them, `journey.ts` finds the quickest way between two stations over those stops, and `crowding.ts` holds how full the trains are.
- **`src/api/queries.ts`** fetches the two data files with React Query and hands them to the model.
- **`src/hooks`** holds small pieces of state, such as where the reader is (`use-nearby`).
- **`src/components`** is the page, one section per file. `App.tsx` only arranges the two screens, `train-screen.tsx` and `places-screen.tsx`. `map/` draws the map with MapLibre on OpenFreeMap tiles, and `page-skeleton.tsx` is the page in outline while the first readings load.
- **`src/lib`** has the text in both languages (`i18n.ts`), the state kept in the address (`address.ts`) and pins kept in the browser (`pins.ts`).

## Links

What you are looking at is kept in the address, so any view can be sent to someone:

| Address | Opens |
|---|---|
| `?station=사당` | The trains at Sadang |
| `?view=places` | The map of crowded places |
| `?view=places&place=POI014` | A place's panel |
| `?lang=ko` | The site in Korean |

## Installing it, and using it offline

The built site is a progressive web app: a browser can install it like an app, and it opens with no connection, showing the last readings it saw. `public/sw.js` is the service worker that does this, with its three caching rules written at the top. It is only switched on in the built site, not under `npm run dev`. To try it locally, run `npm run build` and then `npx vite preview`.

## What the numbers leave out

- **Places:** the head count is the city's estimate from mobile phone data and includes residents at home, which is why the site also ranks by visitors and against each place's own usual.
- **Stations:** card taps at the gates. A tap is filed under the line that owns the gate, not the train the person rides, and changing trains inside a station is not counted. So stations are ranked whole, and the per-line split is shown only as "which gates people use".
- **Lines on the map** join the stations in order. They are not the exact track.
- **Only what the data supports is shown.** Lines outside Seoul Metro's 1 to 8 have no train figures, and 75 of the city's 121 places have no known position, so both are left out.
- **Train crowding** is Seoul Metro's average for each half hour on Lines 1 to 8, published a few times a year. It is a usual day, not this moment.
