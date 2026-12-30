import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { SITE_NAME, SITE_URL as defaultSiteUrl, heroPhoto, resorts as mainResorts, guides, news, topPages, resortPath, articlePath, dateLabel, resortCount } from '../lib/content.mjs';
import { cities, cityGroup, cityResorts as localResorts, linkCityResorts } from '../lib/cities.mjs';
import { pisteLengths, pisteNotes } from '../lib/piste-lengths.mjs';
import { mountainFacts } from '../lib/mountain-facts.mjs';
import { skiPasses } from '../lib/ski-passes.mjs';
import { ridingProfiles } from '../lib/riding-profiles.mjs';
import { homeFaq, ridingFaq } from '../lib/faq.mjs';
import { regionalComparisons } from '../lib/regional-comparisons.mjs';
import { comparisonPairs } from '../lib/comparison-pairs.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');
const SITE_URL = new URL(process.env.GDEKATATSYA_SITE_URL || defaultSiteUrl).origin;
function addRidingProfile(resort) {
  const info = ridingProfiles[resort.slug];
  if (!info?.highlight || !info.limitation || !info.sources.length || info.sources.some(url => new URL(url).protocol !== 'https:')) {
    throw new Error('Missing riding data for ' + resort.slug);
  }
  return {...resort, types:['Лыжи', 'Сноуборд', ...info.types, ...info.nearby]};
}
const resorts = linkCityResorts(mainResorts).map(addRidingProfile);
const cityResorts = localResorts.map(addRidingProfile);
const filterNames = new Set([...resorts, ...cityResorts].flatMap(resort => resort.types));
const filterSlugs = new Set();
for (const [name, slug, definition] of ridingFaq.flatMap(group => group.items)) {
  if (!filterNames.delete(name) || !definition.trim() || !/^[a-z0-9-]+$/.test(slug) || filterSlugs.has(slug)) {
    throw new Error('Invalid or duplicate riding FAQ entry: ' + name);
  }
  filterSlugs.add(slug);
}
if (filterNames.size) throw new Error('Missing riding FAQ entries: ' + [...filterNames].join(', '));
const knownResorts = new Set([...resorts, ...cityResorts].map(resort => resort.slug));
const mountainStats = {};
for (const slug of knownResorts) {
  const {top, drop, best, off, note, sources} = mountainFacts[slug] || {};
  if (![top, drop].every(n => n === null || (Number.isInteger(n) && n > 0)) ||
      (top && drop && drop >= top) || !best || !off || !sources?.length ||
      sources.some(url => new URL(url).protocol !== 'https:')) throw new Error('Invalid mountain data for ' + slug);
  mountainStats[slug] = {top, drop, best, off, note};
}
const comparisonSuggestions = regionalComparisons([...resorts, ...cityResorts]);
const uniquePairs = new Set();
for (const {resorts: pair} of comparisonPairs) {
  const key = [...pair].sort().join('-ili-');
  if (pair.length !== 2 || pair[0] === pair[1] ||
      pair.some(slug => !knownResorts.has(slug) || slug.includes('-ili-')) || uniquePairs.has(key)) {
    throw new Error('Invalid comparison pair: ' + pair.join(', '));
  }
  uniquePairs.add(key);
}
const data = Object.entries({ SITE_NAME, SITE_URL, heroPhoto, resorts, cities, cityGroup, cityResorts, pisteLengths, pisteNotes, mountainStats, ridingProfiles, skiPasses, guides, news, topPages, homeFaq, ridingFaq, comparisonPairs, comparisonSuggestions }).map(([name,value]) => 'const '+name+' = '+JSON.stringify(value)+';');
const helpers = [resortPath, articlePath, dateLabel, resortCount].map(fn => 'const '+fn.name+' = '+fn.toString()+';');
const [css, js, leafletCss, leafletJs, views, catalogViews, comparisons, weatherData, weather, updates, admin, newsImport, photos, journal, categories, authors, staticPages, skiPassViews, worker] = await Promise.all([
  'portal/styles.css', 'portal/browser.js', 'portal/vendor/leaflet/leaflet.css', 'portal/vendor/leaflet/leaflet.js',
  'portal/views.mjs', 'portal/catalog-views.mjs', 'portal/comparisons.mjs', 'portal/weather-data.mjs', 'portal/weather.mjs', 'portal/updates.mjs', 'portal/admin.mjs', 'portal/news-import.mjs', 'portal/photos.mjs', 'portal/journal.mjs', 'portal/categories.mjs', 'portal/authors.mjs', 'portal/static-pages.mjs', 'portal/ski-passes.mjs', 'portal/worker.mjs'
].map(read));
const markdownBundle = await readFile(new URL('./browser/markdown-it.umd.min.js', import.meta.resolve('markdown-it')), 'utf8');
const [yandexVerification, yandexCustomDomainVerification, googleVerification] = await Promise.all([
  'portal/yandex_1867f8a785e6d5e1.html', 'yandex_cc643f002ac7f15a.html', 'google87e8181486948e6e.html'
].map(read));
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#d7f44d"/><path d="M24 9v30M11 16.5l26 15M11 31.5l26-15m-17-4 4 3 4-3m-8 23 4-3 4 3" fill="none" stroke="#121513" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const browserScript = "'use strict';\n" + resortCount.toString() + '\n' + weatherData + '\n' + js;
const assetVersion = createHash('sha256').update(css).update(browserScript).digest('hex').slice(0, 12);
const [mobileSmall, mobileLarge, desktop] = await Promise.all([480, 672, 1280].map(async width => {
  const image = await readFile(new URL('portal/assets/home-cover-' + width + '.webp', root));
  const version = createHash('sha256').update(image).digest('hex').slice(0, 12);
  return {width, path: '/assets/home-cover-' + width + '.' + version + '.webp', base64: image.toString('base64')};
}));
const assets = Object.entries({
  ASSET_CSS:css, ASSET_JS:browserScript, ASSET_ICON:favicon, ASSET_VERSION:assetVersion, LEAFLET_CSS:leafletCss, LEAFLET_JS:leafletJs,
  HOME_COVER: {mobile: [mobileSmall, mobileLarge], desktop},
  YANDEX_VERIFICATION:yandexVerification, YANDEX_CUSTOM_DOMAIN_VERIFICATION:yandexCustomDomainVerification,
  GOOGLE_VERIFICATION:googleVerification
}).map(([name,value]) => 'const '+name+' = '+JSON.stringify(value)+';');
await mkdir(new URL('dist/server/',root), {recursive:true});
const markdown = 'const markdown = (() => { const module = {exports:{}}; const exports = module.exports;\n' + markdownBundle +
  '\nreturn module.exports({html:false}); })();';
await writeFile(new URL('dist/server/index.js',root), [...data,'const catalogResorts = [...resorts, ...cityResorts];',...helpers,...assets,markdown,await read('portal/editor-security.mjs'),await read('portal/photo-normalize.mjs'),views,catalogViews,comparisons,weatherData,weather,updates,admin,newsImport,photos,journal,categories,authors,staticPages,skiPassViews,worker,'export { SITE_URL, legacyJournalPhotoSections };'].join('\n'));
