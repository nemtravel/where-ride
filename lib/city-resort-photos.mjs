import { commonsPhoto, linkedPhoto } from './resort-photos.mjs';

export const cityResortPhotos = {
  sorochany: commonsPhoto('Sorochany ski resort 20.jpg', 'Заснеженный склон курорта Сорочаны', 'Bigdoc81', 'CC BY-SA 4.0'),
  igora: commonsPhoto('Горнолыжный комплекс ИГОРА. Лыжные склоны. - panoramio.jpg', 'Лыжные склоны комплекса Игора', 'Natalia Semenova', 'CC BY 3.0'),
  inya: linkedPhoto('https://inya-club.ru/wp-content/uploads/2012/10/MG_9974.jpg', 'Клуб Иня зимой', 'Горнолыжный клуб Иня', 'https://inya-club.ru/gallery/'),
  uktus: linkedPhoto('https://uktus.ural.ski/wp-content/uploads/2026/11/uktus-lifts-header.jpg', 'Склон и подъёмники Уктуса', 'Горнолыжный комплекс Уктус', 'https://uktus.ural.ski/winter/lifts/'),
  'sviyazhskie-holmy': commonsPhoto('Вид на горнолыжный комплекс "Свияжские холмы".jpg', 'Вид на горнолыжный комплекс Свияжские холмы', 'Azmanova Natalia', 'CC BY-SA 4.0'),
  'bobrovy-log': commonsPhoto('В Бобровом логу. - panoramio.jpg', 'Панорама парка Бобровый лог летом', 'Станислав Соломахин', 'CC BY 3.0'),
  habarskoe: commonsPhoto('Горнолыжный курорт в Хабарском - panoramio.jpg', 'Панорама горнолыжного комплекса Хабарское', 'Navigator-avia', 'CC BY-SA 3.0'),
  'solnechnaya-dolina': linkedPhoto(
    'https://avatars.mds.yandex.net/get-vertis-journal/4469561/Solnechnaya_Dolina_2.webp_1700205689857/orig',
    'Солнечная долина зимой', 'Журнал Яндекс Путешествий',
    'https://travel.yandex.ru/journal/termy-prirodnye-parki-i-gornolyzhnye-kurorty-gde-otdohnut-zimoy-v-chelyabinskoy-oblasti/'
  ),
  'ak-yort': linkedPhoto('https://tour102.ru/foto/19_6975_1546861725.jpg', 'Учебная зона на склоне Ак Йорт', 'Туристический портал Tour102', 'https://tour102.ru/index.php?go=ak-iort'),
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
  ),
  'o2-volgograd': linkedPhoto(
    'https://static.tildacdn.com/tild6138-6362-4934-a636-616237323662/untitled-260.JPG',
    'Лыжники на склоне центра О2', 'Центр зимнего отдыха О2', 'https://o2park.ru/'
  )
};
