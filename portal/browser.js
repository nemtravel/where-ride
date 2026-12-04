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

let setMapLocations = () => {};
let resizeMap = () => {};
const mapNode = $('[data-map]');
if (mapNode) {
  const frame = mapNode.closest('.map-frame');
  const panel = $('.map-selection', frame);
  const overlay = $('.map-overlay', frame);
  const fallback = $('.map-fallback', frame);
  const tileStatus = $('[data-map-status]', frame);
  const picker = $('[data-map-picker]', frame);
  const pickerLabel = picker?.closest('label');
  const fallbackLinks = $$('[data-map-fallback]', frame);
  const isDetail = mapNode.dataset.map === 'detail';
  let activeItems = locations;
  let leaflet;
  let markers;
  let pins = [];
  let clusterPins = [];
  let drawnItems;
  let drawnZoom;
  const clusterRadius = 54;
  const clusterZoomLimit = 15;
  const badgeOffsets = [[0, -20]];
  for (let y = -216; y <= 216; y += 9) {
    for (let x = -216; x <= 216; x += 9) {
      const length = Math.hypot(x, y);
      if (length >= 18 && length <= 216) badgeOffsets.push([x, y]);
    }
  }
  badgeOffsets.sort(([ax, ay], [bx, by]) => Math.hypot(ax, ay + 20) - Math.hypot(bx, by + 20));

  function layoutPins() {
    const size = leaflet.getSize();
    const mapBounds = mapNode.getBoundingClientRect();
    const header = overlay.getBoundingClientRect();
    const badge = mapNode.querySelector('.resort-marker-label');
    if (!badge) return;
    const {width, height} = badge.getBoundingClientRect();
    const gap = size.x < 400 ? 1 : 2;
    const occupied = [{
      left: header.left - mapBounds.left - 4, right: header.right - mapBounds.left + 4,
      top: header.top - mapBounds.top - 4, bottom: header.bottom - mapBounds.top + 4
    }];
    for (const cluster of clusterPins) {
      const {x, y} = leaflet.latLngToContainerPoint(cluster.getLatLng());
      occupied.push({left: x - 22, right: x + 22, top: y - 22, bottom: y + 22});
    }
    const intersects = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
    for (const pin of pins) {
      const element = pin.getElement();
      if (!element) continue;
      const point = leaflet.latLngToContainerPoint(pin.getLatLng());
      if (point.x < 0 || point.y < 0 || point.x > size.x || point.y > size.y) {
        element.classList.add('resort-marker-offscreen');
        continue;
      }
      element.classList.remove('resort-marker-offscreen');
      let offset;
      for (const candidate of badgeOffsets) {
        const [dx, dy] = candidate;
        const left = point.x + dx - width / 2 - gap;
        const top = point.y + dy - height / 2 - gap;
        const box = {left, top, right: left + width + 2 * gap, bottom: top + height + 2 * gap};
        if (box.left < 2 || box.top < 2 || box.right > size.x - 2 || box.bottom > size.y - 2) continue;
        if (occupied.some(other => intersects(box, other))) continue;
        occupied.push(box);
        offset = candidate;
        break;
      }
      element.classList.toggle('resort-marker-dot-only', !offset);
      const [dx, dy] = offset || [0, 0];
      element.style.setProperty('--pin-x', dx + 'px');
      element.style.setProperty('--pin-y', dy + 'px');
      element.style.setProperty('--pin-line', Math.hypot(dx, dy) + 'px');
      element.style.setProperty('--pin-angle', Math.atan2(dy, dx) + 'rad');
    }
  }
  let wantsFit = true;
  let animationFrame;

  function showResort(resort) {
    if (picker) picker.value = resort.slug;
    const link = document.createElement('a');
    link.href = '/gornolyzhnye/' + resort.slug;
    link.textContent = resort.name;
    const region = document.createElement('span');
    region.textContent = resort.cityName || resort.region;
    const compare = document.createElement('button');
    compare.type = 'button';
    compare.className = 'button light compare-button';
    compare.dataset.compareResort = resort.slug;
    compare.dataset.resortName = resort.name;
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'map-selection-close';
    close.setAttribute('aria-label', 'Закрыть сведения на карте');
    close.textContent = '×';
    close.addEventListener('click', () => {
      panel.hidden = true;
      if (picker) picker.value = '';
    });
    panel.replaceChildren(link, region, compare, close);
    refreshCompareButton(compare);
    panel.hidden = false;
  }

  function fit() {
    if (!activeItems.length) return;
    if (activeItems.length === 1) {
      const [{lat, lon}] = activeItems;
      leaflet.setView([lat, lon], isDetail ? 14 : 11, {animate: false});
    } else {
      leaflet.fitBounds(activeItems.map(r => [r.lat, r.lon]), {
        paddingTopLeft: [28, 112], paddingBottomRight: [28, 38], maxZoom: 10, animate: false
      });
    }
  }

  function groupNearby(items, zoom) {
    const remaining = new Set(items.map(resort => ({
      resort, point: leaflet.project([resort.lat, resort.lon], zoom)
    })));
    const groups = [];
    for (const first of remaining) {
      remaining.delete(first);
      const group = [first];
      for (const neighbor of remaining) {
        if (first.point.distanceTo(neighbor.point) > clusterRadius) continue;
        group.push(neighbor);
        remaining.delete(neighbor);
      }
      groups.push(group);
    }
    return groups;
  }

  function addCluster(group, zoom) {
    const points = group.map(({resort}) => [resort.lat, resort.lon]);
    const bounds = L.latLngBounds(points);
    const {lat, lon} = group[0].resort;
    const title = resortCount(group.length);
    const cluster = L.marker([lat, lon], {
      title,
      riseOnHover: true,
      zIndexOffset: 500,
      icon: L.divIcon({className: 'resort-cluster', html: String(group.length), iconSize: [40, 40]})
    }).addTo(markers);
    const element = cluster.getElement();
    element.setAttribute('aria-label', title + '. Приблизить карту');
    element.dataset.mapCluster = String(group.length);
    const expand = () => {
      panel.hidden = true;
      if (picker) picker.value = '';
      const fittedZoom = leaflet.getBoundsZoom(bounds, false, [64, 130]);
      const nextZoom = Math.min(clusterZoomLimit, Math.max(zoom + 1, fittedZoom));
      leaflet.setView(bounds.getCenter(), nextZoom, {animate: false});
    };
    cluster.on('click', expand);
    element.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      event.stopPropagation();
      expand();
      mapNode.focus({preventScroll: true});
    });
    clusterPins.push(cluster);
  }

  function addResortPin(resort) {
    const pin = L.marker([resort.lat, resort.lon], {
      title: resort.name,
      riseOnHover: true,
      icon: L.divIcon({
        className: 'resort-marker',
        html: '<span class="resort-marker-label" aria-hidden="true">' + resort.initials + '</span>',
        iconSize: [10, 10],
        iconAnchor: [5, 5]
      })
    }).addTo(markers);
    const element = pin.getElement();
    element.setAttribute('aria-label', resort.name);
    element.dataset.mapResort = resort.slug;
    pin.bindTooltip(resort.name);
    pin.on('click', () => showResort(resort));
    pins.push(pin);
  }

  function draw() {
    const zoom = leaflet.getZoom();
    if (drawnItems !== activeItems || drawnZoom !== zoom) {
      drawnItems = activeItems;
      drawnZoom = zoom;
      markers.clearLayers();
      pins = [];
      clusterPins = [];
      if (zoom < clusterZoomLimit) {
        for (const group of groupNearby(activeItems, zoom)) {
          if (group.length > 1) addCluster(group, zoom);
          else addResortPin(group[0].resort);
        }
      } else {
        activeItems.forEach(addResortPin);
      }
    }
    layoutPins();
  }

  picker?.addEventListener('change', () => {
    const resort = activeItems.find(item => item.slug === picker.value);
    if (!resort) {
      panel.hidden = true;
      fit();
      return;
    }
    leaflet.setView([resort.lat, resort.lon], Math.max(12, leaflet.getZoom()), {animate: false});
    showResort(resort);
  });

  function initializeMap() {
    if (!window.L) return;
    leaflet = L.map(mapNode, {scrollWheelZoom: false, attributionControl: false, minZoom: 2, maxZoom: 18, zoomControl: false});
    L.control.zoom({position: 'bottomleft', zoomInTitle: 'Увеличить масштаб', zoomOutTitle: 'Уменьшить масштаб'}).addTo(leaflet);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin'});
    let loadedCurrentTiles = false;
    tiles.on('loading', () => { loadedCurrentTiles = false; });
    tiles.on('tileload', () => { loadedCurrentTiles = true; tileStatus.hidden = true; });
    tiles.on('load', () => { tileStatus.hidden = loadedCurrentTiles; });
    markers = L.layerGroup().addTo(leaflet);
    leaflet.setView([56, 61], 3);
    fit();
    wantsFit = false;
    tiles.addTo(leaflet);
    if (pickerLabel) pickerLabel.hidden = !activeItems.length;
    draw();
    leaflet.on('moveend', draw);
    frame.classList.add('map-ready');
    fallback.hidden = true;
  }

  resizeMap = () => {
    cancelAnimationFrame(animationFrame);
    animationFrame = requestAnimationFrame(() => {
      if (!mapNode.clientWidth || !mapNode.clientHeight) return;
      if (!leaflet) return initializeMap();
      leaflet.invalidateSize({pan: false});
      if (wantsFit) {
        fit();
        wantsFit = false;
      }
      draw();
    });
  };

  setMapLocations = next => {
    const count = $('#map-count', frame);
    if (count) count.textContent = resortCount(next.length);
    if (next.length === activeItems.length && next.every((resort, index) => resort.slug === activeItems[index].slug)) return;
    activeItems = next;
    wantsFit = true;
    panel.hidden = true;
    const allowed = new Set(next.map(r => r.slug));
    for (const link of fallbackLinks) link.closest('li').hidden = !allowed.has(link.dataset.mapFallback);
    if (picker) {
      picker.value = '';
      for (const option of picker.options) option.hidden = Boolean(option.value && !allowed.has(option.value));
      pickerLabel.hidden = !leaflet || !next.length;
    }
    resizeMap();
  };
  resizeMap();
  new ResizeObserver(resizeMap).observe(mapNode);
}

