import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatSse } from './sse';

test('формирует SSE-кадр с data и пустой строкой', () => {
  assert.equal(formatSse({ type: 'ready' }), 'data: {"type":"ready"}\n\n');
});

test('сериализует вложенные данные', () => {
  const frame = formatSse({ type: 'message', author: 'A', text: 'hi' });
  assert.ok(frame.startsWith('data: {'));
  assert.ok(frame.endsWith('\n\n'));
  assert.deepEqual(JSON.parse(frame.slice(6, -2)), { type: 'message', author: 'A', text: 'hi' });
});
