const weatherBatchSize = 8;

function weatherForecastUrl(points, detailed = false) {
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
  if (detailed) {
    query.delete('forecast_days');
    query.set('past_hours', '168');
    query.set('forecast_hours', '49');
    query.set('current', query.get('current') + ',snowfall');
    query.set('hourly', 'snow_depth,snowfall,is_day,weather_code');
  }
  return 'https://api.open-meteo.com/v1/forecast?' + query;
}

function weatherReading(forecast) {
  const { current, hourly, timezone } = forecast ?? {};
  const now = Number.isFinite(current?.time) ? current.time : Math.floor(Date.now() / 1000);
  const times = hourly?.time ?? [];
  const snowIndex = times.findLastIndex(time => time <= now && now - time < 3600);
  const meters = hourly?.snow_depth?.[snowIndex];
  const upcoming = times.findIndex(time => time > now);
  const snowfall = upcoming >= 0 ? hourly?.snowfall?.slice(upcoming, upcoming + 24) : [];
  const stamp = Number.isFinite(current?.time) ? current.time : times[snowIndex];
  if (!Number.isFinite(stamp)) return null;

  return {
    ...(hourly?.is_day ? slopeConditions(current, hourly, snowIndex) : {}),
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

function weatherReadings(points, data) {
  const forecasts = Array.isArray(data) ? data : [data];
  return Object.fromEntries(points.map((point, index) => [point, weatherReading(forecasts[index])]).filter(([, reading]) => reading));
}

// Hourly snowfall is the amount in cm for the hour ending at the timestamp.
// Do not count the next forecast hour or assume gaps in the history mean zero.
function slopeConditions(current, hourly, index) {
  const hasCode = Number.isFinite(current?.weather_code);
  const snowNow = [71,73,75,77,85,86].includes(current?.weather_code) || current?.snowfall > 0
    ? true : hasCode || current?.snowfall === 0 ? false : null;
  const at = offset => index >= 0 && hourly.time[index+offset] === hourly.time[index] + offset * 3600;
  function snowSum(from, to) {
    let cm = 0;
    for (let offset = from; offset <= to; offset++) {
      const amount = hourly.snowfall?.[index+offset];
      if (!at(offset) || !Number.isFinite(amount) || amount < 0) return null;
      cm += amount;
    }
    return Math.round(cm * 1000) / 1000;
  }

  let clearHours = 0, sunnyStart = 0, incomplete = false;
  for (let offset = 1; offset <= 48; offset++) {
    const day = hourly.is_day[index+offset];
    const code = hourly.weather_code?.[index+offset];
    if (!at(offset) || (day !== 0 && day !== 1) || (day && !Number.isFinite(code))) {
      incomplete = true;
      clearHours = 0;
      continue;
    }
    clearHours = day && (code === 0 || code === 1) ? clearHours + 1 : 0;
    if (clearHours === 3) {
      sunnyStart = hourly.time[index+offset-2];
      break;
    }
  }
  return {
    snowNow, freshCm:snowSum(-23,0), earlierCm:snowSum(-71,-24), weekCm:snowSum(-167,0),
    sunnyStart: sunnyStart || (incomplete ? null : 0)
  };
}

// A null result means we cannot assess this resort for this particular filter.
function matchesSnowFilter(key, value) {
  if (key === 'all') return true;
  if (!value) return null;
  const {snowNow, freshCm, earlierCm, weekCm, temperature, sunnyStart} = value;
  switch (key) {
    case 'snow': return snowNow ?? null;
    case 'fresh': return snowNow == null || freshCm == null ? null : !snowNow && freshCm >= 5;
    case 'ski': return !Number.isFinite(temperature) || earlierCm == null ? null :
      temperature >= -6 && temperature <= 0 && earlierCm > 0;
    case 'sun': return sunnyStart == null ? null : sunnyStart > 0;
    case 'thaw': return Number.isFinite(temperature) ? temperature > 0 : null;
    case 'dry': return snowNow == null || weekCm == null ? null : !snowNow && weekCm === 0;
    default: return null;
  }
}
