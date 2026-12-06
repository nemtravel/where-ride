const stockArticles = [...news, ...guides];
const textHeaders = { 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'strict-origin-when-cross-origin' };
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {status, headers: {...textHeaders, 'Content-Type':'application/json; charset=utf-8', ...headers}});
const html = (markup, status = 200) => new Response(markup, {status, headers: {...textHeaders, 'Content-Type':'text/html; charset=utf-8'}});
const plain = (value, type = 'text/plain', headers = {}) => new Response(value, {headers: {...textHeaders, 'Content-Type':type+'; charset=utf-8', ...headers}});

async function listArticles(env) {
  let saved = [];
  if (env.DB) {
    try {
      const result = await env.DB.prepare('SELECT kind, slug, title, seo_title AS seoTitle, description, body, resort, source, date FROM articles ORDER BY date DESC, id DESC').all();
      saved = result.results.map(item => ({ ...item, image: catalogResorts.find(r => r.slug === item.resort)?.photo || heroPhoto }));
    } catch (error) {
      console.error('Article list unavailable', error?.message);
    }
  }
  return [...saved, ...stockArticles].sort((a,b) => b.date.localeCompare(a.date));
}

async function sitemap(env) {
  const published = await listArticles(env);
  const rows = [...topPages.map(item => ({path:item.path})), ...catalogResorts.map(r => ({path:resortPath(r.slug)})), ...published.map(item => ({path:articlePath(item), date:item.date}))];
  const xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + rows.map(row =>
    '<url><loc>' + esc(SITE_URL + row.path) + '</loc>' + (row.date ? '<lastmod>' + row.date + '</lastmod>' : '') + '</url>'
  ).join('') + '</urlset>';
  return plain(xml,'application/xml');
}

const assetReply = (data,type) => plain(data,type,{'Cache-Control':'public, max-age=1800'});
const assets = {
  '/assets/styles.css':[ASSET_CSS,'text/css'],
  '/assets/app.js':[ASSET_JS,'application/javascript'],
  '/assets/leaflet.css':[LEAFLET_CSS,'text/css'],
  '/assets/leaflet.js':[LEAFLET_JS,'application/javascript'],
  '/assets/icon.svg':[ASSET_ICON,'image/svg+xml']
};

async function siteFetch(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (request.method === 'POST' && path === '/api/admin/pages') return publish(request, env);
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed', {status:405, headers:{Allow:path === '/api/admin/pages' ? 'POST' : 'GET, HEAD'}});
  if (path !== '/' && path.endsWith('/')) return Response.redirect(url.origin + path.replace(/\/+$/, '') + url.search, 308);
  if (Object.hasOwn(assets,path)) return assetReply(...assets[path]);
  if (path === '/api/weather' || path === '/api/snow') return getSnow(url);
  if (path === '/api/updates') return getResortUpdates(url);
  if (path === '/yandex_1867f8a785e6d5e1.html') return plain(YANDEX_VERIFICATION, 'text/plain', {'Cache-Control':'no-store, no-transform'});
  if (path === '/yandex_cc643f002ac7f15a.html') return plain(YANDEX_CUSTOM_DOMAIN_VERIFICATION, 'text/html', {'Cache-Control':'no-store, no-transform'});
  if (path === '/sitemap.xml') return sitemap(env);
  if (path === '/robots.txt') return plain('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /redaktsiya\nDisallow: /api/\nSitemap: '+SITE_URL+'/sitemap.xml\n');
  if (path === '/foto') return html(creditsPage());
  if (path === '/admin' || path === '/redaktsiya') return adminPage(request, env, path);
  if (path === '/goroda') return html(citySection());
  if (path === '/sravnenie') return html(comparePage(url.searchParams.getAll('kurort').slice(0, 2)));
  if (path === '/sneg') return html(snowIndex());
  if (path === '/') return html(home(await listArticles(env), url.searchParams.get('view') === 'map'));
  if (path === '/novosti' || path === '/zhurnal') return html(articlesIndex(path === '/novosti' ? 'news' : 'guide', await listArticles(env)));
  const match = /^\/(gornolyzhnye|novosti|zhurnal)\/([a-z0-9-]+)$/.exec(path);
  if (match) {
    if (match[1] === 'gornolyzhnye') {
      const r = catalogResorts.find(r => r.slug === match[2]);
      if (r?.city) return html(cityResortDetail(r, await listArticles(env)));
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
