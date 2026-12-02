export default {
  id: 'min-side',
  title: 'Min første hjemmeside',
  description: 'Lav en side om dig selv med HTML og CSS. Overskrift, tekst, liste og farver.',
  level: 2,
  tabs: ['html', 'css'],
  steps: [
    {
      title: 'Din overskrift',
      text: `HTML er bygget af tags. \`<h1>\` er en stor overskrift, og \`</h1>\` slutter den.

Skift teksten mellem \`<h1>\` og \`</h1>\` til dit kaldenavn. Se hvordan siden ændrer sig med det samme.`,
      hint: '<h1>Kaptajn Kat</h1>',
      check: () => {
        const h1 = document.querySelector('h1');
        return h1 && h1.textContent.trim() !== '' && h1.textContent.trim() !== 'Skriv dit navn her';
      },
    },
    {
      title: 'Fortæl om dig selv',
      text: `\`<p>\` betyder afsnit (paragraph på engelsk). Lav et afsnit under overskriften, hvor du fortæller lidt om dig selv.

Det skal ikke være dit rigtige navn eller hvor du bor, for siden kan blive lagt på internettet.`,
      hint: '<p>Jeg elsker katte og fodbold, og jeg er god til at bygge i Minecraft.</p>',
      check: () => [...document.querySelectorAll('p')].some((p) => p.textContent.trim().length >= 15),
    },
    {
      title: 'Lav en liste',
      text: `Lav en liste med mindst 3 ting, du godt kan lide.

\`<ul>\` er selve listen. Hver ting i listen står i et \`<li>\`.`,
      hint: `<ul>
  <li>Pizza</li>
  <li>Katte</li>
  <li>Svømning</li>
</ul>`,
      check: () => document.querySelectorAll('ul li, ol li').length >= 3,
    },
    {
      title: 'Farv baggrunden',
      text: `Nu skal vi over i CSS-fanen. CSS bestemmer, hvordan siden ser ud.

Find \`body\` og skift \`background\` til en anden farve. Du kan skrive farver på engelsk som \`gold\` eller som kode som \`#ffcc00\`.`,
      hint: `body {
  background: lightblue;
}`,
      check: () => getComputedStyle(document.body).backgroundColor !== 'rgb(255, 255, 255)',
    },
    {
      title: 'Farv overskriften',
      text: `Lav en ny regel i CSS for \`h1\`, og giv overskriften en farve med \`color\`.`,
      hint: `h1 {
  color: darkblue;
}`,
      check: () => {
        const h1 = document.querySelector('h1');
        return h1 && getComputedStyle(h1).color !== 'rgb(0, 0, 0)';
      },
    },
    {
      title: 'Gør den til din egen',
      text: `Nu bestemmer du! Ideer: skift skrifttype med \`font-family\`, lav en ramme med \`border\`, eller centrer teksten med \`text-align: center\`.

Når du er glad for din side, så tryk på 🏴‍☠️ Udgiv.`,
    },
  ],
  files: {
    html: `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="UTF-8">
  <title>Min side</title>
</head>
<body>
  <h1>Skriv dit navn her</h1>

</body>
</html>
`,
    css: `body {
  font-family: sans-serif;
  background: white;
  padding: 20px;
}
`,
    js: '',
  },
};
