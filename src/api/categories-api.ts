import type { APIRequestContext } from '@playwright/test';
import type { CategoryDraft } from '@data/builders';
import { BaseApiClient } from './base-api-client';
import { bearer } from './bearer';

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export class CategoriesApi extends BaseApiClient {
  constructor(request: APIRequestContext) {
    super(request);
  }

  list(): Promise<Category[]> {
    return this.send<Category[]>('GET', '/categories');
  }

  async findBySlug(slug: string): Promise<Category | undefined> {
    return (await this.list()).find((category) => category.slug === slug);
  }

  create(adminToken: string, draft: CategoryDraft): Promise<Category> {
    return this.send<Category>('POST', '/categories', { data: draft, headers: bearer(adminToken) });
  }

  /** Slugs survive a rename, so this finds a test's category whatever its name has become. */
  async deleteBySlug(adminToken: string, slug: string): Promise<void> {
    const category = await this.findBySlug(slug);
    if (category) {
      await this.send<void>('DELETE', `/categories/${category.id}`, {
        headers: bearer(adminToken),
        expectedStatus: [204, 404],
      });
    }
  }
}
