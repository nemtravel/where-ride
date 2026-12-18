const journalPlacementPattern = /^(?:cover|intro|[ps]-[a-f0-9]{24}-[1-9][0-9]*|f-[a-f0-9]{32})$/;
const journalSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const journalUploadIdPattern = /^[a-f0-9]{32}$/;
const journalMappedPlacement = placement => /^[pf]-/.test(placement);

// The assignment and its timestamp share one transaction. Re-selecting the same value is a no-op.
function saveJournalAssignment(db, assignment, slug) {
  return db.batch([assignment, db.prepare(`INSERT INTO journal_updates (slug, updated_at)
    SELECT ?, strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE changes() > 0
    ON CONFLICT(slug) DO UPDATE SET updated_at = excluded.updated_at`).bind(slug)]);
}

async function listJournalEdits(env) {
  if (!env.DB) return new Map();
  try {
    const {results} = await env.DB.prepare(`SELECT slug, body, revision AS textRevision,
      CASE WHEN e.updated_at IS NULL OR u.updated_at > e.updated_at THEN u.updated_at ELSE e.updated_at END AS updatedAt
      FROM journal_article_edits e FULL OUTER JOIN journal_updates u USING (slug)`).all();
    // A photo or category change never replaces the article's original text.
    return new Map(results.map(({slug, body, textRevision, updatedAt}) =>
      [slug, textRevision ? {body, textRevision, updatedAt} : {updatedAt}]));
  } catch (error) {
    console.error('Journal edits unavailable', error?.message);
    return new Map();
  }
}

async function changedJournalSections(previousBody, body) {
  const [previous, current] = await Promise.all([journalDocument(previousBody), journalDocument(body)]);
  const positions = new Map(current.sections.map(({placement}, index) => [placement, index]));
  const sameOutline = previous.sections.length === current.sections.length && previous.sections.every((section, index) =>
    section.tag === current.sections[index].tag && (!positions.has(section.placement) || positions.get(section.placement) === index));
  return Object.fromEntries(previous.sections.flatMap(({placement}, index) => positions.has(placement) ? [] :
    [[placement, sameOutline ? current.sections[index].placement : 'intro']]));
}

async function updateJournalText(request, env) {
  if (!canPublish(env) || !isSameSiteEditorRequest(request)) return adminJson({error:'Откройте редакцию по адресу сайта.'}, 403);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return adminJson({error:'Неверный формат отправки.'}, 415);
  }
  if (!env.DB) return adminJson({error:'Хранилище редакции временно недоступно.'}, 503);
  let input;
  try {
    const content = await readEditorBody(request, articleInputLimit);
    input = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(await content.arrayBuffer()));
  } catch (error) {
    return error instanceof RangeError ? adminJson({error:'Материал слишком длинный.'}, 413) :
      adminJson({error:'Проверьте текст статьи.'}, 400);
  }
  const {article:slug, body:submittedBody, revision:previous} = input || {};
  if (typeof slug !== 'string' || slug.length > 80 || !journalSlugPattern.test(slug) ||
      typeof submittedBody !== 'string' || typeof previous !== 'string') {
    return adminJson({error:'Проверьте данные статьи.'}, 400);
  }
  const body = submittedBody.trim();
  const bodyError = articleBodyError(body);
  if (bodyError) return adminJson({error:bodyError}, 400);
  const conflict = () => adminJson({error:'Статью уже изменили. Скопируйте свой текст, обновите страницу и проверьте последнюю версию.'}, 409);

  try {
    const article = (await listArticles(env)).find(item => item.kind === 'guide' && item.slug === slug);
    if (!article) return adminJson({error:'Статья не найдена.'}, 404);
    if (body === article.body) return adminJson({path:articlePath(article), revision:article.textRevision || ''}, 200);
    if (previous !== (article.textRevision || '')) return conflict();

    const changes = await changedJournalSections(article.body, body);
    const revision = crypto.randomUUID();
    const updatedAt = new Date().toISOString();
    const db = env.DB;
    const save = previous
      ? db.prepare('UPDATE journal_article_edits SET body = ?, revision = ?, updated_at = ? WHERE slug = ? AND revision = ?')
          .bind(body, revision, updatedAt, slug, previous)
      : db.prepare('INSERT INTO journal_article_edits (slug, body, revision, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(slug) DO NOTHING')
          .bind(slug, body, revision, updatedAt);
    const statements = [save];
    if (Object.keys(changes).length) {
      statements.push(db.prepare(`INSERT INTO journal_photo_sections (slug, placement, section)
        SELECT p.slug, p.placement, changes.value
        FROM journal_photos p
        LEFT JOIN journal_photo_sections s ON s.slug = p.slug AND s.placement = p.placement
        JOIN json_each(?) changes ON changes.key = coalesce(s.section, p.placement)
        WHERE p.slug = ? AND EXISTS (SELECT 1 FROM journal_article_edits WHERE slug = p.slug AND revision = ?)
        ON CONFLICT(slug, placement) DO UPDATE SET section = excluded.section`).bind(JSON.stringify(changes), slug, revision));
    }
    const [result, reassigned] = await db.batch(statements);
    if (result.meta.changes !== 1) return conflict();
    const movedPhotosToIntro = Boolean(reassigned?.meta.changes && Object.values(changes).includes('intro'));
    return adminJson({path:articlePath(article), revision, movedPhotosToIntro}, 200);
  } catch (error) {
    console.error('Journal text update failed', error?.message);
    return adminJson({error:'Не удалось сохранить текст. Попробуйте позже.'}, 503);
  }
}

