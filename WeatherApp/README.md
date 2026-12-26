# Weather Forecast

A responsive weather dashboard built with **Angular 18**. Search for any city and see its current weather, the next 24 hours and a 5-day forecast on one screen. It uses the free [Open-Meteo](https://open-meteo.com/) API, so there is **no API key and no sign-up**.

![Weather Forecast dashboard showing New York](docs/screenshot.jpg)

## Features

- **City search** with suggestions as you type, showing the state and country
- **Current weather:** temperature, feels like, humidity, wind, pressure, chance of rain, high and low, UV index, sunrise and sunset
- **5-day forecast:** select a day to see its weather in 3-hour steps, and select an hour for more details
- **Popular cities:** live temperatures for 8 cities, one click to switch
- **Changing background** for clear, cloudy, rainy and night conditions
- **Remembers the last city** you viewed
- **Error message with retry** when the weather can't be loaded
- **Responsive layout** for phones, tablets and laptops

## Getting started

You need [Node.js](https://nodejs.org/) 18.19.1 or later in version 18, 20.11.1 or later in version 20, or version 22 and up.

```bash
git clone https://github.com/niranttalware/FrontEnd-Angular-MiniProjects.git
cd FrontEnd-Angular-MiniProjects/WeatherApp
npm install
npm start
```

Then open the address shown in the terminal, usually http://localhost:4200.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the app locally and reloads on changes |
| `npm run build` | Creates a production build in `dist/weather-app` |
| `npm run serve:ssr:Weather_App` | Serves the production build at http://localhost:4000 (run the build first) |
| `npm test` | Runs the unit tests in Chrome |

## Tech stack

Angular 18, TypeScript, RxJS, Angular Material (search suggestions and dialog), Angular SSR, plain CSS, Jasmine and Karma.

## Project structure

```
src/app/
├── Services/
│   ├── weather-data.service.ts    API calls, data conversion, selected city
│   └── weather.models.ts          Types for cities and forecasts
└── weather/
    ├── dashboard/                 Main page
    ├── city-search/               Search box with suggestions
    ├── weather-details/           Details dialog for one hour
    └── weather-icon/              SVG weather icons
```

## Change the popular cities

Edit `POPULAR_CITIES` at the top of `src/app/Services/weather-data.service.ts`. The first city in the list opens by default.

## Good to know

- `package.json` overrides the `lmdb` version. The one Angular 18 installs doesn't work on Node 24, which leaves Angular's build cache empty and makes every build slow.
- The weather is loaded in the browser, not during the build, so a built page never contains an old forecast.

## Credits

Weather and city data by [Open-Meteo.com](https://open-meteo.com/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The free API is for non-commercial use.
