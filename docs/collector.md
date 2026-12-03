# Collecting the data

This is the guide to the scripts that feed [the site](../README.md). Every 20 minutes the main one fetches how many people are in the city's 121 busy places and stores the readings. After a few weeks the readings show when each place is usually busy or quiet, which the city's own live service does not keep.

Data: Seoul Open Data Plaza, Seoul real-time city data (`citydata_ppltn`). Reuse requires naming the source.

## What is here

| File | What it does |
| --- | --- |
| `collect.mjs` | Fetches each place and saves the readings. Needs Node 18 or newer, no dependencies. |
| `places-all.json` | The 121 places to collect, with the city's official names and codes. This is the list the scheduled run uses. |
| `places.json` | A short list of five, for trying the collector out. `collect.mjs` uses it when no list is named. |
| `.github/workflows/collect.yml` | Runs the collector every 20 minutes on GitHub and saves the results to the repository. |
| `data/readings-YYYY-MM.csv` | Every reading from about the last eight weeks, one file per month. Created on the first run. |
| `data/totals.json` | Months older than that, folded into running totals per place, weekday and hour. It holds what the weekly averages need, so the old CSVs can be deleted and the data folder stops growing. Appears the first time a month is folded. |
| `data/weekly.json` | For each place: the latest reading with the city's 12-hour forecast and who is there, the usual for this hour, and the average people and usual crowd level per weekday and hour. The website reads this for places. |
| `collect-stations.mjs` | Fetches subway ridership for every station. Same key, no dependencies. |
| `.github/workflows/stations.yml` | Runs the station collector once a day. |
| `data/stations.json` | Boardings and exits for every station. The website reads this for stations. |
| `collect-congestion.mjs` | Fetches how full the trains are on Lines 1 to 8, from Seoul Metro's public spreadsheet. No key, no dependencies. |
| `.github/workflows/congestion.yml` | Checks for a newer spreadsheet about once a week. |
| `data/congestion.json` | Train crowding by station, direction and half hour, for weekdays, Saturdays and Sundays. |

## Setup

1. **Get an API key.** Sign up at data.seoul.go.kr and request a general Open API key (인증키 신청). It is free.
2. **Create a GitHub repository** and add these files to it, keeping the `.github/workflows` folder.
3. **Add the key as a secret.** In the repository: Settings, then Secrets and variables, then Actions, then New repository secret. Name it `SEOUL_API_KEY`.
4. **Run it once by hand.** Actions tab, "Collect crowd readings", Run workflow. Check that a `data` folder appears with a CSV and `weekly.json`.

After that it runs by itself every 20 minutes. GitHub's schedule can be several minutes late.

To try it on your own computer first, with the short list:

```
SEOUL_API_KEY=your-key node collect.mjs
```

## Stations

`collect-stations.mjs` uses four more datasets from the same portal, with the same key:

| Dataset | What it gives |
| --- | --- |
| `CardSubwayTime` | Boardings and exits for each station and hour, as a total for the month. A month appears a few days after it ends. |
| `CardSubwayStatsNew` | Boardings and exits for each station and day, about three days behind. |
| `SearchSTNBySubwayLineInfo` | The English name of each station. |
| `subwayStationMaster` | Where each station is. |

Each run asks for the last 12 months and the last 8 weeks, about 75 requests, and rewrites `data/stations.json`. The city keeps this history itself, so the collector stores nothing else and a failed run loses nothing.

In `data/stations.json`, each entry is one station on one line:

- `on` and `off`: boardings and exits for an average day of the latest month, one number for each hour from 00 to 23.
- `monthly`: boardings plus exits for each month listed in `months`.
- `weekdays`: average boardings plus exits for each weekday, Monday first.

`coordinates` lists where each station is, by name, with one position for each line that stops there.

`stops` lists every stop as line, stop number and station name. The stop numbers give the order of stations along a line, which the website uses to say which way each train is heading ("toward Oido").

These are card taps at the gates, so they show how busy a station is, not how full the trains are. The hourly figures are monthly totals, so they cannot be split by weekday.

## If a place fails

The run prints each failed place with the code the API returned. A wrong or misspelled name shows up here on the first run. The official list of 121 names and codes is the spreadsheet attached to the dataset page on data.seoul.go.kr ("서울시 주요 121장소 목록"). A place code such as `POI033` works in place of a name.

`ERROR-337` means the key's daily call limit was reached.

## Choosing which places to collect

The scheduled run in `collect.yml` collects all 121 places: `node collect.mjs --places places-all.json`. To collect fewer, name another list after `--places`. A list is either a JSON file shaped like `places.json`, or a text file with one official name per line.

Collecting 121 places every 20 minutes is about 8,700 calls a day. Check your key's daily limit on the portal's key page before going more often.

## Notes

- The API uses plain HTTP and the key is part of the address, so the collector never prints the address. Keep the key in the secret, not in the code.
- Readings are stamped with Seoul local time (`ppltn_time`). The city publishes each reading roughly 15 minutes after the period it covers.
- The same reading is never stored twice, so running the collector more often than the data changes is harmless.
