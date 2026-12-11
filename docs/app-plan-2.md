# The app, plan 2: the opening screen, the foot switch and Trains

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The app opens on a real Trains screen that does what the site's does, with the look Michael chose and the feel of a phone app.

**Architecture:** Each of the site's Trains components gets a React Native twin in `app/src/components/`, with the same name, the same props and the same model calls. Only the drawing changes. Decisions that can be wrong without anyone seeing (which station shows, which station is nearest, what the outline's size is) are plain functions with tests. The screens sit in an expo-router group with a hand-drawn switch at the foot.

**Tech Stack:** As plan 1, plus `react-native-svg`, `lucide-react-native`, `expo-haptics`, `expo-location`. Install each with `npx expo install`. Read `app/AGENTS.md` first: check every Expo API against `https://docs.expo.dev/versions/v58.0.0/` before using it.

**Spec:** `docs/app.md` (see "What Michael chose" and "How it feels"), `docs/platform.md` (the look, to the pixel), and `docs/app/mockups.html` (the choices, drawn). Read `CLAUDE.md`.

This covers step 5 of the checklist in `docs/app.md`, the opening screen from step 9, and the parts of step 7 that belong to Trains. Places is plan 3.

## Global Constraints

- Work on the branch `app-trains`, cut from `dev`. Never push to `main`. Nothing is pushed or merged without Michael's word.
- Commit only the files a task names. `site/components.json` stays uncommitted.
- The website does not change, except for new strings added to `shared/strings.ts`. Its tests, lint and build pass after every task.
- `shared/` holds plain TypeScript only, with no package imports.
- The site's Trains screen is the reference. Open it at 375px wide beside the simulator. Where a size, gap, weight or colour is not written here, it is the site's. Sizes are the site's pixel values used as points.
- The look is settled. Do not restyle. Where React Native cannot match the site, stop and show Michael, as `docs/app.md` says.
- No header, no language button, no theme button. The app follows the phone for both.
- Less text than the site, as `docs/app.md` "Less text on Trains" says: no headline, no "Not crowded for the rest of the day." line, no link to the code, and a plate's arrow that opens nothing. These are the only places the app's Trains differs from the site's on purpose.
- Every string comes from `shared/strings.ts`, in English and Korean. Korean says 혼잡, never 붐빔. List every new Korean line for review.
- Words, not percentages. Train figures are never called live.
- A screen's outline matches its loaded layout. Build each part and its outline in the same task.
- Anything pressable is at least 44 points and answers on touch-down. Movement is short, uses springs, and becomes a fade or nothing when the phone asks for reduced motion.
- Haptics are light and go through one helper, so they can be tuned in one place.
- iPhone only, upright.

## Review Focus

- A station on two lines, a branch station (Sindorim, Seongsu, Gangdong) and a loop station (Eungam) each draw the right rows and plates. No test draws them; they are looked at in Task 8.
- The longest English names ("Seoul Nat'l Univ. of Education") wrap on the board without pushing the stop ring off centre.
- The search with the keyboard up: the results are reachable, a tap on a result counts the first time, and dragging the list puts the keyboard away.
- Location refused, location unavailable, and the reader far from Seoul each say their own sentence and leave the screen as it was.
- After the last train, and in a half hour with no trains, a plate says "No trains" with no bar and no line about what is ahead.
- Reduced motion on: the opening screen's people stand still, and the switch does not slide.

---

### Task 1: The language follows the phone

**Files:**
- Modify: `app/src/lib/starting-lang.ts`, `app/src/lib/starting-lang.test.ts`, `app/src/lib/language.tsx`, `app/src/lib/use-language.ts`, `app/app.json`

**Interfaces:**
- Produces: `startingLang(phoneLanguages: readonly string[]): Lang`. `useLanguage()` returns `{ lang, s }` with no `setLang`.

