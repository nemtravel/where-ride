const staticPageEditorPath = '/admin?section=pages';
const staticPageEndpoint = '/api/admin/static-pages';
const staticPageSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reservedStaticPageSlugs = new Set([
  ...topPages.map(page => page.path.slice(1)),
  '404', 'admin', 'api', 'assets', 'foto', 'gornolyzhnye', 'media', 'redaktsiya'
]);

function validStaticPageSlug(slug) {
  return typeof slug === 'string' && slug.length <= 80 && staticPageSlugPattern.test(slug) && !reservedStaticPageSlugs.has(slug);
}

function staticPageEditorUrl(slug) {
  return staticPageEditorPath + '&page=' + encodeURIComponent(slug);
}

async function staticPageBySlug(env, slug, includeDraft = false) {
  if (!env.DB || !validStaticPageSlug(slug)) return null;
  const {results} = await env.DB.prepare('SELECT slug, title, seo_title AS seoTitle, description, body, status, revision FROM static_pages WHERE slug = ?' +
    (includeDraft ? '' : " AND status = 'published'")).bind(slug).all();
  return results[0] || null;
}

async function staticPageSitemapRows(env) {
  if (!env.DB) return [];
  const {results} = await env.DB.prepare("SELECT slug, updated_at AS date FROM static_pages WHERE status = 'published' ORDER BY slug").all();
  return results.filter(page => validStaticPageSlug(page.slug)).map(page => ({path:'/' + page.slug, date:page.date}));
}

async function saveStaticPage(request, env) {
  if (!canPublish(env) || !isSameSiteEditorRequest(request)) return adminJson({error:'Откройте редакцию по адресу сайта.'}, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return adminJson({error:'Неверный формат отправки.'}, 415);
  }
  if (!env.DB) return adminJson({error:'Хранилище редакции временно недоступно.'}, 503);

  let input;
  try {
    const payload = await readEditorBody(request, articleInputLimit);
    input = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(await payload.arrayBuffer()));
  } catch (error) {
    return error instanceof RangeError ? adminJson({error:'Страница слишком длинная.'}, 413) :
      adminJson({error:'Проверьте данные страницы.'}, 400);
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return adminJson({error:'Проверьте данные страницы.'}, 400);
  const field = name => typeof input[name] === 'string' ? input[name].trim() : '';
  const slug = field('slug');
  if (reservedStaticPageSlugs.has(slug)) return adminJson({error:'Этот адрес используется разделом сайта. Выберите другой адрес.'}, 409);
  if (!validStaticPageSlug(slug)) return adminJson({error:'Укажите адрес строчными латинскими буквами, цифрами и дефисами.'}, 400);
  const {title, seoTitle, description, body, status} = Object.fromEntries(
    ['title', 'seoTitle', 'description', 'body', 'status'].map(name => [name, field(name)]));
  const previous = field('revision');
  if ((input.revision !== undefined && typeof input.revision !== 'string') ||
      (previous && !/^[a-f0-9-]{36}$/.test(previous)) || !['draft', 'published'].includes(status)) {
    return adminJson({error:'Проверьте данные страницы.'}, 400);
  }
  if (!title || title.length > 120 || seoTitle.length > 120 || description.length > 220) {
    return adminJson({error:'Заполните H1 и проверьте длину заголовков и описания.'}, 400);
  }
  if (body.length > 15000 || body.includes('\0')) return adminJson({error:'Текст должен содержать не более 15 000 знаков.'}, 400);
  if (status === 'published') {
    if (!seoTitle || !description) return adminJson({error:'Для публикации заполните SEO title и SEO description.'}, 400);
    const bodyError = articleBodyError(body);
    if (bodyError) return adminJson({error:bodyError}, 400);
  }

  const revision = crypto.randomUUID();
  const values = [title, seoTitle, description, body, status, revision, new Date().toISOString()];
  try {
    const statement = previous
      ? env.DB.prepare('UPDATE static_pages SET title = ?, seo_title = ?, description = ?, body = ?, status = ?, revision = ?, updated_at = ? WHERE slug = ? AND revision = ?').bind(...values, slug, previous)
      : env.DB.prepare('INSERT INTO static_pages (title, seo_title, description, body, status, revision, updated_at, slug) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING').bind(...values, slug);
    if ((await statement.run()).meta.changes !== 1) {
      return adminJson({error:previous ? 'Страница уже изменилась. Скопируйте свои правки и откройте последнюю версию.' : 'Страница с таким адресом уже существует.'}, 409);
    }
  } catch (error) {
    console.error('Static page save failed', error?.message);
    return adminJson({error:'Сохранить страницу не удалось. Попробуйте позже.'}, 503);
  }
  return adminJson({editorPath:staticPageEditorUrl(slug) + '&saved=1'}, previous ? 200 : 201);
}

