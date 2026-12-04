function compareButton(resort) {
  return '<button class="button light compare-button" type="button" aria-pressed="false" data-compare-resort="' + esc(resort.slug) +
    '" data-resort-name="' + esc(resort.name) + '" aria-label="' + esc('Добавить к сравнению: ' + resort.name) + '">Сравнить</button>';
}

function compareBar() {
  return '<aside class="compare-bar" data-compare-bar aria-label="Выбранные для сравнения курорты" hidden><div class="wrap compare-bar-inner">' +
    '<p class="compare-selection" data-compare-selection role="status"></p><div class="compare-bar-actions"><button type="button" class="button light" data-compare-clear>Очистить</button>' +
    '<a class="button primary" href="/sravnenie" data-compare-link>Открыть сравнение</a></div></div></aside>';
}

function distanceLabel(resort) {
  return '≈ ' + resort.cityDistance + ' км от центра по прямой';
}

function citySection() {
  const title = 'Катка в больших городах';
  const description = 'Горнолыжные склоны в городах-миллионниках и рядом с ними. Расстояния указаны от центра города по прямой.';
  const alphabetical = [...cities].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  const venues = alphabetical.flatMap(city => catalogResorts.filter(resort => resort.slug === city.resort));
  const links = alphabetical.map(city => '<a href="#city-' + city.slug + '">' + esc(city.name) + '</a>').join('');
  const groups = alphabetical.map(city => {
    const venue = venues.find(resort => resort.slug === city.resort);
    const trip = catalogResorts.find(resort => resort.slug === city.trip);
    const tripLink = trip ? '<p class="city-extra-link">Поездка на выходные · <a class="text-link" href="' + resortPath(trip.slug) + '">' + esc(trip.name) + '</a></p>' : '';
    return '<section class="city-group" id="city-' + city.slug + '"><h2>' + esc(city.name) + '</h2>' +
      (venue ? resortCard(venue, {showCity: false}) : '<div class="notice"><p>' + esc(city.note) + '</p></div>') + tripLink + '</section>';
  }).join('');
  const body = sectionHeader(title, description) + '<section class="wrap section city-section"><nav class="city-links" aria-label="Выбор города">' + links +
    '</nav><div class="city-map">' + mapBlock(venues) + '</div><div class="city-grid">' + groups + '</div></section>';
  return pageShell({title: title + seoSuffix, description, path: '/goroda', body, map: true});
}

function cityResortDetail(resort, articles) {
  const related = articles.filter(item => item.resort === resort.slug);
  const publications = related.length ? '<section><h2>Публикации о курорте</h2><div class="related">' +
    related.map(articleCard).join('') + '</div></section>' : '';
  const overview = '<div class="detail-layout"><div><section class="prose"><h2>Катание</h2><ul>' + resort.features.map(feature => '<li>' + esc(feature) + '</li>').join('') +
    '</ul><div class="chips">' + resort.types.map(type => '<span>' + esc(type) + '</span>').join('') + '</div></section>' +
    '<section class="prose"><h2>Погода на склоне</h2><div class="snow-panel">' + snowValue(resort) +
    '<p>Модельные данные <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>.</p></div></section>' +
    '<section><h2>Склон на карте</h2>' + mapBlock([resort], true) + '</section>' + publications + '</div>';
  const aside = '<aside class="detail-aside"><div class="card aside-card"><h2>Как добраться</h2><p class="location">' + icon('pin') + esc(resort.place) +
    '</p><p class="muted">' + distanceLabel(resort) + '</p><a class="button primary" href="' + esc(resort.url) + '" target="_blank" rel="noopener">' +
    (resort.directory ? 'Описание в справочнике' : 'Сайт комплекса') + '</a><a class="text-link" href="' + osmLink(resort) + '" target="_blank" rel="noopener">Точка в OpenStreetMap</a>' +
    (resort.reference ? '<a class="text-link" href="' + esc(resort.reference) + '" target="_blank" rel="noopener">Описание склона</a>' : '') + compareButton(resort) + '</div></aside></div>';
  const photo = resort.photo;
  const layers = photo ? '<div class="hero-media">' + imageTag(photo, {eager: true}) + '</div><div class="hero-shade"></div>' : '';
  const caption = photo ? '<p class="city-photo-credit">' + esc(photo.alt) + ' · ' + photoCredit(photo) + '</p>' : '';
  const body = '<div class="wrap detail">' + crumb(resort.cityName, resort.name, '/goroda#city-' + resort.city) +
    '<section class="city-resort-hero' + (photo ? ' has-photo' : '') + '">' + layers + '<div class="city-resort-heading">' +
    '<p class="location">' + icon('pin') + esc(resort.region) + '</p><h1>' + esc(resort.name) + '</h1><p>' + esc(resort.summary) + '</p>' + pisteBadge(resort) + '</div>' + compareButton(resort) +
    '</section>' + caption + overview + aside + '</div>';
  return pageShell({title: resort.name + ' — горнолыжный склон, карта и погода' + seoSuffix, description: resort.summary,
    path: resortPath(resort.slug), active: '/goroda', image: photo, body, map: true,
    schema: {'@context': 'https://schema.org', '@type': 'SkiResort', name: resort.name, description: resort.summary, url: SITE_URL + resortPath(resort.slug),
      image: photo?.original, geo: {'@type': 'GeoCoordinates', latitude: resort.lat, longitude: resort.lon}}});
}

