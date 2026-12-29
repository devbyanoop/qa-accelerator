# Enhancement tracker

From the project review on 2026-12-29. Item numbers match that review.

To close an item, meet its "Done when", then tick the box and add the date. Every item also has to pass
`npm run lint`, `npm run typecheck`, `npm run format:check` and `npm run test:tools`.

## Blockers

- [x] **1. Typecheck failed on `ignoreDeprecations`** (2026-12-29). Removed it, along with `baseUrl`, and moved to
      `module: preserve` with `moduleResolution: bundler`.
- [x] **2. `headless: false` in the Playwright config** (2026-12-29). Removed. Use `npx playwright test --headed`.
- [x] **3. npm audit findings** (2026-12-29). `npm audit fix` took the count from 21 to 3 moderate. See item 3a.

## Still to verify for items 1 to 3

- [x] **End-to-end run after the dependency and `tsconfig.json` updates** (2026-12-29). 86 passed, none
      skipped, on Chromium. Run against the `toolshop-sut` stack on `fedora-host`, which has a locally built UI
      image, not against `infra/toolshop`. Visual and mobile checks were not run.

## Toolchain

- [ ] **3a. Three moderate audit findings** in `minimatch`, pulled in by `archiver` 8. The only offered fix is a
      downgrade to `archiver` 7, so wait for an upstream release or decide to accept it.
      Done when: `npm audit` is clean, or the decision is written here.
- [x] **4. Node versions conflict** (2026-12-29). Moved to Node 24, `engines` `>=22.22.1`. `lint-staged` needs Node 22.22.1 or later; the local machine has 20.15, CI and
      `engines` say 20, and Node 20 is past end of life.
      Done when: `engines`, the workflows and the local machine agree on a supported version, the pre-commit hook
      runs, and `npm run test:tools` passes on it.
- [x] **5. Playwright version** (2026-12-29). `package.json`, the `Dockerfile` tag, the CI image tag and the installed
      version are all 1.64.1. The three visual checks passed in that image in CI run 109. Moving to 1.66.1 is a
      separate upgrade.

## Test coverage

- [x] **6. Write access** (2026-12-29). Brands, products, users and another customer's order are covered. The
      application accepts several of these writes, so those tests are known issues.
- [x] **6a. Write access for the rest** (2026-12-29). Categories, product specifications and contact messages are
      covered. Not covered on purpose: `POST /refresh`, which wipes the database, and message attachments, which
      store nothing. Contact messages cannot be deleted, so each run leaves a few behind.
- [x] **7. Customer flows** (2026-12-29). Quantity change, item removal, registration, name change and password change.
- [ ] **8. Order confirmation email (`REQ-ORD-005`)** has no test.
      Done when: it is tested, or recorded here as a deliberate gap.

## Code quality

- [x] **9. A missing `await` in framework code passed lint** (2026-12-29). `no-floating-promises`,
      `no-misused-promises` and `await-thenable` are on for `src`, `tests` and `playwright.config.ts`.
- [ ] **10. Some TypeScript is never typechecked**, such as `playwright.capture.config.ts` and `config/`.
      Done when: `npx tsc --noEmit --listFilesOnly` lists them, or the reason to leave one out is written here.
- [ ] **11. CSS locators break the project rule**, such as `.alert-success` and `.pagination .page-item.active`.
      Done when: each uses a role or test id, or has a comment saying the application offers neither.
- [ ] **12. Unused page object members**, such as `openProduct`, `resetSearch` and `setStock`.
      Done when: each is used by a test or removed.
- [ ] **13. Global setup always needs admin credentials**, although `src/config/env.ts` says a run that never logs
      in does not need them.
      Done when: such a run works without them, or the comment is corrected.

## CI

- [x] **15. Actions targeting Node 20** (2026-12-29). Updated to their Node 24 versions.
- [ ] **15a. Not yet run on the new actions:** the release, regulated-run and report publishing workflows.
      Done when: each has succeeded once.

## Flaky tests

- [ ] **14. Two one-off failures** (2026-12-29), each seen once and not reproduced in later repeats. The admin product
      search returned an empty list for a just-created product ("an admin can change a product price"), and "deleting a
      product is refused" as a customer failed once (error not captured). Both ran shortly after the application
      restarted or under repeat load; the cause is unknown.
      Done when: the cause is found and fixed, or neither recurs over a week of nightly runs.
