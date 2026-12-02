// The game engine lives in a <script> in the (hidden) HTML tab. The kid's commands only fill a queue;
// when the page has loaded, the pirate walks the queue step by step so the kid can follow their own program.
// Maps: "." land, "~" water, "P" start, "X" treasure. Directions: 0 right, 1 down, 2 left, 3 up.
const engine = `<script>
let fundet = false;
let brugteGentag = false;

(function () {
  const baner = {
    1: { retning: 0, kort: [
      "~~~~~~~~",
      "~~~~~~~~",
      "~P....X~",
      "~~~~~~~~",
      "~~~~~~~~",
    ] },
    2: { retning: 0, kort: [
      "~~~~~~~~",
      "~~~~X~~~",
      "~~~~.~~~",
      "~~~~.~~~",
      "~P...~~~",
      "~~~~~~~~",
    ] },
    3: { retning: 0, kort: [
      "~~~~~~~~",
      "~~~~~X~~",
      "~~~~..~~",
      "~~~..~~~",
      "~~..~~~~",
      "~P.~~~~~",
    ] },
    4: { retning: 0, kort: [
      "P..~~~~~",
      "~~...~~~",
      "~~~~...~",
      "~~~~~~..",
      "~~~~~~~.",
      "~~~~~~~X",
    ] },
    5: { retning: 0, kort: [
      "P......~",
      "~~~~~~.~",
      ".......~",
      ".~~~~~~~",
      ".......~",
      "~~~~~~.~",
      ".......~",
      ".~~~~~~~",
      "......X~",
    ] },
  };

  const kø = [];
  const tilføj = function (kommando) {
    if (kø.length > 1000) throw new Error("Piraten har fået over 1000 kommandoer. Det er for mange!");
    kø.push(kommando);
  };

  window.gåFrem = function (antal) {
    if (antal === undefined) antal = 1;
    if (typeof antal !== "number") throw new Error("gåFrem skal have et tal, fx gåFrem(3)");
    for (let i = 0; i < antal; i++) tilføj("frem");
  };
  window.drejHøjre = function () { tilføj("højre"); };
  window.drejVenstre = function () { tilføj("venstre"); };
  window.gentag = function (antal, kommandoer) {
    if (typeof antal !== "number" || typeof kommandoer !== "function") {
      throw new Error("gentag skal have et tal og en function, fx gentag(3, function () { gåFrem(); });");
    }
    brugteGentag = true;
    for (let i = 0; i < antal; i++) kommandoer();
  };

  const lærred = document.getElementById("kort");
  const pensel = lærred.getContext("2d");
  const besked = function (tekst) { document.getElementById("besked").textContent = tekst; };

  function vælgBane() {
    const nr = typeof bane === "undefined" ? 1 : bane;
    if (nr === "egen") {
      const ok = typeof egenBane !== "undefined" && Array.isArray(egenBane) && egenBane.join("").includes("P") && egenBane.join("").includes("X");
      if (!ok) return besked("egenBane skal være en liste af tekster med et P (start) og et X (skat).");
      return { navn: "Din egen bane", retning: 0, kort: egenBane };
    }
    if (!baner[nr]) return besked("Der findes ingen bane " + nr + ". Vælg et tal fra 1 til 5.");
    return { navn: "Bane " + nr, retning: baner[nr].retning, kort: baner[nr].kort };
  }

  addEventListener("load", function () {
    const valgt = vælgBane();
    if (!valgt) return;
    const kort = valgt.kort;
    const rækker = kort.length;
    const kolonner = Math.max.apply(null, kort.map(function (r) { return r.length; }));
    const felt = Math.min(60, Math.floor(420 / rækker));
    lærred.width = kolonner * felt;
    lærred.height = rækker * felt;
    document.getElementById("overskrift").textContent = valgt.navn;

    let x = 0, y = 0, retning = valgt.retning;
    kort.forEach(function (række, r) {
      if (række.indexOf("P") >= 0) { x = række.indexOf("P"); y = r; }
    });
    const terræn = function (fx, fy) { return (kort[fy] || "")[fx] || "~"; };

    function tegn() {
      for (let r = 0; r < rækker; r++) {
        for (let k = 0; k < kolonner; k++) {
          pensel.fillStyle = terræn(k, r) === "~" ? "#48cae4" : "#e9c46a";
          pensel.fillRect(k * felt, r * felt, felt, felt);
          pensel.strokeStyle = "rgba(0, 0, 0, 0.12)";
          pensel.strokeRect(k * felt, r * felt, felt, felt);
        }
      }
      pensel.textAlign = "center";
      pensel.textBaseline = "middle";
      pensel.font = Math.floor(felt * 0.6) + "px sans-serif";
      kort.forEach(function (række, r) {
        const k = række.indexOf("X");
        if (k >= 0 && !(fundet && k === x && r === y)) pensel.fillText("💰", k * felt + felt / 2, r * felt + felt / 2);
      });
      const cx = x * felt + felt / 2, cy = y * felt + felt / 2;
      pensel.fillText(fundet ? "🥳" : "🦜", cx, cy);
      // An arrow shows which way the pirate is facing.
      const dx = [1, 0, -1, 0][retning], dy = [0, 1, 0, -1][retning];
      const sx = cx + dx * felt * 0.42, sy = cy + dy * felt * 0.42;
      pensel.fillStyle = "#d62828";
      pensel.beginPath();
      pensel.moveTo(sx + dx * 8, sy + dy * 8);
      pensel.lineTo(sx - dy * 7, sy + dx * 7);
      pensel.lineTo(sx + dy * 7, sy - dx * 7);
      pensel.fill();
    }

    tegn();
    if (!kø.length) return besked("Skriv kommandoer til piraten, og tryk ▶ Kør.");
    besked("Piraten går …");

    let i = 0;
    const ur = setInterval(function () {
      const kommando = kø[i++];
      if (kommando === "højre") retning = (retning + 1) % 4;
      if (kommando === "venstre") retning = (retning + 3) % 4;
      if (kommando === "frem") {
        x += [1, 0, -1, 0][retning];
        y += [0, 1, 0, -1][retning];
        if (terræn(x, y) === "~") {
          clearInterval(ur);
          tegn();
          return besked("Plask! 🌊 Piraten gik ud i vandet. Prøv igen!");
        }
        if (terræn(x, y) === "X") fundet = true;
      }
      tegn();
      if (fundet) { clearInterval(ur); return besked("🎉 Du fandt skatten!"); }
      if (i >= kø.length) { clearInterval(ur); besked("Piraten stoppede, men skatten er ikke her. Prøv igen!"); }
    }, 400);
  });
})();
</script>`;

