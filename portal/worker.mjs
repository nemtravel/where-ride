const metrikaHash = createHash('sha256').update(metrikaScript.split('<script>')[1].split('</script>')[0]).digest('base64');
const publicCsp = "base-uri 'none'; object-src 'none'; form-action 'self'; frame-ancestors 'self' https://metrika.yandex.ru https://metrika.yandex.com https://webvisor.com https://*.webvisor.com; " +
  "script-src 'self' 'sha256-" + metrikaHash + "' https://mc.yandex.ru https://mc.yandex.com https://yastatic.net";
const stockArticles = [...news, ...guides];
const textHeaders = { 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'strict-origin-when-cross-origin' };
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {status, headers: {...textHeaders, 'Content-Type':'application/json; charset=utf-8', ...headers}});
const htmlResponse = (markup, status = 200) => new Response(markup, {status, headers: {...textHeaders, 'Content-Type':'text/html; charset=utf-8', 'Content-Security-Policy':publicCsp}});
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
  const [covers, categories, edits, authors] = await Promise.all([listJournalImages(env), journalCategoriesByArticle(env), listJournalEdits(env), authorsByArticle(env)]);
  return [...saved, ...stockArticles].map(item => item.kind === 'guide'
    ? {...item, ...edits.get(item.slug), originalImage: item.image || heroPhoto, image: covers.get(item.slug) || item.image || heroPhoto, category:categories.get(item.slug), author:authors.get(item.slug)}
    : item).sort((a,b) => b.date.localeCompare(a.date));
}