markdown.renderer.rules.table_open = () => '<div class="reader-table" tabindex="0" role="region" aria-label="Таблица"><table>\n';
markdown.renderer.rules.table_close = () => '</table></div>\n';
const renderMarkdownImage = markdown.renderer.rules.image;
markdown.renderer.rules.image = (tokens, index, options, env, renderer) => {
  tokens[index].attrSet('loading', 'lazy');
  tokens[index].attrSet('decoding', 'async');
  return renderMarkdownImage(tokens, index, options, env, renderer);
};
markdown.renderer.rules.journal_photo = (tokens, index) => {
  const photo = tokens[index].meta;
  return '<figure class="reader-image reader-inline-image">' + imageTag(photo) +
    '<figcaption>' + esc(photo.alt) + ' · ' + photoCredit(photo) + '</figcaption></figure>\n';
};

async function journalDocument(body, includeLegacy = false) {
  const context = {};
  const tokens = markdown.parse(body, context);
  let section = {placement:'intro', title:'Вступление', close:-1};
  const sections = [section];
  const legacy = [];
  const entries = [];
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token.level !== 0) continue;
    if (token.type === 'heading_open' && ['h2', 'h3'].includes(token.tag)) {
      const title = tokens[index + 1].children.map(child => child.content).join('').trim();
      if (!title) continue;
      section = {title, tag:token.tag, close:index + 2};
      sections.push(section);
      entries.push({anchor:section, prefix:'s', source:token.tag + ' ' + title});
    } else if (includeLegacy && token.type === 'paragraph_open') {
      const anchor = {section};
      legacy.push(anchor);
      entries.push({anchor, prefix:'p', source:tokens[index + 1].content});
    }
  }
  const digests = await Promise.all(entries.map(({source}) => {
    const text = source.normalize('NFC').replace(/\s+/gu, ' ').trim();
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  }));
  const counts = new Map();
  entries.forEach(({anchor, prefix}, index) => {
    const digest = Array.from(new Uint8Array(digests[index]).slice(0, 12), byte => byte.toString(16).padStart(2, '0')).join('');
    const key = prefix + '-' + digest;
    const occurrence = (counts.get(key) || 0) + 1;
    counts.set(key, occurrence);
    anchor.placement = key + '-' + occurrence;
  });
  return {context, tokens, sections, legacy};
}

async function legacyJournalPhotoSections(slug, body) {
  const {legacy} = await journalDocument(body ?? guides.find(item => item.slug === slug)?.body ?? '', true);
  return new Map(legacy.map(({placement, section}) => [placement, section.placement]));
}

function photosByJournalSection(sections, photos) {
  const groups = new Map(sections.map(({placement}) => [placement, []]));
  for (const [placement, photo] of photos) {
    if (placement !== 'cover') (groups.get(photo.section) || groups.get('intro')).push({placement, photo});
  }
  return groups;
}

