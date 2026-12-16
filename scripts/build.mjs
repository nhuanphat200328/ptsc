import { cp, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from '../src/catalog.mjs';
import { escape, render } from '../src/render.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const origin = process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '';
await mkdir(dist, { recursive: true });
await cp(new URL('../public/', import.meta.url), dist, { recursive: true });
for (const locale of ['vi', 'en']) {
  const catalog = pages(locale);
  for (const page of catalog) {
    const folder = join(dist, locale, page.path);
    await mkdir(folder, { recursive: true });
    await writeFile(join(folder, 'index.html'), render(locale, page, origin));
  }
  await writeFile(join(dist, 'search-' + locale + '.json'), JSON.stringify(catalog.map(({path, title, description}) =>
    ({ url: '/' + locale + path + '/', title, description }))));
}
await writeFile(join(dist, 'index.html'), '<!doctype html><html lang="vi"><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/vi/"><title>PTSC Phú Mỹ</title><a href="/vi/">PTSC Phú Mỹ</a></html>');
if (origin) {
  const urls = ['vi', 'en'].flatMap((locale) => pages(locale).map((page) => origin + '/' + locale + page.path + '/'));
  await writeFile(join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9.0">' +
    urls.map((url) => '<url><loc>' + escape(url) + '</loc></url>').join('') + '</urlset>');
}
console.log('Built', pages('vi').length + pages('en').length, 'localized pages.');