async function sitemap(env) {
  const [published, staticPages] = await Promise.all([listArticles(env), staticPageSitemapRows(env)]);
  const rows = [...topPages.map(item => ({path:item.path})), {path:'/foto'}, ...catalogResorts.map(r => ({path:resortPath(r.slug)})),
    ...comparisonPairs.map(pair => ({path:comparisonPairPath(pair.resorts)})), ...staticPages, ...published.map(item => ({path:articlePath(item), date:item.updatedAt || item.date})), ...usedJournalCategories(published).map(category => ({path:journalCategoryPath(category.slug)}))];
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
const homeCoverImages = new Map([...HOME_COVER.mobile, HOME_COVER.desktop].map(({path, base64}) =>
  [path, Uint8Array.from(atob(base64), character => character.charCodeAt(0))]));

async function siteFetch(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  if (path === '/api/admin/news-import') return newsImportRequest(request, env);
  if (path === authorsApi) return authorRequest(request, env);
  if (path === staticPageEndpoint) {
    if (request.method === 'POST') return saveStaticPage(request, env);
    return new Response('Method not allowed', {status:405, headers:{...adminHeaders, Allow:'POST'}});
  }
  if (request.method === 'POST' && path === '/api/admin/pages') return publish(request, env);
  if (request.method === 'POST' && path === '/api/admin/markdown') return previewEditorMarkdown(request, env);
  if (request.method === 'POST' && path === '/api/admin/journal-text') return updateJournalText(request, env);
  if (request.method === 'POST' && path === '/api/admin/journal-categories') return updateJournalCategories(request, env);
  if (path === '/api/admin/photos' || path === '/api/admin/journal-photos') {
    if (['POST', 'DELETE'].includes(request.method)) {
      const update = path === '/api/admin/photos' ? updateEditorPhoto : updateJournalImage;
      return update(request, env, url.searchParams);
    }
    return new Response('Method not allowed', {status:405, headers:{Allow:'POST, DELETE'}});
  }
  if (path === '/api/admin/journal-text') return new Response('Method not allowed', {status:405, headers:{...adminHeaders, Allow:'POST'}});
  if (!['GET','HEAD'].includes(request.method)) return new Response('Method not allowed', {status:405, headers:{Allow:path === '/api/admin/pages' ? 'POST' : 'GET, HEAD'}});
  if (path !== '/' && path.endsWith('/')) return Response.redirect(url.origin + path.replace(/\/+$/, '') + url.search, 308);
  if (Object.hasOwn(assets,path)) return assetReply(...assets[path]);
  const coverImage = homeCoverImages.get(path);
  if (coverImage) return new Response(coverImage, {headers: {
    ...textHeaders,
    'Content-Type': 'image/webp',
    'Content-Length': String(coverImage.length),
    'Cache-Control': 'public, max-age=31536000, immutable'
  }});
  if (path === '/api/weather' || path === '/api/snow') return getSnow(url);
  if (path === '/api/updates') return getResortUpdates(url);
  if (path === '/yandex_1867f8a785e6d5e1.html') return plain(YANDEX_VERIFICATION, 'text/plain', {'Cache-Control':'no-store, no-transform'});
  if (path === '/yandex_cc643f002ac7f15a.html') return plain(YANDEX_CUSTOM_DOMAIN_VERIFICATION, 'text/html', {'Cache-Control':'no-store, no-transform'});
  if (path === '/google87e8181486948e6e.html') return plain(GOOGLE_VERIFICATION, 'text/html', {'Cache-Control':'no-store, no-transform'});
  if (path === '/sitemap.xml') return sitemap(env);
  if (path === '/robots.txt') return plain('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /redaktsiya\nDisallow: /api/\nSitemap: '+SITE_URL+'/sitemap.xml\n');
  const media = /^\/media\/foto\/([a-z-]+)\/([a-z0-9-]+)$/.exec(path);
  if (media) return serveEditedPhoto(request, env, media[1], media[2]);
  const avatar = /^\/media\/authors\/([a-f0-9-]{36})$/.exec(path);
  if (avatar) return authorAvatar(request, env, avatar[1]);
  const journalMedia = /^\/media\/zhurnal\/([a-z0-9-]+)\/([a-z0-9-]+)$/.exec(path);
  if (journalMedia) return serveJournalImage(request, env, journalMedia[1], journalMedia[2]);
  async function html(markup, status) {
    const policy = env.DB && (await env.DB.prepare("SELECT 1 FROM static_pages WHERE slug = 'politika-konfidentsialnosti' AND status = 'published'").all()).results.length;
    return htmlResponse(markup.replace('<!--privacy-link-->', policy ?
      '<a href="/politika-konfidentsialnosti">Политика конфиденциальности</a>' : ''), status);
  }
  if (path === '/foto') return html(creditsPage(await listPhotoEdits(env)));
  if (path === '/admin' || path === '/redaktsiya') return adminPage(request, env, path);
  if (path === '/goroda') return html(citySection(await listPhotoEdits(env), url.searchParams.get('city')));
  if (path === comparisonRoot) {
    const slugs = comparisonSlugs(url.searchParams.getAll('kurort'));
    if (slugs.length === 2) return comparisonRedirect(url, slugs);
    return html(comparePage(slugs, await listPhotoEdits(env)));
  }
  if (path.startsWith(comparisonRoot + '/')) {
    const segments = path.slice(comparisonRoot.length + 1).split('-ili-');
    if (segments.length !== 2) return html(notFound(), 404);
    const slugs = comparisonSlugs(segments);
    if (slugs.length !== 2) return html(notFound(), 404);
    if (path !== comparisonPairPath(slugs) || url.searchParams.has('kurort')) return comparisonRedirect(url, slugs);
    return html(comparePage(slugs, await listPhotoEdits(env)));
  }
  if (path === '/sneg') return html(snowIndex());
  if (path === '/') {
    const [articles, photoEdits] = await Promise.all([listArticles(env), listPhotoEdits(env)]);
    return html(home(articles, url.searchParams.get('view') === 'map', photoEdits, url.searchParams.get('ride')));
  }
  if (path === '/novosti' || path === '/zhurnal') return html(articlesIndex(path === '/novosti' ? 'news' : 'guide', await listArticles(env)));
  const categoryPath = /^\/zhurnal\/kategoriya\/([a-z0-9-]+)$/.exec(path);
  if (categoryPath) {
    const articles = await listArticles(env);
    const category = usedJournalCategories(articles).find(item => item.slug === categoryPath[1]);
    return category ? html(articlesIndex('guide', articles, category)) : html(notFound(), 404);
  }
  const match = /^\/(gornolyzhnye|novosti|zhurnal)\/([a-z0-9-]+)$/.exec(path);
  if (match) {
    if (match[1] === 'gornolyzhnye') {
      const resort = resortBySlug.get(match[2]);
      if (resort) {
        const [articles, photoEdits] = await Promise.all([listArticles(env), listPhotoEdits(env)]);
        const r = resortWithPhotos(resort, photoEdits);
        return html(resort.group === cityGroup ? cityResortDetail(r, articles) : resortDetail(r, articles));
      }
    } else {
      const item = (await listArticles(env)).find(item => articlePath(item) === path);
      if (item) {
        const photos = item.kind === 'guide' ? await listJournalImages(env, item.slug) : null;
        return html(await articleDetail(item, photos));
      }
    }
  }
  const page = await staticPageBySlug(env, path.slice(1));
  return page ? html(staticPageView(page)) : html(notFound(),404);
}

export default {
  async fetch(request, env = {}) {
    const response = await siteFetch(request, env);
    return request.method === 'HEAD' ? new Response(null, {status:response.status, headers:response.headers}) : response;
  }
};
