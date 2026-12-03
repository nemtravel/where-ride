const resortChannels = {
  'roza-khutor': 'rosakhutoralerts',
  'sheregesh': 'dirsheregesh',
  'arkhyz': 'resortarkhyz',
  'bolshoy-vudyavr': 'bigwood_resort',
  'elbrus': 'elbrusresort',
  'dombay': 'dombai_kd',
  'manzherok': 'manzherok_resort',
  'krasnaya-polyana': 'kp_resort',
  'gazprom-polyana': 'gazprom_resort'
};

const forumThreads = {
  'roza-khutor': {topic: 149185, date: '2019-01-23', title: 'Обсуждение курорта Роза Хутор'},
  'sheregesh': {topic: 245819, date: '2022-12-05', title: 'Горнолыжный отдых в Шерегеше'},
  'arkhyz': {topic: 429000, date: '2024-05-07', title: 'Как добраться до Архыза на автобусе'},
  'bolshoy-vudyavr': {topic: 144719, date: '2025-03-01', title: 'Советы о поездке в Хибины'},
  'elbrus': {
    topic: 245357, date: '2024-12-10', title: 'Катание на Эльбрусе в новогодние каникулы',
    detail: 'Участники обсуждали очереди на подъёмники в январские праздники.'
  },
  'dombay': {topic: 245387, date: '2021-02-20', title: 'Обсуждение горнолыжного отдыха в Домбае'}
};

const channelCache = new Map();
const channelRequests = new Map();
const updateAge = 30 * 24 * 60 * 60 * 1000;

function plainExcerpt(markup) {
  const entities = {amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—'};
  const text = markup
    .replace(/<tg-emoji\b[^>]*>[\s\S]*?<\/tg-emoji>/gi, '')
    .replace(/<br\s*\/?>|<\/(?:p|blockquote|li)>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (original, entity) => {
      if (entity[0] !== '#') return entities[entity.toLowerCase()] ?? original;
      const hex = entity[1].toLowerCase() === 'x';
      const codePoint = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      return codePoint > 0 && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : '';
    })
    .replace(/[\u0000-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069]/g, ' ')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const words = text.split(' ');
  const excerpt = words.slice(0, 16).join(' ');
  return excerpt.length < text.length || excerpt.length > 150 ? excerpt.slice(0, 150).trimEnd() + '…' : excerpt;
}

function parseTelegramUpdates(markup, resort) {
  const channel = resortChannels[resort.slug];
  const items = [];
  for (const fragment of markup.split(/<div class="tgme_widget_message_wrap\b/).slice(1)) {
    const id = /data-post="([\w]+\/\d+)"/.exec(fragment)?.[1];
    const datetime = /<time\b[^>]*datetime="([^"]+)"/.exec(fragment)?.[1];
    const message = /<div\b[^>]*class="tgme_widget_message_text\b[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(fragment)?.[1];
    if (!id?.toLowerCase().startsWith(channel + '/') || !message) continue;
    const timestamp = Date.parse(datetime);
    if (!Number.isFinite(timestamp) || Date.now() - timestamp > updateAge || timestamp > Date.now() + 300000) continue;
    const title = plainExcerpt(message);
    if (title.length < 12 || !/\p{L}/u.test(title)) continue;
    items.push({title, url: 'https://t.me/' + id, date: new Date(timestamp).toISOString(), resort: resort.name, source: 'Telegram'});
  }
  const sorted = items.sort((a, b) => b.date.localeCompare(a.date));
  return [...new Map(sorted.map(item => [item.url, item])).values()].slice(0, 5);
}

function loadResortChannel(resort) {
  const channel = resortChannels[resort.slug];
  const cached = channelCache.get(channel);
  if (cached?.expires > Date.now()) return Promise.resolve(cached.items);
  if (channelRequests.has(channel)) return channelRequests.get(channel);

  const request = (async () => {
    try {
      const response = await fetch('https://t.me/s/' + channel, {
        signal: AbortSignal.timeout(6000),
        cf: {cacheEverything: true, cacheTtlByStatus: {'200': 1800, '400-599': 0}}
      });
      if (!response.ok) throw new Error('Telegram ' + response.status);
      const markup = await response.text();
      if (!markup.includes('tgme_widget_message_wrap')) throw new Error('Публичная лента недоступна');
      const items = parseTelegramUpdates(markup, resort);
      channelCache.set(channel, {items, expires: Date.now() + 1800000});
      return items;
    } catch (error) {
      console.warn('Telegram channel unavailable', channel, error?.message);
      const items = (cached?.items ?? []).filter(item => Date.now() - Date.parse(item.date) <= updateAge);
      channelCache.set(channel, {items, expires: Date.now() + 300000});
      return items;
    } finally {
      channelRequests.delete(channel);
    }
  })();
  channelRequests.set(channel, request);
  return request;
}

async function getResortUpdates(url) {
  const slug = url.searchParams.get('resort');
  const selected = slug === null ? resorts : resorts.filter(resort => resort.slug === slug);
  if (!selected.length) return json({error: 'Неизвестный курорт.'}, 404);
  const feeds = await Promise.all(selected.filter(resort => resortChannels[resort.slug]).map(loadResortChannel));
  const items = (slug === null ? feeds.flatMap(feed => feed.slice(0, 1)) : (feeds[0] ?? [])).sort((a, b) => b.date.localeCompare(a.date));
  return json({items}, 200, {'Cache-Control': 'public, max-age=' + (items.length ? 600 : 120)});
}
