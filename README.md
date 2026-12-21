# Seoul crowd

**How busy is your destination?** How crowded Seoul's trains and busy places are right now.

**[Open the site](https://parvis123.github.io/seoul-crowd/)**

![The Trains screen in light mode on a wide window: the name board for Gangnam, and a plate for each way the trains go](docs/site-trains.png)

## What it does

- **Trains.** The site opens on your station, or on the busiest one on a first visit. It says how full the trains usually are at this time of day, each way, and when it eases. The chart on each plate can be read along for any other half hour. Any station on Seoul Metro's Lines 1 to 8 is one search away.
- **Places.** The city estimates how many people are in 121 busy places. The site shows which are most crowded and which hold the most people, with the forecast for the next 12 hours and the usual week for each one.
- **On any device.** It comes in English and Korean, in light and dark, and installs on a phone as an app that still opens with no connection.

![The Places screen in dark mode on a wide window: the Seoul board with its four counts, and the two lists](docs/site-places.png)

## The phone app

There is an iPhone app too, built with React Native and Expo. It is not in the App Store yet. It reads the same files as the site and shares its model and its strings, and the site is laid out the way the app is: a short header, then a board. On a phone the switch between the two screens is at the foot, as in the app.

![Four screens of the phone app: Trains, a chart being read, Places, and one place](docs/app-screens.png)

## How it works

There is no server and no database.

1. A scheduled job on GitHub asks the city for its latest readings every 20 minutes and saves them to this repository as plain files.
2. The site is a set of static pages on GitHub Pages. Each collector run publishes those files beside the site, and the site reads them when it is opened.

The city's own service shows only the present moment. Keeping every reading is what lets the site say what is usual for a place at a given hour.

## How it is built

- React, TypeScript and Vite, styled with Tailwind and shadcn/ui.
- Everything the site knows is held in plain classes with no React in them, in `shared/model`, and covered by tests. The site and the app both read them.
- What you are looking at is kept in the address, so any view can be shared as a link: a station, a place, a language.
- The first screen comes with the page. The second screen and the panel for a place load when they are opened.
- Pushes to `dev` are linted, tested and built by GitHub Actions, and merging into `main` publishes the site.

[The site's own README](site/README.md) goes through the code file by file.

## A few decisions

- **Words, not percentages.** "Standing, with room" is easier to act on at a platform than a number.
- **One question per screen.** Trains answers "how full is my train?". Places is for looking around.
- **Two lists, not one ranking.** The city calls a place crowded by comparing it with its own usual peak, so a small park can be crowded with a few thousand people. The Places screen puts the most crowded places beside the ones holding the most people, so nobody takes one list for the other.
- **One line at a time.** A station on more than one line shows one line's trains, chosen by the keys on its board. There are never more than two plates to read.
- **Plain about how fresh a figure is.** The place figures are the city's estimates, and they are half an hour to an hour old by the time the site shows them. The site gives the time they were taken, and does not call them live. The train figures are Seoul Metro's usual levels for each half hour. The site calls them usual above the plates, and says at the foot that they are not live.

## Run it yourself

```
cd site
npm install
npm run dev
```

The site reads its data from this repository, so a local copy shows live numbers.

## Collecting the data

The collectors are three small Node scripts with no dependencies, run on a schedule by GitHub Actions. [The collector's guide](docs/collector.md) says what each one fetches and how to set it up with a key of your own.

## Where the data comes from

- **Places:** Seoul real-time city data from the Seoul Open Data Plaza (서울 열린데이터광장, 서울특별시 공공데이터). The city estimates the figures from mobile phone data.
- **Stations:** station names, positions and the order of stops, from the same portal.
- **Trains:** how full the trains are by station, direction and half hour, published by Seoul Metro (서울교통공사).
