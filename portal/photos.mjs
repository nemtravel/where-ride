const homeRegionGroups = [...new Set(resorts.map(resort => resort.group))];
const homeRegions = homeRegionGroups.map(group =>
  resorts.find(resort => resort.group === group && resort.photo) ||
  resorts.find(resort => resort.group === group));
const resortBySlug = new Map(catalogResorts.map(resort => [resort.slug, resort]));
const editorPhotoLimit = 900 * 1024;
const mobileCoverLimit = 128 * 1024;

function validPhotoSlot(slot, slug) {
  if (slot === 'home-hero') return slug === 'home';
  if (slot === 'home-region') return homeRegions.some(resort => resort.slug === slug);
  return ['home-card', 'resort-cover', 'resort-gallery'].includes(slot) && resortBySlug.has(slug);
}

function editedPhoto(row) {
  const path = '/media/foto/' + row.slot + '/' + row.slug + '?v=' + row.revision;
  return {src: path, original: path, alt: row.alt, author: row.author, credit: path, featuredResort: row.featuredResort, edited: true,
    mobileSrc: row.hasMobile ? path + '&size=mobile' : null};
}

async function listPhotoEdits(env) {
  if (!env.DB) return new Map();
  try {
    const result = await env.DB.prepare(`SELECT slot, slug, revision, alt, author, featured_resort AS featuredResort,
      slot = 'home-hero' AND EXISTS (SELECT 1 FROM home_hero_mobile WHERE revision = portal_photos.revision) AS hasMobile
      FROM portal_photos`).all();
    return new Map(result.results.map(row => [row.slot + '/' + row.slug, editedPhoto(row)]));
  } catch (error) {
    console.error('Photo edits unavailable', error?.message);
    return new Map();
  }
}

function photoForSlot(edits, slot, slug) {
  const edit = edits.get(slot + '/' + slug);
  if (edit) return edit;
  if (slot === 'home-hero') return {...heroPhoto, src: HOME_COVER.desktop.path};
  const resort = resortBySlug.get(slug);
  if (slot === 'resort-gallery') return resort?.further;
  if (slot === 'home-card' || slot === 'home-region') return edits.get('resort-cover/' + slug) || resort?.photo;
  return resort?.photo;
}

function resortWithPhotos(resort, edits) {
  return {...resort, photo: photoForSlot(edits, 'resort-cover', resort.slug), further: photoForSlot(edits, 'resort-gallery', resort.slug)};
}

async function serveEditedPhoto(request, env, slot, slug) {
  if (!validPhotoSlot(slot, slug)) return new Response(null, {status: 404});
  if (env.DB) {
    try {
      const mobile = slot === 'home-hero' && new URL(request.url).searchParams.get('size') === 'mobile';
      const query = mobile
        ? `SELECT p.revision, coalesce(m.image, p.image) AS image,
            CASE WHEN m.image IS NULL THEN p.content_type ELSE 'image/webp' END AS content_type
          FROM portal_photos p LEFT JOIN home_hero_mobile m ON m.revision = p.revision WHERE p.slot = ? AND p.slug = ?`
        : 'SELECT revision, content_type, image FROM portal_photos WHERE slot = ? AND slug = ?';
      const {results} = await env.DB.prepare(query).bind(slot, slug).all();
      const row = results[0];
      if (row) return photoResponse(request, row);
    } catch (error) {
      console.error('Edited photo unavailable', error?.message);
      return new Response(null, {status: 503});
    }
  }
  const fallback = photoForSlot(await listPhotoEdits(env), slot, slug);
  return fallback
    ? new Response(null, {status: 302, headers: {Location: fallback.src, 'Cache-Control': 'no-store'}})
    : new Response(null, {status: 404});
}

function photoResponse(request, row) {
  const current = new URL(request.url).searchParams.get('v') === row.revision;
  return new Response(new Uint8Array(row.image), {headers: {
    ...textHeaders,
    'Content-Type': row.content_type,
    'Cache-Control': current ? 'public, max-age=86400' : 'no-cache',
  }});
}

function imageContentType(bytes) {
  if (bytes.length < 16) return '';
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value)) return 'image/png';
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  const header = String.fromCharCode(...bytes.slice(0, 16));
  if (header.startsWith('RIFF') && /^WEBPVP8[ LX]$/.test(header.slice(8))) return 'image/webp';
  return '';
}

