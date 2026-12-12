/**
 * TODO 3 (5–10 минут). Кадр SSE: "data: " + JSON.stringify(payload) + "\n\n".
 * Тесты: lib/sse.test.ts.
 */
export function formatSse(_payload: unknown): string {
  return '';
}

export const SSE_HEADERS = {
  'Content-Type': 'text/event-stream',
  'Cache-Control': 'no-cache, no-transform',
  Connection: 'keep-alive',
} as const;
