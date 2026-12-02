import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { indentWithTab } from '@codemirror/commands';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { buildDocument, protectJs } from './preview.js';
import { danishError } from './errors.js';
import { parseMarkers, lockExtension } from './locks.js';
import { formatText, readAloud, stopReading } from './guide.js';
import { downloadZip } from './publish.js';
import { projects, levels } from './projects/index.js';

const $ = (sel) => document.querySelector(sel);
const storageKey = (id) => `kodevaerkstedet:v2:${id}`;
const FILES = ['html', 'css', 'js'];

const phrases = EditorState.phrases.of({
  'Find': 'Find', 'Replace': 'Erstat', 'next': 'næste', 'previous': 'forrige', 'all': 'alle',
  'match case': 'store/små bogstaver', 'regexp': 'regulært udtryk', 'by word': 'hele ord',
  'replace': 'erstat', 'replace all': 'erstat alle', 'close': 'luk',
  'Go to line': 'Gå til linje', 'go': 'gå', 'Folded lines': 'Foldede linjer', 'Unfolded lines': 'Udfoldede linjer',
  'folded code': 'foldet kode', 'unfold': 'fold ud',
});

// --- State ---
let project = null;
let step = 0;
let passed = new Set();
let ranJs = null; // the JS text of the last successful run
let ranCode = ''; // its loop-protected version
let saveTimer, renderTimer;
const locks = {}; // file -> lockExtension result, for locked files only

function loadSaved(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(id)));
    if (saved && saved.files && typeof saved.files.html === 'string') return saved;
  } catch {}
  return null;
}

function save() {
  if (!project) return;
  const regions = {};
  for (const name of FILES) if (locks[name]) regions[name] = locks[name].regionsOf(editors[name].state);
  try {
    localStorage.setItem(storageKey(project.id), JSON.stringify({ files: files(), regions, step, passed: [...passed] }));
  } catch {}
}

// --- Editors ---
const langs = { html: html(), css: css(), js: javascript() };
const editors = {};

for (const name of FILES) {
  const host = document.createElement('div');
  host.className = 'editor';
  host.dataset.file = name;
  $('.editors').append(host);
  editors[name] = new EditorView({ parent: host });
}

function makeState(name, doc, regions) {
  locks[name] = regions ? lockExtension(regions) : null;
  return EditorState.create({
    doc,
    extensions: [
      basicSetup,
      langs[name],
      phrases,
      keymap.of([indentWithTab]),
      locks[name] ? locks[name].extension : [],
      EditorView.updateListener.of((u) => u.docChanged && onChange(name)),
    ],
  });
}

const files = () => Object.fromEntries(FILES.map((k) => [k, editors[k].state.doc.toString()]));

function showFile(name) {
  for (const tab of document.querySelectorAll('[role=tab]')) tab.setAttribute('aria-selected', tab.dataset.file === name);
  for (const host of document.querySelectorAll('.editor')) host.hidden = host.dataset.file !== name;
  editors[name].focus();
}

