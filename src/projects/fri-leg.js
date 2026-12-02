export default {
  id: 'fri-leg',
  title: 'Frit værksted',
  description: 'Ingen opgaver. Byg lige hvad du vil med HTML, CSS og JavaScript.',
  level: 3,
  tabs: ['html', 'css', 'js'],
  steps: [],
  files: {
    html: `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="UTF-8">
  <title>Min side</title>
</head>
<body>
  <h1>Ahoj, pirat!</h1>
  <p>Klik på knappen og se hvad der sker.</p>
  <button id="knap">Klik mig</button>
  <p id="tæller">Du har klikket 0 gange.</p>
</body>
</html>
`,
    css: `body {
  font-family: sans-serif;
  background: #fdf6e3;
  text-align: center;
  padding: 40px;
}

h1 {
  color: #1d3557;
}

button {
  font-size: 20px;
  padding: 10px 20px;
  cursor: pointer;
}
`,
    js: `let klik = 0;
const knap = document.getElementById("knap");
const tæller = document.getElementById("tæller");

knap.addEventListener("click", function () {
  klik = klik + 1;
  tæller.textContent = "Du har klikket " + klik + " gange.";
  console.log("Klik nummer", klik);
});
`,
  },
};
