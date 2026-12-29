import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/** The signed-in customer's profile: contact details and password. */
export class ProfilePage {
  readonly firstName: Locator;
  readonly passwordChanged: Locator;
  private readonly updateButton: Locator;
  private readonly currentPassword: Locator;
  private readonly newPassword: Locator;
  private readonly confirmPassword: Locator;
  private readonly changePasswordButton: Locator;

  constructor(private readonly page: Page) {
    this.firstName = page.getByTestId('first-name');
    this.passwordChanged = page.getByText('Your password is successfully updated');
    this.updateButton = page.getByTestId('update-profile-submit');
    this.currentPassword = page.getByTestId('current-password');
    this.newPassword = page.getByTestId('new-password');
    this.confirmPassword = page.getByTestId('new-password-confirm');
    this.changePasswordButton = page.getByTestId('change-password-submit');
  }

  async goto(): Promise<void> {
    await this.page.goto('/account/profile');
  }

  async changeFirstName(from: string, to: string): Promise<void> {
    await test.step(`Change the first name to ${to}`, async () => {
      // The form is filled after the page loads; typing before that would be overwritten.
      await expect(this.firstName).toHaveValue(from);
      await this.firstName.fill(to);
      await this.updateButton.click();
    });
  }

  async changePassword(current: string, next: string): Promise<void> {
    await test.step('Change the password', async () => {
      await this.currentPassword.fill(current);
      await this.newPassword.fill(next);
      await this.confirmPassword.fill(next);
      await this.changePasswordButton.click();
    });
  }
}
