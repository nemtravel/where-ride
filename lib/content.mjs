import { createHash } from 'node:crypto';

export const SITE_NAME = 'katka';
export const SITE_URL = 'https://zimnie-kurorty-rf.mauve-eagle-7569.chatgpt.site';

const photoAuthors = {
  'Snow covered mountains in Dombay (Unsplash).jpg': ['Naletu','CC0 1.0'],
  'Skiing at the Rosa Khutor Alpine Resort.jpg': ['SKas','CC BY-SA 4.0'],
  'Rosa Khutor.jpg': ['Sergei Kazantsev','Public domain'],
  'Горнолыжный-курорт-Шерегеш.jpg': ['planeta-best','CC BY-SA 4.0'],
  'Sheregesh ski resort.png': ['Artem Duplinskiy','CC BY-SA 4.0'],
  'ArkhyzSki.jpg': ['E.zhigalo','CC BY-SA 4.0'],
  'Горнолыжный курорт Архыз осенью 05.jpg': ['Natalia Senatorova','CC BY-SA 4.0'],
  'Kirovsk winter.jpg': ['Lite','CC BY-SA 3.0'],
  'Khibiny near Kirovsk, Russia.jpg': ['acidka','CC BY 2.0'],
  'Elbrus winter view from the South, Russia, Caucasus, January 2016.jpg': ['KpokeJlJla','CC BY-SA 4.0'],
  'Elbrus road on the slope.jpg': ['Riadchikova','CC BY-SA 4.0'],
  'Snowboarding in Dombai.jpg': ['Peter Shmelev','CC BY 2.0']
};

function photo(file, alt, width = 0) {
  const name = file.replaceAll(' ', '_');
  const hash = createHash('md5').update(name).digest('hex');
  const path = hash[0] + '/' + hash.slice(0, 2) + '/' + encodeURIComponent(name);
  const original = 'https://upload.wikimedia.org/wikipedia/commons/' + path;
  const [author, license] = photoAuthors[file];
  return {
    alt, file, author, license,
    src: width ? 'https://thumb.wikimedia.org/wikipedia/commons/thumb/' + path + '/' + width + 'px-' + encodeURIComponent(name) : original,
    original,
    credit: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(name)
  };
}

export const heroPhoto = photo('Snow covered mountains in Dombay (Unsplash).jpg', 'Заснеженные горы Домбая', 1280);

