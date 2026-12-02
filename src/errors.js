// Turns common JavaScript error messages (Chrome and acorn wording) into kid-friendly Danish.
const RULES = [
  [/^(\S+) is not defined$/, (m) => `"${m[1]}" findes ikke. Har du stavet det rigtigt? Store og små bogstaver betyder noget.`],
  [/^Cannot read properties of (null|undefined) \(reading '(.+)'\)$/, (m) =>
    `Du prøver at bruge ".${m[2]}" på noget, der er ${m[1]}. Måske fandt getElementById eller querySelector ikke elementet?`],
  [/^Cannot set properties of (null|undefined) \(setting '(.+)'\)$/, (m) =>
    `Du prøver at sætte ".${m[2]}" på noget, der er ${m[1]}. Måske fandt getElementById eller querySelector ikke elementet?`],
  [/^(.+) is not a function$/, (m) => `"${m[1]}" er ikke en funktion. Har du stavet den rigtigt?`],
  [/^Assignment to constant variable\.$/, () => 'Du prøver at ændre en const. Brug let, hvis værdien skal kunne ændres.'],
  [/^Maximum call stack size exceeded$/, () => 'En funktion bliver ved med at kalde sig selv og stopper aldrig.'],
  [/^Identifier '(.+)' has already been declared/, (m) => `"${m[1]}" er allerede lavet. Du må kun skrive let/const ${m[1]} én gang.`],
  [/^Cannot access '(.+)' before initialization$/, (m) => `Du bruger "${m[1]}", før den er lavet. Flyt linjen med let/const ${m[1]} længere op.`],
  [/^Unterminated string constant/, () => 'En tekst mangler sit afsluttende anførselstegn " eller \'.'],
  [/^Unterminated template/, () => 'En tekst mangler sit afsluttende `.'],
  [/^Unterminated comment/, () => 'En kommentar /* mangler sin afslutning */.'],
  [/^Unexpected character '(.+)'/, (m) => `Tegnet ${m[1]} hører ikke til her.`],
  [/^Unexpected token/, () => 'Der er noget her, der ikke passer. Mangler der en ( ) { } eller et komma?'],
];

export function danishError(message, { atEnd = false } = {}) {
  const msg = String(message).replace(/^Uncaught (\w*Error: )?/, '').replace(/ \(\d+:\d+\)$/, '');
  if (atEnd) return 'Koden slutter for tidligt. Mangler der en } eller ) til sidst?';
  for (const [re, fn] of RULES) {
    const m = msg.match(re);
    if (m) return fn(m);
  }
  return msg;
}
