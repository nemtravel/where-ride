const brandIcon = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4.5l3 2 3-2m-6 15 3-2 3 2M4 10l3 .1 1-3m8 10 1-3 3 .1M4 14l3-.1 1 3m8-10 1 3 3-.1"/></svg>';
const icons = {
  home: '<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3z"/>',
  city: '<path d="M3 21V8h7v13m0-16V3h8v8m-4 10V11h7v10M2 21h20M6.5 12v1m0 3v1M14 7h.1m3.4 8v1"/>',
  compare: '<path d="M3 7h17l-4-4m4 14H3l4 4M20 7l-4 4M3 17l4-4"/>',
  news: '<path d="M5 21h14a2 2 0 0 0 2-2V8h-4M7 3h10v16a2 2 0 0 0 2 2M7 3H3v16a2 2 0 0 0 2 2M7 8h6M7 12h6M7 16h3"/>',
  book: '<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4 4"/>',
  arrowUp: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/>',
  powder: '<path d="M4 5h16M7 2v6m10-6v6M3 19h18M3 15c4-5 10 4 18-3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  drop: '<path d="M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Zm-3.5 13a3.5 3.5 0 0 0 3.5 3.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5h6"/>',
  mountain: '<path d="M3 19 10 6l4 7 2-3 5 9H3Zm5-9 2 2 2-2"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
};
const icon = (name, size = 17) => '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
const esc = (s = '') => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const brandLabel = '<span>' + esc(SITE_NAME) + '</span>';
const seoSuffix = ' | ' + SITE_NAME;
const jsonMarkup = (data) => JSON.stringify(data).replaceAll('<', '\\u003c');
const metrikaId = 114910012;
const metrikaScript = `<!-- Yandex.Metrika counter -->
<script>
(() => {
  const url = 'https://mc.yandex.ru/metrika/tag.js?id=${metrikaId}';
  window.ym ||= function () { (window.ym.a ||= []).push(arguments); };
  window.ym.l = Date.now();
  if (!Array.from(document.scripts).some(script => script.src === url)) {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    document.head.append(script);
  }
  window.ym(${metrikaId}, 'init', {ssr: true, webvisor: true, clickmap: true, trackLinks: true, accurateTrackBounce: true});
})();
</script>`;
const metrikaPixel = '<noscript><img src="https://mc.yandex.ru/watch/' + metrikaId +
  '" width="1" height="1" style="position:absolute;left:-9999px" alt=""></noscript><!-- /Yandex.Metrika counter -->';

function siteFooter() {
  const links = (heading, items) => '<nav class="footer-nav" aria-label="' + esc(heading) + '"><strong>' + esc(heading) + '</strong>' +
    items.map(([url, label]) => '<a href="' + esc(url) + '">' + esc(label) + '</a>').join('') + '</nav>';
  return '<footer><div class="wrap"><div class="footer-inner">' +
    '<div class="footer-about"><a class="brand" href="/">' + brandIcon + brandLabel + '</a><p>Гид по горнолыжным курортам России</p></div>' +
    links('Курорты', [['/#catalog','Каталог курортов'],['/?view=map#catalog','Карта склонов'],['/goroda','Рядом с городом'],['/sravnenie','Сравнение курортов']]) +
    links('Перед поездкой', [['/sneg','Погода и снег'],['/zhurnal','Журнал'],['/novosti','Новости'],['/#faq','Частые вопросы']]) +
    '<div class="footer-social"><strong>Подпишитесь на katka</strong><p>Пишем об открытии трасс и помогаем выбрать курорт.</p>' +
    '<nav class="footer-social-links" aria-label="katka в соцсетях"><a href="https://dzen.ru/katkarussiankatka" target="_blank" rel="noopener">Дзен</a>' +
    '<a href="https://t.me/katkarussiankatka" target="_blank" rel="noopener">Telegram</a></nav></div></div>' +
    '<div class="footer-links"><span>© ' + new Date().getFullYear() + ' ' + esc(SITE_NAME) + '</span><a href="/foto">Источники фото</a>' +
    '<!--privacy-link--><a class="footer-top" href="#top">Наверх ' + icon('arrowUp') + '</a></div></div></footer>';
}

function ridingDetails(resort) {
  const {highlight, limitation, nearby} = ridingProfiles[resort.slug];
  const types = resort.types.filter(type => !nearby.includes(type));
  const trips = nearby.length ? '<p class="regional-trips"><strong>С гидами в районе курорта</strong> · ' + esc(nearby.join(', ')) +
    '. Это отдельные программы вне трасс. Ски-пасс их не покрывает. Выезд зависит от погоды, лавинной обстановки и местных ограничений.</p>' : '';
  return '<div class="riding-details" id="riding"><h3>Особенности</h3><p>' + esc(highlight) + '</p>' +
    '<p class="riding-caution"><strong>Что учесть</strong> ' + esc(limitation) + '</p><h3>Виды катания</h3>' +
    '<div class="chips">' + types.map(type => '<span>' + esc(type) + '</span>').join('') + '</div>' + trips +
    '<a class="riding-help text-link" href="/#faq-riding">Что означают виды катания?</a></div>';
}

function mobileNavigation(active) {
  const tabs = [
    ['/', 'home', 'Главная'], ['/goroda', 'city', 'Города'], [comparisonRoot, 'compare', 'Сравнить'],
    ['/sneg', 'snow', 'Снег'], ['/novosti', 'news', 'Новости'], ['/zhurnal', 'book', 'Журнал']
  ];
  return '<nav class="mobile-nav" aria-label="Нижнее меню">' + tabs.map(([href, symbol, label]) =>
    '<a href="' + href + '"' + (active === href ? ' aria-current="page"' : '') + '><span>' + icon(symbol,21) +
    (href === comparisonRoot ? '<b data-compare-count hidden></b>' : '') + '</span>' + label + '</a>'
  ).join('') + '</nav>';
}

