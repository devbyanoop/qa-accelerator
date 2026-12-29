import type { APIRequestContext } from '@playwright/test';
import type { SpecDraft } from '@data/builders';
import { BaseApiClient } from './base-api-client';
import { bearer } from './bearer';

export interface ProductSpec {
  id: string;
  spec_name: string;
  spec_value: string;
}

export class ProductSpecsApi extends BaseApiClient {
  constructor(request: APIRequestContext) {
    super(request);
  }

  list(productId: string): Promise<ProductSpec[]> {
    return this.send<ProductSpec[]>('GET', `/products/${productId}/specs`);
  }

  create(adminToken: string, productId: string, draft: SpecDraft): Promise<ProductSpec> {
    return this.send<ProductSpec>('POST', `/products/${productId}/specs`, {
      data: draft,
      headers: bearer(adminToken),
    });
  }
}
