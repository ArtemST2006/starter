import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseMessage } from './message-input';

test('принимает сообщение', () => {
  const result = parseMessage({ author: 'Аня', text: 'Привет' });
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value.text, 'Привет');
});

test('отклоняет пустые author/text', () => {
  assert.equal(parseMessage({ author: '', text: 'x' }).ok, false);
  assert.equal(parseMessage({ author: 'A', text: '   ' }).ok, false);
});

test('ограничивает длину текста', () => {
  assert.equal(parseMessage({ author: 'A', text: 'x'.repeat(2001) }).ok, false);
});
