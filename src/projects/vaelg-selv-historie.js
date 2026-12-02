// Each chapter is a <section id="...">, each choice an <a href="#...">. The CSS shows only the chapter
// the reader clicked to (:target), or the start chapter when nothing is chosen yet. No JavaScript needed.
export default {
  id: 'vaelg-selv-historie',
  title: 'Vælg-selv-historie',
  description: 'Skriv en historie, hvor læseren selv vælger, hvad der skal ske. Lær hvordan sider og links hænger sammen.',
  level: 1,
  tabs: ['html', 'css'],
  steps: [
    {
      title: 'Prøv historien',
      text: `Her er en lille historie, hvor du selv vælger vejen. Gå over i Browser-visningen, og klik på knapperne i historien.

Prøv begge veje!`,
      check: () => location.hash !== '',
    },
    {
      title: 'Hvordan virker det?',
      text: `Kig på HTML-koden. Hvert kapitel står i et \`<section>\` med et navn: \`id="kisten"\`.

En knap er et link: \`<a href="#kisten">\`. Når man klikker, hopper historien til kapitlet med det navn.

Skriv din egen begyndelse: skift teksten i det første \`<p>\` i kapitlet \`start\`.`,
      check: () => {
        const p = document.querySelector('#start p');
        return p && p.textContent.trim().length >= 20 && !p.textContent.includes('Dit skib lægger til');
      },
    },
    {
      title: 'Skift valgene',
      text: `Teksten mellem \`<a ...>\` og \`</a>\` er det, læseren ser på knappen. \`href\` bestemmer, hvor knappen fører hen.

Skift teksten på de to knapper i kapitlet \`start\`, så de passer til din historie.`,
      check: () => {
        const knapper = [...document.querySelectorAll('#start a')].map((a) => a.textContent.trim());
        return knapper.length >= 2 && !knapper.includes('Åbn kisten') && !knapper.includes('Gå ind i junglen');
      },
    },
    {
      title: 'Et nyt kapitel',
      text: `Lav et helt nyt kapitel. Kopier et af de andre \`<section>\`, og giv det sit eget navn i \`id\`.

Brug kun små bogstaver og ingen mellemrum i navnet, fx \`id="hulen"\`. Skriv så, hvad der sker i kapitlet.`,
      hint: `<section id="hulen">
  <h2>Hulen</h2>
  <p>Det er mørkt i hulen, og noget rumler længere inde …</p>
  <a href="#start">Start forfra</a>
</section>`,
      check: () => {
        const ids = [...document.querySelectorAll('section')].map((s) => s.id);
        return ids.length >= 4 && ids.every((id) => id) && new Set(ids).size === ids.length;
      },
    },
    {
      title: 'Find vej til kapitlet',
      text: `Dit nye kapitel kan ikke findes endnu, for ingen knapper fører derhen.

Lav en knap i et af de andre kapitler med \`href="#"\` og navnet på dit nye kapitel. Prøv så at klikke dig derhen i Browser-visningen.`,
      hint: '<a href="#hulen">Gå ind i hulen</a>',
      check: () => [...document.querySelectorAll('section')]
        .every((s) => s.id === 'start' || document.querySelector(`a[href="#${CSS.escape(s.id)}"]`)),
    },
    {
      title: 'Ingen blindgyder',
      text: `En god historie har ingen blindgyder. Hvert kapitel skal enten have nye valg eller en slutning med en knap, der hedder "Start forfra".

Tjek at alle dine kapitler har mindst én knap, og at alle knapper fører til et kapitel, der findes.`,
      hint: '<a href="#start">Start forfra</a>',
      check: () => {
        const ids = new Set([...document.querySelectorAll('section')].map((s) => '#' + s.id));
        return [...document.querySelectorAll('section')].every((s) => s.querySelector('a'))
          && [...document.querySelectorAll('a')].every((a) => ids.has(a.getAttribute('href')));
      },
    },
    {
      title: 'Farver og skrift',
      text: `Gå til CSS-fanen. Der kan du ændre de gule felter: skrifttypen, baggrunden, tekstfarven og knappernes farve.

Giv din historie sin egen stemning. Er den uhyggelig? Sjov? Foregår den under vandet?`,
      hint: `background: #0b132b;
color: #e0e0e0;`,
      check: () => getComputedStyle(document.body).backgroundColor !== 'rgb(244, 228, 188)',
    },
    {
      title: 'Gør den til din egen',
      text: `Nu bestemmer du! Lav flere kapitler, flere valg og flere slutninger. Måske kan man vinde, og måske kan man tabe?

Du kan også bruge emojis i teksten. Når din historie er færdig, så tryk på 🏴‍☠️ Udgiv.`,
    },
  ],
  files: {
    html: `<!DOCTYPE html>
<html lang="da">
<head>
  <meta charset="UTF-8">
  <title>Min historie</title>
</head>
<body>
  <section id="start">
    <h1>Skatten på Papegøjeøen</h1>
    <p>Dit skib lægger til ved en lille ø. På stranden står en gammel kiste, og inde i junglen hører du en papegøje skrige.</p>
    <p>Hvad vil du gøre?</p>
    <a href="#kisten">Åbn kisten</a>
    <a href="#junglen">Gå ind i junglen</a>
  </section>

  <section id="kisten">
    <h2>Kisten</h2>
    <p>Du åbner kisten. Den er fuld af … sokker! Gamle, lugtende piratsokker. Øv.</p>
    <a href="#start">Start forfra</a>
  </section>

  <section id="junglen">
    <h2>Junglen</h2>
    <p>Papegøjen flyver hen og sætter sig på din skulder. Den viser dig vej til en hule fuld af guld!</p>
    <p>SLUT. Du blev den rigeste pirat på de syv have.</p>
    <a href="#start">Start forfra</a>
  </section>
</body>
</html>
`,
    css: `body {
  font-family: «Georgia, serif»;
  background: «#f4e4bc»;
  color: «#3b2a1a»;
  font-size: 20px;
  line-height: 1.5;
  max-width: 700px;
  margin: 0 auto;
  padding: 24px;
}

/* Kun det kapitel, man har klikket på, bliver vist */
section {
  display: none;
}

section:target,
body:not(:has(section:target)) #start {
  display: block;
}

a {
  display: inline-block;
  margin: 8px 8px 0 0;
  padding: 10px 16px;
  background: «#8d5524»;
  color: white;
  text-decoration: none;
  border-radius: 8px;
}
`,
    js: '',
  },
};
