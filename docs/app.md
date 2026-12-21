# The app

Seoul crowd as a phone app, on the App Store first and Google Play after.
This is the design and the checklist. Nothing here is built yet.

Lines marked **(proposed)** are Claude's calls that Michael has not yet agreed to.

## Why

Michael said the site is fine on a phone but "feels like a restrained web app in the screen".
He wants it to feel like it belongs on the phone.
He also wants a real app in the store as a portfolio piece.

## Goals

- A rider knows whether to board or wait within a few seconds of opening the app. Same as the site.
- It feels native: the phone's own gestures, sheets, scrolling, haptics and type sizes.
- It reads as the same product as the site. The Platform look carries over.
- It is in the App Store under Michael's name, in English and Korean.

## Not in the first version

- A home-screen widget, notifications or Live Activities.
- Accounts, analytics or ads.
- Anything the site does not do. Less is more.
- Changes to how the website looks or works. Its imports change when the shared code moves, and nothing else.
- iPad and landscape. The app is for iPhone, upright. **(proposed)**
- A theme control. The app follows the phone's light or dark setting. **(proposed)**
- Links that open the app from a web address. GitHub Pages cannot host the file Apple needs at this address.

## What would make it a failure

- It is the website in a web view.
- It looks like a stock template and loses the Platform look.
- It says something the site would not say: a percentage, "live" for train figures, 붐빔.

## What it rests on

- **React Native with Expo.** Michael chose React Native. Expo is the standard way to build it. **(proposed)**
- **One repository.** The app lives in `app/` beside `site/`. **(proposed)**
- **Shared logic.** `site/src/model/` and `site/src/lib/i18n.ts` are plain TypeScript with no browser code. They move to a `shared/` folder that both the site and the app import. The model tests move with them. **(proposed)**
- **VoiceOver on a train plate.** A plate is one thing to VoiceOver. A swipe up or down steps through the half hours and says each one, standing in for a finger on the chart. A double tap opens the next stop.
- **Same data.** The app reads the same files as the site, from `parvis123.github.io/seoul-crowd/data/`. No server.
- **iOS first, Android after**, from the same code. **(proposed)**
- **The data files keep their shape.** An app stays on phones for months, and an old copy must still read today's files. So `weekly.json`, `stations.json`, `congestion.json` and the rest never change shape. A new shape goes in a new file. The collector is not changed now. **(proposed)**

The other ways considered:

| Way | Why not |
|---|---|
| Wrap the site (Capacitor) | Still a web page in a frame. That is the feeling Michael wants gone. Apple also rejects thin wrappers. |
| Native SwiftUI | The model code would be rewritten in Swift. No Android, and most phones in Seoul are Android. |

## What carries over and what is rebuilt

| Part | In the app |
|---|---|
| Train bands, special platform codes, Seongsu branch, Seoul time | Shared, unchanged |
| Strings, English and Korean | Shared. New app-only strings go in the same file, in both languages. |
| Fetching (React Query) | Same library. The last readings are kept on the phone for opening offline. |
| Saved station, language | Rebuilt on the phone's own storage |
| "Nearest station" | Rebuilt on the phone's location service, with its permission prompt |
| Every screen and component | Rebuilt as native views. No HTML, no Tailwind, no shadcn. |
| Fonts (Overpass, Bungee, Black Han Sans, Do Hyeon, Pretendard) | Bundled in the app |
| Skeletons | Rebuilt, measured to each native screen |

## What "native" means here (proposed)

The rule when the two pull apart: **the Platform look wins for what is on the screen, and the phone wins for how it behaves.**
The name board, plates, Seoul board and week grid are drawn to match `docs/platform/`, not built from Apple's stock parts.
Sheets, scrolling, the keyboard, gestures and haptics are the phone's own.


- The place panel is the phone's own sheet. It drags down to close.
- Lists scroll with the phone's physics. Places pulls down to refresh.
- The keyboard and the search behave as they do in Apple's own apps.
- Body text follows the phone's text-size setting. The display type on the boards and plates grows with it only up to a limit, so the signs keep their shape. VoiceOver reads every control.
- Light and dark follow the phone. Language follows the phone, and can be changed in the app.
- Sharing a station or a place opens the share sheet with the website's link.
- The app opens straight on the saved station, with no blank frame first.

## How it feels (proposed)

Michael asked for haptic feedback and for the app to feel good while typing and looking.

