# App Store listing, draft

A draft for Michael to read. Nothing here has been entered into App Store Connect.
Apple's limits are in brackets. The Korean needs a native speaker's check before it is used.

## The same in both languages

- **Bundle identifier:** `com.michaelparvis.seoulcrowd`
- **Primary category:** Travel. **Secondary:** Navigation.
- **Price:** Free.
- **Age rating:** 4+. The questionnaire's answers are all "None".
- **Privacy policy address:** `https://parvis123.github.io/seoul-crowd/privacy.html` (live once the page is released)
- **Support address:** `https://github.com/Parvis123/seoul-crowd`
- **Marketing address:** `https://parvis123.github.io/seoul-crowd/`
- **App privacy answers:** "Data not collected". Location is used on the phone only and is never sent, so it is not "collected" in Apple's sense.
- **Copyright:** 2026 Michael Parvis

## English (primary)

**Name** [30]

Seoul crowd

**Subtitle** [30]

How crowded Seoul is right now

**Promotional text** [170]

See how crowded your train usually is at this hour, and how busy Seoul's places are right now. In words, not percentages.

**Keywords** [100, commas, no spaces]

seoul,subway,metro,crowded,congestion,train,korea,travel,busy,hongdae,gangnam,myeongdong,station

**Description** [4000]

Seoul crowd tells you how crowded Seoul's trains and busy places are, in plain words.

TRAINS
Pick a station on Lines 1 to 8. For each direction you see one answer: You'll get a seat. Standing, with room. Crowded. Hell train.
A chart shows the whole day in half hours. Slide along it to see any other time.
The app also says when the train next gets crowded, or that it stays clear until the last train.
Find your nearest station with one tap.

PLACES
See 121 of Seoul's busiest places: stations, markets, parks and shopping streets.
Each place is Relaxed, Normal, Slightly crowded or Crowded.
Open a place to see the next twelve hours and its usual week.
Two lists answer two questions. "Most crowded" compares each place with its own last four weeks. "Most people" is the plain count.

GOOD TO KNOW
Train figures are Seoul Metro's usual levels for each half hour. They are not live.
Place figures are the city's estimates from mobile phone data. They are updated every 20 minutes.
The app works in English and Korean.
It opens with no connection, with the last figures it saw.

PRIVACY
No account. No advertising. No tracking.
Your location is used once, on your phone, to find your nearest station. It is never sent anywhere.

**What's New** [4000]

The first release.

## Korean

**Name** [30]

서울 혼잡도

**Subtitle** [30]

지금 서울이 얼마나 혼잡한지

**Promotional text** [170]

이 시간대 열차의 평소 혼잡도와 지금 서울 주요 장소의 혼잡도를 알려 드립니다. 퍼센트가 아닌 말로 알려 드립니다.

**Keywords** [100]

서울,지하철,혼잡도,혼잡,열차,역,여행,홍대,강남,명동,실시간,인구,장소

**Description** [4000]

서울 혼잡도는 서울의 열차와 주요 장소가 얼마나 혼잡한지 쉬운 말로 알려 드립니다.

열차
1~8호선의 역을 고릅니다. 방면마다 한 가지로 알려 드립니다. 앉아서 갈 수 있음, 서서 가지만 여유, 혼잡, 지옥철.
그래프는 하루를 30분 단위로 보여 줍니다. 그래프를 밀면 다른 시간을 볼 수 있습니다.
열차가 언제 혼잡해지는지, 또는 막차까지 혼잡하지 않은지도 알려 드립니다.
한 번 눌러 가까운 역을 찾습니다.

장소
역, 시장, 공원, 상점가 등 서울의 주요 장소 121곳을 봅니다.
장소마다 여유, 보통, 약간 혼잡, 혼잡으로 표시합니다.
장소를 열면 앞으로 12시간과 평소 일주일을 볼 수 있습니다.
두 목록은 서로 다른 질문에 답합니다. "가장 혼잡한 곳"은 각 장소를 그 장소의 최근 4주와 비교합니다. "사람이 가장 많은 곳"은 사람 수 그대로입니다.

알아 두실 점
열차 혼잡도는 서울교통공사의 30분 단위 평소 수치입니다. 실시간 정보가 아닙니다.
장소 혼잡도는 서울시가 통신 데이터로 추정한 값입니다. 20분마다 갱신됩니다.
한국어와 영어를 지원합니다.
연결이 없어도 마지막으로 본 자료로 열립니다.

개인정보
계정이 없습니다. 광고가 없습니다. 추적하지 않습니다.
위치 정보는 가까운 역을 찾을 때 기기 안에서 한 번만 사용합니다. 다른 곳으로 전송하지 않습니다.

**What's New** [4000]

첫 번째 출시입니다.

## Screenshots

Taken on 12 December 2026 on an iPhone 18 Pro Max simulator, at the 6.9-inch size (1320 by 2868), in light mode. They are JPEG with no transparency, as Apple asks. They sit in `docs/app/shots/store/`, which is not committed.

Four in each language, `en-` and `ko-`, in this order:

1. Trains at Seokchon on a Saturday afternoon, showing "Crowded".
2. The same plate with a finger on the chart at 21:00, which reads "Standing, with room".
3. Places, with the two lists.
4. A place's sheet for Myeong-dong, with the next twelve hours and its usual week.

## To check before using this

- The train verdict words and list names above are the app's own, from `shared/strings.ts`. Change both together.
- "Updated every 20 minutes" is the collector's schedule. Pages can serve figures a few minutes older.
- Apple's character limits and the screenshot size are from memory. App Store Connect shows the real limits as you type.
