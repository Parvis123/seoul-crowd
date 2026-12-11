# Licences, for the app

Read on 2026-12-11 by Claude, for Task 0 of `docs/app-plan-1.md`.
This is a reading of the published terms, not legal advice. Michael decides.

## In short

Nothing found forbids a store app, free or paid.
The data asks for one thing: name the source.
The site's footer names the city and Seoul Metro in words, but not in the form the portal asks for. The app, and the site, should add a plain credit line.

## The data

All of it comes through Seoul Open Data Plaza, `data.seoul.go.kr`.

| What the app shows | Dataset | Use allowed, as the dataset's page says | Holder |
|---|---|---|---|
| Place readings (`weekly.json`) | Seoul real-time city data, OA-21285 | "Separate conditions": the source must be shown when the data is reused | Seoul Metropolitan Government |
| Train levels (`congestion.json`) | Seoul Metro subway congestion, OA-12928 | No restriction | Seoul Metro |
| Boardings by hour (`stations.json`) | OA-12252 | No restriction | Seoul |
| Boardings by day (`stations.json`) | OA-12914 | No restriction | Seoul |
| English station names (`stations.json`) | Seoul Metro stations by line, OA-15442 | No restriction | Seoul Metro |
| Station positions (`stations.json`) | Station master, OA-21232 | No restriction | Seoul |

**Place readings.** The Korean dataset page does not carry a standard licence mark. It says the data comes under agreements between the city and other bodies, and that reuse must show the source. It says nothing against commercial use. The portal's English page for the same dataset is reported to label it KOGL Type 1 (credit required, commercial use and changes allowed); I saw that only in a search result and did not open the page.

**The portal's own terms** (`data.seoul.go.kr/etc/accessTerms.do`) apply to everything above:
- Article 11: free use is the rule, on condition of naming the author and source.
- Article 10(3): a page that shows results from the service must say it uses "서울특별시 공공데이터" (Seoul Metropolitan Government public data).
- Article 9: a user must not act in a way that could be taken as speaking for the city.
- Article 8(3): results must not be set beside obscene, violent or unlawful content.
- Articles 8 and 12: the city may change or stop the service, and takes no blame for the data's quality.

**The portal's guide** (`data.seoul.go.kr/etc/openInfo.do`) says every licence type except "no restriction" must show the source: the year, the body's name and its web address.

## What this means for the app

- **Credit line.** Add one to the app's "about", and to the site's footer, in both languages. A wording that meets Article 10(3) and the place dataset's condition:
  - English: "Uses Seoul Metropolitan Government public data, from Seoul Open Data Plaza (data.seoul.go.kr). Train figures are from Seoul Metro."
  - Korean: "서울특별시 공공데이터를 사용했습니다. 출처: 서울 열린데이터광장(data.seoul.go.kr). 열차 혼잡도는 서울교통공사 자료입니다."
  - The Korean line is new and needs the native speaker's review.
- **Not the city's app.** The name is "Seoul crowd" and the mark is Michael's own drawing. The store listing should say it is an independent app and not from the city or Seoul Metro. Apple asks the same of apps that use a government's data.
- **The data can stop.** The city may change or end a dataset. The app already has to handle "the figures didn't load".
- **Paid or free makes no difference** to any term read here. If the app ever carries ads, read Article 8(3) again.

## The fonts

All five are under the SIL Open Font License 1.1, checked in the licence files and package details already in `site/node_modules`.

| Font | Licence | Checked in |
|---|---|---|
| Overpass | OFL 1.1 | `@fontsource/overpass/LICENSE` |
| Bungee | OFL 1.1 | `@fontsource/bungee/LICENSE` |
| Black Han Sans | OFL 1.1 | `@fontsource/black-han-sans/LICENSE` |
| Do Hyeon | OFL 1.1 | `@fontsource/do-hyeon/LICENSE` |
| Pretendard | OFL 1.1 | `pretendard/package.json` and its README |

The OFL allows bundling a font inside an app, free or sold. It forbids selling the font by itself. It asks that the copyright notice and licence travel with the font, so the app needs a "licences" entry listing the five. Expo can generate this list.

## Not checked

- The English page for the place readings, and whether it truly says KOGL Type 1.
- Whether Seoul Metro publishes terms of its own beyond the portal's "no restriction".
- The mobile-phone data behind the place readings comes from a telecom company under the city's agreement. The page names no third-party rights holder, and I did not look further.
- Apple's and Google's current rules on apps built on government data.
- Korean law beyond what the portal quotes.
