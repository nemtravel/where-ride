const knownSnowPoints = new Set(resorts.map(r => r.snowLat + ',' + r.snowLon));

function weatherReading(forecast) {
  const { current, hourly, timezone } = forecast ?? {};
  const now = Math.floor(Date.now() / 1000);
  const times = hourly?.time ?? [];
  const snowIndex = times.findLastIndex(time => time <= now && now - time < 3600);
  const meters = hourly?.snow_depth?.[snowIndex];
  const upcoming = times.findIndex(time => time > now);
  const snowfall = upcoming >= 0 ? hourly?.snowfall?.slice(upcoming, upcoming + 24) : [];
  const stamp = Number.isFinite(current?.time) ? current.time : times[snowIndex];
  if (!Number.isFinite(stamp)) return null;

  return {
    temperature: current?.temperature_2m,
    apparent: current?.apparent_temperature,
    wind: current?.wind_speed_10m,
    gusts: current?.wind_gusts_10m,
    code: current?.weather_code,
    depth: Number.isFinite(meters) && meters >= 0 ? Math.round(meters * 100) : null,
    snowfall: snowfall?.length === 24 && snowfall.every(Number.isFinite)
      ? Math.round(snowfall.reduce((sum, amount) => sum + amount, 0) * 10) / 10
      : null,
    time: new Date(stamp * 1000).toISOString(),
    timezone
  };
}

async function getSnow(url) {
  const points = [...new Set((url.searchParams.get('points') || '').split(';'))].sort();
  if (points.length > resorts.length || points.some(point => !knownSnowPoints.has(point))) {
    return json({error: 'Неизвестный курорт.'}, 400);
  }
  const coordinates = points.map(point => point.split(','));
  const query = new URLSearchParams({
    latitude: coordinates.map(([lat]) => lat).join(','),
    longitude: coordinates.map(([, lon]) => lon).join(','),
    current: 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m',
    hourly: 'snow_depth,snowfall',
    forecast_days: '2',
    timezone: 'auto',
    timeformat: 'unixtime',
    wind_speed_unit: 'ms'
  });
  try {
    const remote = await fetch('https://api.open-meteo.com/v1/forecast?' + query, {
      signal: AbortSignal.timeout(6500),
      cf: {cacheEverything: true, cacheTtlByStatus: {'200': 600, '400-599': 0}}
    });
    if (!remote.ok) throw new Error('Open-Meteo ' + remote.status);
    const data = await remote.json();
    const forecasts = Array.isArray(data) ? data : [data];
    const values = {};
    for (const [index, point] of points.entries()) {
      const reading = weatherReading(forecasts[index]);
      if (reading) values[point] = reading;
    }
    if (Object.keys(values).length) return json(values, 200, {'Cache-Control': 'public, max-age=600'});
  } catch (error) {
    console.warn('Weather unavailable', error?.message);
  }
  return json({error: 'Данные о погоде сейчас недоступны.'}, 503);
}
