import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { SITE_NAME, SITE_URL, heroPhoto, resorts, guides, news, topPages, resortPath, articlePath, dateLabel, parseBody, resortCount } from '../lib/content.mjs';
import { cities, cityResorts } from '../lib/cities.mjs';
import { pisteLengths } from '../lib/piste-lengths.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');
const data = Object.entries({ SITE_NAME, SITE_URL, heroPhoto, resorts, cities, cityResorts, pisteLengths, guides, news, topPages }).map(([name,value]) => 'const '+name+' = '+JSON.stringify(value)+';');
const helpers = [resortPath, articlePath, dateLabel, parseBody, resortCount].map(fn => 'const '+fn.name+' = '+fn.toString()+';');
const [css, js, leafletCss, leafletJs, views, catalogViews, weatherData, weather, updates, admin, worker] = await Promise.all([
  'portal/styles.css', 'portal/browser.js', 'portal/vendor/leaflet/leaflet.css', 'portal/vendor/leaflet/leaflet.js',
  'portal/views.mjs', 'portal/catalog-views.mjs', 'portal/weather-data.mjs', 'portal/weather.mjs', 'portal/updates.mjs', 'portal/admin.mjs', 'portal/worker.mjs'
].map(read));
const [yandexVerification, yandexCustomDomainVerification] = await Promise.all([
  'portal/yandex_1867f8a785e6d5e1.html', 'portal/yandex_cc643f002ac7f15a.html'
].map(read));
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#d7f44d"/><path d="M24 9v30M11 16.5l26 15M11 31.5l26-15m-17-4 4 3 4-3m-8 23 4-3 4 3" fill="none" stroke="#121513" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const browserScript = "'use strict';\n" + resortCount.toString() + '\n' + weatherData + '\n' + js;
const assetVersion = createHash('sha256').update(css).update(browserScript).digest('hex').slice(0, 12);
const assets = Object.entries({
  ASSET_CSS:css, ASSET_JS:browserScript, ASSET_ICON:favicon, ASSET_VERSION:assetVersion, LEAFLET_CSS:leafletCss, LEAFLET_JS:leafletJs,
  YANDEX_VERIFICATION:yandexVerification, YANDEX_CUSTOM_DOMAIN_VERIFICATION:yandexCustomDomainVerification
}).map(([name,value]) => 'const '+name+' = '+JSON.stringify(value)+';');
await mkdir(new URL('dist/server/',root), {recursive:true});
await writeFile(new URL('dist/server/index.js',root), [...data,'const catalogResorts = [...resorts, ...cityResorts];',...helpers,...assets,views,catalogViews,weatherData,weather,updates,admin,worker].join('\n'));
