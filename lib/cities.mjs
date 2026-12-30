import { cityResortPhotos } from './city-resort-photos.mjs';
import { additionalCityResorts } from './additional-city-resorts.mjs';

const cityData = [
  {
    slug: 'moskva', name: 'Москва', center: [55.7558, 37.6176], existingResorts: ['vorobyovy-gory'],
    resort: {slug: 'sorochany', name: 'Сорочаны', region: 'Московская область', place: 'Деревня Курово, Дмитровский округ',
      lat: 56.277131, lon: 37.566443, url: 'https://www.sorochany.ru/index.php/pages/o-kurorte',
      summary: 'Десять трасс разной сложности, перепад до 90 м, учебный склон и прокат.',
      features: ['10 трасс', 'Перепад до 90 м', 'Учебный склон', 'Прокат'], beginner: true}
  },
  {
    slug: 'sankt-peterburg', name: 'Санкт-Петербург', center: [59.9343, 30.3351], existingResorts: ['ohta-park', 'zolotaya-dolina'],
    resort: {slug: 'igora', name: 'Игора', region: 'Ленинградская область', place: 'Платформа 69-й км, Приозерский район',
      lat: 60.864989, lon: 30.353714, url: 'https://igora.ru/slopes/',
      summary: 'Горнолыжные склоны на Карельском перешейке с картой трасс на сайте комплекса.',
      features: ['Карта склонов', 'Подъёмники']}
  },
  {
    slug: 'novosibirsk', name: 'Новосибирск', center: [55.0302, 82.9204],
    resort: {slug: 'inya', name: 'Иня', region: 'Новосибирская область', place: 'Новосибирск, Ключ-Камышенское плато, 10/1',
      lat: 54.985029, lon: 83.046823, url: 'https://inya-club.ru/',
      summary: 'Три освещённые трассы на южном склоне Ключ-Камышенского плато над рекой Иня. В обычные дни клуб открыт с 10:00 до 22:00.',
      arrival: 'От остановки «Ключ-Камышенское плато, 14» около 600 м пешком в сторону реки. На машине от «Разъезда Иня» поднимайтесь 1,5 км к планетарию. У клуба есть парковка.',
      phone: '+7 903 931-59-80',
      features: ['3 склона', 'Школа', 'Прокат', 'Освещение'], beginner: true, evening: true}
  },
  {
    slug: 'ekaterinburg', name: 'Екатеринбург', center: [56.8389, 60.6057],
    resort: {slug: 'uktus', name: 'Уктус', region: 'Свердловская область', place: 'Екатеринбург, Зимняя улица, 27',
      lat: 56.772695, lon: 60.645067, url: 'https://uktus.ural.ski/winter/lifts/',
      summary: 'Городской горнолыжный комплекс с подъёмниками, учебным склоном, прокатом и инструкторами.',
      features: ['Учебный склон', 'Инструкторы', 'Прокат', 'Подъёмники'], beginner: true}
  },
  {
    slug: 'kazan', name: 'Казань', center: [55.7961, 49.1064],
    resort: {slug: 'sviyazhskie-holmy', name: 'Свияжские холмы', region: 'Республика Татарстан', place: 'Деревня Савино, Верхнеуслонский район',
      lat: 55.728572, lon: 48.722978, url: 'https://www.sviyaga-hills.com/',
      summary: 'Загородный комплекс с горнолыжными склонами и прокатом. Схема склонов есть на сайте.',
      features: ['Карта склонов', 'Прокат']}
  },
  {
    slug: 'krasnoyarsk', name: 'Красноярск', center: [56.0106, 92.8526],
    resort: {slug: 'bobrovy-log', name: 'Бобровый лог', region: 'Красноярский край', place: 'Красноярск, Сибирская улица, 92',
      lat: 55.961348, lon: 92.795073, url: 'https://bobrovylog.ru/',
      summary: 'Трассы, учебные склоны и кресельные подъёмники на юго-западе Красноярска.',
      features: ['Учебные склоны', 'Кресельные подъёмники', 'Вечернее освещение'], beginner: true, evening: true}
  },
  {
    slug: 'nizhniy-novgorod', name: 'Нижний Новгород', center: [56.3269, 44.0059],
    resort: {slug: 'habarskoe', name: 'Хабарское', region: 'Нижегородская область', place: 'Деревня Хабарское, Нагорная улица, 1',
      lat: 56.182494, lon: 43.427946, url: 'https://habarskoe.ru/',
      summary: 'Горнолыжный комплекс с учебным склоном, занятиями и прокатом лыж и сноубордов.',
      features: ['Учебный склон', 'Занятия', 'Прокат'], beginner: true}
  },
  {
    slug: 'chelyabinsk', name: 'Челябинск', center: [55.1644, 61.4368],
    resort: {slug: 'solnechnaya-dolina', name: 'Солнечная долина', region: 'Челябинская область', place: 'Посёлок Сыростан, Миасский городской округ',
      lat: 55.048441, lon: 59.967603, url: 'https://dolina.su/',
      summary: 'Курорт под Миассом с горнолыжными трассами, подъёмниками и размещением.',
      features: ['Горнолыжные трассы', 'Подъёмники', 'Размещение']}
  },
  {
    slug: 'ufa', name: 'Уфа', center: [54.7388, 55.9721],
    resort: {slug: 'ak-yort', name: 'Ак Йорт', region: 'Республика Башкортостан', place: 'Уфа, улица Менделеева, 160',
      lat: 54.731028, lon: 56.026528, url: 'https://akiort.ru/',
      summary: 'Три горнолыжные трассы в черте Уфы, прокат снаряжения и освещение.',
      features: ['3 трассы', 'Прокат', 'Освещение'], evening: true}
  },
  {
    slug: 'krasnodar', name: 'Краснодар', center: [45.0355, 38.9753], trip: 'roza-khutor',
    resort: {slug: 'sedmoe-nebo-lago-naki', name: 'Седьмое небо', region: 'Республика Адыгея', place: 'Плато Лаго-Наки',
      lat: 44.091578, lon: 40.016205, url: 'https://lagonaki-7nebo.ru/contacts/',
      summary: 'Учебный склон на Лаго-Наки. Работу подъёмника и проката уточняйте перед поездкой.',
      features: ['Учебный склон', 'Бугель'], beginner: true,
      reference: 'https://otdyh-v-adygee.ru/guide/gornolyzhnyy-kurort-lago-naki'}
  },
  {
    slug: 'samara', name: 'Самара', center: [53.1959, 50.1002],
    resort: {slug: 'sok-krasnaya-glinka', name: 'СОК Красная Глинка', region: 'Самарская область', place: 'Самара, Красная Глинка, 3-й квартал, 37, стр. 1',
      lat: 53.389641, lon: 50.172764, url: 'https://glksok.ru/',
      summary: 'Горнолыжный комплекс на севере Самары. На нижней базе есть прокат и занятия с инструкторами.',
      features: ['10 трасс', '6,4 км трасс', 'Перепад 143 м', 'Прокат']}
  },
  {
    slug: 'rostov-na-donu', name: 'Ростов-на-Дону', center: [47.2225, 39.7188],
    note: 'Подтверждённого горнолыжного склона поблизости нет.',
    trip: 'arkhyz'
  },
  {
    slug: 'omsk', name: 'Омск', center: [54.9893, 73.3682],
    resort: {slug: 'krutaya-gorka', name: 'Крутая Горка', region: 'Омская область', place: 'Омск, микрорайон Крутая Горка, улица Полтавцева, 2/1',
      lat: 55.3645, lon: 73.2166, url: 'https://goru.travel/omsk/places/gornolyzhnyj-otdyh',
      summary: 'Горнолыжный склон с подъёмником в микрорайоне Крутая Горка. График работы уточняйте перед поездкой.',
      features: ['Горнолыжный склон', 'Подъёмник'], directory: true}
  },
  {
    slug: 'voronezh', name: 'Воронеж', center: [51.6608, 39.2003],
    resort: {slug: 'dongor', name: 'Донгор', region: 'Воронежская область', place: 'Село Семилуки, Чернышова гора',
      lat: 51.759196, lon: 39.081302, url: 'https://glkdongor.ru/',
      summary: 'Четыре трассы с вечерним освещением, отдельный учебный склон и прокат.',
      features: ['4 трассы', 'Перепад 40 м', 'Учебный склон', 'Прокат'], beginner: true, evening: true}
  },
  {
    slug: 'perm', name: 'Пермь', center: [58.0105, 56.2502],
    resort: {slug: 'ivan-gora', name: 'Иван-Гора', region: 'Пермский край', place: 'Село Гамово, Пермский округ',
      lat: 57.8188, lon: 56.0547, url: 'https://www.rsaski.ru/sport-russia/resorts/?ELEMENT_ID=1445',
      summary: 'Три трассы под Пермью. В отраслевом справочнике указан перепад 90 м и трамплины для сноуборда.',
      features: ['3 трассы', 'Перепад 90 м', 'Трамплины'], directory: true}
  },
  {
    slug: 'volgograd', name: 'Волгоград', center: [48.7080, 44.5133],
    resort: {slug: 'o2-volgograd', name: 'О2', region: 'Волгоградская область', place: 'Волгоград, Горная Поляна, Санаторная улица, 26',
      lat: 48.622999, lon: 44.404488, url: 'https://o2park.ru/',
      summary: 'Склон длиной 200 м, бугельный подъёмник и прокат. Перед выездом проверьте дату сезонного открытия.',
      features: ['200 м трассы', 'Бугель', 'Прокат', 'Занятия'], beginner: true}
  }
];

