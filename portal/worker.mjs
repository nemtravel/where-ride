const stockArticles = [...news, ...guides];
const knownSnowPoints = new Set(resorts.map(r => r.snowLat + ',' + r.snowLon));
const textHeaders = { 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'strict-origin-when-cross-origin' };
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {status, headers: {...textHeaders, 'Content-Type':'application/json; charset=utf-8', ...headers}});
const html = (markup, status = 200) => new Response(markup, {status, headers: {...textHeaders, 'Content-Type':'text/html; charset=utf-8'}});
const plain = (value, type = 'text/plain', headers = {}) => new Response(value, {headers: {...textHeaders, 'Content-Type':type+'; charset=utf-8', ...headers}});

function canPublish(request, env) {
  const identity = request.headers.get('oai-authenticated-user-id');
  const email = request.headers.get('oai-authenticated-user-email')?.toLowerCase();
  if (!identity || !email) return false;
  return !env.EDITOR_EMAIL || email === env.EDITOR_EMAIL.toLowerCase();
}

async function listArticles(env) {
  let saved = [];
  if (env.DB) {
    try {
      const result = await env.DB.prepare('SELECT kind, slug, title, seo_title AS seoTitle, description, body, resort, source, date FROM articles ORDER BY date DESC, id DESC').all();
      saved = result.results.map(item => ({ ...item, image: resorts.find(r => r.slug === item.resort)?.photo || heroPhoto }));
    } catch (error) {
      console.error('Article list unavailable', error?.message);
    }
  }
  return [...saved, ...stockArticles].sort((a,b) => b.date.localeCompare(a.date));
}

async function publish(request, env) {
  const origin = request.headers.get('origin');
  if (!canPublish(request, env)) return json({error:'Для публикации нужен аккаунт владельца сайта.'}, 403);
  if (!origin || ![SITE_URL, new URL(request.url).origin].includes(origin)) return json({error:'Откройте редакцию по адресу сайта.'}, 403);
  if (!env.DB) return json({error:'Хранилище редакции временно недоступно.'}, 503);
  const bytes = await request.text();
  if (bytes.length > 20000) return json({error:'Материал слишком длинный.'}, 413);
  let input;
  try { input = JSON.parse(bytes); } catch { return json({error:'Проверьте данные публикации.'}, 400); }
  if (!input || typeof input !== 'object') return json({error:'Проверьте данные публикации.'}, 400);
  const field = (name) => typeof input[name] === 'string' ? input[name].trim() : '';
  const item = Object.fromEntries(['kind','slug','title','seoTitle','description','body','resort','source'].map(name => [name, field(name)]));
  if (!['news','guide'].includes(item.kind) || item.slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) {
    return json({error:'Выберите раздел и укажите адрес латиницей.'}, 400);
  }
  if (!item.title || item.title.length > 120 || !item.seoTitle || item.seoTitle.length > 120 || !item.description || item.description.length > 220) {
    return json({error:'Заполните H1, SEO title и SEO description в пределах длины полей.'}, 400);
  }
  if (item.resort && !resorts.some(r => r.slug === item.resort)) return json({error:'Выберите курорт из списка.'}, 400);
  if (item.source) {
    try {
      const source = new URL(item.source);
      if (!['https:','http:'].includes(source.protocol) || source.username || source.password || item.source.length > 1000) throw new Error();
    } catch {
      return json({error:'Укажите корректную ссылку на источник.'}, 400);
    }
  }
  const blocks = parseBody(item.body);
  const firstSection = blocks.find(block => block.level > 0);
  if (!firstSection || firstSection.level !== 2 || !blocks.some(block => block.level === 0) || item.body.length > 15000 || /^#(?:\s|$)|^#{4,}/m.test(item.body)) {
    return json({error:'Добавьте текст и первый раздел с H2 (##). Для подразделов используйте H3 (###).'}, 400);
  }
  if (stockArticles.some(a => a.kind === item.kind && a.slug === item.slug)) return json({error:'Страница с таким адресом уже существует.'}, 409);
  const date = new Intl.DateTimeFormat('sv-SE', {year:'numeric', month:'2-digit', day:'2-digit', timeZone:'Europe/Moscow'}).format(new Date());
  try {
    const result = await env.DB.prepare('INSERT INTO articles (kind, slug, title, seo_title, description, body, resort, source, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(kind, slug) DO NOTHING')
      .bind(item.kind, item.slug, item.title, item.seoTitle, item.description, item.body, item.resort || null, item.source || null, date).run();
    if (result.meta.changes !== 1) return json({error:'Страница с таким адресом уже существует.'}, 409);
  } catch (error) {
    console.error('Article publication failed', error?.message);
    return json({error:'Сохранить публикацию не удалось. Попробуйте позже.'}, 503);
  }
  return json({path:articlePath(item)}, 201);
}

