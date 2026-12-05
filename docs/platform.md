# Platform: the redesign to build

Michael's brother said the site looked "very AI shadcn". Three looks were mocked up and Michael chose this one.
It borrows the station's own signs: a name board, dark sign plates, and a white mark for now.

Nothing here is built yet. Build it on a branch from `dev`, and show Michael real screenshots at phone and desktop width before it merges.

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
| Live dot | `#0B7F4F` | `#2FD08C` |

Levels, seat to hell train and relaxed to crowded: `#2FD08C`, `#F0CD38`, `#FF9438`, `#FF4D5E`. These are the app icon's colours.
They only ever sit on a dark plate, or as a dot or band beside a word. Never set text in them on a light ground.

Line colours come from `site/src/model/line.ts`. The number inside a filled line dot is dark (`#11161D`) or white, whichever has more contrast with the line's colour. White on Line 2's green or Line 6's brown is too faint.

Every text colour above passes 4.5:1 on its ground. Keep it that way.

## Type

- **English:** Overpass, weights 400, 600, 700, 800, 900. Headlines, verdicts and the name on a board are 700. They were 900 at first, which filled in at these sizes and looked far blacker than the Korean. The mock-ups still show 900. It replaces Barlow Condensed for headlines and Pretendard for English text. Overpass has no Korean letters.
- **Korean text:** Pretendard, as now. The mock-ups use Noto Sans KR as a stand-in.
- **Korean headlines and verdicts:** Do Hyeon, as now.
- **Wordmark:** unchanged. Bungee for "SEOUL CROWD", Black Han Sans for "서울 혼잡도".

| Role | English | Korean |
| --- | --- | --- |
| Trains headline | 56px, line 0.98, weight 700, tracking -0.025em | Do Hyeon 52px, line 1.08, `word-break: keep-all` |
| Places headline | 44px, line 1, weight 700, tracking -0.022em | not drawn yet |
| Verdict on a plate | 30px, weight 700. The mock-ups show 36px. | Do Hyeon 34px. The mock-ups show 38px. |
| Name on a board | 30px, weight 700 | 30px, weight 900 |
| Plate title (Places) | 22px, weight 900 | not drawn yet |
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
- "Change station" at the bottom. It replaces the search box and the separate change button on this screen.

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
| Seat | You'll get a seat. | 지금은 앉아서 갈 수 있습니다. |
| Standing | Fine right now. | 지금은 여유롭습니다. |
| Crowded | Crowded right now. | 지금 혼잡합니다. |
| Hell train | Hell train time. | 지금은 지옥철 시간입니다. |
| No trains | No trains right now. | 지금은 열차가 없습니다. |

The Korean lines are today's lines without the station name. They still need the native-speaker check.
The browser tab title keeps the station name.

### A direction plate

- Top row: an arrow, the line's filled dot, the direction in the site's present wording ("Outer loop, anticlockwise", "Toward Eungam", 외선순환, 응암 방면).
  A `back` direction has its arrow on the left, pointing left. An `on` direction has it on the far right, pointing right. The arrow points at that neighbour on the board.
- The verdict with its level dot. The dot lines up with the first line when the verdict wraps.
- The "eases around" line.
- The day chart: 60px tall, bars 2px apart, coloured by band, the past at about a third strength.
  Under it a 5px track with a 12px white block under the current half hour. Then the four tick labels.
  The white block replaces today's ring around the current bar.

## Places

From top to bottom: Seoul board, headline, the "so are N others" line, the live stamp, the two list plates, the search field, footer.

- **The Seoul board.** Its band is every place by crowd level, crowded first, each part as wide as its count. This is the level strip.
  Under the name are the four counts, each a level dot, a number and the level's name.
- **List plates.** Title on the left, what the list is ordered by on the right. Each row is a button at least 58px tall:
  the place and "About N people" on the left, the level with its dot on the right. Rules between rows.
- **Search.** A white field with "All 121 places" at its right end. The full table opens from it as it does now.
  The table itself is not drawn yet.

## The footer

Each screen explains only its own figures: the train sentence on Trains, the place sentence on Places.
Today both sentences show on both. This means splitting `aboutLine` in two.

## Not drawn yet

Decide these with Michael, with a mock-up or a screenshot, before building them.

- Desktop width. Plates probably sit two across, as the cards do now.
- The first-visit screen that asks for a station.
- The place panel, with its week grid and forecast.
- The full places table.
- Places in Korean and in dark mode.
- Loading skeletons and the "didn't load" message.
- Stations where a line has no figures, branch stations, and line ends on the name board.

## What stays as it is

The data, the model, the addresses, the service worker, what each screen does, and every string not named above.
This is a change of look. If something has to work differently to fit, ask first.
