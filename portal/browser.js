const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const mapData = $('#map-data');
const locations = mapData ? JSON.parse(mapData.textContent) : [];
const matchText = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');

let openChoice;
function enhanceChoice(select, index) {
  const label = select.labels[0];
  const name = select.getAttribute('aria-label') || label.textContent.trim();
  const field = document.createElement('div');
  field.className = 'site-choice';
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'site-choice-' + index;
  button.className = 'site-choice-toggle';
  button.setAttribute('role', 'combobox');
  const accessibleName = document.createElement('span');
  accessibleName.className = 'sr-only';
  accessibleName.id = button.id + '-name';
  accessibleName.textContent = name;
  button.setAttribute('aria-expanded', 'false');
  if (select.required) button.setAttribute('aria-required', 'true');
  const value = document.createElement('span');
  value.id = button.id + '-value';
  button.setAttribute('aria-labelledby', accessibleName.id + ' ' + value.id);
  button.append(accessibleName, value);
  const menu = document.createElement('div');
  menu.id = button.id + '-options';
  menu.className = 'site-choice-menu';
  menu.setAttribute('role', 'listbox');
  menu.setAttribute('aria-label', name);
  menu.hidden = true;
  button.setAttribute('aria-controls', menu.id);
  field.append(button, menu);
  select.after(field);
  if (label) label.htmlFor = button.id;
  select.hidden = true;
  select.required = false;

  let options = [];
  let active = -1;
  let prefix = '';
  let prefixTime = 0;
  function close() {
    menu.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-activedescendant');
    prefix = '';
    if (openChoice?.field === field) openChoice = null;
  }
  function sync() {
    value.textContent = select.selectedOptions[0]?.label || '';
    close();
  }
  function point(index) {
    options[active]?.row.removeAttribute('data-active');
    active = index;
    const row = options[active].row;
    row.setAttribute('data-active', '');
    button.setAttribute('aria-activedescendant', row.id);
    const item = row.getBoundingClientRect();
    const box = menu.getBoundingClientRect();
    if (item.top < box.top) menu.scrollTop -= box.top - item.top;
    else if (item.bottom > box.bottom) menu.scrollTop += item.bottom - box.bottom;
  }
  function open() {
    const groups = new Map();
    const items = document.createDocumentFragment();
    options = [];
    for (const option of select.options) {
      const group = option.parentElement;
      const grouped = group.tagName === 'OPTGROUP';
      if (option.hidden || option.disabled || (grouped && (group.hidden || group.disabled))) continue;
      const row = document.createElement('div');
      row.id = menu.id + '-' + options.length;
      row.className = 'site-choice-option';
      row.dataset.option = options.length;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(option.selected));
      row.textContent = option.label;
      options.push({option, row});
      if (grouped) {
        if (!groups.has(group)) {
          const section = document.createElement('div');
          section.setAttribute('role', 'group');
          section.setAttribute('aria-label', group.label);
          const caption = document.createElement('div');
          caption.className = 'site-choice-group';
          caption.textContent = group.label;
          caption.setAttribute('aria-hidden', 'true');
          section.append(caption);
          groups.set(group, section);
          items.append(section);
        }
        groups.get(group).append(row);
      } else {
        items.append(row);
      }
    }
    if (!options.length) return;
    openChoice?.close();
    openChoice = {field, close};
    menu.replaceChildren(items);
    menu.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    const anchor = button.getBoundingClientRect();
    const frame = field.closest('.map-frame')?.getBoundingClientRect();
    const header = $('.site-header')?.getBoundingClientRect().bottom || 0;
    const bottom = $('.bottom-tools')?.getBoundingClientRect().top || window.innerHeight;
    const above = anchor.top - Math.max(header, frame?.top || 0);
    const below = Math.min(bottom, frame?.bottom || bottom) - anchor.bottom;
    const up = below < 175 && above > below;
    menu.toggleAttribute('data-up', up);
    menu.style.setProperty('--choice-height', Math.max(50, Math.min(272, (up ? above : below) - 8)) + 'px');
    menu.removeAttribute('data-end');
    menu.toggleAttribute('data-end', menu.getBoundingClientRect().right > document.documentElement.clientWidth - 8);
    menu.scrollTop = 0;
    active = -1;
    point(Math.max(0, options.findIndex(({option}) => option.selected)));
  }
  function choose(index) {
    const option = options[index].option;
    const changed = select.selectedIndex !== option.index;
    select.selectedIndex = option.index;
    sync();
    if (changed) select.dispatchEvent(new Event('change', {bubbles:true}));
    button.focus({preventScroll:true});
  }
  button.addEventListener('click', () => {
    button.focus({preventScroll:true});
    if (menu.hidden) open();
    else close();
  });
  menu.addEventListener('click', event => {
    const row = event.target.closest('[data-option]');
    if (row) choose(Number(row.dataset.option));
  });
  button.addEventListener('keydown', event => {
    const {key} = event;
    if (key === 'Escape' || key === 'Tab') {
      if (key === 'Escape' && !menu.hidden) event.preventDefault();
      close();
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      if (menu.hidden) open();
      else point(Math.min(options.length - 1, Math.max(0, active + (key === 'ArrowDown' ? 1 : -1))));
    } else if (!menu.hidden && (key === 'Home' || key === 'End')) {
      event.preventDefault();
      point(key === 'Home' ? 0 : options.length - 1);
    } else if (!menu.hidden && (key === 'Enter' || key === ' ')) {
      event.preventDefault();
      choose(active);
    } else if (key.length === 1 && key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      if (menu.hidden) open();
      if (!options.length) return;
      event.preventDefault();
      const character = matchText(key);
      const now = performance.now();
      const repeated = now - prefixTime < 650 && prefix === character;
      prefix = now - prefixTime < 650 && !repeated ? prefix + character : character;
      prefixTime = now;
      const start = repeated || prefix.length === 1 ? active + 1 : active;
      for (let offset = 0; offset < options.length; offset += 1) {
        const index = (start + offset) % options.length;
        if (!matchText(options[index].option.label).startsWith(prefix)) continue;
        point(index);
        break;
      }
    }
  });
  select.addEventListener('change', sync);
  sync();
  return {button, sync};
}

