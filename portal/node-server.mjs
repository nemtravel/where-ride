import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import worker, {legacyJournalPhotoSections,createEditorGuard} from '../dist/server/index.js';

function editorRoute(path) {
  return path === '/redaktsiya' || path === '/admin' || path.startsWith('/admin/') || path.startsWith('/api/admin/');
}

function loginLimiter() {
  let failed = 0, reset = 0;
  return (provided, valid) => {
    if (!provided) return false;
    const now = Date.now();
    if (now >= reset) { failed = 0; reset = now+60_000; }
    if (failed >= 12) return true;
    if (!valid) {
      failed++;
      if (failed === 12) console.warn('Editor login temporarily rate limited');
    }
    return false;
  };
}

async function openDatabase(file) {
  const migrations = [
    ['articles', '0000_portal_articles.sql'],
    ['portal_photos', '0001_portal_photos.sql'],
    ['journal_photos', '0002_journal_photos.sql'],
    ['journal_categories', '0003_journal_categories.sql'],
    ['home_hero_mobile', '0004_home_hero_mobile.sql'],
    ['journal_photo_sections', '0005_journal_photo_sections.sql'],
    ['journal_article_edits', '0006_journal_article_edits.sql'],
    ['static_pages', '0007_static_pages.sql'],
    ['journal_updates', '0008_journal_updates.sql'],
    ['journal_authors', '0009_journal_authors.sql'],
    ['news_inbox', '0010_news_inbox.sql'],
    ['editor_security', '0011_editor_security.sql'],
  ];
  const sqlite = new DatabaseSync(file);
  sqlite.exec('PRAGMA busy_timeout = 5000; BEGIN IMMEDIATE;');
  try {
    const tableExists = sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?");
    for (const [table, migration] of migrations) {
      if (!tableExists.get(table)) {
        sqlite.exec(await readFile(new URL('../drizzle/' + migration, import.meta.url), 'utf8'));
      }
    }
    // Seed once, without overwriting an editor's draft or a published policy.
    const policySlug = 'politika-konfidentsialnosti';
    if (!sqlite.prepare('SELECT 1 FROM static_pages WHERE slug = ?').get(policySlug)) {
      const body = await readFile(new URL('../lib/privacy-policy.md', import.meta.url), 'utf8');
      sqlite.prepare(`INSERT INTO static_pages (slug, title, seo_title, description, body, status, revision, updated_at)
        VALUES (?, ?, ?, ?, ?, 'draft', ?, ?)`).run(policySlug, 'Политика конфиденциальности',
        'Политика конфиденциальности | katka', 'Как katka обрабатывает данные посетителей, сохраняет выбор курортов и использует Яндекс Метрику. Как отключить аналитику и обратиться к оператору.',
        body.trim(), crypto.randomUUID(), new Date().toISOString());
    }
    const unassignedPhotos = sqlite.prepare(`SELECT p.slug, p.placement, a.body FROM journal_photos p
      LEFT JOIN journal_photo_sections s ON s.slug = p.slug AND s.placement = p.placement
      LEFT JOIN articles a ON a.kind = 'guide' AND a.slug = p.slug
      WHERE p.placement LIKE 'p-%' AND s.placement IS NULL`).all();
    const articleSections = new Map();
    const insertSection = sqlite.prepare('INSERT INTO journal_photo_sections (slug, placement, section) VALUES (?, ?, ?)');
    for (const {slug, placement, body} of unassignedPhotos) {
      if (!articleSections.has(slug)) articleSections.set(slug, await legacyJournalPhotoSections(slug, body));
      insertSection.run(slug, placement, articleSections.get(slug).get(placement) || 'intro');
    }
    sqlite.exec('COMMIT');
  } catch (error) {
    sqlite.close();
    throw error;
  }

  return {
    prepare(query) {
      const statement = sqlite.prepare(query);
      const bound = (values) => ({
        async all() { return { results: statement.all(...values) }; },
        run() { return { meta: statement.run(...values) }; },
      });
      return { ...bound([]), bind: (...values) => bound(values) };
    },
    batch(statements) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        const results = statements.map(statement => statement.run());
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

export async function servePortal({ port, origin, databaseFile, authorizeEditor }) {
  const DB = await openDatabase(databaseFile);
  const guard = createEditorGuard(DB);
  const rateLimited = loginLimiter();
  const server = http.createServer(async (incoming, outgoing) => {
    outgoing.setHeader('X-Content-Type-Options','nosniff');
    outgoing.setHeader('Permissions-Policy','camera=(), microphone=(), payment=(), usb=()');
    if (origin.startsWith('https://')) outgoing.setHeader('Strict-Transport-Security','max-age=86400');
    try {
      if (!incoming.url?.startsWith('/')) {
        outgoing.writeHead(400).end('Bad request');
        return;
      }

      const url = new URL(origin + incoming.url);
      const headers = new Headers();
      for (const [name, value] of Object.entries(incoming.headers)) {
        if (value && name !== 'authorization') {
          headers.set(name, Array.isArray(value) ? value.join(', ') : value);
        }
      }

      const isEditorRoute = editorRoute(url.pathname.replace(/\/+$/, ''));
      const isEditor = isEditorRoute && authorizeEditor(incoming.headers.authorization);
      if (isEditorRoute && rateLimited(incoming.headers.authorization,isEditor)) {
        outgoing.writeHead(429,{'Retry-After':'60','Cache-Control':'private, no-store'}).end('Повторите вход через минуту.');
        return;
      }
      if (isEditorRoute && !isEditor) {
        outgoing.writeHead(401, {
          'WWW-Authenticate': 'Basic realm="Katka editor", charset="UTF-8"',
          'Cache-Control': 'private, no-store',
          'X-Robots-Tag': 'noindex, nofollow',
        }).end();
        return;
      }

      const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD';
      const request = new Request(url, {
        method: incoming.method,
        headers,
        ...(hasBody ? { body: Readable.toWeb(incoming), duplex: 'half' } : {}),
      });
      const challenge = isEditor ? await guard(request) : null;
      const response = challenge || await worker.fetch(request, { DB, isEditor });
      outgoing.writeHead(response.status, Object.fromEntries(response.headers));
      if (response.body) await pipeline(Readable.fromWeb(response.body), outgoing);
      else outgoing.end();
    } catch (error) {
      if (outgoing.destroyed) return;
      console.error('Portal request failed', error.message);
      if (outgoing.headersSent) outgoing.destroy();
      else outgoing.writeHead(500).end('Portal request failed');
    }
  });

  server.listen(port, '127.0.0.1', () => console.log(`Portal listening on 127.0.0.1:${port} for ${origin}`));
  return server;
}
