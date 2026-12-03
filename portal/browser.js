const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const mapData = $('#map-data');
const locations = mapData ? JSON.parse(mapData.textContent) : [];

for (const image of $$('img[data-original]')) {
  const recover = () => {
    if (image.dataset.original && image.src !== image.dataset.original) {
      image.src = image.dataset.original;
      return;
    }
    image.classList.add('image-unavailable');
  };
  image.addEventListener('error', recover);
  if (image.complete && !image.naturalWidth) recover();
}

function resortCount(count) {
  const digits = count % 100;
  const last = digits % 10;
  const noun = digits >= 11 && digits <= 14 ? 'курортов' : last === 1 ? 'курорт' : last >= 2 && last <= 4 ? 'курорта' : 'курортов';
  return count + ' ' + noun;
}

let setMapLocations = () => {};
let resizeMap = () => {};
const mapNode = $('[data-map]');
if (mapNode) {
  const frame = mapNode.closest('.map-frame');
  const panel = $('.map-selection', frame);
  const fallback = $('.map-fallback', frame);
  const tileStatus = $('[data-map-status]', frame);
  const fallbackPins = $$('[data-map-fallback]', frame);
  const isDetail = mapNode.dataset.map === 'detail';
  let activeItems = locations;
  let leaflet;
  let markers;
  function showResort(resort) {
    panel.replaceChildren();
    const link = document.createElement('a');
    link.href = '/gornolyzhnye/' + resort.slug;
    link.textContent = resort.name;
    const region = document.createElement('span');
    region.textContent = resort.region;
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Закрыть сведения на карте');
    close.textContent = '×';
    close.addEventListener('click', () => { panel.hidden = true; });
    panel.append(link, region, close);
    panel.hidden = false;
  }
  for (const pin of fallbackPins) {
    pin.addEventListener('click', () => {
      const match = activeItems.find(r => r.slug === pin.dataset.mapFallback);
      if (match) showResort(match);
    });
  }
  function fit() {
    if (!leaflet || activeItems.length === 0) return;
    if (activeItems.length === 1) {
      leaflet.setView([activeItems[0].lat, activeItems[0].lon], isDetail ? 13 : 10);
    } else {
      leaflet.fitBounds(activeItems.map(r => [r.lat, r.lon]), { padding: [55, 75], maxZoom: 8 });
    }
  }
  function draw() {
    if (!leaflet) return;
    markers.clearLayers();
    const clusters = new Map();
    for (const r of activeItems) {
      const key = leaflet.getZoom() <= 7 && !isDetail ? r.group : r.slug;
      const group = clusters.get(key) || [];
      group.push(r);
      clusters.set(key, group);
    }
    for (const group of clusters.values()) {
      const cluster = group.length > 1;
      const r = group[0];
      const label = cluster ? r.group + ': ' + resortCount(group.length) : r.name;
      const marker = L.marker([r.lat, r.lon], { title: label, alt: label, icon: L.divIcon({
        className: 'resort-marker',
        html: '<span>' + (cluster ? group.length : '•') + '</span>',
        iconSize: [32, 32], iconAnchor: [16, 16]
      })}).addTo(markers);
      marker.bindTooltip(label);
      marker.on('click', () => {
        if (cluster) {
          leaflet.fitBounds(group.map(item => [item.lat, item.lon]), { padding:[38, 40], maxZoom:10, animate:false });
          if (leaflet.getZoom() <= 7) leaflet.setZoom(8);
        } else {
          showResort(r);
        }
      });
    }
  }
  function initializeMap() {
    if (leaflet || !window.L || !mapNode.clientWidth || !mapNode.clientHeight) return;
    leaflet = L.map(mapNode, {scrollWheelZoom:false, attributionControl:false, minZoom:2, maxZoom:18, zoomControl:false});
    L.control.zoom({ position:'bottomleft' }).addTo(leaflet);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, referrerPolicy:'strict-origin-when-cross-origin'});
    let loadedCurrentTiles = false;
    tiles.on('loading', () => { loadedCurrentTiles = false; });
    tiles.on('tileload', () => { loadedCurrentTiles = true; tileStatus.hidden = true; });
    tiles.on('load', () => { tileStatus.hidden = loadedCurrentTiles; });
    markers = L.layerGroup().addTo(leaflet);
    leaflet.on('zoomend', draw);
    leaflet.setView([58, 65], 3);
    fit();
    tiles.addTo(leaflet);
    draw();
    frame.classList.add('map-ready');
    fallback.hidden = true;
  }
  setMapLocations = (next) => {
    activeItems = next;
    panel.hidden = true;
    const allowed = new Set(next.map(r => r.slug));
    for (const pin of fallbackPins) pin.hidden = !allowed.has(pin.dataset.mapFallback);
    const count = $('#map-count');
    if (count) count.textContent = resortCount(next.length);
    resizeMap();
  };
  resizeMap = () => {
    requestAnimationFrame(() => {
      if (!mapNode.clientWidth || !mapNode.clientHeight) return;
      if (!leaflet) return initializeMap();
      leaflet.invalidateSize({pan: false});
      fit();
      draw();
    });
  };
  initializeMap();
  new ResizeObserver(resizeMap).observe(mapNode);
}

