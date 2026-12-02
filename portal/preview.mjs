import http from 'node:http';
import { Readable } from 'node:stream';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import worker from '../dist/server/index.js';

const sqlite = new DatabaseSync(process.env.GDEKATATSYA_DB_FILE || ':memory:');
const migration = await readFile(new URL('../drizzle/0000_portal_articles.sql', import.meta.url), 'utf8');
if (!sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='articles'").get()) sqlite.exec(migration);

const DB = {
  prepare(query) {
    const statement = sqlite.prepare(query);
    const bound = (values) => ({
      async all() { return { results: statement.all(...values) }; },
      async run() { return { meta: statement.run(...values) }; },
    });
    return { ...bound([]), bind: (...values) => bound(values) };
  }
};

const port = Number(process.env.GDEKATATSYA_PREVIEW_PORT || 4173);
const origin = 'http://127.0.0.1:' + port;
const server = http.createServer(async (incoming, outgoing) => {
  try {
    const headers = new Headers();
    for (const [name,value] of Object.entries(incoming.headers)) {
      if (value) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
    headers.set('oai-authenticated-user-id', 'local-preview-owner');
    headers.set('oai-authenticated-user-email', 'preview@example.test');
    const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD';
    const response = await worker.fetch(new Request(origin + incoming.url, {
      method: incoming.method, headers, ...(hasBody ? {body:Readable.toWeb(incoming), duplex:'half'} : {}),
    }), { DB, EDITOR_EMAIL:'preview@example.test' });
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  } catch {
    outgoing.writeHead(500).end('Preview request failed');
  }
});
server.listen(port, '127.0.0.1', () => console.log('Local: ' + origin));
