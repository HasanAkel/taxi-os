// Builds dist/mishwar-prototype.html: the whole prototype in one file,
// so it can be emailed or opened straight from disk.
// Run: node scripts/build-standalone.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
let html = read('prototype/index.html');
const css = read('prototype/app.css');
const scripts = {
  'vendor/qrcode.js': read('prototype/vendor/qrcode.js'),
  '../packages/fare-engine/src/fare-engine.js': read('packages/fare-engine/src/fare-engine.js'),
  '../packages/fare-engine/src/tariffs.js': read('packages/fare-engine/src/tariffs.js'),
  'app.js': read('prototype/app.js')
};
const inline = (code) => code.replace(/<\/script/gi, '<\\/script');
html = html.replace('<link rel="stylesheet" href="app.css">', () => '<style>\n' + css + '\n</style>');
for (const [src, code] of Object.entries(scripts)) {
  const tag = '<script src="' + src + '"></script>';
  if (!html.includes(tag)) throw new Error('Missing script tag for ' + src);
  html = html.replace(tag, () => '<script>\n' + inline(code) + '\n</script>');
}
html = html.replace('<script>\n', () => '<script>window.MISHWAR_STANDALONE = true;</script>\n<script>\n');
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist', 'mishwar-prototype.html'), html);
console.log('Wrote dist/mishwar-prototype.html (' + Math.round(html.length / 1024) + ' KB)');
