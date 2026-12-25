const adminHeaders = {'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow'};
const adminJson = (data, status) => json(data, status, adminHeaders);
const articleInputLimit = 65536;

function canPublish(env) {
  return env.isEditor === true;
}

async function adminPage(request, env, path) {
  const responseHeaders = {
    ...textHeaders, ...adminHeaders, 'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data:"
  };
  if (!canPublish(env)) return new Response(notFound(), {status: 404, headers: responseHeaders});
  if (path === '/redaktsiya') return new Response(null, {status: 302, headers: {...responseHeaders, Location: '/admin'}});
  const params = new URL(request.url).searchParams;
  const section = params.get('section');
  if (section === 'news-import') return new Response(await newsImportEditor(env), {headers:responseHeaders});
  if (section === 'authors') return new Response(await authorsEditor(env, params), {headers:responseHeaders});
  if (section === 'pages') return new Response(await staticPagesEditor(env, params), {headers:responseHeaders});
  const page = section === 'journal' ? await journalEditorPage(env, params) : section === 'home' || section === 'resorts'
    ? photoEditorPage(section, params.get('resort'), await listPhotoEdits(env)) : editorPage(await journalCategories(env), await journalAuthors(env));
  return new Response(page, {headers: responseHeaders});
}

async function readEditorBody(request, limit) {
  if (Number(request.headers.get('content-length')) > limit) throw new RangeError();
  if (!request.body) throw new SyntaxError();
  const reader = request.body.getReader();
  const chunks = [];
  let bytes = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        throw new RangeError();
      }
      chunks.push(value);
    }
    return new Blob(chunks);
  } finally {
    reader.releaseLock();
  }
}

function isSameSiteEditorRequest(request) {
  const site = request.headers.get('sec-fetch-site');
  return request.headers.get('origin') === new URL(request.url).origin && (!site || site === 'same-origin');
}

function articleBodyError(body) {
  if (body.length > 15000) return 'Текст должен содержать не более 15 000 знаков.';
  const blocks = markdown.parse(body, {});
  const headings = blocks.filter(block => block.type === 'heading_open');
  const hasContent = blocks.some(block => ['paragraph_open', 'table_open', 'fence', 'code_block'].includes(block.type));
  if (!hasContent || (headings.length && headings[0].tag !== 'h2') || headings.some(block => block.tag !== 'h2' && block.tag !== 'h3')) {
    return 'Добавьте текст. Если нужны заголовки, начните с H2 (##), для подразделов используйте H3 (###).';
  }
  return '';
}

function publicationError(item) {
  if (!['news','guide'].includes(item.kind) || item.slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) {
    return 'Выберите раздел и укажите адрес латиницей.';
  }
  if (!item.title || item.title.length > 120 || !item.seoTitle || item.seoTitle.length > 120 || !item.description || item.description.length > 220) {
    return 'Заполните H1, SEO title и SEO description в пределах длины полей.';
  }
  if (item.resort && !catalogResorts.some(r => r.slug === item.resort)) return 'Выберите курорт из списка.';
  if (item.source) {
    try {
      const source = new URL(item.source);
      if (!['https:','http:'].includes(source.protocol) || source.username || source.password || item.source.length > 1000) throw new Error();
    } catch {
      return 'Укажите корректную ссылку на источник.';
    }
  }
  return articleBodyError(item.body);
}

function insertPublication(db, item, date, strict) {
  const insert = 'INSERT INTO articles (kind, slug, title, seo_title, description, body, resort, source, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
  return db.prepare(strict ? insert : insert + ' ON CONFLICT(kind, slug) DO NOTHING')
    .bind(item.kind, item.slug, item.title, item.seoTitle, item.description, item.body, item.resort || null, item.source || null, date);
}

async function publish(request, env) {
  if (!canPublish(env)) return adminJson({error: 'Доступ закрыт.'}, 403);
  if (!isSameSiteEditorRequest(request)) {
    return adminJson({error: 'Откройте редакцию по адресу сайта.'}, 403);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return adminJson({error: 'Неверный формат отправки.'}, 415);
  }
  if (!env.DB) return adminJson({error: 'Хранилище редакции временно недоступно.'}, 503);
  let input;
  try {
    const body = await readEditorBody(request, articleInputLimit);
    input = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(await body.arrayBuffer()));
  } catch (error) {
    return error instanceof RangeError
      ? adminJson({error: 'Материал слишком длинный.'}, 413)
      : adminJson({error: 'Проверьте данные публикации.'}, 400);
  }
  if (!input || typeof input !== 'object') return adminJson({error:'Проверьте данные публикации.'}, 400);
  const field = (name) => typeof input[name] === 'string' ? input[name].trim() : '';
  const item = Object.fromEntries(['kind','slug','title','seoTitle','description','body','resort','source','category'].map(name => [name, field(name)]));
  const error = publicationError(item);
  if (error) return adminJson({error}, 400);
  if (stockArticles.some(a => a.kind === item.kind && a.slug === item.slug)) return adminJson({error:'Страница с таким адресом уже существует.'}, 409);
  const category = item.kind === 'guide' ? item.category : '';
  if (category && !(await journalCategories(env)).some(entry => entry.slug === category)) return adminJson({error:'Выберите категорию из списка.'}, 400);
  const authorId = item.kind === 'guide' ? field('authorId') : '';
  if (authorId && !await authorExists(env.DB, authorId)) return adminJson({error:'Выберите автора из списка.'}, 400);
  const date = new Intl.DateTimeFormat('sv-SE', {year:'numeric', month:'2-digit', day:'2-digit', timeZone:'Europe/Moscow'}).format(new Date());
  try {
    const statement = insertPublication(env.DB, item, date, category || authorId);
    const statements = [statement];
    if (category) statements.push(categoryAssignment(env.DB, item.slug, category));
    if (authorId) statements.push(authorAssignment(env.DB, item.slug, authorId));
    if (statements.length > 1) await env.DB.batch(statements);
    else if ((await statement.run()).meta.changes !== 1) return adminJson({error:'Страница с таким адресом уже существует.'}, 409);
  } catch (error) {
    if ((category || authorId) && /UNIQUE constraint failed: articles\.kind, articles\.slug/i.test(error?.message || '')) return adminJson({error:'Страница с таким адресом уже существует.'}, 409);
    console.error('Article publication failed', error?.message);
    return adminJson({error:'Сохранить публикацию не удалось. Попробуйте позже.'}, 503);
  }
  return adminJson({path:articlePath(item), editorPath:item.kind === 'guide' ? journalEditorUrl(item.slug) : null}, 201);
}