async function renderJournalBody(body, photos) {
  const hasInlinePhotos = photos && photos.size > (photos?.has('cover') ? 1 : 0);
  const document = hasInlinePhotos ? await journalDocument(body) : {context:{}};
  const {context, sections} = document;
  const tokens = document.tokens || markdown.parse(body, context);
  const resortSlugs = new Set();
  for (const token of tokens) {
    for (const child of token.children || []) {
      if (child.type !== 'link_open') continue;
      const href = child.attrGet('href');
      if (!href || !(href.startsWith('/') || href.startsWith(SITE_URL + '/'))) continue;
      const url = URL.parse(href, SITE_URL);
      if (url?.origin !== SITE_URL) continue;
      const slug = /^\/gornolyzhnye\/([a-z0-9-]+)\/?$/.exec(url.pathname)?.[1];
      if (resortBySlug.has(slug)) resortSlugs.add(slug);
    }
  }
  let illustrated = tokens;
  if (hasInlinePhotos) {
    const groups = photosByJournalSection(sections, photos);
    const anchored = new Map(sections.map(({placement, close}) => [close,
      groups.get(placement).map(({photo}) => ({type:'journal_photo', meta:photo}))]));
    illustrated = [...anchored.get(-1), ...tokens.flatMap((token, index) => [token, ...(anchored.get(index) || [])])];
  }
  return {markup:markdown.renderer.render(illustrated, markdown.options, context), resortSlugs:[...resortSlugs]};
}

function journalPhoto(row) {
  const path = `/media/zhurnal/${row.slug}/${row.placement}?v=${row.revision}`;
  return {src: path, original: path, credit: path, alt: row.alt, author: row.author, section: row.section ?? row.placement};
}

async function listJournalImages(env, slug = null) {
  if (!env.DB) return new Map();
  try {
    const statement = slug === null
      ? env.DB.prepare("SELECT slug, placement, revision, alt, author FROM journal_photos WHERE placement = 'cover'")
      : env.DB.prepare(`SELECT p.slug, p.placement, p.revision, p.alt, p.author, s.section FROM journal_photos p
          LEFT JOIN journal_photo_sections s ON s.slug = p.slug AND s.placement = p.placement
          WHERE p.slug = ? ORDER BY p.rowid`).bind(slug);
    const {results} = await statement.all();
    return new Map(results.map(row => [slug === null ? row.slug : row.placement, journalPhoto(row)]));
  } catch (error) {
    console.error('Journal photos unavailable', error?.message);
    return new Map();
  }
}

async function serveJournalImage(request, env, slug, placement) {
  if (!env.DB || !journalPlacementPattern.test(placement)) return new Response(null, {status:404});
  try {
    const {results} = await env.DB.prepare('SELECT revision, content_type, image FROM journal_photos WHERE slug = ? AND placement = ?').bind(slug, placement).all();
    return results[0] ? photoResponse(request, results[0]) : new Response(null, {status:404});
  } catch (error) {
    console.error('Journal image unavailable', error?.message);
    return new Response(null, {status:503});
  }
}

