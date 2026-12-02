export default {
  id: 'klik-spillet',
  title: 'Klik-spillet',
  description: 'Byg et reaktionsspil fra bunden: en knap der flygter, point og et ur der tæller ned.',
  level: 3,
  tabs: ['html', 'css', 'js'],
  steps: [
    {
      title: 'Lav målet',
      text: `Spillet går ud på at klikke på en knap, der hele tiden flytter sig.

Lav en \`<button>\` i HTML med \`id="mål"\`. Lav også et \`<p>\` med \`id="point"\`, hvor pointene skal stå.`,
      hint: `<p id="point">Point: 0</p>
<button id="mål">Klik!</button>`,
      check: () => document.getElementById('mål')?.tagName === 'BUTTON' && document.getElementById('point'),
    },
    {
      title: 'Tæl point',
      text: `Gå til JavaScript-fanen. Lav en variabel \`point\`, find knappen med \`document.getElementById\`, og læg 1 til \`point\`, hver gang der bliver klikket.

Skriv også pointene ud i dit \`<p id="point">\`. Tryk ▶ Kør og klik på knappen et par gange.`,
      hint: `let point = 0;
const mål = document.getElementById("mål");
const pointTekst = document.getElementById("point");

mål.addEventListener("click", function () {
  point = point + 1;
  pointTekst.textContent = "Point: " + point;
});`,
      code: (f) => /addEventListener/.test(f.js),
      check: () => point > 0 && document.getElementById('point').textContent.includes(String(point)),
    },
    {
      title: 'Få knappen til at flygte',
      text: `Giv knappen \`position: absolute\` i CSS. Så kan du flytte den rundt med \`style.left\` og \`style.top\` i JavaScript.

Brug \`Math.random()\` til at finde et tilfældigt sted, hver gang der klikkes. \`Math.random()\` giver et tal mellem 0 og 1.`,
      hint: `// CSS:  #mål { position: absolute; }

// JavaScript, inde i din click-funktion:
mål.style.left = Math.random() * (innerWidth - 100) + "px";
mål.style.top = Math.random() * (innerHeight - 50) + "px";`,
      code: (f) => /Math\.random/.test(f.js),
      check: () => getComputedStyle(document.getElementById('mål')).position === 'absolute',
    },
    {
      title: 'Et ur der tæller ned',
      text: `Et spil skal have en slutning. Lav en variabel \`tid\`, der starter på 10, og brug \`setInterval\` til at trække 1 fra hvert sekund.

Når \`tid\` når 0, skal spillet stoppe. Fx kan du skjule knappen og skrive "Tiden er gået!". Vis tiden på siden, så spilleren kan se den.`,
      hint: `let tid = 10;
const ur = setInterval(function () {
  tid = tid - 1;
  document.getElementById("tid").textContent = "Tid: " + tid;
  if (tid === 0) {
    clearInterval(ur);
    mål.hidden = true;
  }
}, 1000);`,
      code: (f) => /setInterval|setTimeout/.test(f.js),
      check: () => typeof tid === 'number' && tid < 10,
    },
    {
      title: 'Gør det til dit eget',
      text: `Nu bestemmer du! Ideer: en highscore, en knap der bliver mindre for hvert point, lyde, en "Spil igen"-knap, eller et helt andet tema.

Når du er glad for dit spil, så tryk på 🏴‍☠️ Udgiv.`,
    },
  ],
  files: {
    html: `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="UTF-8">
  <title>Klik-spillet</title>
</head>
<body>
  <h1>Klik-spillet</h1>

</body>
</html>
`,
    css: `body {
  font-family: sans-serif;
  margin: 0;
  padding: 20px;
  min-height: 100vh;
  box-sizing: border-box;
}
`,
    js: '',
  },
};