export default {
  id: 'skattekortet',
  title: 'Skattekortet',
  description: 'Styr piraten hen til skatten med kommandoer. Lær rækkefølge og gentagelser, ligesom i Scratch, bare med rigtig kode.',
  level: 1,
  tabs: ['js'],
  steps: [
    {
      title: 'Find skatten',
      text: `Piraten 🦜 skal hen til skatten 💰. Den røde pil viser, hvilken vej piraten kigger.

\`gåFrem(2)\` betyder: gå 2 felter frem. Skift tallet, så piraten lander præcis på skatten, og tryk ▶ Kør.`,
      hint: 'gåFrem(5);',
      check: () => fundet && bane === 1,
    },
    {
      title: 'Drej',
      text: `Skift \`bane = 1\` til \`bane = 2\`, og tryk ▶ Kør for at se den nye bane.

Nu skal piraten dreje. Du har to nye kommandoer: \`drejHøjre()\` og \`drejVenstre()\`. Piraten drejer, som om du selv stod og kiggede i pilens retning.

Skriv én kommando på hver linje.`,
      hint: `gåFrem(3);
drejVenstre();
gåFrem(3);`,
      check: () => fundet && bane === 2,
    },
    {
      title: 'Trappen',
      text: 'Prøv \`bane = 3\`. Piraten skal op ad en trappe. Skriv alle de kommandoer, der skal til.',
      hint: `gåFrem();
drejVenstre();
gåFrem();
drejHøjre();
gåFrem();
drejVenstre();
…`,
      check: () => fundet && bane === 3,
    },
    {
      title: 'Gentag',
      text: `Det var mange linjer! Så du, at de samme fire kommandoer kom igen og igen?

Med \`gentag\` kan du sige: "gør det her 4 gange". Det du vil gentage, skal stå mellem \`{\` og \`}\`. Løs bane 3 igen, men brug \`gentag\`.`,
      hint: `gentag(4, function () {
  gåFrem();
  drejVenstre();
  gåFrem();
  drejHøjre();
});`,
      check: () => fundet && bane === 3 && brugteGentag,
    },
    {
      title: 'Lange trin',
      text: `Bane 4 har lange trin. Find ud af, hvad der gentager sig, og brug \`gentag\`.

Pas på: til sidst skal piraten gøre noget andet end det, der gentages. De kommandoer kan du skrive under din \`gentag\`.`,
      hint: `gentag(3, function () {
  gåFrem(2);
  drejHøjre();
  gåFrem(1);
  drejVenstre();
});
gåFrem(1);
…`,
      check: () => fundet && bane === 4 && brugteGentag,
    },
    {
      title: 'Slangen',
      text: `Bane 5 er den sværeste. Piraten skal snige sig frem og tilbage.

Tip: Find det stykke, der gentager sig. Det er længere end før, og det har både højre og venstre i sig.`,
      hint: `gentag(2, function () {
  gåFrem(6);
  drejHøjre();
  gåFrem(2);
  drejHøjre();
  // … og hvad så?
});`,
      check: () => fundet && bane === 5 && brugteGentag,
    },
    {
      title: 'Lav din egen bane',
      text: `Nu er det dig, der bestemmer! Lav din egen bane og udfordr din sidemakker.

Skriv \`bane = "egen"\`, og lav en liste med \`egenBane\`. Punktum \`.\` er land, \`~\` er vand, \`P\` er hvor piraten starter, og \`X\` er skatten. Piraten starter altid med at kigge mod højre.

Når du er glad for din bane, så tryk på 🏴‍☠️ Udgiv.`,
      hint: `let bane = "egen";
let egenBane = [
  "P..~~~",
  "~~.~~~",
  "~~...X",
];`,
    },
  ],
  files: {
    html: `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="UTF-8">
  <title>Skattekortet</title>
</head>
<body>
  <h1 id="overskrift">Skattekortet</h1>
  <canvas id="kort" width="480" height="300"></canvas>
  <p id="besked"></p>
  ${engine}
</body>
</html>
`,
    css: `body {
  margin: 0;
  padding: 16px;
  font-family: sans-serif;
  background: #fdf6e3;
  text-align: center;
}

h1 {
  margin: 0 0 12px;
  color: #1d3557;
}

canvas {
  max-width: 100%;
  border: 4px solid #8d5524;
  border-radius: 8px;
}

#besked {
  font-size: 20px;
  font-weight: bold;
  min-height: 1.5em;
}
`,
    js: `// Hvilken bane vil du spille? (1 til 5)
let bane = 1;

// Skriv dine kommandoer til piraten herunder:
gåFrem(2);
`,
  },
};