function searchableResort(select) {
  const field = document.createElement('div');
  field.className = 'search-composer compare-search';
  const input = document.createElement('input');
  input.id = select.id + '-search';
  input.type = 'search';
  input.autocomplete = 'off';
  input.placeholder = 'Курорт, город или регион';
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-required', 'true');
  const menu = document.createElement('div');
  menu.className = 'search-suggestions';
  menu.id = input.id + '-list';
  menu.setAttribute('role', 'listbox');
  const label = select.labels[0];
  menu.setAttribute('aria-label', label.textContent);
  label.htmlFor = input.id;
  input.setAttribute('aria-controls', menu.id);
  field.append(input, menu);
  select.after(field);
  select.required = false;
  select.hidden = true;
  const normalize = s => matchText(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const options = [...select.options].filter(o => o.value).map(option => ({
    option, text:normalize([option.label, option.dataset.region, option.dataset.place, option.value].join(' '))
  }));
  let matches, active;
  function close() {
    menu.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    if (openChoice?.field === field) openChoice = null;
  }
  function sync() {
    input.value = select.value ? select.selectedOptions[0].label : '';
    close();
  }
  function point(index) {
    menu.querySelector('[aria-selected=true]')?.setAttribute('aria-selected', 'false');
    active = index;
    const row = menu.children[active];
    row.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', row.id);
    row.scrollIntoView({block:'nearest'});
  }
  function show(query = '') {
    if (openChoice?.field !== field) openChoice?.close();
    openChoice = {field, close};
    const words = normalize(query).split(' ');
    matches = options.filter(item => words.every(word => item.text.includes(word)));
    active = -1;
    input.removeAttribute('aria-activedescendant');
    menu.replaceChildren(...matches.map(({option}, index) => {
      const row = document.createElement('div');
      row.id = menu.id + '-' + index;
      row.dataset.index = index;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(option.selected));
      const title = document.createElement('strong');
      title.textContent = option.label;
      const region = document.createElement('small');
      region.textContent = option.dataset.region;
      row.append(title, region);
      return row;
    }));
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.setAttribute('role','status');
      empty.textContent = 'Ничего не найдено. Измените запрос.';
      menu.append(empty);
    }
    menu.hidden = false;
    menu.scrollTop = 0;
    input.setAttribute('aria-expanded', 'true');
    const box = input.getBoundingClientRect();
    const bottom = $('.bottom-tools')?.getBoundingClientRect().top || window.innerHeight;
    menu.toggleAttribute('data-up', box.bottom + 225 > bottom && box.top > 345);
  }
  function choose(index) {
    select.value = matches[index].option.value;
    select.dispatchEvent(new Event('change', {bubbles:true}));
  }
  input.addEventListener('focus', () => { show(); input.select(); });
  input.addEventListener('click', () => {
    if (menu.hidden) show(select.value ? '' : input.value);
    if (select.value) input.select();
  });
  input.addEventListener('input', () => {
    select.value = '';
    $('.form-status', select.form).textContent = '';
    show(input.value);
    const exact = matches.find(({option}) => normalize(option.label) === normalize(input.value));
    if (exact) select.value = exact.option.value;
  });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' || event.key === 'Tab') {
      if (event.key === 'Escape' && !menu.hidden) event.preventDefault();
      close();
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      if (menu.hidden) show(select.value ? '' : input.value);
      if (matches.length) point(event.key === 'ArrowDown' ? (active + 1) % matches.length :
        (active <= 0 ? matches.length - 1 : active - 1));
    } else if (event.key === 'Enter' && !menu.hidden && (active >= 0 || !select.value)) {
      event.preventDefault();
      if (matches.length) choose(Math.max(0, active));
    }
  });
  menu.addEventListener('mousedown', event => event.preventDefault());
  menu.addEventListener('click', event => {
    const row = event.target.closest('[data-index]');
    if (row) choose(Number(row.dataset.index));
  });
  select.addEventListener('change', () => {
    $('.form-status', select.form).textContent = '';
    sync();
  });
  sync();
  return {button:input, sync};
}

