// Builds dist/next-aisle.html: the whole app in one file (CSS and JS inlined),
// for sharing as a single page or opening without a server.
// The GitHub Pages site doesn't need this; it serves index.html and src/ directly.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (p) => readFile(new URL(p, root), 'utf8');

const js = await build({
  entryPoints: [new URL('src/app.js', root).pathname],
  bundle: true,
  format: 'iife',
  target: ['safari14', 'chrome90', 'firefox90'],
  minify: true,
  write: false,
  define: { __SINGLE_FILE__: 'true' },
  legalComments: 'none',
});
const css = await read('src/styles.css');
let html = await read('index.html');

const swap = (from, to) => {
  if (!html.includes(from)) throw new Error(`build: marker not found: ${from}`);
  html = html.replace(from, () => to);
};
swap(/<!-- pwa:start -->[\s\S]*?<!-- pwa:end -->/.exec(html)[0], '');
swap('<link rel="stylesheet" href="src/styles.css">', `<style>\n${css}</style>`);
swap('<script type="module" src="src/app.js"></script>', `<script>\n${js.outputFiles[0].text}</script>`);

await mkdir(new URL('dist/', root), { recursive: true });
await writeFile(new URL('dist/next-aisle.html', root), html);
console.log(`dist/next-aisle.html  ${(html.length / 1024).toFixed(1)} KB`);
