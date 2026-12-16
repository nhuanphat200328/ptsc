const menu = document.querySelector('.menu');
const nav = document.querySelector('#navigation');
if (menu && nav) {
  menu.hidden = false;
  nav.dataset.collapsible = '';
  const toggle = (expanded) => {
    menu.setAttribute('aria-expanded', String(expanded));
    nav.toggleAttribute('data-open', expanded);
  };
  menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') === 'false'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
      toggle(false);
      menu.focus();
    }
  });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.animate([{ opacity: 0.7, transform: 'translateY(12px)' }, {}], { duration: 320, easing: 'ease-out' });
      observer.unobserve(entry.target);
    }
  });
  for (const card of document.querySelectorAll('[data-reveal]')) {
    if (card.getBoundingClientRect().top >= innerHeight) observer.observe(card);
  }
}

const search = document.querySelector('#search');
if (search) {
  const locale = document.documentElement.lang;
  const data = await fetch('/search-' + locale + '.json').then((response) => response.json());
  const normalize = (value) => value.toLocaleLowerCase(locale).normalize('NFD').replace(/\p{Mark}/gu, '');
  search.addEventListener('input', () => {
    const query = normalize(search.value.trim());
    const results = document.querySelector('#search-results');
    const matches = query ? data.filter(({title, description}) => normalize(title + ' ' + (description || '')).includes(query)) : [];
    results.replaceChildren(...matches.map(({url, title}) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = url;
      link.textContent = title;
      item.append(link);
      return item;
    }));
  });
}
