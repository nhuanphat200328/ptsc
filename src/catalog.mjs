import { readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(new URL('./content/' + name + '.json', import.meta.url)));
export const dictionaries = { vi: read('vi'), en: read('en') };
export const records = read('records');
const { domain, projects, articles, jobs, tenders, vessels } = records;

export const sections = [
  ['gioi-thieu', 'about', [domain.COMPANY_INFO, domain.TIMELINE, domain.ORG_CHART, domain.CERTIFICATIONS]],
  ['nang-luc', 'capacity', [domain.BERTHS, domain.FACILITIES, domain.EQUIPMENT, domain.CORPORATE_DOCS.companyProfile]],
  ['dich-vu', 'services', [], domain.SERVICES],
  ['du-an', 'projects', [], projects],
  ['tin-tuc', 'news', [], articles],
  ['quan-he-co-dong', 'shareholders', [], articles.filter((item) => item.attachment_url)],
  ['tuyen-dung', 'careers', [], jobs],
  ['dau-thau', 'tenders', tenders],
  ['bieu-cuoc', 'tariffs', [domain.TARIFF_SCHEDULES, domain.CORPORATE_DOCS.portTariff]],
  ['eport', 'eport', vessels],
  ['lien-he', 'contact', [domain.COMPANY_INFO]],
  ['chinh-sach-bao-mat', 'privacy', []],
  ['tim-kiem', 'search', []],
];

export function localized(value, locale) {
  if (Array.isArray(value)) return value.map((item) => localized(item, locale));
  if (!value || typeof value !== 'object') return value;
  if ('vi' in value && 'en' in value) return localized(value[locale], locale);
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => !/_(vi|en)$/.test(key) || key.endsWith('_' + locale))
    .map(([key, item]) => [key.replace(/_(vi|en)$/, ''), localized(item, locale)]));
}

export function pages(locale) {
  const copy = dictionaries[locale];
  const result = [{ path: '', title: copy.home.hero.title, description: copy.home.hero.subtitle, image: '/images/real/ops-terminal-office-aerial.jpg', kind: 'home' }];
  for (const [slug, key, fields, items] of sections) {
    const path = '/' + slug;
    const dictionary = copy[key];
    const content = localized(items || [], locale);
    const detailPath = key === 'shareholders' ? '/tin-tuc' : path;
    result.push({ path, title: dictionary.heroTitle || dictionary.modalTitle, description: dictionary.heroSubtitle,
      intro: dictionary.heroEyebrow, key, fields: localized(fields, locale), items: content, detailPath });
    if (items && key !== 'shareholders') {
      for (const item of content) {
        result.push({ path: path + '/' + item.slug, title: item.title || item.name,
          description: item.summary || item.excerpt || item.tagline, image: item.cover_image || item.image,
          fields: [item], parent: path, key });
      }
    }
  }
  return result;
}
