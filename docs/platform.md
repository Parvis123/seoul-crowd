# Platform: the redesign to build

Michael's brother said the site looked "very AI shadcn". Three looks were mocked up and Michael chose this one.
It borrows the station's own signs: a name board, dark sign plates, and a white mark for now.

Nothing here is built yet. Build it on a branch from `dev`, and show Michael real screenshots at phone and desktop width before it merges.

## The site follows the app (21 December 2026)

Michael asked for the website to look like the phone app. It was built on the branch `site-like-app` while he was away, so every line here is Claude's call until he has seen it.
Where this section and the rest of this file disagree, this section is what is built. [app.md](app.md) says why the app is the way it is.

- **A header with what belongs to the whole site** (his word, 21 December 2026, after seeing the first build with none). The mark and the name on the left, which lead to the reader's own station. On the right: the code on GitHub, the language, the theme. On a phone the code link is its sign alone. The app has the same header with the name and the language only.
- **The switch between Trains and Places is in the header from 768px**, 44px tall, before the code link. He asked to see it back there the same day. Below 768px it is on a strip fixed to the foot of the window, 50px tall, with its words, as in the app. The app keeps it at the foot only.
- **The page's foot has the about sentence and "Get the app"** (his word, the same day): dashed keys for the App Store and Google Play, each saying "Soon". An iPhone is shown Apple's alone, an Android phone Google's alone, anything else both. They lead nowhere until the app is in a shop. A code to scan, beside them on a wide window, waits for the shop's address.
- **Trains has no headline.** The station's name on the board is the page's heading. The note is one sentence, centred, 17px, 24px under the board. "Not a live reading." is gone from under the board. The foot still says "They are not live."
- **A station shows one line at a time**, chosen by the keys on its board, and a branch has a key of its own. At most two plates, side by side from 640px. The browser keeps the last key for each station.
- **A plate's chart is 96px tall and can be read**: point at it, slide a finger along it, or use the arrow keys. The line under the verdict names that half hour. The hint is said once above the plates.
- **A plate's heading opens the next stop.** Where there is none to open the arrow is faint.
- **Station search results are in the board's colours and lie over the plates**, which are dimmed and cannot be pressed while the results are up.
- **Places has no headline.** The time of the reading is centred under the board, then the two lists.
- **Each count on the Seoul board has a grey line under it.** The pressed one's line is in its level's colour.
- **A place's row has a dot beside its people count and no level word.** "Most people" keeps the word, under the name.
- **The list under the search is in the board's colours**, has no columns and no pages, and has the screen to itself while it is out.
- **A place's panel says the level alone**: "Crowded", not "Crowded right now." A line under the forecast says what height and colour mean. The week's rows are 34px, with a line saying it can be read.

Not done, and why: the panel still slides in from the right on a wide window, since a sheet from the foot suits a phone. The two lists and the two plates still sit side by side with room. No new strings: every line was already in `shared/strings.ts` for the app.

## The mock-ups

Each is a 390px phone screen with real figures from Friday 4 December 2026 at 18:10.
The `.html` files are the exact markup, with every size and colour inline. Open them in a browser.

| Screen | Picture | Markup |
| --- | --- | --- |
| Trains, one line (Gangnam) | [trains.png](platform/trains.png) | [trains.html](platform/trains.html) |
| Trains, two lines (Hapjeong) | [transfer.png](platform/transfer.png) | [transfer.html](platform/transfer.html) |
| Trains in Korean | [korean.png](platform/korean.png) | [korean.html](platform/korean.html) |
| Trains in dark mode | [dark.png](platform/dark.png) | [dark.html](platform/dark.html) |
| Places | [places.png](platform/places.png) | [places.html](platform/places.html) |
| The first screen, three options | | [welcome-options.html](platform/welcome-options.html) |
| No first screen, beside the first screen as built | | [no-welcome.html](platform/no-welcome.html) |
| The forecast in words, two options. A was chosen on 2026-12-06 and is built | | [forecast-sentence.html](platform/forecast-sentence.html) |

The same boards are on a canvas in Michael's Claude account: https://claude.ai/artifact/32fGi49pDaBoQJR6gnZ54r

## The idea

There are two materials.

- **White boards** say where you are and take input: the station name board, the Seoul board, the search field.
- **Dark sign plates** give the readings: one per train direction, and one per list on Places.

The wall behind them changes with the theme. The plates barely do.
The current half hour on a chart is marked in white, the plate's own text colour.
It was yellow at first, and was lost among the yellow "standing, with room" bars. The mock-ups still show it in yellow.
Corners are 6px. There are no shadows and no gradients. Text is left-aligned except on a board, where the name is centred.

## Colour