async function updateJournalImage(request, env, params) {
  if (!canPublish(env) || !isSameSiteEditorRequest(request)) return adminJson({error:'Откройте редакцию по адресу сайта.'}, 403);
  if (!env.DB) return adminJson({error:'Хранилище редакции временно недоступно.'}, 503);
  const slug = params.get('article') || '';
  const placement = params.get('placement') || '';
  if (!journalSlugPattern.test(slug) || !journalPlacementPattern.test(placement)) return adminJson({error:'Выберите место для фотографии.'}, 400);
  const append = params.get('append');
  const mappedKey = journalMappedPlacement(placement);
  if (append !== null && (request.method !== 'POST' || placement === 'cover' || mappedKey || !journalUploadIdPattern.test(append))) {
    return adminJson({error:'Выберите раздел для новой фотографии.'}, 400);
  }
  const article = (await listArticles(env)).find(item => item.kind === 'guide' && item.slug === slug);
  if (!article) return adminJson({error:'Статья не найдена.'}, 404);

  try {
    if (request.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM journal_photos WHERE slug = ? AND placement = ?').bind(slug, placement).run();
      return adminJson({photo: placement === 'cover' ? article.originalImage : null, edited:false}, 200);
    }
    let mappedSection;
    if (!append && placement.startsWith('s-')) {
      const {results} = await env.DB.prepare('SELECT section FROM journal_photo_sections WHERE slug = ? AND placement = ?').bind(slug, placement).all();
      mappedSection = results[0]?.section;
    }
    const mapped = mappedKey || Boolean(mappedSection);
    const missingSection = () => adminJson({error:'Раздел изменился. Обновите страницу и выберите его снова.'}, 409);
    if (placement !== 'cover' && !mapped) {
      const {sections} = await journalDocument(article.body);
      if (!sections.some(section => section.placement === placement)) return missingSection();
    }
    const upload = await readUploadedPhoto(request);
    if (upload instanceof Response) return upload;
    const {bytes, mime, alt, author} = upload;
    const revision = crypto.randomUUID();
    const editionMatches = "coalesce((SELECT revision FROM journal_article_edits WHERE slug = ?), '') = ?";
    const edit = article.textRevision || '';
    const insertPhoto = 'INSERT INTO journal_photos (slug, placement, revision, content_type, image, alt, author) SELECT ?, ?, ?, ?, ?, ?, ? WHERE ';
    if (append) {
      const photoPlacement = 'f-' + append;
      await env.DB.batch([
        env.DB.prepare(insertPhoto + editionMatches + ' ON CONFLICT(slug, placement) DO NOTHING')
          .bind(slug, photoPlacement, revision, mime, bytes, alt, author, slug, edit),
        env.DB.prepare(`INSERT INTO journal_photo_sections (slug, placement, section) SELECT ?, ?, ?
          WHERE ${editionMatches} ON CONFLICT(slug, placement) DO NOTHING`)
          .bind(slug, photoPlacement, placement, slug, edit),
      ]);
      const {results} = await env.DB.prepare(`SELECT p.slug, p.placement, p.revision, p.alt, p.author, s.section
        FROM journal_photos p JOIN journal_photo_sections s ON s.slug = p.slug AND s.placement = p.placement
        WHERE p.slug = ? AND p.placement = ? AND s.section = ?`).bind(slug, photoPlacement, placement).all();
      if (!results[0]) return adminJson({error:'Обновите страницу и добавьте фото заново.'}, 409);
      return adminJson({photo: journalPhoto(results[0]), edited:true}, 201);
    }
    if (mapped) {
      const result = await env.DB.prepare(`UPDATE journal_photos SET revision = ?, content_type = ?, image = ?, alt = ?, author = ?
        WHERE slug = ? AND placement = ? AND EXISTS (
          SELECT 1 FROM journal_photo_sections WHERE slug = journal_photos.slug AND placement = journal_photos.placement
        )`).bind(revision, mime, bytes, alt, author, slug, placement).run();
      if (result.meta.changes !== 1) return adminJson({error:'Обновите страницу и выберите раздел для фотографии.'}, 409);
    } else {
      const guard = placement === 'cover' ? '1' : editionMatches;
      const location = placement === 'cover' ? [] : [slug, edit];
      const result = await env.DB.prepare(insertPhoto + guard + ` ON CONFLICT(slug, placement) DO UPDATE SET revision = excluded.revision,
        content_type = excluded.content_type, image = excluded.image, alt = excluded.alt, author = excluded.author`)
        .bind(slug, placement, revision, mime, bytes, alt, author, ...location).run();
      if (result.meta.changes !== 1) return missingSection();
    }
    return adminJson({photo: journalPhoto({slug, placement, revision, alt, author}), edited:true}, 201);
  } catch (error) {
    console.error('Journal photo update failed', error?.message);
    return adminJson({error:'Не удалось сохранить изменение. Попробуйте позже.'}, 503);
  }
}

function journalEditorUrl(slug) {
  return '/admin?' + new URLSearchParams({section:'journal', article:slug});
}

