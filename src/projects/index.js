// Every .js file in this folder is a project. Its default export looks like:
// {
//   id: 'unique-id',                 // also the save key, so never rename it once kids use it
//   title, description, level: 1–3,
//   tabs: ['html', 'css', 'js'],     // which files the kid can see
//   files: { html, css, js },        // starter code; «marked» parts are the only editable bits
//   steps: [{
//     title, text,                   // text: blank line = new paragraph, `code` = code
//     hint,                          // optional code shown under "Vis hjælp"
//     check: () => ...,              // optional, runs inside the kid's page; may read their let/const
//     code: (files) => ...,          // optional, runs on the code text { html, css, js }
//   }],                              // a step with neither check is a free step
// }
const modules = import.meta.glob(['./*.js', '!./index.js'], { eager: true });

export const projects = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title, 'da'));

export const levels = {
  1: '⭐ Lille pirat · 7–9 år',
  2: '⭐⭐ Pirat · 10–13 år',
  3: '⭐⭐⭐ Kaptajn · 14–17 år',
};