Haptics, each one light:
- A tick on choosing a station or a place from the results.
- A tick on switching between Trains and Places.
- A tick on stepping to the next station from a stop or a plate arrow.
- A tick under the finger for each half hour as it drags across the week grid.
- A tick when the place sheet settles open or closed, and when pull to refresh takes hold.
- The success or failure pattern when "nearest station" finds one or cannot.

Touch:
- Anything pressable answers the moment the finger lands, not when it lifts.
- The sheet and anything dragged stay under the finger, and can be caught mid-move.
- Movement uses springs, and is short. Reduced motion turns it into a fade.

Typing:
- The search opens with the keyboard, in step with it.
- Results change with every letter, with no wait.
- Dragging the results puts the keyboard away.
- The keyboard's own key taps belong to the phone's settings. An app cannot change them.

The phone's haptics setting is honoured. Michael judges the feel on his own phone, not in the simulator, which has no haptics.

## What Michael chose

He chose these on 11 December 2026, from [app/mockups.html](app/mockups.html). The page says how to open it.

- **Switching screens: the site's switch, at the thumb** (1C). The dark block with the chosen side in white, across the foot of the screen, with the words "Trains" and "Places". Not the phone's own tab bar.
- **A header with the name and the language** (his word, 21 December 2026; on 11 December he had chosen no header, 2B). The mark and the app's name on the left. On the right one key with the language's three letters: a press changes to the other language, and the phone keeps the choice. The app still opens in the phone's language until a person chooses. There is no theme button and no code link. "About" stays at the foot of each screen.
- **A place opens as a sheet that slides up** (3A). It is dragged down to close and follows the finger. It has a close key too, at the top right: he chose that from a picture on 11 December 2026, having first chosen none. The share key sits beside it.
- **The icon is the site's, on dark.**
- **The opening screen is the crowd mark over the name, on the wall colour.** While the figures load, the five people shift their weight, each in their own time. Each rises about 3px and settles, over 2.2 seconds. With "reduce motion" on they stand still.

### Less text on Trains (trim B)

He chose this the same day, after two critiques said the screen repeated itself. It is the last of the "Less text" phones in the mock-ups.

- **No headline.** Each plate's verdict is the answer for its own direction. The site's headline takes the worst direction, so it could say "You'll stand" above a plate that says "You'll get a seat".
- **The note sits under the board**, at the Platform size, a sentence to a line: "Usual for 15:30 to 16:00 on a weekday." then "Not a live reading." A smaller one-line note was tried and turned down: it is the only line that says the figures are not live.
- **Every plate is the same height.** Michael, 11 December 2026: the screen jumped between stations because a plate that said what was ahead was a line taller. Every plate now has the line. "Not crowded for the rest of the day." is back for that reason, and after the last train the line is empty but keeps its room. A verdict that wraps at a very large text size still makes its plate taller.
- **A plate's chart is 96 points tall and can be read with a finger.** He chose it the same day, from four pictures at Boramae, because the chart "felt mediocre". Slide along it, or rest a finger on it, and the line under the verdict names that half hour and how full its trains are ("08:00 · Crowded"), with a tick at each bar. Lift the finger and the line says what is ahead again. Up and down still scrolls. The second plate's chart is below the first view on an iPhone 17. The app has a gesture root at its top for this. VoiceOver still reads a plate as one thing and cannot step through the chart.
- **The hint for the charts is said once, above the plates.** "Slide along the bars to see other times." sits under the "Usual for…" sentence with a small info mark. Michael did not want it repeated in each plate, and below the plates nobody would see it. The mark is a picture and opens nothing. The loading outline has the line too. The week on a place has the same mark, and its hint ends the same way ("Tap or slide along the week to see other times."), so the two read as a pair. The wording came from an Impeccable clarify pass on 11 December 2026: "read an hour" said what the code does, not what a person gets.
- **A plate's heading opens the next stop that way.** Michael first chose a sign that opens nothing, then on his own phone (2026-12-11) tapped it and expected it to work. The arrow, the line's dot and the way are one button. Where there is no next stop to open, the arrow is faint.
- **The foot is the about sentence alone.** The link to the code is left out of the app.
- **The note is the plates' caption.** Michael, 2026-12-11: it sits 24 points under the board and 12 above the plates, centred, at 17 points. He was shown it left-aligned too and chose centred.
- **Nothing says "not live".** The app does not say "Not a live reading." under the board or "They are not live." at the foot. Michael, 2026-12-11: it made the app feel like a gimmick. The note is one line, and "usual" carries the meaning. The website keeps both.