async function journalEditorPage(env, params) {
  const [publications, categories] = await Promise.all([listArticles(env), journalCategories(env)]);
  const articles = publications.filter(item => item.kind === 'guide');
  const slug = params.get('article');
  const article = articles.find(item => item.slug === slug);
  const description = 'Тексты, категории и фотографии опубликованных статей журнала.';
  if (!article) {
    const list = articles.map(item => '<li><a href="' + esc(journalEditorUrl(item.slug)) + '">' + esc(item.title) + '</a>' +
      (item.category ? ' <span class="muted">· ' + esc(item.category.name) + '</span>' : '') +
      ' <span class="muted">· ' + esc((item.author || editorialAuthor).name) + '</span>' + articleDates(item, true) + '</li>').join('');
    return editorShell('journal', description, '<h2>Статьи журнала</h2>' +
      (list ? '<ul class="journal-editor-list">' + list + '</ul>' : '<p>Опубликуйте первую статью во вкладке «Публикации».</p>') +
      '<h2>Категории</h2><p class="journal-category-names" data-category-names>' + categories.map(item => esc(item.name)).join(' · ') + '</p>' + categoryEditorForm(categories));
  }

  const articleEditor = journalEditorUrl(article.slug);
  if (params.get('edit') === 'text') {
    const editor = '<div class="journal-editor-heading"><a class="text-link" href="' + esc(articleEditor) + '">К настройкам статьи</a><h2>' +
      esc(article.title) + '</h2></div><form class="editor-form card" id="editor-form" method="post" action="/api/admin/journal-text" data-journal-text>' +
      '<input type="hidden" name="article" value="' + esc(article.slug) + '"><input type="hidden" name="revision" value="' + esc(article.textRevision || '') + '">' +
      markdownEditorFields(article.body) + '<button class="button primary" type="submit">Сохранить текст</button>' +
      '<p class="form-status" aria-live="polite" role="status"></p></form>';
    return editorShell('journal', 'Редактирование текста статьи.', editor);
  }

  const [{sections}, photos] = await Promise.all([journalDocument(article.body), listJournalImages(env, article.slug)]);
  const selected = sections.find(section => section.placement === params.get('photoSection')) || sections[0];
  const groups = photosByJournalSection(sections, photos);
  const formFor = (placement, title, resetLabel) => renderEditorPhotoForm({
    photo: photos.get(placement) || (placement === 'cover' ? article.originalImage : null),
    edited: photos.has(placement), endpoint: '/api/admin/journal-photos?' + new URLSearchParams({article:article.slug, placement}), title, resetLabel,
    reloadAfterDelete: placement !== 'cover',
  });
  const options = sections.map(({placement, title, tag}) => {
    const count = groups.get(placement).length;
    return '<option value="' + placement + '"' + (placement === selected?.placement ? ' selected' : '') + '>' +
      esc((tag === 'h3' ? '— ' : '') + title + (count ? ' · фото ' + count : '')) + '</option>';
  }).join('');
  const selectedPhotos = groups.get(selected.placement);
  const append = crypto.randomUUID().replaceAll('-', '');
  const addForm = renderEditorPhotoForm({
    title:'Новое фото раздела', submitLabel:selectedPhotos.length ? 'Добавить ещё фото' : 'Добавить фото',
    endpoint:'/api/admin/journal-photos?' + new URLSearchParams({article:article.slug, placement:selected.placement, append}),
    reloadAfterSave:true,
  });
  const sectionForms = addForm + selectedPhotos.map(({placement}, index) =>
    formFor(placement, 'Фото ' + (index + 1), 'Удалить фотографию')).join('');
  const inline = '<form class="editor-form card" action="/admin#journal-section-photo" method="get">' +
    '<input type="hidden" name="section" value="journal"><input type="hidden" name="article" value="' + esc(article.slug) + '">' +
    '<label>Раздел статьи<select name="photoSection">' + options + '</select></label>' +
    '<button class="button light" type="submit">Выбрать раздел</button></form><blockquote class="journal-photo-context">' + esc(selected.title) + '</blockquote>' +
    sectionForms;
  const body = '<div class="journal-editor-heading"><a class="text-link" href="/admin?section=journal">Все статьи журнала</a><h2>' + esc(article.title) +
    '</h2><div class="journal-editor-actions"><a class="button primary" href="' + esc(articleEditor + '&edit=text') + '">Редактировать текст</a>' +
    '<a class="text-link" href="' + esc(articlePath(article)) + '">Открыть опубликованную статью</a></div></div>' + articleAuthorForm(await journalAuthors(env), article) +
    categoryEditorForm(categories, article) + formFor('cover', 'Заглавное фото') +
    '<h2 id="journal-section-photo">Фотографии по разделам</h2>' + inline;
  return editorShell('journal', description, body);
}

async function previewEditorMarkdown(request, env) {
  if (!canPublish(env) || !isSameSiteEditorRequest(request)) return adminJson({error:'Откройте редакцию по адресу сайта.'}, 403);
  try {
    const input = await readEditorBody(request, articleInputLimit);
    const {body} = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(await input.arrayBuffer()));
    if (typeof body !== 'string' || body.length > 15000) return adminJson({error:'Текст должен содержать не более 15 000 знаков.'}, 400);
    return adminJson({markup: markdown.render(body)}, 200);
  } catch {
    return adminJson({error:'Не удалось подготовить предпросмотр.'}, 400);
  }
}
