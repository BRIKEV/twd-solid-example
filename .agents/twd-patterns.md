# TWD Project Patterns

## Project Configuration

- **Framework**: SolidJS 1.9 + `@solidjs/router`, with Vite and `vite-plugin-solid`
- **Vite base path**: /
- **Dev server port**: 3000
- **App URL**: http://localhost:3000
- **Dev command**: npm run dev
- **Default branch**: main
- **Entry point**: src/index.tsx (no TWD code: the `twd()` Vite plugin handles it)
- **Mock service worker**: served by the `twd()` plugin, so there is no `public/mock-sw.js`
- **Type-check command**: npm run type-check
- **Test lint**: npm run lint:twd
- **Closing run**: full suite

### Runner Commands

twd-cli drives its own headless browser and starts the app with `npm run dev:ci -- --strictPort` (`webServer` in `twd.config.json`). A dev server that is already up is used and left running. No API is needed: the tests mock every request.

```bash
# Run all tests
npm run test:ci

# Run specific tests by name (matches "suite > test", case-insensitive; repeatable)
npx twd-cli run --test "should display the todo list"
npx twd-cli run --test "should create" --test "should delete"

# Only the tests this branch added or changed
npx twd-cli run --changed-since origin/main

# Look for flaky tests
npx twd-cli run --cpu-throttle 6 --repeat 5

# Record a run to video (one clip per matched test, needs ffmpeg)
npx twd-cli run --record --test "should mark the selected todos as done"

# Lint TWD tests, applying the safe fixes (no dev server needed)
npx twd-lint --fix
```

Every run writes `.twd/report/`: `run.json` (the result), `summary.md` and `index.html`. The folder is replaced on each run.

## Standard Imports

```typescript
import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach } from "twd-js/runner";
```

Tests live in `src/twd-tests/*.twd.test.ts`, with JSON mocks in `src/twd-tests/mocks/`.

## Visit Paths

```typescript
await twd.visit("/");
await twd.visit("/todos");
await twd.visit("/manage");
```

`@solidjs/router` listens to `popstate`, which `twd.visit()` dispatches. Every visit, even to the same path, unmounts the page and mounts it again, so state created inside a component starts fresh.

## Standard beforeEach

```typescript
beforeEach(() => {
  twd.clearRequestMockRules();
});
```

All the state lives in page components today, so there is nothing else to reset. `twd.visit()` does not reload the page: if you add a signal, a store or a router `query()` outside a component, export a reset function and call it here.

## Solid and stale elements

- A component runs once and Solid updates its text and attributes in place, so an element you already have stays valid after a state change.
- `<For>` keeps a row only while its item is the same object. `Todos.tsx` replaces the whole list after a create or a delete, so every row is a new element. Query again after a mutation, with `findBy*`.
- `ManageTodos.tsx` keeps the todos in a store and updates one of them at a time, so its rows stay the same elements.

Mock `GET /api/todos` with the new list before an action that creates or deletes a todo: the `/todos` page loads the list again. `/manage` does not: it uses the response of `PATCH /api/todos/:id`.

Mock one URL per todo for bulk actions. twd-cli skips contract validation for mocks with a RegExp URL.

## API Service Types

Service/API types are located in: `src/api/`

Read files in this folder to understand endpoint URLs and response shapes when writing mock data.

## Contract Validation

`twd.config.json` validates mocks under `/api` against `contracts/todos-3.0.json` in strict `error` mode: a mock response that does not match the spec fails the run.
