import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { EditorState } from '@codemirror/state';
import { parseMarkers, lockExtension } from '../src/locks.js';
import { loopProtect } from '../src/loopProtect.js';

test('parseMarkers strips « » and records regions', () => {
  assert.deepEqual(parseMarkers('let a = «4»;\nlet b = «"x"»;'), { doc: 'let a = 4;\nlet b = "x";', regions: [[8, 9], [19, 22]] });
  assert.deepEqual(parseMarkers('no markers'), { doc: 'no markers', regions: null });
});

test('locked files only accept edits inside regions, and emptied regions stay editable', () => {
  const { doc, regions } = parseMarkers('let fart = «4»;');
  const lock = lockExtension(regions);
  let state = EditorState.create({ doc, extensions: lock.extension });
  const edit = (from, to, insert) => { state = state.update({ changes: { from, to, insert } }).state; return state.doc.toString(); };

  assert.equal(edit(0, 3, 'var'), 'let fart = 4;', 'outside the region is blocked');
  assert.equal(edit(11, 12, ''), 'let fart = ;', 'region can be emptied');
  assert.equal(edit(11, 11, '10'), 'let fart = 10;', 'and typed into again');
  assert.equal(edit(13, 13, '0'), 'let fart = 100;', 'typing at the region end grows it');
  assert.deepEqual(lock.regionsOf(state), [[11, 14]]);
});

test('every project is valid', async () => {
  const ids = new Set();
  for (const file of readdirSync('src/projects').filter((f) => f !== 'index.js')) {
    const p = (await import(`../src/projects/${file}`)).default;
    assert.ok(!ids.has(p.id), `duplicate id ${p.id}`);
    ids.add(p.id);
    assert.ok([1, 2, 3].includes(p.level) && p.title && p.tabs.length, file);
    for (const s of p.steps) {
      assert.ok(s.title && s.text, `${file}: step without title/text`);
      if (s.check) new Function(`return (${String(s.check)})`); // must survive being sent to the page as text
    }
    loopProtect(parseMarkers(p.files.js || '').doc); // starter JS must parse
    for (const [, script] of p.files.html.matchAll(/<script>([\s\S]*?)<\/script>/g)) loopProtect(script); // and hidden engines too
  }
});
