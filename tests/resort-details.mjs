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
