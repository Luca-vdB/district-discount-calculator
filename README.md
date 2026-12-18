# Civilization 6 District Discount Calculator

## Run locally

Install the locked dependencies with `npm ci`, then start the development server:

```sh
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000).

## Run tests

Run the test suite in watch mode while developing:

```sh
npm test
```

Run it once without watch mode (for CI or a quick local check):

```sh
npm run test:ci
```

The tests use Jest and React Testing Library, provided by Create React App and
the project's existing dependencies.

On Windows PowerShell, if script execution policy blocks `npm`, use `npm.cmd`
in place of `npm` (or run the commands from Command Prompt).
