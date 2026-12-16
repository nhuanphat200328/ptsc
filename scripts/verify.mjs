import { readdir, readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { extname } from 'node:path';

const root = new URL('../dist/', import.meta.url);
const original = new URL('../../pullcode/public/', import.meta.url);
const paths = (await readdir(root, { recursive: true })).map((name) => name.replaceAll('\\', '/'));
const pages = paths.filter((name) => name.endsWith('/index.html'));
const broken = new Set();
for (const name of pages) {
  const html = await readFile(new URL(name, root), 'utf8');
  for (const [, target] of html.matchAll(/(?:href|src)="(\/(?!\/)[^"#]*)/g)) {
    const path = target.slice(1);
    try {
      await stat(new URL(extname(path) ? path : path.replace(/\/$/, '') + '/index.html', root));
    } catch {
      broken.add(target);
    }
  }
}
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const assets = (await readdir(original, { recursive: true })).map((name) => name.replaceAll('\\', '/')).filter(extname);
for (const file of assets) {
  if (hash(await readFile(new URL(file, original))) !== hash(await readFile(new URL(file, root)))) broken.add(file);
}
console.log(pages.length, 'localized pages;', assets.length, 'source assets verified.');
if (broken.size) {
  console.error([...broken].join('\n'));
  process.exitCode = 1;
}
