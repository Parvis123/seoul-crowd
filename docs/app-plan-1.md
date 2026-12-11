# The app, plan 1: licences, shared code and the app's frame

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An Expo app in `app/` that runs in the iOS simulator, reads the site's model, strings and data, and shows a proof screen. No real screen is designed or built here.

**Architecture:** The model and the strings move to a root `shared/` folder of plain TypeScript with no package imports. The site and the app each reach it through an `@shared` alias. The app keeps its own thin layers for storage, language, theme and fetching, with the same names the site uses.

**Tech Stack:** Expo (newest stable SDK, from `create-expo-app@latest`), expo-router, TypeScript, React Query, jest-expo, oxlint. The site's stack is unchanged.

**Spec:** `docs/app.md`. Read it first. Also read `CLAUDE.md`.

This is the first of several plans. It covers steps 1 to 3 of the checklist in `docs/app.md`.
The later plans are written after Michael has picked from the mock-ups (step 4): Trains, Places, native touches, then the store.

## Global Constraints

- Work on a branch named `app`, cut from `dev`. Never push to `main`. Nothing is pushed or merged without Michael's word.
- Commit only the files a task names. `PRODUCT.md`, `.claude/`, `site/.impeccable/`, `skills-lock.json`, `site/.gitignore` and `site/components.json` stay uncommitted.
- The website must look and work exactly as before. Its tests, lint and build pass after every task: `npm test && npm run lint && npm run build` inside `site/`.
- `shared/` holds plain TypeScript only. No file in it imports a package, not even `react`. Imports inside it are relative.
- The data files keep their shape. Nothing in `data/` or the collectors changes.
- iPhone only, upright. No iPad, no landscape. The app follows the phone's light or dark setting and has no theme control.
- Every string the app shows comes from `shared/strings.ts`, in English and Korean. Korean says 혼잡, never 붐빔, and ends sentences formally. List every new Korean line for review.
- Words, not percentages.
- No widget, notifications, accounts or analytics.
- The proof screen in Task 6 is not a design. Do not style it beyond what proves the frame works.

## Review Focus

- A phone whose clock is not on Seoul time must still show Seoul's time and day. Hermes handles `Intl` time zones differently from a browser. Checked in Task 6, step 4.
- First launch with no connection and nothing stored shows the load-failed words, not a crash or a blank screen. Tested in Task 5.
- A stored data file that is cut short or corrupt counts as no stored file. Tested in Task 5.
- A phone set to a language other than English or Korean gets English. Tested in Task 4.
- Storage that fails to read gives `null`, and the app carries on. Tested in Task 4.
- A change under `shared/` must set off the site's checks and its deploy. Covered in Task 1, step 6.

---

### Task 0: Read the licences

Nothing is built until Michael has seen this report and said to go on.

**Files:**
- Create: `docs/app-licences.md`

- [ ] **Step 1: Find and read the terms** for each source, on its own site:
  - Seoul's real-time city data (the place readings), from Seoul Open Data Plaza.
  - Seoul Metro's congestion figures (`data/congestion.json`) and the station list. `docs/collector.md` names where each file comes from.
  - The fonts: Overpass, Bungee, Black Han Sans, Do Hyeon, Pretendard.

- [ ] **Step 2: Write `docs/app-licences.md`.** For each source give: where the terms are, what they say about use in an app sold or given away in a store, what credit they ask for and in what words, and anything unclear. Quote no more than a short phrase from each. Say plainly what was not found.

- [ ] **Step 3: Show Michael the report and stop.** He decides whether to go on.

---

### Task 1: Move the model and the strings to `shared/`

**Files:**
- Create: `shared/model/` (every file from `site/src/model/` except `model.test.ts`), `shared/strings.ts`, `shared/reading-age.ts`, `shared/data.ts`
- Modify: `site/src/lib/i18n.ts`, `site/src/api/queries.ts`, `site/src/model/model.test.ts` (stays where it is), every site file that imports `@/model/...` or `@/lib/reading-age`
- Modify: `site/vite.config.ts`, `site/vitest.config.ts`, `site/tsconfig.app.json`
- Modify: `.github/workflows/site.yml`, `.github/workflows/deploy.yml`, `CLAUDE.md`
- Delete: `site/src/lib/reading-age.ts`, the moved files under `site/src/model/`

