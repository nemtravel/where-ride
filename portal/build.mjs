import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { SITE_NAME, SITE_URL, heroPhoto, resorts, guides, news, topPages, resortPath, articlePath, dateLabel, parseBody } from '../lib/content.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');
const data = Object.entries({ SITE_NAME, SITE_URL, heroPhoto, resorts, guides, news, topPages }).map(([name,value]) => 'const '+name+' = '+JSON.stringify(value)+';');
const helpers = [resortPath, articlePath, dateLabel, parseBody].map(fn => 'const '+fn.name+' = '+fn.toString()+';');
const [css, js, leafletCss, leafletJs, views, weatherData, weather, updates, worker] = await Promise.all([
  'portal/styles.css', 'portal/browser.js', 'portal/vendor/leaflet/leaflet.css', 'portal/vendor/leaflet/leaflet.js',
  'portal/views.mjs', 'portal/weather-data.mjs', 'portal/weather.mjs', 'portal/updates.mjs', 'portal/worker.mjs'
].map(read));
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#d7f44d"/><path d="M24 9v30M11 16.5l26 15M11 31.5l26-15m-17-4 4 3 4-3m-8 23 4-3 4 3" fill="none" stroke="#121513" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const browserScript = "'use strict';\n" + weatherData + '\n' + js;
const assetVersion = createHash('sha256').update(css).update(browserScript).digest('hex').slice(0, 12);
const assets = Object.entries({ ASSET_CSS:css, ASSET_JS:browserScript, ASSET_ICON:favicon, ASSET_VERSION:assetVersion, LEAFLET_CSS:leafletCss, LEAFLET_JS:leafletJs }).map(([name,value]) => 'const '+name+' = '+JSON.stringify(value)+';');
await mkdir(new URL('dist/server/',root), {recursive:true});
await writeFile(new URL('dist/server/index.js',root), [...data,...helpers,...assets,views,weatherData,weather,updates,worker].join('\n'));