async function readUploadedPhoto(request, extraLimit = 0) {
  const contentType = request.headers.get('content-type');
  if (!contentType?.toLowerCase().startsWith('multipart/form-data;')) return adminJson({error:'Выберите файл изображения.'}, 415);
  let fields;
  try {
    const body = await readEditorBody(request, editorPhotoLimit + extraLimit + 8192);
    fields = await new Response(body, {headers: {'Content-Type': contentType}}).formData();
  } catch (error) {
    return error instanceof RangeError
      ? adminJson({error:'Размер готовой фотографии превышает 900 КБ.'}, 413)
      : adminJson({error:'Не удалось прочитать фотографию.'}, 400);
  }
  const file = fields.get('image');
  if (!(file instanceof File) || !file.size) return adminJson({error:'Выберите файл изображения.'}, 400);
  if (file.size > editorPhotoLimit) return adminJson({error:'Размер готовой фотографии превышает 900 КБ.'}, 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = imageContentType(bytes);
  if (!mime || mime !== file.type) return adminJson({error:'Загрузите фотографию в формате JPG, PNG или WebP.'}, 415);
  const field = name => typeof fields.get(name) === 'string' ? fields.get(name).trim() : '';
  const alt = field('alt');
  const author = field('author');
  if (!alt || alt.length > 180 || author.length > 160) return adminJson({error:'Проверьте описание и подпись фотографии.'}, 400);
  const clean = await normalizePhoto(bytes,mime,editorPhotoLimit);
  return clean instanceof Response ? clean : {bytes:clean, mime, alt, author, fields};
}

async function updateEditorPhoto(request, env, params) {
  if (!canPublish(env) || !isSameSiteEditorRequest(request)) return adminJson({error:'Откройте редакцию по адресу сайта.'}, 403);
  if (!env.DB) return adminJson({error:'Хранилище редакции временно недоступно.'}, 503);
  const slot = params.get('slot');
  const slug = params.get('slug');
  if (!validPhotoSlot(slot, slug)) return adminJson({error:'Выберите место для фотографии.'}, 400);
  const isHomeCover = slot === 'home-hero';

  try {
    if (request.method === 'DELETE') {
      const remove = env.DB.prepare('DELETE FROM portal_photos WHERE slot = ? AND slug = ?').bind(slot, slug);
      if (isHomeCover) await env.DB.batch([remove, env.DB.prepare('DELETE FROM home_hero_mobile')]);
      else await remove.run();
      return adminJson({photo: photoForSlot(await listPhotoEdits(env), slot, slug) || null, edited: false}, 200);
    }
    const upload = await readUploadedPhoto(request, isHomeCover ? mobileCoverLimit : 0);
    if (upload instanceof Response) return upload;
    const {bytes, mime, alt, author, fields} = upload;
    const featuredResort = isHomeCover ? (fields.get('featuredResort') || '') : '';
    if (featuredResort && !resortBySlug.has(featuredResort)) return adminJson({error:'Выберите курорт из списка.'}, 400);
    const mobileFile = isHomeCover ? fields.get('mobileImage') : null;
    let mobileBytes = null;
    if (mobileFile !== null) {
      if (!(mobileFile instanceof File) || mobileFile.size > mobileCoverLimit) return adminJson({error:'Мобильная обложка должна быть в WebP и весить до 128 КБ.'}, 400);
      mobileBytes = new Uint8Array(await mobileFile.arrayBuffer());
      if (imageContentType(mobileBytes) !== 'image/webp') return adminJson({error:'Мобильная обложка должна быть в формате WebP.'}, 400);
      mobileBytes = await normalizePhoto(mobileBytes,'image/webp',mobileCoverLimit);
      if (mobileBytes instanceof Response) return mobileBytes;
    }
    const revision = crypto.randomUUID();
    const update = env.DB.prepare(`INSERT INTO portal_photos (slot, slug, revision, content_type, image, alt, author, featured_resort)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(slot, slug) DO UPDATE SET revision = excluded.revision,
      content_type = excluded.content_type, image = excluded.image, alt = excluded.alt, author = excluded.author,
      featured_resort = excluded.featured_resort`).bind(slot, slug, revision, mime, bytes, alt, author, featuredResort);
    if (isHomeCover) {
      const changes = [update, env.DB.prepare('DELETE FROM home_hero_mobile')];
      if (mobileBytes) changes.push(env.DB.prepare('INSERT INTO home_hero_mobile (revision, image) VALUES (?, ?)').bind(revision, mobileBytes));
      await env.DB.batch(changes);
    } else await update.run();
    return adminJson({photo: editedPhoto({slot, slug, revision, alt, author, featuredResort, hasMobile: Boolean(mobileBytes)}), edited: true}, 201);
  } catch (error) {
    console.error('Photo update failed', error?.message);
    return adminJson({error:'Не удалось сохранить изменение. Попробуйте позже.'}, 503);
  }
}

const editorResorts = [...catalogResorts].sort((a, b) => a.name.localeCompare(b.name, 'ru'));

function editorShell(section, description, body) {
  const tabs = [
    ['articles', '/admin', 'Публикации'],
    ['news-import', '/admin?section=news-import', 'Новости из таблицы'],
    ['journal', '/admin?section=journal', 'Журнал'],
    ['authors', authorsPath, 'Авторы'],
    ['pages', staticPageEditorPath, 'Страницы'],
    ['resorts', '/admin?section=resorts', 'Фото курортов'],
    ['home', '/admin?section=home', 'Фото главной'],
    ['security', '/admin/security', 'Безопасность'],
  ];
  const nav = '<nav class="editor-tabs" aria-label="Разделы редакции">' + tabs.map(([key, url, label]) =>
    '<a href="' + url + '"' + (key === section ? ' aria-current="page"' : '') + '>' + label + '</a>').join('') + '</nav>';
  return pageShell({title:'Редакция' + seoSuffix, description, path:'/admin', robots:'noindex, nofollow',
    body: sectionHeader('Редакция', description) + '<section class="wrap section editor-wrap">' + nav + body + '</section>'});
}

function resortEditorOptions(current) {
  return editorResorts.map(resort => '<option value="' + esc(resort.slug) + '"' + (current === resort.slug ? ' selected' : '') + '>' +
    esc(resort.name + ' · ' + resort.region) + '</option>').join('');
}

function editorPhotoForm(edits, slot, slug, title) {
  const photo = photoForSlot(edits, slot, slug);
  const edited = edits.has(slot + '/' + slug);
  const endpoint = '/api/admin/photos?' + new URLSearchParams({slot, slug});
  const extraField = slot === 'home-hero' ? '<label>Ссылка с обложки<select name="featuredResort">' +
    '<option value="">Без ссылки на курорт</option>' + resortEditorOptions(photo.edited ? photo.featuredResort : 'dombay') + '</select></label>' : '';
  return renderEditorPhotoForm({photo, edited, endpoint, title, extraField});
}

function renderEditorPhotoForm({photo, edited, endpoint, title, extraField = '', submitLabel = 'Сохранить фото',
  resetLabel = 'Вернуть исходное фото', reloadAfterDelete = false, reloadAfterSave = false}) {
  return '<form class="editor-form editor-photo-form card" action="' + esc(endpoint) + '" method="post" enctype="multipart/form-data" data-editor-photo' +
    (reloadAfterDelete ? ' data-photo-reload-after-delete' : '') + (reloadAfterSave ? ' data-photo-reload-after-save' : '') + '>' +
    '<h3>' + esc(title) + '</h3><div class="editor-photo-current"><img data-photo-preview' +
    (photo ? ' src="' + esc(photo.src) + '"' : ' hidden') + ' data-original="' + esc(photo?.original || '') + '" alt="' + esc(photo?.alt || '') + '" loading="lazy">' +
    '<p class="muted" data-photo-empty' + (photo || reloadAfterSave ? ' hidden' : '') + '>Фотографии пока нет.</p></div>' +
    '<label>Новая фотография<input type="file" name="image" accept="image/*" required><small>JPG, PNG или WebP. Изображение сжимается перед загрузкой.</small></label>' +
    '<label>Описание фото<input name="alt" required maxlength="180" value="' + esc(photo?.alt || '') + '"></label>' +
    '<label>Автор или источник<input name="author" maxlength="160" value="' + esc(edited ? photo.author : '') + '"></label>' + extraField +
    '<div class="editor-photo-actions"><button class="button primary" type="submit">' + esc(submitLabel) + '</button>' +
    '<button class="button light" type="button" data-photo-reset' + (edited ? '' : ' hidden') + '>' + esc(resetLabel) + '</button></div>' +
    '<p class="form-status" role="status" aria-live="polite"></p></form>';
}

function photoEditorPage(section, slug, edits) {
  const resort = resortBySlug.get(slug) || editorResorts[0];
  const picker = '<form class="editor-form card" action="/admin" method="get"><input type="hidden" name="section" value="' + section + '">' +
    '<label>Курорт<select name="resort">' + resortEditorOptions(resort.slug) + '</select></label><button class="button light" type="submit">Открыть курорт</button></form>';
  const selectedPhotos = section === 'home'
    ? editorPhotoForm(edits, 'home-card', resort.slug, 'Фото карточки · ' + resort.name)
    : editorPhotoForm(edits, 'resort-cover', resort.slug, 'Обложка страницы') + editorPhotoForm(edits, 'resort-gallery', resort.slug, 'Дополнительное фото галереи');
  const homePhotos = section === 'home' ? '<h2>Фото главной</h2>' + editorPhotoForm(edits, 'home-hero', 'home', 'Обложка') +
    '<h2>Плитки регионов</h2>' + homeRegions.map(r => editorPhotoForm(edits, 'home-region', r.slug, r.group)).join('') + '<h2>Фото карточек каталога</h2>' : '<h2>Фото курортов</h2>';
  const description = section === 'home' ? 'Обложка, плитки регионов и карточки каталога.' : 'Обложки и галереи на страницах курортов.';
  return editorShell(section, description, homePhotos + picker + selectedPhotos);
}
