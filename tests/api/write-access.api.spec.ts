import { toProductPayload } from '@api/products-api';
import { credentialsFor } from '@config/env';
import { buildSpec } from '@data/builders';
import { sampleAddress } from '@data/checkout-data';
import { expect, test } from '@fixtures/app.fixture';
import { requirement } from '@utils/requirements';
import { Tags } from '@utils/tags';

/** Who tries the write, and the status that refuses them. */
const callers = [
  { caller: 'an anonymous caller', signedIn: false, refusal: 401 },
  { caller: 'a customer', signedIn: true, refusal: 403 },
];

const openWrite = 'Known application issue: only DELETE checks for the admin role, so anyone can';
const anyUser = 'Known application issue: this needs only a signed-in user, so any customer can';

test.describe('Write access to admin data', { tag: [...requirement('REQ-SEC-001')] }, () => {
  for (const { caller, signedIn, refusal } of callers) {
    test.describe(`as ${caller}`, () => {
      // Signs in only when this caller is a customer.
      let token: string | undefined;

      test.beforeEach(async ({ authApi }) => {
        token = undefined;
        if (signedIn) {
          const { email, password } = credentialsFor('customer');
          token = (await authApi.login(email, password)).access_token;
        }
      });

      test(
        'creating a brand is refused',
        { tag: [Tags.regression, Tags.api, Tags.knownIssue] },
        async ({ accessApi, brandsApi, newBrand }) => {
          test.fail(true, `${openWrite} create a brand.`);

          const status = await accessApi.writeStatus('POST', '/brands', { token, data: newBrand });

          expect.soft(status).toBe(refusal);
          expect(await brandsApi.findByName(newBrand.name)).toBeUndefined();
        },
      );

      test(
        'renaming a brand is refused',
        { tag: [Tags.regression, Tags.api, Tags.knownIssue] },
        async ({ accessApi, brandsApi, seededBrand }) => {
          test.fail(true, `${openWrite} rename a brand.`);

          const status = await accessApi.writeStatus('PUT', `/brands/${seededBrand.id}`, {
            token,
            data: { name: `${seededBrand.name} renamed`, slug: seededBrand.slug },
          });

          expect.soft(status).toBe(refusal);
          expect(await brandsApi.findByName(seededBrand.name)).toBeDefined();
        },
      );

      test(
        'deleting a brand is refused',
        { tag: [Tags.regression, Tags.api] },
        async ({ accessApi, brandsApi, seededBrand }) => {
          const status = await accessApi.writeStatus('DELETE', `/brands/${seededBrand.id}`, { token });

          expect(status).toBe(refusal);
          expect(await brandsApi.findByName(seededBrand.name)).toBeDefined();
        },
      );

      test(
        'creating a product is refused',
        { tag: [Tags.regression, Tags.api, Tags.knownIssue] },
        async ({ accessApi, productsApi, newProduct, productReferences }) => {
          test.fail(true, `${openWrite} create a product.`);

          const status = await accessApi.writeStatus('POST', '/products', {
            token,
            data: toProductPayload(newProduct, productReferences),
          });

          expect.soft(status).toBe(refusal);
          expect(await productsApi.findByName(newProduct.name)).toBeUndefined();
        },
      );

      test(
        'changing a product price is refused',
        { tag: [Tags.regression, Tags.api, Tags.knownIssue] },
        async ({ accessApi, productsApi, seededProduct, newProduct, productReferences }) => {
          test.fail(true, `${openWrite} change a product.`);

          const status = await accessApi.writeStatus('PUT', `/products/${seededProduct.id}`, {
            token,
            data: toProductPayload({ ...newProduct, price: 0.01 }, productReferences),
          });

          expect.soft(status).toBe(refusal);
          expect((await productsApi.getById(seededProduct.id)).price).toBe(newProduct.price);
        },
      );

      test(
        'deleting a product is refused',
        { tag: [Tags.regression, Tags.api] },
        async ({ accessApi, productsApi, seededProduct }) => {
          const status = await accessApi.writeStatus('DELETE', `/products/${seededProduct.id}`, { token });

          expect(status).toBe(refusal);
          expect(await productsApi.findByName(seededProduct.name)).toBeDefined();
        },
      );

      test(
        'creating a category is refused',
        { tag: [Tags.regression, Tags.api, Tags.knownIssue] },
        async ({ accessApi, categoriesApi, newCategory }) => {
          test.fail(true, `${openWrite} create a category.`);

          const status = await accessApi.writeStatus('POST', '/categories', { token, data: newCategory });

          expect.soft(status).toBe(refusal);
          expect(await categoriesApi.findBySlug(newCategory.slug)).toBeUndefined();
        },
      );

      test(
        'renaming a category is refused',
        { tag: [Tags.regression, Tags.api, Tags.knownIssue] },
        async ({ accessApi, categoriesApi, seededCategory }) => {
          test.fail(true, `${openWrite} rename a category.`);

          const status = await accessApi.writeStatus('PUT', `/categories/${seededCategory.id}`, {
            token,
            data: { name: `${seededCategory.name} renamed`, slug: seededCategory.slug },
          });

          expect.soft(status).toBe(refusal);
          expect((await categoriesApi.findBySlug(seededCategory.slug))?.name).toBe(seededCategory.name);
        },
      );

      test(
        'deleting a category is refused',
        { tag: [Tags.regression, Tags.api] },
        async ({ accessApi, categoriesApi, seededCategory }) => {
          const status = await accessApi.writeStatus('DELETE', `/categories/${seededCategory.id}`, { token });

          expect(status).toBe(refusal);
          expect(await categoriesApi.findBySlug(seededCategory.slug)).toBeDefined();
        },
      );

      // Specifications and messages turn anonymous callers away, but not customers.
      test(
        'adding a product specification is refused',
        { tag: [Tags.regression, Tags.api, ...(signedIn ? [Tags.knownIssue] : [])] },
        async ({ accessApi, productSpecsApi, seededProduct }) => {
          test.fail(signedIn, `${anyUser} add a specification.`);

          const status = await accessApi.writeStatus('POST', `/products/${seededProduct.id}/specs`, {
            token,
            data: buildSpec(),
          });

          expect.soft(status).toBe(refusal);
          expect(await productSpecsApi.list(seededProduct.id)).toHaveLength(0);
        },
      );

      test(
        'changing a product specification is refused',
        { tag: [Tags.regression, Tags.api, ...(signedIn ? [Tags.knownIssue] : [])] },
        async ({ accessApi, productSpecsApi, seededProduct, seededSpec }) => {
          test.fail(signedIn, `${anyUser} change a specification.`);

          const status = await accessApi.writeStatus(
            'PUT',
            `/products/${seededProduct.id}/specs/${seededSpec.id}`,
            { token, data: { spec_value: 'changed' } },
          );

          expect.soft(status).toBe(refusal);
          const [stored] = await productSpecsApi.list(seededProduct.id);
          expect(stored?.spec_value).toBe(seededSpec.spec_value);
        },
      );

      test(
        'deleting a product specification is refused',
        { tag: [Tags.regression, Tags.api, ...(signedIn ? [Tags.knownIssue] : [])] },
        async ({ accessApi, productSpecsApi, seededProduct, seededSpec }) => {
          test.fail(signedIn, `${anyUser} delete a specification.`);

          const status = await accessApi.writeStatus(
            'DELETE',
            `/products/${seededProduct.id}/specs/${seededSpec.id}`,
            { token },
          );

          expect.soft(status).toBe(refusal);
          expect(await productSpecsApi.list(seededProduct.id)).toHaveLength(1);
        },
      );

      test(
        'changing another user is refused',
        { tag: [Tags.regression, Tags.api] },
        async ({ accessApi, usersApi, adminToken, seededUser }) => {
          const status = await accessApi.writeStatus('PATCH', `/users/${seededUser.id}`, {
            token,
            data: { first_name: 'Changed' },
          });

          expect(status).toBe(refusal);
          expect((await usersApi.findByEmail(adminToken, seededUser.email))?.first_name).toBe(
            seededUser.firstName,
          );
        },
      );

      test(
        'deleting a user is refused',
        { tag: [Tags.regression, Tags.api] },
        async ({ accessApi, usersApi, adminToken, seededUser }) => {
          const status = await accessApi.writeStatus('DELETE', `/users/${seededUser.id}`, { token });

          expect(status).toBe(refusal);
          expect(await usersApi.findByEmail(adminToken, seededUser.email)).toBeDefined();
        },
      );
    });
  }
});

