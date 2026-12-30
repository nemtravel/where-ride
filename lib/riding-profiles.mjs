// Проверено 16.12.2026. nearby — программы сторонних гидов в районе катания.
export const ridingProfiles = {
  'roza-khutor': {
    highlight: "На Розе два сноупарка — The Stash в цирке Обер Хутор и парк на высоте 1400 м. Для первых трюков есть небольшие трамплины и низкие рейлы.",
    limitation: "После заката выбор сильно сужается. Длинные дневные маршруты в программу вечернего катания не входят.",
    types: ["Для начинающих","Вечернее катание","Сноупарк","Трамплины","Джиббинг"],
    nearby: [],
    sources: ["https://rosakhutor.ru/what-to-do/","https://rosakhutor.ru/what-to-do/vechernee-katanie/","https://rosakhutor.ru/what-to-do/snowpark/"]
  },
  'sheregesh': {
    highlight: "В секторе Е есть сноупарк с трамплинами. За лесным фрирайдом в Горной Шории ездят на ратраках и снегоходах, а из окрестностей посёлка организуют вылеты на вертолёте.",
    limitation: "У канатных дорог разные операторы. Если планируете менять сектора, сверьте список подъёмников в своём тарифе.",
    types: ["Для начинающих","Вечернее катание","Сноупарк","Трамплины"],
    nearby: ["Фрирайд","Кэтскиинг","Хели-ски"],
    sources: ["https://dirsheregesh.ru/about","https://www.extremecup.ru/freeridetour","https://dirsheregesh.ru/resort-objects/lifts/kreselnaia-kd-sinee-kreslo","https://shoriyaport.com/routes/heliski.html","https://dirsheregesh.ru/resort-objects/entertainments/epark","https://www.visitsheregesh.ru/live"]
  },
  'arkhyz': {
    highlight: "Для первых длинных спусков есть зелёный «Сириус». На южном склоне у выката зелёных трасс курорт оборудует сноупарк с рейлами, боксами и трамплинами.",
    limitation: "С высоты 2504 м к поляне Романтик ведут синие, красные и чёрные трассы. Новичку проще вернуться на гондоле.",
    types: ["Для начинающих","Вечернее катание","Сноупарк","Трамплины","Джиббинг"],
    nearby: [],
    sources: ["https://resort-arkhyz.ru/map/","https://t.me/s/resortarkhyz?before=6249"]
  },
  'bolshoy-vudyavr': {
    highlight: "На Айкуайвенчорре катаются с двух сторон горы. Подсветка позволяет продолжать катание даже в полярную ночь.",
    limitation: "Освещение есть только на части трасс. Для вечерней поездки проверяйте расписание именно своего склона.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: ["Фрирайд","Бэккантри","Скитур"],
    sources: ["https://bigwood.ru/about-resort/","https://bigwood.ru/working-hours/","https://www.alpindustria-tour.ru/programms/novogodnij-frirajd-v-hibinah.html","https://inski.fun/hibini"]
  },
  'elbrus': {
    highlight: "У станции «Гарабаши» спуск начинается на высоте 3847 м. Для детей на курорте есть отдельная учебная зона Saby Park.",
    limitation: "Верхнюю очередь на «Гарабаши» закрывают на подъём раньше, чем на спуск. Открытие верхних трасс ещё не означает, что можно доехать на лыжах до Азау.",
    types: ["Для начинающих"],
    nearby: ["Фрирайд","Бэккантри","Скитур"],
    sources: ["https://resort-elbrus.ru/tracks","https://resort-elbrus.ru/webcams","https://resort-elbrus.ru/news/dzqz6uq57jkb2e4ws382q8gp/otkrytie2026","https://actiongid.com/ru/listing/skitour-freeride-kochina/"]
  },
  'dombay': {
    highlight: "У Домбая есть учебный склон и лесные спуски. На сайте курорта номер 9 встречается и у учебной, и у лесной трассы. Ориентируйтесь по названию и указателям на месте.",
    limitation: "От станции на высоте 2277 м курорт предписывает спускаться в посёлок в кабине «Домбай-1». Заложите время на обратную дорогу.",
    types: ["Для начинающих"],
    nearby: [],
    sources: ["https://dombai-kd.ru/karta-trass/","https://dombai-kd.ru/trassy-kd/trassa-9-uchebnyj-sklon/"]
  },
  'manzherok': {
    highlight: "На Малой Синюхе есть длинный «Аргут» и отдельная трасса для беговых лыж. В сноупарке можно выбрать линию трамплинов или фигуры для джиббинга.",
    limitation: "Курорт указывает протяжённость на весь сезон. В начале зимы часть маршрутов может оставаться закрытой.",
    types: ["Для начинающих","Сноупарк","Беговые лыжи","Джиббинг","Трамплины"],
    nearby: [],
    sources: ["https://xn--80akcrghjp.xn--p1ai/news/v-parke-drimvud-5-dekabrya-startuet-zimnij-sezon","https://xn--80akcrghjp.xn--p1ai/","https://xn--80akcrghjp.xn--p1ai/mountains/cableways"]
  },
  'krasnaya-polyana': {
    highlight: "На Красной Поляне есть вечернее катание и парки с трамплинами, перилами и снежными фигурами. Один из парков расположен в высокогорной долине Цирк-2.",
    limitation: "Для катания в парке нужен ски-пасс. Уточните, на какой высоте открыты фигуры в день поездки. Вертолётную программу могут перенести из-за погоды.",
    types: ["Для начинающих","Сноупарк","Вечернее катание","Трамплины","Джиббинг"],
    nearby: ["Фрирайд","Хели-ски"],
    sources: ["https://krasnayapolyanaresort.ru/places/active/snowpark","https://heliski.ru/","https://shop.krasnayapolyanaresort.ru/vechernee_katanie_short"]
  },
  'gazprom-polyana': {
    highlight: "На «Лауре» можно чередовать лесные спуски с беговыми лыжами. Вечернее катание предусмотрено и на «Лауре», и на «Альпике».",
    limitation: "У курорта есть отдельные абонементы на «Лауру». Для поездок на оба склона проверьте зону действия билета.",
    types: ["Для начинающих","Вечернее катание","Беговые лыжи"],
    nearby: [],
    sources: ["https://polyanaski.ru/promo/season-skipass/","https://www.fisski.ru/trassy-rossii/gazprom-polyana/"]
  },
  'cheget': {
    highlight: "На Чегете крутые спуски и несколько очередей кресельных и бугельных подъёмников. За пределами трасс в Приэльбрусье проводят скитуры.",
    limitation: "Для первых самостоятельных спусков рельеф сложный. Ветер образует снежные карнизы, а при потеплении растёт лавинная опасность.",
    types: [],
    nearby: ["Фрирайд","Бэккантри","Скитур"],
    sources: ["https://ski2.ru/resort/cheget","https://skigu.ru/resorts/caucasus/cheget/","https://actiongid.com/ru/listing/skitour-freeride-kochina/"]
  },
  'mamison': {
    highlight: "Самая длинная трасса Мамисона, 3А, отмечена как лёгкая. Она идёт от уровня 2390 м к нижней станции.",
    limitation: "Выше, от отметки 2950 м, есть очень сложные спуски 2С и 2Е. Ориентироваться только на длину здесь рискованно.",
    types: ["Для начинающих"],
    nearby: [],
    sources: ["https://mamison-resort.ru/trails"]
  },
  'tsey': {
    highlight: "Парнокресельная дорога поднимает из леса в Цейское ущелье. Во время катания видны скалы и ледники Северной Осетии.",
    limitation: "В путеводителях расходятся сведения об учебном склоне. Если едете на первое занятие, уточните у инструктора, где оно пройдёт и есть ли там подъёмник.",
    types: [],
    nearby: [],
    sources: ["https://kavkaz.travel/articles/95","https://kavkaz.travel/resorts/9","https://travel.yandex.ru/journal/top7-gornolyzhnyh-kurortov-kavkaza-heliski-spakompleksy-i-trassy-dlya-frirayda/","https://travelbelka.ru/ekskursii/mesta/tseyskoe-uschelye/"]
  },
  'abzakovo': {
    highlight: "Наибольший перепад в Абзаково у трассы № 1, а за самым длинным спуском едут на трассу № 12. Склоны укрыты от ветра горным массивом.",
    limitation: "Большинство подъёмников бугельные. Если на доске пока неудобно подниматься стоя, заранее отметьте на схеме две кресельные дороги.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://abzakovo.com/attraction/gornolyzhnyy-tsentr-abzakovo/","https://abzak.ru/sxema-trass/","https://www.fisski.ru/trassy-rossii/abzakovo/"]
  },
  'bannoye': {
    highlight: "На Большом комплексе к длинным трассам над озером поднимаются в закрытых кабинах. На Малом устроены учебные склоны.",
    limitation: "На учебном склоне подъём буксировочный. Если в компании есть новички, договоритесь о месте встречи между двумя зонами.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://www.fisski.ru/trassy-rossii/bannoe/","https://abzak.ru/bannoe/"]
  },
  'gubakha': {
    highlight: "Помимо трасс «Каменная гряда» и «Сюрприз», здесь есть фрирайд-парк. В сноупарке предусмотрены разные линии трамплинов и фигур для новичков и опытных райдеров.",
    limitation: "Среди основных подъёмников есть бугели с поворотом. Для первого знакомства с подъёмником лучше выбрать учебный участок.",
    types: ["Для начинающих","Фрирайд","Сноупарк","Ски-кросс","Джиббинг","Трамплины"],
    nearby: [],
    sources: ["https://www.gubaha.com/Pages/p3/","https://sport-marafon.ru/article/kurort-gubakha-uralskiy-sneg-frirayd-i-posikunchiki/"]
  },
  'nechkino': {
    highlight: "В Нечкино есть четырёхместная кресельная дорога, учебный склон и три сноупарка с трамплинами и рейлами.",
    limitation: "Перепад ограничен 125 м. Для ночного катания выделены отдельные дни и тариф, проверьте расписание перед выездом.",
    types: ["Сноупарк","Джиббинг","Для начинающих","Вечернее катание","Трамплины"],
    nearby: [],
    sources: ["https://nechkino.ru/company/","https://nechkino.ru/site_ya/lp/vechervnechkino","https://nechkino.ru/company/rules/"]
  },
  'zavyalikha': {
    highlight: "Даже среди простых трасс есть длинные маршруты — «Чароит» и «Малахит». Оба подходят для отработки длинных серий поворотов.",
    limitation: "Если едете рейсовым автобусом из Челябинска, от Юрюзани до склона придётся отдельно организовать трансфер.",
    types: ["Для начинающих"],
    nearby: [],
    sources: ["https://www.sportmaster.ru/media/routes/chelyabinsk/gornolyzhnye-trassy-chelyabinsk/zavyaliha/"]
  },
  'evraziya-kusa': {
    highlight: "На первом склоне «Евразии» есть сноупарк с серией трамплинов и фигурами для джиббинга. На карте отдельно отмечены «Тропа снежного человека» и неподготовленный склон.",
    limitation: "Неподготовленный участок открывают отдельно. При нехватке снега его закрывают, даже если на соседних трассах уже катаются.",
    types: ["Для начинающих","Вечернее катание","Сноупарк","Беговые лыжи","Джиббинг","Трамплины"],
    nearby: [],
    sources: ["https://euroasia.su/sky-slopes/","https://euroasia.su/grafik-raboty-gornolyzhnyh-trass-i-sluzhby-prokata-snaryazheniya/"]
  },
  'gora-sobolinaya': {
    highlight: "На горе над Байкалом есть отдельный склон обучения и трасса «Могул». Её оставляют без обработки ратраком для опытных любителей фрирайда.",
    limitation: "Название «Пологая» может сбить с толку. Курорт относит эту трассу к средней сложности, для первого занятия лучше выбрать склон обучения.",
    types: ["Для начинающих","Фрирайд"],
    nearby: [],
    sources: ["https://baikalski.net/skating/tracks/","https://baikalski.net/razvlecheniya/"]
  },
  'gornyy-vozdukh': {
    highlight: "В Южно-Сахалинске можно попробовать «Армейку» на Большевике и «Таёжную» на горе Красной. Для первых занятий есть учебный склон с ленточным подъёмником.",
    limitation: "Курорт отдельно предупреждает об опасности заезда в лес на Красной. Состояние трасс на двух горах проверяйте раздельно.",
    types: ["Для начинающих"],
    nearby: [],
    sources: ["https://ski-gv.ru/hills/","https://ski-gv.ru/news/post/2024/","https://ski-gv.ru/about-us/tarif/","https://ski-gv.ru/news/post/2018/"]
  },
  'teletskiy': {
    highlight: "Подъём на Кокую проходит в два этапа через пересадочную площадку «МКС». С вершины видно Телецкое озеро.",
    limitation: "До вершины без пересадки не доехать. Самая высокая категория сложности в перечне курорта — красная.",
    types: ["Для начинающих"],
    nearby: [],
    sources: ["https://teletski.ru/tracks","https://www.teletski.ru/"]
  },
  'gladenkaya': {
    highlight: "На Гладенькой перепад достигает 830 м. Между участками склона есть «полка» с кафе. У курорта также есть трассы для беговых лыж.",
    limitation: "В начале сезона курорт отдельно открывает верхнюю трассу. В такие дни полный перепад может быть недоступен.",
    types: ["Беговые лыжи"],
    nearby: [],
    sources: ["https://ski-gladenkaya.ru/ski","https://ski-gladenkaya.ru/entertainments"]
  },
  'holdomi': {
    highlight: "От парнокресельного подъёмника расходятся «Чёрная стрела» и «Зелёный бульвар». У этих спусков одинаковый перепад, но на «Зелёном бульваре» путь длиннее.",
    limitation: "Курорт предлагает занятия с инструктором. Отдельный учебный склон и сноупарк отмечены на карте как проектируемые. Для первого урока уточните место встречи.",
    types: ["Вечернее катание","Для начинающих"],
    nearby: [],
    sources: ["https://holdomi.ru/glk/karta-trass","https://holdomi.ru/o-kurorte/rezhim-raboty","https://holdomi.ru/glk/instructory"]
  },
  'belokurikha': {
    highlight: "В «Благодати» для первых поворотов подойдут учебный склон и широкая «Катунь-2». У «Церковки» перепад уже 550 м.",
    limitation: "Самый длинный спуск, «Церковка», рассчитан на уверенное катание. У начинающих выбор заметно короче.",
    types: ["Для начинающих"],
    nearby: [],
    sources: ["https://blagodat22.ru/ski"]
  },
  'ohta-park': {
    highlight: "Для первых занятий у «Охта Парка» есть ленточные подъёмники и учебная карусель. Склоны освещаются вечером.",
    limitation: "Даже самый длинный спуск короче 400 м. После короткой серии поворотов пора снова на подъёмник.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://www.ohtapark.ru/services/servisy-kurorta/gornolyzhnye-trassy/"]
  },
  'zolotaya-dolina': {
    highlight: "На третьем склоне собраны рейлы, боксы и большой трамплин. Четвёртый выделен под спортивное катание с разгонной эстакадой.",
    limitation: "На четвёртом склоне самый большой перепад и сложный рельеф. Для первых попыток в парке нужны простые фигуры на третьем.",
    types: ["Для начинающих","Сноупарк","Джиббинг","Вечернее катание","Трамплины"],
    nearby: [],
    sources: ["https://zoldol.ru/gornoly-zhny-j-tsentr/sklony","https://ski.spb.ru/petersburg/korob/dolina.html"]
  },
  'vorobyovy-gory': {
    highlight: "С основного склона видны «Лужники». Для обучения есть отдельный короткий спуск, а кататься можно и вечером.",
    limitation: "Перепад не превышает 45 м. Уточните, открыт ли сноупарк для свободного катания в день визита.",
    types: ["Для начинающих","Вечернее катание","Сноупарк"],
    nearby: [],
    sources: ["https://srkvg.ru/srk-vorobevy-gory/obekty/gornolyzhnye-sklony/","https://srkvg.ru/media/novosti/vechernee-katanie-na-vorobevyh-gorah-zaryadites-energiey-i-vpechatleniyami/","https://srkvg.ru/media/novosti/svobodnoe-katanie-na-lyzhah-i-snouborde/"]
  },
  'gora-belaya': {
    highlight: "На западном склоне туристические трассы 1А и 1С отделены от спортивных 2А и 2В. Для обучения есть отдельная 2С.",
    limitation: "Часть трасс предназначена для соревнований. Перед покупкой абонемента сверьте, какие подъёмники в него входят.",
    types: ["Для начинающих","Вечернее катание","Беговые лыжи"],
    nearby: [],
    sources: ["https://www.nedoma.ru/glc/gorabelaya-shema-trass.html","https://www.gorabelaya.ru/services/zimniy-sezon/ski-pass/","https://www.gorabelaya.ru/services/"]
  },
  'kukisvumchorr': {
    highlight: "На Кукисвумчорре перепад достигает 520 м. Комплекс указывает зоны для фрирайда и отдельный учебный склон с беби-лифтом. Перед выездом уточните границы открытых зон.",
    limitation: "На основные трассы ведут три бугеля. Сноубордистам, привыкшим к кресельной дороге, придётся подниматься стоя.",
    types: ["Для начинающих","Фрирайд"],
    nearby: ["Бэккантри","Скитур"],
    sources: ["https://visitmurmansk.info/ru/places/gornolyzhnyj-kompleks-kukisvumchorr/","https://www.alpindustria-tour.ru/programms/novogodnij-frirajd-v-hibinah.html","https://inski.fun/hibini","https://kukisvumchorr.ru/prices"]
  },
  'sorochany': {
    highlight: "На широких участках Сорочан до 70 м поперёк склона. Для детей есть отдельная учебная зона с беби-лифтом.",
    limitation: "Трассы закрываются в разное время. Например, на № 9 и 10 катание заканчивается за час до закрытия курорта.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://sorochany.ru/pages/o-kurorte","https://sorochany.ru/pages/rezim-raboty"]
  },
  'kant': {
    highlight: "Самая длинная трасса «Канта» — зелёная № 6. В большом сноупарке есть фан-кросс с двумя трамплинами.",
    limitation: "По обычному ски-пассу доступны 12 из 20 склонов. Остальные нельзя автоматически включать в план свободного катания.",
    types: ["Для начинающих","Вечернее катание","Сноупарк","Трамплины","Джиббинг"],
    nearby: [],
    sources: ["https://kant-sport.ru/skislopes/","https://kant-sport.ru/news/otkryvaem-eshche-odin-sklon-/","https://kant-sport.ru/commercial/kant-presentation-winter-24-25.pdf#page=21"]
  },
  'lata-trek': {
    highlight: "В Крылатском можно чередовать спуски по «Широкому» и «Дикому» со сноупарком, где есть волны, трамплины, рейлы и боксы.",
    limitation: "Инструкторский склон доступен только на занятиях со школами комплекса. Для самостоятельного катания смотрите статус остальных склонов.",
    types: ["Для начинающих","Вечернее катание","Сноупарк","Джиббинг","Трамплины"],
    nearby: [],
    sources: ["https://spusk.ru/slopes","https://ski-moscow.ru/resorts/lata-trek/"]
  },
  'kurkino': {
    highlight: "На склоне в долине Сходни у академии есть социальные часы по вторникам и четвергам. Для них действует отдельное расписание.",
    limitation: "На учебный склон пускают только с инструктором академии. Из-за тренировок часы свободного катания могут меняться.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://mskia.mossport.ru/page/informatsiya-o-platnykh-uslugakh/","https://mskia.mossport.ru/page/sk-kurkino/"]
  },
  'novo-peredelkino': {
    highlight: "На учебном склоне работает траволатор. Здесь же, в Ново-Переделкине, проводят первенство Москвы по слоупстайлу.",
    limitation: "На учебном склоне можно кататься только с инструктором академии. Во время соревнований часы свободного катания меняются, доступ к фигурам нужно уточнять отдельно.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://mskia.mossport.ru/page/sportivnyy-kompleks-novo-peredelkino-/","https://mskia.mossport.ru/news/razdali-stil-v-distsipline-sloup-stayl-/","https://mskia.mossport.ru/page/informatsiya-o-platnykh-uslugakh/"]
  },
  'lisya-gora': {
    highlight: "В Балашихе можно постепенно перейти с ровных первых двух склонов на широкий третий или четвёртый. Школа тренируется на склонах над Пехоркой.",
    limitation: "На пятом склоне перепад превышает 95 м. Он заметно круче учебного, хотя спуск тоже короткий.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://welcome.mosreg.ru/ski/lisya-gora","https://li-ski.ru/about_school.php"]
  },
  'volen': {
    highlight: "Баллами со взрослого ски-пасса «Волена» можно оплачивать подъёмы и в соседнем «Степаново», а также прокат и занятия.",
    limitation: "У тарифов с паузой между проходами разный интервал. В «Волене» это две минуты, в «Степаново» — пять.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://volen.ru/rules-ski-pass","https://www.volen.ru/new/","https://ski-moscow.ru/resorts/volen/"]
  },
  'igora': {
    highlight: "У «Игоры» девять горнолыжных трасс. Помимо спусков на Карельском перешейке, здесь есть маршруты для беговых лыж и Ледовый дворец.",
    limitation: "Максимальный перепад — 116 м. Время работы инструкторского склона и отдельных трасс может различаться.",
    types: ["Для начинающих","Вечернее катание","Беговые лыжи"],
    nearby: [],
    sources: ["https://igora.ru/slopes/","https://igora.ru/work/","https://igora.ru/press-about-us/"]
  },
  'tuutari-park': {
    highlight: "В Туутари освещённые горнолыжные склоны соседствуют с зоной для беговых лыж. Для первых занятий есть учебный склон.",
    limitation: "Пять основных подъёмников здесь бугельные, а спуски укладываются в диапазон от 400 до 600 м.",
    types: ["Для начинающих","Вечернее катание","Беговые лыжи"],
    nearby: [],
    sources: ["https://www.tyytari.ru/upload/advertising.pdf#page=2","https://tyytari.ru/"]
  },
  'snezhny': {
    highlight: "На учебном склоне «Снежного» подъёмник бесплатный. На «Траектории» есть ски- и борд-кросс, а в экстрим-парке — джиббинговые фигуры и трамплины.",
    limitation: "«Спортивный» рассчитан на продвинутых райдеров. Для широких дуг у курорта есть более просторные склоны.",
    types: ["Для начинающих","Ски-кросс","Борд-кросс","Сноупарк","Джиббинг","Трамплины"],
    nearby: [],
    sources: ["https://snegny.ru/склоны/","https://snegny.ru/%D1%8D%D0%BA%D1%81%D1%82%D1%80%D0%B8%D0%BC-%D0%BF%D0%B0%D1%80%D0%BA/"]
  },
  'inya': {
    highlight: "Для первых поворотов подойдёт ровная трасса № 3. На основной трассе № 1 уклон меняется по ходу спуска. Самая крутая из трёх — № 2, её клуб рекомендует опытным лыжникам и сноубордистам.",
    limitation: "Подъёмники здесь бугельные. Учебную трассу могут открыть позже основной. В сильный мороз клуб закрывает склоны, поэтому перед первым занятием лучше позвонить.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://inya-club.ru/our_territory/","https://inya-club.ru/contacts/","https://inya-club.ru/price/instruktory/",
      "https://inya-club.ru/uncategorized/otkryvaem-sezon-2026-2027/","https://inya-club.ru/uncategorized/uchebnaya-trassa-otkryta/","https://inya-club.ru/"]
  },
  'klyuchi': {
    highlight: "В «Ключах» самый длинный спуск отведён новичкам. Для уверенных лыжников и сноубордистов на трассе № 9 есть два трамплина.",
    limitation: "Основные подъёмники бугельные. Вечером работает лишь часть комплекса, поэтому заранее проверьте часы южного склона.",
    types: ["Для начинающих","Вечернее катание","Трамплины"],
    nearby: [],
    sources: ["https://kluchi.neokom.ru/slopes/"]
  },
  'uktus': {
    highlight: "На Уктусе есть трасса для ски- и борд-кросса. В парке устроена линия слоупстайла с перилами и трамплинами. На Новый склон можно подняться и на кресле, и на бугеле.",
    limitation: "Самая длинная линия относится к кроссу. На учебном склоне спуск короче, а подниматься придётся на бугеле.",
    types: ["Для начинающих","Сноупарк","Ски-кросс","Борд-кросс","Джиббинг","Трамплины","Слоупстайл"],
    nearby: [],
    sources: ["https://uktus.ural.ski/winter/lifts/","https://uktus.ural.ski/winter/snowpark/"]
  },
  'volchikha': {
    highlight: "Четыре трассы Волчихи выходят на юго-запад. Помимо обычных спусков, здесь есть сноупарк и вечернее катание.",
    limitation: "Основные подъёмники тарельчатые. Для новичка на сноуборде это отдельный навык, который стоит освоить в начале дня.",
    types: ["Вечернее катание","Сноупарк"],
    nearby: [],
    sources: ["https://www.sportmaster.ru/media/routes/ekaterinburg/gornolyzhnye-trassy-ekaterinburg/gora-volchiha/","https://glader.ru/mountains/volchiha"]
  },
  'sviyazhskie-holmy': {
    highlight: "У «Свияжских холмов» есть лёгкая 1А и красная № 3. При выборе спуска смотрите и на номер, и на букву на карте.",
    limitation: "Трассы открывают по очереди. Сноупарк упомянут в старой презентации комплекса, его работу в этом сезоне подтвердить не удалось.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://sviyaga-hills.com/posters/otkrytie-lyogkoy-trassy-1a-v-sezone-2022-2023","https://sviyaga-hills.com/posters/otkrytie-trassy-no3","https://rider-skill.ru/resorts/sviyaga-hills/","https://sviyaga-hills.com/uploads/files/2022/05/19/prezentaciya-gorod-kurort-sviyazhskie-holmy-ot-28042022_1652969586.pdf#page=20"]
  },
  'bobrovy-log': {
    highlight: "С канатной дороги над Красноярском виден Енисей. Вечером здесь освещают 7 км трасс.",
    limitation: "Для вечерней поездки выбор меньше, чем днём. По общей длине трасс оценить доступный после работы маршрут не получится.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://bobrovylog.ru/","https://bobrovylog.ru/qna/vopros_01_21_25_22_13_44/"]
  },
  'divny': {
    highlight: "В Дивногорске самая длинная трасса № 4 одновременно самая лёгкая. Здесь катаются на естественном снегу и после заката.",
    limitation: "На вершину ведёт бугель. Подъёмник Б2 относится к другому оператору, его не стоит включать в расчёт по ски-пассу «Дивного».",
    types: ["Для начинающих","Вечернее катание","Беговые лыжи"],
    nearby: [],
    sources: ["https://divniy-ski.ru/gornolyizhnyij-otdyix"]
  },
  'habarskoe': {
    highlight: "У Хабарского есть отдельные камеры на Учебном, Клубном и Центральном склонах. До выезда можно посмотреть, где катаются сейчас.",
    limitation: "Склоны открывают поэтапно. В начале сезона из основных спусков порой доступна только часть, например трасса № 2.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://habarskoe.ru/info","https://habarskoe.ru/","https://habarskoe.ru/winter/46"]
  },
  'novinki': {
    highlight: "Из проката можно выйти прямо к началу учебной трассы. На «Новой», самом длинном спуске комплекса, есть волны, контруклоны и трамплины.",
    limitation: "На «Восточной» пологая первая половина переходит в более крутой и быстрый участок. Для первых спусков лучше выбрать одну из двух учебных.",
    types: ["Для начинающих","Вечернее катание","Трамплины"],
    nearby: [],
    sources: ["https://novinki-nn.ru/zimniy-otdyh"]
  },
  'solnechnaya-dolina': {
    highlight: "Под Миассом на одном курорте собраны хафпайп, ски-кросс и большой парк слоупстайла. Есть и отдельный учебный сноупарк.",
    limitation: "Хафпайп и большой парк рассчитаны на профессионалов. Даже учебный сноупарк курорт маркирует красным.",
    types: ["Для начинающих","Сноупарк","Ски-кросс","Слоупстайл","Хафпайп","Вечернее катание"],
    nearby: [],
    sources: ["https://dolina.su/sitemap/gornolyzhnye-trassy-0","https://dolina.su/node/1506"]
  },
  'ak-yort': {
    highlight: "В городской черте Уфы «Ак Йорт» выделяет три нумерованные трассы, учебную зону, сноупарк и фрирайд.",
    limitation: "На первую трассу и на вторую с третьей действуют разные тарифы подъёмников. Сначала выберите склон, затем оплачивайте время.",
    types: ["Для начинающих","Вечернее катание","Сноупарк","Фрирайд"],
    nearby: [],
    sources: ["https://akiort.ru/","https://snowrock.ru/volga/ak-yort"]
  },
  'sedmoe-nebo-lago-naki': {
    highlight: "В «Седьмом небе» на Лаго-Наки учебное катание можно совместить с прогулкой на снегоходах и катком.",
    limitation: "Комплекс указывает одну горнолыжную трассу с подъёмником. При его остановке сменить сектор не получится.",
    types: ["Для начинающих"],
    nearby: [],
    sources: ["https://lagonaki-7nebo.ru/about/","https://lagonaki-7nebo.ru/services/gornolyzhnyj-otdyh/"]
  },
  'sok-krasnaya-glinka': {
    highlight: "У «Красной Глинки» две базы со своими кассами и прокатом. Для первых спусков есть учебная трасса, в парке — трамплины, четверть трубы и боксы для скольжения.",
    limitation: "Вечером освещены шесть трасс из десяти. Если приезжаете разными машинами, заранее выберите одну базу для встречи.",
    types: ["Вечернее катание","Сноупарк","Трамплины","Для начинающих","Джиббинг"],
    nearby: [],
    sources: ["https://glksok.ru/about/"]
  },
  'krutaya-gorka': {
    highlight: "В омском парке «Адреналин» есть горка с подъёмником и несколько маршрутов для прогулок на беговых лыжах.",
    limitation: "В описаниях парка встречаются и горнолыжный склон, и горки для тюбинга. Перед поездкой уточните, работает ли подъёмник именно для лыжников и сноубордистов.",
    types: ["Беговые лыжи"],
    nearby: [],
    sources: ["https://omsk-turinfo.com/turoperatoram/routes/bez-kategorii/lyzhnye-progulki-vyhodnogo-dnya/","https://omskinform.ru/news/215559"]
  },
  'dongor': {
    highlight: "На Чернышовой горе четыре освещённых спуска, а для первых занятий выделен учебный склон с беби-лифтом.",
    limitation: "Перепад всего 40 м. Здесь удобно отрабатывать отдельные движения, но длинный непрерывный спуск не получится.",
    types: ["Для начинающих","Вечернее катание"],
    nearby: [],
    sources: ["https://glkdongor.ru/","https://domik.travel/russia/voronejskaya/zagorodnyi-otel-dongor"]
  },
  'ivan-gora': {
    highlight: "В Гамово под Пермью на трёх трассах перепад достигает 90 м. В спортивном справочнике отмечены трамплины для сноубордистов.",
    limitation: "Спортивный справочник указывает трамплины, но не показывает, подготовлены ли они сегодня. Перед вечерней поездкой уточните время отключения освещения.",
    types: ["Трамплины","Вечернее катание"],
    nearby: [],
    sources: ["https://www.rsaski.ru/sport-russia/resorts/?ELEMENT_ID=1445","https://glader.ru/mountains/ivangora"]
  },
  'o2-volgograd': {
    highlight: "В Горной Поляне лыжный склон и тюбинговая горка разделены. На месте можно взять снаряжение и воспользоваться подъёмником.",
    limitation: "Длина лыжного спуска — 200 м. На тюбинговую трассу со сноубордом или лыжами выходить запрещено.",
    types: ["Для начинающих"],
    nearby: [],
    sources: ["https://volgograd-mesta.ru/mesto/центр-зимнего-отдыха-о2/","https://o2park.ru/"]
  }
};
