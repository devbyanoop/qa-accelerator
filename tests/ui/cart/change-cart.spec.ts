import { expect, test } from '@fixtures/app.fixture';
import { requirement } from '@utils/requirements';
import { Tags } from '@utils/tags';

test.describe('Changing the cart', { tag: [...requirement('REQ-CART-002')] }, () => {
  test(
    'changing a quantity updates the total and the stored cart',
    { tag: [Tags.regression, Tags.ui] },
    async ({ page, seededCart, cartPage, header, cartsApi }) => {
      const { product, cartId } = seededCart;
      await cartPage.goto();

      await cartPage.setQuantity(product.name, 5);

      await expect(header.cartCount).toHaveText('5');
      await expect.poll(() => cartPage.totalAmount()).toBeCloseTo(product.price * 5, 2);
      await expect.poll(async () => (await cartsApi.get(cartId)).cart_items[0]?.quantity).toBe(5);
      await page.reload();
      await expect.poll(() => cartPage.totalAmount()).toBeCloseTo(product.price * 5, 2);
    },
  );

  test(
    'removing a product leaves the others in the cart',
    { tag: [Tags.regression, Tags.ui] },
    async ({ seededCart, cartPage, cartsApi, productsApi }) => {
      const { product, cartId } = seededCart;
      const other = (await productsApi.list()).data.find(
        (candidate) => candidate.in_stock && !candidate.is_rental && candidate.id !== product.id,
      );
      expect(other, 'the catalog should have a second product to add').toBeDefined();
      await cartsApi.addItem(cartId, other!.id, 1);
      await cartPage.goto();
      await expect(cartPage.items).toHaveCount(2);

      await cartPage.remove(other!.name);

      await expect(cartPage.items).toHaveText([product.name]);
      await expect
        .poll(async () => (await cartsApi.get(cartId)).cart_items.map((item) => item.product_id))
        .toEqual([product.id]);
    },
  );
});