export function distanceKm([lat, lon], resort) {
  const rad = Math.PI / 180;
  const latitude = (resort.lat - lat) * rad;
  const longitude = (resort.lon - lon) * rad;
  const angle = Math.sin(latitude / 2) ** 2 + Math.cos(lat * rad) * Math.cos(resort.lat * rad) * Math.sin(longitude / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(angle)));
}

const resortsFor = city => [city.resort, ...(additionalCityResorts[city.slug] || [])].filter(Boolean);

export const cities = cityData.map(city => ({
  slug: city.slug, name: city.name, note: city.note, trip: city.trip,
  resorts: [...(city.existingResorts || []), ...resortsFor(city).map(resort => resort.slug)]
}));

function cityLocation(city, resort) {
  return {city: city.slug, cityName: city.name, cityDistance: distanceKm(city.center, resort)};
}

export function linkCityResorts(resorts) {
  const memberships = new Map(cityData.flatMap(city => (city.existingResorts || []).map(slug => [slug, city])));
  return resorts.map(resort => {
    const city = memberships.get(resort.slug);
    return city ? {...resort, ...cityLocation(city, resort)} : resort;
  });
}

export const cityGroup = 'Рядом с городами';

export const cityResorts = cityData.flatMap(city => resortsFor(city).map(resort => ({
  ...resort, ...cityLocation(city, resort),
  group: cityGroup, tag: 'Город и окрестности', photo: cityResortPhotos[resort.slug],
  types: ['Лыжи', 'Сноуборд', ...(resort.beginner ? ['Для начинающих'] : []), ...(resort.evening ? ['Вечернее катание'] : [])],
  snowLat: Number(resort.lat.toFixed(5)), snowLon: Number(resort.lon.toFixed(5)), live: resort.url
})));
