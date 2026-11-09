import { expect, test } from '@fixtures/app.fixture';
import { Tags } from '@utils/tags';

/**
 * The starting point for AI-assisted authoring, not a real test (see docs/ai-assisted-authoring). The planner and the
 * generator run this to open the application in the state a new test needs. It is skipped in every normal run and in
 * CI; only the AI_AUTHORING variable set in .mcp.json makes it visible.
 *
 * Need a signed-in customer or a cart first? Use the fixtures from src/fixtures/app.fixture.ts, for example
 * `customerPage` or `seededCart`, instead of `homePage`.
 */
test('seed', { tag: [Tags.ui] }, async ({ homePage }) => {
  await homePage.goto();

  // A cold application can take a while to answer the first request.
  await expect(homePage.productCards.first()).toBeVisible({ timeout: 20_000 });
});