- [ ] **Step 1:** Change the tests in `starting-lang.test.ts` to the one-argument form. Drop the tests about a stored choice. Keep: Korean phone gives `ko`, `ko-KR` gives `ko`, French gives `en`, an empty list gives `en`, the first language the app speaks wins (`['fr-FR', 'ko-KR']` gives `ko`).
- [ ] **Step 2:** Run `npm test -- starting-lang`. Expected: FAIL, the function still takes two arguments.
- [ ] **Step 3:** Remove the stored choice from `startingLang`, from `<LanguageProvider>` and from the context's type. The provider no longer reads or writes storage.
- [ ] **Step 4:** In `app.json`, give the `expo-localization` plugin `{ "supportedLocales": { "ios": ["en", "ko"] } }`. This is what lists the app under Settings with a language choice.
- [ ] **Step 5:** Run `npm test && npm run lint && npm run typecheck`. Expected: all pass. The proof screen's language button no longer compiles: delete the button from `app/src/app/index.tsx` now, the rest of that file goes in Task 2.
- [ ] **Step 6:** Commit: "Follow the phone's language, with no switch in the app".

### Task 2: The opening screen and the foot switch

**Files:**
- Create: `app/src/components/crowd-mark.tsx`, `app/src/components/opening.tsx`, `app/src/components/foot-switch.tsx`, `app/src/lib/haptics.ts`, `app/src/lib/use-reduced-motion.ts`, `app/src/app/(tabs)/_layout.tsx`, `app/src/app/(tabs)/index.tsx`, `app/src/app/(tabs)/places.tsx`
- Delete: `app/src/app/index.tsx`
- Modify: `app/src/app/_layout.tsx`, `app/app.json`, `app/assets/images/` (icon and opening image)

**Interfaces:**
- Produces: `<CrowdMark size ground moving? />`; `<Opening />`; `<FootSwitch />`; `tick()`, `succeed()`, `fail()` from `haptics.ts`; `useReducedMotion(): boolean`.

