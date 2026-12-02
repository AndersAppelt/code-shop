// The drawing tools live in a <script> in the (hidden) HTML tab, so the kid's JS tab only holds drawing commands.
// Every call is recorded in `tegnet`, so step checks can see what was drawn and in which order.
const tools = `<script>
let tegnet = [];
let lærred = document.getElementById("tegning");
let pensel = lærred.getContext("2d");

function cirkel(x, y, størrelse, farve) {
  tegnet.push({ form: "cirkel", x: x, y: y, størrelse: størrelse, farve: farve });
  pensel.fillStyle = farve;
  pensel.beginPath();
  pensel.arc(x, y, størrelse, 0, Math.PI * 2);
  pensel.fill();
}

function firkant(x, y, bredde, højde, farve) {
  tegnet.push({ form: "firkant", x: x, y: y, bredde: bredde, højde: højde, farve: farve });
  pensel.fillStyle = farve;
  pensel.fillRect(x, y, bredde, højde);
}

function trekant(x1, y1, x2, y2, x3, y3, farve) {
  tegnet.push({ form: "trekant", x: x1, y: y1, farve: farve });
  pensel.fillStyle = farve;
  pensel.beginPath();
  pensel.moveTo(x1, y1);
  pensel.lineTo(x2, y2);
  pensel.lineTo(x3, y3);
  pensel.fill();
}

// The grid is drawn on top, after the kid's code has run.
addEventListener("load", function () {
  if (typeof visGitter !== "undefined" && !visGitter) return;
  pensel.strokeStyle = "rgba(0, 0, 0, 0.15)";
  pensel.fillStyle = "rgba(0, 0, 0, 0.55)";
  pensel.font = "11px sans-serif";
  for (let i = 0; i <= 600; i += 50) {
    pensel.beginPath(); pensel.moveTo(i, 0); pensel.lineTo(i, 400); pensel.stroke();
    if (i > 0 && i < 600) pensel.fillText("x " + i, i + 2, 11);
  }
  for (let i = 0; i <= 400; i += 50) {
    pensel.beginPath(); pensel.moveTo(0, i); pensel.lineTo(600, i); pensel.stroke();
    if (i > 0 && i < 400) pensel.fillText("y " + i, 2, i - 3);
  }
});
</script>`;

export default {
  id: 'tegn-piratskib',
  title: 'Tegn et piratskib',
  description: 'Tegn med kode. Lær hvordan computeren finder vej med x og y, og byg din egen tegning.',
  level: 1,
  tabs: ['js'],
  steps: [
    {
      title: 'Se tegningen',
      text: `Tryk ▶ Kør for at se tegningen.

Hver linje i koden tegner én ting. Tallene fortæller, hvor tingen skal være. Det tynde net over tegningen hjælper dig med at se tallene.`,
      check: () => tegnet.length > 0,
    },
    {
      title: 'x og y',
      text: `Alt på tegningen har et sted, der hedder x og y.

\`x\` er hvor langt mod højre. \`y\` er hvor langt nedad. Ja, nedad! På en computer starter y øverst.

Flyt solen op i hjørnet øverst til venstre. Skift de to første tal i linjen med solen. Tryk ▶ Kør for at se, hvor den lander.`,
      hint: 'cirkel(80, 70, 40, "gold");',
      check: () => {
        const sol = tegnet.find((t) => t.form === 'cirkel');
        return sol && sol.x < 200 && sol.y < 150;
      },
    },
    {
      title: 'En større sol',
      text: 'Det tredje tal i solen er dens størrelse. Gør solen meget større.',
      hint: 'cirkel(80, 70, 70, "gold");',
      check: () => tegnet.find((t) => t.form === 'cirkel')?.størrelse >= 60,
    },
    {
      title: 'Mal skibet',
      text: `Det sidste i hver linje er farven. Farver skrives på engelsk mellem anførselstegn " ".

Giv skibet en ny farve. Prøv fx \`"black"\`, \`"darkred"\` eller \`"purple"\`.`,
      hint: 'firkant(200, 250, 200, 50, "darkred");',
      check: () => {
        const skib = tegnet.filter((t) => t.form === 'firkant')[1];
        return skib && skib.farve !== 'saddlebrown';
      },
    },
    {
      title: 'Hejs flaget',
      text: `Nu skal du skrive din egen linje! Kig efter ✏️ i koden.

Lav en lille firkant øverst på masten som flag. Toppen af masten er ved \`x\` 300 og \`y\` 100.

Tip: Kopier en linje med en firkant, og skift tallene.`,
      hint: 'firkant(305, 100, 45, 30, "black");',
      check: () => tegnet.filter((t) => t.form === 'firkant').slice(3).some((t) => t.x >= 250 && t.x <= 350 && t.y <= 130),
    },
    {
      title: 'Hvad ligger øverst?',
      text: `Computeren tegner linjerne i rækkefølge, oppefra og ned. Det, der tegnes sidst, ligger øverst.

Lav bølger, der ligger foran skibet: tegn nogle blå cirkler nederst ved skibet, i linjer under skibet.`,
      hint: `cirkel(220, 305, 25, "royalblue");
cirkel(270, 305, 25, "royalblue");
cirkel(320, 305, 25, "royalblue");`,
      check: () => {
        const skib = tegnet.indexOf(tegnet.filter((t) => t.form === 'firkant')[1]);
        return skib >= 0 && tegnet.slice(skib + 1).some((t) => t.form === 'cirkel' && t.y >= 280);
      },
    },
    {
      title: 'Gør det til dit eget',
      text: `Nu bestemmer du! Ideer: skyer af flere hvide cirkler, en ø med en palme, måger, en skattekiste eller nattehimmel med måne og stjerner.

Når du er færdig, kan du skjule nettet ved at skrive \`false\` i stedet for \`true\` ved \`visGitter\`. Tryk så på 🏴‍☠️ Udgiv.`,
    },
  ],
  files: {
    html: `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="UTF-8">
  <title>Mit piratskib</title>
</head>
<body>
  <canvas id="tegning" width="600" height="400"></canvas>
  ${tools}
</body>
</html>
`,
    css: `body {
  margin: 0;
  padding: 16px;
  background: #fdf6e3;
  text-align: center;
}

canvas {
  max-width: 100%;
  background: #bde4f4;
  border: 4px solid #1d3557;
  border-radius: 8px;
}
`,
    js: `// 🎨 Din tegning. Hver linje tegner én ting.
let visGitter = «true»;

firkant(«0», «300», «600», «100», «"royalblue"»);
cirkel(«500», «80», «40», «"gold"»);
firkant(«200», «250», «200», «50», «"saddlebrown"»);
firkant(«295», «100», «10», «150», «"sienna"»);
trekant(«305», «110», «305», «230», «400», «230», «"white"»);
«
// ✏️ Skriv dine egne linjer herunder:

»
`,
  },
};
