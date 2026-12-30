const knownSnowPoints = new Set(catalogResorts.map(r => r.snowLat + ',' + r.snowLon));

async function getSnow(url) {
  const points = [...new Set((url.searchParams.get('points') || '').split(';'))].sort();
  if (points.length > weatherBatchSize || points.some(point => !knownSnowPoints.has(point))) {
    return json({error: 'Неизвестный курорт.'}, 400);
  }
  try {
    const remote = await fetch(weatherForecastUrl(points, url.searchParams.get('detail') === 'slopes'), {
      signal: AbortSignal.timeout(6500),
      cf: {cacheEverything: true, cacheTtlByStatus: {'200': 600, '400-599': 0}}
    });
    if (!remote.ok) throw new Error('Open-Meteo ' + remote.status);
    const values = weatherReadings(points, await remote.json());
    if (Object.keys(values).length) return json(values, 200, {'Cache-Control': 'public, max-age=600'});
  } catch (error) {
    console.warn('Weather unavailable', error?.message);
  }
  return json({error: 'Данные о погоде сейчас недоступны.'}, 503);
}
