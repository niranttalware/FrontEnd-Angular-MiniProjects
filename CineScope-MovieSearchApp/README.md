# CineScope – Movie Search App

A responsive movie search app built with **Angular 19**. It needs **no API key and no sign-up**: search and posters come from IMDb's public suggestion endpoint, and plot summaries come from the Wikipedia REST API.

**Features:** search-as-you-type, popular picks on load, details dialog (cast, plot summary, IMDb link), favorites saved in `localStorage`, loading skeletons, and SSR-safe code.

## Run it

```bash
npm install
npm start   # then open http://localhost:4200
```

> The IMDb suggestion endpoint is public but unofficial, so it has no uptime guarantee and returns at most ~8 results per search (no paging). If you ever need guaranteed stability, TMDB (free key) is the supported alternative.

---

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
This is movie search application in angular to search the various movie names from the API
