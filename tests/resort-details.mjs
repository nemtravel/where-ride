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

test('price accordions retain full tariffs and deep links for every resort', async () => {
  const home = await read('/');
  assert.equal((home.match(/<details class="ski-pass-card">/g) || []).length, resorts.length + cityResorts.length);
  for (const {slug} of [...resorts, ...cityResorts]) {
    const path = resortPath(slug);
    assert.ok(home.includes('href="' + path + '#ski-pass"'), slug);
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
