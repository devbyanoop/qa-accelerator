import { buildUser } from '@data/builders';
import { expect, test } from '@fixtures/app.fixture';
import { requirement } from '@utils/requirements';
import { Tags } from '@utils/tags';

test.describe('Profile', { tag: [...requirement('REQ-ACC-001')] }, () => {
  // Each test changes its own account, so the shared customer is never touched.
  test.beforeEach(async ({ page, loginPage, seededUser, profilePage }) => {
    await loginPage.goto();
    await loginPage.login(seededUser.email, seededUser.password);
    await expect(page).toHaveURL(/\/account/);
    await profilePage.goto();
  });

  test(
    'a customer can change their name',
    { tag: [Tags.regression, Tags.ui] },
    async ({ profilePage, seededUser, usersApi, adminToken }) => {
      await profilePage.changeFirstName(seededUser.firstName, 'Renamed');

      await expect
        .poll(async () => (await usersApi.findByEmail(adminToken, seededUser.email))?.first_name)
        .toBe('Renamed');
    },
  );

  test(
    'a customer can change their password',
    { tag: [Tags.regression, Tags.ui] },
    async ({ profilePage, seededUser, authApi }) => {
      const { password: next } = buildUser();

      await profilePage.changePassword(seededUser.password, next);

      // Wait for the page before signing in: early attempts count as failures and lock the account.
      await expect(profilePage.passwordChanged).toBeVisible();
      expect(await authApi.loginStatus(seededUser.email, next)).toBe(200);
      expect(await authApi.loginStatus(seededUser.email, seededUser.password)).toBe(401);
    },
  );
});
