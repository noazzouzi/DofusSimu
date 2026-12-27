/* Assemble tout dans un seul fichier hors ligne : node build.mjs */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const at = (p) => new URL(p, import.meta.url), read = (p) => readFileSync(at(p), 'utf8');
export const files = [
  ...['maths', 'market', 'chart', 'core', 'dsl'].map((f) => `src/${f}.js`),
  ...readdirSync(at('content/')).filter((f) => f.endsWith('.js')).sort().map((f) => `content/${f}`),
  ...['drills', 'app', 'views'].map((f) => `src/${f}.js`),
];
const face = (name, file, range) => `@font-face{font-family:'${name}';font-weight:200 800;font-display:swap;src:url(data:font/woff2;base64,${readFileSync(at(`fonts/${file}.woff2`)).toString('base64')}) format('woff2');unicode-range:${range}}`;
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const fonts = [
  face('Readex Pro', 'readex-pro-latin-wght-normal', LATIN), face('Readex Pro', 'readex-pro-latin-ext-wght-normal', EXT), face('Readex Pro', 'readex-pro-arabic-wght-normal', 'U+0600-06FF,U+0750-077F,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC'),
  face('Atkinson Hyperlegible Next', 'atkinson-hyperlegible-next-latin-wght-normal', LATIN), face('Atkinson Hyperlegible Next', 'atkinson-hyperlegible-next-latin-ext-wght-normal', EXT),
].join('\n');
const js = files.map((f) => `/* ${f} */\n${read(f)}`).join('\n') + '\nCC.boot();\n';
if (js.includes('</script')) throw new Error('Balise script dans le contenu : elle couperait la page.');
const html = read('src/shell.html').replace('/*CSS*/', () => fonts + '\n' + read('src/styles.css')).replace('/*JS*/', () => js);
writeFileSync(at('index.html'), html);
console.log(`index.html : ${Math.round(html.length / 1024)} Ko, ${files.length} fichiers`);
