const newsColumns = ['Статус','Дата','Курорт','Заголовок','Краткое описание','Текст новости','Источник','Адрес','SEO-заголовок'];
const sheetLinkPattern = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)\/edit#gid=(\d+)$/;

// Sheets quotes multi-line Markdown and doubles quotes inside quoted fields.
function readNewsFile(text) {
  const csv = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const separator = csv.split('\n', 1)[0].includes('\t') ? '\t' : ',';
  const rows = [];
  let row = [], value = '', quoted = false, closed = false;
  for (let i = 0; i <= csv.length; ++i) {
    const ch = csv[i] ?? '\n';
    if (quoted) {
      if (ch !== '"') value += ch;
      else if (csv[i+1] === '"') { value += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (ch === separator || ch === '\n') {
      row.push(value);
      if (row.length > newsColumns.length || rows.length > 1000) throw new RangeError();
      value = '';
      closed = false;
      if (ch === '\n') { rows.push(row); row = []; }
    } else if (closed) throw new SyntaxError();
    else if (!value && ch === '"') quoted = true;
    else value += ch;
  }
  if (quoted) throw new SyntaxError();
  if (csv.endsWith('\n')) rows.pop();
  return rows;
}

function newsDay(value) {
  // Native Sheets dates are serial days. CSV uses the sheet's display format.
  if (/^\d{5}$/.test(value)) value = new Date((Number(value)-25569)*86400000).toISOString().slice(0,10);
  value = value.replace(/^(\d\d?)\.(\d\d?)\.(\d{4})$/, (_,d,m,y) => y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'))
    .replace(/^(\d\d?)\/(\d\d?)\/(\d{4})$/, (_,m,d,y) => y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'));
  if (!/^\d{4}-\d\d-\d\d$/.test(value) || !Number.isFinite(Date.parse(value))) return '';
  return new Date(value).toISOString().slice(0,10) === value ? value : '';
}

async function newsSnapshot(db) {
  const {results:[snapshot]} = await db.prepare('SELECT * FROM news_inbox WHERE id=1').all();
  return snapshot || {revision:'', sheet_url:'', received:'', rows_json:'[]'};
}

async function reviewNews(db, rows) {
  const saved = await db.prepare("SELECT slug, source FROM articles WHERE kind='news'").all();
  const published = news.concat(saved.results);
  const known = new Set(published.map(item => item.slug));
  const sources = new Set(published.map(item => item.source).filter(Boolean));
  const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Moscow'}).format(new Date());
  const reviewed = [];
  const seen = new Map();
  rows.slice(1).forEach((row,index) => {
    const cells = newsColumns.map((_,i) => String(row[i] ?? '').trim());
    if (!cells.some(Boolean)) return;
    const [status,rawDay,name,title,description,body,source,slug,seo] = cells;
    const date = newsDay(rawDay);
    const resort = catalogResorts.find(r => r.name === name || r.slug === name)?.slug || '';
    const item = {kind:'news',slug,title,seoTitle:seo || title,description,body,source,resort,date};
    const entry = {line:index+2, item, name, status, message:'', ready:false};
    reviewed.push(entry);
    if (known.has(slug)) entry.message = 'Уже на сайте';
    else if (status === 'Опубликовано') entry.message = 'Отмечено как опубликованное, пропускаем';
    else if (status === 'Черновик' || !status) entry.message = 'Черновик';
    else if (status !== 'Готово') entry.message = 'Неизвестный статус';
    else if (!date || date > today) entry.message = 'Укажите дату не позднее сегодняшней';
    else if (name && !resort) entry.message = 'Проверьте название курорта';
    else if (!source) entry.message = 'Добавьте ссылку на источник';
    else if (sources.has(source)) entry.message = 'Этот источник уже использован';
    else {
      entry.message = publicationError(item);
      entry.ready = !entry.message;
      if (!entry.ready) return;
      for (const key of [slug, source]) {
        const previous = seen.get(key);
        if (previous) {
          previous.ready = entry.ready = false;
          previous.message = entry.message = 'Повтор адреса или источника в таблице';
        } else seen.set(key, entry);
      }
    }
  });
  return reviewed;
}

async function newsImportRequest(request, env) {
  if (!canPublish(env)) return adminJson({error:'Доступ закрыт.'},403);
  if (!env.DB) return adminJson({error:'Хранилище недоступно.'},503);
  const db = env.DB;
  if (request.method === 'GET') {
    const {revision, received, sheet_url} = await newsSnapshot(db);
    return adminJson({revision, received, sheetUrl:sheet_url},200);
  }
  if (request.method !== 'POST') return adminJson({error:'Требуется POST.'},405);
  if (!isSameSiteEditorRequest(request)) return adminJson({error:'Откройте редакцию по адресу сайта.'},403);
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return adminJson({error:'Нужен JSON.'},415);
  const conflict = () => adminJson({error:'Данные изменились. Обновите страницу и проверьте новости ещё раз.'},409);
  try {
    const input = JSON.parse(await (await readEditorBody(request, 4*1024*1024)).text());
    const snapshot = await newsSnapshot(db);
    if (!input || input.revision !== snapshot.revision) return conflict();
    if (input.action === 'sync') {
      const rows = typeof input.csv === 'string' ? readNewsFile(input.csv) : input.rows;
      const link = input.sheetUrl ?? snapshot.sheet_url;
      if (link && (typeof link !== 'string' || !sheetLinkPattern.test(link))) return adminJson({error:'Проверьте ссылку на лист.'},400);
      if (!Array.isArray(rows) || rows.length > 1000 || !rows.every(row => Array.isArray(row) && row.length <= 9 &&
          row.every((cell,i) => cell == null || typeof cell === 'string' || (i===1 && Number.isInteger(cell)))) ||
          !newsColumns.every((title,i) => rows[0]?.[i] === title)) {
        return adminJson({error:'Нужны столбцы A–I листа «Новости» с первой строкой заголовков. Максимум 1000 строк.'},400);
      }
      const result = await reviewNews(db,rows);
      const revision = crypto.randomUUID();
      const received = new Date().toISOString();
      const saved = db.prepare('INSERT INTO news_inbox (id,revision,received,sheet_url,rows_json) VALUES (1,?,?,?,?) ' +
        'ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,received=excluded.received,sheet_url=excluded.sheet_url,rows_json=excluded.rows_json WHERE revision=?');
      if (!(await saved.bind(revision,received,link,JSON.stringify(rows),snapshot.revision).run()).meta.changes) return conflict();
      return adminJson({revision,received,rows:result.map(({line,ready,message}) => ({line,ready,message}))},200);
    }
    if (input.action !== 'publish' || !Array.isArray(input.lines) || !input.lines.length) return adminJson({error:'Выберите новости.'},400);
    const review = await reviewNews(db,JSON.parse(snapshot.rows_json));
    const selected = review.filter(row => row.ready && input.lines.includes(row.line));
    if (selected.length !== input.lines.length) return conflict();
    // Check revision inside the write transaction as well. A stale snapshot cannot publish.
    const writes = selected.map(({item}) => db.prepare(
      "INSERT INTO articles (kind,slug,title,seo_title,description,body,resort,source,date) " +
      "SELECT 'news',?,?,?,?,?,?,?,? FROM news_inbox WHERE revision=?")
      .bind(item.slug,item.title,item.seoTitle,item.description,item.body,item.resort||null,item.source,item.date,input.revision));
    const results = await db.batch(writes);
    if (!results[0].meta.changes) return conflict();
    return adminJson({paths:selected.map(row => articlePath(row.item))},201);
  } catch (error) {
    if (error instanceof RangeError) return adminJson({error:'Проверьте размер файла и число столбцов. Лимит запроса 4 МБ.'},413);
    if (error instanceof SyntaxError) return adminJson({error:'Не удалось разобрать файл. Скачайте лист в CSV заново.'},400);
    if (/UNIQUE constraint failed/.test(error.message)) return conflict();
    return adminJson({error:'Не удалось сохранить новости.'},503);
  }
}

async function newsImportEditor(env) {
  const snapshot = await newsSnapshot(env.DB);
  const review = await reviewNews(env.DB,JSON.parse(snapshot.rows_json));
  const link = snapshot.sheet_url.match(sheetLinkPattern);
  const received = snapshot.received ? 'Загружено ' + new Date(snapshot.received).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'}) + ' мск' : 'Загрузок пока нет';
  const actions = link ? '<p><a target="_blank" rel="noopener noreferrer" href="' + esc(snapshot.sheet_url) + '">Открыть лист «Новости»</a> · ' +
    '<a rel="noreferrer" href="https://docs.google.com/spreadsheets/d/' + link[1] + '/export?format=csv&amp;gid=' + link[2] + '">Скачать CSV</a></p>' : '';
  const readyCount = review.filter(row => row.ready).length;
  const cards = review.sort((a,b) => Number(b.ready)-Number(a.ready)).map(({item,name,line,ready,message}) =>
    '<div class="news-review"><small>Строка ' + line + ' · ' + esc([item.date,name].filter(Boolean).join(' · ')) + '</small>' +
    '<details><summary>' + esc(item.title || 'Без заголовка') + '</summary><p>' + esc(item.description) + '</p>' +
    '<p class="news-body">' + esc(item.body) + '</p><small>Источник — ' + esc(item.source) + '<br>Адрес — /novosti/' + esc(item.slug) +
    '<br>SEO — ' + esc(item.seoTitle) + '</small></details>' +
    (ready ? '<label><input type="checkbox" name="line" value="' + line + '"> Выбрать для публикации</label>' : '<p>' + esc(message) + '</p>') + '</div>').join('');
  return editorShell('news-import','Новости из таблицы',
    '<form class="editor-form card" id="news-inbox" data-revision="' + esc(snapshot.revision) + '">' +
    '<h2>Новости из таблицы</h2>' + actions + '<p>' + received + '</p>' +
    '<p>Загрузите лист «Новости» через чат или выберите его CSV-файл. Новая загрузка заменит список для проверки. Опубликованные новости сохранятся.</p>' +
    '<label>Файл из Google Таблиц<input type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values"></label>' +
    '<button type="button" class="button light" data-sync>Загрузить для проверки</button>' +
    '<p>Для публикации отметьте «Готово» в таблице и загрузите её заново. Нажмите на заголовок, чтобы прочитать текст.</p>' +
    '<strong>К публикации — ' + readyCount + ' из ' + review.length + '</strong>' +
    cards + (readyCount ? '<button type="submit" class="button primary">Опубликовать выбранные</button>' : '') +
    '<p role="status" class="form-status"></p></form>');
}