export const resorts = [
  {
    slug: 'roza-khutor', name: 'Роза Хутор', region: 'Краснодарский край', group: 'Кавказ', place: 'Эсто-Садок, Сочи', lat: 43.6722, lon: 40.2978, snowLat: 43.644, snowLon: 40.324,
    photo: photo('Skiing at the Rosa Khutor Alpine Resort.jpg', 'Лыжники на снежном склоне Розы Хутор', 960),
    further: photo('Rosa Khutor.jpg', 'Панорама района Роза Хутор', 0),
    tag: 'Горнолыжные трассы', service: 5, budget: 2, types: ['Лыжи', 'Сноуборд', 'Для начинающих'],
    summary: 'Разные уровни трасс, горная деревня и развитая инфраструктура в горах Сочи.',
    about: 'Курорт расположен в долине реки Мзымта и на склонах хребта Аибга. Внизу находятся Роза Долина и транспортные узлы, выше — Горная Олимпийская деревня и точки входа в зону катания.',
    ride: 'Для первых занятий ищите учебные зоны и школу. Для уверенного катания подберите маршруты по открытым секторам на официальной схеме и заранее проверьте, где заканчивается спуск.',
    arrival: 'Из аэропорта Сочи можно добраться до Эсто-Садка поездом или автобусом. Проверьте расписание на дату поездки и расстояние от жилья до нужной канатной дороги.',
    url: 'https://rosakhutor.ru/', live: 'https://rosakhutor.ru/webcams/'
  },
  {
    slug: 'sheregesh', name: 'Шерегеш', region: 'Кемеровская область', group: 'Сибирь', place: 'Шерегеш, Таштагольский район', lat: 52.9507, lon: 87.9884, snowLat: 52.938, snowLon: 87.995,
    photo: photo('Горнолыжный-курорт-Шерегеш.jpg', 'Зимняя панорама горнолыжного курорта Шерегеш'),
    further: photo('Sheregesh ski resort.png', 'Вид на гору Зелёную в Шерегеше'),
    tag: 'Горная Шория', service: 4, budget: 3, types: ['Лыжи', 'Сноуборд', 'Для начинающих'],
    summary: 'Сибирский курорт у горы Зелёной с несколькими секторами катания и хвойным лесом.',
    about: 'Шерегеш находится в Горной Шории. Сектора обслуживают разные операторы, поэтому подъёмники, условия действия ски-пассов и графики работы стоит проверить перед поездкой.',
    ride: 'Если едете впервые, выбирайте жильё по ближайшему сектору и оцените, какие учебные и подготовленные склоны работают в день визита.',
    arrival: 'Ближайший крупный транспортный узел — Новокузнецк. На дорогу в Шерегеш закладывайте время на зимние условия и уточняйте, довозит ли трансфер до вашего сектора.',
    url: 'https://visitsheregesh.ru/', live: 'https://visitsheregesh.ru/news/sheregesh-2026-2027'
  },
  {
    slug: 'arkhyz', name: 'Архыз', region: 'Карачаево-Черкесия', group: 'Кавказ', place: 'Романтик, Зеленчукский район', lat: 43.5464, lon: 41.1794, snowLat: 43.555, snowLon: 41.158,
    photo: photo('ArkhyzSki.jpg', 'Смотровая площадка гондольной дороги в Архызе'),
    further: photo('Горнолыжный курорт Архыз осенью 05.jpg', 'Склон и канатная дорога курорта Архыз'),
    tag: 'Семейное катание', service: 4, budget: 3, types: ['Лыжи', 'Сноуборд', 'Для начинающих'],
    summary: 'Курорт Западного Кавказа с двумя зонами катания и учебными склонами.',
    about: 'Курорт расположен у посёлков Романтик и Лунная Поляна. Трассы находятся на разных сторонах долины, а условия на склонах могут меняться в течение дня.',
    ride: 'Выберите точку входа по схеме трасс. Начинающим пригодятся занятия в учебной зоне, а опытным — список открытых маршрутов на северном и южном склонах.',
    arrival: 'Для большинства поездок отправная точка — аэропорт или вокзал Минеральных Вод. При бронировании трансфера уточняйте, куда именно он приезжает.',
    url: 'https://resort-arkhyz.ru/', live: 'https://resort-arkhyz.ru/'
  },
  {
    slug: 'bolshoy-vudyavr', name: 'Большой Вудъявр', region: 'Мурманская область', group: 'Северо-Запад', place: 'Кировск, Хибины', lat: 67.6091, lon: 33.6860, snowLat: 67.595, snowLon: 33.699,
    photo: photo('Kirovsk winter.jpg', 'Зимний склон над Кировском в Хибинах', 0),
    further: photo('Khibiny near Kirovsk, Russia.jpg', 'Панорама Хибин рядом с Кировском', 0),
    tag: 'Хибины', service: 4, budget: 4, types: ['Лыжи', 'Сноуборд', 'Для начинающих', 'Вечернее катание'],
    summary: 'Два склона над Кировском, заполярные пейзажи и освещённые трассы.',
    about: 'Большой Вудъявр занимает северный и южный склоны горы Айкуайвенчорр. Северная сторона удобна, если вы живёте в Кировске.',
    ride: 'В холодные месяцы заранее проверьте продолжительность светового дня, освещённые трассы, ветер и работу подъёмников. Актуальный режим работы публикует курорт.',
    arrival: 'Кировск связан дорогой с Апатитами. Уточните трансфер от аэропорта Хибины или вокзала Апатитов и посмотрите, к какой стороне горы ближе жильё.',
    url: 'https://bigwood.ru/', live: 'https://bigwood.ru/working-hours/'
  },
  {
    slug: 'elbrus', name: 'Эльбрус', region: 'Кабардино-Балкария', group: 'Кавказ', place: 'Поляна Азау, Приэльбрусье', lat: 43.2665, lon: 42.4788, snowLat: 43.2959, snowLon: 42.462,
    photo: photo('Elbrus winter view from the South, Russia, Caucasus, January 2016.jpg', 'Вид на заснеженный Эльбрус с юга', 960),
    further: photo('Elbrus road on the slope.jpg', 'Дорога на склоне Эльбруса', 960),
    tag: 'Высокогорье', service: 3, budget: 3, types: ['Лыжи', 'Сноуборд'],
    summary: 'Высокогорная зона катания от поляны Азау на южном склоне Эльбруса.',
    about: 'Зона катания начинается на поляне Азау. Канатные дороги связывают уровни южного склона, условия на которых могут заметно отличаться.',
    ride: 'Сопоставьте открытые участки со своим уровнем. До выезда проверьте ветер, видимость и расписание подъёмников, особенно верхних очередей.',
    arrival: 'До поляны Азау добираются автотранспортом из Нальчика или Минеральных Вод. Для раннего выхода на склон удобнее остановиться у подъёмников или запланировать трансфер.',
    url: 'https://resort-elbrus.ru/', live: 'https://resort-elbrus.ru/'
  },
  {
    slug: 'dombay', name: 'Домбай', region: 'Карачаево-Черкесия', group: 'Кавказ', place: 'Домбай, Карачаевский городской округ', lat: 43.2905, lon: 41.6222, snowLat: 43.307, snowLon: 41.645,
    photo: photo('Snowboarding in Dombai.jpg', 'Сноубордисты и заснеженные склоны Домбая', 960),
    further: heroPhoto,
    tag: 'Западный Кавказ', service: 3, budget: 4, types: ['Лыжи', 'Сноуборд'],
    summary: 'Горный посёлок и панорамные спуски на склонах Мусса-Ачитара.',
    about: 'Посёлок лежит на слиянии горных рек. Основная зона катания расположена выше посёлка, на склонах Мусса-Ачитара, куда можно подняться по канатным дорогам.',
    ride: 'Проверьте, какие подъёмники и участки работают, и где начинается ваш маршрут. Заранее уточните правила покупки, активации и действия ски-пасса для выбранной дороги.',
    arrival: 'Добраться до посёлка можно из Минеральных Вод или Черкесска. При выборе жилья проверьте пеший путь до подъёмника по зимним улицам.',
    url: 'https://www.ski.ru/az/resort/1/slopes', live: 'https://www.ski.ru/az/resort/1/slopes'
  }
];

