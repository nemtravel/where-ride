import { servePortal } from './node-server.mjs';

const port = Number(process.env.GDEKATATSYA_PREVIEW_PORT || 4173);
await servePortal({
  port,
  origin: `http://127.0.0.1:${port}`,
  databaseFile: process.env.GDEKATATSYA_DB_FILE || ':memory:',
  authorizeEditor: () => true,
});