const search = $('#resort-search');
if (search) {
  const region = $('#region-filter');
  const type = $('#type-filter');
  const sort = $('#sort');
  const catalog = $('#catalog');
  const grid = $('#resort-grid');
  const entries = $$('[data-card]', grid);
  const originalIndex = new Map(entries.map((card, i) => [card.dataset.card, i]));
  const matchText = (value) => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  function filter() {
    const words = matchText(search.value.trim()).split(/\s+/).filter(Boolean);
    const found = locations.filter(r =>
      words.every(word => matchText(r.name + ' ' + r.region + ' ' + r.group).includes(word)) &&
      (!region.value || region.value === r.region || region.value === 'group:' + r.group) &&
      (!type.value || r.types.includes(type.value))
    );
    const keys = new Set(found.map(r => r.slug));
    for (const card of entries) card.hidden = !keys.has(card.dataset.card);
    const stars = (element, i) => $$('.stars', element)[i].getAttribute('aria-label').charCodeAt(0);
    const ordered = [...entries].sort((a,b) => sort.value === 'service' ? stars(b, 0) - stars(a, 0) : sort.value === 'budget' ? stars(b, 1) - stars(a, 1) :
      originalIndex.get(a.dataset.card) - originalIndex.get(b.dataset.card));
    for (const card of ordered) grid.append(card);
    $('#result-count').textContent = resortCount(found.length);
    $('#empty-results').hidden = found.length !== 0;
    setMapLocations(found);
  }
  for (const input of [search, region, type, sort]) input.addEventListener(input === search ? 'input' : 'change', filter);
  $('#reset-search').addEventListener('click', () => {
    search.value = ''; region.value = ''; type.value = ''; sort.value = 'default';
    filter();
    search.focus();
  });
  const switchers = $$('[data-view]');
  function setView(view) {
    catalog.classList.toggle('map-view', view === 'map');
    for (const control of switchers) control.setAttribute('aria-pressed', String(control.dataset.view === view));
    resizeMap();
  }
  for (const element of switchers) element.addEventListener('click', () => setView(element.dataset.view));
  for (const tile of $$('[data-region-shortcut]')) tile.addEventListener('click', () => {
    search.value = '';
    type.value = '';
    region.value = 'group:' + tile.dataset.regionShortcut;
    setView('list');
    filter();
  });
  $('[data-open-map]')?.addEventListener('click', () => setView('map'));
  $('[data-search-link]')?.addEventListener('click', () => {
    catalog.scrollIntoView();
    search.focus({ preventScroll:true });
  });
  if (search.value || region.value || type.value || sort.value !== 'default') filter();
}

const dialog = $('#gallery-dialog');
if (dialog) {
  const dialogImage = $('img', dialog);
  for (const shot of $$('[data-gallery]')) shot.addEventListener('click', () => {
    dialogImage.src = shot.dataset.gallery;
    dialogImage.alt = shot.dataset.caption;
    $('figcaption', dialog).textContent = shot.dataset.caption;
    dialog.showModal();
  });
  $('.dialog-close', dialog).addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
}

