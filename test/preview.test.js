import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exportDocument } from '../src/preview.js';

test('exported page links style.css in head and script.js before </body>', () => {
  const out = exportDocument('<html><head><title>x</title></head><body><p>hej</p></body></html>', true);
  assert.match(out, /<head>\s*<link rel="stylesheet" href="style.css"><title>/);
  assert.match(out, /<p>hej<\/p>\s*<script src="script.js"><\/script>\s*<\/body>/);
  assert.doesNotMatch(exportDocument('<p>hej</p>', false), /script/);
});
