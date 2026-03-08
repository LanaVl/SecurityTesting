# frontend-and-backend

## Pre-requirements

To run this project, you will need:

- [git](https://git-scm.com/downloads) (I've used version `2.34.1` while writing this doc)
- [Node.js](https://nodejs.org/en/) (I've used version `v18.15.0` while writing this doc)
- npm (I've used version `9.5.0` while writing this doc)
- jmeter for load test
**Note:** When installing Node.js, npm is automatically installed too.

## Installing and starting the servers

Run `npm run install:frontend` to install packages of frontend
Run `npm run install:backend` to install packages of backend
Run `npm run start:frontend` to start frontend
Run `npm run start:server` to start backend


## Installation of `devDependencies`

After cloning this project, to install the dev dependencies, run `npm install` (or `npm i` for short.)

## Tests

Run `npm run test:frontend:unit` to run the frontend unit tests.

Run `npx playwright test api_customer.spec.ts` to run the API tests.

Run `npx playwright test ui_customer.spec.ts` to run the UI tests.

Use jmeter file tests/load/al-sdlc-lt-nonprod.jmx to open load test config in jmeter.