This applies to the app only. The website keeps its headline.

### Less text on Places

He chose this on 11 December 2026, from "Places in the app" in the mock-ups.

- **No headline.** The first list gives the same answer, with four more, and all five fit on the first screen. The line under the headline goes with it.
- **The time of the reading stays**, centred under the board.
- **The foot is the about sentence alone**, as on Trains.
- **A line under the place sheet's forecast bars says height is the number of people and colour is the crowd level.** He chose it on 11 December 2026. The train plates have no such line: there height and colour say the same thing.
- **The week grid's rows are 34 points tall, and a line under it says it can be tapped or slid.** He chose the taller rows on 11 December 2026 and asked for the line.
- **A station on more than one line shows one line at a time.** Its board has a key for each line under the name. The board lists the chosen line's neighbours, and only that line's plates are under it. Each key is edged in its line's colour. A station on one line has its one key too, a third of the board wide, so every station is laid out alike and nothing moves when stepping along a line. He tried the keys over the plates and with no key at one-line stations, and both still moved. The phone keeps the last choice for each station, and a line chosen on the keys is followed when a neighbour is opened. The most any station has is three. He chose this on 11 December 2026, from mock-ups at Jongno 3-ga. The site still shows every line at once.
- **A search result marks only the lines the app has figures for.** The blank circles for lines without a number, such as the Airport Railroad, are gone: a mark promises a plate.
- **While the search has results, or a list is open, they have the screen to themselves.** The time of the reading, the two lists and the foot step aside, so nothing under the results moves as they change. Pressing the search does not move the page: the board stays in sight. On Trains, pressing the search takes the page to its very top, for the same reason. The X only clears and leaves the keyboard as it was. He asked for this on 11 December 2026, after trying search on his phone.
- **On Trains the results lie over the plates.** They used to push the sentence and the plates down, which was the same jumping the plates had. Now nothing below moves. What is under them is dimmed and cannot be pressed while they are up. He chose this the same day from three pictures: pushing down, lying over, and lying over with the rest dimmed. The results hang inside the frame that holds the plates, because iOS only passes a touch to a view inside its parent's bounds.
- **A branch has a key of its own on the board.** At Seongsu the board listed the branch's first stop under the loop's, as "Yongdap, toward Sinseol-dong", and the branch was a third plate. Michael did not know what the row was, and did not want three plates (2026-12-11). Now the station has two keys, "Line 2" and "Branch", and shows one at a time: the branch's key has the one plate, and its first stop alone on the board, on the side the branch leaves by. The same at Sindorim and Gangdong. The key says only "Branch", because the name of where it leads does not fit half a board; that is on its plate. Every board is now the same height. Search finds stations, not keys, so it is unchanged. A loop (Eungam) stays under its line's key. `shared/view/board-keys.ts`.
- **The Seongsu branch leaves on the right.** The file names the branch platform at Seongsu (9002) the outer way, like the branch's own stops, so the model had it going `back`: Yongdap stood on Seongsu's left, and Seongsu on Yongdap's left. The model now turns that platform with the branch. This is in `shared/`, so the website's card for it changes side too.
- **Search results take the board's colours, on Trains and on Places.** They were a dark sign under a light board, as on the website. Lying over dark plates that read badly, and Michael asked for them light in light mode (2026-12-11). They now read as the board opening downward, and go dark with the board. The website's results are still dark.
- **A message says what happened, then what to do.** "No stations found. Only Lines 1 to 8 have figures." and "No places found. Try part of the name." The reason stays on Trains, because a real Line 9 station finds nothing and the search would look broken. When the nearest station cannot be found, the phone's alert is titled with what happened ("Can't find your location", "Location is off", "No stations nearby"), not with the button's name, and its message is the next step. The app has its own strings for these (`appNearDenied`, `appNearFailed`, `appNearFar`); the website keeps its one-line toasts.
- **A row does not spell out its level.** A dot in the level's colour sits beside the people count: "Crowded" five times down "Most crowded" said nothing. "Most people" keeps the word, under the name. VoiceOver reads the level on every row.

## Still needs a mock-up and Michael's word

- Light mode and Korean, for each choice above.
- The search with the keyboard up.
- Anything else where the native version cannot match `docs/platform/` exactly.