**Interfaces:**
- Produces: `@shared/model/*` with every export it has today, unchanged.
- Produces: `@shared/strings` exporting `Lang`, `LANGUAGES`, `Strings`, `STRINGS`, `formatNumber`, `formatPeople`, `formatRange`.
- Produces: `@shared/reading-age` exporting `STALE_MINUTES`, `minutesSince`, `isStale`.
- Produces: `@shared/data` exporting `DATA_URL: string`, the value now in `site/src/api/queries.ts` (`https://raw.githubusercontent.com/Parvis123/seoul-crowd/main/data`).
- `site/src/lib/i18n.ts` keeps `LanguageContext` and `useLanguage` and re-exports everything from `@shared/strings`, so no site file that imports `@/lib/i18n` changes.

- [ ] **Step 1: Record the site as it is.** In `site/`, run `npm test && npm run lint && npm run build`. Note the number of passing tests. Keep a copy of `dist/assets` file names and sizes for step 7.

- [ ] **Step 2: Add the alias.** `@shared` points to `../shared` in `vite.config.ts` and `vitest.config.ts`. In `tsconfig.app.json` add `"@shared/*": ["../shared/*"]` to `paths` and `"../shared"` to `include`.

- [ ] **Step 3: Move the files** with `git mv`, so history follows. Inside `shared/`, change every `@/model/x` import to a relative one, and `@/lib/i18n` to `../strings`.

- [ ] **Step 4: Split `i18n.ts`.** Everything except `LanguageValue`, `LanguageContext` and `useLanguage` moves to `shared/strings.ts`. What remains in `site/src/lib/i18n.ts` imports its types from `@shared/strings` and ends with `export * from '@shared/strings'`.

- [ ] **Step 5: Point the site at `shared/`.** Change `@/model/` to `@shared/model/` and `@/lib/reading-age` to `@shared/reading-age` across `site/src`, the test file included. `queries.ts` takes `DATA_URL` from `@shared/data`.

- [ ] **Step 6: Make the workflows watch `shared/`.** In `site.yml` add `"shared/**"` to both `paths` lists. In `deploy.yml` add it to `paths`. Without this a change to the model would neither be checked nor published.

- [ ] **Step 7: Verify nothing changed for the site.**

Run in `site/`: `npm test && npm run lint && npm run build`
Expected: the same number of tests pass as in step 1; lint clean; build succeeds; the built script and stylesheet are within a few bytes of step 1.

Run: `grep -rn "from '[a-z@]" ../shared | grep -v "from '\.\{1,2\}/"`
Expected: no output. `shared/` imports nothing but its own files.

Then `npm run dev`, open Trains and Places, and confirm both load.

- [ ] **Step 8: Update `CLAUDE.md`.** Under "Layout" add a line for `shared/`: the model and the strings, plain TypeScript with no package imports, used by the site and the app. Change `site/src/lib/i18n.ts` to `shared/strings.ts` and `site/src/model/crowding.ts` to `shared/model/crowding.ts` where they are named.

- [ ] **Step 9: Commit.**

```bash
git add shared site/src site/vite.config.ts site/vitest.config.ts site/tsconfig.app.json .github/workflows/site.yml .github/workflows/deploy.yml CLAUDE.md
git commit -m "Move the model and the strings to shared, for the app to use"
```

---

### Task 2: An empty Expo app that reads `shared/`

**Files:**
- Create: `app/` from `npx create-expo-app@latest app` (the default template)
- Create: `app/metro.config.js`
- Create: `app/src/shared.test.ts`
- Modify: `app/app.json`, `app/tsconfig.json`, `app/package.json`
- Modify: `CLAUDE.md`

**Interfaces:**
- Produces: an app where `import { bandOf } from '@shared/model/crowding'` works in code, in jest and in the type check.
- Produces: `npm test` (jest-expo), `npm run lint` (oxlint) and `npm run typecheck` (`tsc --noEmit`) inside `app/`.

- [ ] **Step 1: Create the app** and remove the template's example screens, components and images, leaving one empty route at `app/app/index.tsx`.

- [ ] **Step 2: Set `app.json`.** `name` "Seoul crowd", `slug` "seoul-crowd", `orientation` "portrait", `userInterfaceStyle` "automatic", `ios.supportsTablet` false. Leave the bundle identifier unset. Michael chooses it before the first store build.

- [ ] **Step 3: Wire `shared/`.** `metro.config.js` adds the repository's `shared` folder to `watchFolders`. `tsconfig.json` gets `"@shared/*": ["../shared/*"]` in `paths` and `"../shared"` in `include`. Jest gets a `moduleNameMapper` for `^@shared/(.*)$`. Read Expo's current guide on monorepos and path aliases before writing these, and follow it where it differs.

- [ ] **Step 4: Write the failing test** in `app/src/shared.test.ts`.