const siteChoices = new Map($$('select[data-site-choice]').map((select, index) => [select, select.hasAttribute('data-resort-search') ? searchableResort(select) : enhanceChoice(select, index)]));
function setChoice(select, value) {
  select.value = value;
  siteChoices.get(select)?.sync();
}
for (const eventName of ['pointerdown', 'focusin']) document.addEventListener(eventName, event => {
  if (openChoice && !openChoice.field.contains(event.target)) openChoice.close();
});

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
  const pickerLabel = picker?.closest('.map-picker');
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
    if (picker) setChoice(picker, resort.slug);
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
      if (picker) setChoice(picker, '');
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
      if (picker) setChoice(picker, '');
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
      setChoice(picker, '');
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
  const searchForm = $('#resort-search-form');
  const suggestions = $('#resort-search-suggestions');
  const cityOptions = [...region.options].filter(option => option.value.startsWith('city:') && option.value !== 'city:all');
  const cityPhrases = [
    ['moskva', /(^| )(?:москв[ауыей]|москвой|подмосковь[ея])(?= |$)/u],
    ['sankt-peterburg', /(^| )(?:санкт-петербург[аеу]?|петербург[аеу]?|питер[аеу]?)(?= |$)/u],
  ];
  const activityPhrases = [
    ['Беговые лыжи', /(^| )бегов[а-я]* лыж[а-я]*(?= |$)/u],
    ['Кэтскиинг', /(^| )к[еэ]т[ -]?скиинг[а-я]*(?= |$)/u],
    ['Ски-кросс', /(^| )ски[ -]?кросс[а-я]*(?= |$)/u],
    ['Борд-кросс', /(^| )(?:сноу)?борд[ -]?кросс[а-я]*(?= |$)/u],
    ['Джиббинг', /(^| )джибб?инг[а-я]*(?= |$)/u],
    ['Хафпайп', /(^| )ха[л]?ф[ -]?пайп[а-я]*(?= |$)/u],
    ['Слоупстайл', /(^| )слоуп[ -]?стайл[а-я]*(?= |$)/u],
    ['Трамплины', /(^| )трамплин[а-я]*(?= |$)/u],
    ['Фрирайд', /(^| )фрирайд[а-я]*(?= |$)/u],
    ['Бэккантри', /(^| )б[еэ]кк?антри(?= |$)/u],
    ['Хели-ски', /(^| )хели[ -]?ски(?= |$)/u],
    ['Скитур', /(^| )ски[ -]?тур[а-я]*(?= |$)/u],
    ['Сноупарк', /(^| )сноу[ -]?парк[а-я]*(?= |$)/u],
    ['Для начинающих', /(^| )(?:нович[а-я]*|начинающ[а-я]*|первый раз)(?= |$)/u],
    ['Вечернее катание', /(^| )(?:вечером|вечерн[а-я]*)(?= |$)/u],
    ['Сноуборд', /(^| )сноуборд[а-я]*(?= |$)/u],
    ['Лыжи', /(^| )(?:горн[а-я]+ )?(?:лыжи|лыжах)(?= |$)/u],
  ];
  const queryFillers = new Set(['где', 'куда', 'найти', 'покажи', 'хочу', 'можно', 'поехать', 'покататься', 'кататься',
    'катание', 'горнолыжные', 'курорт', 'курорты', 'рядом', 'около', 'в', 'у', 'на', 'с', 'под', 'для', 'и']);
  function readQuery() {
    let text = matchText(search.value).replace(/[^\p{L}\p{N}-]+/gu, ' ').trim();
    const city = cityPhrases.find(([, pattern]) => pattern.test(text));
    if (city) text = text.replace(city[1], ' ');
    const activities = [];
    for (const [activity, pattern] of activityPhrases) {
      if (!pattern.test(text)) continue;
      activities.push(activity);
      text = text.replace(pattern, ' ');
    }
    return {city:city?.[0], activities, words:text.split(/\s+/).filter(word => word && !queryFillers.has(word))};
  }

  const pageSize = 8;
  let visibleLimit = pageSize;
  let matches = [];
  let offered = [];
  let activeSuggestion = -1;
  search.setAttribute('role','combobox');
  search.setAttribute('aria-autocomplete','list');
  search.setAttribute('aria-controls',suggestions.id);
  search.setAttribute('aria-expanded','false');
  function closeSuggestions() {
    suggestions.hidden = true;
    search.setAttribute('aria-expanded','false');
    search.removeAttribute('aria-activedescendant');
    activeSuggestion = -1;
  }
  function showSuggestions() {
    const query = matchText(search.value.trim());
    if (!query) return closeSuggestions();
    const {city} = readQuery();
    const cities = cityOptions.filter(option => option.value === 'city:' + city || matchText(option.label).includes(query)).slice(0, 3);
    offered = [
      ...cities.map(option => ({label:option.label, detail:'Курорты рядом с городом', region:option.value})),
      ...matches.slice(0, 5).map(resort => ({label:resort.name, detail:resort.cityName || resort.region, href:'/gornolyzhnye/' + resort.slug})),
    ];
    if (!offered.length) return closeSuggestions();
    suggestions.replaceChildren(...offered.map((item, index) => {
      const option = document.createElement('div');
      option.id = 'resort-search-option-' + index;
      option.dataset.suggestion = index;
      option.setAttribute('role','option');
      option.setAttribute('aria-selected','false');
      const title = document.createElement('strong');
      title.textContent = item.label;
      const detail = document.createElement('small');
      detail.textContent = item.detail;
      option.append(title, detail);
      return option;
    }));
    activeSuggestion = -1;
    search.removeAttribute('aria-activedescendant');
    suggestions.hidden = false;
    search.setAttribute('aria-expanded','true');
  }
  function resultsIntoView() {
    $(catalog.classList.contains('map-view') ? '.catalog-map' : '#resort-results').scrollIntoView({block:'start'});
  }
  function useSuggestion(index) {
    const item = offered[index];
    closeSuggestions();
    if (item.href) {
      window.location.assign(item.href);
      return;
    }
    search.value = '';
    setChoice(region, item.region);
    restart();
    resultsIntoView();
  }
  function filter() {
    const {city, activities, words} = readQuery();
    matches = locations.filter(r =>
      words.every(word => matchText([r.name, r.place, r.region, r.group, r.cityName, ...r.types].join(' ')).includes(word)) &&
      (!region.value || region.value === r.region || region.value === 'group:' + r.group ||
        region.value === 'city:' + r.city || (region.value === 'city:all' && r.city)) &&
      (!city || r.city === city) &&
      activities.every(activity => r.types.includes(activity)) && (!type.value || r.types.includes(type.value))
    );
    const ordered = [...matches];
    if (sort.value === 'service' || sort.value === 'budget') {
      ordered.sort((a, b) => (b[sort.value] ?? 0) - (a[sort.value] ?? 0));
    }
    const visible = new Set(ordered.slice(0, visibleLimit).map(resort => resort.slug));
    for (const [slug, card] of entries) card.hidden = !visible.has(slug);
    for (const label of $$('[data-trips]', grid)) {
      const trips = label.dataset.trips.split('|').filter(item => item === type.value || activities.includes(item));
      label.hidden = !trips.length;
      label.textContent = trips.length ? trips.join(', ') + ' с гидом в окрестностях курорта' : '';
    }
    for (const resort of ordered) grid.append(entries.get(resort.slug));
    $('#result-count').textContent = resortCount(matches.length);
    $('#empty-results').hidden = matches.length !== 0;
    showMore.hidden = ordered.length <= visibleLimit;
    setMapLocations(matches);
  }
  let currentRide = new URLSearchParams(location.search).get('ride');
  const restart = () => {
    visibleLimit = pageSize;
    filter();
    const url = new URL(location.href);
    if (url.searchParams.has('ride')) {
      const slug = type.selectedOptions[0]?.dataset.rideSlug;
      if (slug) url.searchParams.set('ride', slug);
      else url.searchParams.delete('ride');
      currentRide = url.searchParams.get('ride');
      if (url.href !== location.href) history.replaceState(history.state, '', url);
    }
  };
  for (const input of [region, type, sort]) input.addEventListener('change', restart);
  search.addEventListener('input', () => { restart(); showSuggestions(); });
  search.addEventListener('focus', showSuggestions);
  search.addEventListener('keydown', event => {
    if (event.key === 'Tab' || (event.key === 'Escape' && !suggestions.hidden)) {
      if (event.key === 'Escape') event.preventDefault();
      closeSuggestions();
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      if (suggestions.hidden) showSuggestions();
      if (suggestions.hidden) return;
      event.preventDefault();
      suggestions.children[activeSuggestion]?.setAttribute('aria-selected','false');
      const next = event.key === 'ArrowDown' ? activeSuggestion + 1 : (activeSuggestion < 0 ? offered.length - 1 : activeSuggestion - 1);
      activeSuggestion = Math.max(0, Math.min(offered.length - 1, next));
      const row = suggestions.children[activeSuggestion];
      row.setAttribute('aria-selected','true');
      search.setAttribute('aria-activedescendant',row.id);
      row.scrollIntoView({block:'nearest'});
    }
  });
  suggestions.addEventListener('click', event => {
    const option = event.target.closest('[data-suggestion]');
    if (option) useSuggestion(Number(option.dataset.suggestion));
  });
  searchForm.addEventListener('submit', event => {
    event.preventDefault();
    if (activeSuggestion >= 0) return useSuggestion(activeSuggestion);
    closeSuggestions();
    restart();
    resultsIntoView();
  });
  for (const eventName of ['pointerdown', 'focusin']) document.addEventListener(eventName, event => {
    if (!searchForm.contains(event.target)) closeSuggestions();
  });
  for (const prompt of $$('[data-search-prompt]', searchForm)) prompt.addEventListener('click', () => {
    search.value = prompt.textContent;
    setChoice(region, '');
    setChoice(type, '');
    closeSuggestions();
    restart();
    resultsIntoView();
  });
  showMore.addEventListener('click', () => { visibleLimit += pageSize; filter(); });
  $('#reset-search').addEventListener('click', () => {
    search.value = '';
    setChoice(region, '');
    setChoice(type, '');
    setChoice(sort, 'default');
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
  for (const link of $$('a[data-ride]')) link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    search.value = '';
    closeSuggestions();
    setChoice(region, '');
    setChoice(type, link.dataset.ride);
    setView('list');
    history.pushState(history.state, '', link.href);
    restart();
    siteChoices.get(type)?.button.focus({preventScroll:true});
    catalog.scrollIntoView();
  });
  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(location.search);
    if (params.get('ride') === currentRide) return;
    currentRide = params.get('ride');
    const option = [...type.options].find(entry => entry.dataset.rideSlug === currentRide);
    search.value = '';
    setChoice(region, '');
    setChoice(type, option?.value || '');
    setView(params.get('view') === 'map' ? 'map' : 'list');
    restart();
  });
  for (const tile of $$('[data-region-shortcut]')) tile.addEventListener('click', () => {
    search.value = '';
    setChoice(type, '');
    setChoice(region, 'group:' + tile.dataset.regionShortcut);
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

function setupSnowFilters(root, blocks) {
  const choices = $$('[data-weather-choice]', root);
  const reset = $('[data-snow-reset]', root);
  const grid = $('#snow-cards');
  const cards = blocks.map(block => {
    const card = block.closest('.snow-card');
    return {card, point:block.dataset.snow, reason:$('[data-snow-reason]', card)};
  });
  const decimal = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const data = {};
  const initial = new URLSearchParams(location.search).get('weather');
  let active = choices.find(button => button.dataset.weatherChoice === initial);

  function reasonFor(key, value) {
    switch (key) {
      case 'fresh': return 'За сутки выпало ' + decimal.format(value.freshCm) + ' см';
      case 'ski': return 'Снег 1–3 дня назад · ' + decimal.format(value.earlierCm) + ' см';
      case 'sun': {
        const date = new Intl.DateTimeFormat('ru-RU', {timeZone:value.timezone || 'UTC',day:'numeric', month:'short',hour:'2-digit',minute:'2-digit'});
        return 'Солнце · ' + date.format(new Date(value.sunnyStart*1000)) + ' (местное время)';
      }
      case 'thaw': return 'На склоне +' + decimal.format(value.temperature) + ' °C';
      case 'dry': return 'За неделю выпало 0 см';
      case 'snow': return 'Сейчас идёт снег';
      default: return '';
    }
  }

  function render() {
    const key = active?.dataset.weatherChoice || 'all';
    const pending = cards.some(({point}) => !(point in data));
    for (const choice of choices) {
      choice.setAttribute('aria-pressed',String(choice === active));
      const results = cards.map(({point}) => matchesSnowFilter(choice.dataset.weatherChoice, data[point]));
      $('[data-total]',choice).textContent = pending || results.every(match => match === null) ? '—' : String(results.filter(Boolean).length);
    }
    let count = 0, missing = 0;
    for (const {card, point, reason} of cards) {
      const match = matchesSnowFilter(key,data[point]);
      if (match) count++;
      if (point in data && (!data[point] || match === null)) missing++;
      card.hidden = !match;
      reason.hidden = !active || !match;
      reason.textContent = reason.hidden ? '' : reasonFor(key,data[point]);
    }
    grid.setAttribute('aria-busy',String(pending));
    const status = pending ? 'Загружаем погоду…' : missing === cards.length ? 'Погода временно недоступна.' :
      count ? resortCount(count) : 'Подходящих курортов нет.';
    $('[data-matches]',root).textContent = status;
    const hint = active?.dataset.hint || '';
    $('[data-rule]',root).textContent = hint + (!pending && missing && missing < cards.length ? ' Не хватает данных для ' + missing + ' из ' + cards.length + '.' : '');
    reset.hidden = !active;
  }

  function select(choice) {
    active = choice === active ? undefined : choice;
    const url = new URL(location.href);
    if (active) url.searchParams.set('weather',active.dataset.weatherChoice);
    else url.searchParams.delete('weather');
    history.replaceState(history.state,'',url);
    render();
  }

  for (const choice of choices) choice.addEventListener('click', () => select(choice));
  reset.addEventListener('click', () => {
    active?.focus({preventScroll:true});
    select();
  });
  render();
  root.hidden = false;
  return (points, readings) => {
    for (const point of points) data[point] = readings[point] || null;
    render();
  };
}

const snowBlocks = $$('[data-snow]');
if (snowBlocks.length) {
  const filters = $('[data-snow-filters]');
  const updateFilters = filters && setupSnowFilters(filters, snowBlocks);
  const conditions = {
    0: 'Ясно', 1: 'Преимущественно ясно', 2: 'Переменная облачность', 3: 'Пасмурно', 45: 'Туман', 48: 'Туман с изморозью',
    51: 'Слабая морось', 53: 'Морось', 55: 'Сильная морось', 56: 'Ледяная морось', 57: 'Ледяная морось',
    61: 'Слабый дождь', 63: 'Дождь', 65: 'Сильный дождь', 66: 'Ледяной дождь', 67: 'Ледяной дождь',
    71: 'Слабый снег', 73: 'Снег', 75: 'Сильный снег', 77: 'Снежные зёрна', 80: 'Небольшой ливень', 81: 'Ливень',
    82: 'Сильный ливень', 85: 'Снежный заряд', 86: 'Сильный снежный заряд', 95: 'Гроза', 96: 'Гроза с градом', 99: 'Гроза с градом'
  };
  const decimals = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 1});
  const degrees = value => (filters ? decimals.format(value) : String(Math.round(value))).replace(/^-/, '−') + '\u00a0°C';
  async function loadWeather(points) {
    try {
      const response = await fetch(weatherForecastUrl(points, Boolean(filters)), {signal: AbortSignal.timeout(6500)});
      if (!response.ok) throw new Error('Open-Meteo ' + response.status);
      const values = weatherReadings(points, await response.json());
      if (Object.keys(values).length) return values;
    } catch {
      // Some networks restrict access to the public provider.
    }
    const query = new URLSearchParams({points: points.join(';')});
    if (filters) query.set('detail','slopes');
    const response = await fetch('/api/weather?' + query, {signal: AbortSignal.timeout(8000)});
    if (!response.ok) throw new Error('weather temporarily unavailable');
    return response.json();
  }
  const points = [...new Set(snowBlocks.map(block => block.dataset.snow))];
  const batches = [];
  for (let start = 0; start < points.length; start += weatherBatchSize) {
    batches.push(points.slice(start, start + weatherBatchSize));
  }
  async function populateWeather(batch) {
    const data = await loadWeather(batch).catch(() => ({}));
    updateFilters?.(batch,data);
    for (const block of snowBlocks) {
      if (!batch.includes(block.dataset.snow)) continue;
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
        wind: Number.isFinite(value.wind) ? decimals.format(value.wind) + '\u00a0м/с' +
          (Number.isFinite(value.gusts) && value.gusts > value.wind ? ', порывы до ' + decimals.format(value.gusts) + '\u00a0м/с' : '') : '',
        depth: Number.isFinite(value.depth) ? decimals.format(value.depth) + '\u00a0см' : '',
        snowfall: Number.isFinite(value.snowfall) ? decimals.format(value.snowfall) + '\u00a0см' : ''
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
  }
  for (const batch of batches) populateWeather(batch);
}

function setupCarousel(track, controls, previous, next) {
  const refreshControls = () => {
    const overflow = track.scrollWidth - track.clientWidth;
    controls.hidden = overflow < 3;
    previous.disabled = track.scrollLeft < 3;
    next.disabled = track.scrollLeft >= overflow - 3;
  };
  const step = direction => {
    const [first, second] = track.children;
    if (!second) return;
    const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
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
  refreshControls();
  return refreshControls;
}

const regionCarousel = $('[data-region-carousel]');
if (regionCarousel) {
  const track = $('[data-region-track]', regionCarousel);
  const controls = $('[data-region-controls]', regionCarousel);
  setupCarousel(track, controls, $('[data-region-prev]', controls), $('[data-region-next]', controls));
}

const updates = $('[data-updates]');
if (updates) {
  const track = $('[data-update-track]', updates);
  const controls = $('[data-update-controls]', updates);
  const status = $('[data-update-status]', updates);
  const dateFormat = new Intl.DateTimeFormat('ru-RU', {dateStyle: 'medium'});
  const refreshControls = setupCarousel(track, controls, $('[data-update-dir="-1"]', controls), $('[data-update-dir="1"]', controls));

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
const bottomTools = $('.bottom-tools');
if (bottomTools && 'ResizeObserver' in window) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--tools-height', bottomTools.offsetHeight + 'px');
  }).observe(bottomTools);
}

