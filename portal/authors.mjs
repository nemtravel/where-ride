const authorsPath = '/admin?section=authors';
const authorsApi = '/api/admin/journal-authors';
const editorialAuthor = {
  name:'Редакция ' + SITE_NAME, avatar:'/assets/icon.svg',
  bio:'Пишем о горнолыжных курортах России, сравниваем трассы и цены на ски-пассы, помогаем спланировать поездку.'
};

function authorProfile(row) {
  const {id, firstName, lastName, bio, revision} = row;
  return {id, firstName, lastName, bio, revision, name:firstName + ' ' + lastName,
    avatar:row.hasImage ? '/media/authors/' + id + '?v=' + revision : null};
}

const authorColumns = 'a.id, a.first_name AS firstName, a.last_name AS lastName, a.bio, a.revision, a.content_type IS NOT NULL AS hasImage';
async function journalAuthors(env) {
  if (!env.DB) return [];
  const {results} = await env.DB.prepare('SELECT ' + authorColumns + ' FROM journal_authors a').all();
  return results.map(authorProfile).sort((a,b) => a.name.localeCompare(b.name, 'ru'));
}

async function authorsByArticle(env) {
  if (!env.DB) return new Map();
  const {results} = await env.DB.prepare('SELECT x.article_slug AS slug, ' + authorColumns +
    ' FROM journal_author_assignments x JOIN journal_authors a ON a.id = x.author_id').all();
  return new Map(results.map(row => [row.slug, authorProfile(row)]));
}

async function authorAvatar(request, env, id) {
  if (!env.DB) return new Response(null, {status:404});
  const {results} = await env.DB.prepare('SELECT revision, content_type, image FROM journal_authors WHERE id = ? AND content_type IS NOT NULL').bind(id).all();
  return results.length ? photoResponse(request, results[0]) : new Response(null, {status:404});
}

function authorPortrait(author) {
  if (author.avatar) return '<img class="author-avatar' + (author.id ? '' : ' editorial-avatar') + '" src="' +
    esc(author.avatar) + '" width="64" height="64" alt="" decoding="async">';
  return '<span class="author-avatar" aria-hidden="true">' +
    esc((Array.from(author.firstName)[0] + Array.from(author.lastName)[0]).toLocaleUpperCase('ru')) + '</span>';
}

function authorByline(author = editorialAuthor) {
  return '<div class="article-author" aria-label="Автор статьи">' + authorPortrait(author) +
    '<div><span class="author-label">Автор статьи</span><strong>' + esc(author.name) + '</strong><p>' + esc(author.bio) + '</p></div></div>';
}

function authorSchema(author) {
  if (!author) return {'@type':'Organization', name:SITE_NAME, url:SITE_URL};
  return {'@type':'Person', name:author.name, givenName:author.firstName, familyName:author.lastName,
    description:author.bio, image:author.avatar ? SITE_URL + author.avatar : undefined};
}

function authorPicker(authors, selected) {
  return '<div data-guide-author><label>Автор статьи<select name="authorId"><option value="">' + esc(editorialAuthor.name) + '</option>' +
    authors.map(a => '<option value="' + a.id + '"' + (a.id === selected ? ' selected' : '') + '>' + esc(a.name) + '</option>').join('') +
    '</select></label><a class="text-link" href="' + authorsPath + '" target="_blank" rel="noopener">Добавить или изменить автора ↗</a></div>';
}

function articleAuthorForm(authors, article) {
  return '<form class="editor-form card" data-author-form method="post" action="' + authorsApi + '">' +
    '<input type="hidden" name="article" value="' + esc(article.slug) + '">' + authorPicker(authors, article.author?.id) +
    '<button type="submit" class="button primary">Сохранить автора</button><p class="form-status" role="status" aria-live="polite"></p></form>';
}

async function authorsEditor(env, params) {
  const authors = await journalAuthors(env);
  const current = authors.find(a => a.id === params.get('id'));
  const list = authors.map(a => '<li>' + authorPortrait(a) + '<a href="' + authorsPath + '&amp;id=' + a.id +
    '#profile">' + esc(a.name) + '</a></li>').join('');
  const header = '<h2>Авторы журнала</h2>' + (list ? '<ul class="author-list">' + list + '</ul>' : '') +
    '<p class="muted">Если автор не выбран, статью подписывает ' + esc(editorialAuthor.name) + '.</p>';
  const form = '<form class="editor-form card author-editor" data-author-form id="profile" method="post" enctype="multipart/form-data" action="' + authorsApi + '">' +
    '<h2>' + (current ? 'Редактировать профиль' : 'Новый автор') + '</h2>' +
    (current ? '<a class="text-link" href="' + authorsPath + '#profile">Добавить другого автора</a>' : '') +
    '<input type="hidden" name="id" value="' + esc(current?.id) + '"><input type="hidden" name="revision" value="' + esc(current?.revision) + '">' +
    '<img class="author-avatar" alt="Предпросмотр аватара" width="64" height="64" ' + (current?.avatar ? 'src="' + esc(current.avatar) + '"' : 'hidden') + '>' +
    '<label>Аватарка<input type="file" name="image" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG или WebP до 20 МБ. Без фото покажем инициалы.</small></label>' +
    (current?.avatar ? '<label class="remove-avatar"><input type="checkbox" name="remove" value="1"> Убрать аватарку</label>' : '') +
    '<label>Имя<input name="firstName" required maxlength="60" value="' + esc(current?.firstName) + '"></label>' +
    '<label>Фамилия<input name="lastName" required maxlength="60" value="' + esc(current?.lastName) + '"></label>' +
    '<label>Об авторе<textarea name="bio" rows="4" required maxlength="500" placeholder="Чем занимается автор, где катается и о чём пишет">' +
    esc(current?.bio) + '</textarea><small>Один абзац до 500 знаков.' + (current ? ' Изменения появятся во всех статьях автора.' : '') + '</small></label>' +
    '<button class="button primary" type="submit">' + (current ? 'Сохранить изменения' : 'Добавить автора') +
    '</button><p role="status" class="form-status" aria-live="polite"></p></form>';
  return editorShell('authors', 'Создайте профиль и выберите автора при публикации или в настройках статьи.', header + form);
}

