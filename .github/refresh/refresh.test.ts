import assert from 'node:assert/strict';
import { test } from 'node:test';
import { doubletakeFiles, lessonsIn, refreshed } from './refresh.ts';

const README = [
  '![Search](https://raw.githubusercontent.com/CasHil/doubletake/6eee87a/docs/images/split.webp)',
  '[test](https://github.com/CasHil/doubletake/blob/main/docs/pages/keep.md) and [again](https://github.com/CasHil/doubletake/blob/main/docs/pages/keep.md)',
  '[Doubletake](https://github.com/CasHil/doubletake) and [Olaf](https://github.com/CasHil/olaf-rs/blob/main/README.md)',
  '253 free lessons for 500 students',
].join('\n');

test('documentation follows the release, pictures follow main, and the number of lessons is counted', () => {
  const next = refreshed(README, { release: 'v0.4.0', lessons: 254 });
  assert.equal(next, README.replace('6eee87a', 'main').replaceAll('doubletake/blob/main', 'doubletake/blob/v0.4.0').replace('253', '254'));
  assert.equal(refreshed(next, { release: 'v0.4.0', lessons: 254 }), next);
});

test('each Doubletake file is looked up once', () => {
  assert.deepEqual(doubletakeFiles(README), ['docs/images/split.webp?ref=6eee87a', 'docs/pages/keep.md?ref=main']);
});

test('only the slides of a lesson count as a lesson', () => {
  assert.equal(lessonsIn(['lessen/B/B1/B1.1-x/slides.md', 'lessen/B/domein.md', 'slidev-brand/template/slides.md']), 1);
});
