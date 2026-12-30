import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {resorts, SITE_URL, resortPath} from '../lib/content.mjs';
import {cityResorts} from '../lib/cities.mjs';
import {mountainFacts} from '../lib/mountain-facts.mjs';

const read = async path => {
  const response = await worker.fetch(new Request(SITE_URL + path));
  assert.equal(response.status, 200, path);
  return response.text();
};

test('resort pages show six facts without source lists, cards keep just distances', async () => {
  const all = [...resorts, ...cityResorts];
  const home = await read('/');
  assert.equal((home.match(/class="piste-stats"/g) || []).length, all.length);
  assert.doesNotMatch(home, /class="piste-details"/);
  for (const {slug} of all) {
    const page = await read(resortPath(slug));
    const details = page.match(/<div class="piste-details"><dl class="piste-stats">([\s\S]+?)<\/dl>/)?.[1];
    assert.ok(details, slug);
    const fields = [...details.matchAll(/<dt>([^<]+)<\/dt><dd>([^<]+)<\/dd>/g)];
    assert.deepEqual(fields.map(m=>m[1]), ['Общая длина трасс','Самая длинная','Высшая точка','Перепад высот','Лучшие месяцы для катания','Несезон'], slug);
    const {top, drop, best, off} = mountainFacts[slug];
    const metres = n => n == null ? 'Нет данных' : n.toLocaleString('ru-RU') + ' м';
    assert.deepEqual(fields.slice(2).map(m=>m[2]), [metres(top),metres(drop),best,off], slug);
    assert.doesNotMatch(details, /href=/, slug);
    assert.doesNotMatch(page, /class="(?:piste|riding)-sources"|>Источник (?:данных|\d+)</, slug);
    assert.match(page, /id="ski-pass"/, slug);
    assert.match(page, /openstreetmap\.org\//, slug);
  }
});

test('every result links its price to its own full tariff accordion', async () => {
  for (const listing of ['/', '/goroda', '/goroda?city=novosibirsk']) {
    const html = await read(listing);
    assert.doesNotMatch(html, /<details class="ski-pass-card"|class="ski-preview"/);
    const cards = [...html.matchAll(/data-card="([^"]+)">([\s\S]*?)<\/article>/g)];
    assert.ok(cards.length > 0);
    if (listing === '/') assert.equal(cards.length, resorts.length + cityResorts.length);
    for (const [, slug, card] of cards) {
      const links = [...card.matchAll(/<a class="ski-pass-card" href="([^"]+)"[^>]*><span>[^<]+<\/span><strong>[^<]+/g)];
      assert.equal(links.length, 1, slug);
      assert.equal(links[0][1], resortPath(slug) + '#ski-pass', slug);
    }
  }
  for (const {slug} of [...resorts, ...cityResorts]) {
    const path = resortPath(slug);
    const page = await read(path);
    assert.match(page, /id="ski-pass"><details><summary><h2>Цены на/);
    assert.match(page, /class="detail-aside".*?data-compare-resort="/);
    assert.equal((page.match(/class="mobile-nav"/g) || []).length, 1);
    const menu = page.match(/class="mobile-nav"[^>]*>(.*?)<\/nav>/)[1];
    assert.equal((menu.match(/aria-current="page"/g) || []).length, 1);
    for (const href of ['/', '/goroda', '/sravnenie', '/sneg', '/novosti', '/zhurnal']) {
      assert.ok(menu.includes('href="' + href + '"'));
    }
  }
  const resort = await read(resortPath('manzherok'));
  assert.ok(resort.includes('Детский'));
  assert.ok(resort.includes('Взрослый'));
});

test('every displayed ski price has exactly one prefix, ratings and missing prices stay separate', async () => {
  const pages = ['/', '/goroda', '/sravnenie/kant-ili-sorochany', ...[...resorts, ...cityResorts].map(r=>resortPath(r.slug))];
  for (const path of pages) {
    const html = await read(path);
    const amounts = html.match(/\d[\d\s]*(?:,\d+)?\s*₽/g) || [];
    const prefixed = html.match(/от\s+\d[\d\s]*(?:,\d+)?\s*₽/g) || [];
    assert.equal(prefixed.length, amounts.length, path);
    assert.doesNotMatch(html, /от\s+(?:от\s|—|₽|Цена по дате|Уточнить цену)/i);
    if (path === '/' || path === '/goroda' || path.startsWith('/sravnenie/')) assert.ok(amounts.length > 0, path);
  }
});

test('resort links open the advertised comparison, including curated pairs and local alternatives', async () => {
  const checked = new Set();
  for (const resort of [...resorts, ...cityResorts]) {
    const page = await read(resortPath(resort.slug));
    const widget = page.match(/<section id="comparisons"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(widget, resort.slug);
    const links = [...widget.matchAll(/class="regional-pair" href="([^"]+)"/g)].map(m => m[1]);
    assert.ok(links.length >= 1 && links.length <= 3, resort.slug);
    const allLinks = [...widget.matchAll(/href="(\/sravnenie\/[^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(allLinks).size, allLinks.length);
    for (const path of allLinks) {
      const pair = path.split('/').pop().split('-ili-');
      assert.equal(pair.length, 2);
      assert.ok(pair.includes(resort.slug) && pair[0] !== pair[1], path);
      if (checked.has(path)) continue;
      const comparison = await read(path);
      for (const slug of pair) assert.ok(comparison.includes('class="compare-resort-title" href="' + resortPath(slug) + '"'), path);
      assert.match(comparison, /Перепад высот/);
      checked.add(path);
    }
    if (resort.slug === 'inya') {
      assert.deepEqual(links, ['/sravnenie/belokurikha-ili-inya', '/sravnenie/inya-ili-sheregesh', '/sravnenie/inya-ili-krutaya-gorka']);
      assert.match(widget, /Соседние регионы/);
    }
    if (resort.slug === 'bolshoy-vudyavr') {
      assert.doesNotMatch(widget, /Соседние регионы/);
      assert.deepEqual(links, ['/sravnenie/bolshoy-vudyavr-ili-kukisvumchorr']);
    }
    if (resort.slug === 'manzherok') assert.ok(links.includes('/sravnenie/sheregesh-ili-manzherok'));
    assert.doesNotMatch(page, /Сроки сезона зависят от погоды|верхняя отметка зоны катания|<p class="piste-note"><\/p>/);
  }
});

test('Inya lists verified winter tariffs, access and slope information without a generic stats caption', async () => {
  const page = (await read('/gornolyzhnye/inya')).replaceAll(' ', ' ');
  assert.doesNotMatch(page, /class="piste-note"/);
  assert.match(page, /Самая длинная<\/dt><dd>Уточняется/);
  for (const text of ['трасса № 3', 'href="tel:+79039315980"', 'Детям до 10 лет', 'Прокат на час',
    'от 150 ₽', 'от 180 ₽', 'от 1 300 ₽', 'от 450 ₽', 'от 2 600 ₽']) assert.ok(page.includes(text), text);
  assert.match(await read('/gornolyzhnye/sheregesh'), /class="piste-note">Перепад указан для трассы «Панорама»/);
});
