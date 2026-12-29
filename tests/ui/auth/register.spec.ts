import { sampleAddress } from '@data/checkout-data';
import { expect, test } from '@fixtures/app.fixture';
import { requirement } from '@utils/requirements';
import { Tags } from '@utils/tags';

test.describe('Registration', { tag: [...requirement('REQ-AUTH-004')] }, () => {
  test(
    'a visitor can register and then sign in',
    { tag: [Tags.smoke, Tags.ui] },
    async ({ page, registerPage, newUser, usersApi, authApi, adminToken }) => {
      await registerPage.goto();
      await registerPage.enterDetails(newUser, sampleAddress.houseNumber);
      await registerPage.submit();

      await expect(page).toHaveURL(/\/auth\/login/);
      const stored = await usersApi.findByEmail(adminToken, newUser.email);
      expect(stored).toMatchObject({ first_name: newUser.firstName, last_name: newUser.lastName });
      expect(await authApi.loginStatus(newUser.email, newUser.password)).toBe(200);
    },
  );

  test(
    'an email address that is already registered is refused',
    { tag: [Tags.regression, Tags.ui] },
    async ({ page, registerPage, seededUser, usersApi, adminToken }) => {
      await registerPage.goto();
      await registerPage.enterDetails({ ...seededUser, firstName: 'Second' }, sampleAddress.houseNumber);
      await registerPage.submit();

      await expect(registerPage.error).toBeVisible();
      await expect(page).toHaveURL(/\/auth\/register/);
      expect((await usersApi.findByEmail(adminToken, seededUser.email))?.first_name).toBe(
        seededUser.firstName,
      );
    },
  );

  test(
    'an empty form names the fields that are required',
    { tag: [Tags.regression, Tags.ui] },
    async ({ page, registerPage }) => {
      await registerPage.goto();
      await registerPage.submit();

      for (const field of ['first-name', 'last-name', 'email', 'password']) {
        await expect(registerPage.fieldError(field)).toBeVisible();
      }
      await expect(page).toHaveURL(/\/auth\/register/);
    },
  );
});
