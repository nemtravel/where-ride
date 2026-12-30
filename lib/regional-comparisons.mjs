import {distanceKm} from './cities.mjs';

// Each shared land border between regions represented in the catalogue is listed once.
// A short straight-line distance alone doesn't make two regions neighbours.
const borders = {
  'Москва': ['Московская область'],
  'Краснодарский край': ['Республика Адыгея', 'Карачаево-Черкесия'],
  'Карачаево-Черкесия': ['Кабардино-Балкария'],
  'Кабардино-Балкария': ['Северная Осетия — Алания'],
  'Воронежская область': ['Волгоградская область'],
  'Республика Татарстан': ['Самарская область', 'Республика Удмуртия', 'Республика Башкортостан'],
  'Республика Удмуртия': ['Пермский край', 'Республика Башкортостан'],
  'Республика Башкортостан': ['Пермский край', 'Свердловская область', 'Челябинская область'],
  'Свердловская область': ['Пермский край', 'Челябинская область'],
  'Новосибирская область': ['Омская область', 'Алтайский край', 'Кемеровская область'],
  'Алтайский край': ['Республика Алтай', 'Кемеровская область'],
  'Кемеровская область': ['Республика Алтай', 'Республика Хакасия', 'Красноярский край'],
  'Республика Хакасия': ['Республика Алтай', 'Красноярский край'],
  'Красноярский край': ['Иркутская область']
};

export function regionalComparisons(catalog) {
  const regions = new Map(catalog.map(r => [r.region, new Set()]));
  for (const [region, neighbours] of Object.entries(borders)) {
    for (const neighbour of neighbours) {
      regions.get(region).add(neighbour);
      regions.get(neighbour).add(region);
    }
  }
  return Object.fromEntries(catalog.map(resort => {
    const origin = [resort.lat, resort.lon];
    const others = catalog.filter(r => r.slug !== resort.slug)
      .sort((a, b) => distanceKm(origin, a) - distanceKm(origin, b));
    const bordering = others.filter(r => regions.get(resort.region).has(r.region));
    const local = others.filter(r => r.region === resort.region);
    const candidates = bordering.length ? bordering : local.length ? local : others.slice(0, 1);
    // Offer a choice of regions before filling any remaining slots from the same region.
    const distinct = Object.values(Object.groupBy(candidates, r => r.region)).map(group => group[0]);
    const slugs = [...new Set([...distinct, ...candidates])].slice(0, 3).map(r => r.slug);
    return [resort.slug, {slugs, bordering: Boolean(bordering.length)}];
  }));
}
