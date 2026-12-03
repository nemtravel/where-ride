const adminHeaders = {'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow'};
const adminJson = (data, status) => json(data, status, adminHeaders);
const articleInputLimit = 65536;

function canPublish(request, env) {
  const ownerEmail = typeof env.EDITOR_EMAIL === 'string' ? env.EDITOR_EMAIL.trim().toLowerCase() : '';
  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  return Boolean(ownerEmail && email === ownerEmail && request.headers.get('oai-authenticated-user-id'));
}

function adminPage(request, env, path) {
  const responseHeaders = {
    ...textHeaders, ...adminHeaders, 'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:"
  };
  if (!canPublish(request, env)) {
    if (path === '/admin' && !request.headers.get('oai-authenticated-user-id')) {
      return new Response(null, {status: 302, headers: {...responseHeaders, Location: '/signin-with-chatgpt?return_to=%2Fadmin'}});
    }
    return new Response(notFound(), {status: 404, headers: responseHeaders});
  }
  if (path === '/redaktsiya') return new Response(null, {status: 302, headers: {...responseHeaders, Location: '/admin'}});
  return new Response(editorPage(), {headers: responseHeaders});
}

async function readArticleInput(request) {
  if (Number(request.headers.get('content-length')) > articleInputLimit) throw new RangeError();
  if (!request.body) throw new SyntaxError();
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', {fatal: true});
  let bytes = 0;
  let content = '';
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > articleInputLimit) {
        await reader.cancel();
        throw new RangeError();
      }
      content += decoder.decode(value, {stream: true});
    }
    return JSON.parse(content + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

async function publish(request, env) {
  if (!canPublish(request, env)) return adminJson({error: 'Доступ закрыт.'}, 403);
  const origin = request.headers.get('origin');
  const fetchSite = request.headers.get('sec-fetch-site');
  if (origin !== new URL(request.url).origin || (fetchSite && fetchSite !== 'same-origin')) {
    return adminJson({error: 'Откройте редакцию по адресу сайта.'}, 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return adminJson({error: 'Неверный формат отправки.'}, 415);
  }
  if (!env.DB) return adminJson({error: 'Хранилище редакции временно недоступно.'}, 503);
  let input;
  try {
    input = await readArticleInput(request);
  } catch (error) {
    return error instanceof RangeError
      ? adminJson({error: 'Материал слишком длинный.'}, 413)
      : adminJson({error: 'Проверьте данные публикации.'}, 400);
  }
  if (!input || typeof input !== 'object') return adminJson({error:'Проверьте данные публикации.'}, 400);
  const field = (name) => typeof input[name] === 'string' ? input[name].trim() : '';
  const item = Object.fromEntries(['kind','slug','title','seoTitle','description','body','resort','source'].map(name => [name, field(name)]));
  if (!['news','guide'].includes(item.kind) || item.slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) {
    return adminJson({error:'Выберите раздел и укажите адрес латиницей.'}, 400);
  }
  if (!item.title || item.title.length > 120 || !item.seoTitle || item.seoTitle.length > 120 || !item.description || item.description.length > 220) {
    return adminJson({error:'Заполните H1, SEO title и SEO description в пределах длины полей.'}, 400);
  }
  if (item.resort && !catalogResorts.some(r => r.slug === item.resort)) return adminJson({error:'Выберите курорт из списка.'}, 400);
  if (item.source) {
    try {
      const source = new URL(item.source);
      if (!['https:','http:'].includes(source.protocol) || source.username || source.password || item.source.length > 1000) throw new Error();
    } catch {
      return adminJson({error:'Укажите корректную ссылку на источник.'}, 400);
    }
  }
  const blocks = parseBody(item.body);
  const firstSection = blocks.find(block => block.level > 0);
  if ((firstSection && firstSection.level !== 2) || !blocks.some(block => block.level === 0) || item.body.length > 15000 || /^#(?:\s|$)|^#{4,}/m.test(item.body)) {
    return adminJson({error:'Добавьте текст. Если нужны заголовки, начните с H2 (##), для подразделов используйте H3 (###).'}, 400);
  }
  if (stockArticles.some(a => a.kind === item.kind && a.slug === item.slug)) return adminJson({error:'Страница с таким адресом уже существует.'}, 409);
  const date = new Intl.DateTimeFormat('sv-SE', {year:'numeric', month:'2-digit', day:'2-digit', timeZone:'Europe/Moscow'}).format(new Date());
  try {
    const result = await env.DB.prepare('INSERT INTO articles (kind, slug, title, seo_title, description, body, resort, source, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(kind, slug) DO NOTHING')
      .bind(item.kind, item.slug, item.title, item.seoTitle, item.description, item.body, item.resort || null, item.source || null, date).run();
    if (result.meta.changes !== 1) return adminJson({error:'Страница с таким адресом уже существует.'}, 409);
  } catch (error) {
    console.error('Article publication failed', error?.message);
    return adminJson({error:'Сохранить публикацию не удалось. Попробуйте позже.'}, 503);
  }
  return adminJson({path:articlePath(item)}, 201);
}

