# The app, plan 3: Places

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** The app's Places screen does what the site's does, with the look Michael chose and the feel of a phone app.

**Architecture:** As plan 2. Each of the site's Places components gets a React Native twin in `app/src/components/` with the same name and the same model calls. What can be wrong without anyone seeing is a plain function with a test. A place opens as the phone's own sheet, which is a route of its own.

**Tech Stack:** As plan 2. Nothing new to install. `react-native-gesture-handler` is already in the app and reads the finger on the week grid.

**Spec:** `docs/app.md` ("What Michael chose", "Less text on Places"), `docs/platform.md`, `docs/app/mockups.html` ("Places in the app"). Read `CLAUDE.md` and `app/AGENTS.md`.

This covers step 6 of the checklist in `docs/app.md` and the parts of step 7 that belong to Places.

## Global Constraints

- Work on the branch `app-places`, cut from `dev`. Never push to `main`. Nothing is pushed or merged without Michael's word.
- `site/components.json` stays uncommitted. The website changes only by new strings in `shared/strings.ts` and a new constant in `shared/data.ts`.
- `shared/` holds plain TypeScript only.
- The site's Places screen at 375px is the reference. Sizes are the site's pixels as points. Do not restyle.
- Less text than the site: no headline and no line under it (A, chosen 11 December 2026), and no link to the code. The time of the reading stays, centred under the board.
- Every string comes from `shared/strings.ts`, in both languages. Korean says 혼잡. List every new Korean line.
- Words, not percentages. A place's figures are never called live.
- The outline matches the loaded layout and is built with it.
- Anything pressable is at least 44 points and ticks on touch-down. Movement honours reduced motion.

## Where the app's Places differs from the site's, and why

- **No headline.** Michael's choice A.
- **The full list scrolls. It has no pages.** `docs/app.md`: "Lists scroll with the phone's physics." Its foot says how many places it holds.
- **No columns in the full list.** A phone is never wide enough for them.
- **A place is a sheet.** Michael's choice 3A: it drags down to close and has no close button.
- **The link button opens the phone's share sheet** with the website's address for the place. `docs/app.md`: "Sharing a station or a place opens the share sheet with the website's link."
- **The forecast's bars are not buttons.** A phone has no hover. The sentence above them says the forecast, and VoiceOver reads each bar's words.
- **The week grid is read by sliding a finger sideways or tapping a square.** Up and down still scrolls the sheet. The square under the finger ticks.

## Review Focus

- Late at night nowhere is crowded: the "Most crowded" list is left out and the outline does not leave a hole.
- A count of zero on the board is not a key. A count pressed twice lets go. Typing lets go of a pressed count.
- A search that finds nothing says so. Clearing it brings back what was there.
- A place whose code is not in the figures (an old link, new figures) closes the sheet and does not crash.
- A place with no forecast, and one with too few days for "usual", each leave their part out.
- The longest names ("Gwanghwamun and Deoksugung Palace") wrap in a row and in the sheet's title without pushing the level off the row.
- New figures arriving while a sheet is open change the sheet and do not close it.

---

### Task 1: The address of a place, and what the sign lists

**Files:** `shared/data.ts`, `app/src/lib/place-link.ts` (+ test), `app/src/lib/place-listing.ts` (+ test)

**Interfaces:**
- `SITE_URL = 'https://parvis123.github.io/seoul-crowd/'` in `shared/data.ts`.
- `placeLink(code: string): string` gives `${SITE_URL}?view=places&place=<code>`, the code encoded.
- `placeListing(places: PlaceDirectory, text: string, listing: 'all' | number | null): { listed: boolean; picked: CrowdLevel | null; ranked: Place[] }`, the site's rules from `places-screen.tsx` lines 62 to 72, without pages.

- [ ] Tests first: a link for `POI014`; nothing listed with no text and no listing; `'all'` lists every place by crowding; text searches every place; a level lists its places, most people first; a level with nobody at it is not picked; text wins over a pressed level.
- [ ] Run, see them fail, write both, see them pass. Commit: "Work out a place's address and what the sign lists".

### Task 2: The Seoul board, the reading's time and the two lists

**Files:** `app/src/components/seoul-board.tsx`, `reading-stamp.tsx`, `place-row.tsx`, `place-list.tsx`, `places-screen.tsx`, `places-outline.tsx`, `app/src/app/(tabs)/places.tsx`, `app/src/theme/type.ts`

- [ ] The board: the band by level with each part as wide as its count, the name in both languages, four counts as keys (a pressed one underlined, the rest of the band at 0.28), and room for a foot.
- [ ] The stamp, as the site's, centred, 20 points under the board.
- [ ] The row and the list plate, as the site's on a phone. A row is one VoiceOver button: name, people, level.
- [ ] The screen: board, stamp, lists 12 apart, the about sentence, pull to refresh with a tick, the load-failed words. Its outline: board, a line for the stamp, two list plates of five rows.
- [ ] Look at it beside the site. Commit: "Build Places: the Seoul board and the two lists".

### Task 3: The search and the full list

**Files:** `app/src/components/place-search.tsx`, `places-screen.tsx`

- [ ] The board's foot: the search field, then either "All 121" with a chevron that turns when open, or the clear key when text is typed.
- [ ] The sign under the board, joined to it: the rows `placeListing` gives, or the none-found sentence, and a foot with `placeCount`.
- [ ] On focus the search row goes to the top of the screen, as on Trains. VoiceOver hears what the sign holds when it changes.
- [ ] Commit: "Search the places, or list them all".

### Task 4: The place sheet

**Files:** `app/src/app/_layout.tsx`, `app/src/app/place/[code].tsx`, `app/src/components/place-sheet.tsx`, `forecast-bars.tsx`, `week-grid.tsx`, `level-key.tsx`, `app/src/lib/week-cell.ts` (+ test)

**Interfaces:**
- `cellAt(x: number, y: number, size: { width: number; height: number }, gutter: number): { day: number; hour: number } | null` for a 7 by 24 grid with the day names in a gutter on the left.
- `labelled(hour: number, active: number): boolean`, the site's rule for which hours are named under the grid.

- [ ] Tests first for both. Then the route, presented as the phone's own sheet over the screen it came from.
- [ ] The sheet: a grab bar, the band in the level's colour, the name in both languages, the share key, the headline in the right tense, people now, the usual line, the stamp, then the sign with the forecast and the week.
- [ ] A row opens it with a tick. Closing it ticks. A code the figures do not have closes it.
- [ ] Commit: "Open a place as a sheet".

### Task 5: Look at all of it

- [ ] Light and dark, English and Korean, the largest text size, the smallest iPhone. Each Review Focus line. The site beside it.
- [ ] `npm test`, lint and typecheck in `app/`; tests, lint and build in `site/`.
- [ ] Tick step 6 in `docs/app.md` and write "Less text on Places" there.
- [ ] Stop. Show Michael the screenshots, every difference from the site listed above, and every new Korean line.