function authorAssignment(db, slug, id) {
  return db.prepare(`INSERT INTO journal_author_assignments (article_slug, author_id) VALUES (?, ?)
    ON CONFLICT(article_slug) DO UPDATE SET author_id = excluded.author_id WHERE author_id <> excluded.author_id`).bind(slug, id);
}

async function authorExists(db, id) {
  return Boolean((await db.prepare('SELECT 1 FROM journal_authors WHERE id = ?').bind(id).all()).results.length);
}

async function authorRequest(request, env) {
  if (!canPublish(env) || (request.method === 'POST' && !isSameSiteEditorRequest(request))) return adminJson({error:'Откройте редакцию по адресу сайта.'},403);
  if (!env.DB) return adminJson({error:'Хранилище редакции недоступно.'},503);
  if (request.method === 'GET') return adminJson((await journalAuthors(env)).map(({id,name}) => ({id,name})),200);
  if (request.method !== 'POST') return new Response(null, {status:405,headers:{...adminHeaders,Allow:'GET, POST'}});
  const type = request.headers.get('content-type') || '';
  if (!type.toLowerCase().startsWith('multipart/form-data;')) return adminJson({error:'Неверный формат отправки.'},415);
  const limit = 256 * 1024;
  let fields;
  try {
    const body = await readEditorBody(request, limit + 8192);
    fields = await new Response(body, {headers:{'Content-Type':type}}).formData();
  } catch (error) {
    return error instanceof RangeError ? adminJson({error:'Размер готовой аватарки превышает 256 КБ.'},413)
      : adminJson({error:'Не удалось прочитать данные автора.'},400);
  }
  const value = key => typeof fields.get(key) === 'string' ? fields.get(key).trim().replace(/\s+/gu,' ') : '';
  const db = env.DB;
  try {
    if (fields.has('article')) {
      const slug = value('article');
      const id = value('authorId');
      if (typeof fields.get('authorId') !== 'string' || (id && !await authorExists(db,id))) return adminJson({error:'Выберите автора из списка.'},400);
      if (!(await listArticles(env)).some(a => a.kind === 'guide' && a.slug === slug)) return adminJson({error:'Статья не найдена.'},404);
      const change = id ? authorAssignment(db, slug, id) : db.prepare('DELETE FROM journal_author_assignments WHERE article_slug = ?').bind(slug);
      await saveJournalAssignment(db, change, slug);
      return adminJson({saved:true},200);
    }
    const first = value('firstName'), last = value('lastName'), bio = value('bio');
    if (!first || !last || first.length > 60 || last.length > 60 || !bio || bio.length > 500) {
      return adminJson({error:'Укажите имя и фамилию до 60 знаков каждое и один абзац об авторе до 500 знаков.'},400);
    }
    const id = value('id'), previous = value('revision');
    const file = fields.get('image');
    let bytes = null, mime = null;
    if (file instanceof File && file.size) {
      if (file.size > limit) return adminJson({error:'Аватарка превышает 256 КБ.'},413);
      bytes = new Uint8Array(await file.arrayBuffer());
      mime = imageContentType(bytes);
      if (!mime || mime !== file.type) return adminJson({error:'Выберите фото в JPG, PNG или WebP.'},415);
      bytes = await normalizePhoto(bytes,mime,limit);
      if (bytes instanceof Response) return bytes;
    }
    const revision = crypto.randomUUID();
    const authorId = id || crypto.randomUUID();
    if (id) {
      const changePhoto = Boolean(bytes) || value('remove') === '1';
      const result = await db.prepare(`UPDATE journal_authors SET first_name = ?, last_name = ?, bio = ?, revision = ?` +
        (changePhoto ? ', content_type = ?, image = ?' : '') + ' WHERE id = ? AND revision = ?')
        .bind(first,last,bio,revision,...(changePhoto ? [mime,bytes] : []),id,previous).run();
      if (!result.meta.changes) return adminJson({error:'Профиль изменился. Обновите страницу и проверьте данные.'},409);
    } else {
      await db.prepare('INSERT INTO journal_authors (id, first_name, last_name, bio, revision, content_type, image) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(authorId,first,last,bio,revision,mime,bytes).run();
    }
    return adminJson({editorPath:authorsPath + '&id=' + authorId}, id ? 200 : 201);
  } catch (error) {
    console.error('Unable to save journal author',error?.message);
    return adminJson({error:'Не удалось сохранить автора. Попробуйте позже.'},503);
  }
}
