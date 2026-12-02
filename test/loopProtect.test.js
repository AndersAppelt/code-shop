import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loopProtect } from '../src/loopProtect.js';
import { danishError } from '../src/errors.js';

// Runs protected code with a fake __loopStop and returns the lines it reported.
function runProtected(code) {
  const stopped = [];
  new Function('__loopStop', loopProtect(code))((line) => stopped.push(line));
  return stopped;
}

test('stops infinite loops of every kind and reports the line', () => {
  assert.deepEqual(runProtected('while (true) {}'), [1]);
  assert.deepEqual(runProtected('\nfor (;;) ;'), [2]);
  assert.deepEqual(runProtected('do {} while (true)'), [1]);
  assert.deepEqual(runProtected('let x = 0;\nwhile (true) x++;'), [2]);
});

test('normal loops still give the right result', () => {
  const code = 'let s = 0; for (let i = 0; i < 10; i++) for (const j of [1, 2]) s += j; outer: while (true) { while (true) break outer; } globalThis.__s = s;';
  new Function('__loopStop', loopProtect(code))(() => {});
  assert.equal(globalThis.__s, 30);
});

test('nested unbraced loops parse and are both protected', () => {
  const out = loopProtect('while (a) while (b) x();');
  assert.equal(out.match(/__loopStop/g).length, 2);
});

test('keeps line numbers', () => {
  const code = 'let a = 1;\nwhile (a) {\n  a--;\n}\nfoo();';
  assert.equal(loopProtect(code).split('\n').length, code.split('\n').length);
});

test('syntax errors throw with a location', () => {
  assert.throws(() => loopProtect('if (x {'), (e) => e.loc.line === 1);
});

test('danish error messages', () => {
  assert.match(danishError('fisk is not defined'), /"fisk" findes ikke/);
  assert.match(danishError("Cannot read properties of null (reading 'style')"), /\.style/);
  assert.equal(danishError('Something odd'), 'Something odd');
});