## Checklist
- A place's sheet names the place as its row did, by the short name, in both languages: "Hongdae", not "Hongdae Culture & Arts Special Tourist Zone". The website does the same.
- A place's people count is written one way everywhere, on the app and the website: "About 79,000 people", the middle of the city's range. The range itself ("78,000 to 80,000") is shown nowhere. "Most people" ends its rows in the bare number, since that is what the list is ranked by.
- A place's sheet says the level alone, with no full stop: "Crowded", not "Crowded right now." The reading can be most of an hour old, and the line under it gives its time. The website keeps "right now".

### 1. Accounts and tools (Michael)
- [ ] Join the Apple Developer Program. It costs $99 a year.
- [ ] Point the Mac at Xcode, which is installed: `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`. Open Xcode once so the simulator installs.
- [ ] Make a free Expo account, for store builds.
- [ ] Choose the app's bundle identifier. It cannot change after release.
- [ ] Later: a Google Play developer account, $25 once.
- [ ] Claude reads Seoul's, Seoul Metro's and the fonts' licence terms and reports what they say about use in a store app. Michael decides. This comes before any building.

### 2. Shared code
- [ ] Move the model and the strings to `shared/`.
- [ ] The site's tests, lint and build still pass, and the site looks the same.

### 3. The app's frame
- [ ] An Expo app in `app/`, in TypeScript, that runs in the simulator.
- [ ] Fonts, the four level colours, light and dark.
- [ ] Both languages from the shared strings.
- [ ] Data loading, with the last readings kept for offline.

### 4. Mock-ups
- [ ] Draw the items under "Needs a mock-up". Michael picks.

### 5. Trains
- [x] Name board, search, nearest station, direction plates and note. No headline: see "Less text on Trains".
- [x] Skeleton sized to match. Every plate is the height of its outline.
- [ ] Shown running in the simulator. Stop for Michael's word. Built on branch `app-trains`; waiting for his word.
  Still owed from this step: the search with the on-screen keyboard up, the largest iPhone, VoiceOver, reduced motion, and a fresh install fetching from GitHub (the repository is private, so nothing can fetch).

### 6. Places
- [x] Seoul board, the two lists, search, the place sheet with the week grid and forecast sentence. No headline: see "Less text on Places".
- [x] Skeleton built to match. Not yet measured against the loaded screen by eye.
- [ ] Shown running. Stop for Michael's word.

### 7. Native touches
- [ ] Haptics, pull to refresh, share sheet, location prompt.
- [ ] Load failed and offline states.

### 8. Checks
- [ ] VoiceOver through both screens. Largest text size. Reduced motion.
- [ ] Light and dark, English and Korean, a small phone and a large one.
- [ ] On Michael's own phone, at a platform.
- [ ] A native speaker reviews every new or changed Korean line.

### 9. The store listing
- [ ] App icon and opening screen.
- [ ] Name, subtitle and description, English and Korean.
- [ ] Screenshots at the sizes Apple asks for.
- [ ] A privacy page on the site. The app collects nothing. Location stays on the phone.
- [ ] The location-permission sentence, English and Korean.
- [ ] Credit to Seoul's open data and Seoul Metro, worded as their terms ask.
- [ ] Support address, category and age rating.
- [ ] A "licences" entry in the app's about, listing the five fonts and the libraries.
- [ ] List every library in the app and what each does with data. Fill in Apple's privacy details and the app's privacy manifest to match. Add no analytics.
- [ ] Read the listing against the site's rules: no "live" for trains, no claim the figures cannot support, no invented reviews or numbers.
- [ ] Michael declares in App Store Connect whether he is a trader, which Apple asks for before an app is offered in the EU.

### 10. Release
- [ ] A build through TestFlight on Michael's phone.
- [ ] Submit for review. Michael presses the button.
- [ ] Answer the reviewer if they ask about the data's source.
- [ ] Then Android: check both screens on an Android phone, and list on Google Play.

## Left to whoever builds it

- How `shared/` is wired into Vite and into Expo's bundler.
- Which storage, sheet and haptics libraries. Prefer Expo's own.
- How much of the app is tested beyond the shared model tests.
- The Expo version: the newest stable one at the time.

## Not checked

- Seoul's and Seoul Metro's licence terms for use in a store app. This is the first thing to check, in step 1.
- Whether Bungee, Black Han Sans and the other fonts' licences allow bundling in an app. They are open fonts, so this is likely fine, but it has not been read.
- Apple's current screenshot sizes and review rules. Read them at step 9.
