import type { APIRequestContext } from '@playwright/test';
import { BaseApiClient } from './base-api-client';
import { bearer } from './bearer';

export interface WriteRequest {
  /** Leave out to call as an anonymous visitor. */
  token?: string;
  data?: unknown;
}

/** Probes which HTTP status an endpoint returns for a given caller, for access-control tests. */
export class AccessApi extends BaseApiClient {
  constructor(request: APIRequestContext) {
    super(request);
  }

  /** GET status for a path; pass no token to call as an anonymous visitor. */
  async statusFor(path: string, token?: string): Promise<number> {
    const response = await this.request.get(path, { headers: token ? bearer(token) : undefined });
    return response.status();
  }

  /** Status of a call that tries to change something. It does not throw, so a refusal can be asserted. */
  async writeStatus(
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    { token, data }: WriteRequest = {},
  ): Promise<number> {
    const response = await this.request.fetch(path, {
      method,
      data,
      headers: token ? bearer(token) : undefined,
    });
    return response.status();
  }
}
