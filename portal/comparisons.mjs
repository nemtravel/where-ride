const comparisonRoot = '/sravnenie';
const comparisonKey = slugs => [...slugs].sort().join('-ili-');
const comparisonPairsByKey = new Map(comparisonPairs.map(pair => [comparisonKey(pair.resorts), pair]));
const comparisonPairPath = slugs => comparisonRoot + '/' +
  (comparisonPairsByKey.get(comparisonKey(slugs))?.resorts.join('-ili-') || comparisonKey(slugs));

function comparisonSlugs(values) {
  return [...new Set(values.slice(0, 2))].filter(slug => resortBySlug.has(slug));
}

function comparisonRedirect(url, slugs) {
  url.pathname = comparisonPairPath(slugs);
  url.searchParams.delete('kurort');
  return Response.redirect(url, 308);
}

function comparisonPairName(slugs) {
  return slugs.map(slug => resortBySlug.get(slug).name).join(' или ');
}

function comparisonPicker(options, selected, label, loadSaved = false) {
  const sorted = [...options].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  const field = index => '<div class="compare-field"><label for="compare-resort-' + (index + 1) + '">Курорт ' + (index + 1) +
    '</label><select required name="kurort" id="compare-resort-' + (index + 1) + '" data-site-choice data-resort-search><option value="">Выберите курорт</option>' +
    sorted.map(resort => '<option value="' + esc(resort.slug) + '" data-region="' + esc([resort.cityName, resort.region].filter(Boolean).join(' · ')) +
      '" data-place="' + esc(resort.place) + '"' + (selected[index] === resort.slug ? ' selected' : '') + '>' + esc(resort.name) + '</option>').join('') +
    '</select></div>';
  return '<form class="compare-form" action="' + comparisonRoot + '" method="get" data-compare-form' + (loadSaved ? ' data-compare-load-saved' : '') + '>' + field(0) + field(1) +
    '<button class="button primary" type="submit">' + esc(label) + '</button><p class="form-status" role="status"></p></form>';
}

function comparisonPairLinks(pairs) {
  if (!pairs.length) return '';
  return '<ul class="compare-pairs">' + pairs.map(pair => '<li><a href="' + comparisonPairPath(pair.resorts) + '">' +
    esc(comparisonPairName(pair.resorts)) + '</a></li>').join('') + '</ul>';
}

function resortComparisonWidget(resort, showRegions = true) {
  const {slugs, bordering} = comparisonSuggestions[resort.slug];
  const suggestions = showRegions ? slugs : [];
  const pairs = comparisonPairs.filter(pair => pair.resorts.includes(resort.slug) &&
    !pair.resorts.some(slug => suggestions.includes(slug)));
  const cards = suggestions.map(slug => {
    const other = resortBySlug.get(slug);
    const pair = [resort.slug, slug];
    const drop = mountainStats[slug].drop;
    return '<a class="regional-pair" href="' + comparisonPairPath(pair) + '">' +
      '<span class="sr-only">Сравнить курорты «' + esc(resort.name) + '» и </span>' +
      '<span class="regional-name">' + esc(other.name) + '</span><span>' + esc(other.region) + '</span>' +
      '<span class="regional-stats"><span>Трассы ' + esc(pisteStats(other).total) + '</span>' +
      (drop ? '<span>Перепад ' + altitudeLabel(drop) + '</span>' : '') + '</span>' + icon('right', 21) + '</a>';
  }).join('');
  return '<section id="comparisons" class="compare-widget" aria-labelledby="compare-widget-title"><h2 id="compare-widget-title">Сравнить курорт «' +
    esc(resort.name) + '» с другими</h2>' +
    (cards ? (bordering ? '<h3>Соседние регионы</h3>' : '') + '<div class="regional-pairs">' + cards + '</div>' : '') +
    comparisonPairLinks(pairs) +
    '<a class="button light" href="' + comparisonRoot + '?kurort=' + encodeURIComponent(resort.slug) + '">Выбрать второй курорт</a></section>';
}