// Price links from the catalogue, comparisons and journal open the full tariff table.
const tariff = $('#ski-pass details');
if (tariff) {
  const openTariff = () => { if (location.hash === '#ski-pass') tariff.open = true; };
  openTariff();
  window.addEventListener('hashchange', openTariff);
  for (const link of $$('a[href="#ski-pass"]')) {
    link.addEventListener('click', () => { tariff.open = true; });
  }
}

const inlineCompare = $('.detail-aside [data-compare-resort]');
const pinnedCompare = inlineCompare?.cloneNode(true);
let pastCompare = false;
if (pinnedCompare && compareBar) {
  pinnedCompare.hidden = true;
  $('.compare-bar-actions',compareBar).prepend(pinnedCompare);
  const mobile = matchMedia('(max-width: 780px)');
  const header = $('.site-header');
  function updatePin() {
    const past = mobile.matches && inlineCompare.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom;
    if (past === pastCompare) return;
    pastCompare = past;
    renderCompareBar();
  }
  // An observer catches layout shifts, scroll also handles jumping over the button via an anchor.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(updatePin, {rootMargin:'-' + header.offsetHeight + 'px 0px 0px'}).observe(inlineCompare);
  }
  window.addEventListener('scroll', updatePin, {passive:true});
  window.addEventListener('resize', updatePin);
  window.addEventListener('pageshow', updatePin);
  requestAnimationFrame(updatePin);
}
let compared = [];
function readComparison() {
  try {
    const saved = JSON.parse(localStorage.getItem(comparisonStorage) || '[]');
    if (Array.isArray(saved)) compared = saved.filter(item => /^[a-z0-9-]+$/.test(item?.slug) && typeof item.name === 'string').slice(0, 2);
  } catch {}
}
readComparison();
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    readComparison();
    renderCompareBar();
  }
});