function pageShell({ title, description, path, active = path, image, body, map = false, robots, schema, article = false }) {
  const canonical = SITE_URL + path;
  const tabs = topPages.map(({path: href, label}) => '<a href="' + href + '"' + (href === active ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');
  const trackPage = SITE_URL === 'https://katka-katka.ru' && path !== '/admin';
  return '<!doctype html><html lang="ru" id="top"><head><meta charset="utf-8">' + (trackPage ? metrikaScript : '') +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#ffffff"><title>' +
    esc(title) + '</title><meta name="description" content="' + esc(description) + '"><link rel="canonical" href="' + esc(canonical) + '"><meta property="og:type" content="' + (article ? 'article' : 'website') +
    '"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="' + esc(SITE_NAME) + '"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(description) +
    '"><meta property="og:url" content="' + esc(canonical) + '"><meta property="og:image" content="' + esc(new URL((image || heroPhoto).original, SITE_URL).href) + '"><meta name="twitter:card" content="summary_large_image">' +
    (path === '/' ? '<meta name="yandex-verification" content="cc643f002ac7f15a" />' : '') +
    (robots ? '<meta name="robots" content="' + esc(robots) + '">' : '') + '<link rel="icon" href="/assets/icon.svg">' +
    (path === '/' ? '' : '<link rel="preconnect" href="https://thumb.wikimedia.org">') +
    '<link rel="stylesheet" href="/assets/styles.css?v=' + ASSET_VERSION + '">' +
    (map ? '<link rel="stylesheet" href="/assets/leaflet.css"><script defer src="/assets/leaflet.js"></script>' : '') +
    (schema ? '<script type="application/ld+json">' + jsonMarkup(schema) + '</script>' : '') + '<script defer src="/assets/app.js?v=' + ASSET_VERSION + '"></script></head><body>' +
    (SITE_URL === 'https://stage.katka-katka.ru' ? '<aside style="background:#d7f44d;color:#121513;padding:7px 12px;text-align:center;font:600 14px/1.5 system-ui">Тестовый стенд · <a style="color:inherit;text-decoration:underline" href="/__version">Номер версии</a></aside>' : '') +
    (trackPage ? metrikaPixel : '') + '<a class="skip" href="#main">К содержанию</a>' +
    '<header class="site-header"><div class="wrap header-inner"><a class="brand" href="/" aria-label="' + esc(SITE_NAME) + ', главная">' + brandIcon + brandLabel + '</a><nav aria-label="Разделы портала">' + tabs +
    '</nav><a class="header-search" href="/#catalog" data-search-link aria-label="Поиск по каталогу">' + icon('search') + '<span>Поиск</span></a></div></header>' +
    '<main id="main">' + body + '</main>' + siteFooter() +
    (path === '/admin' ? '' : '<div class="bottom-tools">' + (active === comparisonRoot ? '' : compareBar()) + mobileNavigation(active) + '</div>') +
    '</body></html>';
}

function imageTag(photo, { eager = false, className = '' } = {}) {
  return '<img class="' + esc(className) + '" src="' + esc(photo.src) + '" data-original="' + esc(photo.original) + '" alt="' + esc(photo.alt) + '" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
}

function photoCredit(photo) {
  const author = '<a href="' + esc(photo.credit) + '" target="_blank" rel="noopener">' + esc(photo.author || 'Открыть фотографию') + '</a>';
  if (!photo.license) return author;
  const license = photo.licenseUrl ? '<a href="' + esc(photo.licenseUrl) + '" target="_blank" rel="noopener">' + esc(photo.license) + '</a>' : esc(photo.license);
  return author + ' · ' + license;
}

function starRow(label, rating) {
  return '<div class="rating"><span>' + label + '</span><span class="stars" aria-label="' + rating + ' из 5"><span aria-hidden="true">' + '★'.repeat(rating) + '</span><span class="star-muted" aria-hidden="true">' + '★'.repeat(5 - rating) + '</span></span></div>';
}

function priceLevelSymbols(affordability) {
  if (!Number.isInteger(affordability) || affordability < 1 || affordability > 5) return '';
  const level = 6 - affordability;
  return '<span class="price-level"><span aria-hidden="true">' + '₽'.repeat(level) +
    '</span><span class="sr-only">' + level + ' из 5</span></span>';
}

function ratingRows(r) {
  const service = Number.isInteger(r.service) ? starRow('Уровень сервиса', r.service) : '';
  const price = priceLevelSymbols(r.budget);
  const priceRow = price ? '<div class="rating"><span>Уровень цен</span>' + price + '</div>' : '';
  return service || priceRow ? '<div class="ratings">' + service + priceRow + '</div>' : '';
}

function pisteBadge(resort) {
  const [longest, total] = pisteLengths[resort.slug] || [];
  const level = longest > 1500 && total > 5000 ? 3 : longest >= 1000 && total > 2000 ? 2 : 1;
  const known = level > 1 || (longest ?? Infinity) < 1000 || (total ?? Infinity) <= 2000;
  const label = known ? 'Протяжённость трасс — ' + level + ' из 3' : 'Длина трасс уточняется';
  return '<span class="piste-badge" role="img" aria-label="' + esc(label) + '" title="' + esc(label) + '" data-piste-level="' + level + '">' + '🏂'.repeat(level) + '</span>';
}

const pisteNumber = new Intl.NumberFormat('ru-RU', {minimumFractionDigits: 1, maximumFractionDigits: 1});

function pisteStats(resort) {
  const [longest, total] = pisteLengths[resort.slug] || [];
  const {longestName, totalPrefix, note} = pisteNotes[resort.slug] || {};
  const distance = metres => metres == null ? 'Уточняется' :
    metres >= 1000 ? pisteNumber.format(metres / 1000) + ' км' : metres + ' м';
  return {
    total: (total != null && totalPrefix ? totalPrefix + ' ' : '') + distance(total),
    longest: distance(longest), longestName, note
  };
}

function pisteStatsBlock(resort, showDetails = false) {
  const {total, longest, longestName, note} = pisteStats(resort);
  const metric = (label, value) => '<div><dt>' + label + '</dt><dd>' + esc(value) + '</dd></div>';
  const lengths = metric('Общая длина трасс', total) + metric('Самая длинная', longest);
  if (!showDetails) return '<dl class="piste-stats">' + lengths + '</dl>';

  const facts = mountainStats[resort.slug];
  const metres = n => n == null ? 'Нет данных' : n.toLocaleString('ru-RU') + ' м';
  const heights = metric('Высшая точка', metres(facts.top)) + metric('Перепад высот', metres(facts.drop));
  const months = metric('Лучшие месяцы для катания', facts.best) + metric('Несезон', facts.off);
  const notes = [longestName ? 'Самая длинная трасса — «' + longestName + '».' : '', note, facts.note].filter(Boolean);
  return '<div class="piste-details"><dl class="piste-stats">' + lengths + heights + months + '</dl>' +
    '<p class="piste-note">' + (notes.length ? esc(notes.join(' ')) + ' ' : '') +
    'Высшая точка — верхняя отметка зоны катания над уровнем моря. Сроки сезона зависят от погоды.</p></div>';
}

function resortCard(r, {showCity = true} = {}) {
  const picture = r.photo ? '<a href="' + resortPath(r.slug) + '" class="card-photo" tabindex="-1" aria-hidden="true">' + imageTag(r.photo) +
    '<span class="photo-tag">' + esc(r.photo.area ? 'Фото местности' : r.tag) + '</span></a>' : '';
  const position = r.city ? (showCity ? r.cityName + ' · ' : '') + distanceLabel(r) : r.region;
  const facts = r.features ? '<div class="chips">' + r.features.slice(0, 3).map(feature => '<span>' + esc(feature) + '</span>').join('') + '</div>' :
    ratingRows(r);
  return '<article class="card resort-card' + (r.city ? ' local-resort-card' : '') + '" data-card="' + r.slug + '">' + picture +
    '<div class="card-body"><div class="card-meta"><div class="location">' + icon('pin', 14) + esc(position) + '</div>' + pisteBadge(r) + '</div><h3><a href="' + resortPath(r.slug) + '">' + esc(r.name) +
    '</a></h3><p>' + esc(r.summary) + '</p>' +
    (ridingProfiles[r.slug].nearby.length ? '<small class="trip-match" data-trips="' + esc(ridingProfiles[r.slug].nearby.join('|')) + '" hidden></small>' : '') + pisteStatsBlock(r) + skiPassCard(r) + facts + compareButton(r) + '</div></article>';
}

function resortInitials(name) {
  const title = name.replace(/^(?:ГЛК|ГК|СОК|ТРК|СТК)\s+/iu, '');
  const words = title.match(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu) || [];
  const letters = words.length > 1 ? Array.from(words[0])[0] + Array.from(words[1])[0] :
    Array.from((words[0] || '').replaceAll('-', '')).slice(0, 2).join('');
  return letters.toLocaleUpperCase('ru');
}

function mapBlock(items, single = false) {
  const centerUrl = single ? osmLink(items[0]) : 'https://www.openstreetmap.org/#map=3/58/64';
  const fallbackLinks = items.map(r => '<li><a href="' + osmLink(r) + '" data-map-fallback="' + r.slug + '" target="_blank" rel="noopener">' + esc(r.name) + '</a></li>').join('');
  const title = single ? esc(items[0].place) : 'Курорты на карте';
  const picker = single ? '' : '<div class="map-picker" hidden><select data-map-picker data-site-choice aria-label="Курорт на карте">' +
    '<option value="">Найти курорт</option>' + [...items].sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(resort =>
      '<option value="' + esc(resort.slug) + '">' + esc(resort.name) + '</option>').join('') + '</select></div>';
  return '<div class="map-frame"><div class="map-fallback"><p>Координаты курортов</p><ul>' + fallbackLinks + '</ul></div><div class="leaflet-target" data-map="' + (single ? 'detail' : 'catalog') +
    '" aria-label="' + (single ? 'Карта курорта' : 'Карта горнолыжных курортов России') + '"></div><div class="map-overlay"><strong>' + title +
    '</strong>' + (single ? '' : '<span id="map-count">' + resortCount(items.length) + '</span>') + picker + '<span data-map-status hidden>Подложка временно недоступна</span></div>' +
    '<div class="map-attribution"><a href="' + centerUrl + '" target="_blank" rel="noopener">Открыть карту</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></div><div class="map-selection" aria-live="polite" hidden></div></div>' +
    '<script type="application/json" id="map-data">' + jsonMarkup(items.map(({slug, name, lat, lon, place, region, group, types, city, cityName, service, budget}) =>
      ({slug, name, initials: resortInitials(name), lat, lon, place, region, group, types, city, cityName, service, budget}))) + '</script>';
}

function osmLink(r) {
  return 'https://www.openstreetmap.org/?mlat=' + r.lat + '&mlon=' + r.lon + '#map=14/' + r.lat + '/' + r.lon;
}

const journalDay = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Moscow', year:'numeric', month:'2-digit', day:'2-digit'});
function articleDates(item, compact = false) {
  function stamp(label, value) {
    const day = value.length === 10 ? value : journalDay.format(new Date(value));
    const display = compact ? day.split('-').reverse().join('.') : dateLabel(day);
    return '<span>' + label + ' <time datetime="' + esc(value) + '">' + esc(display) + '</time></span>';
  }
  return '<div class="article-dates">' + stamp('Создано', item.date) +
    (item.updatedAt ? stamp('Обновлено', item.updatedAt) : '') + '</div>';
}

function articleCard(item) {
  const section = item.category ? articleCategoryLink(item.category) : 'Советы';
  const info = item.kind === 'news' ? 'Новости · <time datetime="' + item.date + '">' + dateLabel(item.date) + '</time>' : section;
  return '<article class="card article-card"><a class="card-photo" href="' + articlePath(item) + '" aria-hidden="true" tabindex="-1">' + imageTag(item.image || heroPhoto) +
    '</a><div class="card-body"><div class="location">' + info + '</div><h3><a href="' + articlePath(item) + '">' + esc(item.title) + '</a></h3><p>' + esc(item.description) + '</p>' +
    (item.kind === 'guide' ? articleDates(item, true) : '') + '</div></article>';
}

function recentSection(title, items, path) {
  const isNews = path === '/novosti';
  return '<section class="section editorial' + (isNews ? ' editorial-dark' : '') + '"><div class="wrap"><div class="section-head"><h2>' + title +
    '</h2><a class="text-link" href="' + path + '">' + (isNews ? 'Все новости' : 'Все статьи') +
    '</a></div><div class="article-grid">' + items.slice(0, 3).map(articleCard).join('') + '</div></div></section>';
}

function updateCard({title, url, date, resort, source}) {
  const external = url.startsWith('https:') ? ' target="_blank" rel="noopener"' : '';
  return '<article class="update-card"><p class="update-meta">' + esc([resort, source].filter(Boolean).join(' · ')) +
    '</p><h3><a href="' + esc(url) + '"' + external + '>' + esc(title) + '</a></h3><time datetime="' + esc(date) + '">' + esc(dateLabel(date.slice(0, 10))) + '</time></article>';
}

function updatesSection(resort, articles) {
  const fallback = articles
    .filter(item => item.kind === 'news' && Date.now() - Date.parse(item.date) <= updateAge)
    .slice(0, 6)
    .map(item => updateCard({title: item.title, url: articlePath(item), date: item.date, resort: resorts.find(r => r.slug === item.resort)?.name, source: 'Редакция'}));
  const forum = resort && forumThreads[resort.slug];
  const board = forum ? '<div class="forum-thread"><h3>Форум Винского</h3><a class="text-link" href="https://forum.awd.ru/viewtopic.php?t=' + forum.topic +
    '" target="_blank" rel="noopener">' + esc(forum.title) + '</a><p>' + (forum.detail ? esc(forum.detail) + ' ' : '') +
    'Архив обсуждения · <time datetime="' + forum.date + '">' + dateLabel(forum.date) + '</time></p></div>' : '';
  const channel = resort && resortChannels[resort.slug];
  const channelLink = channel ? '<a class="text-link" href="https://t.me/s/' + channel + '" target="_blank" rel="noopener">Открыть Telegram курорта</a>' : '';
  const scope = resort ? 'resort-updates' : 'section wrap home-updates';
  return '<section class="' + scope + '" id="updates" data-updates="' + (resort?.slug ?? '') + '" aria-labelledby="updates-title"><div class="updates-heading"><h2 id="updates-title">' +
    (resort ? 'Обновления курорта' : 'Свежие обновления курортов') + '</h2><div class="update-controls" data-update-controls hidden><button type="button" aria-label="Предыдущие обновления" data-update-dir="-1">‹</button>' +
    '<button type="button" aria-label="Следующие обновления" data-update-dir="1">›</button></div></div><p class="update-status" data-update-status role="status"' +
    (fallback.length ? ' hidden' : '') + '>Загружаем обновления…</p><div class="update-track" data-update-track tabindex="0" role="region" aria-label="Лента обновлений"' +
    (fallback.length ? '' : ' hidden') + '>' + fallback.join('') + '</div>' + channelLink + board + '</section>';
}

function regionStrip(edits) {
  const tiles = homeRegions.map(r => {
    const photo = photoForSlot(edits, 'home-region', r.slug);
    return '<a class="region-tile" href="#catalog" data-region-shortcut="' + esc(r.group) + '">' +
      (photo ? imageTag({...photo, alt:''}) : '') + '<span>' + esc(r.group) + '</span></a>';
  });
  return '<nav class="wrap region-strip" aria-label="Подборки по регионам" data-region-carousel>' +
    '<div class="region-track" id="region-track" data-region-track role="group" aria-label="Карточки регионов" tabindex="0">' +
    tiles.join('') + '</div><div class="region-controls" data-region-controls hidden><button type="button" aria-label="Предыдущий регион" aria-controls="region-track" data-region-prev>' +
    icon('left', 21) + '</button><button type="button" aria-label="Следующий регион" aria-controls="region-track" data-region-next>' +
    icon('right', 21) + '</button></div></nav>';
}

const homeTitle = 'Горнолыжные курорты России 2026/27 — карта и каталог' + seoSuffix;
const homeDescription = 'Где кататься на лыжах и сноуборде в России: каталог горнолыжных курортов, интерактивная карта, уровень сервиса, доступность цен, снег и новости.';
const homeCoverSrcset = HOME_COVER.mobile.map(({path, width}) => path + ' ' + width + 'w').join(', ');

function homeFaqSection() {
  const accordion = (question, answer) => '<details name="home-faq" class="faq-item"><summary><span>' +
    esc(question) + '</span><span class="faq-icon" aria-hidden="true"></span></summary>' + answer + '</details>';
  const items = homeFaq.map(({question, answer, link}) => accordion(question, '<p>' + esc(answer) +
    (link ? '<br><a class="text-link" href="' + esc(link.href) + '">' + esc(link.label) + '</a>' : '') + '</p>')).join('');
  const riding = ridingFaq.map(({question, items, note}) => accordion(question,
    '<dl class="faq-terms">' + items.map(([name, slug, definition]) => {
      const count = resortCount(catalogResorts.filter(r => r.types.includes(name)).length);
      return '<div><dt>' + esc(name) + '</dt><dd>' + esc(definition) +
        ' <a class="text-link" href="/?ride=' + slug + '#catalog" data-ride="' + esc(name) + '" aria-label="' +
        esc(name + ' — показать в каталоге, ' + count) + '">' + count + ' ' + icon('right', 14) + '</a></dd></div>';
    }).join('') + '</dl>' + (note ? '<p class="faq-tip">' + esc(note) + '</p>' : ''))).join('');
  return '<section class="home-faq" id="faq" aria-labelledby="faq-title"><div class="wrap home-faq-layout">' +
    '<h2 id="faq-title">Частые вопросы</h2><div class="faq-list">' + items + '</div>' +
    '<h3 id="faq-riding">Виды катания</h3><div class="faq-list">' + riding + '</div></div></section>';
}

function home(allArticles, mapView, edits, ride) {
  const options = ridingFaq.flatMap(group => group.items);
  const cover = photoForSlot(edits, 'home-hero', 'home');
  const coverImage = imageTag(cover, {eager: true});
  const mobileSrcset = cover.edited ? cover.mobileSrc : homeCoverSrcset;
  const coverMarkup = mobileSrcset
    ? '<picture><source media="(max-width: 545px)" srcset="' + esc(mobileSrcset) + '" sizes="100vw">' + coverImage + '</picture>'
    : coverImage;
  const featured = resortBySlug.get(cover.edited ? cover.featuredResort : 'dombay');
  const caption = featured ? '<a class="hero-caption" href="' + resortPath(featured.slug) + '">' + icon('pin', 14) +
    '<span>' + esc(cover.edited ? featured.name + ', ' + featured.region : 'Домбай, Карачаево-Черкесия') + '</span></a>' : '';
  const body = '<section class="hero"><div class="hero-media">' + coverMarkup + '</div><div class="hero-shade"></div><div class="wrap hero-inner"><h1 class="hero-brand">' + esc(SITE_NAME) + '</h1><p class="hero-title">Горнолыжные курорты России</p><div class="hero-bottom"><p>Выберите, где кататься этой зимой. Сравните курорты на карте и узнайте, что со снегом.</p><div class="hero-actions"><a class="button primary" href="#catalog">' +
    icon('mountain', 19) + 'Выбрать курорт</a><a class="button glass" href="#catalog" data-open-map>' + icon('map', 18) + 'Карта курортов</a></div></div>' + caption + '</div></section>' + regionStrip(edits) +
    '<section class="wrap catalog section' + (mapView ? ' map-view' : '') + '" id="catalog"><div class="section-head catalog-heading"><div><h2>Куда поехать кататься</h2><p>Сравните курорты по регионам, сервису и доступности цен.</p></div><div class="view-switch" aria-label="Вид каталога"><button type="button" data-view="list" aria-pressed="' + !mapView + '">' + icon('grid', 16) +
    'Каталог</button><button type="button" data-view="map" aria-pressed="' + mapView + '">' + icon('map', 16) + 'Карта</button></div></div>' +
    '<form class="resort-search-form" id="resort-search-form" role="search" action="/#catalog"><div class="search-composer"><label class="search-field">' + icon('search', 21) +
    '<input id="resort-search" type="search" placeholder="Где хотите покататься?" aria-label="Поиск по курорту, городу или региону" autocomplete="off" enterkeyhint="search" maxlength="100"></label>' +
    '<button class="search-submit" type="submit" aria-label="Найти курорты">' + icon('arrowUp', 20) + '</button>' +
    '<div class="search-suggestions" id="resort-search-suggestions" role="listbox" aria-label="Подсказки по курортам и городам" hidden></div></div>' +
    '<div class="search-prompts" aria-label="Примеры запросов">' + ['Рядом с Москвой', 'Где покататься новичку?', 'Вечернее катание'].map(prompt =>
      '<button type="button" data-search-prompt>' + prompt + '</button>').join('') + '</div></form>' +
    '<div class="filter-row"><div class="select-field">' +
    '<select id="region-filter" data-site-choice aria-label="Регион"><option value="">Все регионы</option>' + homeRegionGroups.map(group => '<optgroup label="' + group + '"><option value="group:' + group + '">Весь регион · ' + group + '</option>' + [...new Set(resorts.filter(r => r.group === group).map(r => r.region))].map(region => '<option>' + esc(region) + '</option>').join('') + '</optgroup>').join('') +
    '<optgroup label="Катка в больших городах">' + cities.filter(city => city.resorts.length).map(city => '<option value="city:' + city.slug + '">' + esc(city.name) + '</option>').join('') + '<option value="city:all">Все склоны около городов</option></optgroup></select></div><div class="select-field"><select id="type-filter" data-site-choice aria-label="Вид катания"><option value="">Всё катание</option>' + options.map(([name, slug]) =>
      '<option data-ride-slug="' + slug + '"' + (slug === ride ? ' selected' : '') + '>' + esc(name) + '</option>').join('') +
    '</select></div></div><a class="riding-help text-link" href="#faq-riding">Что означают виды катания?</a><div class="catalog-layout"><div class="results" id="resort-results"><div class="results-meta"><span id="result-count" aria-live="polite">' + resortCount(catalogResorts.length) +
    '</span><div class="sort"><select id="sort" data-site-choice aria-label="Сортировка курортов"><option value="default">По умолчанию</option><option value="service">По уровню сервиса</option><option value="budget">По доступности цен</option></select></div></div><div class="resort-grid" id="resort-grid">' +
    catalogResorts.map(r => resortCard({...r, photo: photoForSlot(edits, 'home-card', r.slug)})).join('') + '</div><button hidden id="show-more-resorts" class="button light show-more" type="button">Показать ещё курорты</button><div class="empty" id="empty-results" hidden><h3>Курорты не найдены</h3><p>Попробуйте другое название или измените фильтры.</p><button class="button light" id="reset-search" type="button">Сбросить фильтры</button></div></div><aside class="catalog-map">' +
    mapBlock(catalogResorts) + '</aside></div><details class="rating-note"><summary>Как читать оценки</summary><p>🏂🏂🏂 — самая длинная трасса больше 1,5 км, общая длина больше 5 км. 🏂🏂 — самая длинная трасса от 1 км, общая длина больше 2 км. 🏂 — остальные склоны и курорты, где данные о длине уточняются.</p><p>Звёзды показывают уровень сервиса. В оценке учитываются выбор жилья, прокат, школы и инфраструктура. Чем больше знаков ₽, тем выше уровень цен. Стоимость конкретного тарифа смотрите в разделе ски-пассов.</p></details></section>' +
    updatesSection(null, allArticles) + recentSection('Последние новости', allArticles.filter(a => a.kind === 'news'), '/novosti') +
    recentSection('Советы для поездки', allArticles.filter(a => a.kind === 'guide'), '/zhurnal') + homeFaqSection();
  return pageShell({ title: homeTitle, description: homeDescription, path: '/', image: {...cover, original: cover.src}, body, map: true, schema: {
    '@context':'https://schema.org', '@type':'ItemList', name:'Горнолыжные курорты России',
    itemListElement: catalogResorts.map((r, i) => ({'@type':'ListItem', position: i + 1, url: SITE_URL + resortPath(r.slug), name:r.name}))
  }});
}

function crumb(parent, title, backPath = '/') {
  return '<nav class="crumb" aria-label="Хлебные крошки"><a href="' + backPath + '">' + esc(parent) + '</a><span aria-hidden="true">/</span><span>' + esc(title) + '</span></nav>';
}

function snowValue(r) {
  return '<div class="snow-value" data-snow="' + r.snowLat + ',' + r.snowLon + '"><div class="weather-summary"><strong data-temperature>—</strong><span data-condition role="status">Загружаем погоду…</span></div>' +
    '<dl class="weather-metrics" hidden><div data-weather-metric hidden><dt>Ощущается</dt><dd data-feels></dd></div><div data-weather-metric hidden><dt>Ветер</dt><dd data-wind></dd></div>' +
    '<div data-weather-metric hidden><dt>Снежный покров</dt><dd data-depth></dd></div><div data-weather-metric hidden><dt>Прогноз снега на 24 часа</dt><dd data-snowfall></dd></div></dl><small data-snow-time></small></div>';
}

function resortGallery(photos) {
  const gallery = photos.filter(Boolean).map(img => '<figure><button class="gallery-open" type="button" aria-label="' + esc('Открыть фото: ' + img.alt) + '" data-gallery="' + esc(img.original) +
    '" data-caption="' + esc(img.alt) + '">' + imageTag(img) + '</button><figcaption>' + esc(img.alt) + ' · ' + photoCredit(img) + '</figcaption></figure>').join('');
  return gallery ? '<section id="gallery"><h2>Фотогалерея</h2><div class="gallery">' + gallery + '</div></section>' : '';
}

const galleryDialog = '<dialog id="gallery-dialog"><button class="dialog-close" type="button" aria-label="Закрыть фотографию">×</button><figure><img alt=""><figcaption></figcaption></figure></dialog>';

function resortDetail(r, allArticles) {
  const related = allArticles.filter(a => a.resort === r.slug);
  const ownNews = related.filter(a => a.kind === 'news');
  const relatedGuides = related.filter(a => a.kind === 'guide');
  const gallery = resortGallery([r.photo, r.further]);
  const title = r.name + ' — горнолыжный курорт, трассы, снег и карта' + seoSuffix;
  const description = r.summary + ' На странице курорта есть карта, виды катания и оценка снега.';
  const updates = resortChannels[r.slug] || forumThreads[r.slug] || ownNews.length ? updatesSection(r, ownNews) : '';
  const operator = r.slug === 'dombay' ? 'https://dombai-kd.ru/' : r.slug === 'tsey' ? 'https://tseyski.ru/' :
    r.slug === 'cheget' ? null : r.url;
  const conditions = operator === r.url ? r.live : operator;
  const picture = r.photo ? '<div class="hero-media">' + imageTag(r.photo, {eager:true}) + '</div><div class="hero-shade"></div>' : '';
  const body = '<div class="wrap detail">' + crumb('Горнолыжные', r.name) + '<section class="detail-hero">' + picture + '<div class="detail-hero-content"><div class="season">' +
    icon('pin', 16) + esc(r.region) + '</div><h1>' + esc(r.name) + '</h1><p>' + esc(r.summary) + '</p>' + pisteBadge(r) + '</div></section><nav class="anchors" aria-label="О курорте"><a href="#overview">Обзор</a><a href="#riding">Виды катания</a><a href="#ski-pass">Ски-пассы</a><a href="#snow">Погода и снег</a>' +
    (updates ? '<a href="#updates">Обновления</a>' : '') + (gallery ? '<a href="#gallery">Галерея</a>' : '') + '<a href="#location">Карта</a><a href="#news">Новости</a></nav>' + pisteStatsBlock(r, true) +
    '<div class="detail-layout"><div><section id="overview" class="prose"><h2>О курорте</h2><p>' + esc(r.about) + '</p>' + ridingDetails(r) + '<h3>Как добраться</h3><p>' + esc(r.arrival) + '</p></section>' + skiPassSection(r) + '<section id="snow" class="prose"><h2>Погода и снег на склоне</h2><div class="snow-panel">' +
    snowValue(r) + '<p>Модельные данные для района склонов от <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>.' +
    (conditions ? ' <a href="' + esc(conditions) + '" target="_blank" rel="noopener">Проверить условия у курорта</a>.' : '') + '</p></div></section>' + updates +
    gallery +
    '<section id="location"><h2>Курорт на карте</h2>' + mapBlock([r], true) + '</section><section id="news"><div class="section-head"><h2>Новости курорта</h2><a class="text-link" href="/novosti">Все новости</a></div>' +
    (ownNews.length ? '<div class="related">' + ownNews.map(articleCard).join('') + '</div>' : '<div class="notice">Новостей о курорте пока нет.' + (operator ? ' Проверьте обновления на <a href="' + esc(operator) + '" target="_blank" rel="noopener">сайте курорта</a>.' : '') + '</div>') +
    '</section><section><div class="section-head"><h2>Советы для поездки</h2><a class="text-link" href="/zhurnal">Все статьи</a></div><div class="related">' +
    (relatedGuides.length ? relatedGuides : guides.slice(0, 2)).map(articleCard).join('') + '</div></section></div><aside class="detail-aside"><div class="card aside-card"><h2>Коротко о курорте</h2><p class="location">' +
    icon('pin') + esc(r.place) + '</p>' + ratingRows(r) + (operator ? '<a class="button primary" href="' + esc(operator) + '" target="_blank" rel="noopener">Сайт курорта</a>' : '') +
    '<a class="text-link" href="' + osmLink(r) + '" target="_blank" rel="noopener">Открыть в OpenStreetMap</a>' + compareButton(r) + '</div></aside></div>' + resortComparisonWidget(r) + '</div>' +
    galleryDialog;
  return pageShell({ title, description, image:r.photo, path:resortPath(r.slug), active:'/', body, map:true, schema:{
    '@context':'https://schema.org', '@type':'SkiResort', name:r.name, description, url:SITE_URL+resortPath(r.slug),
    image:r.photo ? new URL(r.photo.original, SITE_URL).href : undefined, geo:{'@type':'GeoCoordinates', latitude:r.lat, longitude:r.lon},
    address:{'@type':'PostalAddress', addressCountry:'RU', addressRegion:r.region, addressLocality:r.place}
  }});
}

const sectionMeta = {
  news: { path:'/novosti', heading:'Новости горнолыжных курортов', title:'Новости горнолыжных курортов России' + seoSuffix, description:'Открытие горнолыжных сезонов, изменения в работе курортов и новости трасс со ссылками на источники.' },
  guide: { path:'/zhurnal', heading:'Журнал о катании', title:'Советы горнолыжникам и сноубордистам' + seoSuffix, description:'Практические советы по выбору горнолыжного курорта, экипировке и планированию зимней поездки.' }
};
function sectionHeader(heading, description) {
  return '<div class="subheader"><div class="wrap"><h1>' + esc(heading) + '</h1><p>' + esc(description) + '</p></div></div>';
}
function articlesIndex(kind, allArticles, category) {
  const section = sectionMeta[kind];
  const meta = category ? {heading:category.name, title:category.name + ' — Журнал' + seoSuffix,
    description:'Статьи журнала «' + SITE_NAME + '» в категории «' + category.name + '».', path:journalCategoryPath(category.slug)} : section;
  const articles = allArticles.filter(item => item.kind === kind && (!category || item.category?.slug === category.slug));
  const navigation = kind === 'guide' ? journalCategoryNavigation(allArticles, category?.slug) : '';
  return pageShell({ ...meta, active:section.path, body: sectionHeader(meta.heading, meta.description) + '<section class="wrap section">' + navigation +
    '<div class="section-head"><h2>' + (kind === 'news' ? 'Последние публикации' : 'Практические материалы') +
    '</h2></div><div class="article-grid">' + articles.map(articleCard).join('') + '</div></section>' });
}
async function articleDetail(item, photos) {
  const meta = sectionMeta[item.kind];
  const r = catalogResorts.find(r => r.slug === item.resort);
  const image = photos?.get('cover') || item.image || r?.photo || heroPhoto;
  const {markup: blocks, resortSlugs} = await renderJournalBody(item.body, photos);
  const dates = item.kind === 'guide' ? articleDates(item) : '<time datetime="' + item.date + '">' + dateLabel(item.date) + '</time>';
  const body = '<div class="wrap detail"><div class="reader">' + crumb(item.kind === 'news' ? 'Новости' : 'Журнал', item.title, meta.path) + '<article class="prose text-article"><div class="location">' +
    dates + (item.category ? articleCategoryLink(item.category) : '') + '</div><h1>' + esc(item.title) + '</h1><p class="lead">' + esc(item.description) + '</p>' + (item.kind === 'guide' ? authorByline(item.author) : '') + '<figure class="reader-image">' + imageTag(image, { eager:true }) + '<figcaption>' + photoCredit(image) + '</figcaption></figure>' + blocks + (item.source ? '<p><a href="' + esc(item.source) + '" target="_blank" rel="noopener">Источник новости</a></p>' : '') +
    (r ? '<p><a class="button light" href="' + resortPath(r.slug) + '">Карточка курорта «' + esc(r.name) + '»</a></p>' : '') + articleComparisonWidget(item, resortSlugs) + journalResortLinks(item) + '</article></div></div>';
  return pageShell({ title:item.seoTitle, description:item.description, path:articlePath(item), active:meta.path, image, body, article:true, schema:{
    '@context':'https://schema.org', '@type':item.kind === 'news' ? 'NewsArticle' : 'Article', headline:item.title,
    description:item.description, datePublished:item.date, dateModified:item.updatedAt, image:new URL(image.original, SITE_URL).href, mainEntityOfPage:SITE_URL+articlePath(item),
    author:authorSchema(item.author), publisher:{'@type':'Organization', name:SITE_NAME}
  }});
}

function snowFilters() {
  const choices = [
    ['snow', 'snow', 'Идёт снег', 'Снег идёт прямо сейчас.'],
    ['fresh', 'powder', 'Свежий снег', 'Снегопад закончился. За последние 24 часа выпало от 5 см снега.'],
    ['ski', 'mountain', 'Погода для лыж', 'Сейчас от −6 до 0 °C. Снег шёл от 24 до 72 часов назад.'],
    ['sun', 'sun', 'Солнечно', 'В ближайшие 48 часов днём будет ясно или почти ясно минимум три часа подряд.'],
    ['thaw', 'drop', 'Снег тает', 'Сейчас выше 0 °C. При такой температуре снег может таять.'],
    ['dry', 'calendar', 'Без снегопадов', 'За последние 7 суток снег не выпадал. На склонах может сохраняться снежный покров.']
  ];
  return '<div class="snow-filters" data-snow-filters hidden>' +
    '<div class="snow-options" role="group" aria-label="Выберите погоду на склоне">' +
    choices.map(([key, symbol, label, hint]) =>
      '<button type="button" data-weather-choice="' + key + '" data-hint="' + esc(hint) + '" aria-pressed="false" aria-controls="snow-cards">' +
      icon(symbol,20) + '<span>' + label + '</span><b data-total>—</b></button>').join('') +
    '</div><div class="snow-feedback"><strong role="status" data-matches></strong>' +
    '<button class="text-link" type="button" data-snow-reset hidden>Все курорты</button><span data-rule></span></div></div>';
}

function snowIndex() {
  const title = 'Снег на горнолыжных курортах России — условия катания' + seoSuffix;
  const description = 'Узнайте, где идёт снег, где ждать солнца и куда поехать кататься.';
  const body = sectionHeader('Погода и снег на курортах', description) + '<section class="wrap section snow-list"><div class="section-head"><h2>Условия на склонах</h2></div><p class="muted snow-disclaimer">Данные <a class="text-link" href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. Проверяйте открытие трасс на сайте курорта.</p>' + snowFilters() + '<div class="snow-grid" id="snow-cards">' +
    resorts.map(r => '<article class="card snow-card"><div class="location">' + icon('pin', 15) + esc(r.region) + '</div><h3><a href="' + resortPath(r.slug) + '">' + esc(r.name) +
    '</a></h3><p class="snow-reason" data-snow-reason hidden></p>' + snowValue(r) + '<div class="chips">' + r.types.map(type => '<span>' + esc(type + (ridingProfiles[r.slug].nearby.includes(type) ? ' с гидом в районе' : '')) + '</span>').join('') + '</div><a class="text-link" href="' + esc(r.live) + '" target="_blank" rel="noopener">Проверить условия у курорта</a></article>').join('') +
    '</div></section>';
  return pageShell({title, description, path:'/sneg', body});
}

function creditsPage(edits) {
  const images = [...new Map(catalogResorts.flatMap(r => [r.photo, r.further]).concat(heroPhoto, [...edits.values()]).filter(Boolean).map(img => [img.original, img])).values()];
  return pageShell({ title:'Фотографии и источники' + seoSuffix, description:'Ссылки на оригиналы, авторов и лицензии фотографий зимних курортов.', path:'/foto', body:
    sectionHeader('Источники фотографий', 'Авторы, оригиналы и лицензии фотографий портала. Превью могут быть кадрированы под формат карточек.') +
    '<section class="wrap section"><ul class="credit-list">' + images.map(img => '<li>' + esc(img.alt) + ' · ' + photoCredit(img) +
      (img.license ? '' : ' · Лицензия не указана') + '</li>').join('') + '</ul></section>' });
}

function markdownEditorFields(body = '', {required = true} = {}) {
  return '<label>Загрузить текст из файла<input type="file" id="editor-file" accept=".md,.txt,text/markdown,text/plain"><small>Файл .md или .txt в UTF-8. До 64 КБ и 15 000 знаков. Текст появится ниже.</small></label><p class="form-status" id="editor-file-status" role="status"></p>' +
    '<label>Текст материала<textarea name="body"' + (required ? ' required' : '') + ' rows="12" maxlength="15000" placeholder="## Первый раздел&#10;Текст раздела.&#10;&#10;### Подраздел&#10;Текст подраздела.">\n' + esc(body) +
    '</textarea><small>Поддерживаются заголовки H2 и H3, выделения, списки, таблицы и ссылки.</small></label>' +
    '<button class="button light" type="button" data-markdown-preview aria-controls="editor-markdown-preview">Предпросмотр Markdown</button><p class="form-status" data-markdown-status role="status"></p><div id="editor-markdown-preview" class="prose editor-markdown-preview" hidden></div>';
}

function editorPage(categories, authors) {
  const form =
    '<form class="editor-form card" id="editor-form" method="post" action="/api/admin/pages"><label>Раздел<select name="kind"><option value="guide">Журнал</option><option value="news">Новости</option></select></label>' +
    '<label data-guide-category>Категория<select name="category">' + categoryOptions(categories) + '</select></label>' + authorPicker(authors) +
    '<label>Заголовок страницы (H1)<input name="title" required maxlength="120"></label><label>Адрес страницы<input name="slug" required maxlength="80" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="kak-vybrat-kurort"><small>Строчные латинские буквы, цифры и дефисы.</small></label>' +
    '<label>SEO title<input name="seoTitle" required maxlength="120"></label><label>SEO description<textarea name="description" required maxlength="220" rows="2"></textarea></label>' +
    '<label>Курорт<select name="resort"><option value="">Без привязки</option>' + catalogResorts.map(r => '<option value="' + r.slug + '">' + esc(r.name) + '</option>').join('') +
    '</select></label><label>Ссылка на источник (если есть)<input type="url" name="source" placeholder="https://"></label>' + markdownEditorFields() +
    '<button class="button primary" type="submit">Опубликовать страницу</button><p class="form-status" role="status" aria-live="polite"></p></form>';
  return editorShell('articles', 'Публикация новостей и статей с отдельным адресом и SEO-полями.', '<h2>Новая публикация</h2>' + form);
}

function notFound() {
  return pageShell({title:'Страница не найдена' + seoSuffix, description:'Страница не найдена.', path:'/404', robots:'noindex', body:sectionHeader('Страница не найдена', 'Перейдите в каталог, чтобы выбрать зимний курорт.')+'<section class="wrap section"><a class="button primary" href="/">Вернуться в каталог</a></section>'});
}
