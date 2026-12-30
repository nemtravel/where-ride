const skiPriceNumber = new Intl.NumberFormat('ru-RU');
const skiPriceDate = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit'});
const skiBudgetGuide = '/zhurnal/ski-pass-i-byudzhet';
const skiPassAnchor = '#ski-pass';

function skiPrice(value) {
  if (value == null) return '—';
  return 'от ' + skiPriceNumber.format(value) + ' ₽';
}

function resortSkiPrice(resort) {
  const pass = skiPasses[resort.slug];
  const today = pass?.cardUntil || pass?.cardPeriods ? skiPriceDate.format(new Date()) : '';
  const datedCard = pass?.cardPeriods?.find(([start, end]) => start <= today && today <= end)?.[2];
  const card = datedCard || (!pass?.cardUntil || today <= pass.cardUntil ? pass?.card : null);
  if (!card) return pass?.dynamic ? 'Цена по дате' : 'Уточнить цену';
  const [price, unit] = card;
  return skiPrice(price) + ' ' + unit;
}

function skiPassSummary(resort, label, compact = false) {
  const title = compact ? '<span>' + esc(label) + '</span>' : '<h2>' + esc(label) + '</h2>';
  return '<summary>' + title + '<strong>' + esc(resortSkiPrice(resort)) + '</strong>' + icon('right', 19) + '</summary>';
}

function skiPassCard(resort) {
  const pass = skiPasses[resort.slug] || {};
  const sample = (pass.rows || []).slice(0, 3);
  const preview = sample.length ? (pass.rows.some(row => row[3] != null) ? '<small>Взрослый тариф</small>' : '') + '<dl>' + sample.map(([name, period, adult]) =>
    '<div><dt>' + esc(name) + '<small>' + esc(period) + '</small></dt><dd>' + esc(skiPrice(adult)) + '</dd></div>'
  ).join('') + '</dl>' : '<p>' + esc(pass.note || 'Стоимость уточняйте у оператора.') + '</p>';
  return '<details class="ski-pass-card">' + skiPassSummary(resort, pass.label || 'Ски-пасс', true) +
    '<div class="ski-preview">' + preview + '<a class="text-link" href="' + resortPath(resort.slug) + skiPassAnchor +
    '">Все тарифы и условия' + icon('right',15) + '</a></div></details>';
}

function skiTariffTable(rows, caption, childLabel) {
  const hasChildren = rows.some(row => row[3] != null);
  const standardLabel = hasChildren ? 'Взрослый' : 'Цена';
  const discountLabel = esc(childLabel || 'Детский');
  const priceCell = (amount, label) => '<td><span aria-hidden="true">' + label + '</span>' + esc(skiPrice(amount)) + '</td>';
  return rows.length ? '<div class="ski-table-wrap" tabindex="0" role="region" aria-label="' + esc(caption) + '"><table>' +
    '<thead><tr><th scope="col">Тариф</th><th scope="col">Когда действует</th><th scope="col">' + standardLabel + '</th>' +
    (hasChildren ? '<th scope="col">' + discountLabel + '</th>' : '') + '</tr></thead><tbody>' + rows.map(([name, period, adult, child]) =>
      '<tr><th scope="row">' + esc(name) + '</th><td>' + esc(period) + '</td>' + priceCell(adult, standardLabel) +
      (hasChildren ? priceCell(child, discountLabel) : '') + '</tr>').join('') + '</tbody></table></div>' : '';
}

function skiPassSection(resort) {
  const pass = skiPasses[resort.slug] || {};
  const heading = pass.label === 'Подъёмник' ? 'Цены на подъёмник' : 'Цены на ски-пассы';
  const table = skiTariffTable(pass.rows || [], 'Тарифы на катание', pass.childLabel);
  const rentals = pass.rentals ? '<h3>Прокат на час</h3>' + skiTariffTable(pass.rentals, 'Прокат на час') : '';
  const lesson = pass.lesson ? '<h3>Занятия с инструктором</h3><p class="ski-pass-note">' + esc(pass.lesson) + '</p>' : '';
  const note = pass.note || (table ? '' : 'Актуальный прайс на катание пока не подтверждён. Условия и стоимость уточняйте у оператора.');
  // Keep ticket offices and operator tariffs, omit reference articles and directories.
  const source = resort.directory || ['cheget', 'gubakha', 'tsey'].includes(resort.slug) ? null : pass.source || resort.url;
  return '<section class="ski-pass-section" id="ski-pass"><details>' + skiPassSummary(resort, heading) + '<div class="ski-pass-content">' +
    (pass.checked ? '<p class="ski-pass-date">Проверено <time datetime="' + esc(pass.checked) + '">' + esc(dateLabel(pass.checked)) + '</time></p>' : '') +
    table + (note ? '<p class="ski-pass-note">' + esc(note) + '</p>' : '') +
    rentals + lesson + '<div class="ski-pass-links">' + (source ? '<a class="text-link" href="' + esc(source) + '" target="_blank" rel="noopener">' + esc(pass.sourceLabel || (pass.source ? 'Тарифы у оператора' : 'Посмотреть контакты комплекса')) + '</a>' : '') +
    (pass.booking && pass.booking !== source ? '<a class="text-link" href="' + esc(pass.booking) + '" target="_blank" rel="noopener">Выбрать дату и билет</a>' : '') +
    (pass.schedule ? '<a class="text-link" href="' + esc(pass.schedule) + '" target="_blank" rel="noopener">' + esc(pass.scheduleLabel || 'Прайс на весь сезон') + '</a>' : '') +
    '<a class="text-link" href="' + skiBudgetGuide + '">Как посчитать бюджет поездки</a></div></div></details></section>';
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