function comparePage(slugs) {
  const path = '/sravnenie';
  const title = 'Сравнение курортов';
  const description = 'Выберите два курорта, чтобы сопоставить катание, дорогу и условия на склонах.';
  const selected = [...new Set(slugs)].slice(0, 2).flatMap(slug => catalogResorts.filter(resort => resort.slug === slug));
  const options = [...catalogResorts].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  const field = index => '<label>Курорт ' + (index + 1) + '<select required name="kurort"><option value="">Выберите курорт</option>' +
    options.map(resort => '<option value="' + esc(resort.slug) + '"' + (selected[index]?.slug === resort.slug ? ' selected' : '') + '>' + esc(resort.name) + '</option>').join('') +
    '</select></label>';
  const form = '<form class="compare-form" action="' + path + '" method="get" data-compare-form>' + field(0) + field(1) +
    '<button class="button primary" type="submit">Сравнить</button><p class="form-status" role="status"></p></form>';
  const card = resort => (resort.photo ? imageTag(resort.photo, {className: 'compare-resort-photo'}) : '') + '<a class="compare-resort-title" href="' + resortPath(resort.slug) + '">' + esc(resort.name) + '</a><p class="muted">' + esc(resort.summary) + '</p>' + pisteBadge(resort);
  const rows = [
    ['Регион', resort => esc(resort.region)],
    ['Где находится', resort => esc(resort.place) + (resort.city ? '<br><span class="muted">' + esc(resort.cityName) + ' · ' + distanceLabel(resort) + '</span>' : '')],
    ['Виды катания', resort => esc(resort.types.join(', '))],
    ['Особенности', resort => esc(resort.features?.join(', ') || resort.tag)],
    ['Уровень сервиса', resort => Number.isFinite(resort.service) ? resort.service + ' из 5' : 'Нет оценки'],
    ['Доступность цен', resort => Number.isFinite(resort.budget) ? resort.budget + ' из 5' : 'Нет оценки'],
    ['Погода на склоне', resort => snowValue(resort)],
    ['Условия и график', resort => '<a class="text-link" href="' + esc(resort.live) + '" target="_blank" rel="noopener">' +
      (resort.directory ? 'Справочник' : 'Сайт курорта') + '</a>']
  ];
  const comparison = selected.length === 2 ? '<div class="compare-table-wrap" tabindex="0" role="region" aria-label="Таблица сравнения двух курортов"><table class="compare-table">' +
    '<thead><tr><th scope="col">Параметр</th>' + selected.map(resort => '<th scope="col">' + card(resort) + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map(([label, cell]) => '<tr><th scope="row">' + label + '</th>' + selected.map(resort => '<td>' + cell(resort) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>' : '<p class="muted">' + (slugs.length === 2 ? 'Выберите два разных курорта.' : 'Можно добавить курорты из каталога, карты или карточки.') + '</p>';
  return pageShell({title: title + seoSuffix, description, path, body: sectionHeader(title, description) + '<section class="wrap section">' + form + comparison + '</section>'});
}