async function staticPagesEditor(env, params) {
  const {results: pages} = env.DB
    ? await env.DB.prepare('SELECT slug, title, status FROM static_pages ORDER BY updated_at DESC, slug').all()
    : {results:[]};
  const description = 'Отдельные страницы сайта, например «О проекте», «Контакты» или политика конфиденциальности.';
  const slug = params.get('page');
  const page = slug === null ? null : await staticPageBySlug(env, slug, true);
  const list = '<section class="static-editor-list"><div class="section-head"><h2>Страницы</h2>' +
    '<a class="button light" href="' + staticPageEditorPath + '">Новая страница</a></div>' +
    (pages.length ? '<ul>' + pages.map(item => '<li><a class="text-link" href="' + esc(staticPageEditorUrl(item.slug)) + '"' +
      (item.slug === slug ? ' aria-current="page"' : '') + '>' + esc(item.title) + '</a><small>/' + esc(item.slug) + ' · ' +
      (item.status === 'published' ? 'Опубликована' : 'Черновик') + '</small></li>').join('') + '</ul>' :
      '<p class="muted">Страниц пока нет.</p>') + '</section>';
  if (!env.DB || (slug !== null && !page)) {
    return editorShell('pages', description, list + '<p role="status">' +
      (env.DB ? 'Страница не найдена.' : 'Хранилище редакции временно недоступно.') + '</p>');
  }

  const published = page?.status === 'published';
  const notice = page && params.get('saved') === '1' ? '<p class="notice" role="status">' +
    (published ? 'Страница опубликована.' : 'Черновик сохранён.') + '</p>' : '';
  const openLink = published ? '<a class="text-link" href="/' + esc(page.slug) + '" target="_blank" rel="noopener">Открыть на сайте</a>' : '';
  const address = page
    ? '<input name="slug" value="' + esc(page.slug) + '" readonly><small>Постоянный адрес /' + esc(page.slug) + '</small>'
    : '<input name="slug" required maxlength="80" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="o-proekte"><small>Страница откроется по адресу /o-proekte, если указать o-proekte. Используйте латиницу, цифры и дефисы.</small>';
  const form = '<form class="editor-form card" id="editor-form" method="post" action="' + staticPageEndpoint + '">' +
    '<fieldset class="static-editor-fields" data-static-fields>' +
    (page ? '<input name="revision" type="hidden" value="' + esc(page.revision) + '">' : '') +
    '<label>Заголовок страницы (H1)<input name="title" required maxlength="120" value="' + esc(page?.title) + '"></label>' +
    '<label>Адрес страницы' + address + '</label>' +
    '<label>SEO title<input name="seoTitle" maxlength="120" value="' + esc(page?.seoTitle) + '"></label>' +
    '<label>SEO description<textarea name="description" rows="2" maxlength="220">\n' + esc(page?.description) + '</textarea></label>' +
    markdownEditorFields(page?.body, {required:false}) +
    '<label>Статус<select name="status"><option value="draft"' + (published ? '' : ' selected') + '>Черновик</option>' +
    '<option value="published"' + (published ? ' selected' : '') + '>Опубликовать на сайте</option></select>' +
    '<small>Черновик виден только в редакции. Чтобы снять страницу с сайта, переведите её в черновик.</small></label></fieldset>' +
    '<button class="button primary" type="submit">Сохранить страницу</button><p class="form-status" role="status" aria-live="polite"></p></form>';
  return editorShell('pages', description, list + '<div class="section-head"><h2>' +
    (page ? esc(page.title) : 'Новая страница') + '</h2>' + openLink + '</div>' + notice + form);
}

function staticPageView(page) {
  const path = '/' + page.slug;
  return pageShell({
    title:page.seoTitle, description:page.description, path,
    body:'<article class="wrap detail static-page"><div class="reader prose text-article"><h1>' + esc(page.title) + '</h1>' +
      markdown.render(page.body) + '</div></article>'
  });
}