const search = $('#resort-search');
if (search) {
  const region = $('#region-filter');
  const type = $('#type-filter');
  const sort = $('#sort');
  const catalog = $('#catalog');
  const grid = $('#resort-grid');
  const entries = new Map($$('[data-card]', grid).map(card => [card.dataset.card, card]));
  const showMore = $('#show-more-resorts');
  const pageSize = 8;
  let visibleLimit = pageSize;
  const matchText = (value) => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
  function filter() {
    const words = matchText(search.value.trim()).split(/\s+/).filter(Boolean);
    const found = locations.filter(r =>
      words.every(word => matchText([r.name, r.place, r.region, r.group, r.cityName].join(' ')).includes(word)) &&
      (!region.value || region.value === r.region || region.value === 'group:' + r.group || region.value === 'city:' + r.city) &&
      (!type.value || r.types.includes(type.value))
    );
    const ordered = [...found];
    if (sort.value === 'service' || sort.value === 'budget') {
      ordered.sort((a, b) => (b[sort.value] ?? 0) - (a[sort.value] ?? 0));
    }
    const visible = new Set(ordered.slice(0, visibleLimit).map(resort => resort.slug));
    for (const [slug, card] of entries) card.hidden = !visible.has(slug);
    for (const resort of ordered) grid.append(entries.get(resort.slug));
    $('#result-count').textContent = resortCount(found.length);
    $('#empty-results').hidden = found.length !== 0;
    showMore.hidden = ordered.length <= visibleLimit;
    setMapLocations(found);
  }
  const restart = () => { visibleLimit = pageSize; filter(); };
  for (const input of [search, region, type, sort]) input.addEventListener(input === search ? 'input' : 'change', restart);
  showMore.addEventListener('click', () => { visibleLimit += pageSize; filter(); });
  $('#reset-search').addEventListener('click', () => {
    search.value = ''; region.value = ''; type.value = ''; sort.value = 'default';
    restart();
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
    restart();
  });
  $('[data-open-map]')?.addEventListener('click', () => setView('map'));
  $('[data-search-link]')?.addEventListener('click', () => {
    catalog.scrollIntoView();
    search.focus({preventScroll: true});
  });
  restart();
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
  async function loadWeather(points) {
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
  const points = [...new Set(snowBlocks.map(block => block.dataset.snow))];
  const batches = [];
  for (let start = 0; start < points.length; start += weatherBatchSize) {
    batches.push(points.slice(start, start + weatherBatchSize));
  }
  Promise.allSettled(batches.map(loadWeather)).then(results => {
    const data = Object.assign({}, ...results.filter(result => result.status === 'fulfilled').map(result => result.value));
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

const comparisonStorage = 'katka-comparison';
const compareBar = $('[data-compare-bar]');
const compareForm = $('[data-compare-form]');
let compared = [];
try {
  const saved = JSON.parse(localStorage.getItem(comparisonStorage) || '[]');
  if (Array.isArray(saved)) compared = saved.filter(item => /^[a-z0-9-]+$/.test(item?.slug) && typeof item.name === 'string').slice(0, 2);
} catch {}

function refreshCompareButton(button) {
  const alreadyAdded = compared.some(resort => resort.slug === button.dataset.compareResort);
  button.setAttribute('aria-pressed', String(alreadyAdded));
  button.setAttribute('aria-label', (alreadyAdded ? 'Убрать из сравнения ' : 'Добавить к сравнению ') + button.dataset.resortName);
  button.textContent = alreadyAdded ? 'В сравнении' : 'Сравнить';
}

function renderCompareBar(message) {
  for (const button of $$('[data-compare-resort]')) refreshCompareButton(button);
  if (!compareBar) return;
  compareBar.hidden = !compared.length;
  document.body.classList.toggle('has-compare-bar', compared.length > 0);
  const text = compared.map(resort => resort.name).join(' и ');
  $('[data-compare-selection]', compareBar).textContent = message || (compared.length === 1 ? text + ' · выберите второй курорт' : text);
  const query = new URLSearchParams(compared.map(resort => ['kurort', resort.slug]));
  $('[data-compare-link]', compareBar).href = '/sravnenie?' + query;
}

function saveComparison() {
  try { localStorage.setItem(comparisonStorage, JSON.stringify(compared)); } catch {}
  renderCompareBar();
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-compare-resort]');
  if (!button) return;
  const slug = button.dataset.compareResort;
  if (compared.some(resort => resort.slug === slug)) {
    compared = compared.filter(resort => resort.slug !== slug);
  } else {
    if (compared.length === 2) {
      renderCompareBar('Выбраны два курорта. Уберите один, чтобы добавить новый.');
      return;
    }
    compared.push({slug, name: button.dataset.resortName});
  }
  saveComparison();
});

$('[data-compare-clear]')?.addEventListener('click', () => {
  compared = [];
  saveComparison();
});

if (compareForm) {
  const inputs = $$('select[name=kurort]', compareForm);
  const status = $('.form-status', compareForm);
  if (inputs.every(input => !input.value)) {
    compared.forEach((resort, index) => {
      if ([...inputs[index].options].some(option => option.value === resort.slug)) inputs[index].value = resort.slug;
    });
  }
  compareForm.addEventListener('submit', event => {
    if (inputs[0].value === inputs[1].value) {
      event.preventDefault();
      status.textContent = 'Выберите два разных курорта.';
      inputs[1].focus();
      return;
    }
    compared = inputs.map(input => ({slug: input.value, name: input.selectedOptions[0].textContent}));
    saveComparison();
  });
}

renderCompareBar();

const editorForm = $('#editor-form');
if (editorForm) {
  const fileInput = $('#editor-file', editorForm);
  const fileStatus = $('#editor-file-status', editorForm);
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    if (!/\.(md|txt)$/i.test(file.name) || file.size > 65536) {
      fileStatus.textContent = 'Выберите файл .md или .txt размером до 64 КБ.';
      fileInput.value = '';
      return;
    }
    try {
      let body = new TextDecoder('utf-8', {fatal: true}).decode(await file.arrayBuffer()).replace(/\r\n?/g, '\n').trim();
      if (file !== fileInput.files[0]) return;
      const titleLine = /\.md$/i.test(file.name) ? /^#\s+([^\n]+)(?:\n|$)/.exec(body) : null;
      if (titleLine) body = body.slice(titleLine[0].length).trimStart();
      if (!body || body.length > 15000 || /\0/.test(body)) {
        fileStatus.textContent = 'Файл должен содержать от 1 до 15 000 знаков текста.';
        fileInput.value = '';
        return;
      }
      const title = editorForm.elements.namedItem('title');
      const seoTitle = editorForm.elements.namedItem('seoTitle');
      if (titleLine && !title.value) title.value = titleLine[1].trim().slice(0, 120);
      if (titleLine && !seoTitle.value) seoTitle.value = (title.value + ' | katka').slice(0, 120);
      editorForm.elements.namedItem('body').value = body;
      fileStatus.textContent = 'Текст загружен из файла «' + file.name + '».';
    } catch {
      if (file !== fileInput.files[0]) return;
      fileStatus.textContent = 'Не удалось прочитать файл. Сохраните его в UTF-8.';
      fileInput.value = '';
    }
  });
  editorForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = $('button[type=submit]', editorForm);
    const status = $('.form-status[aria-live]', editorForm);
    submit.disabled = true;
    status.textContent = 'Публикуем страницу…';
    try {
      const response = await fetch('/api/admin/pages', { method:'POST', headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(editorForm))) });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error || 'Публикация временно недоступна.';
        return;
      }
      editorForm.reset();
      fileStatus.textContent = '';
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
