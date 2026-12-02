import { zipSync, strToU8 } from 'fflate';
import { exportDocument } from './preview.js';

const slug = (s) => s.toLowerCase()
  .replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pirat';

// Downloads the project as a zip: index.html, style.css, script.js and a note for the teacher.
export function downloadZip(files, project, nickname) {
  const date = new Date().toISOString().slice(0, 10);
  const hasJs = files.js.trim() !== '';
  const zip = {
    'index.html': strToU8(exportDocument(files.html, hasJs)),
    'style.css': strToU8(files.css),
    'om.txt': strToU8(`Kaldenavn: ${nickname}\nProjekt: ${project.title} (${project.id})\nDato: ${date}\n`),
  };
  if (hasJs) zip['script.js'] = strToU8(files.js);
  const blob = new Blob([zipSync(zip)], { type: 'application/zip' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${slug(nickname)}-${project.id}-${date}.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
