import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import worker from '../dist/server/index.js';
import {SITE_URL, resorts} from '../lib/content.mjs';

const shared = await readFile(new URL('../portal/weather-data.mjs',import.meta.url),'utf8');
const {weatherReading, matchesSnowFilter:matches} = runInNewContext(shared + '\n({weatherReading,matchesSnowFilter})');
const hour = 1800000000;
const index = 168;
function forecast() {
  const time = Array.from({length:217},(_,i) => hour + (i-index)*3600);
  return {timezone:'Europe/Moscow',current:{time:hour+900,weather_code:3,temperature_2m:-6,snowfall:0},
    hourly:{time, snowfall:time.map(()=>0),snow_depth:time.map(()=>0.31),is_day:time.map(()=>1),weather_code:time.map(()=>3)}};
}

test('snowing, fresh powder and dry week separate history, current weather and forecast', () => {
  const f = forecast();
  f.hourly.snowfall[index+1] = 15;
  const read = key => matches(key,weatherReading(f));
  assert.equal(weatherReading(f).snowfall,15);
  assert.equal(read('fresh'),false);
  assert.equal(read('dry'),true);
  f.hourly.snowfall[index-23] = 4.99;
  assert.equal(read('fresh'),false);
  f.hourly.snowfall[index] = 0.01;
  assert.equal(read('fresh'),true);
  assert.equal(read('dry'),false);
  for (const code of [71,73,75,77,85,86]) {
    f.current.weather_code = code;
    assert.equal(read('snow'),true);
    assert.equal(read('fresh'),false);
  }
  f.current.weather_code = 63;
  assert.equal(read('snow'),false);
  f.current.snowfall = 0.1;
  assert.equal(read('snow'),true);
});

test('ski temperatures are inclusive, and thaw needs positive temperature', () => {
  const f = forecast();
  const ski = () => matches('ski',weatherReading(f));
  f.hourly.snowfall[index-72] = 8;
  assert.equal(ski(),false);
  f.hourly.snowfall[index-71] = 0.5;
  assert.equal(ski(),true);
  f.current.temperature_2m = -6.1;
  assert.equal(ski(),false);
  f.current.temperature_2m = 0;
  assert.equal(ski(),true);
  assert.equal(matches('thaw',weatherReading(f)),false);
  f.current.temperature_2m = 0.1;
  assert.equal(ski(),false);
  assert.equal(matches('thaw',weatherReading(f)),true);
});

test('sun requires three continuous daylight hours in the next 48 hours', () => {
  const f = forecast();
  f.hourly.weather_code.fill(0,index+46);
  assert.equal(weatherReading(f).sunnyStart,hour+46*3600);
  f.hourly.is_day[index+47] = 0;
  assert.equal(matches('sun',weatherReading(f)),false);
  f.hourly.weather_code[index+46] = null;
  assert.equal(matches('sun',weatherReading(f)),null);
});

test('a gap cannot be reported as a dry week or a complete fresh snowfall total', () => {
  const f = forecast();
  f.hourly.snowfall[1] = null;
  assert.equal(matches('dry',weatherReading(f)),null);
  assert.equal(matches('fresh',weatherReading(f)),false);
  f.hourly.time[index-1] -= 3600;
  assert.equal(matches('fresh',weatherReading(f)),null);
  assert.equal(matches('dry',null),null);
  assert.equal(matches('all',null),true);
});

test('overview renders all cards and six choices, extra weather history is opt-in on the server', async t => {
  const html = await (await worker.fetch(new Request(SITE_URL+'/sneg'))).text();
  assert.equal(html.match(/data-weather-choice=/g).length,6);
  assert.equal(html.match(/data-snow-reason/g).length,resorts.length);
  const point = resorts[0].snowLat+','+resorts[0].snowLon;
  let query;
  t.mock.method(globalThis,'fetch',async url=>{
    query = new URL(url).searchParams;
    return Response.json(forecast());
  });
  const api = SITE_URL+'/api/weather?points='+point;
  await worker.fetch(new Request(api));
  assert.equal(query.has('past_hours'),false);
  const data = await (await worker.fetch(new Request(api+'&detail=slopes'))).json();
  assert.equal(query.get('past_hours'),'168');
  assert.equal(query.get('forecast_hours'),'49');
  assert.equal(data[point].weekCm,0);
  assert.equal(data[point].depth,31);
});