const guide = (slug, title, description, body, image) => ({
  slug, title, seoTitle: title + ' | ' + SITE_NAME, description, body, image, kind: 'guide', date: '2026-12-02',
});

export const guides = [
  guide('pervaya-poezdka', 'Как выбрать курорт для первого катания', 'Что сравнить новичку перед поездкой: учебные склоны, прокат, инструкторы и дорога до подъёмника.', `## Найдите учебную зону
Посмотрите схему курорта и найдите пологий учебный склон с удобным подъёмником. Уточните, нужен ли отдельный билет и где проходит занятие с инструктором.
### Проверьте путь от жилья
Сравните расстояние от отеля до нужного склона и время работы трансфера. Утром с ботинками и лыжами короткий маршрут заметно экономит силы.
## Забронируйте первый урок и прокат
Уточните, входят ли ботинки и шлем в комплект. Оставьте время на подбор экипировки и прибытие к точке встречи с инструктором.
## Сверьте прогноз и график
В день поездки проверьте погоду, веб-камеры и открытые трассы на официальном сайте курорта.`, resorts[0].photo),
  guide('ski-pass-i-byudzhet', 'Как посчитать бюджет поездки в горы', 'Чек-лист расходов на зимний курорт: дорога, жильё, ски-пасс, прокат и уроки.', `## Сложите обязательные расходы
Разделите бюджет на дорогу, жильё и расходы на каждый день катания. Включите трансфер от вокзала, питание и прокат, если он необходим.
### Сравните ски-пассы по секторам
Проверьте, на каких подъёмниках действует билет и с какого момента он активируется. Для короткой поездки сравните дневной тариф с пакетом на несколько дней.
## Учитывайте окно катания
Оставьте резерв на дни, когда часть трасс может закрыться из-за погоды. Уточните условия возврата и переноса занятий до оплаты.`, resorts[1].photo),
  guide('sneg-i-vidimost', 'Как читать сводку о снеге на курорте', 'Как сравнить снежный покров, свежий снег, ветер, видимость и состояние трасс перед выездом.', `## Различайте глубину покрова и свежий снег
Глубина покрова — слой снега в определённой точке, свежий снег — то, что выпало за указанный период. Всегда смотрите время измерения и высоту точки.
### Сравните данные с веб-камерой
Модельная оценка может отличаться от снега на подготовленной трассе. Посмотрите веб-камеры и проверьте актуальные сообщения курорта.
## Посмотрите, какие подъёмники открыты
Ветер и видимость влияют на работу подъёмников. Ориентируйтесь на официальный список открытых трасс и выполняйте указания служб курорта.`, heroPhoto)
];

