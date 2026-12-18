const skiPriceNumber = new Intl.NumberFormat('ru-RU');
const skiPriceDate = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit'});
const skiBudgetGuide = '/zhurnal/ski-pass-i-byudzhet';
const skiPassAnchor = '#ski-pass';

function skiPrice(value) {
  if (value == null) return '—';
  return skiPriceNumber.format(value) + ' ₽';
}

function resortSkiPrice(resort) {
  const pass = skiPasses[resort.slug];
  const today = pass?.cardUntil || pass?.cardPeriods ? skiPriceDate.format(new Date()) : '';
  const datedCard = pass?.cardPeriods?.find(([start, end]) => start <= today && today <= end)?.[2];
  const card = datedCard || (!pass?.cardUntil || today <= pass.cardUntil ? pass?.card : null);
  if (!card) return pass?.dynamic ? 'Цена по дате' : 'Уточнить цену';
  const [price, unit, from = false] = card;
  return (from ? 'от ' : '') + skiPrice(price) + ' ' + unit;
}

function skiPassCard(resort) {
  const label = skiPasses[resort.slug]?.label || 'Ски-пасс';
  const price = resortSkiPrice(resort);
  return '<a class="ski-pass-card" href="' + resortPath(resort.slug) + skiPassAnchor + '" aria-label="' +
    esc([resort.name, label, price].join(' · ')) + '"><span>' + esc(label) + '</span><strong>' + esc(price) + '</strong></a>';
}

function skiPassSection(resort) {
  const pass = skiPasses[resort.slug] || {};
  const heading = pass.label === 'Подъёмник' ? 'Цены на подъёмник' : 'Цены на ски-пассы';
  const rows = pass.rows || [];
  const hasChildren = rows.some(row => row[3] != null);
  const table = rows.length ? '<div class="ski-table-wrap" tabindex="0" role="region" aria-label="Тарифы на катание"><table>' +
    '<thead><tr><th scope="col">Тариф</th><th scope="col">Когда действует</th><th scope="col">' + (hasChildren ? 'Взрослый' : 'Цена') + '</th>' +
    (hasChildren ? '<th scope="col">' + esc(pass.childLabel || 'Детский') + '</th>' : '') + '</tr></thead><tbody>' + rows.map(([name, period, adult, child]) =>
      '<tr><th scope="row">' + esc(name) + '</th><td>' + esc(period) + '</td><td>' + esc(skiPrice(adult)) + '</td>' +
      (hasChildren ? '<td>' + esc(skiPrice(child)) + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>' : '';
  const note = pass.note || (rows.length ? '' : 'Актуальный прайс на катание пока не подтверждён. Условия и стоимость уточняйте у оператора.');
  // Keep ticket offices and operator tariffs, omit reference articles and directories.
  const source = resort.directory || ['cheget', 'gubakha', 'tsey'].includes(resort.slug) ? null : pass.source || resort.url;
  return '<section class="ski-pass-section" id="ski-pass"><h2>' + heading + '</h2>' +
    (pass.checked ? '<p class="ski-pass-date">Проверено <time datetime="' + esc(pass.checked) + '">' + esc(dateLabel(pass.checked)) + '</time></p>' : '') +
    table + (note ? '<p class="ski-pass-note">' + esc(note) + '</p>' : '') +
    '<div class="ski-pass-links">' + (source ? '<a class="text-link" href="' + esc(source) + '" target="_blank" rel="noopener">' + esc(pass.sourceLabel || (pass.source ? 'Тарифы у оператора' : 'Посмотреть контакты комплекса')) + '</a>' : '') +
    (pass.booking && pass.booking !== source ? '<a class="text-link" href="' + esc(pass.booking) + '" target="_blank" rel="noopener">Выбрать дату и билет</a>' : '') +
    (pass.schedule ? '<a class="text-link" href="' + esc(pass.schedule) + '" target="_blank" rel="noopener">' + esc(pass.scheduleLabel || 'Прайс на весь сезон') + '</a>' : '') +
    '<a class="text-link" href="' + skiBudgetGuide + '">Как посчитать бюджет поездки</a></div></section>';
}

const journalSkiLinks = {
  'pervaya-poezdka': ['arkhyz', 'manzherok', 'sorochany', 'ohta-park'],
  'ski-pass-i-byudzhet': ['sheregesh', 'bolshoy-vudyavr', 'dombay', 'elbrus', 'zavyalikha', 'sok-krasnaya-glinka'],
  'sneg-i-vidimost': ['gornyy-vozdukh', 'gora-sobolinaya', 'bolshoy-vudyavr', 'elbrus'],
  'gde-pokatatsya-na-snouborde-v-rossii': ['roza-khutor', 'sheregesh', 'dombay', 'elbrus']
};

function journalResortLinks(item) {
  const slugs = journalSkiLinks[item.slug];
  if (item.kind !== 'guide' || !slugs) return '';
  const prices = item.slug === 'ski-pass-i-byudzhet';
  const links = slugs.map(slug => catalogResorts.find(resort => resort.slug === slug)).filter(Boolean);
  return '<section class="journal-resort-links"><h2>' + (prices ? 'Тарифы на разных курортах' : 'Страницы курортов') + '</h2><ul>' +
    links.map(resort => '<li><a href="' + resortPath(resort.slug) + (prices ? skiPassAnchor : '') + '">' + esc(resort.name) + '</a></li>').join('') +
    '</ul></section>';
}
