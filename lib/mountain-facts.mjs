// Верхняя отметка зоны катания и максимальный перепад в метрах.
// Периоды — редакционный ориентир для катания по снегу, не расписание работы.
// Источники храним для сверки, в публичную разметку они не попадают.
export const mountainFacts = {
  'roza-khutor': {
    top: 2320, drop: 1569, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://rosakhutor.ru/skiing/trails/","https://www.fisski.ru/trassy-rossii/roza-khutor/","https://rosakhutor.ru/faq/"]
  },
  'sheregesh': {
    top: 1270, drop: 680, best: 'Декабрь — март', off: 'Июнь — октябрь',
    note: 'Перепад указан для трассы «Панорама» на горе Зелёной.',
    sources: ["https://dirsheregesh.ru/resort-objects/tracks/panorama","https://www.ski.ru/az/resort/187/","https://t-j.ru/kogda-ehat-v-sheregesh/"]
  },
  'arkhyz': {
    top: 3030, drop: 1380, best: 'Январь — март', off: 'Май — ноябрь',
    sources: ["https://www.ski.ru/az/resort/468","https://resort-arkhyz.ru/map/","https://base.garant.ru/408317357/53f89421bbdaf741eb2d1ecc4ddb4c33/"]
  },
  'bolshoy-vudyavr': {
    top: 1060, drop: 650, best: 'Март — апрель', off: 'Июнь — октябрь',
    sources: ["https://murmansk.travel/places/16","https://bigwood.ru/map/","https://sport-marafon.ru/article/luchshie-gornolyzhnye-kurorty-rossii/"]
  },
  'elbrus': {
    top: 3847, drop: 1497, best: 'Февраль — апрель', off: 'Август — октябрь',
    sources: ["https://vsnega.ru/resorts/russia/elbrus/","https://kavkaz.travel/resorts/14/elbrus","https://resort-elbrus.ru/news/119/novosti-47","https://t-travel.ru/travel/blog/elbrus-skiing/"]
  },
  'dombay': {
    top: 3200, drop: 1400, best: 'Январь — март', off: 'Май — ноябрь',
    note: 'Нижняя часть спуска зависит от снега. От станции на высоте 2 277 м в посёлок спускаются на канатной дороге.',
    sources: ["https://dombai.org/guidebook/ropeways/","https://dombai-kd.ru/oferta/","https://t-j.ru/kogda-ehat-dombai/"]
  },
  'manzherok': {
    top: 1188, drop: 805, best: 'Февраль — март', off: 'Май — октябрь',
    sources: ["https://katalka.ski/resorts/manzherok-manzherok","https://fisski.ru/trassy-rossii/manzherok/","https://gorno-altaysk.mountainman.ru/pomosch/vopros-otvet/"]
  },
  'krasnaya-polyana': {
    top: 2370, drop: 1410, best: 'Январь — март', off: 'Июнь — ноябрь',
    sources: ["https://krasnayapolyanaresort.ru/","https://www.fisski.ru/trassy-rossii/krasnaya-polyana/","https://krasnayapolyanainstructor.ru/gid-po-poezdke/kogda-sezon-pogoda/"]
  },
  'gazprom-polyana': {
    top: 2256, drop: 1706, best: 'Январь — март', off: 'Май — ноябрь',
    note: 'Полный перепад доступен на «Альпике», когда открыт спуск до отметки 550 м.',
    sources: ["https://polyanaski.ru/news/poekhali-do-550-/","https://muyo.ru/guide/kogda-otkryvaetsya-gornolyzhnyy-sezon-v-krasnoy-polyane/"]
  },
  'cheget': {
    top: 3070, drop: 970, best: 'Февраль — март', off: 'Май — октябрь',
    sources: ["https://eltur-azau.prielbrusie-ski.ru/katanie/","https://prielbrusie-ski.ru/ropeways-slopes/cheget/","https://aviamaniya.ru/cheget-sezon/"]
  },
  'mamison': {
    top: 2950, drop: 930, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://mamison-resort.ru/trails","https://sutochno.ru/sj/gornolyzhniy-kurort-mamison","https://akitrf.ru/upload/medialibrary/8d0/m2jx8qau3epazc6sjrpkt10gwlb16559.pdf#page=79"]
  },
  'tsey': {
    top: 2400, drop: 500, best: 'Январь — март', off: 'Май — октябрь',
    note: 'Высоты указаны по станциям канатной дороги.',
    sources: ["https://tseyski.ru/","https://www.turist15.ru/routes/tsey-glaciers","https://katalka.ski/resorts/tsey","https://alania.gov.ru/sites/default/files/media/documents/files/2025-05/1500202412260029_0.pdf#page=32"]
  },
  'abzakovo': {
    top: 819, drop: 320, best: 'Февраль — март', off: 'Май — октябрь',
    sources: ["https://www.ski.ru/az/resorts/resort/5","https://visit.magnitogorsk.ru/what-to-do/gornolyzhnye-tsentry/gornolyzhnyy-kurort-abzakovo/"]
  },
  'bannoye': {
    top: 943, drop: 450, best: 'Февраль — март', off: 'Май — октябрь',
    sources: ["https://visit.magnitogorsk.ru/what-to-do/gornolyzhnye-tsentry/gornolyzhnyy-kurort-bannoe/","https://travel.yandex.ru/journal/gornolyzhnyy-kurort-bannoe/"]
  },
  'gubakha': {
    top: 471, drop: 310, best: 'Февраль — март', off: 'Май — ноябрь',
    sources: ["https://vsnega.ru/resorts/russia/gubaha/","https://www.gubaha.com/Pages/p136/","https://sport-marafon.ru/article/kurort-gubakha-uralskiy-sneg-frirayd-i-posikunchiki/"]
  },
  'nechkino': {
    top: 200, drop: 125, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://topsnow.ru/nechkino.html","https://www.nechkino.ru/company/","https://visitudmurtia.org/chto-posmotret/sportivnye-obekty/kurort-aktivnogo-otdykha-nechkino/"]
  },
  'zavyalikha': {
    top: 860, drop: 430, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://www.gapc.org.ru/attachments/article/133/%D0%A1%D0%B1%D0%BE%D1%80%D0%BD%D0%B8%D0%BA_%D0%A1%D0%BB%D0%B0%D1%81%D1%82_%D1%87%D1%82_2019_%D1%82_2.pdf#page=184","https://travel.yandex.ru/journal/gornolyzhnyy-kurort-zavyaliha/"]
  },
  'evraziya-kusa': {
    top: 610, drop: 300, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://rider-skill.ru/resorts/euroasia/","https://kursdela.biz/news/2026-11-21/gornolyzhnyy-sezon-otkryt-gde-v-chelyabinskoy-oblasti-uzhe-katayutsya-na-lyzhah-i-snouborde-5736558"]
  },
  'gora-sobolinaya': {
    top: 1004, drop: 479, best: 'Февраль — март', off: 'Май — октябрь',
    sources: ["https://baikalski.net/skating/tracks/","https://vsnega.ru/resorts/russia/sobolinaya/","https://sport-marafon.ru/article/luchshie-gornolyzhnye-kurorty-rossii/"]
  },
  'gornyy-vozdukh': {
    top: 779, drop: 673, best: 'Февраль — март', off: 'Май — ноябрь',
    sources: ["https://stat.ski-gv.ru/stk-gornyiy-vozduh/","https://www.ski.ru/az/resort/369/maps","https://www.s7.ru/ru/media/blog/gornolyzhnyj-kurort-gornyj-vozduh/"]
  },
  'teletskiy': {
    top: 1386, drop: 850, best: 'Январь — март', off: 'Май — ноябрь',
    sources: ["https://www.teletski.ru/tracks","https://altai.travel/","https://travel.yandex.ru/journal/gornolyzhnyy-kurort-teleckiy/?withOpenPopup=true"]
  },
  'gladenkaya': {
    top: 1710, drop: 830, best: 'Февраль — март', off: 'Июнь — октябрь',
    sources: ["https://www.khakasia-travel.ru/node/9","https://ski-gladenkaya.ru/ski","https://khakassia.travel/tourizm/vidy-turizma/zimnij"]
  },
  'holdomi': {
    top: 853, drop: 500, best: 'Февраль — март', off: 'Май — октябрь',
    sources: ["https://regionum.ru/gornolyzhnyy-kurort-holdomi-2025-2026-tseny/","https://holdomi.ru/","https://www.sportmaster.ru/media/routes/habarovsk/gornolyzhnye-trassy-habarovsk/holdomi/"]
  },
  'belokurikha': {
    top: 801, drop: 550, best: 'Январь — февраль', off: 'Апрель — октябрь',
    note: 'Высота и перепад указаны для «Церковки».',
    sources: ["https://regionum.ru/gornolyzhnye-trassy-belokurihi-v-sezone-2026-2027/","https://altay-restart.ru/blog/gornolyizhnyij-kurort-ryadom-s-belokurixoj-2-katanie-i-otdyix-v-otele"]
  },
  'ohta-park': {
    top: 60, drop: 55, best: 'Январь — февраль', off: 'Май — октябрь',
    sources: ["https://www.ski.ru/az/resort/128/main","https://www.ohtapark.ru/services/servisy-kurorta/gornolyzhnye-trassy/","https://www.sportmaster.ru/media/routes/sankt-peterburg/gornolyzhnye-trassy-peterburg/ohta-park/"]
  },
  'zolotaya-dolina': {
    top: 128, drop: 105, best: 'Январь — март', off: 'Июнь — октябрь',
    sources: ["https://www.ski.ru/az/resort/161","https://zoldol.ru/about"]
  },
  'vorobyovy-gory': {
    top: 180, drop: 52, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://www.ski.ru/az/resorts/resort/363","https://srkvg.ru/media/novosti/osnovnoy-sklon-otkryt-dlya-svobodnogo-kataniya/","https://www.sportmaster.ru/media/routes/moscow/gornolyzhnye-trassy-moskva/vorobevy-gory/"]
  },
  'gora-belaya': {
    top: 715, drop: 255, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://travel.yandex.ru/journal/gornolyzhnyy-kompleks-gora-belaya/","https://www.gorabelaya.ru/company/perspektivy-razvitiya/"]
  },
  'kukisvumchorr': {
    top: 890, drop: 520, best: 'Март — апрель', off: 'Июнь — октябрь',
    sources: ["https://visitmurmansk.info/ru/places/gornolyzhnyj-kompleks-kukisvumchorr/","https://t-j.ru/ski-in-kirovsk/"]
  },
  'sorochany': {
    top: 225, drop: 90, best: 'Январь — март', off: 'Май — ноябрь',
    sources: ["https://welcome.mosreg.ru/stories/gornolyznyj-kurort-sorocany","https://sorochany.ru/"]
  },
  'kant': {
    top: 160, drop: 55, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://travel.yandex.ru/journal/v-moskve-startoval-gornolyzhnyy-sezon-kant-otkryl-pervye-sklony-dlya-kataniya/?withOpenPopup=true","https://aif.ru/moscow/sport/lyzhnye-trassy-v-moskve-polnyy-gid-po-lyzhnomu-sezonu-2026-2027-obnovlyaetsya"]
  },
  'lata-trek': {
    top: 173, drop: 63, best: 'Январь — февраль', off: 'Май — ноябрь',
    sources: ["https://rider-skill.ru/resorts/lata-track/","https://www.sportmaster.ru/media/routes/moscow/gornolyzhnye-trassy-moskva/lata-trek/"]
  },
  'kurkino': {
    top: 189, drop: 50, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://www.ski.ru/az/resort/370","https://www.mos.ru/upload/photobank/common/upload/Sport_Moskvi_prolozheniye.pdf#page=51","https://rider-skill.ru/resorts/kurkino/"]
  },
  'novo-peredelkino': {
    top: 194, drop: 50, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://www.ski.ru/az/resort/153","https://freestyle.mossport.ru/files/getFile.php?extension=pdf&file=a75b13a50107b8afe759955305dd0346&title=%D0%9F%D1%80%D0%BE%D1%82%D0%BE%D0%BA%D0%BE%D0%BB+%D1%81%D0%BE%D1%80%D0%B5%D0%B2%D0%BD%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D1%8F+81855+08.03.2024+-+08.03.2024+%D0%9A%D1%83%D0%B1%D0%BE%D0%BA+%D1%81%D0%BF%D0%BE%D1%80%D1%82%D0%B8%D0%B2%D0%BD%D0%BE%D0%B9+%D1%88%D0%BA%D0%BE%D0%BB%D1%8B+%C2%AB%D0%A5%D0%BE%D0%BB%D0%BE%D0%B4%D0%BD%D1%8B%D0%B5+%D0%B8%D0%B3%D1%80%D1%8B%C2%BB%2C+1+%D1%8D%D1%82%D0%B0%D0%BF#page=2","https://sport-marafon.ru/article/gornolyzhnye-sklony-moskvy-i-podmoskovya-putevoditel/?__cf_chl_rt_tk=1mvr.w2wSgl4QCN.T6hfbDjDLWWULZfdxCaxxj9e5KE-1704220057-0-gaNycGzNEbs"]
  },
  'lisya-gora': {
    top: 170, drop: 95, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://www.ski.ru/az/resort/391","https://welcome.mosreg.ru/ski/lisya-gora"]
  },
  'volen': {
    top: 170, drop: 60, best: 'Январь — февраль', off: 'Май — ноябрь',
    sources: ["https://www.ski.ru/az/resort/149/","https://www.volen.ru/blog/novosti/vse-o-gornolyzhnyh-kurortah-podmoskovya-volen-stepanovo-kant-i-drugie-mesta-dlya-otdyha-na-sklonah/","https://www.volen.ru/blog/stati/gde-katatsya-na-lyzhah-v-moskve/"]
  },
  'igora': {
    top: 182, drop: 116, best: 'Январь — март', off: 'Май — ноябрь',
    sources: ["https://www.ski.ru/az/resort/337/","https://igora.ru/slopes/","https://www.sportmaster.ru/media/routes/sankt-peterburg/gornolyzhnye-trassy-peterburg/igora/"]
  },
  'tuutari-park': {
    top: 170, drop: 60, best: 'Январь — февраль', off: 'Апрель — октябрь',
    sources: ["https://www.ski.ru/az/resorts/resort/277","https://tuutari.ru/faq","https://tuutari.ru/"]
  },
  'snezhny': {
    top: 125, drop: 120, best: 'Январь — март', off: 'Май — ноябрь',
    sources: ["https://www.ski.ru/az/resort/120","https://snegny.ru/%D1%81%D0%BA%D0%BB%D0%BE%D0%BD%D1%8B/","https://www.sportmaster.ru/media/routes/sankt-peterburg/gornolyzhnye-trassy-peterburg/snezhnyj/"]
  },
  'inya': {
    top: 291, drop: 100, best: 'Февраль — март', off: 'Май — октябрь',
    sources: ["https://rider-skill.ru/resorts/inya/","https://inya-club.ru/our_territory/","https://www.sportmaster.ru/media/routes/novosibirsk/gornolyzhnye-trassy-novosibirsk/inya/"]
  },
  'klyuchi': {
    top: 290, drop: 70, best: 'Февраль — март', off: 'Май — октябрь',
    sources: ["https://rider-skill.ru/resorts/kluchi/","https://kluchi.neokom.ru/","https://moy-region.ru/guides/gornolyzhnye-kurorty-novosibirskoy-oblasti"]
  },
  'uktus': {
    top: 334, drop: 100, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://vsnega.ru/resorts/russia/uktus/","https://uktus.ural.ski/winter/lifts/","https://www.sportmaster.ru/media/routes/ekaterinburg/gornolyzhnye-trassy-ekaterinburg/uktus/"]
  },
  'volchikha': {
    top: 526, drop: 200, best: 'Январь — март', off: 'Апрель — октябрь',
    sources: ["https://www.ski.ru/az/resort/327","https://www.sportmaster.ru/media/routes/ekaterinburg/gornolyzhnye-trassy-ekaterinburg/gora-volchiha/"]
  },
  'sviyazhskie-holmy': {
    top: 193, drop: 165, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://www.ski.ru/az/resort/378","https://kazan.travel/projects/razvlecheniya/vsesezonnyy-gorod-kurort-sviyazhskie-kholmy/","https://www.sportmaster.ru/media/routes/kazan/gornolyzhnye-trassy-kazan/sviyazhskie-holmy/"]
  },
  'bobrovy-log': {
    top: 517, drop: 350, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://rider-skill.ru/resorts/bobrovy-log/","https://sport-marafon.ru/article/luchshie-gornolyzhnye-kurorty-rossii/"]
  },
  'divny': {
    top: 607, drop: 270, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://katalka.ski/resorts/divnyy-divnyi","https://divniy-ski.ru/gornolyizhnyij-otdyix","https://www.tourister.ru/world/europe/russia/city/divnogorsk/snow/39038"]
  },
  'habarskoe': {
    top: 175, drop: 120, best: 'Январь — февраль', off: 'Май — ноябрь',
    sources: ["https://www.ski.ru/az/resort/322/","https://habarskoe.ru/info/about","https://www.sportmaster.ru/media/routes/nizhnij-novgorod/gornolyzhnye-trassy-nizhnij/habarskoe/"]
  },
  'novinki': {
    top: 158, drop: 100, best: 'Январь — февраль', off: 'Май — ноябрь',
    sources: ["https://www.ski.ru/az/resort/522","https://vsnega.ru/resorts/russia/novinki/","https://pravda-nn.ru/news/lyzhnyj-sezon-startoval-v-nizhnem-novgorode/"]
  },
  'solnechnaya-dolina': {
    top: 570, drop: 230, best: 'Январь — март', off: 'Май — октябрь',
    sources: ["https://www.ski.ru/az/resort/256","https://www.sportmaster.ru/media/routes/chelyabinsk/gornolyzhnye-trassy-chelyabinsk/solnechnaya-dolina/"]
  },
  'ak-yort': {
    top: 173, drop: 80, best: 'Январь — февраль', off: 'Май — ноябрь',
    sources: ["https://www.ski.ru/az/resort/488","https://visit-bashkortostan.ru/gornolyzhnyy-kompleks-ak-yort-2/","https://www.uralresort.ru/ski/ufa/ufa_194.html"]
  },
  'sedmoe-nebo-lago-naki': {
    top: null, drop: null, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    note: 'Учебный склон находится в районе отметок 1 700–1 750 м. Точные отметки старта и финиша не опубликованы.',
    sources: ["https://otdyh-v-adygee.ru/guide/sneg-na-lago-naki","https://lagonaki-7nebo.ru/services/gornolyzhnyj-otdyh/"]
  },
  'sok-krasnaya-glinka': {
    top: 240, drop: 170, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://vsnega.ru/resorts/russia/krasnaya_glinka/","https://www.sportmaster.ru/media/routes/samara/gornolyzhnye-trassy-samara/sok/"]
  },
  'krutaya-gorka': {
    top: 160, drop: 40, best: 'Январь — февраль', off: 'Май — ноябрь',
    sources: ["https://vsnega.ru/resorts/russia/millenium/","https://rider-skill.ru/region/omsk/"]
  },
  'dongor': {
    top: 115, drop: 40, best: 'Январь — февраль', off: 'Апрель — ноябрь',
    sources: ["https://rider-skill.ru/resorts/dongor/","https://glkdongor.ru/"]
  },
  'ivan-gora': {
    top: 323, drop: 90, best: 'Январь — март', off: 'Апрель — октябрь',
    sources: ["https://topsnow.ru/ivan-gora.html","https://www.rsaski.ru/sport-russia/resorts/?ELEMENT_ID=1445","https://glader.ru/mountains/ivangora"]
  },
  'o2-volgograd': {
    top: null, drop: null, best: 'Январь — февраль', off: 'Март — ноябрь',
    note: 'Перед поездкой уточните, открыт ли лыжный склон. В оттепель сезон может быть короче.',
    sources: ["https://o2park.ru/"]
  },
};
