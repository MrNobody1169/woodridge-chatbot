import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCustomSourcesForPrompt } from './customSources.js';

test('formatCustomSourcesForPrompt returns empty string when no sources', () => {
  assert.equal(formatCustomSourcesForPrompt([]), '');
  assert.equal(formatCustomSourcesForPrompt(null), '');
});

test('formatCustomSourcesForPrompt includes staff source content', () => {
  const block = formatCustomSourcesForPrompt([
    {
      id: '1',
      title: 'Open Day update',
      type: 'text',
      body: 'Open morning on 14 March at 09:00.',
      sourceUrl: null,
      active: true,
      createdAt: '2026-06-09T00:00:00.000Z',
      updatedAt: '2026-06-09T00:00:00.000Z',
    },
  ]);

  assert.match(block, /CUSTOM SOURCES/);
  assert.match(block, /Open Day update/);
  assert.match(block, /14 March/);
});
