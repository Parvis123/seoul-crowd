# Seoul crowd: the site

How full is your train? The first screen says how full the trains on Seoul Metro's Lines 1 to 8 usually are right now, each way, and when it eases. A second screen shows the city's busy places: the most crowded ones and the ones holding the most people, with every place one search away. It is laid out the way the phone app is: no header, a board first, and the switch between the two screens at the foot of the window. The data is collected by the scripts on the `main` branch; this folder is the website that reads it.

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

## Publishing

The live site is at https://parvis123.github.io/seoul-crowd/ and is built from the `main` branch. Work happens on `dev`; merging `dev` into `main` releases it. `.github/workflows/deploy.yml` runs the same three checks, builds the site and publishes it to GitHub Pages, which takes a couple of minutes. The collector's readings land on `main` too, but they do not set off a build: the published site reads them as they arrive.

## How it is put together

- **`../shared/model`** holds everything the site knows, as plain classes with no React in them, and `../shared/view` the small rules both the site and the app lay their screens out by (which line's keys a board has, what a chart says for a half hour). `src/model` has their tests. `Station` and `Place` are the two things on the page. `StationDirectory` and `PlaceDirectory` build them from the collector's files, deal with the quirks in the city's data, and search them by name. `crowding.ts` holds how full the trains are and turns a figure into a verdict. `route.ts` works out the order of stops along each line, which is how a direction gets its name ("toward Oido"). `text.ts` is the matching behind both searches. `seoul-time.ts` reads any moment on Seoul's clock, so the site says the same thing whatever time zone it is opened in.
- **`src/api/queries.ts`** fetches the data files with React Query and hands them to the model. Each screen asks only for its own: Trains for the stations and the train figures, Places for the crowd readings.
- **`src/components`** is the page, one piece per file. `App.tsx` is the header (the site's name, the code link, `language-menu.tsx` and `theme-switch.tsx`) and the choice between the two screens. `screen-switch.tsx` is in the header on a wide window and fixed to the foot of the window on a phone. `about.tsx` is the foot of the page: where the numbers come from, and where the phone app will be. `train-screen.tsx` is made of `name-board.tsx`, with `line-keys.tsx` under the name and `station-search.tsx` at its foot, and one `direction-plate.tsx` for each way the chosen line's trains go. `places-screen.tsx` is two `place-list.tsx` lists and the list behind the search bar, and `place-sheet.tsx` the panel for one place.
- **`src/lib`** has the text in both languages (`i18n.ts`), the state kept in the address (`address.ts`), the station the reader chose last (`home.ts`) and the line last shown at each station (`line-choice.ts`).
- **What loads when:** the Trains screen comes with the page. The Places screen, the place panel and the language menu are separate chunks that load when they are needed.

## Links

What you are looking at is kept in the address, so any view can be sent to someone:

| Address | Opens |
|---|---|
| `?station=사당` | The trains at Sadang |
| `?view=home` | The trains at your own station, or at the busiest one on a first visit |
| `?view=places` | The Places screen |
| `?view=places&place=POI014` | A place's panel |
| `?lang=ko` | The site in Korean |

## Installing it, and using it offline

The built site is a progressive web app: a browser can install it like an app, and it opens with no connection, showing the last readings it saw. `public/sw.js` is the service worker that does this, with its three caching rules written at the top. It is only switched on in the built site, not under `npm run dev`. To try it locally, run `npm run build` and then `npx vite preview`.

## What the numbers leave out

- **Places:** the head count is the city's estimate from mobile phone data and includes residents at home, so each place is also compared with its own usual for the hour. In a place's week, a square's colour is the crowd level the city has most often given that hour so far, and its brightness is how busy the hour is for that place. Both rest on the days collected so far, so they firm up with time.
- **Only what the data supports is shown.** Lines outside Seoul Metro's 1 to 8 have no train figures, so their stations are left out.
- **Train crowding** is Seoul Metro's average for each half hour on Lines 1 to 8, published a few times a year. It is a usual day, not this moment.
