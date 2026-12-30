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
  return '≈\u00a0' + resort.cityDistance + '\u00a0км от центра по прямой';
}

function citySection(edits, citySlug) {
  const title = 'Катка в больших городах';
  const description = 'Горнолыжные склоны в городах-миллионниках и рядом с ними. Расстояния указаны от центра города по прямой.';
  const selected = cities.find(city => city.slug === citySlug);
  const cityLink = (href, label, active) => '<a href="' + href + '"' + (active ? ' aria-current="true"' : '') + '>' + esc(label) + '</a>';
  const links = cities.map(city => cityLink('/goroda?city=' + city.slug, city.name, city === selected)).join('') +
    cityLink('/goroda', 'Все города', !selected);
  const venues = [];
  const groups = (selected ? [selected] : cities).map(city => {
    const nearby = city.resorts.map(slug => resortWithPhotos(resortBySlug.get(slug), edits)).sort((a, b) => a.cityDistance - b.cityDistance);
    venues.push(...nearby);
    const trip = resortBySlug.get(city.trip);
    const tripLink = trip ? '<p class="city-extra-link">Поездка на выходные · <a class="text-link" href="' + resortPath(trip.slug) + '">' + esc(trip.name) + '</a></p>' : '';
    return '<section class="city-group" id="city-' + city.slug + '"><h2>' + esc(city.name) + '</h2>' +
      (nearby.length ? '<div class="resort-grid">' + nearby.map(resort => resortCard(resort, {showCity: false})).join('') + '</div>' :
        '<div class="notice"><p>' + esc(city.note) + '</p></div>') + tripLink + '</section>';
  }).join('');
  const map = venues.length ? '<div class="city-map">' + mapBlock(venues) + '</div>' : '';
  const body = sectionHeader(title, description) + '<section class="wrap section city-section"><nav class="city-links" aria-label="Выбор города">' + links +
    '</nav>' + map + '<div class="city-grid">' + groups + '</div></section>';
  return pageShell({title: title + seoSuffix, description, path: '/goroda', body, map: Boolean(venues.length)});
}

function cityResortDetail(resort, articles) {
  const related = articles.filter(item => item.resort === resort.slug);
  const publications = related.length ? '<section><h2>Публикации о курорте</h2><div class="related">' +
    related.map(articleCard).join('') + '</div></section>' : '';
  const gallery = resort.further ? resortGallery([resort.further]) : '';
  const overview = '<div class="detail-layout"><div><section class="prose"><h2>Катание</h2>' + ridingDetails(resort) + '</section>' + skiPassSection(resort) +
    '<section class="prose"><h2>Погода на склоне</h2><div class="snow-panel">' + snowValue(resort) +
    '<p>Модельные данные <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>.</p></div></section>' +
    gallery + '<section><h2>Склон на карте</h2>' + mapBlock([resort], true) + '</section>' + publications + '</div>';
  const aside = '<aside class="detail-aside"><div class="card aside-card"><h2>Как добраться</h2><p class="location">' + icon('pin') + esc(resort.place) +
    '</p><p class="muted">' + distanceLabel(resort) + '</p>' +
    (resort.arrival ? '<p>' + esc(resort.arrival) + '</p>' : '') +
    (resort.phone ? '<a class="text-link" href="tel:' + resort.phone.replace(/[^+0-9]/g, '') + '">' + esc(resort.phone) + '</a>' : '') +
    (resort.directory ? '' : '<a class="button primary" href="' + esc(resort.url) + '" target="_blank" rel="noopener">Сайт комплекса</a>') +
    '<a class="text-link" href="' + osmLink(resort) + '" target="_blank" rel="noopener">Точка в OpenStreetMap</a>' + compareButton(resort) + '</div></aside></div>';
  const photo = resort.photo;
  const layers = photo ? '<div class="hero-media">' + imageTag(photo, {eager: true}) + '</div><div class="hero-shade"></div>' : '';
  const caption = photo ? '<p class="city-photo-credit">' + esc(photo.alt) + ' · ' + photoCredit(photo) + '</p>' : '';
  const body = '<div class="wrap detail">' + crumb(resort.cityName, resort.name, '/goroda?city=' + resort.city + '#city-' + resort.city) +
    '<section class="city-resort-hero' + (photo ? ' has-photo' : '') + '">' + layers + '<div class="city-resort-heading">' +
    '<p class="location">' + icon('pin') + esc(resort.region) + '</p><h1>' + esc(resort.name) + '</h1><p>' + esc(resort.summary) + '</p>' + pisteBadge(resort) + '</div>' + compareButton(resort) +
    '</section>' + caption + pisteStatsBlock(resort, true) + overview + aside + resortComparisonWidget(resort) + '</div>' + (gallery ? galleryDialog : '');
  return pageShell({title: resort.name + ' — горнолыжный склон, карта и погода' + seoSuffix, description: resort.summary,
    path: resortPath(resort.slug), active: '/goroda', image: photo, body, map: true,
    schema: {'@context': 'https://schema.org', '@type': 'SkiResort', name: resort.name, description: resort.summary, url: SITE_URL + resortPath(resort.slug),
      image: photo ? new URL(photo.original, SITE_URL).href : undefined, geo: {'@type': 'GeoCoordinates', latitude: resort.lat, longitude: resort.lon}}});
}