| Role | Light | Dark |
| --- | --- | --- |
| Wall (page ground) | `#ECEEF0` | `#0B0E13` |
| Text | `#11161D` | `#F2F4F7` |
| Quiet text | `#56606E` | `#9AA3AF` |
| Board ground | `#FFFFFF` | `#12171E` |
| Rule and board border | `#D3D8DE` | `#2A323D` |
| Plate ground | `#11161D` | `#1C232D` |
| Plate text | `#FFFFFF` | `#FFFFFF` |
| Plate quiet text | `#B9C0CA` | `#B9C0CA` |
| Plate tick labels | `#9AA3AF` | `#9AA3AF` |
| Plate rule and chart track | `#2A313B` | `#36404D` |
| Now marker | `#FFFFFF` | `#FFFFFF` |

Levels, seat to hell train and relaxed to crowded: `#2FD08C`, `#F0CD38`, `#FF9438`, `#FF4D5E`. These are the app icon's colours.
They only ever sit on a dark plate, or as a dot or band beside a word. Never set text in them on a light ground.

Line colours come from `site/src/model/line.ts`. The number inside a filled line dot is dark (`#11161D`) or white, whichever has more contrast with the line's colour. White on Line 2's green or Line 6's brown is too faint.

Every text colour above passes 4.5:1 on its ground. Keep it that way.

## Type

- **English:** Overpass, weights 400, 600, 700, 800, 900. Headlines, verdicts and the name on a board are 700. They were 900 at first, which filled in at these sizes and looked far blacker than the Korean. The mock-ups still show 900. It replaces Barlow Condensed for headlines and Pretendard for English text. Overpass has no Korean letters.
  Its middle dot (·) has no width, so that one character is set in Pretendard.
  Its capitals and figures sit above the middle of their line. A dot or an arrow centred on the line looks low beside them,
  so each is raised 1px in English and 2px in Korean, where it stands. The font's own measures are left alone.
- **Korean text:** Pretendard, as now. The mock-ups use Noto Sans KR as a stand-in.
- **Korean headlines and verdicts:** Do Hyeon, as now.
- **Wordmark:** unchanged. Bungee for "SEOUL CROWD", Black Han Sans for "서울 혼잡도".

| Role | English | Korean |
| --- | --- | --- |
| Trains headline | 56px, line 0.98, weight 700, tracking -0.025em | Do Hyeon 52px, line 1.08, `word-break: keep-all` |
| Places headline | 44px, line 1, weight 700, tracking -0.022em | Do Hyeon 40px, line 1.12. Not drawn; built to match Trains. |
| Verdict on a plate | 30px, weight 700. The mock-ups show 36px. | Do Hyeon 34px. The mock-ups show 38px. |
| Name on a board | 30px, weight 700 | 30px, weight 900 |
| Plate title (Places) | 22px, weight 700. The mock-up shows 900. | Do Hyeon 24px. Not drawn. |
| Place name in a list | 16px, weight 600 | |
| Notes, "eases around" lines, plate labels | 15px, labels weight 600 | same |
| Neighbouring stops, other-language name | 13px | same |
| Chart ticks, count labels | 12px | same |

## The header

Crowd mark and wordmark on the left. On the right: the Trains and Places switch, the language button, the theme button.
Every control is 44px tall. The switch is a dark block with the chosen side in white. The other two are white keys with a 1px border.
The existing behaviour stays: the animated thumb, the flag emoji in the language menu, the sun and moon turn.

## Trains

From top to bottom: name board, headline, note, one plate per direction, the "no figures" line where it applies, footer.

### The name board

- A 12px band along the top, one equal part per line at the station, in the line's colour.
- The station's name, centred, with the name in the other language small beneath it.
- One row per line: the stop before on the left, the stop number in a ring of the line's colour, the stop after on the right.
  Left is the falling stop number (`back`), right is the rising one (`on`). Names wrap; some English ones are long ("Seoul Nat'l Univ. of Education").
  A stop the site has figures for is a link, with a chevron on its outer side. A stop without figures is only its name, with the chevron's space left empty.
- The search for another station at the bottom. See "No first screen" below.

The stops before and after are not in the model yet. `stations.json` has every stop as `[line, stop number, name]`, which is enough.
Branch ends, forks and the Seongsu and Sindorim branches need a decision when you get there. Ask Michael.

### The headline

The board already names the station, so the headline drops it.

The headline and the note under it are centred, under the centred board. The plates keep their left edge.
The mock-ups show the headline and the note set left.

The note names the half hour the figure covers: "Usual for 18:00 to 18:30 on a weekday. Not a live reading."
On a phone its two sentences take a line each.
The mock-ups show the minute ("18:10 on a usual weekday"), which looked like a reading taken then.