// --- Picker ---
function renderPicker() {
  const picker = $('#picker');
  picker.replaceChildren();
  for (const [level, label] of Object.entries(levels)) {
    const list = projects.filter((p) => p.level === Number(level));
    if (!list.length) continue;
    const group = document.createElement('section');
    group.innerHTML = `<h2>${label}</h2><div class="cards"></div>`;
    for (const p of list) {
      const saved = loadSaved(p.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      card.innerHTML = '<strong></strong><span></span><em></em>';
      card.children[0].textContent = p.title;
      card.children[1].textContent = p.description;
      card.children[2].textContent = !saved ? 'Start' : p.steps.length ? `Fortsæt · trin ${saved.step + 1} af ${p.steps.length}` : 'Fortsæt';
      card.addEventListener('click', () => openProject(p));
      group.querySelector('.cards').append(card);
    }
    picker.append(group);
  }
}

function showPicker() {
  save();
  stopReading();
  project = null;
  document.body.dataset.screen = 'picker';
  $('#title').textContent = '🏴‍☠️ Kodeværkstedet';
  $('#preview').srcdoc = '';
  renderPicker();
}

// --- Project ---
function openProject(p) {
  project = p;
  const saved = loadSaved(p.id);
  for (const name of FILES) {
    const { doc, regions } = parseMarkers(p.files[name] || '');
    const savedRegions = saved?.regions?.[name];
    editors[name].setState(saved ? makeState(name, saved.files[name], regions ? savedRegions || regions : null) : makeState(name, doc, regions));
  }
  step = Math.min(saved?.step ?? 0, Math.max(p.steps.length - 1, 0));
  passed = new Set(saved?.passed ?? []);
  ranJs = null;
  ranCode = '';

  document.body.dataset.screen = 'work';
  $('.work').classList.toggle('no-guide', !p.steps.length);
  $('#title').textContent = p.title;
  for (const tab of document.querySelectorAll('[role=tab]')) tab.hidden = !p.tabs.includes(tab.dataset.file);
  setView(wide.matches ? 'both' : 'code');
  showFile(p.tabs[0]);
  renderStep();
  render();
}

// --- Guide ---
function renderStep() {
  stopReading();
  if (!project.steps.length) return;
  const s = project.steps[step];
  const last = step === project.steps.length - 1;
  $('#step-count').textContent = `Trin ${step + 1} af ${project.steps.length}`;
  $('#dots').replaceChildren(...project.steps.map((_, i) => {
    const li = document.createElement('li');
    li.className = (passed.has(i) ? 'done' : '') + (i === step ? ' current' : '');
    return li;
  }));
  $('#step-title').textContent = s.title;
  $('#step-text').innerHTML = formatText(s.text);
  $('#hint-box').hidden = !s.hint;
  $('#hint-box').open = false;
  $('#hint').textContent = s.hint || '';
  $('#prev').disabled = step === 0;
  $('#next').hidden = last;
  if (!s.check && !s.code) passed.add(step);
  updateStepStatus();
}

function updateStepStatus() {
  const s = project.steps[step];
  const ok = passed.has(step);
  const free = !s.check && !s.code;
  $('#step-status').textContent = free ? 'Det her trin bestemmer du selv.' : ok ? '✅ Godt klaret!' : 'Prøv dig frem …';
  $('#step-status').classList.toggle('ok', ok && !free);
  $('#next').disabled = !ok;
  $('#next').classList.toggle('ready', ok);
  $('#dots').children[step]?.classList.toggle('done', ok);
}

function goToStep(n) {
  step = n;
  renderStep();
  save();
}

function markPassed(n) {
  if (passed.has(n)) return;
  passed.add(n);
  save();
  if (n === step) updateStepStatus();
}

// Checks the current step every second, so steps like "fang 5 skatte" pass while the kid plays.
setInterval(() => {
  if (!project?.steps.length || passed.has(step)) return;
  const s = project.steps[step];
  let codeOk = true;
  try { codeOk = !s.code || Boolean(s.code(files())); } catch { codeOk = false; }
  if (!codeOk) return;
  if (!s.check) return markPassed(step);
  $('#preview').contentWindow?.postMessage({ type: 'check', step, src: String(s.check) }, '*');
}, 1000);

// --- Preview ---
// JS only runs on "Kør". HTML/CSS update live and reuse the JS from the last run.
function render() {
  clearConsole();
  $('#preview').srcdoc = buildDocument(editors.html.state.doc.toString(), editors.css.state.doc.toString(), ranCode);
  updateJsStatus();
}

function run() {
  if (!project) return;
  clearTimeout(saveTimer);
  save(); // save before running, so nothing is lost if the page hangs
  const js = editors.js.state.doc.toString();
  const result = protectJs(js);
  if (result.error) {
    clearConsole();
    log('error', result.error.message, result.error.line);
    return;
  }
  ranJs = js;
  ranCode = result.code;
  if (currentView !== 'code') return render();
  // Chrome paints the iframe blank if it's shown and reloaded in the same frame, so load it one frame later.
  setView('browser');
  requestAnimationFrame(render);
}

function onChange(name) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 300);
  if (name === 'js') return updateJsStatus();
  clearTimeout(renderTimer);
  renderTimer = setTimeout(render, 400);
}