```ts
import { bandOf } from '@shared/model/crowding'
import { STRINGS } from '@shared/strings'

test('the app reads the shared model and strings', () => {
  expect([bandOf(33), bandOf(34), bandOf(79), bandOf(80), bandOf(119), bandOf(120)]).toEqual([0, 1, 1, 2, 2, 3])
  expect(STRINGS.en.title).toBe('Seoul crowd')
  expect(STRINGS.ko.title).toBe('서울 혼잡도')
})
```

- [ ] **Step 5: Run it.** `npm test` in `app/`. Fix the wiring until it passes. If `STRINGS.ko.title` differs, the test is wrong, not the string: read `shared/strings.ts` and correct the expectation.

- [ ] **Step 6: Show the band on screen.** `app/app/index.tsx` renders `STRINGS.en.title` in a `Text`. Run `npx expo run:ios` or `npx expo start` and open the iOS simulator. Expected: "Seoul crowd" on screen, with no red error screen. This proves Metro bundles files from outside `app/`.

- [ ] **Step 7: Lint and type check.** Add oxlint with the site's configuration as the starting point. `npm run lint && npm run typecheck` pass.

- [ ] **Step 8: Update `CLAUDE.md`.** Add `app/` to "Layout" and its three commands to "Commands".

- [ ] **Step 9: Commit.**

```bash
git add app CLAUDE.md
git commit -m "Start the app: an empty Expo project that reads the shared code"
```

---

### Task 3: Colours and fonts

**Files:**
- Create: `app/src/theme/colors.ts`, `app/src/theme/colors.test.ts`, `app/src/theme/fonts.ts`, `app/src/theme/use-theme.ts`
- Modify: `app/app/_layout.tsx`, `app/package.json`

**Interfaces:**
- Produces: `COLORS: Record<'light' | 'dark', Palette>`, where `Palette` has one key for every colour variable the site defines in `site/src/index.css` under `:root` and `.dark`: `background`, `foreground`, `card`, `muted`, `mutedForeground`, `border`, `ring`, `level0` to `level3`, `heat`, `plate`, `plateForeground`, `plateQuiet`, `plateTick`, `plateRule`, `now`, `ink`, and the rest found there.
- Produces: `useTheme(): { scheme: 'light' | 'dark'; colors: Palette }`, following the phone's setting.
- Produces: `FONTS`, a map from role to loaded font family name: `sans` (Overpass), `sansBold` (Overpass 700), `display` (Overpass 700 in English, Do Hyeon in Korean), `wordmarkEn` (Bungee), `wordmarkKo` (Black Han Sans), `korean` (Pretendard, in each weight the site uses).
- Produces: `useAppFonts(): boolean`, true once every font is loaded.

- [ ] **Step 1: Write the failing test** in `colors.test.ts`.

```ts
import { COLORS } from './colors'

test('light and dark define the same colours', () => {
  expect(Object.keys(COLORS.dark).sort()).toEqual(Object.keys(COLORS.light).sort())
})

test('every colour is a value React Native can draw', () => {
  for (const palette of Object.values(COLORS))
    for (const value of Object.values(palette)) expect(value).toMatch(/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$|^rgba?\(/)
})

test('the page colours match the site', () => {
  expect(COLORS.light.background.toLowerCase()).toBe('#eceef0')
  expect(COLORS.dark.background.toLowerCase()).toBe('#0b0e13')
})
```

- [ ] **Step 2: Run it and see it fail.** `npm test -- colors`.

- [ ] **Step 3: Write `colors.ts`** by copying each value from `site/src/index.css`. Where the site gives a colour as `oklch(...)`, convert it to hex, because React Native does not read `oklch`. Put a comment at the top naming the file the values come from.

- [ ] **Step 4: Run the test and see it pass.**

- [ ] **Step 5: Bundle the fonts.** Use the `@expo-google-fonts` packages for Overpass, Bungee, Black Han Sans and Do Hyeon, and the static files from the `pretendard` package. Take only the weights the site imports at the top of `site/src/index.css`: Overpass 400, 600, 700, 800 and 900, Bungee 400, Do Hyeon and Black Han Sans in their one weight. The site uses Pretendard as a variable font; in the app take the static weights that match where the site sets Korean text. `useAppFonts` loads them with `expo-font`.

- [ ] **Step 6: Hold the opening screen until the fonts are in.** `_layout.tsx` keeps the splash screen up while `useAppFonts()` is false, so no text is drawn in a fallback face.

- [ ] **Step 7: Verify in the simulator.** Temporarily render "Seoul crowd" in `FONTS.wordmarkEn` and "서울 혼잡도" in `FONTS.wordmarkKo` on `colors.background`. Compare by eye with the site's header. Switch the simulator between light and dark (Features, Toggle Appearance) and confirm the background follows.

