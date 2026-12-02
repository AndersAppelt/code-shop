import { parse } from 'acorn';
import { ancestor } from 'acorn-walk';

const LOOPS = ['WhileStatement', 'DoWhileStatement', 'ForStatement', 'ForInStatement', 'ForOfStatement'];
const MAX_MS = 1000;

// Rewrites every loop so it stops itself after MAX_MS and calls __loopStop(line).
// Inserts no newlines, so line numbers in errors still match the kid's code.
// Throws acorn's SyntaxError (with .loc) when the code doesn't parse.
export function loopProtect(code) {
  const ast = parse(code, { ecmaVersion: 'latest', sourceType: 'script', locations: true });
  const edits = [];
  let id = 0;
  const visit = (node, _state, ancestors) => {
    const n = ++id;
    const s = node.start * 3; // tie-break: the walker is post-order, so order outer-before-inner by source position
    const parent = ancestors[ancestors.length - 2];
    // A labelled loop keeps its label directly in front of it.
    const start = parent?.type === 'LabeledStatement' ? parent.start : node.start;
    const check = `if (Date.now() - __lp${n} > ${MAX_MS}) { __loopStop(${node.loc.start.line}); break; }`;
    edits.push({ pos: start, open: true, seq: s, text: `{ let __lp${n} = Date.now(); ` });
    if (node.body.type === 'BlockStatement') {
      edits.push({ pos: node.body.start + 1, open: true, seq: s + 1, text: ` ${check}` });
    } else {
      edits.push({ pos: node.body.start, open: true, seq: s + 1, text: `{ ${check} ` });
      edits.push({ pos: node.body.end, open: false, seq: 0, text: ' }' });
    }
    edits.push({ pos: node.end, open: false, seq: 0, text: ' }' });
  };
  ancestor(ast, Object.fromEntries(LOOPS.map((t) => [t, visit])));

  // Same position: closing braces first, then openings outer-to-inner.
  edits.sort((a, b) => a.pos - b.pos || a.open - b.open || a.seq - b.seq);
  let out = '';
  let last = 0;
  for (const e of edits) {
    out += code.slice(last, e.pos) + e.text;
    last = e.pos;
  }
  return out + code.slice(last);
}
