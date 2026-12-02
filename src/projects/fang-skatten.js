export default {
  id: 'fang-skatten',
  title: 'Fang skatten',
  description: 'Et færdigt spil, som du gør til dit eget. Skift farver, figurer og fart.',
  level: 1,
  tabs: ['js'],
  steps: [
    {
      title: 'Start spillet',
      text: `Her er et spil, der næsten er færdigt. Tryk på den grønne knap ▶ Kør for at starte det.

Klik på spillet og brug piletasterne til at flytte papegøjen hen til skatten.`,
      check: () => typeof point === 'number',
    },
    {
      title: 'Giv spillet et navn',
      text: `Øverst i koden står der \`titel\`. Skift teksten mellem anførselstegnene " " til dit eget navn på spillet.

Tryk ▶ Kør for at se ændringen.`,
      hint: 'let titel = "Pippis skattejagt";',
      check: () => titel.trim() !== '' && titel !== 'Fang skatten!',
    },
    {
      title: 'Vælg din figur',
      text: `\`spiller\` er den figur, du styrer. Skift 🦜 ud med en anden emoji.

På en Chromebook kan du finde emojis ved at trykke på søgetasten og Shift og mellemrum samtidig. Du kan også kopiere en fra en side med emojis.`,
      hint: 'let spiller = "🐙";',
      check: () => spiller !== '🦜',
    },
    {
      title: 'Skift baggrundsfarven',
      text: `\`baggrund\` er farven bag spillet. Prøv en farve på engelsk, fx \`"pink"\`, \`"gold"\` eller \`"lightgreen"\`.`,
      hint: 'let baggrund = "lightgreen";',
      check: () => baggrund !== '#7ec8e3',
    },
    {
      title: 'Hurtigere eller langsommere',
      text: `\`fart\` bestemmer, hvor hurtigt din figur bevæger sig. Det er et tal, så der skal ikke være anførselstegn om det.

Prøv et stort tal og et lille tal. Hvad er sjovest?`,
      hint: 'let fart = 8;',
      check: () => typeof fart === 'number' && fart !== 4,
    },
    {
      title: 'Fang 5 skatte',
      text: 'Kan du fange 5 skatte? Husk at klikke på spillet først, så piletasterne virker.',
      check: () => point >= 5,
    },
    {
      title: 'Gør det til dit eget',
      text: `Nu bestemmer du! Skift skatten, prøv nye farver eller skru op for farten.

Når du er glad for dit spil, så tryk på 🏴‍☠️ Udgiv.`,
    },
  ],
  files: {
    html: `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="UTF-8">
  <title>Fang skatten</title>
</head>
<body>
  <h1 id="overskrift"></h1>
  <canvas id="spil" width="480" height="320"></canvas>
  <p>Klik på spillet og brug piletasterne.</p>
</body>
</html>
`,
    css: `body {
  font-family: sans-serif;
  text-align: center;
  background: #fdf6e3;
}

canvas {
  max-width: 100%;
  border: 4px solid #1d3557;
  border-radius: 8px;
}
`,
    js: `// 🎨 Det her må du gerne ændre:
let titel = «"Fang skatten!"»;
let spiller = «"🦜"»;
let skat = «"💰"»;
let baggrund = «"#7ec8e3"»;
let fart = «4»;

// 🔒 Herunder er selve spillet. Det lærer du at lave senere!
document.getElementById("overskrift").textContent = titel;
const lærred = document.getElementById("spil");
const pensel = lærred.getContext("2d");
let x = 240;
let y = 160;
let skatX = 0;
let skatY = 0;
let point = 0;
const taster = {};

addEventListener("keydown", function (e) {
  taster[e.key] = true;
  if (e.key.startsWith("Arrow")) e.preventDefault();
});
addEventListener("keyup", function (e) {
  taster[e.key] = false;
});

function flytSkat() {
  skatX = 30 + Math.random() * 420;
  skatY = 60 + Math.random() * 230;
}

function spil() {
  if (taster.ArrowLeft) x = x - fart;
  if (taster.ArrowRight) x = x + fart;
  if (taster.ArrowUp) y = y - fart;
  if (taster.ArrowDown) y = y + fart;
  x = Math.max(20, Math.min(460, x));
  y = Math.max(20, Math.min(300, y));

  if (Math.hypot(x - skatX, y - skatY) < 35) {
    point = point + 1;
    flytSkat();
  }

  pensel.fillStyle = baggrund;
  pensel.fillRect(0, 0, 480, 320);
  pensel.font = "40px sans-serif";
  pensel.textAlign = "center";
  pensel.textBaseline = "middle";
  pensel.fillText(skat, skatX, skatY);
  pensel.fillText(spiller, x, y);
  pensel.fillStyle = "black";
  pensel.font = "bold 20px sans-serif";
  pensel.textAlign = "left";
  pensel.fillText("Point: " + point, 12, 20);

  requestAnimationFrame(spil);
}

flytSkat();
spil();
`,
  },
};