- [ ] **Step 8: Commit.**

```bash
git add app
git commit -m "Give the app the site's colours and fonts"
```

---

### Task 4: Storage, the saved station and the language

**Files:**
- Create: `app/src/lib/storage.ts`, `app/src/lib/storage.test.ts`, `app/src/lib/home.ts`, `app/src/lib/language.tsx`, `app/src/lib/language.test.ts`
- Modify: `app/app/_layout.tsx`, `app/package.json`

**Interfaces:**
- Produces: `storage.get(key: string): string | null` and `storage.set(key: string, value: string): void`. Both are synchronous, so the app can open straight on the saved station. Neither ever throws.
- Produces: `useHomeStation(): string | null` and `setHomeStation(key: string): void`, the same names as `site/src/lib/home.ts`, under the same key `seoul-crowd:station`.
- Produces: `startingLang(stored: string | null, phoneLanguages: readonly string[]): Lang`.
- Produces: `<LanguageProvider>` and `useLanguage(): { lang: Lang; setLang: (lang: Lang) => void; s: Strings }`, the same shape as the site's. The choice is stored under the key `lang`.

- [ ] **Step 1: Choose the store.** It must read synchronously. `expo-sqlite/kv-store` is the first candidate; check its current documentation for a synchronous read before using it.

- [ ] **Step 2: Write the failing tests.**

`storage.test.ts`, with the underlying store mocked:

```ts
test('a value set is the value read', () => {
  storage.set('k', 'v')
  expect(storage.get('k')).toBe('v')
})
test('a key never set reads as null', () => expect(storage.get('absent')).toBeNull())
test('a store that throws on read gives null', () => {
  breakTheStore()
  expect(storage.get('k')).toBeNull()
})
test('a store that throws on write does not throw', () => {
  breakTheStore()
  expect(() => storage.set('k', 'v')).not.toThrow()
})
```

`language.test.ts`:

```ts
test('a stored choice wins', () => expect(startingLang('ko', ['en-US'])).toBe('ko'))
test('a Korean phone starts in Korean', () => expect(startingLang(null, ['ko-KR', 'en-US'])).toBe('ko'))
test('an English phone starts in English', () => expect(startingLang(null, ['en-GB'])).toBe('en'))
test('any other phone starts in English', () => expect(startingLang(null, ['ja-JP', 'fr-FR'])).toBe('en'))
test('a stored value that is not a language is ignored', () => expect(startingLang('xx', ['ko-KR'])).toBe('ko'))
test('no phone languages at all starts in English', () => expect(startingLang(null, [])).toBe('en'))
```

- [ ] **Step 3: Run them and see them fail.**

- [ ] **Step 4: Implement** `storage.ts`, `home.ts` and `language.tsx`. `home.ts` uses `useSyncExternalStore` with its own small set of listeners. The provider reads the phone's languages from `expo-localization`, in the order the phone gives them, and uses the first that is English or Korean.

- [ ] **Step 5: Run the tests and see them pass.** Then `npm run lint && npm run typecheck`.

- [ ] **Step 6: Wrap the app** in `<LanguageProvider>` in `_layout.tsx`.

- [ ] **Step 7: Commit.**

```bash
git add app
git commit -m "Remember the station and the language on the phone"
```

---

### Task 5: The data, with the last readings kept for offline

**Files:**
- Create: `app/src/api/get-json.ts`, `app/src/api/get-json.test.ts`, `app/src/api/queries.ts`, `app/src/api/client.ts`
- Modify: `app/app/_layout.tsx`, `app/package.json`

**Interfaces:**
- Consumes: `storage` from Task 4, `DATA_URL` from `@shared/data`, the model classes from `@shared/model/*`.
- Produces: `getJson<T>(file: string, signal?: AbortSignal): Promise<T>`.
- Produces: `usePlaces()` and `useCrowding()`, with the same return shapes, query keys, stale times and refetch interval as `site/src/api/queries.ts`.
- Produces: `queryClient`, which refetches when the app returns to the foreground.

The cache holds built model objects, which cannot be saved as they are. So the raw text of each file is what is kept, under the storage key `data:<file>`.

- [ ] **Step 1: Write the failing tests** in `get-json.test.ts`, with `fetch` and `storage` mocked.

