import { cp, writeFile } from 'node:fs/promises';
import { vi } from '../../pullcode/src/data/i18n-vi.ts';
import { en } from '../../pullcode/src/data/i18n-en.ts';
import * as domain from '../../pullcode/src/data/domain.ts';
import { SEED_ARTICLES, SEED_JOBS, SEED_PROJECTS, SEED_TENDERS, SEED_VESSELS } from '../../pullcode/src/data/seed-records.ts';

const publicRecords = { articles: SEED_ARTICLES.filter((article) => article.is_published), jobs: SEED_JOBS, projects: SEED_PROJECTS, tenders: SEED_TENDERS, vessels: SEED_VESSELS };
for (const [name, dictionary] of Object.entries({ vi, en })) {
  const { admin, ...publicDictionary } = dictionary;
  await writeFile(new URL('../src/content/' + name + '.json', import.meta.url), JSON.stringify(publicDictionary, null, 2) + '\n');
}
await writeFile(new URL('../src/content/records.json', import.meta.url), JSON.stringify({ domain, ...publicRecords }, null, 2) + '\n');
await cp(new URL('../../pullcode/public/', import.meta.url), new URL('../public/', import.meta.url), { recursive: true });
