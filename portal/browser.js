'use strict';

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
          leaflet.fitBounds(group.map(item => [item.lat, item.lon]), { padding:[38, 40], maxZoom:10 });
        } else {
          showResort(r);
        }
      });
    }
  }
  if (window.L) {
    leaflet = L.map(mapNode, { scrollWheelZoom:false, attributionControl:false, minZoom:2, maxZoom:18, zoomControl:false });
    L.control.zoom({ position:'bottomleft' }).addTo(leaflet);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom:19, referrerPolicy:'strict-origin-when-cross-origin' });
    tiles.on('tileload', () => frame.classList.add('tiles-ready'));
    tiles.addTo(leaflet);
    markers = L.layerGroup().addTo(leaflet);
    leaflet.on('zoomend', draw);
    fit();
    draw();
  }
  setMapLocations = (next) => {
    activeItems = next;
    panel.hidden = true;
    const allowed = new Set(next.map(r => r.slug));
    for (const pin of fallbackPins) pin.hidden = !allowed.has(pin.dataset.mapFallback);
    const count = $('#map-count');
    if (count) count.textContent = resortCount(next.length);
    fit();
    draw();
  };
  resizeMap = () => {
    if (!leaflet) return;
    requestAnimationFrame(() => { leaflet.invalidateSize(); fit(); draw(); });
  };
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
  const points = [...new Set(snowBlocks.map(block => block.dataset.snow))];
  const query = new URLSearchParams({ points: points.join(';') });
  fetch('/api/snow?' + query, { signal: AbortSignal.timeout(9000) }).then(response => {
    if (!response.ok) throw new Error('snow temporarily unavailable');
    return response.json();
  }).then(data => {
    for (const block of snowBlocks) {
      const value = data[block.dataset.snow];
      const status = $('[data-condition]', block);
      if (!Number.isFinite(value?.depth)) {
        status.textContent = 'Данные временно недоступны';
        continue;
      }
      $('[data-depth]', block).textContent = value.depth + ' см';
      status.textContent = 'Оценка снежного покрова';
      $('[data-snow-time]', block).textContent = 'Данные на ' + new Intl.DateTimeFormat('ru-RU', {
        dateStyle:'short', timeStyle:'short'
      }).format(new Date(value.time));
    }
  }).catch(() => {
    for (const block of snowBlocks) $('[data-condition]', block).textContent = 'Данные временно недоступны';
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
