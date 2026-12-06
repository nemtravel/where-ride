const brandIcon = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 4.5l3 2 3-2m-6 15 3-2 3 2M4 10l3 .1 1-3m8 10 1-3 3 .1M4 14l3-.1 1 3m8-10 1 3 3-.1"/></svg>';
const icons = {
  pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4 4"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/>',
  mountain: '<path d="M3 19 10 6l4 7 2-3 5 9H3Zm5-9 2 2 2-2"/>',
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

function pageShell({ title, description, path, active = path, image, body, map = false, robots, schema, article = false }) {
  const canonical = SITE_URL + path;
  const tabs = topPages.map(({path: href, label}) => '<a href="' + href + '"' + (href === active ? ' aria-current="page"' : '') + '>' + label + '</a>').join('');
  const trackPage = path !== '/admin';
  return '<!doctype html><html lang="ru"><head><meta charset="utf-8">' + (trackPage ? metrikaScript : '') +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#ffffff"><title>' +
    esc(title) + '</title><meta name="description" content="' + esc(description) + '"><link rel="canonical" href="' + esc(canonical) + '"><meta property="og:type" content="' + (article ? 'article' : 'website') +
    '"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="' + esc(SITE_NAME) + '"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(description) +
    '"><meta property="og:url" content="' + esc(canonical) + '"><meta property="og:image" content="' + esc((image || heroPhoto).original) + '"><meta name="twitter:card" content="summary_large_image">' +
    (path === '/' ? '<meta name="yandex-verification" content="cc643f002ac7f15a" />' : '') +
    (robots ? '<meta name="robots" content="' + esc(robots) + '">' : '') + '<link rel="icon" href="/assets/icon.svg"><link rel="preconnect" href="https://thumb.wikimedia.org"><link rel="stylesheet" href="/assets/styles.css?v=' + ASSET_VERSION + '">' +
    (map ? '<link rel="stylesheet" href="/assets/leaflet.css"><script defer src="/assets/leaflet.js"></script>' : '') +
    (schema ? '<script type="application/ld+json">' + jsonMarkup(schema) + '</script>' : '') + '<script defer src="/assets/app.js?v=' + ASSET_VERSION + '"></script></head><body>' +
    (trackPage ? metrikaPixel : '') + '<a class="skip" href="#main">К содержанию</a>' +
    '<header class="site-header"><div class="wrap header-inner"><a class="brand" href="/" aria-label="' + esc(SITE_NAME) + ', главная">' + brandIcon + brandLabel + '</a><nav aria-label="Разделы портала">' + tabs +
    '</nav><a class="header-search" href="/#catalog" data-search-link aria-label="Поиск по каталогу">' + icon('search') + '<span>Поиск</span></a></div></header>' +
    '<main id="main">' + body + '</main><footer><div class="wrap footer-inner"><a class="brand" href="/">' + brandIcon + brandLabel + '</a><div>Гид по зимним курортам России</div><div class="footer-links"><a href="/foto">Источники фото</a></div></div></footer>' + (path === '/admin' ? '' : compareBar()) + '</body></html>';
}

function imageTag(photo, { eager = false, className = '' } = {}) {
  return '<img class="' + esc(className) + '" src="' + esc(photo.src) + '" data-original="' + esc(photo.original) + '" alt="' + esc(photo.alt) + '" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">';
}

function photoCredit(photo) {
  const author = '<a href="' + esc(photo.credit) + '" target="_blank" rel="noopener">' + esc(photo.author) + '</a>';
  if (!photo.license) return author;
  const license = photo.licenseUrl ? '<a href="' + esc(photo.licenseUrl) + '" target="_blank" rel="noopener">' + esc(photo.license) + '</a>' : esc(photo.license);
  return author + ' · ' + license;
}

function starRow(label, rating) {
  return '<div class="rating"><span>' + label + '</span><span class="stars" aria-label="' + rating + ' из 5"><span aria-hidden="true">' + '★'.repeat(rating) + '</span><span class="star-muted" aria-hidden="true">' + '★'.repeat(5 - rating) + '</span></span></div>';
}

function ratingRows(r) {
  const rows = [
    ['Уровень сервиса', r.service],
    ['Доступность цен', r.budget]
  ].filter(([, value]) => Number.isInteger(value));
  return rows.length ? '<div class="ratings">' + rows.map(([label, value]) => starRow(label, value)).join('') + '</div>' : '';
}

function pisteBadge(resort) {
  const [longest, total] = pisteLengths[resort.slug] || [];
  const level = longest > 1500 && total > 5000 ? 3 : longest >= 1000 && total > 2000 ? 2 : 1;
  const known = level > 1 || (longest ?? Infinity) < 1000 || (total ?? Infinity) <= 2000;
  const label = known ? 'Протяжённость трасс — ' + level + ' из 3' : 'Длина трасс уточняется';
  return '<span class="piste-badge" role="img" aria-label="' + esc(label) + '" title="' + esc(label) + '" data-piste-level="' + level + '">' + '🏂'.repeat(level) + '</span>';
}

function resortCard(r, {showCity = true} = {}) {
  const picture = r.photo ? '<a href="' + resortPath(r.slug) + '" class="card-photo" tabindex="-1" aria-hidden="true">' + imageTag(r.photo) +
    '<span class="photo-tag">' + esc(r.photo.area ? 'Фото местности' : r.tag) + '</span></a>' : '';
  const position = r.city ? (showCity ? r.cityName + ' · ' : '') + distanceLabel(r) : r.region;
  const facts = r.features ? '<div class="chips">' + r.features.slice(0, 3).map(feature => '<span>' + esc(feature) + '</span>').join('') + '</div>' :
    ratingRows(r);
  return '<article class="card resort-card' + (r.city ? ' local-resort-card' : '') + '" data-card="' + r.slug + '">' + picture +
    '<div class="card-body"><div class="card-meta"><div class="location">' + icon('pin', 14) + esc(position) + '</div>' + pisteBadge(r) + '</div><h3><a href="' + resortPath(r.slug) + '">' + esc(r.name) +
    '</a></h3><p>' + esc(r.summary) + '</p>' + facts + compareButton(r) + '</div></article>';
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
  const picker = single ? '' : '<label class="map-picker" hidden><span class="sr-only">Курорт на карте</span><select data-map-picker>' +
    '<option value="">Найти курорт</option>' + [...items].sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(resort =>
      '<option value="' + esc(resort.slug) + '">' + esc(resort.name) + '</option>').join('') + '</select></label>';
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

function articleCard(item) {
  const label = item.kind === 'news' ? 'Новости' : 'Советы';
  return '<article class="card article-card"><a class="card-photo" href="' + articlePath(item) + '" aria-hidden="true" tabindex="-1">' + imageTag(item.image || heroPhoto) +
    '</a><div class="card-body"><div class="location">' + label + (item.kind === 'news' ? ' · <time datetime="' + item.date + '">' + dateLabel(item.date) : '') +
    (item.kind === 'news' ? '</time>' : '') + '</div><h3><a href="' + articlePath(item) + '">' + esc(item.title) + '</a></h3><p>' + esc(item.description) + '</p></div></article>';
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

function regionStrip(groups) {
  const tiles = groups.map(group => {
    const r = resorts.find(resort => resort.group === group);
    return '<a class="region-tile" href="#catalog" data-region-shortcut="' + esc(group) + '">' +
      imageTag({...r.photo, alt:''}) + '<span>' + esc(group) + '</span></a>';
  });
  return '<nav class="wrap region-strip" aria-label="Быстрый выбор региона">' + tiles.join('') + '</nav>';
}

const homeTitle = 'Горнолыжные курорты России 2026/27 — карта и каталог' + seoSuffix;
const homeDescription = 'Где кататься на лыжах и сноуборде в России: каталог горнолыжных курортов, интерактивная карта, уровень сервиса, доступность цен, снег и новости.';
function home(allArticles, mapView = false) {
  const groups = [...new Set(resorts.map(resort => resort.group))];
  const options = ['Лыжи', 'Сноуборд', 'Для начинающих', 'Вечернее катание'];
  const body = '<section class="hero"><div class="hero-media">' + imageTag(heroPhoto, { eager: true }) + '</div><div class="hero-shade"></div><div class="wrap hero-inner"><h1 class="hero-brand">' + esc(SITE_NAME) + '</h1><p class="hero-title">Горнолыжные курорты России</p><div class="hero-bottom"><p>Выберите, где кататься этой зимой. Сравните курорты на карте и узнайте, что со снегом.</p><div class="hero-actions"><a class="button primary" href="#catalog">' +
    icon('mountain', 19) + 'Выбрать курорт</a><a class="button glass" href="#catalog" data-open-map>' + icon('map', 18) + 'Карта курортов</a></div></div><a class="hero-caption" href="' + resortPath('dombay') + '">' + icon('pin', 14) +
    '<span>Домбай, Карачаево-Черкесия</span></a></div></section>' + regionStrip(['Кавказ', 'Сибирь', 'Северо-Запад']) +
    '<section class="wrap catalog section' + (mapView ? ' map-view' : '') + '" id="catalog"><div class="section-head catalog-heading"><div><h2>Куда поехать кататься</h2><p>Сравните курорты по регионам, сервису и доступности цен.</p></div><div class="view-switch" aria-label="Вид каталога"><button type="button" data-view="list" aria-pressed="' + !mapView + '">' + icon('grid', 16) +
    'Каталог</button><button type="button" data-view="map" aria-pressed="' + mapView + '">' + icon('map', 16) + 'Карта</button></div></div><div class="filter-row"><label class="search-field">' + icon('search', 20) +
    '<input id="resort-search" type="search" placeholder="Курорт, город или регион" aria-label="Поиск по курорту, городу или региону" maxlength="100"></label><label class="select-field"><span class="sr-only">Регион</span>' +
    '<select id="region-filter"><option value="">Все регионы</option>' + groups.map((group) => '<optgroup label="' + group + '"><option value="group:' + group + '">Весь регион · ' + group + '</option>' + [...new Set(resorts.filter(r => r.group === group).map(r => r.region))].map(region => '<option>' + esc(region) + '</option>').join('') + '</optgroup>').join('') +
    '<optgroup label="Катка в больших городах"><option value="group:Рядом с городами">Все склоны около городов</option>' + cities.filter(city => city.resort).map(city => '<option value="city:' + city.slug + '">' + esc(city.name) + '</option>').join('') + '</optgroup></select></label><label class="select-field"><span class="sr-only">Вид катания</span><select id="type-filter"><option value="">Всё катание</option>' + options.map(option => '<option>' + option + '</option>').join('') +
    '</select></label></div><div class="catalog-layout"><div class="results" id="resort-results"><div class="results-meta"><span id="result-count" aria-live="polite">' + resortCount(catalogResorts.length) +
    '</span><label class="sort"><span class="sr-only">Сортировка курортов</span><select id="sort"><option value="default">По умолчанию</option><option value="service">По уровню сервиса</option><option value="budget">По доступности цен</option></select></label></div><div class="resort-grid" id="resort-grid">' +
    catalogResorts.map(r => resortCard(r)).join('') + '</div><button hidden id="show-more-resorts" class="button light show-more" type="button">Показать ещё курорты</button><div class="empty" id="empty-results" hidden><h3>Курорты не найдены</h3><p>Попробуйте другое название или измените фильтры.</p><button class="button light" id="reset-search" type="button">Сбросить фильтры</button></div></div><aside class="catalog-map">' +
    mapBlock(catalogResorts) + '</aside></div><details class="rating-note"><summary>Как читать оценки</summary><p>🏂🏂🏂 — самая длинная трасса больше 1,5 км, общая длина больше 5 км. 🏂🏂 — самая длинная трасса от 1 км, общая длина больше 2 км. 🏂 — остальные склоны и курорты, где данные о длине уточняются.</p><p>Звёзды — ориентиры для сравнения в каталоге. В сервисе учитываются выбор жилья, прокат, школы и инфраструктура. Чем больше звёзд доступности, тем проще собрать бюджетную поездку. Перед покупкой сверяйте цены с курортом.</p></details></section>' +
    updatesSection(null, allArticles) + recentSection('Последние новости', allArticles.filter(a => a.kind === 'news'), '/novosti') + recentSection('Советы для поездки', allArticles.filter(a => a.kind === 'guide'), '/zhurnal');
  return pageShell({ title: homeTitle, description: homeDescription, path: '/', body, map: true, schema: {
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

function resortDetail(r, allArticles) {
  const related = allArticles.filter(a => a.resort === r.slug);
  const ownNews = related.filter(a => a.kind === 'news');
  const relatedGuides = related.filter(a => a.kind === 'guide');
  const gallery = [r.photo, r.further].filter(Boolean).map(img => '<figure><button class="gallery-open" type="button" aria-label="' + esc('Открыть фото: ' + img.alt) + '" data-gallery="' + esc(img.original) +
    '" data-caption="' + esc(img.alt) + '">' + imageTag(img) + '</button><figcaption>' + esc(img.alt) + ' · ' + photoCredit(img) + '</figcaption></figure>').join('');
  const title = r.name + ' — горнолыжный курорт, трассы, снег и карта' + seoSuffix;
  const description = r.summary + ' На странице курорта есть карта, виды катания и оценка снега.';
  const updates = resortChannels[r.slug] || forumThreads[r.slug] || ownNews.length ? updatesSection(r, ownNews) : '';
  const picture = r.photo ? '<div class="hero-media">' + imageTag(r.photo, {eager:true}) + '</div><div class="hero-shade"></div>' : '';
  const body = '<div class="wrap detail">' + crumb('Горнолыжные', r.name) + '<section class="detail-hero">' + picture + '<div class="detail-hero-content"><div class="season">' +
    icon('pin', 16) + esc(r.region) + '</div><h1>' + esc(r.name) + '</h1><p>' + esc(r.summary) + '</p>' + pisteBadge(r) + '</div></section><nav class="anchors" aria-label="О курорте"><a href="#overview">Обзор</a><a href="#snow">Погода и снег</a>' +
    (updates ? '<a href="#updates">Обновления</a>' : '') + (gallery ? '<a href="#gallery">Галерея</a>' : '') + '<a href="#location">Карта</a><a href="#news">Новости</a></nav>' +
    '<div class="detail-layout"><div><section id="overview" class="prose"><h2>О курорте</h2><p>' + esc(r.about) + '</p><h3>Трассы и катание</h3><p>' + esc(r.ride) +
    '</p><div class="chips">' + r.types.map(type => '<span>' + esc(type) + '</span>').join('') + '</div><h3>Как добраться</h3><p>' + esc(r.arrival) + '</p></section><section id="snow" class="prose"><h2>Погода и снег на склоне</h2><div class="snow-panel">' +
    snowValue(r) + '<p>Модельные данные для района склонов от <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. <a href="' + esc(r.live) + '" target="_blank" rel="noopener">Проверить условия у курорта</a>.</p></div></section>' + updates +
    (gallery ? '<section id="gallery"><h2>Фотогалерея</h2><div class="gallery">' + gallery + '</div></section>' : '') +
    '<section id="location"><h2>Курорт на карте</h2>' + mapBlock([r], true) + '</section><section id="news"><div class="section-head"><h2>Новости курорта</h2><a class="text-link" href="/novosti">Все новости</a></div>' +
    (ownNews.length ? '<div class="related">' + ownNews.map(articleCard).join('') + '</div>' : '<div class="notice">Новостей о курорте пока нет. Проверьте обновления на <a href="' + esc(r.url) + '" target="_blank" rel="noopener">сайте курорта</a>.</div>') +
    '</section><section><div class="section-head"><h2>Советы для поездки</h2><a class="text-link" href="/zhurnal">Все статьи</a></div><div class="related">' +
    (relatedGuides.length ? relatedGuides : guides.slice(0, 2)).map(articleCard).join('') + '</div></section></div><aside class="detail-aside"><div class="card aside-card"><h2>Коротко о курорте</h2><p class="location">' +
    icon('pin') + esc(r.place) + '</p>' + ratingRows(r) + '<a class="button primary" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + (r.slug === 'dombay' ? 'Справочник курорта' : 'Сайт курорта') +
    '</a><a class="text-link" href="' + osmLink(r) + '" target="_blank" rel="noopener">Открыть в OpenStreetMap</a>' + compareButton(r) + '</div></aside></div></div>' +
    '<dialog id="gallery-dialog"><button class="dialog-close" type="button" aria-label="Закрыть фотографию">×</button><figure><img alt=""><figcaption></figcaption></figure></dialog>';
  return pageShell({ title, description, image:r.photo, path:resortPath(r.slug), active:'/', body, map:true, schema:{
    '@context':'https://schema.org', '@type':'SkiResort', name:r.name, description, url:SITE_URL+resortPath(r.slug),
    image:r.photo?.original, geo:{'@type':'GeoCoordinates', latitude:r.lat, longitude:r.lon},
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
function articlesIndex(kind, allArticles) {
  const meta = sectionMeta[kind];
  return pageShell({ ...meta, body: sectionHeader(meta.heading, meta.description) + '<section class="wrap section"><div class="section-head"><h2>' +
    (kind === 'news' ? 'Последние публикации' : 'Практические материалы') + '</h2></div><div class="article-grid">' + allArticles.filter(a => a.kind === kind).map(articleCard).join('') + '</div></section>' });
}
function articleDetail(item) {
  const meta = sectionMeta[item.kind];
  const r = catalogResorts.find(r => r.slug === item.resort);
  const image = item.image || r?.photo || heroPhoto;
  const blocks = parseBody(item.body).map(({level,text}) => '<' + (level ? 'h' + level : 'p') + '>' + esc(text) + '</' + (level ? 'h' + level : 'p') + '>').join('');
  const body = '<div class="wrap detail"><div class="reader">' + crumb(item.kind === 'news' ? 'Новости' : 'Журнал', item.title, meta.path) + '<article class="prose text-article"><div class="location"><time datetime="' + item.date + '">' +
    dateLabel(item.date) + '</time></div><h1>' + esc(item.title) + '</h1><p class="lead">' + esc(item.description) + '</p><figure class="reader-image">' + imageTag(image, { eager:true }) + '<figcaption>' + photoCredit(image) + '</figcaption></figure>' + blocks + (item.source ? '<p><a href="' + esc(item.source) + '" target="_blank" rel="noopener">Источник новости</a></p>' : '') +
    (r ? '<p><a class="button light" href="' + resortPath(r.slug) + '">Карточка курорта «' + esc(r.name) + '»</a></p>' : '') + '</article></div></div>';
  return pageShell({ title:item.seoTitle, description:item.description, path:articlePath(item), active:meta.path, image, body, article:true, schema:{
    '@context':'https://schema.org', '@type':item.kind === 'news' ? 'NewsArticle' : 'Article', headline:item.title,
    description:item.description, datePublished:item.date, image:image.original, mainEntityOfPage:SITE_URL+articlePath(item),
    author:{'@type':'Organization', name:SITE_NAME, url:SITE_URL}, publisher:{'@type':'Organization', name:SITE_NAME}
  }});
}

function snowIndex() {
  const title = 'Снег на горнолыжных курортах России — условия катания' + seoSuffix;
  const description = 'Сравните глубину снежного покрова на горнолыжных курортах и проверьте официальную информацию о трассах.';
  const body = sectionHeader('Погода и снег на курортах', description) + '<section class="wrap section"><div class="section-head"><h2>Условия на склонах</h2></div><p class="muted snow-disclaimer">Модельные данные <a class="text-link" href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>. Открытие трасс и подъёмников подтверждает курорт.</p><div class="snow-grid">' +
    resorts.map(r => '<article class="card snow-card"><div class="location">' + icon('pin', 15) + esc(r.region) + '</div><h3><a href="' + resortPath(r.slug) + '">' + esc(r.name) +
    '</a></h3>' + snowValue(r) + '<div class="chips">' + r.types.map(type => '<span>' + esc(type) + '</span>').join('') + '</div><a class="text-link" href="' + esc(r.live) + '" target="_blank" rel="noopener">Проверить условия у курорта</a></article>').join('') +
    '</div></section>';
  return pageShell({title, description, path:'/sneg', body});
}

function creditsPage() {
  const images = [...new Map(catalogResorts.flatMap(r => [r.photo, r.further]).concat(heroPhoto).filter(Boolean).map(img => [img.original, img])).values()];
  return pageShell({ title:'Фотографии и источники' + seoSuffix, description:'Ссылки на оригиналы, авторов и лицензии фотографий зимних курортов.', path:'/foto', body:
    sectionHeader('Источники фотографий', 'Фотографии с Wikimedia Commons, сайтов курортов и туристических изданий.') +
    '<section class="wrap section"><ul class="credit-list">' + images.map(img => '<li>' + esc(img.alt) + ' · ' + photoCredit(img) + '</li>').join('') + '</ul></section>' });
}

function editorPage() {
  const heading = sectionHeader('Редакция', 'Публикация новостей и статей с отдельным адресом и SEO-полями.');
  const form =
    '<form class="editor-form card" id="editor-form" method="post" action="/api/admin/pages"><label>Раздел<select name="kind"><option value="guide">Журнал</option><option value="news">Новости</option></select></label>' +
    '<label>Заголовок страницы (H1)<input name="title" required maxlength="120"></label><label>Адрес страницы<input name="slug" required maxlength="80" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="kak-vybrat-kurort"><small>Строчные латинские буквы, цифры и дефисы.</small></label>' +
    '<label>SEO title<input name="seoTitle" required maxlength="120"></label><label>SEO description<textarea name="description" required maxlength="220" rows="2"></textarea></label>' +
    '<label>Курорт<select name="resort"><option value="">Без привязки</option>' + catalogResorts.map(r => '<option value="' + r.slug + '">' + esc(r.name) + '</option>').join('') +
    '</select></label><label>Ссылка на источник (если есть)<input type="url" name="source" placeholder="https://"></label><label>Загрузить текст из файла<input type="file" id="editor-file" accept=".md,.txt,text/markdown,text/plain"><small>Файл .md или .txt в UTF-8. До 64 КБ и 15 000 знаков. Текст появится ниже.</small></label><p class="form-status" id="editor-file-status" role="status"></p><label>Текст материала<textarea name="body" required rows="12" maxlength="15000" placeholder="## Первый раздел&#10;Текст раздела.&#10;&#10;### Подраздел&#10;Текст подраздела."></textarea><small>Для заголовков используйте ## и ###. Пустая строка начинает новый абзац.</small></label>' +
    '<button class="button primary" type="submit">Опубликовать страницу</button><p class="form-status" role="status" aria-live="polite"></p></form>';
  return pageShell({title:'Редакция' + seoSuffix, description:'Редактор публикаций портала «' + SITE_NAME + '».', path:'/admin', robots:'noindex, nofollow', body:heading+'<section class="wrap section editor-wrap"><h2>Новая публикация</h2>'+form+'</section>'});
}

function notFound() {
  return pageShell({title:'Страница не найдена' + seoSuffix, description:'Страница не найдена.', path:'/404', robots:'noindex', body:sectionHeader('Страница не найдена', 'Перейдите в каталог, чтобы выбрать зимний курорт.')+'<section class="wrap section"><a class="button primary" href="/">Вернуться в каталог</a></section>'});
}