const journalComparisonResorts = {
  'gornolyzhnye-kurorty-podmoskovya': ['sorochany', 'volen'],
  'gde-pokatatsya-na-snouborde-v-rossii': ['roza-khutor', 'krasnaya-polyana', 'gazprom-polyana', 'sheregesh', 'bolshoy-vudyavr', 'elbrus', 'dombay']
};

function articleComparisonWidget(item, linkedSlugs) {
  const editorialSlugs = item.kind === 'guide' ? [...(journalComparisonResorts[item.slug] || []), ...(journalSkiLinks[item.slug] || [])] : [];
  const slugs = [...new Set([item.resort, ...editorialSlugs, ...linkedSlugs])].filter(slug => resortBySlug.has(slug));
  if (!slugs.length) return '';
  if (slugs.length === 1) return resortComparisonWidget(resortBySlug.get(slugs[0]), false);
  const pairs = comparisonPairs.filter(pair => pair.resorts.every(slug => slugs.includes(slug)));
  const selected = slugs.slice(0, 2);
  return '<section class="compare-widget" aria-labelledby="compare-widget-title"><h2 id="compare-widget-title">Сравнить курорты из статьи</h2>' +
    comparisonPicker(catalogResorts, selected, 'Сравнить выбранные курорты') + comparisonPairLinks(pairs) + '</section>';
}

function comparisonShare(path, name) {
  const url = SITE_URL + path;
  const message = name + ' · сравнение курортов';
  const telegram = 'https://t.me/share/url?' + new URLSearchParams({url, text:message});
  const whatsapp = 'https://wa.me/?text=' + encodeURIComponent(message + '\n' + url);
  return '<div class="compare-share" aria-label="Поделиться сравнением" role="group">' +
    '<a class="button light" href="' + esc(telegram) + '" target="_blank" rel="noopener">Отправить в Telegram</a>' +
    '<a class="button light" href="' + esc(whatsapp) + '" target="_blank" rel="noopener">Отправить в WhatsApp</a>' +
    '<button class="button light" type="button" data-copy-comparison="' + esc(url) + '" hidden>Скопировать ссылку</button>' +
    '<p class="form-status" data-compare-share-status role="status"></p></div>';
}

