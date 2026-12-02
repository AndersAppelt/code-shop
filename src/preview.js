import { loopProtect } from './loopProtect.js';
import { danishError } from './errors.js';

// Runs inside the preview iframe: forwards console output, errors and stopped loops to the editor.
const HARNESS = `<script>(() => {
  const send = (msg) => parent.postMessage(msg, '*');
  const fmt = (v) => { if (typeof v === 'string') return v; try { return JSON.stringify(v) ?? String(v); } catch { return String(v); } };
  for (const level of ['log', 'info', 'warn', 'error']) {
    const orig = console[level];
    console[level] = (...args) => { send({ type: 'console', level, text: args.map(fmt).join(' ') }); orig.apply(console, args); };
  }
  const lineOf = (err) => { const m = String(err && err.stack).match(/kode\\.js:(\\d+)/); return m ? +m[1] : null; };
  addEventListener('error', (e) => send({ type: 'error', message: e.error ? e.error.message : e.message, line: lineOf(e.error) }));
  addEventListener('unhandledrejection', (e) => send({ type: 'error', message: e.reason && e.reason.message || String(e.reason), line: lineOf(e.reason) }));
  window.__loopStop = (line) => send({ type: 'loop', line });
  // An srcdoc page resolves "#links" against the editor's URL, so do in-page jumps ourselves.
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    e.preventDefault();
    location.hash = a.getAttribute('href');
  });
  // Step checks from the guide. Indirect eval runs in global scope, so checks can read the kid's top-level let/const.
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || e.data.type !== 'check') return;
    let ok = false;
    try { ok = Boolean((0, eval)('(' + e.data.src + ')')()); } catch {}
    send({ type: 'checked', step: e.data.step, ok });
  });
})();</script>`;

// Returns { code } ready to run, or { error: { message, line } } for a syntax error.
export function protectJs(js) {
  try {
    return { code: loopProtect(js) };
  } catch (err) {
    if (!err.loc) throw err;
    return { error: { message: danishError(err.message, { atEnd: err.pos >= js.trimEnd().length }), line: err.loc.line } };
  }
}

// Inline <script> tags in the HTML tab get loop protection too; if they don't parse, the browser reports it.
// shortcut: errors from HTML-tab scripts show without a line number; map document lines if kids use inline scripts a lot.
function protectInlineScripts(html) {
  return html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (all, attrs, body) => {
    if (/\bsrc\s*=/i.test(attrs) || !body.trim()) return all;
    const r = protectJs(body);
    return r.code ? `<script${attrs}>${r.code}</script>` : all;
  });
}

const noClose = (s, tag) => s.replace(new RegExp(`</${tag}`, 'gi'), `<\\/${tag}`);

// Puts `head` right after <head> (or at the top) and `end` right before </body> (or at the end).
function inject(html, head, end) {
  const doc = /<head[^>]*>/i.test(html)
    ? html.replace(/<head[^>]*>/i, (m) => m + head)
    : html.replace(/^(\s*<!doctype[^>]*>)?/i, (m) => m + head);
  const bodyEnd = doc.toLowerCase().lastIndexOf('</body>');
  return bodyEnd === -1 ? doc + end : doc.slice(0, bodyEnd) + end + doc.slice(bodyEnd);
}

export function buildDocument(html, css, code) {
  const script = code ? `<script>${noClose(code, 'script')}\n//# sourceURL=kode.js\n</script>` : '';
  return inject(protectInlineScripts(html), `${HARNESS}<style>${noClose(css, 'style')}</style>`, script);
}

// The published version: plain files, no harness and no loop protection.
export function exportDocument(html, hasJs) {
  return inject(html, '\n  <link rel="stylesheet" href="style.css">', hasJs ? '  <script src="script.js"></script>\n' : '');
}