```ts
test('a good answer is returned and kept', async () => {
  answerWith(200, '{"a":1}')
  expect(await getJson('weekly.json')).toEqual({ a: 1 })
  expect(storage.get('data:weekly.json')).toBe('{"a":1}')
})
test('with no connection, the kept copy is returned', async () => {
  storage.set('data:weekly.json', '{"a":1}')
  failToConnect()
  expect(await getJson('weekly.json')).toEqual({ a: 1 })
})
test('with a server error, the kept copy is returned', async () => {
  storage.set('data:weekly.json', '{"a":1}')
  answerWith(503, '')
  expect(await getJson('weekly.json')).toEqual({ a: 1 })
})
test('with no connection and nothing kept, it fails', async () => {
  failToConnect()
  await expect(getJson('weekly.json')).rejects.toThrow()
})
test('a kept copy that is not whole counts as nothing kept', async () => {
  storage.set('data:weekly.json', '{"a":')
  failToConnect()
  await expect(getJson('weekly.json')).rejects.toThrow()
})
test('an answer that is not JSON is not kept', async () => {
  storage.set('data:weekly.json', '{"a":1}')
  answerWith(200, '<html>')
  expect(await getJson('weekly.json')).toEqual({ a: 1 })
  expect(storage.get('data:weekly.json')).toBe('{"a":1}')
})
test('a cancelled request fails and does not fall back', async () => {
  storage.set('data:weekly.json', '{"a":1}')
  const controller = new AbortController()
  controller.abort()
  await expect(getJson('weekly.json', controller.signal)).rejects.toThrow()
})
```

- [ ] **Step 2: Run them and see them fail.**

- [ ] **Step 3: Implement `getJson`.** It fetches `${DATA_URL}/${file}` with `cache: 'no-store'`, as the site does.

- [ ] **Step 4: Run the tests and see them pass.**

- [ ] **Step 5: Write `queries.ts` and `client.ts`.** `queries.ts` is the site's file with `getJson` imported from `./get-json`. `client.ts` makes the `QueryClient` and ties React Query's focus to the app coming to the foreground, as React Query's React Native guide describes.

- [ ] **Step 6: Wrap the app** in `<QueryClientProvider>` in `_layout.tsx`. `npm test && npm run lint && npm run typecheck` pass.

- [ ] **Step 7: Commit.**

```bash
git add app
git commit -m "Load the figures in the app, and keep the last ones for offline"
```

---

### Task 6: The proof screen

This screen exists to prove the frame works on a phone. It is thrown away when the real screens are built.

**Files:**
- Modify: `app/app/index.tsx`

**Interfaces:**
- Consumes: `useTheme`, `FONTS` (Task 3); `useLanguage`, `useHomeStation` (Task 4); `usePlaces`, `useCrowding` (Task 5); `seoulTime` from `@shared/model/seoul-time`; `formatPeople` from `@shared/strings`.

- [ ] **Step 1: Build the screen.** One column on `colors.background`, inside the safe area, showing:
  - the title from `s.title`, in the wordmark font for the language;
  - Seoul's day and time now, from `seoulTime()`;
  - the name of the busiest station, `crowding.stations[0]`, in the language;
  - how many places loaded;
  - one number through `formatPeople(lang, 4321)`;
  - the four level colours as four squares;
  - a plain button that switches the language;
  - `s.loadFailedTitle` in place of the figures when either query fails.

  Use only strings that already exist. Add none.

- [ ] **Step 2: Check it in the simulator**, in each of these states:
  - English and Korean, by the button. The choice survives closing and reopening the app.
  - Light and dark.
  - The smallest and the largest current iPhone. Nothing sits under the notch or the home bar.

- [ ] **Step 3: Check offline.** Load once. Turn the Mac's network off. Close and reopen the app. Expected: the same figures appear. Then delete the app, reinstall with the network still off, and open it. Expected: the load-failed words, and no crash.

- [ ] **Step 4: Check Seoul time on a phone elsewhere.** Set the simulator's Mac to a time zone far from Seoul, or pass a fixed instant: `seoulTime(Date.UTC(2026, 11, 11, 16, 30))` must give Saturday, 01:30. If the simulator disagrees with the model's own tests, Hermes is handling the time zone differently. Stop and report it. Do not patch the model without Michael's word.

- [ ] **Step 5: Take screenshots** of English light and Korean dark. Run every check: in `site/`, `npm test && npm run lint && npm run build`; in `app/`, `npm test && npm run lint && npm run typecheck`.

- [ ] **Step 6: Commit.**

```bash
git add app
git commit -m "Show the shared model, strings, fonts and figures on one proof screen"
```

- [ ] **Step 7: Show Michael the screenshots and stop.** Say what was checked and what was not. Haptics cannot be felt in the simulator. Android was not run. Nothing is pushed.

---

## After this plan

- The mock-ups in `docs/app.md`, "Needs a mock-up and Michael's word".
- A test build on Michael's own phone, as early as his developer account allows, so he can judge the feel.
- Plan 2, Trains.