function refreshCompareButton(button) {
  const alreadyAdded = compared.some(resort => resort.slug === button.dataset.compareResort);
  button.setAttribute('aria-pressed', String(alreadyAdded));
  button.setAttribute('aria-label', (alreadyAdded ? 'Убрать из сравнения ' : 'Добавить к сравнению ') + button.dataset.resortName);
  button.textContent = alreadyAdded ? 'В сравнении' : 'Сравнить';
}

function renderCompareBar(message) {
  for (const button of $$('[data-compare-resort]')) refreshCompareButton(button);
  const badge = $('[data-compare-count]');
  if (badge) {
    badge.hidden = !compared.length;
    badge.textContent = String(compared.length);
  }
  if (!compareBar) return;
  const pin = pastCompare && (compared.length < 2 || compared.some(item => item.slug === inlineCompare.dataset.compareResort));
  if (pinnedCompare) pinnedCompare.hidden = !pin;
  compareBar.hidden = !compared.length && !pin;
  compareBar.classList.toggle('pin-only',pin && !compared.length);
  $('[data-compare-clear]',compareBar).hidden = pin;
  const link = $('[data-compare-link]',compareBar);
  link.hidden = !compared.length;
  link.textContent = pin ? 'Открыть (' + compared.length + ')' : 'Открыть сравнение';
  link.setAttribute('aria-label', 'Открыть сравнение · ' + resortCount(compared.length));
  const text = compared.map(resort => resort.name).join(' и ');
  $('[data-compare-selection]', compareBar).textContent = message || (!compared.length ? inlineCompare?.dataset.resortName || '' :
    compared.length === 1 ? text + ' · выберите второй курорт' : text);
  const query = new URLSearchParams(compared.map(resort => ['kurort', resort.slug]));
  link.href = '/sravnenie?' + query;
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
  if (compareForm.hasAttribute('data-compare-load-saved') && inputs.every(input => !input.value)) {
    compared.forEach((resort, index) => {
      if ([...inputs[index].options].some(option => option.value === resort.slug)) setChoice(inputs[index], resort.slug);
    });
  }
  compareForm.addEventListener('submit', event => {
    const missing = inputs.find(input => !input.value);
    if (missing || inputs[0].value === inputs[1].value) {
      event.preventDefault();
      status.textContent = missing ? 'Выберите оба курорта.' : 'Выберите два разных курорта.';
      (siteChoices.get(missing || inputs[1])?.button || missing || inputs[1]).focus();
      return;
    }
    compared = inputs.map(input => ({slug: input.value, name: input.selectedOptions[0].textContent}));
    saveComparison();
  });
}

