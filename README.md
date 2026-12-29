# TWD + SolidJS: a mini tutorial

A small todo app built with [SolidJS](https://www.solidjs.com/) and tested with [TWD (Test While Developing)](https://twd.dev/). Use it to see what TWD gives you, one step at a time.

![TWD sidebar next to a SolidJS table of todos: a test selects two rows and marks them as done, and then all the tests turn green](docs/twd-sidebar.gif)

Those are real tests, clicking through the real app in the browser. No backend is running: TWD mocks every request.

| Step | What you get |
|---|---|
| [1. Watch tests in the browser](#1-watch-tests-in-the-browser) | A sidebar next to your app that runs tests while you code |
| [2. Read a test](#2-read-a-test) | Mock the API, use the page, check the result |
| [3. Run them headlessly](#3-run-them-headlessly) | The same tests in the terminal, ready for CI |
| [4. Contract testing](#4-contract-testing) | Mocks that cannot drift from your OpenAPI spec |
| [5. Code coverage](#5-code-coverage) | Which lines your tests never reach |
| [6. Video of a test](#6-video-of-a-test) | A clip for whoever reviews your pull request |
| [7. All of it in CI](#7-all-of-it-in-ci) | Two short GitHub Actions workflows |

## Start

```sh
npm install
npm run dev
```

Open <http://localhost:3000>. The TWD sidebar is on the left.

You don't need an API to run the tests. To use the app by hand, run `npm run serve:dev` instead: it also starts a JSON Server on port 3001.

## 1. Watch tests in the browser

In the sidebar:

- Press **Run All**, or the play button next to one test.
- Set **Speed** to 300 or 600 ms to follow each step.
- Click through the log of a test to see every query, event and assertion.

Now edit [`src/twd-tests/manageTodos.twd.test.ts`](src/twd-tests/manageTodos.twd.test.ts) and save. The page reloads with your change, ready to run again.

All it takes is one plugin in [`vite.config.ts`](vite.config.ts), and it only runs in the dev server:

```ts
twd({
  testFilePattern: '/**/*.twd.test.ts',
  search: true, // filter box
  pace: true, // speed selector
}),
```

The plugin also serves the service worker that mocks the API, so there is no file to copy into `public/` and nothing to add to `src/index.tsx`.

## 2. Read a test

Most tests have three parts: mock, act and check. This is a shorter version of one in `todoList.twd.test.ts`:

```ts
it("should delete a todo", async () => {
  // 1. Mock the API, always before the visit
  await twd.mockRequest("getTodoList", {
    method: "GET",
    url: "/api/todos",
    response: todoListMock,
    status: 200,
  });
  await twd.mockRequest("deleteTodo", {
    method: "DELETE",
    url: "/api/todos/1",
    response: null,
    status: 204,
  });

  // 2. Use the page as a person would
  await twd.visit("/todos");
  const deleteButton = await screenDom.findByRole("button", { name: "Delete Learn TWD" });
  await userEvent.click(deleteButton);

  // 3. Check what happened
  await twd.waitForRequest("deleteTodo");
});
```

The queries come from [Testing Library](https://testing-library.com/docs/queries/about/), so they find elements by role, label or text.

### What is particular about Solid

- **Elements stay the same when state changes.** A Solid component runs once, and then only the text or attribute that uses a signal is updated. In [`helloWorld.twd.test.ts`](src/twd-tests/helloWorld.twd.test.ts), the button found as "Count is 0" is still the same element when it says "Count is 2".
- **Except in a list that is loaded again.** `<For>` keeps a row while its item is the same object. After a delete, the page replaces the list with new objects from the API, so every row is a new element, even for the todos that did not change. Query again with `findBy*` instead of reusing an element from before.
- **A store keeps the rows.** The Manage page has its todos in a store and changes only the todo that was updated, so the other rows, and the updated one, stay in the page. A test can check it: the row found before the click is still there after it.
- **`twd.visit` starts the page fresh.** [`@solidjs/router`](https://docs.solidjs.com/solid-router) reacts to it as to any navigation, and a visit to the path you are already on mounts the page again. The browser does not reload, so a signal or store created outside a component would keep its value: reset it in `beforeEach`. This app has none.

More: [writing tests](https://twd.dev/writing-tests) and [API mocking](https://twd.dev/api-mocking).

## 3. Run them headlessly

```sh
npm run test:ci
```

[`twd-cli`](https://twd.dev/ci-execution) starts the dev server, runs the tests in headless Chrome and stops the server. It writes a report to `.twd/report/index.html`.

Some useful options:

```sh
# Only the tests whose name matches
npx twd-cli run --test "mark the selected"

# Look for flaky tests: slow down the CPU and repeat
npx twd-cli run --cpu-throttle 6 --repeat 5
```

Lint the tests in seconds, without a browser:

```sh
npm run lint:twd
```

## 4. Contract testing

A mock can be wrong and the test still passes. To avoid that, `twd-cli` checks every mock against [`contracts/todos-3.0.json`](contracts/todos-3.0.json), the OpenAPI spec of the API.

Try it. In [`src/twd-tests/mocks/todoList.json`](src/twd-tests/mocks/todoList.json), add a field to the first todo that the API does not have:

```diff
  "id": "1",
+ "rocket": true,
  "title": "Learn TWD",
```

Run `npm run test:ci` again. The tests still pass, but the run now fails, with an error like this for each test that uses the mock:

```
MOCK ✗ GET /todos (200) — mock "getTodoList" — in "Todo List Page > should display the todo list"
  → response[0].rocket: unexpected property "rocket"
```

The setup is in [`twd.config.json`](twd.config.json):

```json
"contracts": [
  {
    "source": "./contracts/todos-3.0.json",
    "baseUrl": "/api",
    "mode": "error",
    "strict": true
  }
]
```

You will also see warnings (⚠) for responses the spec does not describe, such as a 500 or a 204 with no content. They don't fail the run.

More: [contract testing](https://twd.dev/contract-testing).

## 5. Code coverage

`npm run test:ci` also collects coverage. Print it, or open it as a page:

```sh
npm run collect:coverage:text
npm run collect:coverage:html   # then open coverage/index.html
```

If `npm run dev` is still running, stop it first. `twd-cli` would use that server, which has no coverage turned on.

Look at the uncovered lines rather than the total. In `Todos.tsx` they show that nothing tests a create that fails: a good first test to write yourself.

More: [coverage](https://twd.dev/coverage).

## 6. Video of a test

```sh
npx twd-cli run --record --test "mark the selected"
```

This needs [ffmpeg](https://ffmpeg.org/) 8 or later. You get one clip per test in `.twd/report/recordings/`, without the sidebar:

![Recording of a TWD test in the SolidJS app: two todos are selected and completed, one update fails, and the todo that failed stays selected under an error message](docs/bulk-update-fails.gif)

In a pull request, add the `record` label. The recording workflow then records the tests the branch added and comments a link to the videos. See it in [#2](https://github.com/BRIKEV/twd-solid-example/pull/2), which adds a table with bulk actions.

The size and speed of the clips are under `record` in `twd.config.json`.

More: [recording](https://twd.dev/recording).

## 7. All of it in CI

| Workflow | When it runs | What it does |
|---|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | Pushes and pull requests to `main` | Lints and runs the tests, comments the contract report on the pull request and prints the coverage |
| [`twd-record.yml`](.github/workflows/twd-record.yml) | A pull request gets the `record` label | Records the tests the branch added and comments a link to the videos |

## Project structure

```
contracts/               # OpenAPI spec the mocks are checked against
data/                    # JSON Server data, only to use the app by hand
src/
├── api/                 # API client
├── components/          # Header, table rows and the bulk actions bar
├── pages/               # Home, Todos, Manage and Not Found pages
├── App.tsx              # Routes
├── index.css            # Tailwind CSS theme and styles
└── twd-tests/           # TWD tests and their mocks
twd.config.json          # twd-cli: dev server, contracts, coverage and recording
```

## Other commands

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and builds for production, without TWD or its service worker |
| `npm run preview` | Serves the production build |
| `npm run type-check` | Type-checks the project |
| `npm run serve` | Starts only the JSON Server |

## Learn more

- [TWD documentation](https://twd.dev/)
- [SolidJS documentation](https://docs.solidjs.com/)
- [Solid Devtools](https://github.com/thetarnav/solid-devtools), already set up in this project
- The same idea in other frameworks: [VanJS](https://github.com/BRIKEV/twd-vanjs-example), [Gea](https://github.com/BRIKEV/twd-gea-example), [Hybrids](https://github.com/BRIKEV/twd-hybrids-example) and [Vue](https://github.com/BRIKEV/twd-vue-example)