async function getSnow(url) {
  const points = [...new Set((url.searchParams.get('points') || '').split(';'))];
  if (!points.length || points.length > resorts.length || points.some(point => !knownSnowPoints.has(point))) {
    return json({error:'Неизвестный курорт.'}, 400);
  }
  const query = new URLSearchParams({
    latitude: points.map(point => point.split(',')[0]).join(','),
    longitude: points.map(point => point.split(',')[1]).join(','),
    hourly:'snow_depth', forecast_days:'2', timezone:'GMT', timeformat:'unixtime'
  });
  try {
    const remote = await fetch('https://api.open-meteo.com/v1/forecast?' + query, {
      signal:AbortSignal.timeout(6500), cf:{cacheTtl:1200, cacheEverything:true}
    });
    if (!remote.ok) throw new Error('upstream ' + remote.status);
    const data = await remote.json();
    const forecasts = Array.isArray(data) ? data : [data];
    const now = Math.floor(Date.now()/3600000)*3600;
    const values = {};
    for (const [i, point] of points.entries()) {
      const hourly = forecasts[i]?.hourly;
      const index = hourly?.time?.indexOf(now) ?? -1;
      const meters = index >= 0 ? hourly?.snow_depth?.[index] : null;
      if (Number.isFinite(meters) && meters >= 0) values[point] = {depth:Math.round(meters*100), time:new Date(hourly.time[index]*1000).toISOString()};
    }
    return json(values, 200, {'Cache-Control':'public, max-age=900'});
  } catch {
    return json({error:'Данные о снеге сейчас недоступны.'}, 503);
  }
}

async function sitemap(env) {
  const published = await listArticles(env);
  const rows = [...topPages.map(item => ({path:item.path})), ...resorts.map(r => ({path:resortPath(r.slug)})), ...published.map(item => ({path:articlePath(item), date:item.date}))];
  const xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + rows.map(row =>
    '<url><loc>' + esc(SITE_URL + row.path) + '</loc>' + (row.date ? '<lastmod>' + row.date + '</lastmod>' : '') + '</url>'
  ).join('') + '</urlset>';
  return plain(xml,'application/xml');
}

const assetReply = (data,type) => plain(data,type,{'Cache-Control':'public, max-age=1800'});
const assets = {
  '/assets/styles.css':[ASSET_CSS,'text/css'],
  '/assets/app.js':[ASSET_JS,'application/javascript'],
  '/assets/icon.svg':[ASSET_ICON,'image/svg+xml']
};

async function siteFetch(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === 'POST' && path === '/api/pages') return publish(request, env);
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed', {status:405, headers:{Allow:path === '/api/pages' ? 'POST' : 'GET, HEAD'}});
  if (path !== '/' && path.endsWith('/')) return Response.redirect(url.origin + path.replace(/\/+$/, '') + url.search, 308);
  if (Object.hasOwn(assets,path)) return assetReply(...assets[path]);
  if (path === '/api/snow') return getSnow(url);
  if (path === '/sitemap.xml') return sitemap(env);
  if (path === '/robots.txt') return plain('User-agent: *\nAllow: /\nDisallow: /redaktsiya\nDisallow: /api/\nSitemap: '+SITE_URL+'/sitemap.xml\n');
  if (path === '/foto') return html(creditsPage());
  if (path === '/redaktsiya') return new Response(editorPage(canPublish(request,env)), {headers:{...textHeaders,'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex'}});
  if (path === '/sneg') return html(snowIndex());
  if (path === '/') return html(home(await listArticles(env)));
  if (path === '/novosti' || path === '/zhurnal') return html(articlesIndex(path === '/novosti' ? 'news' : 'guide', await listArticles(env)));
  const match = /^\/(gornolyzhnye|novosti|zhurnal)\/([a-z0-9-]+)$/.exec(path);
  if (match) {
    if (match[1] === 'gornolyzhnye') {
      const r = resorts.find(r => r.slug === match[2]);
      if (r) return html(resortDetail(r, await listArticles(env)));
    } else {
      const item = (await listArticles(env)).find(item => articlePath(item) === path);
      if (item) return html(articleDetail(item));
    }
  }
  return html(notFound(),404);
}

export default {
  async fetch(request, env = {}) {
    const response = await siteFetch(request, env);
    return request.method === 'HEAD' ? new Response(null, {status:response.status, headers:response.headers}) : response;
  }
};