function updateJsStatus() {
  const js = editors.js.state.doc.toString();
  const text = ranJs === null ? 'JavaScript er ikke startet. Tryk ▶ Kør' : ranJs !== js ? 'JavaScript er ændret. Tryk ▶ Kør' : '';
  $('#js-status').textContent = js.trim() ? text : '';
  $('#run').classList.toggle('pending', Boolean(js.trim() && text));
}

// --- Console ---
function clearConsole() {
  $('#console-lines').replaceChildren();
}

function log(level, text, line) {
  const li = document.createElement('li');
  li.className = level;
  if (line) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'line';
    btn.textContent = `Linje ${line}`;
    btn.addEventListener('click', () => goToLine(line));
    li.append(btn, ' ');
  }
  li.append(text);
  $('#console-lines').append(li);
  li.scrollIntoView({ block: 'nearest' });
}

function goToLine(line) {
  if (currentView === 'browser') setView('code');
  showFile('js');
  const view = editors.js;
  const pos = view.state.doc.line(Math.min(line, view.state.doc.lines)).from;
  view.dispatch({ selection: { anchor: pos }, scrollIntoView: true });
  view.focus();
}

addEventListener('message', (e) => {
  if (e.source !== $('#preview').contentWindow) return;
  const msg = e.data || {};
  if (msg.type === 'console') log(msg.level, msg.text);
  if (msg.type === 'error') log('error', danishError(msg.message), msg.line);
  if (msg.type === 'loop') log('error', 'Din løkke kørte i over et sekund og blev stoppet. Kommer den nogensinde ud?', msg.line);
  if (msg.type === 'checked' && msg.ok) markPassed(msg.step);
});

// --- Views ---
let currentView;
const wide = matchMedia('(min-width: 900px)');

function setView(view) {
  if (view === 'both' && !wide.matches) view = 'code';
  currentView = view;
  $('.work').dataset.view = view;
  for (const b of document.querySelectorAll('[data-view]')) b.setAttribute('aria-pressed', b.dataset.view === view);
}

// --- Publish ---
$('#publish').addEventListener('click', () => {
  save();
  $('#publish-dialog').showModal();
});

$('#publish-dialog').addEventListener('close', () => {
  const dialog = $('#publish-dialog');
  const nickname = dialog.querySelector('[name=nickname]').value.trim();
  if (dialog.returnValue === 'ok' && nickname) downloadZip(files(), project, nickname);
});

// --- Wiring ---
wide.addEventListener('change', () => setView(wide.matches ? 'both' : 'code'));
for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => setView(b.dataset.view));
for (const t of document.querySelectorAll('[role=tab]')) t.addEventListener('click', () => showFile(t.dataset.file));
$('#run').addEventListener('click', run);
$('#clear').addEventListener('click', clearConsole);
// Focus the page too, so arrow keys reach games straight away. Esc leaves full screen.
$('#fullscreen').addEventListener('click', () => $('#preview').requestFullscreen().then(() => $('#preview').focus()));
$('#back').addEventListener('click', showPicker);
$('#prev').addEventListener('click', () => goToStep(step - 1));
$('#next').addEventListener('click', () => goToStep(step + 1));
$('#read').addEventListener('click', () => {
  const s = project.steps[step];
  readAloud(`${s.title}. ${s.text}`);
});
$('#reset').addEventListener('click', () => {
  if (!confirm('Vil du starte forfra? Din kode i dette projekt bliver slettet.')) return;
  try { localStorage.removeItem(storageKey(project.id)); } catch {}
  openProject(project);
});
// Capture phase so it wins over the editor's own Ctrl+Enter, and works wherever focus is.
addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopPropagation(); run(); }
}, true);
addEventListener('beforeunload', save);

renderPicker();
