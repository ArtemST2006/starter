import type { MessageInputType } from './schema';

export type ParseResult =
  | { ok: true; value: MessageInputType }
  | { ok: false; error: string };

/**
 * TODO 2 (5–10 минут). MessageInput.safeParse — по аналогии с parsePost.
 * Тесты: lib/message-input.test.ts.
 */
export function parseMessage(_raw: unknown): ParseResult {
  return { ok: false, error: 'not implemented' };
}
