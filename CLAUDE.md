# Seoul crowd

How crowded Seoul's trains and busy places are right now. A portfolio piece by Michael Parvis.
Live at https://parvis123.github.io/seoul-crowd/. The README says what it does and how it is built.

## Layout

- `site/`: the website. React 19, TypeScript, Vite (base `/seoul-crowd/`), Tailwind v4, shadcn, React Query, vitest, oxlint.
- `app/`: the phone app, not yet released. Expo and React Native, expo-router (routes in `app/src/app/`), jest, oxlint. See `docs/app.md` and `app/AGENTS.md`.
- `shared/`: the model and the strings. Plain TypeScript with no package imports, not even React. The site reads it as `@shared`, and the app will too. See `docs/app.md`.
- `collect*.mjs`, `data/`: the collectors and what they save. GitHub Actions runs them on `main`. See `docs/collector.md`.
- `docs/platform.md`: the redesign that is next to build. Read it before touching the look.

## Commands

Run these inside `site/`.

```
npm install
npm run dev      # local site, reads live data from the repository
npm test         # vitest
npm run lint     # oxlint
npm run build    # type check and build
```

Run these inside `app/`.

```
npm install
npm start          # Expo's dev server; press i for the iOS simulator
npm test           # jest
npm run lint       # oxlint
npm run typecheck  # tsc
```

Tests, lint and build must all pass before a change is offered for merging.

## How Michael works

- Show mock-ups or screenshots and get his word before a redesign. Do not restyle on your own initiative.
- Less is more. A more refined application has less functionality. Prefer removing to adding.
- Work on `dev`. Release with a pull request from `dev` to `main`, merged with "Create a merge commit". Never push to `main`.
- Merging to `main` deploys the site. Ask before merging.
- Say what changed plainly, and say what was not checked.

## Writing on the site

- Words, not percentages. "Crowded", never "82%".
- One fact per sentence.
- Every string lives in `shared/strings.ts`, in English and Korean.
- Korean says 혼잡 everywhere, never 붐빔, and ends sentences formally (-다). The city's own labels say 붐빔; the site maps them.
- A native speaker reviews Korean before release. List every new or changed Korean line in the pull request.
- Flags in the language menu are real emoji. No drawn or generated art in their place.

## Things that are true and easy to get wrong

- A place's crowd level compares the place with its own last four weeks. "Crowded" does not mean "most people". That is why Places has two lists.
- Train figures are Seoul Metro's usual levels by half hour, for Lines 1 to 8 only. They are not live.
- Train bands: under 34 a seat, under 80 standing with room, under 120 crowded, otherwise hell train.
- In `data/congestion.json`, a row of all zeros means "no figures", not "empty train".
- Seoul Metro files some platforms under their own codes: 9001 (Seongsu outer loop), 9002 (Seongsu branch), 9003 (Sindorim branch), 9005 (Gangdong, the Macheon arm), 9006 (Eungam loop). `shared/model/crowding.ts` handles each.
- On the Seongsu branch (Yongdap, Sindap, Yongdu, Sinseol-dong) inner and outer run the opposite way to the rest of Line 2. So does the branch's platform at Seongsu (9002).
- "Usual weekday" lumps Monday to Friday together. Michael knows and is fine with it.
- The page skeletons are measured to match the loaded layout. Change a screen's layout and its skeleton together.