const snowBlocks = $$('[data-snow]');
if (snowBlocks.length) {
  const conditions = {
    0: 'Ясно', 1: 'Преимущественно ясно', 2: 'Переменная облачность', 3: 'Пасмурно', 45: 'Туман', 48: 'Туман с изморозью',
    51: 'Слабая морось', 53: 'Морось', 55: 'Сильная морось', 56: 'Ледяная морось', 57: 'Ледяная морось',
    61: 'Слабый дождь', 63: 'Дождь', 65: 'Сильный дождь', 66: 'Ледяной дождь', 67: 'Ледяной дождь',
    71: 'Слабый снег', 73: 'Снег', 75: 'Сильный снег', 77: 'Снежные зёрна', 80: 'Небольшой ливень', 81: 'Ливень',
    82: 'Сильный ливень', 85: 'Снежный заряд', 86: 'Сильный снежный заряд', 95: 'Гроза', 96: 'Гроза с градом', 99: 'Гроза с градом'
  };
  const decimals = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 1});
  const degrees = value => String(Math.round(value)).replace(/^-/, '−') + ' °C';
  const points = [...new Set(snowBlocks.map(block => block.dataset.snow))];
  async function loadWeather() {
    try {
      const response = await fetch(weatherForecastUrl(points), {signal: AbortSignal.timeout(6500)});
      if (!response.ok) throw new Error('Open-Meteo ' + response.status);
      const values = weatherReadings(points, await response.json());
      if (Object.keys(values).length) return values;
    } catch {
      // Some networks restrict access to the public provider.
    }
    const query = new URLSearchParams({points: points.join(';')});
    const response = await fetch('/api/weather?' + query, {signal: AbortSignal.timeout(8000)});
    if (!response.ok) throw new Error('weather temporarily unavailable');
    return response.json();
  }
  loadWeather().then(data => {
    for (const block of snowBlocks) {
      const value = data[block.dataset.snow];
      const status = $('[data-condition]', block);
      if (!value) {
        status.textContent = 'Погода временно недоступна';
        continue;
      }
      const currentAvailable = Number.isFinite(value.temperature);
      $('[data-temperature]', block).textContent = currentAvailable ? degrees(value.temperature) : '—';
      status.textContent = conditions[value.code] || (currentAvailable ? 'Сейчас на склоне' : 'Текущая температура недоступна');
      const metrics = {
        feels: Number.isFinite(value.apparent) ? degrees(value.apparent) : '',
        wind: Number.isFinite(value.wind) ? decimals.format(value.wind) + ' м/с' +
          (Number.isFinite(value.gusts) && value.gusts > value.wind ? ', порывы до ' + decimals.format(value.gusts) + ' м/с' : '') : '',
        depth: Number.isFinite(value.depth) ? decimals.format(value.depth) + ' см' : '',
        snowfall: Number.isFinite(value.snowfall) ? decimals.format(value.snowfall) + ' см' : ''
      };
      for (const [label, text] of Object.entries(metrics)) {
        const element = $('[data-' + label + ']', block);
        element.textContent = text;
        element.closest('[data-weather-metric]').hidden = !text;
      }
      $('.weather-metrics', block).hidden = Object.values(metrics).every(text => !text);
      if (value.time) {
        const format = new Intl.DateTimeFormat('ru-RU', {dateStyle:'short', timeStyle:'short', timeZone:value.timezone || 'UTC'});
        $('[data-snow-time]', block).textContent = 'Обновлено ' + format.format(new Date(value.time)) + (value.timezone ? ' по времени курорта' : ' UTC');
      }
    }
  }).catch(() => {
    for (const block of snowBlocks) $('[data-condition]', block).textContent = 'Погода временно недоступна';
  });
}

const updates = $('[data-updates]');
if (updates) {
  const track = $('[data-update-track]', updates);
  const controls = $('[data-update-controls]', updates);
  const status = $('[data-update-status]', updates);
  const previous = $('[data-update-dir="-1"]', controls);
  const next = $('[data-update-dir="1"]', controls);
  const dateFormat = new Intl.DateTimeFormat('ru-RU', {dateStyle: 'medium'});
  const refreshControls = () => {
    const overflow = track.scrollWidth - track.clientWidth;
    controls.hidden = overflow < 3;
    previous.disabled = track.scrollLeft < 3;
    next.disabled = track.scrollLeft >= overflow - 3;
  };
  const step = direction => {
    const cards = [...track.children];
    if (!cards.length) return;
    const distance = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
    track.scrollBy({left: distance * direction});
  };
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  track.addEventListener('scroll', refreshControls, {passive: true});
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  });
  new ResizeObserver(refreshControls).observe(track);

  const createUpdateCard = item => {
    const card = document.createElement('article');
    card.className = 'update-card';
    const meta = document.createElement('p');
    meta.className = 'update-meta';
    meta.textContent = item.resort + ' · ' + item.source;
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = item.title;
    const time = document.createElement('time');
    time.dateTime = item.date;
    time.textContent = dateFormat.format(new Date(item.date));
    heading.append(link);
    card.append(meta, heading, time);
    return card;
  };
  const noUpdates = () => {
    status.hidden = !track.hidden;
    status.textContent = 'Свежих публикаций пока нет.';
  };
  const query = updates.dataset.updates ? '?' + new URLSearchParams({resort: updates.dataset.updates}) : '';
  fetch('/api/updates' + query, {signal: AbortSignal.timeout(9000)}).then(response => {
    if (!response.ok) throw new Error('updates unavailable');
    return response.json();
  }).then(({items}) => {
    if (!items.length) return noUpdates();
    track.replaceChildren(...items.map(createUpdateCard));
    track.hidden = false;
    status.hidden = true;
    refreshControls();
  }).catch(() => {
    if (!track.hidden) return;
    status.textContent = 'Лента временно недоступна.';
  });
}

const editorForm = $('#editor-form');
if (editorForm) {
  editorForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = $('button[type=submit]', editorForm);
    const status = $('.form-status', editorForm);
    submit.disabled = true;
    status.textContent = 'Публикуем страницу…';
    try {
      const response = await fetch('/api/pages', { method:'POST', headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(editorForm))) });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error || 'Публикация временно недоступна.';
        return;
      }
      editorForm.reset();
      const link = document.createElement('a');
      link.href = result.path;
      link.textContent = 'Открыть страницу';
      status.replaceChildren('Страница опубликована. ', link);
    } catch {
      status.textContent = 'Не удалось получить ответ о публикации. Проверьте раздел перед повторной отправкой.';
    } finally {
      submit.disabled = false;
    }
  });
}
