import { createHash, timingSafeEqual } from 'node:crypto';
import { isAbsolute } from 'node:path';
import { SITE_URL } from '../dist/server/index.js';
import { servePortal } from './node-server.mjs';

const origin = new URL(process.env.GDEKATATSYA_SITE_URL || 'https://katka-katka.ru').origin;
const databaseFile = process.env.GDEKATATSYA_DB_FILE || '';
const editorPassword = process.env.GDEKATATSYA_EDITOR_PASSWORD || '';
const port = Number(process.env.PORT || 4173);

if (origin !== SITE_URL || !origin.startsWith('https://')) {
  throw new Error('Build the portal with GDEKATATSYA_SITE_URL set to its public HTTPS origin.');
}
if (!isAbsolute(databaseFile)) throw new Error('GDEKATATSYA_DB_FILE must be an absolute path.');
if (editorPassword.length < 24) throw new Error('Set GDEKATATSYA_EDITOR_PASSWORD to a strong generated password.');
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be between 1 and 65535.');

const digest = value => createHash('sha256').update(value).digest();
const expected = digest('editor:' + editorPassword);

await servePortal({
  port,
  origin,
  databaseFile,
  authorizeEditor(authorization) {
    const value = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(authorization || '')?.[1];
    return Boolean(value && timingSafeEqual(digest(Buffer.from(value, 'base64')), expected));
  },
});
