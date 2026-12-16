import { dictionaries, localized, records, sections } from './catalog.mjs';

export const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

const image = (src, eager = false) => src ? '<img src="' + escape(src) + '" alt="" ' +
  (eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"') + '>' : '';

const link = (href, label, className = '') =>
  '<a class="' + className + '" href="' + escape(href) + '">' + escape(label) + '</a>';

const imagePath = /\.(avif|webp|png|jpe?g|svg)$/i;
const downloadPath = /\.(pdf|xlsx?|docx?)$/i;
const headings = {
  vi: { overview: 'Tổng quan', description: 'Nội dung', content: 'Nội dung', capabilities: 'Năng lực', metrics: 'Thông số', highlights: 'Điểm nổi bật', workscope: 'Phạm vi công việc', process_steps: 'Quy trình', requirements: 'Yêu cầu', benefits: 'Quyền lợi', gallery_images: 'Hình ảnh', attachments: 'Tài liệu', address: 'Địa chỉ', email: 'Email', hotline: 'Đường dây nóng', title: 'Tiêu đề', name: 'Tên', code: 'Mã', unit: 'Đơn vị', status: 'Trạng thái', value: 'Giá trị', detail: 'Chi tiết', summary: 'Tóm tắt' },
  en: { workscope: 'Scope of work', process_steps: 'Process', gallery_images: 'Gallery', attachment_url: 'Download attachment' },
};

function values(value, locale) {
  if (Array.isArray(value)) {
    if (!value.length) return '';
    return '<ul class="values">' + value.map((item) => '<li>' + values(item, locale) + '</li>').join('') + '</ul>';
  }
  if (value !== null && typeof value === 'object') {
    return '<dl>' + Object.entries(value).filter(([key, item]) =>
      !['slug', 'id', 'icon', 'is_published', 'is_featured'].includes(key) && item !== null && item !== '').map(([key, item]) =>
      '<div><dt>' + escape(headings[locale][key] || key.replace(/[_-]/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2')) +
      '</dt><dd>' + values(item, locale) + '</dd></div>').join('') + '</dl>';
  }
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
    if (imagePath.test(value)) return image(value);
    if (downloadPath.test(value)) return link(value, value.split('/').at(-1));
  }
  if (typeof value === 'string' && /^https?:\/\/\S+$/i.test(value)) return link(value, value);
  return String(value ?? '').split(/\n\s*\n/).map((text) => '<p>' + escape(text) + '</p>').join('');
}

const grid = (items, path, locale) => '<div class="grid">' + items.map((item) =>
  '<article class="card" data-reveal>' + image(item.cover_image || item.image) + '<div><h3>' +
  link('/' + locale + path + '/' + item.slug, item.title || item.name) + '</h3><p>' +
  escape(item.summary || item.excerpt || item.tagline) + '</p></div></article>').join('') + '</div>';

function homepage(locale, page, copy) {
  const home = copy.home;
  const domain = localized(records.domain, locale);
  return '<section class="hero home-hero">' + image(page.image, true) + '<div class="wrap hero-copy"><p class="eyebrow">' +
    escape(home.hero.eyebrow) + '</p><h1>' + escape(page.title) + '</h1><p>' + escape(page.description) + '</p><div class="actions">' +
    link('/' + locale + '/eport/', home.hero.primaryCta, 'button') +
    link('/' + locale + '/nang-luc/', home.hero.secondaryCta, 'button secondary') +
    '</div></div></section><div class="kpi-band"><div class="wrap kpis">' + home.kpis.map((kpi) =>
      '<div><strong>' + escape(kpi.value + ' ' + kpi.unit) + '</strong><p>' + escape(kpi.label) + '</p><small>' + escape(kpi.detail) + '</small></div>').join('') +
    '</div></div>' +
    [
      [home.services, domain.SERVICES, '/dich-vu'],
      [home.projects, localized(records.projects.filter((item) => item.is_featured), locale), '/du-an'],
    ].map(([section, items, path]) => '<section class="wrap section"><header><h2>' + escape(section.title) + '</h2><p>' +
      escape(section.subtitle) + '</p></header>' + grid(items, path, locale) + '</section>').join('') +
    '<section class="feature"><div class="wrap split">' + image('/images/real/ops-berths-dual-aerial.jpg') +
    '<div><h2>' + escape(home.infrastructure.title) + '</h2><p>' + escape(home.infrastructure.subtitle) + '</p>' +
    link('/' + locale + '/nang-luc/', copy.common.viewDetails, 'button') + '</div></div></section>' +
    '<section class="wrap section"><h2>' + escape(home.news.title) + '</h2>' + grid(localized(records.articles.slice(0, 3), locale), '/tin-tuc', locale) +
    '</section><section class="wrap section"><h2>' + escape(home.partners.title) + '</h2><p>' + escape(home.partners.subtitle) +
    '</p><ul class="partners">' + domain.PARTNERS.map((partner) => '<li>' + image(partner.logo) + '<span>' + escape(partner.name) + '</span></li>').join('') + '</ul></section>';
}

function contentPage(locale, page, copy) {
  const fields = page.fields || [];
  const dictionary = copy[page.key];
  const filteredCopy = Object.fromEntries(Object.entries(dictionary).filter(([key]) =>
    !key.startsWith('hero') && /terms|sections|notice|note|commitments|metrics|points|paragraphs|body|vision|mission|values|departments/i.test(key)));
  return '<section class="hero inner-hero">' + image(page.image, true) + '<div class="wrap hero-copy"><p class="eyebrow">' +
    escape(page.intro) + '</p><h1>' + escape(page.title) + '</h1><p>' + escape(page.description) + '</p></div></section>' +
    '<section class="wrap section document">' + (page.parent ? link('/' + locale + page.parent + '/', copy.common.back) : '') +
    (page.items?.length ? grid(page.items, page.detailPath, locale) : '') +
    (page.key === 'search' ? '<label for="search">' + escape(copy.common.searchLabel) + '</label><input id="search" type="search"><ul id="search-results"></ul>' : '') +
    (!page.parent ? '<div id="co-cau-to-chuc"><div id="qhse">' + values(filteredCopy, locale) + '</div></div>' : '') +
    fields.map((item) => values(item, locale)).join('') + '</section>';
}

function navigation(locale, page, copy) {
  const items = copy.nav.items;
  return '<nav aria-label="' + escape(locale === 'vi' ? 'Điều hướng chính' : 'Main navigation') + '" id="navigation">' +
    items.map((item) => '<a href="/' + locale + item.href + '/"' +
      (page.path === item.href || page.path.startsWith(item.href + '/') ? ' aria-current="page"' : '') + '>' +
      escape(item.label) + '</a>').join('') + '</nav>';
}

export function render(locale, page, origin = '') {
  const copy = dictionaries[locale];
  const alternate = locale === 'vi' ? 'en' : 'vi';
  const canonical = '/' + locale + page.path + '/';
  const counterpart = '/' + alternate + page.path + '/';
  const title = page.kind === 'home' ? copy.meta.defaultTitle : page.title + ' | ' + copy.meta.siteName;
  return '<!doctype html><html lang="' + locale + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + escape(title) + '</title><meta name="description" content="' + escape(page.description || copy.meta.defaultDescription) + '">' +
    '<link rel="canonical" href="' + escape(origin + canonical) + '"><link rel="alternate" hreflang="' + locale + '" href="' + escape(origin + canonical) + '">' +
    '<link rel="alternate" hreflang="' + alternate + '" href="' + escape(origin + counterpart) + '">' +
    '<link rel="icon" href="/images/brand/favicon.svg"><link rel="stylesheet" href="/site.css"><script type="module" src="/site.mjs"></script></head><body>' +
    '<a class="skip" href="#main">' + (locale === 'vi' ? 'Đến nội dung' : 'Skip to content') + '</a>' +
    '<header class="site-header"><div class="utility"><div class="wrap">' + escape(copy.company.hotlineLabel) +
    '<div>' + link('/' + locale + '/tim-kiem/', copy.nav.searchButton) + link(counterpart, alternate.toUpperCase(), 'language') +
    '</div></div></div><div class="wrap nav-bar"><a class="logo" href="/' + locale + '/"><img src="/images/brand/logo-ptsc-phumy.svg" alt="' +
    escape(copy.meta.siteName) + '"></a><button class="menu" type="button" hidden aria-expanded="false" aria-controls="navigation">' +
    escape(copy.nav.menuOpen) + '</button>' + navigation(locale, page, copy) + link('/' + locale + '/eport/', copy.nav.eportCta, 'button eport') +
    '</div></header><main id="main">' + (page.kind === 'home' ? homepage(locale, page, copy) : contentPage(locale, page, copy)) +
    '</main><footer><div class="wrap footer-grid"><div><h2>' + escape(copy.company.fullName) + '</h2><p>' +
    escape(copy.company.address) + '</p><p>' + escape(copy.company.hotlineLabel) + '</p>' +
    link('mailto:' + copy.company.emailLabel, copy.company.emailLabel) + '</div><ul>' +
    sections.map(([slug, key]) => '<li>' + link('/' + locale + '/' + slug + '/',
      copy[key].heroTitle || copy[key].modalTitle) + '</li>').join('') + '</ul></div></footer></body></html>';
}
