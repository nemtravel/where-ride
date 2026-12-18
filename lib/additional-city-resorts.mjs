export const additionalCityResorts = {
  moskva: [
    {slug: 'kant', name: 'Кант', region: 'Москва', place: 'Москва, Электролитный проезд, 7Б',
      lat: 55.675381, lon: 37.610825, url: 'https://kant-sport.ru/skislopes/',
      summary: 'Комплекс у метро «Нагорная» с учебными и спортивными склонами, прокатом и инструкторами.',
      features: ['Учебные склоны', 'Прокат', 'Инструкторы'], beginner: true, evening: true},
    {slug: 'lata-trek', name: 'Лата Трэк', region: 'Москва', place: 'Москва, Крылатская улица, 1',
      lat: 55.75046, lon: 37.425269, url: 'https://spusk.ru/slopes',
      summary: 'Горнолыжные склоны и сноупарк в Крылатском. Для первых занятий есть учебный склон.',
      features: ['Учебный склон', 'Сноупарк', 'Прокат'], beginner: true, evening: true},
    {slug: 'kurkino', name: 'Куркино', region: 'Москва', place: 'Москва, Ландышевая улица, земельный участок 18',
      lat: 55.881088, lon: 37.388481, url: 'https://mskia.mossport.ru/news/grafik-raboty-sportivnykh-kompleksov-dlya-svobodnogo-kataniya/',
      summary: 'Склон Московской академии зимних видов спорта в долине Сходни. Время свободного катания уточняйте у академии.',
      features: ['Учебный склон', 'Свободное катание по графику'], beginner: true},
    {slug: 'novo-peredelkino', name: 'Ново-Переделкино', region: 'Москва', place: 'Москва, Староорловская улица, земельный участок 9/1',
      lat: 55.631376, lon: 37.382519, url: 'https://mskia.mossport.ru/page/sportivnyy-kompleks-novo-peredelkino-/',
      summary: 'Спортивный склон Московской академии зимних видов спорта. Перед поездкой проверьте часы доступа для свободного катания.',
      features: ['Горные лыжи', 'Сноуборд', 'Свободное катание по графику'],
      reference: 'https://mskia.mossport.ru/news/grafik-raboty-sportivnykh-kompleksov-dlya-svobodnogo-kataniya/'},
    {slug: 'lisya-gora', name: 'Лисья гора', region: 'Московская область', place: 'Балашиха, Леоновское шоссе',
      lat: 55.786383, lon: 37.954331, url: 'https://li-ski.ru/',
      summary: 'Склоны в Балашихе на берегу Пехорки. Есть учебная трасса и прокат горных лыж и сноубордов.',
      features: ['Учебная трасса', 'Прокат', 'Инструкторы'], beginner: true,
      reference: 'https://welcome.mosreg.ru/ski/lisya-gora'},
    {slug: 'volen', name: 'Волен', region: 'Московская область', place: 'Яхрома, Троицкая улица, 1',
      lat: 56.2756, lon: 37.4766, url: 'https://www.volen.ru/new/',
      summary: 'Горнолыжная зона в Яхроме с учебными склонами, школой и прокатом.',
      features: ['Учебные склоны', 'Школа', 'Прокат'], beginner: true}
  ],
  'sankt-peterburg': [
    {slug: 'tuutari-park', name: 'Туутари-Парк', region: 'Ленинградская область', place: 'Ретселя, Ломоносовский район',
      lat: 59.693534, lon: 30.178176, url: 'https://tyytari.ru/',
      summary: 'Горнолыжный комплекс к югу от Петербурга. Есть склоны разной сложности, прокат и инструкторы.',
      features: ['5 склонов', 'Прокат', 'Инструкторы'], beginner: true,
      reference: 'https://travel.lomrn.ru/tuutari-park/'},
    {slug: 'snezhny', name: 'Снежный', region: 'Ленинградская область', place: 'У посёлка Коробицыно, Приозерский район',
      lat: 60.52665, lon: 29.771853, url: 'https://snegny.ru/склоны/',
      summary: 'Курорт у Коробицыно со склонами разной сложности и отдельной зоной для обучения.',
      features: ['Учебный склон', 'Прокат', 'Подъёмники'], beginner: true}
  ],
  novosibirsk: [
    {slug: 'klyuchi', name: 'Ключи', region: 'Новосибирская область', place: 'Посёлок Каменушка, Новосибирский район',
      lat: 54.870272, lon: 83.088174, url: 'https://kluchi.neokom.ru/',
      summary: 'Горнолыжный комплекс рядом с Академгородком. На склонах работают подъёмники, доступен прокат.',
      features: ['Горные лыжи и сноуборд', 'Подъёмники', 'Прокат']}
  ],
  ekaterinburg: [
    {slug: 'volchikha', name: 'Гора Волчиха', region: 'Свердловская область', place: 'Городской округ Ревда, гора Волчиха',
      lat: 56.823099, lon: 60.000960, url: 'https://www.app.gotoural.com/guide/gornolyzhnyy-otdykh/',
      summary: 'Горнолыжный комплекс на Волчихе между Екатеринбургом и Ревдой. Расписание работы уточняйте перед поездкой.',
      features: ['Горнолыжные трассы', 'Подъёмники', 'Прокат'], directory: true}
  ],
  krasnoyarsk: [
    {slug: 'divny', name: 'Дивный', region: 'Красноярский край', place: 'Дивногорск, улица Машиностроителей, 19',
      lat: 55.948606, lon: 92.370776, url: 'https://divniy-ski.ru/',
      summary: 'Горнолыжный комплекс в Дивногорске с трассами разной сложности, прокатом и инструкторами.',
      features: ['Горнолыжные трассы', 'Прокат', 'Инструкторы'], beginner: true}
  ],
  'nizhniy-novgorod': [
    {slug: 'novinki', name: 'Новинки', region: 'Нижегородская область', place: 'Нижний Новгород, посёлок Новинки, улица Окская, 19',
      lat: 56.195973, lon: 43.841561, url: 'https://novinki-nn.ru/',
      summary: 'Спортивная деревня на берегу Оки. Есть горнолыжные трассы, учебные склоны и прокат.',
      features: ['Учебные склоны', 'Прокат', 'Инструкторы'], beginner: true}
  ]
};
