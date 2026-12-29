import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import type { UserDraft } from '@data/builders';

export class RegisterPage {
  /** Shown when the application refuses the registration. */
  readonly error: Locator;
  private readonly state: Locator;
  private readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.error = page.getByTestId('register-error');
    this.state = page.getByTestId('state');
    this.submitButton = page.getByTestId('register-submit');
  }

  async goto(): Promise<void> {
    await this.page.goto('/auth/register');
  }

  /** The message under one field, by the field's test id, e.g. "email". */
  fieldError(field: string): Locator {
    return this.page.getByTestId(`${field}-error`);
  }

  async enterDetails(user: UserDraft, houseNumber: string): Promise<void> {
    await test.step(`Fill in the registration form for ${user.email}`, async () => {
      await this.page.getByTestId('first-name').fill(user.firstName);
      await this.page.getByTestId('last-name').fill(user.lastName);
      await this.page.getByTestId('dob').fill(user.dob);
      await this.page.getByTestId('country').selectOption(user.country);
      await this.page.getByTestId('postal_code').fill(user.postalCode);
      await this.page.getByTestId('house_number').fill(houseNumber);
      // Wait for the postcode lookup to fill in the address, so that it cannot overwrite what is typed next.
      await expect(this.state).not.toHaveValue('');
      await this.page.getByTestId('street').fill(user.street);
      await this.page.getByTestId('city').fill(user.city);
      await this.state.fill(user.state);
      await this.page.getByTestId('phone').fill(user.phone);
      await this.page.getByTestId('email').fill(user.email);
      await this.page.getByTestId('password').fill(user.password);
    });
  }

  async submit(): Promise<void> {
    await test.step('Submit the registration', async () => {
      await this.submitButton.click();
    });
  }
}