| Band | English | Korean |
| --- | --- | --- |
| Seat | You'll get a seat. | 앉아서 갈 수 있습니다. |
| Standing | You'll stand, with room. | 서서 가지만 여유롭습니다. |
| Crowded | Crowded at this hour. | 이 시간대는 혼잡합니다. |
| Hell train | Hell train time. | 지옥철 시간입니다. |
| No trains | No trains right now. | 지금은 열차가 없습니다. |

No band says "right now" or 지금: the figures are what is usual for the half hour, and the note under the headline says so. "Crowded right now." became "Crowded at this hour." on 2026-12-06.
The Korean lines still need the native-speaker check.
The standing line said "Fine right now." It was the one headline that did not match its plate, which says "Standing, with room".
The browser tab title keeps the station name.

A half hour with no train says "No trains" on its plate, with no bar in the chart and no line about what comes next once the last train has gone.
In the figures that is a zero. On a Saturday or Sunday the last trains go before the table's last half hour.
Until one in the morning the day is still the day before, since those are its last trains: at ten past twelve on a Saturday morning the note says "on a weekday".

### A direction plate

- Top row: an arrow, the line's filled dot, the direction in the site's present wording ("Outer loop, anticlockwise", "Toward Eungam", 외선순환, 응암 방면).
  A `back` direction has its arrow on the left, pointing left. An `on` direction has it on the far right, pointing right. The arrow points at that neighbour on the board.
- The verdict with its level dot. The dot lines up with the first line when the verdict wraps.
- The "eases around" line.
- The day chart: 60px tall, bars 2px apart, coloured by band, the past at about a third strength.
  Under it a 5px track with a 12px white block under the current half hour. Then the four tick labels.
  The white block replaces today's ring around the current bar.
### No first screen

There is no screen that asks for a station. Michael chose this on 6 December 2026: option A of [no-welcome.html](platform/no-welcome.html), over the welcome screen drawn in [welcome-options.html](platform/welcome-options.html) and built the same day.

- **There is always a station.** The one in the address, else the one chosen here before, else the busiest (Seoul Station as the figures stand). A first visit's station is not kept as the reader's own until they choose one.
- **The search is the name board's foot**, 54px tall under a rule, where the Seoul board has its search. It replaces "Change station".
- **"Find my nearest station" is a key at the end of that row.** It is an icon. Its words are its label and its tooltip.
- **With something typed** the key gives its place to a clear button, and what the search finds hangs under the board on a dark sign, as on Places. It is part of the page, so it covers nothing.
- **Choosing a station** changes the board in place and makes that station the reader's own. The headline takes the focus, so a keyboard or a screen reader carries on from the answer.
- **The site's name, and Trains pressed twice,** lead back to the reader's own station.

Gone with the screen: the two questions ("Is it hell train time?", "How full is your train?"), the hint under them, the busy-station shortcuts and "Back to".

## Places

From top to bottom: Seoul board with the search at its foot, headline, the "so are N others" line, when the readings were taken, the two list plates, footer.

The headline and the two lines under it are centred, as on Trains. The mock-up shows them set left.
The band on the Seoul board does not light up when pointed at, as the old level strip did.
The line for when the readings were taken says "Reading from 13:45 Seoul time, 44 minutes ago". It had the word "Live" and a beating green dot before it.
Both are gone: a reading is 31 to 51 minutes old when the page shows it. "Updated" went too: it read as if the site had updated.
Past an hour old it says "Last reading 13:45 Seoul time, 3 hours ago", and past two days it counts in days.
From then the headline is in the past tense and does not say "right now": "Jamsil was crowded.", "3 places were crowded.", "Nowhere was crowded."
The place panel does the same: "Was crowded."
With nothing crowded the headline is "Seoul is quiet right now." over "Nowhere is crowded." "Business as usual in Seoul." is gone: the readings do not say what is usual for the city.
The level 보통 is "Normal" in English. It was "About normal".
The footer says a crowd level compares a place with its own last four weeks.

- **The Seoul board.** Its band is every place by crowd level, crowded first, each part as wide as its count. This is the level strip.
  Under the name are the four counts, each a level dot, a number and the level's name.
  On a phone they sit four across. With more room they gather under the name, 48px apart, instead of spreading to the board's edges.
  Each count is a key. Option A of [count-keys.html](platform/count-keys.html), "Quiet keys": at rest the counts look as they did before they were keys.
  The one pressed has a 3px line under it in the text colour, and the other levels' parts of the band fade to 28%.
  With a mouse over it, a count shows the same line in the board's edge colour. A level that no place is at is not a key.
  Pressing a count lists the places at that level on the sign under the board. Pressing it again closes the sign. "All 121 places" lets go of it and lists everything.
  Typing in the search lets go of it too, since a search looks through every place. Pressing a count clears what was typed.