export const news = [
  {
    slug: 'roza-khutor-otkryl-zimniy-sezon', title: 'На Розе Хутор снова доступен подъём на Роза Пик', seoTitle: 'Роза Хутор открыл зимний сезон 2026/27 | ' + SITE_NAME,
    description: 'С 1 декабря возобновились подъёмы на Роза Пик. Курорт продолжает подготовку горнолыжных трасс к сезону.',
    kind: 'news', date: '2026-12-01', image: resorts[0].photo, resort: 'roza-khutor',
    source: 'https://rosakhutor.ru/news/roza-khutor-otkryl-zimniy-sezon-na-kurorte-delayut-sneg-i-zamorazhivayut-tseny-proshlogo-goda/',
    body: '## Что открыли\nС 1 декабря 2026 года, после регламентных работ, курорт возобновил подъёмы на Роза Пик.\n## Что проверить перед поездкой\nКурорт сообщил, что подготовка трасс ещё продолжается. Перед покупкой ски-пасса сверяйте список доступных спусков с официальной сводкой.'
  },
  {
    slug: 'arkhyz-otkrytie-sezona', title: 'Архыз принимает всероссийское открытие горнолыжного сезона', seoTitle: 'Открытие горнолыжного сезона 2026/27 в Архызе | ' + SITE_NAME,
    description: 'Курорт «Архыз» представил программу всероссийского открытия сезона 2026/27: гастрономический фестиваль и концерт.',
    kind: 'news', date: '2026-11-25', image: resorts[2].photo, resort: 'arkhyz',
    source: 'https://resort-arkhyz.ru/news/kontsert-zvezdy-klavy-koki-i-bolshoy-gastronomicheskiy-festival-zhdut-gostey-na-otkrytii-gornolyzhno/',
    body: '## Программа открытия\nКурорт объявил, что примет всероссийское открытие сезона. В программе — гастрономический фестиваль и концерт Клавы Коки.\n## Условия участия\nКурорт указал, что для участия в мероприятии нужна регистрация, а для активностей на горе — ски-пасс. Расписание и условия есть в официальном анонсе.'
  },
  {
    slug: 'sheregesh-start-sezona', title: 'В Шерегеше официально стартовал сезон 2026/27', seoTitle: 'Шерегеш: старт горнолыжного сезона 2026/27 | ' + SITE_NAME,
    description: 'Официальное открытие сезона в Шерегеше состоялось 21 ноября в рамках фестиваля «Шерегешфест».',
    kind: 'news', date: '2026-11-21', image: resorts[1].photo, resort: 'sheregesh',
    source: 'https://www.interfax-russia.ru/index.php/tourism/news/v-sheregeshe-oficialno-startoval-gornolyzhnyy-sezon-2026-2027',
    body: '## Как открыли сезон\nШерегеш открыл сезон 21 ноября на фестивале «Шерегешфест», сообщило агентство «Интерфакс» со ссылкой на правительство Кузбасса.\n## Как выбрать сектор\nПеред выездом уточните график нужных подъёмников и спланируйте маршрут по схеме курорта.'
  }
];

export function resortCount(count) {
  const digits = count % 100;
  const last = digits % 10;
  const noun = digits >= 11 && digits <= 14 ? 'курортов' : last === 1 ? 'курорт' : last >= 2 && last <= 4 ? 'курорта' : 'курортов';
  return count + ' ' + noun;
}

export function dateLabel(date) {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date + 'T12:00:00Z')).replace(' г.', '');
}

export const resortPath = (slug) => '/gornolyzhnye/' + slug;
export const articlePath = (item) => (item.kind === 'news' ? '/novosti/' : '/zhurnal/') + item.slug;

export const topPages = [
  { path: '/', label: 'Горнолыжные' },
  { path: '/goroda', label: 'Катка в больших городах' },
  { path: '/sravnenie', label: 'Сравнение' },
  { path: '/sneg', label: 'Снег и катание' },
  { path: '/novosti', label: 'Новости' },
  { path: '/zhurnal', label: 'Журнал' }
];

export function parseBody(body) {
  const blocks = [];
  let lines = [];
  function flush() {
    if (lines.length) blocks.push({ level: 0, text: lines.join(' ') });
    lines = [];
  }
  for (const raw of body.split('\n')) {
    const line = raw.trim();
    const heading = /^(##|###)\s+(.+)$/.exec(line);
    if (!line || heading) flush();
    if (heading) blocks.push({ level: heading[1].length, text: heading[2] });
    else if (line) lines.push(line);
  }
  flush();
  return blocks;
}