test.describe("Access to another customer's order", { tag: [...requirement('REQ-SEC-003')] }, () => {
  /** An order placed by the shared customer. */
  let invoice: { id: string; number: string };

  test.beforeEach(async ({ invoicesApi, postcodeApi, customerToken, seededCart }) => {
    const address = await postcodeApi.lookup(
      sampleAddress.country,
      sampleAddress.postalCode,
      sampleAddress.houseNumber,
    );
    const { invoice_number } = await invoicesApi.create(customerToken, {
      billing_street: address.street,
      billing_city: address.city,
      billing_state: address.state,
      billing_country: address.country,
      billing_postal_code: address.postcode,
      payment_method: 'cash-on-delivery',
      payment_details: {},
      cart_id: seededCart.cartId,
    });
    const placed = await invoicesApi.findByNumber(customerToken, invoice_number);
    expect(placed, `invoice ${invoice_number} should exist for its owner`).toBeDefined();
    invoice = { id: placed!.id, number: invoice_number };
  });

  test(
    'another customer cannot read it',
    { tag: [Tags.regression, Tags.api] },
    async ({ accessApi, authApi, seededUser }) => {
      const other = await authApi.login(seededUser.email, seededUser.password);

      expect([403, 404]).toContain(await accessApi.statusFor(`/invoices/${invoice.id}`, other.access_token));
    },
  );

  test('an anonymous caller cannot read it', { tag: [Tags.regression, Tags.api] }, async ({ accessApi }) => {
    expect(await accessApi.statusFor(`/invoices/${invoice.id}`)).toBe(401);
  });

  test(
    'another customer cannot change its status',
    { tag: [Tags.regression, Tags.api, Tags.knownIssue] },
    async ({ accessApi, authApi, invoicesApi, customerToken, seededUser }) => {
      test.fail(
        true,
        'Known application issue: changing an order status needs only a signed-in user, not an admin or the owner.',
      );
      const other = await authApi.login(seededUser.email, seededUser.password);

      const status = await accessApi.writeStatus('PUT', `/invoices/${invoice.id}/status`, {
        token: other.access_token,
        data: { status: 'SHIPPED' },
      });

      expect.soft(status).toBe(403);
      const stored = await invoicesApi.findByNumber(customerToken, invoice.number);
      expect(stored?.status).not.toBe('SHIPPED');
    },
  );
});