- [ ] **Step 1:** `npx expo install react-native-svg expo-haptics lucide-react-native`. Run `npx expo-doctor`. Expected: no failures.
- [ ] **Step 2:** `haptics.ts`: `tick()` is `Haptics.selectionAsync()`, `succeed()` and `fail()` are the success and error notifications. Each swallows its own errors. Nothing else in the app imports `expo-haptics`.
- [ ] **Step 3:** `<CrowdMark>`: the site's mark from `site/src/components/crowd-mark.tsx`, in `react-native-svg`. Five people, each a group of its own, drawn 14 units longer at the foot and clipped at the mark's edge, so no feet show when one rises. `ground` is the colour of the outline round the front two.
- [ ] **Step 4:** With `moving`, each person rises 3 points and settles, over 2.2 seconds, ease in and out, for ever. Their starting points in the cycle are 0.28s, 1.38s, 0.83s, 1.82s and 1.0s in, in the order back left, back middle, back right, front left, front right. Use Reanimated. With reduced motion they stand still.
- [ ] **Step 5:** `<Opening>`: the wall colour, the moving mark 104 points wide, and 22 points under it the name in the wordmark face at 26 points (`s.title`). Centred on the screen.
- [ ] **Step 6:** Root layout: hold the phone's own launch image until the fonts are in, as now. Then show `<Opening>` in place of the screens until the first figures have loaded or failed. Give it at least 600ms on screen so it never flashes, and fade to the screen over 200ms.
- [ ] **Step 7:** The launch image and the icon. Export the still mark over the name as `splash-icon.png`, and set the splash plugin's light background to `#ECEEF0` and its `dark` background to `#0B0E13`, each with the image that suits it. Copy `site/public/icon-512.png`'s design to a 1024px `icon.png` (render the site's `favicon.svg`; do not upscale the PNG). Remove the Android icon entries the template left.
- [ ] **Step 8:** `(tabs)/_layout.tsx` with `expo-router/ui`: `<Tabs activityEnabled>`, a `<TabSlot />`, and `<FootSwitch>` built from `<TabList>` and two `<TabTrigger>`s, `trains` at `/` and `places` at `/places`.
- [ ] **Step 9:** `<FootSwitch>`, as drawn in mock-up 1C: a strip on the wall colour with a 1px rule above it, 10 points of padding above the block and the phone's bottom inset below. The block is 50 points tall, 6-point corners, plate colour, 16 points from each side. The chosen half is a white thumb inset 3 points with 3-point corners (the text colour in dark), holding its icon and word in ink. The other half is plate text. Icon 20 points, word 15 points bold, 8 points apart. The icons are the site's own two from `screen-switch.tsx`, and the words are the strings that file uses.
- [ ] **Step 10:** The thumb slides to the chosen half on a spring (no bounce, about 250ms). With reduced motion it jumps. A press calls `tick()` on touch-down and switches at once. Each half is a tab for VoiceOver, with its selected state.
- [ ] **Step 11:** `(tabs)/places.tsx` is the wall colour and nothing else until plan 3. `(tabs)/index.tsx` is the same for now.
- [ ] **Step 12:** In the simulator: the app opens on the moving mark and name, then an empty wall with the switch. The switch slides, in light and in dark, in English and in Korean (set the simulator's language). Take screenshots.
- [ ] **Step 13:** `npm test && npm run lint && npm run typecheck`. Commit: "Open on the crowd, and switch screens at the foot".

**Ruling to carry:** the switch shows before Places exists, so pressing Places shows an empty wall in this plan. Tell Michael when showing Task 8.

### Task 3: The small pieces every part uses

**Files:**
- Create: `app/src/theme/type.ts`, `app/src/lib/use-now.ts`, `app/src/lib/shape.ts`, `app/src/lib/shape.test.ts`, `app/src/lib/station-shown.ts`, `app/src/lib/station-shown.test.ts`, `app/src/components/line-dot.tsx`, `app/src/components/words.tsx`

**Interfaces:**
- Produces:
  - `type.ts`: one text style per role in the type table of `docs/platform.md`, as `TYPE.verdict(lang)`, `TYPE.boardName(lang)`, `TYPE.note(lang)`, `TYPE.neighbour(lang)`, `TYPE.tick(lang)`, `TYPE.plateLabel(lang)`. Each picks the face from `FONTS` by language and weight.
  - `<Words>`: the app's `<Text>`. It sets `lineBreakStrategyIOS="hangul-word"` so Korean breaks between words, sets the middle dot in Pretendard, and caps the text-size setting at 1.3 times with `maxFontSizeMultiplier`.
  - `useNow(everyMs = 30_000): number`, as the site's.
  - `shapeOf(station: string | null): Shape` and `rememberShape(station: string, shape: Shape): void`, as `site/src/lib/shape.ts`, over `storage`.
  - `stationShown({ wanted, home, stations, crowding }): Station | null`: the rule from `train-screen.tsx`. The wanted station if it has figures, else the reader's own if it has, else the busiest, else null.
  - `<LineDot line size />`: the filled dot with the line's digit, as on a plate and in search results.

- [ ] **Step 1:** Write `shape.test.ts`: an unknown station gives one row, no spurs, two plates; a remembered `{2, 0, 4}` comes back; an ordinary shape is not stored; a stored value that is not three whole numbers from 0 to 12 gives the usual shape; storage that throws gives the usual shape.
- [ ] **Step 2:** Write `station-shown.test.ts` with small fakes for the directory and the figures: wanted with figures wins; wanted without figures falls to home; home without figures falls to the busiest; no figures loaded gives null.
- [ ] **Step 3:** Run both. Expected: FAIL, nothing exists.
- [ ] **Step 4:** Write the two modules. Run. Expected: PASS.
- [ ] **Step 5:** Write `type.ts`, `<Words>`, `useNow` and `<LineDot>`.
- [ ] **Step 6:** `npm test && npm run lint && npm run typecheck`. Commit: "Add the type styles, the outline's memory and the rule for which station shows".

### Task 4: The name board

**Files:**
- Create: `app/src/components/name-board.tsx`, `app/src/components/outline.tsx`
- Modify: `app/src/app/(tabs)/index.tsx`

**Interfaces:**
- Consumes: `Station`, `StationDirectory`, `Line`, `Heading` from `@shared/model`; `TYPE`, `<Words>`.
- Produces: `<NameBoard station stations lines branches opens onOpen foot? joined? />`, the same props as the site's. `<Bar>`, a pulsing grey bar for outlines (still under reduced motion), and `<BoardOutline rows spurs />`.

- [ ] **Step 1:** Build the board as `site/src/components/name-board.tsx` and `docs/platform.md` "The name board" describe: the 12-point band, the name at 30 points with the other language's name under it, one row per line with the stop before, the number in a 38-point ring with a 4-point border, and the stop after. Branch stops sit under the main one with where they lead.
- [ ] **Step 2:** A stop with figures is pressable, with its chevron, and reaches 44 points without moving anything. A stop without figures is only its name, set in by the chevron's width. Pressing one calls `tick()` on touch-down and `onOpen`.
- [ ] **Step 3:** For VoiceOver the board is one group labelled `s.boardLabel`; each ring reads `s.stopLabel(...)`; each pressable stop is a button named by its station.
- [ ] **Step 4:** `<BoardOutline>` from the site's `BoardOutline`, with the same heights.
- [ ] **Step 5:** Show the board on the Trains route for Seoul Station, with no foot yet, to look at it. Compare with the site at 375px: Seoul Station, Hapjeong, Sindorim, Seoul Nat'l Univ. of Education. Fix any difference over a point.
- [ ] **Step 6:** `npm test && npm run lint && npm run typecheck`. Commit: "Draw the station's name board".

### Task 5: The plates and the whole screen

**Files:**
- Create: `app/src/components/direction-plate.tsx`, `app/src/components/train-screen.tsx`, `app/src/components/train-outline.tsx`, `app/src/components/load-failed.tsx`, `app/src/components/about.tsx`
- Modify: `app/src/app/(tabs)/index.tsx`, `shared/strings.ts`, `app/src/api/queries.ts` (only if a refetch handle is missing)

**Interfaces:**
- Consumes: `useCrowding()`, `useHomeStation()`, `stationShown`, `shapeOf`, `rememberShape`, `useNow`, `<NameBoard>`.
- Produces: `<TrainScreen />`. It keeps the station being looked at in its own state, since the app has no address bar. `<DirectionPlate>` with the site's props. `<TrainOutline shape />`. `<LoadFailed />`. `<About screen />`.

- [ ] **Step 1:** Add to `shared/strings.ts`, in both languages, `appLoadFailedBody`. English: "Check your connection, then pull down to try again." Korean, for review: "인터넷 연결을 확인한 뒤 화면을 아래로 당겨 다시 시도해 주세요." The site's "reload the page" has no meaning on a phone.
- [ ] **Step 2:** `<DirectionPlate>` as the site's and `docs/platform.md` "A direction plate": the arrow on the side it points, the line dot, the way's name with its first letter raised to a capital in code, the verdict with its level dot level with the first line, the line about what is ahead, then the chart. That line is left out, with its height, when there is nothing ahead to say or when the outlook is `staysClear`. The chart is 60 points tall, bars 2 points apart, coloured by band, the past at 32% strength, each at least 4% tall. Under it the 5-point track with the 12-point white block under the current half hour, then the four times.
- [ ] **Step 3:** The plate's arrow is a sign only: it opens nothing and is hidden from VoiceOver. `<DirectionPlate>` therefore takes no `opens` or `onOpen`. For VoiceOver the plate is one group named by its way, and the chart reads `s.trainChart(way)`.
- [ ] **Step 4:** `<TrainScreen>` in a `ScrollView` on the wall colour, padded 16 points at the sides and by the phone's top inset plus 14 above: board, 20 points, the note centred at `TYPE.note` (15 points), a line per sentence, 20 points, the plates 12 apart, the "no figures" line where a line is missing, then `<About>`. There is no headline. The note names the half hour. For VoiceOver the board's station name is the screen's heading.
- [ ] **Step 5:** Visiting a neighbour sets the station being looked at and scrolls to the top. It does not change the reader's own station.
- [ ] **Step 6:** Pressing Trains on the foot switch while already on Trains returns to the reader's own station and scrolls to the top. Pass this from the layout as the site's "Trains pressed twice".
- [ ] **Step 7:** Pull to refresh, with React Native's `RefreshControl` tinted in the quiet text colour. It refetches the figures, calls `tick()` when it takes hold, and ends when the fetch does.
- [ ] **Step 8:** `<TrainOutline>` from the site's `TrainSkeleton` and `PlateOutline`, sized by `shapeOf` for the wanted station, or two rows and four plates on a first visit. An outline plate is drawn without the line about what is ahead. A plate that has the line is 20 points taller, so plates under it move by that much when the figures arrive. This is a known cost of trim B: show Michael in Task 8. The screen remembers each station's shape as the site's `KeepShape` does.
- [ ] **Step 9:** `<LoadFailed>`: the site's title with `appLoadFailedBody`, in the same pull-to-refresh scroll view so the advice works. `<About>`: the screen's sentence alone.
- [ ] **Step 10:** Compare with the site at 375px for Seoul Station, Gangnam and Eungam, in English and Korean, light and dark. Then load the app with the outline held on screen (delay the query by hand) and check nothing moves when the figures arrive. Remove the delay.
- [ ] **Step 11:** `npm test && npm run lint && npm run typecheck`, and the site's three checks. Commit: "Build the Trains screen: direction plates, outline and refresh".

### Task 6: The search

**Files:**
- Create: `app/src/components/station-search.tsx`
- Modify: `app/src/components/train-screen.tsx`

**Interfaces:**
- Produces: `useStationSearch({ stations, crowding, onChoose })` returning `{ foot, sign, joined }`, as the site's.

- [ ] **Step 1:** The foot: a 54-point row under a rule, the magnifier in the text colour, the field at 16 points with `s.pickSearch` as its placeholder and label. No autocorrect, no autocapitalise, the return key says "search" and chooses the first result.
- [ ] **Step 2:** With text typed, a clear key takes the end of the row. It clears and keeps the keyboard up.
- [ ] **Step 3:** The sign: results on the plate colour hanging under the board, which goes square at the foot. Rows 48 points tall, the name at the left, its line dots at the right, rules between rows that stop short of the edges. A row lights on touch-down. Nothing found says `s.pickNone` in one centred line.
- [ ] **Step 4:** Results change with every letter. Only stations with figures are found, as on the site.
- [ ] **Step 5:** On the scroll view: `keyboardShouldPersistTaps="handled"` so a result counts on the first tap, and `keyboardDismissMode="on-drag"` so dragging puts the keyboard away. When the field takes focus, scroll so the board's foot sits just above the keyboard's top and the results fill the space below. Check both props against the React Native docs first.
- [ ] **Step 6:** Choosing a result clears the search, puts the keyboard away, calls `tick()`, makes that station the reader's own, and moves VoiceOver to the board's station name.
- [ ] **Step 7:** VoiceOver hears `s.pickFound(n)` or `s.pickNone` when the results change.
- [ ] **Step 8:** In the simulator, with the software keyboard showing (not the Mac's): type "gang", "강", and "zzz". Choose a result. Drag the list. Take screenshots.
- [ ] **Step 9:** The three checks. Commit: "Search for a station from the board's foot".

### Task 7: The nearest station

**Files:**
- Create: `app/src/lib/nearest.ts`, `app/src/lib/nearest.test.ts`
- Modify: `app/src/components/station-search.tsx`, `shared/strings.ts`, `app/app.json`

**Interfaces:**
- Produces: `nearestStation(here: { lat: number; lng: number }, stations: readonly Station[], withinKm = 15): Station | null`.

- [ ] **Step 1:** Write `nearest.test.ts`: the closer of two stations wins; a station with no location is skipped; nothing within 15km gives null; an empty list gives null.
- [ ] **Step 2:** Run. Expected: FAIL. Write `nearest.ts` with `kilometresBetween` from `@shared/model/geo`. Run. Expected: PASS.
- [ ] **Step 3:** `npx expo install expo-location`. In `app.json` give its plugin `locationWhenInUsePermission`. Add to `shared/strings.ts`, in both languages:
  - `locationWhy`. English: "Your location is used once, to find your nearest station. It stays on your phone." Korean, for review: "가장 가까운 역을 찾을 때 한 번만 위치를 사용합니다. 위치는 휴대전화 밖으로 나가지 않습니다."
  - `appNearDenied`. English: "Location is off for Seoul crowd. Allow it in Settings, then try again." Korean, for review: "서울 혼잡도의 위치 접근이 꺼져 있습니다. 설정에서 허용한 뒤 다시 시도해 주세요."
  The permission sentence in `app.json` is the English `locationWhy`. Its Korean goes in with the store work, where the app's other system strings are localised.
- [ ] **Step 4:** The key at the end of the search row, when nothing is typed: the site's locate icon, labelled `s.pickNearest`. A press asks for when-in-use permission, then takes a recent fix if one is under a minute old, else a new one, giving up after 10 seconds. While it looks the key is at half strength and says it is busy.
- [ ] **Step 5:** Found: `succeed()`, then the station is chosen as from the search. Refused: `fail()` and `s.appNearDenied`. No fix: `fail()` and `s.nearFailed`. Too far: `fail()` and `s.nearFar`.
- [ ] **Step 6:** The three sentences show in the phone's own alert, with one "OK". **This is a ruling for Michael:** the site uses a toast, and the app has no toast. Show him the alert in Task 8 and ask.
- [ ] **Step 7:** In the simulator, set a location at Gangnam (Features, Location, Custom) and press the key: Gangnam opens. Set one in Busan: the "too far" words. Refuse the permission on a fresh install: the "off" words.
- [ ] **Step 8:** The three checks, and the site's. Commit: "Find the nearest station".

### Task 8: Check it, and show Michael

**Files:**
- Modify: `docs/app.md` (tick step 5, note what is still owed)

- [ ] **Step 1:** Seoul time at midnight on the phone, owed from plan 1. Log `seoulTime` for 00:10 Seoul on each of seven days in a row, and for 23:50. Expected: hour 0 and 23, never 24, and the seven days in order. If not, stop and report. Do not change the model without Michael's word. Remove the log.
- [ ] **Step 2:** With every request made to fail on a fresh install: the opening screen, then the load-failed words. Pull to refresh with requests working again: the figures arrive.
- [ ] **Step 3:** Each line of Review Focus, looked at in the simulator.
- [ ] **Step 4:** The smallest iPhone and the largest in the simulator list: nothing under the notch, the switch clear of the home bar, and at Seoul Station one whole plate and the second plate's verdict above the switch on the largest. Say what the smallest shows.
- [ ] **Step 5:** VoiceOver cannot run in the simulator. Read the labels with Xcode's Accessibility Inspector instead and say so.
- [ ] **Step 6:** The text-size setting at its largest: nothing is cut off.
- [ ] **Step 7:** Screenshots: Trains in English light, Korean dark, the search with results, a two-line station, the opening screen. All the app's and the site's checks.
- [ ] **Step 8:** Stop. Show Michael the screenshots, the alert question from Task 7, the empty Places wall, and every new Korean line. Haptics cannot be felt in the simulator: say that they are in and untested by hand.