const copyComparison = $('[data-copy-comparison]');
if (copyComparison && navigator.clipboard?.writeText) {
  copyComparison.hidden = false;
  copyComparison.addEventListener('click', async () => {
    const status = $('[data-compare-share-status]');
    try {
      await navigator.clipboard.writeText(copyComparison.dataset.copyComparison);
      status.textContent = 'Ссылка скопирована.';
    } catch {
      status.textContent = 'Скопируйте ссылку из адресной строки браузера.';
    }
  });
}

renderCompareBar();

const editorForm = $('#editor-form');
if (editorForm) {
  const fileInput = $('#editor-file', editorForm);
  const fileStatus = $('#editor-file-status', editorForm);
  const markdownPreview = $('#editor-markdown-preview', editorForm);
  const markdownStatus = $('[data-markdown-status]', editorForm);
  const previewButton = $('[data-markdown-preview]', editorForm);
  const submit = $('button[type=submit]', editorForm);
  const bodyInput = editorForm.elements.namedItem('body');
  const revisionInput = editorForm.elements.namedItem('revision');
  const staticFields = $('[data-static-fields]', editorForm);
  if (staticFields) {
    const pageStatus = editorForm.elements.namedItem('status');
    const syncPublicationFields = () => {
      for (const name of ['seoTitle', 'description', 'body']) {
        editorForm.elements.namedItem(name).required = pageStatus.value === 'published';
      }
    };
    pageStatus.addEventListener('change', syncPublicationFields);
    syncPublicationFields();
  }
  const kindInput = editorForm.elements.namedItem('kind');
  const guideFields = $$('[data-guide-category], [data-guide-author]', editorForm);
  const syncGuideFields = () => {
    for (const field of guideFields) {
      field.hidden = kindInput.value !== 'guide';
      field.querySelector('select').disabled = field.hidden;
    }
  };
  kindInput?.addEventListener('change', syncGuideFields);
  syncGuideFields();
  const clearMarkdownPreview = () => {
    markdownPreview.hidden = true;
    markdownPreview.replaceChildren();
    markdownStatus.textContent = '';
  };
  bodyInput.addEventListener('input', clearMarkdownPreview);
  previewButton.addEventListener('click', async () => {
    const body = bodyInput.value;
    if (!body.trim()) {
      markdownStatus.textContent = 'Добавьте текст для предпросмотра.';
      bodyInput.focus();
      return;
    }
    previewButton.disabled = true;
    markdownStatus.textContent = 'Готовим предпросмотр…';
    try {
      const response = await fetch('/api/admin/markdown', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({body})});
      const result = await response.json();
      if (body !== bodyInput.value) return;
      if (!response.ok) throw new Error(result.error);
      markdownPreview.innerHTML = result.markup;
      markdownPreview.hidden = false;
      markdownStatus.textContent = 'Предпросмотр готов.';
    } catch (error) {
      if (body === bodyInput.value) markdownStatus.textContent = error.message || 'Не удалось подготовить предпросмотр.';
    } finally {
      previewButton.disabled = false;
    }
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    if (!/\.(md|txt)$/i.test(file.name) || file.size > 65536) {
      fileStatus.textContent = 'Выберите файл .md или .txt размером до 64 КБ.';
      fileInput.value = '';
      return;
    }
    fileInput.disabled = submit.disabled = true;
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
      if (titleLine && title && !title.value) title.value = titleLine[1].trim().slice(0, 120);
      if (titleLine && seoTitle && !seoTitle.value) seoTitle.value = (title.value + ' | katka').slice(0, 120);
      bodyInput.value = body;
      clearMarkdownPreview();
      fileStatus.textContent = 'Текст загружен из файла «' + file.name + '».';
    } catch {
      if (file !== fileInput.files[0]) return;
      fileStatus.textContent = 'Не удалось прочитать файл. Сохраните его в UTF-8.';
      fileInput.value = '';
    } finally {
      fileInput.disabled = submit.disabled = false;
    }
  });
  editorForm.addEventListener('submit', async event => {
    event.preventDefault();
    const status = $('.form-status[aria-live]', editorForm);
    const data = Object.fromEntries(new FormData(editorForm));
    submit.disabled = true;
    if (staticFields) {
      staticFields.disabled = true;
      status.textContent = 'Сохраняем страницу…';
    } else {
      if (revisionInput) bodyInput.readOnly = fileInput.disabled = true;
      status.textContent = revisionInput ? 'Сохраняем текст…' : 'Публикуем страницу…';
    }
    try {
      const response = await fetch(editorForm.action, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)});
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.error || 'Попробуйте сохранить ещё раз.';
        return;
      }
      if (staticFields) {
        window.location.assign(result.editorPath);
        return;
      }
      if (revisionInput) {
        revisionInput.value = result.revision;
        fileInput.value = '';
      } else {
        editorForm.reset();
        syncGuideFields();
      }
      fileStatus.textContent = '';
      clearMarkdownPreview();
      const link = document.createElement('a');
      link.href = result.path;
      link.textContent = 'Открыть страницу';
      status.replaceChildren(revisionInput ? 'Текст сохранён. ' : 'Страница опубликована. ', link);
      if (result.movedPhotosToIntro) status.append(' Часть фотографий перенесена во вступление. Проверьте их размещение.');
      if (result.editorPath) {
        const photos = document.createElement('a');
        photos.href = result.editorPath;
        photos.textContent = 'Добавить фотографии';
        status.append(' · ', photos);
      }
    } catch {
      status.textContent = staticFields ? 'Не удалось получить ответ о сохранении. Проверьте список страниц перед повторной отправкой.' :
        revisionInput ? 'Не удалось получить ответ о сохранении. Проверьте статью перед повторной отправкой.' :
        'Не удалось получить ответ о публикации. Проверьте раздел перед повторной отправкой.';
    } finally {
      submit.disabled = false;
      if (staticFields) staticFields.disabled = false;
      else if (revisionInput) bodyInput.readOnly = fileInput.disabled = false;
    }
  });
}