test.describe("Access to another person's contact message", { tag: [...requirement('REQ-SEC-004')] }, () => {
  for (const { caller, signedIn, refusal } of callers) {
    test.describe(`as ${caller}`, () => {
      let token: string | undefined;

      test.beforeEach(async ({ authApi }) => {
        token = undefined;
        if (signedIn) {
          const { email, password } = credentialsFor('customer');
          token = (await authApi.login(email, password)).access_token;
        }
      });

      test(
        'changing its status is refused',
        { tag: [Tags.regression, Tags.api, ...(signedIn ? [Tags.knownIssue] : [])] },
        async ({ accessApi, messagesApi, adminToken, seededMessage }) => {
          test.fail(signedIn, `${anyUser} change the status of any message.`);

          const status = await accessApi.writeStatus('PUT', `/messages/${seededMessage.id}/status`, {
            token,
            data: { status: 'RESOLVED' },
          });

          expect.soft(status).toBe(refusal);
          expect((await messagesApi.get(adminToken, seededMessage.id)).status).toBe('NEW');
        },
      );

      test(
        'replying to it is refused',
        { tag: [Tags.regression, Tags.api, ...(signedIn ? [Tags.knownIssue] : [])] },
        async ({ accessApi, messagesApi, adminToken, seededMessage }) => {
          test.fail(signedIn, `${anyUser} reply to any message.`);

          const status = await accessApi.writeStatus('POST', `/messages/${seededMessage.id}/reply`, {
            token,
            data: { message: 'Reply from someone else' },
          });

          expect.soft(status).toBe(refusal);
          expect((await messagesApi.get(adminToken, seededMessage.id)).replies).toHaveLength(0);
        },
      );
    });
  }
});
