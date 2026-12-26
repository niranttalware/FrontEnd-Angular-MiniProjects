# CineScope: Movie Search App

A responsive app for finding movies and TV series, built with **Angular 19**. Search any title, read what it is about and save your favorites. It uses public data sources, so there is **no API key and no sign-up**.

![CineScope home page with trending movies](docs/home.jpg)

## Features

- **Search as you type** for movies, TV movies, series and mini-series
- **Trending now:** 24 titles from Apple's US Top Movies chart
- **Details dialog** with poster, cast, plot summary and links to IMDb and Wikipedia
- **Favorites** saved in the browser, so they are still there after a reload
- **Automatic fallbacks** when a data source is unavailable
- **Loading, empty and error states** with clear messages
- **Keyboard support:** open a title with Enter, close it with Escape
- **Responsive layout** for desktop and phones

![Details dialog for Inception](docs/details.png)

## Getting started

You need [Node.js](https://nodejs.org/) 18.19.1 or later in version 18, 20.11.1 or later in version 20, or version 22 and up.

```bash
git clone https://github.com/niranttalware/FrontEnd-Angular-MiniProjects.git
cd FrontEnd-Angular-MiniProjects/CineScope-MovieSearchApp
npm install
npm start
```

Then open the address shown in the terminal, usually http://localhost:4200.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the app locally and reloads on changes |
| `npm run build` | Creates a production build in `dist/movie-search-app` |
| `npm run serve:ssr:Movie_Search_App` | Serves the production build at http://localhost:4000 (run the build first) |
| `npm test` | Runs the unit tests in Chrome |

## Where the data comes from

| Source | Used for | If it is unavailable |
|---|---|---|
| IMDb suggestions | Search, posters, year and cast | Search uses Wikipedia instead |
| Wikipedia | Plot summaries and backup search | The chart's description is shown if there is one, otherwise a link to IMDb |
| Apple Top Movies chart | Trending list | A fixed list of well-known films is shown |

The IMDb suggestion endpoint is public but unofficial. It returns only a few results per search and could change at any time. For guaranteed availability, the app would need an official API such as [TMDB](https://developer.themoviedb.org/), which requires a free key.

## Tech stack

Angular 19, TypeScript, RxJS, Angular Signals, Angular SSR, plain CSS, Jasmine and Karma.

## Project structure

```
src/app/
├── models/movie.model.ts            Movie and details types
├── movie-search/                    Page, search, grid and details dialog
└── services/
    ├── movie.service.ts             Data sources and fallbacks
    └── favorites.service.ts         Favorites saved in localStorage
```

## Credits

Search data and posters come from IMDb, summaries from [Wikipedia](https://www.wikipedia.org/) and the trending chart from Apple. This is a personal learning project and is not affiliated with any of them.
