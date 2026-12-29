import { test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/** First step of the checkout wizard: the cart contents. */
export class CartPage {
  readonly items: Locator;
  readonly total: Locator;
  private readonly proceed: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('product-title');
    this.total = page.getByTestId('cart-total');
    this.proceed = page.getByTestId('proceed-1');
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout');
  }

  /** Changes how many of a product are in the cart. The application saves when the field loses focus. */
  async setQuantity(productName: string, quantity: number): Promise<void> {
    await test.step(`Change the quantity of ${productName} to ${quantity}`, async () => {
      const field = this.page.getByRole('spinbutton', { name: `Quantity for ${productName}` });
      await field.fill(String(quantity));
      await field.blur();
    });
  }

  async remove(productName: string): Promise<void> {
    await test.step(`Remove ${productName} from the cart`, async () => {
      // The application gives this button no accessible name or test id, so its style class is all there is.
      await this.page.getByRole('row').filter({ hasText: productName }).locator('.btn-danger').click();
    });
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceed.click();
  }

  async totalAmount(): Promise<number> {
    return Number((await this.total.innerText()).replace(/[^0-9.]/g, ''));
  }
}
