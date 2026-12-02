// Step text: blank line = new paragraph, `code` = inline code. Escaped first, so step text can't inject HTML.
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function formatText(text) {
  return text.split(/\n\s*\n/)
    .map((p) => `<p>${escape(p.trim()).replace(/`([^`]+)`/g, '<code>$1</code>')}</p>`)
    .join('');
}

// --- Læs op (Danish speech) ---
let danishVoice = null;

function findVoice() {
  danishVoice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('da')) || null;
  document.body.classList.toggle('has-voice', Boolean(danishVoice));
}

if ('speechSynthesis' in window) {
  findVoice();
  speechSynthesis.addEventListener('voiceschanged', findVoice);
}

// Toggles: a second click stops the reading.
export function readAloud(text) {
  if (!danishVoice) return;
  if (speechSynthesis.speaking) return speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/`/g, ''));
  u.voice = danishVoice;
  u.lang = danishVoice.lang;
  u.rate = 0.95;
  speechSynthesis.speak(u);
}

export const stopReading = () => 'speechSynthesis' in window && speechSynthesis.cancel();
