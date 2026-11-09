# Working in this repository

Notes for an AI assistant (Claude Code) that helps write tests here. Humans can read them too: they are the same
conventions the project asks of every contributor, see [.github/CONTRIBUTING.md](.github/CONTRIBUTING.md).

## Rules

- AI is for writing and fixing tests on a developer's machine. Never add AI to a GitHub workflow, a test run or a
  report. `npm run check:no-ai` fails the build if a workflow mentions an AI service.
- Everything an assistant writes is reviewed by a person before it is committed, like any other change.
- Do not commit, push or tag. The maintainer does that.
- Ask before adding a mock, a stub or a hardcoded value that belongs to one application. Propose it, wait for a yes.

## How tests are written

- Imports come from the path aliases: `@fixtures/app.fixture`, `@pages/...`, `@api/...`, `@data/...`, `@utils/...`.
- Take `test` and `expect` from `@fixtures/app.fixture`, never straight from `@playwright/test`.
- Use the existing fixtures (`homePage`, `loginPage`, `productsApi`, `customerPage`, `seededCart`, ...) before
  creating anything new. A new page or API client goes in `src/pages` or `src/api`, with the locators and calls
  inside it, not in the test.
- A test creates its own data through an API fixture or a builder in `src/data` and removes it afterwards. It never
  depends on data another test might change.
- Check what was really stored, not only what the page says: after a UI action, ask the API (or the database for
  `@db` tests).
- Every test has tags from `src/utils/tags.ts` (`Tags.smoke` or `Tags.regression`, plus `Tags.ui`, `Tags.api` or
  `Tags.db`). A `describe` carries `{ tag: [...requirement('REQ-...')] }` when a requirement exists for it.
- Locators: roles and test ids first (`getByRole`, `getByTestId`, the test id attribute is `data-test`), never a CSS
  chain. No fixed waits; use web-first assertions.
- A defect in the application is written with the correct expectation and `test.fail`, tagged `Tags.knownIssue`.
  Do not change the expectation to make it pass.
- When a test fails, look at the evidence (trace, screenshot, response) before changing it. Do not hide a failure
  behind a retry or a longer timeout.

## Where things go

- `tests/ui`, `tests/api`, `tests/db`: specs, one folder per area.
- `tests/seed.spec.ts`: only the starting point for the AI agents (it runs only when `AI_AUTHORING=true`, which
  `.mcp.json` sets). It is not a test.
- `specs/`: test plans written by the planner agent, in Markdown.
- `tools/`, `config/`, `.github/`: leave alone unless the task is about them.

## Before finishing

Run `npm run lint`, `npm run typecheck` and `npm run format:check`, then run the new test with
`npx playwright test <file>` against the application (`npm run app:start`, see the README). Do not run the whole
suite to check one test.
