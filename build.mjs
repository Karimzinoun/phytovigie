// Compile l'application dans dist/ : fichiers statiques, à déposer sur n'importe quel hébergement.
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/fonts', { recursive: true }); mkdirSync('dist/pglite', { recursive: true });
await build({ entryPoints: { app: 'src/main.js' }, bundle: true, splitting: true, format: 'esm', outdir: 'dist', chunkNames: 'chunks/[name]-[hash]', minify: true, target: ['chrome100', 'safari15.4', 'firefox100'], loader: { '.sql': 'text' }, legalComments: 'none' });
const leafletCss = readFileSync('node_modules/leaflet/dist/leaflet.css', 'utf8').replace(/[^{}]*\{[^{}]*url\([^{}]*\}/g, '');
writeFileSync('dist/app.css', leafletCss + readFileSync('src/app.css', 'utf8'));
for (const f of ['index.html', 'config.json', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png']) cpSync('src/' + f, 'dist/' + f);
const font = (p, f, o) => cpSync(`node_modules/@fontsource-variable/${p}/files/${f}`, 'dist/fonts/' + o);
font('plus-jakarta-sans', 'plus-jakarta-sans-latin-wght-normal.woff2', 'jakarta.woff2'); font('plus-jakarta-sans', 'plus-jakarta-sans-latin-ext-wght-normal.woff2', 'jakarta-ext.woff2'); font('cairo', 'cairo-arabic-wght-normal.woff2', 'cairo.woff2');
// PostgreSQL embarqué : téléchargé seulement par ceux qui ouvrent la démonstration.
const pg = 'node_modules/@electric-sql/pglite/dist/';
for (const f of readdirSync(pg)) if (/^(index|initdb|chunk-.*)\.js$|\.(wasm|data)$/.test(f)) cpSync(pg + f, 'dist/pglite/' + f);

const shell = ['./', 'app.js', 'app.css', 'config.json', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', ...['fonts', 'chunks'].flatMap(d => existsSync('dist/' + d) ? readdirSync('dist/' + d).map(f => `${d}/${f}`) : [])];
const h = createHash('sha256'); for (const f of shell.slice(1).concat('index.html')) h.update(readFileSync('dist/' + f));
writeFileSync('dist/sw.js', readFileSync('src/sw.js', 'utf8').replace('__BUILD__', h.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(shell)));
console.log('dist/ prêt');
