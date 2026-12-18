import { commonsPhoto, linkedPhoto } from './resort-photos.mjs';

export const cityResortPhotos = {
  sorochany: commonsPhoto('Sorochany ski resort 20.jpg', 'Заснеженный склон курорта Сорочаны', 'Bigdoc81', 'CC BY-SA 4.0'),
  igora: commonsPhoto('Горнолыжный комплекс ИГОРА. Лыжные склоны. - panoramio.jpg', 'Лыжные склоны комплекса Игора', 'Natalia Semenova', 'CC BY 3.0'),
  snezhny: commonsPhoto('20060202.Sv-RFT-32.Vido sur la Zolotaja-dolina kaj Sneĵnij.jpg', 'Зимние склоны «Снежного» и «Золотой Долины» со стороны обсерватории Светлое', 'Zukaz', 'CC BY-SA 3.0'),
  inya: linkedPhoto('https://inya-club.ru/wp-content/uploads/2012/10/MG_9974.jpg', 'Клуб Иня зимой', 'Горнолыжный клуб Иня', 'https://inya-club.ru/gallery/'),
  uktus: commonsPhoto('Uctus panorama.JPG', 'Зимний склон Уктуса у подъёмника «Новый спуск»', 'Boom1x', 'CC BY-SA 3.0'),
  'sviyazhskie-holmy': {...commonsPhoto('Зимний Свияжск4.jpg', 'Остров-град Свияжск зимой, достопримечательность рядом со Свияжскими холмами', 'Alemeya', 'CC BY-SA 4.0'), area: true},
  'bobrovy-log': {...commonsPhoto('Правый берег.Вид из Студгородка.2. - panoramio.jpg', 'Зимний вид на правобережье Красноярска и склоны в районе «Бобрового лога»', 'Станислав Соломахин', 'CC BY 3.0'), area: true},
  habarskoe: {...commonsPhoto('Dudin Monastery 2010.jpg', 'Дудин монастырь на берегу Оки зимой, достопримечательность рядом с Хабарским', 'Smolov.ilya', 'CC BY-SA 3.0'), area: true},
  'solnechnaya-dolina': commonsPhoto('Учебка - panoramio.jpg', 'Зимний учебный склон курорта «Солнечная долина»', 'Андрей Хабаров', 'CC BY 3.0'),
  'sok-krasnaya-glinka': commonsPhoto('Красная Глинка.Горнолыжка. - panoramio.jpg', 'Горнолыжный склон Красной Глинки зимой', 'maximpian', 'CC BY 3.0'),
  'sedmoe-nebo-lago-naki': {
    ...commonsPhoto('Panorama plato L-N.jpg', 'Зимняя панорама плато Лаго-Наки', 'RusRec13', 'CC BY-SA 3.0'),
    area: true
  },
  'krutaya-gorka': linkedPhoto(
    'https://pr5.zoon.ru/U6AfDn9BBESxL2dAoBZaTA/2400x1500%2Cq85/J6muMKgxpCyaYePLj1VQ5pnOfm0DiXg7JOVHpTQel_Gjd2KrqGV2StdBCEFEZIuL4mTOqJt7rJb8ZGvwMGhhkwUklJofsfBQlYQmQJS81lw3p-zM0esCihbI2Rwx7mQivOEH2W2LHFtOQVq1K1Pk5A',
    'Заснеженный склон сноупарка Крутая Горка', 'Карточка комплекса на Zoon',
    'https://zoon.ru/omsk/entertainment/snoupark_krutaya_gorka_na_ulitse_poltavtseva/'
  ),
  dongor: linkedPhoto('https://voronezh36.com/wp-content/uploads/2019/11/dongor3.jpg', 'Склон горнолыжного комплекса Донгор', 'Воронеж36', 'https://voronezh36.com/gornolyzhnye-tsentry-voronezha/'),
  'ivan-gora': linkedPhoto(
    'https://n1s1.hsmedia.ru/13/ca/0f/13ca0f916f97b826b536c916713ecdc0/656x438_1_0692824766165b171eabc954a8a09c53%401280x853_0xo2zlC9jC_8964113537328067137.jpg.webp',
    'Зимний склон комплекса Иван-Гора', 'Горнолыжный комплекс Иван-Гора, фото в 59.ру',
    'https://59.ru/text/business/2023/02/22/72068771/'
  )
};