function comparisonVerdict(pair) {
  if (!pair) return '';
  return '<section class="compare-verdict" aria-labelledby="compare-verdict-title"><h2 id="compare-verdict-title">Какой курорт выбрать</h2>' +
    '<div class="compare-verdict-grid">' + pair.verdict.map(([label, text]) => '<div class="card"><h3>' + esc(label) + '</h3><p>' + esc(text) + '</p></div>').join('') + '</div>' +
    '<p class="compare-sources muted">Источники: ' + pair.sources.map(([label, url]) => '<a class="text-link" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + '</a>').join(' · ') + '</p></section>';
}

function comparePage(slugs, edits) {
  const hasPair = slugs.length === 2;
  const pair = hasPair ? comparisonPairsByKey.get(comparisonKey(slugs)) : null;
  const selected = (pair?.resorts || slugs).map(slug => resortWithPhotos(resortBySlug.get(slug), edits));
  const path = hasPair ? comparisonPairPath(slugs) : comparisonRoot;
  const name = hasPair ? comparisonPairName(pair?.resorts || slugs) : '';
  const heading = hasPair ? name + ': что выбрать' : 'Сравнение курортов';
  const title = hasPair ? name + ' — сравнение трасс и цен на ски-пассы' : heading;
  const description = pair?.description || (hasPair ? 'Сравнение курортов: ' + name + '. Трассы, цены на ски-пассы и погода на склонах.' :
    'Выберите два курорта, чтобы сопоставить катание, дорогу и условия на склонах.');
  const form = comparisonPicker(catalogResorts, selected.map(resort => resort.slug), hasPair ? 'Сравнить другую пару' : 'Сравнить', !slugs.length);
  const card = resort => (resort.photo ? imageTag(resort.photo, {className: 'compare-resort-photo'}) : '') + '<a class="compare-resort-title" href="' + resortPath(resort.slug) + '">' + esc(resort.name) + '</a><p class="muted">' + esc(resort.summary) + '</p>' + pisteBadge(resort);
  const rows = [
    ['Регион', resort => esc(resort.region)],
    ['Где находится', resort => esc(resort.place) + (resort.city ? '<br><span class="muted">' + esc(resort.cityName) + ' · ' + distanceLabel(resort) + '</span>' : '')],
    ['Общая длина трасс', resort => esc(pisteStats(resort).total)],
    ['Стоимость катания', resort => {
      const checked = skiPasses[resort.slug]?.checked;
      return '<a class="text-link" href="' + resortPath(resort.slug) + skiPassAnchor + '">' + esc(resortSkiPrice(resort)) + '</a>' +
        (checked ? '<small class="compare-price-date">Проверено <time datetime="' + esc(checked) + '">' + esc(dateLabel(checked)) + '</time></small>' : '');
    }],
    ['Самая длинная трасса', resort => {
      const {longest, longestName} = pisteStats(resort);
      return esc(longest + (longestName ? ' · «' + longestName + '»' : ''));
    }],
    ['Перепад высот', resort => altitudeLabel(mountainStats[resort.slug].drop)],
    ['Высшая точка', resort => altitudeLabel(mountainStats[resort.slug].top)],
    ['Виды катания', resort => {
      const {nearby} = ridingProfiles[resort.slug];
      return esc(resort.types.filter(type => !nearby.includes(type)).join(', ')) +
        (nearby.length ? '<p class="compare-nearby">Отдельно с гидом в районе курорта — ' + esc(nearby.join(', ')) + '.</p>' : '');
    }],
    ['Особенности', resort => esc(ridingProfiles[resort.slug].highlight)],
    ['Что учесть', resort => esc(ridingProfiles[resort.slug].limitation) + ' <a class="text-link" href="' + resortPath(resort.slug) + '#riding">О курорте</a>'],
    ['Уровень сервиса', resort => Number.isFinite(resort.service) ? resort.service + ' из 5' : 'Нет оценки'],
    ['Уровень цен', resort => priceLevelSymbols(resort.budget) || 'Нет оценки'],
    ['Погода на склоне', resort => snowValue(resort)],
    ['Условия и график', resort => '<a class="text-link" href="' + esc(resort.live) + '" target="_blank" rel="noopener">' +
      (resort.directory ? 'Справочник' : 'Сайт курорта') + '</a>']
  ];
  const table = hasPair ? '<div class="compare-table-wrap" tabindex="0" role="region" aria-label="Таблица сравнения двух курортов"><table class="compare-table">' +
    '<thead><tr><th scope="col">Параметр</th>' + selected.map(resort => '<th scope="col">' + card(resort) + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map(([label, cell]) => '<tr><th scope="row">' + label + '</th>' + selected.map(resort => '<td>' + cell(resort) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>' : '';
  const relatedPairs = hasPair ? comparisonPairs.filter(other => other !== pair && other.resorts.some(slug => slugs.includes(slug))) : comparisonPairs;
  const links = relatedPairs.length ? '<section class="compare-links"><h2>' + (hasPair ? 'Другие сравнения' : 'Готовые сравнения') +
    '</h2>' + comparisonPairLinks(relatedPairs) + '</section>' : '';
  const picker = hasPair ? '<section class="compare-picker-section"><h2>Выбрать другие курорты</h2>' + form + '</section>' : form;
  const body = sectionHeader(heading, description) + '<section class="wrap section compare-page">' +
    (hasPair ? comparisonShare(path, name) + comparisonVerdict(pair) + '<h2>Трассы, ски-пассы и условия катания</h2>' + table +
      '<p class="compare-sources muted">Цены зависят от даты, длительности катания и выбранного тарифа. Погода и снег — данные Open-Meteo для района склонов.</p>' + picker : picker) + links + '</section>';
  return pageShell({title:title + seoSuffix, description, path, active:comparisonRoot, image:selected[0]?.photo || selected[1]?.photo, body,
    robots:hasPair && !pair ? 'noindex, follow' : undefined});
}
