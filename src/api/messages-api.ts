import type { APIRequestContext } from '@playwright/test';
import type { MessageDraft } from '@data/builders';
import { BaseApiClient } from './base-api-client';
import { bearer } from './bearer';

export interface ContactMessage {
  id: string;
  status: string;
  replies?: { message: string }[];
}

export class MessagesApi extends BaseApiClient {
  constructor(request: APIRequestContext) {
    super(request);
  }

  /** Sends a message as an anonymous visitor, the same call the contact form makes. */
  submit(draft: MessageDraft): Promise<ContactMessage> {
    return this.send<ContactMessage>('POST', '/messages', { data: draft });
  }

  get(adminToken: string, id: string): Promise<ContactMessage> {
    return this.send<ContactMessage>('GET', `/messages/${id}`, { headers: bearer(adminToken) });
  }
}