for (const form of $$('[data-category-form]')) form.addEventListener('submit', async event => {
  event.preventDefault();
  const save = $('button[type=submit]', form);
  const status = $('[role=status]', form);
  save.disabled = true;
  status.textContent = 'Сохраняем категорию…';
  try {
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch(form.getAttribute('action'), {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data)});
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) {
      status.textContent = result?.error || 'Не удалось сохранить категорию. Обновите страницу и попробуйте ещё раз.';
      return;
    }
    if (data.action === 'create') {
      const names = $('[data-category-names]');
      names.append(names.textContent ? ' · ' + result.name : result.name);
      form.reset();
    }
    status.textContent = data.action === 'create' ? 'Категория добавлена.' : 'Категория сохранена.';
  } catch {
    status.textContent = 'Нет ответа от сервера. Проверьте подключение и попробуйте ещё раз.';
  } finally {
    save.disabled = false;
  }
});

// The profile editor opens separately so that the draft in this tab stays intact.
const authorChoice = $('[data-guide-author] select');
if (authorChoice) {
  window.addEventListener('focus', async () => {
    try {
      const response = await fetch('/api/admin/journal-authors');
      if (!response.ok) return;
      const authors = await response.json();
      const selected = authorChoice.value;
      const options = authors.map(({id,name}) => new Option(name, id));
      if (selected && !options.some(o => o.value === selected)) return;
      authorChoice.replaceChildren(authorChoice.options[0], ...options);
      authorChoice.value = selected;
    } catch { /* Keep the previously loaded choices when offline. */ }
  });
}

for (const form of $$('[data-author-form]')) {
  const save = $('button[type=submit]', form);
  const status = $('[role=status]', form);
  const file = form.elements.namedItem('image');
  const remove = form.elements.namedItem('remove');
  if (file) {
    const preview = $('img', form);
    const original = preview.getAttribute('src');
    const show = src => {
      preview.hidden = !src;
      if (src) preview.src = src;
      else preview.removeAttribute('src');
    };
    remove?.addEventListener('change', () => {
      file.value = '';
      show(remove.checked ? null : original);
    });
    file.addEventListener('change', async () => {
      const picked = file.files[0];
      if (remove) remove.checked = false;
      status.textContent = '';
      if (!picked) return show(original);
      try {
        const {image} = await prepareEditorPhoto(picked, false, true);
        const reader = new FileReader();
        reader.onload = () => { if (file.files[0] === picked) show(reader.result); };
        reader.readAsDataURL(image);
      } catch (error) {
        if (file.files[0] !== picked) return;
        file.value = '';
        show(original);
        status.textContent = error.message;
      }
    });
    if (location.hash === '#profile-saved') {
      status.textContent = 'Профиль сохранён. Теперь автора можно выбрать в статье.';
      history.replaceState(null, '', location.pathname + location.search + '#profile');
      form.scrollIntoView();
    }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    save.disabled = true;
    status.textContent = 'Сохраняем автора…';
    try {
      if (file?.files[0]) {
        const {image} = await prepareEditorPhoto(file.files[0], false, true);
        data.set('image', image, image.type === 'image/webp' ? 'avatar.webp' : 'avatar.jpg');
      }
      const response = await fetch(form.action, {method:'POST', body:data});
      const result = await response.json().catch(() => null);
      if (!response.ok || !result) throw new Error(result?.error || 'Не удалось сохранить автора. Обновите страницу и попробуйте ещё раз.');
      if (result.editorPath) {
        if (location.pathname + location.search === result.editorPath) {
          location.hash = 'profile-saved';
          location.reload();
        } else location.assign(result.editorPath + '#profile-saved');
        return;
      }
      status.textContent = 'Автор статьи сохранён.';
    } catch (error) {
      status.textContent = error instanceof TypeError ? 'Проверьте соединение и попробуйте ещё раз.' : error.message;
    } finally { save.disabled = false; }
  });
}

