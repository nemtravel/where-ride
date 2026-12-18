const journalCategoryPath = slug => '/zhurnal/kategoriya/' + slug;

async function categoryRows(env, query) {
  if (!env.DB) return [];
  try {
    return (await env.DB.prepare(query).all()).results;
  } catch (error) {
    console.error('Journal categories unavailable', error?.message);
    return [];
  }
}

const journalCategories = env => categoryRows(env, 'SELECT slug, name FROM journal_categories ORDER BY rowid');

async function journalCategoriesByArticle(env) {
  const rows = await categoryRows(env, `SELECT a.article_slug AS article, c.slug, c.name FROM journal_category_assignments a
    JOIN journal_categories c ON c.slug = a.category_slug`);
  return new Map(rows.map(({article, slug, name}) => [article, {slug, name}]));
}

function categoryOptions(categories, active) {
  return '<option value="">Без категории</option>' + categories.map(({slug, name}) =>
    '<option value="' + esc(slug) + '"' + (slug === active ? ' selected' : '') + '>' + esc(name) + '</option>').join('');
}

function articleCategoryLink(category) {
  return '<a class="article-category" href="' + journalCategoryPath(category.slug) + '">' + esc(category.name) + '</a>';
}

function usedJournalCategories(articles) {
  const categories = articles.flatMap(article => article.category ? [article.category] : []);
  return [...new Map(categories.map(item => [item.slug, item])).values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
}

function journalCategoryNavigation(articles, active) {
  const categories = usedJournalCategories(articles);
  if (!categories.length) return '';
  const tabs = [{href:'/zhurnal', name:'Все статьи', current:!active}].concat(categories.map(category =>
    ({href:journalCategoryPath(category.slug), name:category.name, current:category.slug === active})));
  return '<nav class="journal-categories" aria-label="Категории журнала">' + tabs.map(({href, name, current}) =>
    '<a href="' + href + '"' + (current ? ' aria-current="page"' : '') + '>' + esc(name) + '</a>').join('') + '</nav>';
}

function categoryEditorForm(categories, article) {
  const content = article
    ? '<input type="hidden" name="action" value="assign"><input type="hidden" name="article" value="' + esc(article.slug) + '">' +
      '<label>Категория<select name="category">' + categoryOptions(categories, article.category?.slug) + '</select></label>' +
      '<button class="button primary" type="submit">Сохранить категорию</button>'
    : '<input type="hidden" name="action" value="create"><label>Название категории<input name="name" required maxlength="60"></label>' +
      '<label>Адрес категории<input name="slug" required maxlength="60" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="ekipirovka"><small>Строчные латинские буквы, цифры и дефисы.</small></label>' +
      '<button class="button primary" type="submit">Добавить категорию</button>';
  return '<form class="editor-form card" data-category-form method="post" action="/api/admin/journal-categories">' + content +
    '<p class="form-status" role="status" aria-live="polite"></p></form>';
}

function categoryAssignment(db, article, category) {
  return db.prepare('INSERT INTO journal_category_assignments (article_slug, category_slug) VALUES (?, ?) ON CONFLICT(article_slug) DO UPDATE SET category_slug = excluded.category_slug WHERE category_slug <> excluded.category_slug')
    .bind(article, category);
}

async function updateJournalCategories(request, env) {
  if (!canPublish(env) || !isSameSiteEditorRequest(request)) return adminJson({error:'Откройте редакцию по адресу сайта.'}, 403);
  if (!env.DB) return adminJson({error:'Хранилище редакции временно недоступно.'}, 503);
  let data;
  try {
    data = await (await readEditorBody(request, 4096)).text();
    data = JSON.parse(data);
  } catch {
    return adminJson({error:'Проверьте поля категории.'}, 400);
  }
  if (!data || !['create', 'assign'].includes(data.action)) return adminJson({error:'Выберите действие.'}, 400);
  const value = key => typeof data[key] === 'string' ? data[key].trim() : '';
  try {
    if (data.action === 'create') {
      const name = value('name');
      const slug = value('slug');
      if (!name || name.length > 60 || slug.length > 60 || !journalSlugPattern.test(slug)) return adminJson({error:'Укажите название и адрес категории.'}, 400);
      const result = await env.DB.prepare('INSERT INTO journal_categories (slug, name) VALUES (?, ?) ON CONFLICT(slug) DO NOTHING').bind(slug, name).run();
      if (result.meta.changes !== 1) return adminJson({error:'Категория с таким адресом уже существует.'}, 409);
      return adminJson({name}, 201);
    }
    const slug = value('article');
    const category = value('category');
    const articles = await listArticles(env);
    if (!articles.some(item => item.kind === 'guide' && item.slug === slug)) return adminJson({error:'Статья не найдена.'}, 404);
    if (category && !(await journalCategories(env)).some(item => item.slug === category)) return adminJson({error:'Выберите категорию из списка.'}, 400);
    // Initial assignment at publication is part of creation, not a later edit.
    const assignment = category ? categoryAssignment(env.DB, slug, category)
      : env.DB.prepare('DELETE FROM journal_category_assignments WHERE article_slug = ?').bind(slug);
    await saveJournalAssignment(env.DB, assignment, slug);
    return adminJson({saved:true}, 200);
  } catch (error) {
    console.error('Journal category update failed', error?.message);
    return adminJson({error:'Не удалось сохранить категорию. Попробуйте позже.'}, 503);
  }
}