- **Search.** The board's last row, under a rule, where a station's board has "Change station". The mock-up shows it as a field of its own under the plates,
  which put the only way to the other places at the very end of the page.
  A 54px field with "All 121 places" at its right end. With something typed, a clear button takes that spot.
  The magnifier is the text colour, as the arrow by "Change station" is. Grey made the way in the quietest thing on the board.
- **The list under the search.** What a search finds, all 121 places, or the places at the level whose count is pressed. Option C of [table-options.html](platform/table-options.html): a sign under the board.
  The board's foot goes square and loses its edge, and a dark sign joins it, rounded at the bottom. The board says where, the sign gives the readings, as in the place panel.
  Rows are the list plates' rows, ten to a page, most crowded first. No rule above the first one on a phone.
  The places at one level are all as crowded as each other, so they go by how many people are there, most first.
  From 640px a row is four columns under small headings: the place, the next 12 hours as 12 small bars, the people, the level.
  The foot has the page line on the left and two 44px keys on the right, with their words from 640px. A list of one page has no keys, and says only "7 places".
  A search that finds nothing says so on the sign, in one centred line, and says to try part of the name.
  It is a list of buttons now, not a table. The white table, its pill badges and the pager under the board are gone.
- **List plates.** The title, then a sentence straight under it saying what the list is ranked by. Format C of [list-titles.html](platform/list-titles.html).
  "Most crowded": "Each place against its own last four weeks." "Most people": "By number of people, crowded or not."
  The sentence was a few words at the plate's far edge ("against its own usual", "by headcount"), which read as a footnote and were not plain English.
  Each row is a button at least 58px tall, ending in what its list is ranked by, then a quiet chevron to say the row opens the place.
  In "Most crowded" that is the level with its dot, with "About N people" under the name.
  In "Most people" it is the number, with the level and a small dot under the name. It shows why a place that is only "Normal" is in that list.
  The chevron turns white when pointed at. The mock-up has no chevron. Rules between rows.

### The place panel

Opened by a place in a list, in the results or in the table. Option C of [panel-options.html](platform/panel-options.html): a name strip, then a sign.
A sheet from the right: the whole screen on a phone, 576px wide with room.

- **The name strip** is white, as a board is, and stays put while the rest scrolls.
  A 12px band in the place's level colour. The place's name at 30px with the other language's name small beneath it.
  At the right, the copy-link button and the close button, each 44px.
- **Under it, still white:** the verdict in the Places headline type ("Crowded right now."), then "N to N people".
  The "than usual for this hour" line follows when the place has enough earlier days to say. It counts people and says so ("Fewer people than usual for this hour"), to keep it apart from the level.
  Last is the reading-time line, as under the Places headline. A shared link opens straight on the panel, so the panel has to date itself.
- **The sign** is the rest, in the plate colour to the foot of the sheet. Two parts with a rule between them.
  - "The next 12 hours": one sentence 6px under the title, in the type and colour of a train plate's "Eases around 19:00."
    It names the highest level the forecast reaches and the hours that hold it: "Crowded from 12:00 to 14:00." (12:00부터 14:00까지 혼잡합니다.)
    Two hours from 12:00 end at 14:00. Where that level comes twice, the sentence names the first time. One level all the way says "Relaxed for the next 12 hours." (앞으로 12시간 동안 여유롭습니다.)
    The bars' colours are then not the only thing saying the level: on a phone the bars' own words need a pointer.
    Then the bars, 12px under the sentence, 88px tall, coloured by level, filling the width. Four times beneath, each at the left edge of its bar.
    No "now" mark: the first bar is the coming hour.
  - "A usual week here": the busiest time on the right, or under the title where there is no room.
    Then the reading for the hour pointed at: day and hour, "Usually about N people", and "Usually crowded" with its dot. Both say "usually": the grid is an average, not the latest reading. The hour it is now is marked "Now · Sunday 00:00".
    Then the grid, seven rows of 24px, the hours beneath, and the four levels as a key across the full width.
- On a 375 by 812 phone the whole panel fits without scrolling.

Charts on the sign use the ordinary text colours. The `on-plate` class in `index.css` points those at the plate's own.

## The footer

Each screen explains only its own figures: the train sentence on Trains, the place sentence on Places.
Today both sentences show on both. This means splitting `aboutLine` in two.
The place sentence is "Place figures are the city's estimates from mobile phone data." It does not say "live", for the same reason the line under the headline does not. The mock-up still does.

## Not drawn yet

Decide these with Michael, with a mock-up or a screenshot, before building them.

- Desktop width. Plates probably sit two across, as the cards do now.
- Places in Korean and in dark mode.
- Loading skeletons and the "didn't load" message.
- Stations where a line has no figures, branch stations, and line ends on the name board.

## What stays as it is

The data, the model, the addresses, the service worker, what each screen does, and every string not named above.
This is a change of look. If something has to work differently to fit, ask first.