async function prepareMobileCover(photo) {
  const aspect = 640 / 780;
  const cropWidth = Math.min(photo.width, photo.height * aspect);
  const cropHeight = Math.min(photo.height, photo.width / aspect);
  const scale = Math.min(1, 640 / cropWidth);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(cropWidth * scale));
  canvas.height = Math.max(1, Math.round(cropHeight * scale));
  const context = canvas.getContext('2d', {alpha: false});
  context.imageSmoothingQuality = 'high';
  context.drawImage(photo, (photo.width - cropWidth) / 2, (photo.height - cropHeight) * .52,
    cropWidth, cropHeight, 0, 0, canvas.width, canvas.height);
  let mobile;
  for (const quality of [.70, .58, .46]) {
    mobile = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
    if (mobile?.type !== 'image/webp') return null;
    if (mobile.size <= 80 * 1024) return mobile;
  }
  return mobile?.size <= 128 * 1024 ? mobile : null;
}

async function prepareEditorPhoto(file, isHomeCover = false, avatar = false) {
  if (!file?.size || file.size > 20 * 1024 * 1024) throw new Error('Выберите фотографию размером до 20 МБ.');
  if (file.type === 'image/svg+xml' || /\.svgz?$/i.test(file.name)) throw new Error('Выберите фотографию в JPG, PNG или WebP.');
  let photo;
  try {
    photo = await createImageBitmap(file);
  } catch {
    throw new Error('Браузер не смог открыть фотографию. Попробуйте JPG, PNG или WebP.');
  }
  try {
    const canvas = document.createElement('canvas');
    const width = avatar ? Math.min(photo.width, photo.height) : photo.width;
    const height = avatar ? width : photo.height;
    const scale = Math.min(1, (avatar ? 256 : 1600) / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext('2d', {alpha: false});
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(photo, (photo.width - width) / 2, (photo.height - height) / 2, width, height, 0, 0, canvas.width, canvas.height);
    for (const [mime, quality] of [['image/webp', .82], ['image/jpeg', .78], ['image/jpeg', .60]]) {
      const image = await new Promise(resolve => canvas.toBlob(resolve, mime, quality));
      if (image?.type === mime && image.size <= 900 * 1024) {
        return {image, mobile: isHomeCover ? await prepareMobileCover(photo) : null};
      }
    }
    throw new Error('Не удалось уменьшить фотографию до 900 КБ. Выберите файл меньшего размера.');
  } finally {
    photo.close();
  }
}

for (const form of $$('[data-editor-photo]')) {
  const preview = $('[data-photo-preview]', form);
  const empty = $('[data-photo-empty]', form);
  const reset = $('[data-photo-reset]', form);
  const save = $('button[type=submit]', form);
  const status = $('[role=status]', form);
  const file = form.elements.namedItem('image');
  const alt = form.elements.namedItem('alt');
  const author = form.elements.namedItem('author');
  const featured = form.elements.namedItem('featuredResort');

  const changePhoto = async method => {
    save.disabled = reset.disabled = true;
    status.textContent = method === 'POST' ? 'Сохраняем фотографию…' : 'Меняем фотографию…';
    try {
      let body;
      if (method === 'POST') {
        body = new FormData(form);
        const {image, mobile} = await prepareEditorPhoto(file.files[0], Boolean(featured));
        body.set('image', image, image.type === 'image/webp' ? 'photo.webp' : 'photo.jpg');
        if (mobile) body.set('mobileImage', mobile, 'photo-mobile.webp');
      }
      const response = await fetch(form.action, {method, body});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не удалось сохранить изменение.');
      const reloadAttribute = method === 'POST' ? 'data-photo-reload-after-save' : 'data-photo-reload-after-delete';
      if (form.hasAttribute(reloadAttribute)) {
        location.reload();
        return;
      }
      const photo = result.photo;
      preview.hidden = !photo;
      empty.hidden = Boolean(photo);
      preview.alt = photo?.alt || '';
      preview.dataset.original = photo?.original ? new URL(photo.original, location.href).href : '';
      preview.classList.remove('image-unavailable');
      if (photo) preview.src = photo.src;
      else preview.removeAttribute('src');
      alt.value = photo?.alt || '';
      author.value = result.edited ? photo.author : '';
      if (featured) featured.value = result.edited ? photo.featuredResort : 'dombay';
      file.value = '';
      reset.hidden = !result.edited;
      status.textContent = result.edited ? 'Фотография опубликована.' : (photo ? 'Исходное фото восстановлено.' : 'Фотография удалена.');
    } catch (error) {
      status.textContent = error instanceof SyntaxError ? 'Сервер не принял изменение. Попробуйте позже.' : error.message;
    } finally {
      save.disabled = reset.disabled = false;
    }
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    changePhoto('POST');
  });
  reset.addEventListener('click', () => {
    if (window.confirm(reset.textContent.trim() + '?')) changePhoto('DELETE');
  });
}

const newsInbox = $('#news-inbox');
if (newsInbox) {
  const status = $('[role=status]', newsInbox);
  async function sendNews(payload) {
    const buttons = $$('button', newsInbox);
    buttons.forEach(button => button.disabled = true);
    status.textContent = 'Проверяем данные…';
    try {
      const response = await fetch('/api/admin/news-import', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({revision:newsInbox.dataset.revision,...payload})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      location.reload();
    } catch (error) {
      status.textContent = error instanceof SyntaxError ? 'Проверьте вход в редакцию и размер файла.' : error.message;
      buttons.forEach(button => button.disabled = false);
    }
  }
  $('[data-sync]',newsInbox).addEventListener('click',async () => {
    const file = $('input[type=file]',newsInbox).files[0];
    if (!file) return void (status.textContent = 'Выберите файл CSV или TSV.');
    if (file.size > 4*1024*1024) return void (status.textContent = 'Файл больше 4 МБ.');
    if (newsInbox.dataset.revision && !confirm('Заменить список для проверки данными из файла?')) return;
    try { await sendNews({action:'sync',csv:await file.text()}); }
    catch { status.textContent = 'Не удалось прочитать файл.'; }
  });
  newsInbox.addEventListener('submit', event => {
    event.preventDefault();
    const lines = new FormData(newsInbox).getAll('line').map(Number);
    if (!lines.length) return void (status.textContent = 'Выберите хотя бы одну новость.');
    if (confirm('Опубликовать на ' + location.hostname + ' выбранные новости (' + lines.length + ')?')) {
      sendNews({action:'publish',lines});
    }
  });
}
