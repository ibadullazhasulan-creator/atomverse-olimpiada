// Atomverse — қолданба логикасы (лендинг, кіру, оқушы кабинеті, админ панелі)
{
const CFG = window.AV_CONFIG;
const TRACKS = [
  { id: 'c7', t: { kk: 'Химия 7', ru: 'Химия 7' }, mods: window.AV_COURSE7 || [], mock: 'mock7' },
  { id: 'base', t: { kk: 'Химия 8', ru: 'Химия 8' }, mods: window.AV_COURSE, mock: 'mock' },
  { id: 'c9', t: { kk: 'Химия 9', ru: 'Химия 9' }, mods: window.AV_COURSE9 || [], mock: 'mock9', ol: 9 },
  { id: 'c10', t: { kk: 'Химия 10', ru: 'Химия 10' }, mods: [], ol: 10, olOnly: true },
  { id: 'c11', t: { kk: 'Химия 11', ru: 'Химия 11' }, mods: [], ol: 11, olOnly: true },
  { id: 'b7', t: { kk: 'Биология 7', ru: 'Биология 7' }, mods: [], bio: true },
  { id: 'b8', t: { kk: 'Биология 8', ru: 'Биология 8' }, mods: [], bio: true }
].filter((tr) => tr.mods.length || (tr.bio && window.AV_BIO && window.AV_BIO[tr.id]) || (tr.olOnly && window.AV_OLYMP && window.AV_OLYMP[tr.id]));
const OL = window.AV_OLYMP || {};
const olKey = (g, v, k) => `ol${g}-${v}-${k}`;
const olParse = (key) => { const m = /^ol(9|10|11)-(\d+)-(\d)$/.exec(key || ''); return m ? { g: +m[1], v: +m[2], k: +m[3], track: { 9: 'c9', 10: 'c10', 11: 'c11' }[m[1]] } : null; };
const hasVar = (tr) => !tr.olOnly;
const ALL = TRACKS.flatMap((tr) => tr.mods);
const DEF = TRACKS.find((x) => x.id === 'base') || TRACKS[0];
let TK = DEF.id, C = DEF.mods;
const curTrack = () => TRACKS.find((tr) => tr.id === TK) || DEF;
function pickTrack() { const mine = myTracks(), sv = LS.get('av_trk', null); if (mine.some((x) => x.id === sv)) return setTrack(sv); if (mine.length === 1) return setTrack(mine[0].id); const g = (S.student && String(S.student.grade || '').match(/\d+/)) || []; setTrack(g[0] === '7' ? 'c7' : g[0] === '9' ? 'c9' : DEF.id); }
function setTrack(id) { const tr = TRACKS.find((x) => x.id === id) || DEF; TK = tr.id; C = tr.mods; }
const VAR = window.AV_VARIANTS;
const varOf = (key) => VAR ? VAR.parse(key) : null;
const trackOfKey = (key) => { const po = olParse(key); if (po) return TRACKS.find((tr) => tr.id === po.track) || DEF; const pv = varOf(key); if (pv) return TRACKS.find((tr) => tr.id === pv.track) || DEF; return TRACKS.find((tr) => tr.mock === key || tr.mods.some((m) => m.id === key)) || DEF; };
const keyTitle = (key) => { const po = olParse(key); if (po) return t('olShort') + ' · ' + L(trackOfKey(key).t) + ' · ' + t('varN') + ' ' + po.v + ' · №' + po.k + ' ' + ((OL[po.track] || {}).titles || [])[po.v - 1]?.[po.k - 1]; const pv = varOf(key); if (pv) return t('varN') + ' ' + pv.v + ' · ' + L(trackOfKey(key).t); if (isMock(key)) return t('mockT') + ' · ' + L(trackOfKey(key).t); const m = ALL.find((x) => x.id === key); return m ? L(m.t) : key; };
const isMock = (key) => TRACKS.some((tr) => tr.mock === key);
// Пакет: 'all' — барлық сыныптар, әйтпесе бір сыныптың id-і (c7 / base / c9)
const PKG_IDS = ['c7', 'base', 'c9', 'c10', 'c11', 'b7', 'b8', 'all'];
const pkgOf = (s) => (s && PKG_IDS.includes(s.pkg)) ? s.pkg : 'all';
const myTracks = () => { const p = pkgOf(S.student); return p === 'all' ? TRACKS : TRACKS.filter((tr) => tr.id === p); };
const pkgPrice = (p) => p === 'all' ? CFG.prices.all : CFG.prices.one;
const pkgLabel = (p) => p === 'all' ? t('pkgAll') : t('pkgOne') + ': ' + L((TRACKS.find((x) => x.id === p) || {}).t || '');
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };

// ---------------- Тілдер ----------------
const TX = {
  kk: {
    kick: 'Химия және биология олимпиадасына дайындық', lead: 'Химия 7–9: теория, шешуі бар есептер, сынақ олимпиада. Биология 7–8: қалалық кезеңге 10 нұсқа тест. Бәрі бір платформада.',
    ctaIn: 'Курсқа кіру', ctaPrice: 'Пакеттер мен бағасы', pillA: '1 сынып —', pillB: '· барлық сыныптар —', pillC: '· шексіз доступ', scroll: 'Төмен қарай',
    aboutH: 'Олимпиадаға жүйелі дайындық', aboutP: 'Atomverse — оқушы өз қарқынымен оқитын, нәтижесін бірден көретін заманауи онлайн курс.',
    f1h: 'Қысқа да нақты теория', f1p: 'Әр модульде олимпиадаға қажетті негізгі ережелер мен формулалар.',
    f2h: 'Шешуі бар есептер', f2p: 'Әр жауаптан кейін дұрыс шешу жолы бірден көрсетіледі.',
    f3h: 'Сынақ олимпиада', f3p: 'Барлық тақырыптан аралас сұрақтар, таймермен — нағыз олимпиададағыдай.',
    f4h: 'Прогресс және 2 тіл', f4p: 'Нәтижелер сақталады; курсты қазақша немесе орысша оқуға болады.',
    progH: 'Курс бағдарламасы', progP: '3 сынып, 18 модуль: «Химия 7», «Химия 8» және «Химия 9». Әр модульде теория мен олимпиада деңгейіндегі тапсырмалар.',
    priceH: 'Пакеттер', priceP: 'Бір рет төлейсіз — таңдаған сыныптарыңыз сізде мерзімсіз қалады. Төлем WhatsApp арқылы.', p1Kick: '1 сынып', p1H: 'Бір сыныпқа шексіз доступ', p11: 'Таңдаған 1 сынып: Химия 7–11 немесе Биология 7, 8', p12: 'Химия 9–11: 50 олимпиада есебі шешімімен + қатемен жұмыс', p13: 'Химия 7–9 және Биология: 10 нұсқа тест', p1Msg: 'Сәлеметсіз бе! Atomverse курсының «1 сынып» пакетін (5 000 ₸) сатып алғым келеді. Сынып: ', paKick: 'Барлық сыныптар', paH: 'Химия 7–11 + Биология 7–8', pa1: 'Химия 9–11: 150 олимпиада есебі шешімімен және қатемен жұмыс', pa2: 'Химия 7–9: 18 модуль, 30 нұсқа тест, сынақ олимпиада', pa3: 'Биология 7, 8: 20 нұсқа тест (30 сұрақтан)', paMsg: 'Сәлеметсіз бе! Atomverse курсының «Барлық сыныптар» пакетін (10 000 ₸) сатып алғым келеді.', bestTag: 'Тиімді', payWa: 'WhatsApp арқылы төлеу', pkgOne: '1 сынып', pkgAll: 'Барлық сыныптар', haveH: 'Логиныңыз бар ма?', haveP: 'Төлем жасалған соң админ сізге логин мен құпия сөз береді.', unlim: 'Шексіз доступ', once: 'бір рет төлем · мерзімі шектелмейді',
    inc1: '18 модуль: «Химия 7», «Химия 8», «Химия 9»', inc2: 'Шешуі бар олимпиада есептері', inc3: 'Таймерлі сынақ олимпиада', inc4: 'Жеке кабинет және прогресс', inc5: 'Қазақ және орыс тілдері',
    buyWa: 'WhatsApp арқылы жазылу', buyNo: 'Жазылу үшін мұғаліміңізге хабарласыңыз', haveLogin: 'Логиным бар — кіру',
    howH: 'Қалай қосылуға болады?', s1h: 'Пакетті таңдаңыз', s1p: '«WhatsApp арқылы төлеу» батырмасын басыңыз — хабарлама өзі толтырылады.', s2h: 'Төлем жасаңыз', s2p: '1 сынып — 5 000 ₸, барлық сыныптар — 10 000 ₸. Бір рет қана.', s3h: 'Логин мен құпия сөз алыңыз', s3p: 'Админ сізді жүйеге қосады, сосын кабинетке кіресіз.',
    foot: 'Химия олимпиадасына дайындық платформасы', cpy1: '© 2026 ATOMVERSE. Авторы — Нұрділлаева Роза Өтемұратқызы.', cpy2: 'Авторлық құқық куәлігі № 82171, 27.11.2026 ж. Барлық құқықтар қорғалған.', cpy3: 'Қазақстан Республикасының авторлық құқықпен қорғалатын объектілерге құқықтардың мемлекеттік тізіліміне енгізілген.', cpy4: 'Куәлік № 82171, 27.11.2026 ж.',
    loginKick: 'Atomverse', loginH: 'Жүйеге кіру', setupHint: 'Алғашқы кіру: админ құпия сөзін өзіңіз ойлап табыңыз (кемінде 8 таңба). Ол базада шифрланып сақталады.', adminPass2: 'Құпия сөзді қайталаңыз', ePass8: 'Құпия сөз кемінде 8 таңба болсын.', ePassMatch: 'Құпия сөздер сәйкес емес.', tabStudent: 'Оқушы', tabAdmin: 'Админ', login: 'Логин', password: 'Құпия сөз', adminPass: 'Админ құпия сөзі', enter: 'Кіру',
    loginHint: 'Логин мен құпия сөзді курс админі береді.', errEmpty: 'Логин мен құпия сөзді жазыңыз.', errCred: 'Логин немесе құпия сөз қате.', errBlocked: 'Доступ уақытша жабылған. Админге хабарласыңыз.', errAdmin: 'Құпия сөз қате.', errNet: 'Байланыс қатесі. Қайта көріңіз.', errSetup: 'Деректер қоры әлі қосылмаған.',
    hdrLogin: 'Кіру', hdrCab: 'Кабинет', hdrAdmin: 'Админ панель', logout: 'Шығу',
    hi: 'Сәлем', cabSub: 'Модульді таңдаңыз: алдымен теорияны оқып, сосын тапсырмаларды шығарыңыз.', access: 'Шексіз доступ',
    stDone: 'аяқталған модуль', stAvg: 'орташа нәтиже', stBest: 'сынақ олимпиада', tasks: 'тапсырма', start: 'Бастау', again: 'Қайта', newb: 'жаңа',
    mockT: 'Сынақ олимпиада', mockShort: 'сынақ', fTarif: 'Тариф', fTrk: 'Сынып / пән', studN: 'оқушы', olShort: 'Олимпиада', olH: 'Олимпиада есептері', olP: 'Аудандық кезеңге дайындық: 10 нұсқа, әрқайсысында 5 есеп. Есепті дәптерге шығарып, шешімін ашып тексеріңіз.', olProb: 'есеп', olShow: 'Шешімін көрсету', olHide: 'Шешімін жасыру', olSol: 'ШЕШІМІ', olAsk: 'Шешіммен салыстырыңыз. Нәтижеңіз қандай?', olOk: 'Толық шығардым', olPart: 'Жартылай', olNo: 'Шығара алмадым', olSavedOk: 'Сақталды. Жарайсыз!', olSavedErr: 'Сақталды. Бұл есеп «Қатемен жұмыс» бөліміне түсті.', olRef: 'Анықтамалық: тұрақтылар мен периодтық кесте', olHow: 'Алдымен есепті өзіңіз шығарыңыз (ұсынылатын уақыт — бір нұсқаға 3 сағат). Сосын шешімін ашып, нәтижеңізді белгілеңіз. Суретті басса, үлкейіп ашылады.', errH: 'Қатемен жұмыс', errP: 'Қайта шығаратын есеп: {n}', errNone: 'Қате кеткен есеп жоқ. Есептерді шығарып, нәтижесін белгілеңіз.', errFixed: 'түзетілгені: {n}', errHow: 'Мұнда «Жартылай» немесе «Шығара алмадым» деп белгіленген есептер жиналады. Шешімге қарамай қайта шығарып көріңіз, сосын шешімін ашып, нәтижеңізді қайта белгілеңіз. Толық шығарсаңыз, есеп «Түзетілгендер» тізіміне өтеді.', errEmpty: 'Қатемен жұмыс тізімі бос. Жарайсыз!', errDoneH: 'Түзетілгендер', cabSubO: 'Олимпиада есептерін шығарып, шешіммен салыстырыңыз. Қате кеткендері «Қатемен жұмыс» бөлімінде жиналады.', stOlDone: 'есеп тексерілді', stOlOk: 'толық шығарылды', stOlErr: 'қатемен жұмыста', olModH: 'Олимпиада есептері · 10 нұсқа', olModP: 'Республикалық олимпиаданың аудандық кезеңіне дайындық: 50 есеп, әрқайсысының толық шешімі және «Қатемен жұмыс».', varH: 'Тест нұсқалары', varP: '10 нұсқа · әрқайсысы {n} сұрақ · {m} минут. Жауаптар мен шешулер тест соңында ашылады.', varN: 'Нұсқа', varPb: '10 нұсқа · әрқайсысы {n} сұрақ · {m} минут · ең жоғары {p} балл (1–15: 1 балл, 16–25: 2 балл, 26–30: 3 балл).', pts: 'балл', stVar: 'нұсқа тапсырылды', stBestV: 'ең жақсы нұсқа', cabSubB: 'Нұсқаны таңдап, тестті тапсырыңыз. Жауаптар мен шешулер соңында ашылады.', bioModH: '10 нұсқа тест · 30 сұрақтан', bioModP: 'Қалалық/аудандық кезеңге дайындық: үш деңгей, 50 балл, 60 минут, жауап кілті мен шешулер.', varShort: 'нұсқа', prev: 'Артқа', finishQ: 'Тестті аяқтау керек пе?', unans: 'Жауап берілмеген сұрақ: {n}. Олар қате деп есептеледі.', cont: 'Жалғастыру', review: 'Жауаптарды талдау', yourAnsMe: 'Сенің жауабың', answers: 'Жауаптар', attH: 'Тапсырған тесттері мен жауаптары', noAtt: 'Әзірге тест тапсырмаған.', yourAns: 'Оқушы жауабы', correctAns: 'Дұрыс жауап', noAns: 'жауап берілмеген', spent: 'уақыты', mockD: 'Осы бөлімнің барлық модулінен 12 аралас сұрақ · 15 минут. Нағыз олимпиададағыдай уақытпен жұмыс жасаңыз.',
    back: '← Артқа', theory: 'Теория', startQuiz: 'Тапсырмаларды бастау', q: 'Сұрақ', check: 'Тексеру', next: 'Келесі →', finish: 'Аяқтау', right: 'Дұрыс!', wrong: 'Қате.', sol: 'Шешуі:',
    resH: 'Нәтиже', resGreat: 'Керемет! Олимпиадаға дайынсыз.', resGood: 'Жақсы! Қателерді қайталап шығыңыз.', resLow: 'Теорияны қайта оқып, тағы бір рет көріңіз.', toCab: 'Кабинетке', retry: 'Қайта тапсыру', timeUp: 'Уақыт бітті!', best: 'үздік',
    admH: 'Админ панель', admSub: 'Оқушыларды қосу, доступты басқару және прогрессті бақылау.',
    aTotal: 'барлық оқушы', aActive: 'белсенді', aPaid: 'төлеген', aSum: 'түсім', add: '+ Оқушы қосу', search: 'Іздеу: аты, логин, сынып…',
    cName: 'Оқушы', cLogin: 'Логин', cPay: 'Төлем', cProg: 'Прогресс', cSeen: 'Соңғы кіру', cAct: '',
    paid: 'Төледі', unpaid: 'Төлемеген', blocked: 'Жабық', never: 'кірмеген', edit: 'Өзгерту', block: 'Жабу', unblock: 'Ашу', del: 'Жою',
    fName: 'Аты-жөні', fGrade: 'Сынып', fPhone: 'Телефон', fLogin: 'Логин (латынша)', fPass: 'Құпия сөз', fPassKeep: 'Жаңа құпия сөз (бос қалса — өзгермейді)', gen: 'Генерациялау', fPaid: 'Төлем жасалды', fPkg: 'Пакет', fActive: 'Доступ ашық', fNote: 'Ескертпе',
    save: 'Сақтау', cancel: 'Болдырмау', addH: 'Жаңа оқушы', editH: 'Оқушыны өзгерту', saved: 'Сақталды', credH: 'Оқушыға жіберіңіз:', copy: 'Көшіру', copied: 'Көшірілді', close: 'Жабу',
    delH: 'Оқушыны жою керек пе?', delP: 'Оқушы мен оның прогресі толық өшіріледі. Бұл әрекетті қайтару мүмкін емес.',
    eLogin: 'Логин: 3–32 латын әрпі, сан, . _ -', eName: 'Аты-жөнін жазыңыз.', ePass: 'Құпия сөз кемінде 4 таңба.', eExists: 'Бұл логин бос емес.', empty: 'Әзірге оқушы жоқ. «Оқушы қосу» батырмасын басыңыз.', noFound: 'Ештеңе табылмады.',
    credText: 'Atomverse курсына қош келдіңіз!\nСайт: {url}\nЛогин: {login}\nҚұпия сөз: {pass}',
    demo: 'Демо режим: деректер тек осы браузерде сақталады. Админ құпия сөзі — admin. Нағыз жұмыс үшін сайтты Vercel-ге жариялаңыз.', setup: 'Деректер қоры әлі қосылмаған: Vercel-де Storage → Upstash for Redis қосыңыз.',
    of: '/', min: 'мин'
  },
  ru: {
    kick: 'Подготовка к олимпиадам по химии и биологии', lead: 'Химия 7–9: теория, задачи с решениями, пробная олимпиада. Биология 7–8: 10 вариантов тестов к городскому этапу. Всё на одной платформе.',
    ctaIn: 'Войти в курс', ctaPrice: 'Пакеты и цены', pillA: '1 класс —', pillB: '· все классы —', pillC: '· безлимитный доступ', scroll: 'Листайте вниз',
    aboutH: 'Системная подготовка к олимпиаде', aboutP: 'Atomverse — современный онлайн-курс, где ученик занимается в своём темпе и сразу видит результат.',
    f1h: 'Краткая и точная теория', f1p: 'В каждом модуле — ключевые правила и формулы для олимпиады.',
    f2h: 'Задачи с решениями', f2p: 'После каждого ответа сразу показывается правильный ход решения.',
    f3h: 'Пробная олимпиада', f3p: 'Смешанные вопросы по всем темам с таймером — как на настоящей олимпиаде.',
    f4h: 'Прогресс и 2 языка', f4p: 'Результаты сохраняются; курс можно проходить на казахском или русском.',
    progH: 'Программа курса', progP: '3 класса, 18 модулей: «Химия 7», «Химия 8» и «Химия 9». В каждом модуле — теория и задания олимпиадного уровня.',
    priceH: 'Пакеты', priceP: 'Платите один раз — выбранные классы остаются у вас без ограничения срока. Оплата через WhatsApp.', p1Kick: '1 класс', p1H: 'Безлимитный доступ к одному классу', p11: 'Один класс на выбор: Химия 7–11 или Биология 7, 8', p12: 'Химия 9–11: 50 олимпиадных задач с решениями + работа над ошибками', p13: 'Химия 7–9 и Биология: 10 вариантов тестов', p1Msg: 'Здравствуйте! Хочу купить пакет «1 класс» курса Atomverse (5 000 ₸). Класс: ', paKick: 'Все классы', paH: 'Химия 7–11 + Биология 7–8', pa1: 'Химия 9–11: 150 олимпиадных задач с решениями и работа над ошибками', pa2: 'Химия 7–9: 18 модулей, 30 вариантов тестов, пробная олимпиада', pa3: 'Биология 7, 8: 20 вариантов тестов (по 30 вопросов)', paMsg: 'Здравствуйте! Хочу купить пакет «Все классы» курса Atomverse (10 000 ₸).', bestTag: 'Выгодно', payWa: 'Оплатить через WhatsApp', pkgOne: '1 класс', pkgAll: 'Все классы', haveH: 'Есть логин?', haveP: 'После оплаты администратор выдаст вам логин и пароль.', unlim: 'Безлимитный доступ', once: 'разовая оплата · без ограничения срока',
    inc1: '18 модулей: «Химия 7», «Химия 8», «Химия 9»', inc2: 'Олимпиадные задачи с решениями', inc3: 'Пробная олимпиада с таймером', inc4: 'Личный кабинет и прогресс', inc5: 'Казахский и русский языки',
    buyWa: 'Записаться через WhatsApp', buyNo: 'Для записи обратитесь к своему учителю', haveLogin: 'У меня есть логин — войти',
    howH: 'Как подключиться?', s1h: 'Выберите пакет', s1p: 'Нажмите «Оплатить через WhatsApp» — сообщение заполнится само.', s2h: 'Оплатите', s2p: '1 класс — 5 000 ₸, все классы — 10 000 ₸. Один раз.', s3h: 'Получите логин и пароль', s3p: 'Админ добавит вас в систему, и вы войдёте в кабинет.',
    foot: 'Платформа подготовки к олимпиаде по химии', cpy1: '© 2026 ATOMVERSE. Автор — Нұрділлаева Роза Өтемұратқызы.', cpy2: 'Свидетельство об авторском праве № 82171 от 27.11.2026 г. Все права защищены.', cpy3: 'Внесено в Государственный реестр прав на объекты, охраняемые авторским правом, Республики Казахстан.', cpy4: 'Свидетельство № 82171 от 27.11.2026 г.',
    loginKick: 'Atomverse', loginH: 'Вход в систему', setupHint: 'Первый вход: придумайте пароль администратора (минимум 8 символов). Он хранится в базе в зашифрованном виде.', adminPass2: 'Повторите пароль', ePass8: 'Пароль должен быть не короче 8 символов.', ePassMatch: 'Пароли не совпадают.', tabStudent: 'Ученик', tabAdmin: 'Админ', login: 'Логин', password: 'Пароль', adminPass: 'Пароль администратора', enter: 'Войти',
    loginHint: 'Логин и пароль выдаёт администратор курса.', errEmpty: 'Введите логин и пароль.', errCred: 'Неверный логин или пароль.', errBlocked: 'Доступ временно закрыт. Обратитесь к админу.', errAdmin: 'Неверный пароль.', errNet: 'Ошибка соединения. Попробуйте ещё раз.', errSetup: 'Сервер ещё не настроен (база данных не подключена).',
    hdrLogin: 'Войти', hdrCab: 'Кабинет', hdrAdmin: 'Админ-панель', logout: 'Выйти',
    hi: 'Привет', cabSub: 'Выберите модуль: сначала прочитайте теорию, затем решайте задания.', access: 'Безлимитный доступ',
    stDone: 'модулей пройдено', stAvg: 'средний результат', stBest: 'пробная олимпиада', tasks: 'заданий', start: 'Начать', again: 'Заново', newb: 'новый',
    mockT: 'Пробная олимпиада', mockShort: 'проба', fTarif: 'Тариф', fTrk: 'Класс / предмет', studN: 'уч.', olShort: 'Олимпиада', olH: 'Олимпиадные задачи', olP: 'Подготовка к районному этапу: 10 вариантов по 5 задач. Решите задачу в тетради, затем откройте решение и проверьте себя. Задачи на казахском языке.', olProb: 'задача', olShow: 'Показать решение', olHide: 'Скрыть решение', olSol: 'РЕШЕНИЕ', olAsk: 'Сравните с решением. Каков ваш результат?', olOk: 'Решил полностью', olPart: 'Частично', olNo: 'Не решил', olSavedOk: 'Сохранено. Отлично!', olSavedErr: 'Сохранено. Задача попала в «Работу над ошибками».', olRef: 'Справочные данные: константы и периодическая таблица', olHow: 'Сначала решите задачу сами (рекомендуемое время — 3 часа на вариант). Затем откройте решение и отметьте результат. Нажмите на картинку, чтобы увеличить.', errH: 'Работа над ошибками', errP: 'Задач для повторного решения: {n}', errNone: 'Ошибок нет. Решайте задачи и отмечайте результат.', errFixed: 'исправлено: {n}', errHow: 'Здесь собраны задачи, отмеченные как «Частично» или «Не решил». Решите их снова, не глядя в решение, затем откройте решение и отметьте результат заново. Если решили полностью, задача перейдёт в «Исправленные».', errEmpty: 'Список работы над ошибками пуст. Отлично!', errDoneH: 'Исправленные', cabSubO: 'Решайте олимпиадные задачи и сверяйте с решением. Ошибки собираются в разделе «Работа над ошибками».', stOlDone: 'задач проверено', stOlOk: 'решено полностью', stOlErr: 'в работе над ошибками', olModH: 'Олимпиадные задачи · 10 вариантов', olModP: 'Подготовка к районному этапу республиканской олимпиады: 50 задач с полными решениями и «Работа над ошибками» (на казахском языке).', varH: 'Варианты тестов', varP: '10 вариантов · по {n} вопросов · {m} минут. Ответы и решения открываются в конце теста.', varN: 'Вариант', varPb: '10 вариантов · по {n} вопросов · {m} минут · максимум {p} баллов (1–15: 1 балл, 16–25: 2 балла, 26–30: 3 балла).', pts: 'б.', stVar: 'вариантов пройдено', stBestV: 'лучший вариант', cabSubB: 'Выберите вариант и пройдите тест. Ответы и решения откроются в конце.', bioModH: '10 вариантов тестов · по 30 вопросов', bioModP: 'Подготовка к городскому/районному этапу: три уровня, 50 баллов, 60 минут, ключ ответов и решения.', varShort: 'вар.', prev: 'Назад', finishQ: 'Завершить тест?', unans: 'Без ответа: {n}. Они будут засчитаны как неверные.', cont: 'Продолжить', review: 'Разбор ответов', yourAnsMe: 'Твой ответ', answers: 'Ответы', attH: 'Пройденные тесты и ответы', noAtt: 'Пока не проходил(а) тесты.', yourAns: 'Ответ ученика', correctAns: 'Правильный ответ', noAns: 'без ответа', spent: 'время', mockD: '12 смешанных вопросов по всем модулям раздела · 15 минут. Тренируйтесь работать на время, как на олимпиаде.',
    back: '← Назад', theory: 'Теория', startQuiz: 'Начать задания', q: 'Вопрос', check: 'Проверить', next: 'Далее →', finish: 'Завершить', right: 'Верно!', wrong: 'Неверно.', sol: 'Решение:',
    resH: 'Результат', resGreat: 'Отлично! Вы готовы к олимпиаде.', resGood: 'Хорошо! Разберите ошибки и повторите.', resLow: 'Перечитайте теорию и попробуйте ещё раз.', toCab: 'В кабинет', retry: 'Пройти заново', timeUp: 'Время вышло!', best: 'лучший',
    admH: 'Админ-панель', admSub: 'Добавление учеников, управление доступом и контроль прогресса.',
    aTotal: 'всего учеников', aActive: 'активных', aPaid: 'оплатили', aSum: 'выручка', add: '+ Добавить ученика', search: 'Поиск: имя, логин, класс…',
    cName: 'Ученик', cLogin: 'Логин', cPay: 'Оплата', cProg: 'Прогресс', cSeen: 'Последний вход', cAct: '',
    paid: 'Оплачено', unpaid: 'Не оплачено', blocked: 'Закрыт', never: 'не входил', edit: 'Изменить', block: 'Закрыть', unblock: 'Открыть', del: 'Удалить',
    fName: 'ФИО', fGrade: 'Класс', fPhone: 'Телефон', fLogin: 'Логин (латиницей)', fPass: 'Пароль', fPassKeep: 'Новый пароль (пусто — без изменений)', gen: 'Сгенерировать', fPaid: 'Оплата получена', fPkg: 'Пакет', fActive: 'Доступ открыт', fNote: 'Заметка',
    save: 'Сохранить', cancel: 'Отмена', addH: 'Новый ученик', editH: 'Изменить ученика', saved: 'Сохранено', credH: 'Отправьте ученику:', copy: 'Копировать', copied: 'Скопировано', close: 'Закрыть',
    delH: 'Удалить ученика?', delP: 'Ученик и его прогресс будут удалены полностью. Это действие нельзя отменить.',
    eLogin: 'Логин: 3–32 латинских буквы, цифры, . _ -', eName: 'Введите ФИО.', ePass: 'Пароль — минимум 4 символа.', eExists: 'Этот логин уже занят.', empty: 'Пока нет учеников. Нажмите «Добавить ученика».', noFound: 'Ничего не найдено.',
    credText: 'Добро пожаловать в курс Atomverse!\nСайт: {url}\nЛогин: {login}\nПароль: {pass}',
    demo: 'Демо-режим: данные хранятся только в этом браузере. Пароль админа — admin. Для реальной работы опубликуйте сайт на Vercel.', setup: 'База данных ещё не подключена: в Vercel добавьте Storage → Upstash for Redis.',
    of: '/', min: 'мин'
  }
};
let LANG = LS.get('av_lang', 'kk');
const t = (k) => (TX[LANG] && TX[LANG][k]) || TX.kk[k] || k;
const L = (v) => (v && typeof v === 'object') ? (v[LANG] || v.kk) : v;

// ---------------- API (Vercel) немесе демо ----------------
let MODE = 'demo', SETUP = false;
const S = { token: LS.get('av_tok', null), role: LS.get('av_role', null), student: null, progress: {}, students: [] };
async function detect() {
  try {
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 4000);
    const r = await fetch('/api/ping', { signal: ctl.signal, cache: 'no-store' });
    if (r.ok) { const j = await r.json(); MODE = j.db ? 'live' : 'setup'; SETUP = !!j.setup; }
  } catch (e) { MODE = 'demo'; }
}
class ApiErr extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
async function api(action, body) {
  if (MODE === 'demo') return demoApi(action, body || {});
  const r = await fetch('/api/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}) }, body: JSON.stringify(body || {}) });
  let j = {}; try { j = await r.json(); } catch (e) {}
  if (!r.ok) throw new ApiErr(j.error || 'server', r.status);
  return j;
}
// Демо: браузер ішіндегі сақтау
const DK = 'av_demo_db';
const ddb = () => LS.get(DK, { students: {}, progress: {} });
const pub = (s) => ({ pkg: s.pkg || 'all', login: s.login, name: s.name, grade: s.grade, phone: s.phone, paid: !!s.paid, active: s.active !== false, note: s.note, created: s.created, lastSeen: s.lastSeen || null });
async function demoApi(a, b) {
  const db = ddb(), save = () => LS.set(DK, db);
  let tok = null; try { tok = S.token ? JSON.parse(atob(S.token)) : null; } catch (e) {}
  if (a === 'admin-login') { if (b.password !== 'admin') throw new ApiErr('bad_password', 401); return { token: btoa(JSON.stringify({ r: 'admin' })) }; }
  if (['students', 'student-save', 'student-delete', 'student-attempts'].includes(a)) {
    if (!tok || tok.r !== 'admin') throw new ApiErr('auth', 401);
    if (a === 'students') return { students: Object.values(db.students).map((s) => ({ ...pub(s), progress: db.progress[s.login] || {} })).sort((x, y) => y.created - x.created) };
    if (a === 'student-save') {
      const login = String(b.login || '').trim().toLowerCase();
      if (!/^[a-z0-9._-]{3,32}$/.test(login)) throw new ApiErr('bad_login', 400);
      if (!String(b.name || '').trim()) throw new ApiErr('no_name', 400);
      const old = db.students[login];
      if (b.isNew && old) throw new ApiErr('exists', 409);
      if (!old && !b.password) throw new ApiErr('no_password', 400);
      if (b.password && String(b.password).length < 4) throw new ApiErr('short_password', 400);
      const s = old || { login, created: Date.now() };
      Object.assign(s, { pkg: PKG_IDS.includes(b.pkg) ? b.pkg : 'all', name: String(b.name).trim(), grade: b.grade || '', phone: b.phone || '', note: b.note || '', paid: !!b.paid, active: b.active !== false });
      if (b.password) s.pw = b.password;
      db.students[login] = s; save(); return { student: pub(s) };
    }
    if (a === 'student-delete') { delete db.students[b.login]; delete db.progress[b.login]; if (db.attempts) delete db.attempts[b.login]; save(); return { ok: true }; }
    if (a === 'student-attempts') return { attempts: (db.attempts && db.attempts[b.login]) || [] };
  }
  if (a === 'login') {
    const s = db.students[String(b.login || '').trim().toLowerCase()];
    if (!s || s.pw !== b.password) throw new ApiErr('bad_credentials', 401);
    if (s.active === false) throw new ApiErr('blocked', 403);
    s.lastSeen = Date.now(); save();
    return { token: btoa(JSON.stringify({ r: 'student', l: s.login })), student: pub(s), progress: db.progress[s.login] || {} };
  }
  if (a === 'me' || a === 'progress') {
    const s = tok && tok.r === 'student' && db.students[tok.l];
    if (!s) throw new ApiErr('auth', 401);
    if (s.active === false) throw new ApiErr('blocked', 403);
    if (a === 'me') { s.lastSeen = Date.now(); save(); return { student: pub(s), progress: db.progress[s.login] || {} }; }
    const p = db.progress[s.login] || {}, prev = p[b.key];
    p[b.key] = { score: b.score, total: b.total, best: Math.max(b.score, prev ? prev.best : 0), tries: (prev ? prev.tries : 0) + 1, at: Date.now() };
    db.progress[s.login] = p;
    db.attempts = db.attempts || {}; (db.attempts[s.login] = db.attempts[s.login] || []).unshift({ key: b.key, score: b.score, total: b.total, sec: b.seconds || 0, at: Date.now(), ans: b.answers || [] }); db.attempts[s.login].length = Math.min(db.attempts[s.login].length, 200);
    save(); return { progress: p };
  }
  throw new ApiErr('unknown', 404);
}

// ---------------- Көмекші ----------------
function toast(msg) { const e = $('toast'); e.textContent = msg; e.classList.remove('hidden'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.add('hidden'), 2200); }
function dialog(html, bind) { $('dlgBox').innerHTML = html; $('dlg').classList.remove('hidden'); bind && bind($('dlgBox')); const f = $('dlgBox').querySelector('input,button'); f && f.focus(); }
function closeDlg() { $('dlg').classList.add('hidden'); $('dlgBox').parentElement.classList.remove('wide'); $('dlgBox').innerHTML = ''; }
$('dlg').addEventListener('click', (e) => { if (e.target.id === 'dlg') closeDlg(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('dlg').classList.contains('hidden')) closeDlg(); });
async function copyText(txt) { try { await navigator.clipboard.writeText(txt); toast(t('copied')); } catch (e) { toast('—'); } }
const pctOf = (p) => p ? Math.round((p.best ?? p.score) / p.total * 100) : null;
const fmtDate = (ms) => ms ? new Date(ms).toLocaleDateString(LANG === 'ru' ? 'ru-RU' : 'kk-KZ', { day: '2-digit', month: '2-digit', year: '2-digit' }) : t('never');
const money = (n) => n.toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₸';
const ICONS = {
  atom: '<circle cx="12" cy="12" r="2.2" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  scale: '<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  drop: '<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  ring: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><circle cx="12" cy="12" r="3.2"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
  lang: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'
};
const ico = (n, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="color:#a9c4ff">${ICONS[n] || ''}</svg>`;

// ---------------- Лендинг ----------------
function renderStatic() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i]').forEach((el) => { el.textContent = t(el.dataset.i); });
  document.querySelectorAll('.lang button').forEach((b) => b.classList.toggle('on', b.dataset.lang === LANG));
  const brand = document.querySelector('.brand');
  if (!brand.children.length) brand.innerHTML = 'ATOMVERSE'.split('').map((c, i) => `<span style="transition-delay:${0.15 + i * 0.07}s">${c}</span>`).join('');
  $('featList').innerHTML = [['book', 'f1'], ['check', 'f2'], ['timer', 'f3'], ['lang', 'f4']].map(([i, k]) => `<div class="glass"><div class="ico">${ico(i)}</div><h3>${esc(t(k + 'h'))}</h3><p>${esc(t(k + 'p'))}</p></div>`).join('');
  $('modList').innerHTML = TRACKS.map((tr) => `<h3 class="trk-h">${esc(L(tr.t))}</h3>` + (tr.bio ? `<div class="glass mod"><div class="num">10</div><div><h3>${esc(t('bioModH'))}</h3><p>${esc(t('bioModP'))}</p></div></div>` : '') + (tr.ol && OL[tr.id] ? `<div class="glass mod"><div class="num">50</div><div><h3>${esc(t('olModH'))}</h3><p>${esc(t('olModP'))}</p></div></div>` : '') + tr.mods.map((m, i) => `<div class="glass mod"><div class="num">${i + 1}</div><div><h3>${esc(L(m.t))}</h3><p>${esc(L(m.d))}</p></div></div>`).join('')).join('');
  const wa = String(CFG.whatsapp || '').replace(/\D/g, '');
  const waLink = (msg) => CFG.whatsappLink || `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
  const card = (k, price, best) => `<div class="glass pcard${best ? ' best' : ''}">${best ? `<span class="tag">${esc(t('bestTag'))}</span>` : ''}
    <span class="kick">${esc(t(k + 'Kick'))}</span><h3>${esc(t(k + 'H'))}</h3>
    <div class="amt">${money(price).replace(' ₸', '')} <small>₸</small></div><div style="color:var(--mut)">${esc(t('once'))}</div>
    <ul>${[k + '1', k + '2', k + '3', 'inc4', 'inc5'].map((x) => `<li>${esc(t(x))}</li>`).join('')}</ul>
    ${(wa || CFG.whatsappLink) ? `<a class="btn wa" href="${esc(waLink(t(k + 'Msg')))}" target="_blank" rel="noopener">${esc(t('payWa'))} · ${money(price)}</a>` : ''}</div>`;
  $('pkgs').innerHTML = card('p1', CFG.prices.one, false) + card('pa', CFG.prices.all, true);
  updateHeader();
  const db = $('demo');
  if (MODE === 'demo') { db.textContent = t('demo'); db.classList.remove('hidden'); }
  else if (MODE === 'setup') { db.textContent = t('setup'); db.classList.remove('hidden'); }
  else db.classList.add('hidden');
  $('adHint').textContent = MODE === 'demo' ? 'Demo: admin' : '';
  $('adSetupHint').classList.toggle('hidden', !SETUP); $('adPass2Wrap').classList.toggle('hidden', !SETUP);
  $('adPass').setAttribute('autocomplete', SETUP ? 'new-password' : 'current-password');
}
document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => { LANG = b.dataset.lang; LS.set('av_lang', LANG); renderStatic(); rerender(); }));
document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); go(g.dataset.go); } });
$('goHome').addEventListener('click', () => go('home'));
$('demo').addEventListener('click', () => $('demo').classList.add('hidden'));
addEventListener('scroll', () => {
  $('hdr').classList.toggle('solid', scrollY > 40 || CURRENT !== 'home');
  if (CURRENT === 'home') $('stage').style.opacity = Math.max(0.3, 1 - scrollY / innerHeight * 0.75).toFixed(2);
}, { passive: true });

function updateHeader() {
  const b = $('hdrBtn');
  if (S.role === 'admin') { b.textContent = CURRENT === 'admin' ? t('logout') : t('hdrAdmin'); b.onclick = () => CURRENT === 'admin' ? logout() : go('admin'); }
  else if (S.role === 'student') { b.textContent = CURRENT === 'cabinet' ? t('logout') : t('hdrCab'); b.onclick = () => CURRENT === 'cabinet' ? logout() : go('cabinet'); }
  else { b.textContent = t('hdrLogin'); b.onclick = () => go('login'); }
}

// ---------------- Маршрутизация ----------------
let CURRENT = 'home', SUB = null; // SUB: {type:'module'|'quiz'|'result', ...}
function go(view, push = true) {
  if (view === 'cabinet' && S.role !== 'student') view = 'login';
  if (view === 'admin' && S.role !== 'admin') view = 'login';
  if (view === 'login' && S.role === 'student') view = 'cabinet';
  if (view === 'login' && S.role === 'admin') view = 'admin';
  CURRENT = view; if (view !== 'cabinet') { SUB = null; stopTimer(); }
  ['home', 'login', 'cabinet', 'admin'].forEach((v) => $('v-' + v).classList.toggle('hidden', v !== view));
  document.body.classList.toggle('inner', view !== 'home');
  document.body.classList.toggle('cabx', view === 'cabinet');
  $('stage').style.opacity = '';
  window.AVScene && window.AVScene.setActive(view === 'home' || view === 'login');
  $('hdr').classList.toggle('solid', view !== 'home' || scrollY > 40);
  if (push && location.hash !== '#' + view) history.replaceState(null, '', '#' + view);
  if (view === 'login') document.querySelector('.tabs button[data-tab=student]').click();
  if (view !== 'home') scrollTo(0, 0);
  updateHeader(); rerender();
}
function rerender() { if (CURRENT === 'cabinet') renderCabinet(); if (CURRENT === 'admin') renderAdmin(); }
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (['home', 'login', 'cabinet', 'admin'].includes(h) && h !== CURRENT) go(h, false); });
function logout() { if (window.AV_CABVIEW) Object.assign(window.AV_CABVIEW, { mode: 'map', track: null, sec: null, item: null, q: '' }); LS.del('av_trk'); S.token = null; S.role = null; S.student = null; LS.del('av_tok'); LS.del('av_role'); go('home'); }

// ---------------- Кіру ----------------
document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
  $('fStudent').classList.toggle('hidden', b.dataset.tab !== 'student');
  $('fAdmin').classList.toggle('hidden', b.dataset.tab !== 'admin');
}));
function errText(e, admin) {
  if (MODE === 'setup' || e.code === 'no_db' || e.code === 'no_admin_password') return t('errSetup');
  if (e.code === 'blocked') return t('errBlocked');
  if (e.code === 'bad_credentials') return t('errCred');
  if (e.code === 'bad_password') return t('errAdmin');
  return admin ? t('errAdmin') : t('errNet');
}
$('fStudent').addEventListener('submit', async (e) => {
  e.preventDefault();
  const login = $('lgLogin').value.trim(), password = $('lgPass').value, btn = e.submitter || e.target.querySelector('button');
  if (!login || !password) { $('lgErr').textContent = t('errEmpty'); return; }
  btn.disabled = true; $('lgErr').textContent = '';
  try {
    const r = await api('login', { login, password });
    S.token = r.token; S.role = 'student'; S.student = r.student; S.progress = r.progress || {};
    LS.set('av_tok', r.token); LS.set('av_role', 'student'); LS.del('av_trk'); pickTrack(); $('lgPass').value = ''; go('cabinet');
  } catch (err) { $('lgErr').textContent = err instanceof ApiErr ? errText(err) : t('errNet'); }
  btn.disabled = false;
});
$('fAdmin').addEventListener('submit', async (e) => {
  e.preventDefault();
  const password = $('adPass').value, btn = e.submitter || e.target.querySelector('button');
  if (!password) { $('adErr').textContent = t('errEmpty'); return; }
  if (SETUP && password.length < 8) { $('adErr').textContent = t('ePass8'); return; }
  if (SETUP && password !== $('adPass2').value) { $('adErr').textContent = t('ePassMatch'); return; }
  btn.disabled = true; $('adErr').textContent = '';
  try {
    const r = await api(SETUP ? 'admin-setup' : 'admin-login', { password });
    if (SETUP) { SETUP = false; $('adPass2').value = ''; renderStatic(); }
    S.token = r.token; S.role = 'admin'; LS.set('av_tok', r.token); LS.set('av_role', 'admin'); $('adPass').value = ''; go('admin'); loadStudents();
  } catch (err) { $('adErr').textContent = err instanceof ApiErr ? errText(err, true) : t('errNet'); }
  btn.disabled = false;
});

// ---------------- Оқушы кабинеті ----------------
function renderCabinet() {
  const box = $('cab');
  if (!S.student) { box.innerHTML = ''; return; }
  if (SUB && SUB.type === 'module') return renderModule();
  if (SUB && SUB.type === 'quiz') return renderQuiz();
  if (SUB && SUB.type === 'result') return renderResult();
  if (SUB && SUB.type === 'exam') return renderExam();
  if (SUB && SUB.type === 'examres') return renderExamRes();
  if (SUB && SUB.type === 'olv') return renderOlVar();
  if (SUB && SUB.type === 'olerr') return renderOlErr();
  if (window.renderMapHome) return window.renderMapHome();
  const P = S.progress || {};
  const done = C.filter((m) => P[m.id]).length;
  const pcts = C.map((m) => pctOf(P[m.id])).filter((x) => x != null);
  const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null;
  const TR0 = curTrack(), mock = pctOf(P[TR0.mock]);
  const first = String(S.student.name || '').split(/\s+/)[0] || S.student.login;
  if (TR0.bio) return renderBioCab(P, first);
  if (TR0.olOnly) return renderOlCab(P, first);
  box.innerHTML = `
  <div class="top2"><div><span class="badge b-ok">${esc(t('access'))}</span> <span class="pkg">${esc(pkgLabel(pkgOf(S.student)))}</span><h2 style="margin-top:10px">${esc(t('hi'))}, ${esc(first)}!</h2><p>${esc(t('cabSub'))}</p></div></div>
  ${myTracks().length < 2 ? '' : `<div class="tabs trk" role="tablist">${myTracks().map((tr) => `<button data-trk="${tr.id}" class="${tr.id === TK ? 'on' : ''}">${esc(L(tr.t))}</button>`).join('')}</div>`}
  <div class="stats">
    <div class="glass stat"><b>${done}${t('of')}${C.length}</b><span>${esc(t('stDone'))}</span><div class="bar" style="margin-top:10px"><i style="width:${done / C.length * 100}%"></i></div></div>
    <div class="glass stat"><b>${avg == null ? '—' : avg + '%'}</b><span>${esc(t('stAvg'))}</span></div>
    <div class="glass stat"><b>${mock == null ? '—' : mock + '%'}</b><span>${esc(t('stBest'))}</span></div>
  </div>
  <div class="cards">
    <button class="glass mc mock" data-mock="1"><div class="ico">${ico('timer')}</div><h3>${esc(t('mockT'))} · ${esc(L(TR0.t))}</h3><p>${esc(t('mockD'))}</p>
      <div class="foot">${mock == null ? `<span class="badge b-mut">${esc(t('newb'))}</span>` : `<span class="badge ${mock >= 80 ? 'b-ok' : mock >= 50 ? 'b-warn' : 'b-bad'}">${esc(t('best'))}: ${mock}%</span>`}<span class="btn sm">${esc(t('start'))}</span></div></button>
    ${C.map((m, i) => { const p = pctOf(P[m.id]); return `<button class="glass mc" data-mod="${i}"><div class="ico">${ico(m.icon)}</div><h3>${i + 1}. ${esc(L(m.t))}</h3><p>${esc(L(m.d))}</p>
      <div class="bar"><i style="width:${p || 0}%"></i></div>
      <div class="foot"><span class="badge ${p == null ? 'b-mut' : p >= 80 ? 'b-ok' : p >= 50 ? 'b-warn' : 'b-bad'}">${p == null ? esc(t('newb')) : esc(t('best')) + ': ' + p + '%'}</span><span style="color:var(--mut);font-size:13px">${m.qs.length} ${esc(t('tasks'))}</span></div></button>`; }).join('')}
  </div>
  ${VAR ? `<div class="sec2"><div><h3>${esc(t('varH'))} · ${esc(L(TR0.t))}</h3><p>${esc(t('varP').replace('{n}', VAR.per).replace('{m}', VAR.minutes))}</p></div></div>
  <div class="vgrid">${Array.from({ length: VAR.count }, (_, i) => { const k = VAR.key(TK, i + 1), p = pctOf(P[k]); return `<button class="vbtn" data-var="${i + 1}"><span>${esc(t('varN'))}</span><b>${i + 1}</b><span class="badge ${p == null ? 'b-mut' : p >= 80 ? 'b-ok' : p >= 50 ? 'b-warn' : 'b-bad'}">${p == null ? esc(t('newb')) : p + '%'}</span></button>`; }).join('')}</div>` : ''}
  ${TR0.ol && OL[TR0.id] ? olSection(P, TR0) : ''}`;
  bindOl(box);
  box.querySelectorAll('[data-var]').forEach((b) => b.onclick = () => startExam(TK, +b.dataset.var));
  box.querySelectorAll('[data-mod]').forEach((b) => b.onclick = () => { SUB = { type: 'module', i: +b.dataset.mod }; scrollTo(0, 0); renderCabinet(); });
  box.querySelector('[data-mock]').onclick = startMock;
  box.querySelectorAll('[data-trk]').forEach((b) => b.onclick = () => { setTrack(b.dataset.trk); LS.set('av_trk', TK); renderCabinet(); });
}
const varGrid = (P, TR0) => { const M = VAR.meta(TR0.id); return `<div class="sec2"><div><h3>${esc(t('varH'))} · ${esc(L(TR0.t))}</h3><p>${esc((TR0.bio ? t('varPb') : t('varP')).replace('{n}', M.per).replace('{m}', M.minutes).replace('{p}', M.pts))}</p></div></div>
  <div class="vgrid">${Array.from({ length: VAR.count }, (_, i) => { const k = VAR.key(TR0.id, i + 1), p = pctOf(P[k]); return `<button class="vbtn" data-var="${i + 1}"><span>${esc(t('varN'))}</span><b>${i + 1}</b><span class="badge ${p == null ? 'b-mut' : p >= 80 ? 'b-ok' : p >= 50 ? 'b-warn' : 'b-bad'}">${p == null ? esc(t('newb')) : p + '%'}</span></button>`; }).join('')}</div>`; };
function renderBioCab(P, first) {
  const box = $('cab'), TR0 = curTrack(), ks = Array.from({ length: VAR.count }, (_, i) => VAR.key(TR0.id, i + 1));
  const ps = ks.map((k) => pctOf(P[k])).filter((x) => x != null), done = ps.length;
  const avg = done ? Math.round(ps.reduce((a, b) => a + b, 0) / done) : null, best = done ? Math.max(...ps) : null;
  box.innerHTML = `
  <div class="top2"><div><span class="badge b-ok">${esc(t('access'))}</span> <span class="pkg">${esc(pkgLabel(pkgOf(S.student)))}</span><h2 style="margin-top:10px">${esc(t('hi'))}, ${esc(first)}!</h2><p>${esc(t('cabSubB'))}</p></div></div>
  ${myTracks().length < 2 ? '' : `<div class="tabs trk" role="tablist">${myTracks().map((tr) => `<button data-trk="${tr.id}" class="${tr.id === TK ? 'on' : ''}">${esc(L(tr.t))}</button>`).join('')}</div>`}
  <div class="stats">
    <div class="glass stat"><b>${done}${t('of')}${VAR.count}</b><span>${esc(t('stVar'))}</span><div class="bar" style="margin-top:10px"><i style="width:${done / VAR.count * 100}%"></i></div></div>
    <div class="glass stat"><b>${avg == null ? '—' : avg + '%'}</b><span>${esc(t('stAvg'))}</span></div>
    <div class="glass stat"><b>${best == null ? '—' : best + '%'}</b><span>${esc(t('stBestV'))}</span></div>
  </div>
  ${varGrid(P, TR0)}`;
  box.querySelectorAll('[data-var]').forEach((b) => b.onclick = () => startExam(TK, +b.dataset.var));
  box.querySelectorAll('[data-trk]').forEach((b) => b.onclick = () => { setTrack(b.dataset.trk); LS.set('av_trk', TK); renderCabinet(); });
}
// ---------- Олимпиада есептері (9–11): есеп → шешім → өзін-өзі бағалау → қатемен жұмыс ----------
const olStat = (P, tr) => { const ks = Object.keys(P).filter((k) => (olParse(k) || {}).track === tr.id); return { done: ks.length, ok: ks.filter((k) => P[k].best >= 2).length, err: ks.filter((k) => P[k].best < 2).length, fixed: ks.filter((k) => P[k].best >= 2 && P[k].tries > 1).length }; };
const olBadge = (p) => !p ? `<span class="badge b-mut">${esc(t('newb'))}</span>` : p.best >= 2 ? `<span class="badge b-ok">✓ ${esc(t('olOk'))}</span>` : p.best >= 1 ? `<span class="badge b-warn">◐ ${esc(t('olPart'))}</span>` : `<span class="badge b-bad">✗ ${esc(t('olNo'))}</span>`;
function olSection(P, tr) {
  const st = olStat(P, tr);
  return `<div class="sec2"><div><h3>${esc(t('olH'))} · ${esc(L(tr.t))}</h3><p>${esc(t('olP'))}</p></div></div>
  <div class="vgrid">${Array.from({ length: 10 }, (_, i) => { const n = [1, 2, 3, 4, 5].filter((k) => P[olKey(tr.ol, i + 1, k)]).length, ok = [1, 2, 3, 4, 5].filter((k) => (P[olKey(tr.ol, i + 1, k)] || {}).best >= 2).length;
    return `<button class="vbtn" data-olv="${i + 1}"><span>${esc(t('varN'))}</span><b>${i + 1}</b><span class="badge ${!n ? 'b-mut' : ok === 5 ? 'b-ok' : 'b-warn'}">${!n ? esc(t('newb')) : ok + '/5 ✓'}</span></button>`; }).join('')}</div>
  <button class="glass errcard" data-olerr="1"><div class="ico">${ico('check')}</div><div style="flex:1;text-align:left"><h3>${esc(t('errH'))}</h3><p>${esc(st.err ? t('errP').replace('{n}', st.err) : t('errNone'))}${st.fixed ? ' · ' + esc(t('errFixed').replace('{n}', st.fixed)) : ''}</p></div><span class="badge ${st.err ? 'b-bad' : 'b-ok'}">${st.err}</span></button>`;
}
function bindOl(box) {
  box.querySelectorAll('[data-olv]').forEach((b) => b.onclick = () => { SUB = { type: 'olv', v: +b.dataset.olv, open: {} }; scrollTo(0, 0); renderCabinet(); });
  const e = box.querySelector('[data-olerr]'); if (e) e.onclick = () => { SUB = { type: 'olerr', open: {} }; scrollTo(0, 0); renderCabinet(); };
}
function renderOlCab(P, first) {
  const box = $('cab'), TR0 = curTrack(), st = olStat(P, TR0);
  box.innerHTML = `
  <div class="top2"><div><span class="badge b-ok">${esc(t('access'))}</span> <span class="pkg">${esc(pkgLabel(pkgOf(S.student)))}</span><h2 style="margin-top:10px">${esc(t('hi'))}, ${esc(first)}!</h2><p>${esc(t('cabSubO'))}</p></div></div>
  ${myTracks().length < 2 ? '' : `<div class="tabs trk" role="tablist">${myTracks().map((tr) => `<button data-trk="${tr.id}" class="${tr.id === TK ? 'on' : ''}">${esc(L(tr.t))}</button>`).join('')}</div>`}
  <div class="stats">
    <div class="glass stat"><b>${st.done}${t('of')}50</b><span>${esc(t('stOlDone'))}</span><div class="bar" style="margin-top:10px"><i style="width:${st.done / 50 * 100}%"></i></div></div>
    <div class="glass stat"><b>${st.ok}</b><span>${esc(t('stOlOk'))}</span></div>
    <div class="glass stat"><b>${st.err}</b><span>${esc(t('stOlErr'))}</span></div>
  </div>
  ${olSection(P, TR0)}`;
  bindOl(box);
  box.querySelectorAll('[data-trk]').forEach((b) => b.onclick = () => { setTrack(b.dataset.trk); LS.set('av_trk', TK); renderCabinet(); });
}
const olImg = (tr, name) => `${OL[tr.id].dir}/${name}.webp`;
function olProbCard(tr, v, k, Z, showHead) {
  const key = olKey(tr.ol, v, k), p = (S.progress || {})[key], title = OL[tr.id].titles[v - 1][k - 1], open = Z.open[key];
  return `<div class="glass olp" id="olp-${key}">
    <div class="olh"><div><span style="color:var(--mut);font-size:13px">${showHead ? esc(t('varN')) + ' ' + v + ' · ' : ''}№${k} ${esc(t('olProb'))}</span><h3>${esc(title)}</h3></div>${olBadge(p)}</div>
    <a href="${olImg(tr, 'v' + v + 'p' + k)}" target="_blank" rel="noopener"><img class="olimg" loading="lazy" src="${olImg(tr, 'v' + v + 'p' + k)}" alt="${esc(title)}"></a>
    <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn sm ${open ? 'ghost' : ''}" data-sol="${key}">${esc(open ? t('olHide') : t('olShow'))}</button></div>
    ${open ? `<div class="olsol"><div class="kick" style="margin-bottom:8px">${esc(t('olSol'))}</div><a href="${olImg(tr, 'v' + v + 's' + k)}" target="_blank" rel="noopener"><img class="olimg" loading="lazy" src="${olImg(tr, 'v' + v + 's' + k)}" alt=""></a>
      <p style="margin:14px 0 8px;font-weight:600">${esc(t('olAsk'))}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm sa ok" data-mark="${key}" data-sc="2">✓ ${esc(t('olOk'))}</button><button class="btn sm sa part" data-mark="${key}" data-sc="1">◐ ${esc(t('olPart'))}</button><button class="btn sm sa no" data-mark="${key}" data-sc="0">✗ ${esc(t('olNo'))}</button></div></div>` : ''}
  </div>`;
}
function bindOlCards(box, rerender) {
  box.querySelectorAll('[data-sol]').forEach((b) => b.onclick = () => { const k = b.dataset.sol; SUB.open[k] = !SUB.open[k]; rerender(); });
  box.querySelectorAll('[data-mark]').forEach((b) => b.onclick = async () => {
    const key = b.dataset.mark, sc = +b.dataset.sc; b.disabled = true;
    try { const r = await api('progress', { key, score: sc, total: 2 }); S.progress = r.progress; toast(sc === 2 ? t('olSavedOk') : t('olSavedErr')); }
    catch (e) { if (e.code === 'auth' || e.code === 'blocked') { logout(); toast(t('errBlocked')); return; } toast(t('errNet')); }
    rerender();
  });
}
const olRef = (tr) => `<details class="glass olref"><summary>${esc(t('olRef'))}</summary><a href="${olImg(tr, 'ref')}" target="_blank" rel="noopener"><img class="olimg" loading="lazy" src="${olImg(tr, 'ref')}" alt=""></a></details>`;
function renderOlVar() {
  const Z = SUB, tr = curTrack();
  $('cab').innerHTML = `<button class="back" id="ox">${esc(t('back'))}</button>
  <div class="sec2" style="margin-top:6px"><div><h3>${esc(t('olH'))} · ${esc(L(tr.t))} · ${esc(t('varN'))} ${Z.v}</h3><p>${esc(t('olHow'))}</p></div></div>
  ${olRef(tr)}
  ${[1, 2, 3, 4, 5].map((k) => olProbCard(tr, Z.v, k, Z, false)).join('')}
  <div class="row" style="justify-content:space-between;margin-top:16px"><button class="btn ghost sm" id="opv" ${Z.v <= 1 ? 'disabled' : ''}>← ${esc(t('varN'))} ${Z.v - 1}</button><button class="btn sm" id="onx" ${Z.v >= 10 ? 'disabled' : ''}>${esc(t('varN'))} ${Z.v + 1} →</button></div>`;
  bindOlCards($('cab'), renderOlVar);
  $('ox').onclick = () => { SUB = null; renderCabinet(); };
  $('opv').onclick = () => { SUB = { type: 'olv', v: Z.v - 1, open: {} }; scrollTo(0, 0); renderOlVar(); };
  $('onx').onclick = () => { SUB = { type: 'olv', v: Z.v + 1, open: {} }; scrollTo(0, 0); renderOlVar(); };
}
function renderOlErr() {
  const Z = SUB, tr = curTrack(), P = S.progress || {};
  const ks = Object.keys(P).map((k) => ({ k, o: olParse(k) })).filter((x) => x.o && x.o.track === tr.id).sort((a, b) => a.o.v - b.o.v || a.o.k - b.o.k);
  Z.list = Z.list || ks.filter((x) => P[x.k].best < 2).map((x) => x.k); // тізім ашылған сәттегі қателер (түзетілсе де бетте қалады)
  const fixed = ks.filter((x) => P[x.k].best >= 2 && P[x.k].tries > 1);
  $('cab').innerHTML = `<button class="back" id="ox">${esc(t('back'))}</button>
  <div class="sec2" style="margin-top:6px"><div><h3>${esc(t('errH'))} · ${esc(L(tr.t))}</h3><p>${esc(t('errHow'))}</p></div></div>
  ${olRef(tr)}
  ${Z.list.length ? Z.list.map((k) => { const o = olParse(k); return olProbCard(tr, o.v, o.k, Z, true); }).join('') : `<div class="glass empty" style="padding:26px;text-align:center">${esc(t('errEmpty'))}</div>`}
  ${fixed.length ? `<div class="sec2"><div><h3>${esc(t('errDoneH'))} (${fixed.length})</h3></div></div><div class="glass" style="padding:14px 18px">${fixed.map((x) => `<div style="padding:4px 0">✓ ${esc(t('varN'))} ${x.o.v} · №${x.o.k} ${esc(OL[tr.id].titles[x.o.v - 1][x.o.k - 1])}</div>`).join('')}</div>` : ''}`;
  bindOlCards($('cab'), renderOlErr);
  $('ox').onclick = () => { SUB = null; renderCabinet(); };
}
function renderModule() {
  const m = C[SUB.i];
  $('cab').innerHTML = `<button class="back" id="bk">${esc(t('back'))}</button>
  <div class="top2"><div><span class="kick">${SUB.i + 1} / ${C.length}</span><h2 style="margin-top:12px">${esc(L(m.t))}</h2><p>${esc(L(m.d))}</p></div></div>
  <div class="glass theory"><h3 style="font-size:20px;display:flex;gap:10px;align-items:center">${ico('book')} ${esc(t('theory'))}</h3><ol>${L(m.th).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
  <button class="btn" id="sq">${esc(t('startQuiz'))} · ${m.qs.length}</button>`;
  $('bk').onclick = () => { SUB = null; renderCabinet(); };
  $('sq').onclick = () => startQuiz(m.id, withRefs(m), null);
}
const withRefs = (m) => m.qs.map((q, i) => ({ ...q, ref: m.id + ':' + i }));
const qByRef = (ref) => { const [id, i] = String(ref).split(':'); const pv = varOf(id); if (pv) { const q = VAR.make(pv.track, pv.v).qs[+i]; return q ? { q } : null; } const m = ALL.find((x) => x.id === id); return m && m.qs[+i] ? { m, q: m.qs[+i] } : null; };
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function startMock() {
  const pool = []; C.forEach((m) => shuffle(withRefs(m)).slice(0, 2).forEach((q) => pool.push({ ...q, mod: m })));
  startQuiz(curTrack().mock, shuffle(pool), 15 * 60);
}
let timerId = null;
function stopTimer() { clearInterval(timerId); timerId = null; }
function startQuiz(key, qs, seconds) {
  stopTimer();
  SUB = { type: 'quiz', key, qs, i: 0, score: 0, answered: null, ans: qs.map(() => -1), t0: Date.now(), left: seconds, timed: !!seconds, back: SUB };
  if (seconds) timerId = setInterval(() => { SUB.left--; const el = $('tmr'); if (el) { el.textContent = mmss(SUB.left); el.classList.toggle('low', SUB.left <= 60); } if (SUB.left <= 0) { stopTimer(); toast(t('timeUp')); finishQuiz(); } }, 1000);
  scrollTo(0, 0); renderQuiz();
}
const mmss = (s) => Math.floor(Math.max(s, 0) / 60) + ':' + String(Math.max(s, 0) % 60).padStart(2, '0');
function renderQuiz() {
  const Z = SUB, q = Z.qs[Z.i], n = Z.qs.length, ans = Z.answered;
  const title = isMock(Z.key) ? t('mockT') + ' · ' + L(trackOfKey(Z.key).t) : L(ALL.find((m) => m.id === Z.key).t);
  $('cab').innerHTML = `<div class="quiz">
  <div class="qhead"><span>${esc(title)}</span>${Z.timed ? `<span class="timer" id="tmr">${mmss(Z.left)}</span>` : ''}</div>
  <div class="bar"><i style="width:${(Z.i + (ans != null ? 1 : 0)) / n * 100}%"></i></div>
  <div class="glass qcard">
    <div style="color:var(--mut);font-size:14px;margin-bottom:8px">${esc(t('q'))} ${Z.i + 1} ${t('of')} ${n}${q.mod ? ' · ' + esc(L(q.mod.t)) : ''}</div>
    <p class="qtext">${esc(L(q.q))}</p>
    <div class="opts">${q.o.map((o, k) => `<button class="opt ${ans != null ? (k === q.a ? 'ok' : k === ans ? 'no' : '') : ''}" data-k="${k}" ${ans != null ? 'disabled' : ''}><span class="L">${'ABCDE'[k]}</span><span>${esc(L(o))}</span></button>`).join('')}</div>
    ${ans != null ? `<div class="expl"><b>${ans === q.a ? esc(t('right')) : esc(t('wrong'))}</b> ${esc(t('sol'))} ${esc(L(q.e))}</div>
    <div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn" id="nx">${Z.i === n - 1 ? esc(t('finish')) : esc(t('next'))}</button></div>` : ''}
  </div>
  <div class="row" style="margin-top:14px"><button class="back" id="qx">${esc(t('back'))}</button></div></div>`;
  $('cab').querySelectorAll('.opt:not(:disabled)').forEach((b) => b.onclick = () => { Z.answered = +b.dataset.k; Z.ans[Z.i] = Z.answered; if (Z.answered === q.a) Z.score++; renderQuiz(); const nx = $('nx'); nx && nx.focus({ preventScroll: true }); });
  const nx = $('nx'); if (nx) nx.onclick = () => { if (Z.i === n - 1) return finishQuiz(); Z.i++; Z.answered = null; renderQuiz(); };
  $('qx').onclick = () => { stopTimer(); SUB = isMock(Z.key) ? null : { type: 'module', i: C.findIndex((m) => m.id === Z.key) }; renderCabinet(); };
}
// ---------- Тест нұсқасы (емтихан режимі: жауаптар соңында ашылады) ----------
function startExam(track, v) {
  stopTimer();
  const qs = VAR.make(track, v).qs.map((q, i) => ({ ...q, ref: VAR.key(track, v) + ':' + i }));
  SUB = { type: 'exam', key: VAR.key(track, v), v, qs, sel: qs.map(() => -1), i: 0, left: VAR.meta(track).minutes * 60, t0: Date.now() };
  timerId = setInterval(() => { SUB.left--; const el = $('tmr'); if (el) { el.textContent = mmss(SUB.left); el.classList.toggle('low', SUB.left <= 60); } if (SUB.left <= 0) { stopTimer(); toast(t('timeUp')); finishExam(); } }, 1000);
  scrollTo(0, 0); renderExam();
}
function renderExam() {
  const Z = SUB, q = Z.qs[Z.i], n = Z.qs.length, done = Z.sel.filter((x) => x >= 0).length;
  $('cab').innerHTML = `<div class="quiz">
  <div class="qhead"><span>${esc(keyTitle(Z.key))}</span><span class="timer" id="tmr">${mmss(Z.left)}</span></div>
  <div class="bar"><i style="width:${done / n * 100}%"></i></div>
  <div class="dots">${Z.qs.map((_, k) => `<button data-j="${k}" class="${Z.sel[k] >= 0 ? 'done' : ''} ${k === Z.i ? 'cur' : ''}">${k + 1}</button>`).join('')}</div>
  <div class="glass qcard">
    <div style="color:var(--mut);font-size:14px;margin-bottom:8px">${esc(t('q'))} ${Z.i + 1} ${t('of')} ${n}${q.p ? ' · ' + q.p + ' ' + esc(t('pts')) : ''}</div>
    <p class="qtext">${esc(L(q.q))}</p>
    <div class="opts">${q.o.map((o, k) => `<button class="opt ${Z.sel[Z.i] === k ? 'sel' : ''}" data-k="${k}"><span class="L">${'ABCDE'[k]}</span><span>${esc(L(o))}</span></button>`).join('')}</div>
    <div class="row" style="margin-top:16px;justify-content:space-between"><button class="btn ghost sm" id="pv" ${Z.i === 0 ? 'disabled' : ''}>← ${esc(t('prev'))}</button>
    ${Z.i < n - 1 ? `<button class="btn sm" id="nx">${esc(t('next'))}</button>` : `<button class="btn sm" id="fin">${esc(t('finish'))}</button>`}</div>
  </div>
  <div class="row" style="margin-top:14px;justify-content:space-between"><button class="back" id="qx">${esc(t('back'))}</button><button class="btn sm ghost" id="fin2">${esc(t('finish'))} · ${done}/${n}</button></div></div>`;
  $('cab').querySelectorAll('.opt').forEach((b) => b.onclick = () => { Z.sel[Z.i] = +b.dataset.k; if (Z.i < n - 1) setTimeout(() => { Z.i++; renderExam(); }, 180); renderExam(); });
  $('cab').querySelectorAll('[data-j]').forEach((b) => b.onclick = () => { Z.i = +b.dataset.j; renderExam(); });
  const pv = $('pv'); if (pv) pv.onclick = () => { Z.i--; renderExam(); };
  const nx = $('nx'); if (nx) nx.onclick = () => { Z.i++; renderExam(); };
  const ask = () => { const left = Z.sel.filter((x) => x < 0).length; if (!left) return finishExam();
    dialog(`<h3>${esc(t('finishQ'))}</h3><p style="color:var(--mut)">${esc(t('unans').replace('{n}', left))}</p><div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn ghost" id="dn">${esc(t('cont'))}</button><button class="btn" id="dy">${esc(t('finish'))}</button></div>`, () => { $('dn').onclick = closeDlg; $('dy').onclick = () => { closeDlg(); finishExam(); }; }); };
  const f1 = $('fin'); if (f1) f1.onclick = ask; $('fin2').onclick = ask;
  $('qx').onclick = () => { stopTimer(); SUB = null; renderCabinet(); };
}
async function finishExam() {
  stopTimer();
  const Z = SUB; if (!Z || Z.type !== 'exam') return;
  const score = Z.qs.reduce((a, q, k) => a + (Z.sel[k] === q.a ? (q.p || 1) : 0), 0), total = Z.qs.reduce((a, q) => a + (q.p || 1), 0);
  SUB = { type: 'examres', key: Z.key, qs: Z.qs, sel: Z.sel, score, total, v: Z.v, track: varOf(Z.key).track }; scrollTo(0, 0); renderExamRes();
  try { const r = await api('progress', { key: Z.key, score, total, seconds: Math.round((Date.now() - Z.t0) / 1000), answers: Z.qs.map((q, k) => [q.ref, Z.sel[k], Z.sel[k] === q.a]) }); S.progress = r.progress; }
  catch (e) { if (e.code === 'auth' || e.code === 'blocked') { logout(); toast(t('errBlocked')); } }
}
function renderExamRes() {
  const R = SUB, pct = Math.round(R.score / R.total * 100), col = pct >= 80 ? '#5fe3a8' : pct >= 50 ? '#ffc46b' : '#ff7d8f', C2 = 2 * Math.PI * 72;
  $('cab').innerHTML = `<div class="glass res"><span class="kick">${esc(keyTitle(R.key))}</span>
  <div class="ring"><svg width="170" height="170"><circle cx="85" cy="85" r="72" stroke="rgba(127,178,255,.15)" stroke-width="12" fill="none"/><circle id="arc" cx="85" cy="85" r="72" stroke="${col}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C2}" stroke-dashoffset="${C2}" style="transition:stroke-dashoffset 1.2s"/></svg><b>${pct}%</b></div>
  <h2 style="font-size:24px">${R.score} / ${R.total}${R.total !== R.qs.length ? ' ' + esc(t('pts')) : ''}</h2><p style="color:var(--mut)">${esc(pct >= 80 ? t('resGreat') : pct >= 50 ? t('resGood') : t('resLow'))}</p>
  <div class="row" style="justify-content:center;margin-top:18px"><button class="btn ghost" id="rc">${esc(t('toCab'))}</button><button class="btn" id="rr">${esc(t('retry'))}</button></div></div>
  <div class="att" style="margin-top:22px"><details class="glass" open><summary><b>${esc(t('review'))}</b><span class="badge b-mut">${R.qs.filter((q, k) => R.sel[k] === q.a).length}/${R.qs.length}</span></summary><ol>${R.qs.map((q, k) => { const ch = R.sel[k], ok = ch === q.a;
    return `<li class="${ok ? 'aok' : 'abad'}"><div class="aq">${esc(L(q.q))}</div><div class="aa me">${esc(t('yourAnsMe'))}: <b>${ch >= 0 ? 'ABCDE'[ch] + ') ' + esc(L(q.o[ch])) : esc(t('noAns'))}</b>${ok ? ' ✓' : ''}</div>${ok ? '' : `<div class="aa ok">${esc(t('correctAns'))}: <b>${'ABCDE'[q.a]}) ${esc(L(q.o[q.a]))}</b></div>`}${q.e ? `<div class="aa">${esc(t('sol'))} ${esc(L(q.e))}</div>` : ''}</li>`; }).join('')}</ol></details></div>`;
  requestAnimationFrame(() => setTimeout(() => { const a = $('arc'); if (a) a.style.strokeDashoffset = C2 * (1 - pct / 100); }, 60));
  $('rc').onclick = () => { SUB = null; renderCabinet(); };
  $('rr').onclick = () => startExam(R.track, R.v);
}
async function finishQuiz() {
  stopTimer();
  const Z = SUB, res = { type: 'result', key: Z.key, score: Z.score, total: Z.qs.length, qs: Z.qs };
  SUB = res; renderResult();
  try { const r = await api('progress', { key: Z.key, score: Z.score, total: Z.qs.length, seconds: Math.round((Date.now() - Z.t0) / 1000), answers: Z.qs.map((q, k) => [q.ref, Z.ans[k], Z.ans[k] === q.a]) }); S.progress = r.progress; }
  catch (e) { if (e.code === 'auth' || e.code === 'blocked') { logout(); toast(t('errBlocked')); } }
}
function renderResult() {
  const R = SUB, pct = Math.round(R.score / R.total * 100), col = pct >= 80 ? '#5fe3a8' : pct >= 50 ? '#ffc46b' : '#ff7d8f', C2 = 2 * Math.PI * 72;
  $('cab').innerHTML = `<div class="glass res"><span class="kick">${esc(t('resH'))}</span>
  <div class="ring"><svg width="170" height="170"><circle cx="85" cy="85" r="72" stroke="rgba(127,178,255,.15)" stroke-width="12" fill="none"/><circle id="arc" cx="85" cy="85" r="72" stroke="${col}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${C2}" stroke-dashoffset="${C2}" style="transition:stroke-dashoffset 1.2s"/></svg><b>${pct}%</b></div>
  <h2 style="font-size:24px">${R.score} / ${R.total}</h2><p style="color:var(--mut)">${esc(pct >= 80 ? t('resGreat') : pct >= 50 ? t('resGood') : t('resLow'))}</p>
  <div class="row" style="justify-content:center;margin-top:18px"><button class="btn ghost" id="rc">${esc(t('toCab'))}</button><button class="btn" id="rr">${esc(t('retry'))}</button></div></div>`;
  requestAnimationFrame(() => setTimeout(() => { const a = $('arc'); if (a) a.style.strokeDashoffset = C2 * (1 - pct / 100); }, 60));
  $('rc').onclick = () => { SUB = null; renderCabinet(); };
  $('rr').onclick = () => { if (isMock(R.key)) startMock(); else { const m = ALL.find((x) => x.id === R.key); startQuiz(m.id, withRefs(m), null); } };
}

// ---------------- Админ панелі ----------------
let AQ = '';
async function loadStudents() {
  try { const r = await api('students'); S.students = r.students || []; renderAdmin(); }
  catch (e) { if (e.code === 'auth') { logout(); go('login'); } else toast(t('errNet')); }
}
function renderAdmin() {
  const box = $('adm'), L2 = S.students, n = ALL.length;
  const paidN = L2.filter((s) => s.paid).length;
  const modPct = (s) => { const trs = pkgOf(s) === 'all' ? TRACKS : TRACKS.filter((x) => x.id === pkgOf(s)); const ks = trs.flatMap((x) => x.mods.map((m) => m.id).concat(VAR && hasVar(x) ? Array.from({ length: VAR.count }, (_, i) => VAR.key(x.id, i + 1)) : []).concat(x.ol && OL[x.id] ? Array.from({ length: 50 }, (_, i) => olKey(x.ol, Math.floor(i / 5) + 1, i % 5 + 1)) : [])); return Math.round(ks.filter((k) => s.progress && s.progress[k]).length / Math.max(1, ks.length) * 100); };
  const q = AQ.toLowerCase();
  const list = L2.filter((s) => !q || [s.name, s.login, s.grade, s.phone, s.note].join(' ').toLowerCase().includes(q));
  box.innerHTML = `
  <div class="top2"><div><h2>${esc(t('admH'))}</h2><p>${esc(t('admSub'))}</p></div><button class="btn" id="addBtn">${esc(t('add'))}</button></div>
  <div class="stats">
    <div class="glass stat"><b>${L2.length}</b><span>${esc(t('aTotal'))}</span></div>
    <div class="glass stat"><b>${L2.filter((s) => s.active).length}</b><span>${esc(t('aActive'))}</span></div>
    <div class="glass stat"><b>${paidN}</b><span>${esc(t('aPaid'))}</span></div>
    <div class="glass stat"><b>${money(L2.filter((s) => s.paid).reduce((a, s) => a + pkgPrice(pkgOf(s)), 0))}</b><span>${esc(t('aSum'))}</span></div>
  </div>
  <div class="glass panel tarifbar"><b>${esc(t('fTarif'))}:</b> <span class="pkg">${esc(t('pkgOne'))} — ${money(CFG.prices.one)}</span> <span style="color:var(--mut)">${L2.filter((s) => pkgOf(s) !== 'all').length} ${esc(t('studN'))}</span> <span class="pkg">${esc(t('pkgAll'))} — ${money(CFG.prices.all)}</span> <span style="color:var(--mut)">${L2.filter((s) => pkgOf(s) === 'all').length} ${esc(t('studN'))}</span></div>
  <div class="glass panel">
    <div class="tools"><input id="aq" placeholder="${esc(t('search'))}" value="${esc(AQ)}" aria-label="${esc(t('search'))}"></div>
    ${!L2.length ? `<div class="empty">${esc(t('empty'))}</div>` : !list.length ? `<div class="empty">${esc(t('noFound'))}</div>` : `
    <table class="tbl"><thead><tr><th>${esc(t('cName'))}</th><th>${esc(t('cLogin'))}</th><th>${esc(t('cPay'))}</th><th>${esc(t('cProg'))}</th><th>${esc(t('cSeen'))}</th><th></th></tr></thead><tbody>
    ${list.map((s) => { const p = modPct(s); return `<tr>
      <td class="c-who who"><b>${esc(s.name)}</b><span>${esc([s.grade && s.grade + (LANG === 'ru' ? ' кл.' : ' сынып'), s.phone].filter(Boolean).join(' · '))}</span></td>
      <td><code>${esc(s.login)}</code></td>
      <td>${s.active ? '' : `<span class="badge b-bad">${esc(t('blocked'))}</span> `}<span class="badge ${s.paid ? 'b-ok' : 'b-warn'}">${esc(s.paid ? t('paid') : t('unpaid'))}</span><div style="margin-top:6px"><span class="pkg">${esc(pkgLabel(pkgOf(s)))} · ${money(pkgPrice(pkgOf(s)))}</span></div></td>
      <td><div class="mini"><div class="bar"><i style="width:${p}%"></i></div>${(pkgOf(s) === 'all' ? TRACKS : TRACKS.filter((x) => x.id === pkgOf(s))).map((tr) => { const pr = s.progress || {}, d = tr.mods.filter((m) => pr[m.id]).length, mk = pctOf(pr[tr.mock]); const vd = VAR && hasVar(tr) ? Array.from({ length: VAR.count }, (_, i) => pr[VAR.key(tr.id, i + 1)]).filter(Boolean).length : 0; const od = tr.ol ? Object.keys(pr).filter((k) => (olParse(k) || {}).track === tr.id) : []; const odOk = od.filter((k) => pr[k].best >= 2).length; return `<div style="font-size:12.5px;color:var(--mut);white-space:nowrap">${esc(L(tr.t))}: ${tr.bio || tr.olOnly ? ((vd || od.length) ? '' : '—') : d + '/' + tr.mods.length}${od.length ? ' · ' + esc(t('olShort')) + ' ' + odOk + '/' + od.length + '✓' : ''}${mk != null ? ' · ' + esc(t('mockShort')) + ' ' + mk + '%' : ''}${vd ? ' · ' + esc(t('varShort')) + ' ' + vd + '/' + VAR.count : ''}</div>`; }).join('')}</div></td>
      <td class="c-hide" style="color:var(--mut);font-size:13.5px;white-space:nowrap">${esc(fmtDate(s.lastSeen))}</td>
      <td class="c-act"><div class="acts"><button class="btn sm" data-at="${esc(s.login)}">${esc(t('answers'))}</button><button class="btn sm ghost" data-ed="${esc(s.login)}">${esc(t('edit'))}</button><button class="btn sm ghost" data-bl="${esc(s.login)}">${esc(s.active ? t('block') : t('unblock'))}</button><button class="btn sm danger" data-dl="${esc(s.login)}">${esc(t('del'))}</button></div></td></tr>`; }).join('')}
    </tbody></table>`}
  </div>`;
  const aq = $('aq'); aq.oninput = () => { AQ = aq.value; const pos = aq.selectionStart; renderAdmin(); const n2 = $('aq'); n2.focus(); n2.setSelectionRange(pos, pos); };
  $('addBtn').onclick = () => studentForm(null);
  box.querySelectorAll('[data-at]').forEach((b) => b.onclick = () => showAttempts(S.students.find((s) => s.login === b.dataset.at)));
  box.querySelectorAll('[data-ed]').forEach((b) => b.onclick = () => studentForm(S.students.find((s) => s.login === b.dataset.ed)));
  box.querySelectorAll('[data-bl]').forEach((b) => b.onclick = async () => { const s = S.students.find((x) => x.login === b.dataset.bl); b.disabled = true; try { await api('student-save', { ...s, active: !s.active }); await loadStudents(); toast(t('saved')); } catch (e) { toast(t('errNet')); b.disabled = false; } });
  box.querySelectorAll('[data-dl]').forEach((b) => b.onclick = () => {
    const s = S.students.find((x) => x.login === b.dataset.dl);
    dialog(`<h3>${esc(t('delH'))}</h3><p style="color:var(--mut)"><b style="color:#fff">${esc(s.name)}</b> (${esc(s.login)}) — ${esc(t('delP'))}</p><div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn ghost" id="dn">${esc(t('cancel'))}</button><button class="btn danger" id="dy">${esc(t('del'))}</button></div>`, () => {
      $('dn').onclick = closeDlg;
      $('dy').onclick = async () => { $('dy').disabled = true; try { await api('student-delete', { login: s.login }); closeDlg(); await loadStudents(); } catch (e) { toast(t('errNet')); $('dy').disabled = false; } };
    });
  });
}
async function showAttempts(s) {
  dialog(`<h3>${esc(t('attH'))}</h3><p style="color:var(--mut);margin:2px 0 12px">${esc(s.name)} · <code>${esc(s.login)}</code></p><div id="attBox" class="empty">…</div><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" id="ax">${esc(t('close'))}</button></div>`, () => { $('ax').onclick = closeDlg; });
  $('dlgBox').parentElement.classList.add('wide');
  let list = [];
  try { list = (await api('student-attempts', { login: s.login })).attempts || []; } catch (e) { $('attBox').textContent = t('errNet'); return; }
  if (!$('attBox')) return;
  if (!list.length) { $('attBox').textContent = t('noAtt'); return; }
  const secT = (x) => x ? Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0') : '';
  $('attBox').className = 'att';
  $('attBox').innerHTML = list.map((a) => {
    const title = keyTitle(a.key);
    const pct = Math.round(a.score / Math.max(1, a.total) * 100);
    const when = new Date(a.at).toLocaleString(LANG === 'ru' ? 'ru-RU' : 'kk-KZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    const rows = (a.ans || []).map(([ref, ch, ok], k) => {
      const f = qByRef(ref); if (!f) return '';
      const q = f.q, mine = ch >= 0 ? L(q.o[ch]) : t('noAns');
      return `<li class="${ok ? 'aok' : 'abad'}"><div class="aq">${esc(L(q.q))}</div>
        <div class="aa me">${esc(t('yourAns'))}: <b>${ch >= 0 ? 'ABCDE'[ch] + ') ' : ''}${esc(mine)}</b>${ok ? ' ✓' : ''}</div>
        ${ok ? '' : `<div class="aa ok">${esc(t('correctAns'))}: <b>${'ABCDE'[q.a]}) ${esc(L(q.o[q.a]))}</b></div>`}</li>`;
    }).join('');
    return `<details class="glass"><summary><span><b>${esc(title)}</b><br><span style="color:var(--mut);font-size:13px">${esc(when)}${a.sec ? ' · ' + esc(t('spent')) + ' ' + secT(a.sec) : ''}</span></span>${olParse(a.key) ? `<span class="badge ${a.score >= 2 ? 'b-ok' : a.score >= 1 ? 'b-warn' : 'b-bad'}">${esc(a.score >= 2 ? t('olOk') : a.score >= 1 ? t('olPart') : t('olNo'))}</span>` : `<span class="badge ${pct >= 80 ? 'b-ok' : pct >= 50 ? 'b-warn' : 'b-bad'}">${a.score}/${a.total} · ${pct}%</span>`}</summary><ol>${rows}</ol></details>`;
  }).join('');
}
const TR = { 'а': 'a', 'ә': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'ғ': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'i', 'к': 'k', 'қ': 'q', 'л': 'l', 'м': 'm', 'н': 'n', 'ң': 'n', 'о': 'o', 'ө': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ұ': 'u', 'ү': 'u', 'ф': 'f', 'х': 'h', 'һ': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sh', 'ъ': '', 'ы': 'y', 'і': 'i', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya' };
function suggestLogin(name) {
  const parts = name.toLowerCase().split(/\s+/).filter(Boolean).map((w) => [...w].map((c) => TR[c] ?? c).join('').replace(/[^a-z0-9]/g, ''));
  let base = parts.length >= 2 ? parts[1] + '.' + parts[0] : (parts[0] || 'student');
  base = base.slice(0, 24) || 'student';
  let l = base, i = 2; while (S.students.some((s) => s.login === l)) l = base + i++;
  return l;
}
function genPass() { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; const r = crypto.getRandomValues(new Uint32Array(8)); return [...r].map((x) => a[x % a.length]).join(''); }
function studentForm(s) {
  const isNew = !s;
  dialog(`<h3>${esc(isNew ? t('addH') : t('editH'))}</h3>
  <form id="sf" novalidate>
    <label for="sName">${esc(t('fName'))}</label><input id="sName" value="${esc(s ? s.name : '')}" maxlength="80" required>
    <div class="grid2"><div><label for="sGrade">${esc(t('fGrade'))}</label><input id="sGrade" value="${esc(s ? s.grade : '')}" maxlength="10" placeholder="8"></div>
    <div><label for="sPhone">${esc(t('fPhone'))}</label><input id="sPhone" value="${esc(s ? s.phone : '')}" maxlength="30" inputmode="tel" placeholder="+7 7__ ___ __ __"></div></div>
    <label>${esc(t('fTarif'))}</label>
    <div class="tarifs"><label class="tarif"><input type="radio" name="tf" value="one" ${s && pkgOf(s) !== 'all' ? 'checked' : ''}><b>${esc(t('pkgOne'))}</b><span>${money(CFG.prices.one)}</span></label><label class="tarif"><input type="radio" name="tf" value="all" ${!s || pkgOf(s) === 'all' ? 'checked' : ''}><b>${esc(t('pkgAll'))}</b><span>${money(CFG.prices.all)}</span></label></div>
    <div id="sTrkWrap"><label for="sTrk">${esc(t('fTrk'))}</label><select id="sTrk">${TRACKS.map((tr) => `<option value="${tr.id}" ${s && pkgOf(s) === tr.id ? 'selected' : ''}>${esc(L(tr.t))}</option>`).join('')}</select></div>
    <input type="hidden" id="sPkg" value="${s ? pkgOf(s) : 'all'}">
    <label for="sLogin">${esc(t('fLogin'))}</label><input id="sLogin" value="${esc(s ? s.login : '')}" ${isNew ? '' : 'readonly'} autocapitalize="none" spellcheck="false" maxlength="32">
    <label for="sPass">${esc(isNew ? t('fPass') : t('fPassKeep'))}</label>
    <div class="row" style="flex-wrap:nowrap"><input id="sPass" value="${isNew ? genPass() : ''}" autocomplete="new-password" spellcheck="false"><button type="button" class="btn sm ghost" id="sGen">${esc(t('gen'))}</button></div>
    <label class="chk"><input type="checkbox" id="sPaid" ${!s || s.paid ? 'checked' : ''}> ${esc(t('fPaid'))}</label>
    <label class="chk"><input type="checkbox" id="sActive" ${!s || s.active ? 'checked' : ''}> ${esc(t('fActive'))}</label>
    <label for="sNote">${esc(t('fNote'))}</label><input id="sNote" value="${esc(s ? s.note : '')}" maxlength="200">
    <div class="err" id="sErr"></div>
    <div class="row" style="justify-content:flex-end"><button type="button" class="btn ghost" id="sCancel">${esc(t('cancel'))}</button><button class="btn" id="sSave">${esc(t('save'))}</button></div>
  </form>`, () => {
    let touched = !isNew;
    $('sLogin').oninput = () => { touched = true; };
    $('sName').oninput = () => { if (!touched) $('sLogin').value = suggestLogin($('sName').value); };
    $('sGen').onclick = () => { $('sPass').value = genPass(); };
    const syncPkg = () => { const one = document.querySelector('input[name=tf]:checked').value === 'one'; $('sTrkWrap').classList.toggle('hidden', !one); $('sPkg').value = one ? $('sTrk').value : 'all'; };
    let pkgTouched = !isNew;
    document.querySelectorAll('input[name=tf]').forEach((r) => r.onchange = () => { pkgTouched = true; syncPkg(); });
    $('sTrk').onchange = () => { pkgTouched = true; syncPkg(); };
    $('sGrade').oninput = () => { if (pkgTouched) return; const g = ($('sGrade').value.match(/\d+/) || [])[0]; const id = { 7: 'c7', 8: 'base', 9: 'c9', 10: 'c10', 11: 'c11' }[g]; if (id && TRACKS.some((x) => x.id === id)) { $('sTrk').value = id; document.querySelector('input[name=tf][value=one]').checked = true; } syncPkg(); };
    syncPkg();
    $('sCancel').onclick = closeDlg;
    $('sf').onsubmit = async (e) => {
      e.preventDefault();
      const body = { isNew, name: $('sName').value.trim(), grade: $('sGrade').value.trim(), phone: $('sPhone').value.trim(), pkg: $('sPkg').value, login: $('sLogin').value.trim().toLowerCase(), password: $('sPass').value.trim(), paid: $('sPaid').checked, active: $('sActive').checked, note: $('sNote').value.trim() };
      if (!body.name) return $('sErr').textContent = t('eName');
      if (!/^[a-z0-9._-]{3,32}$/.test(body.login)) return $('sErr').textContent = t('eLogin');
      if ((isNew || body.password) && body.password.length < 4) return $('sErr').textContent = t('ePass');
      $('sSave').disabled = true; $('sErr').textContent = '';
      try {
        await api('student-save', body);
        await loadStudents();
        if (body.password) showCred(body);
        else { closeDlg(); toast(t('saved')); }
      } catch (err) {
        $('sErr').textContent = err.code === 'exists' ? t('eExists') : err.code === 'bad_login' ? t('eLogin') : err.code === 'short_password' ? t('ePass') : t('errNet');
        $('sSave').disabled = false;
      }
    };
  });
}
function showCred(b) {
  const url = location.origin + location.pathname;
  const txt = t('credText').replace('{url}', url).replace('{login}', b.login).replace('{pass}', b.password);
  dialog(`<h3>${esc(t('saved'))} ✓</h3><p style="color:var(--mut);margin:4px 0 0">${esc(b.name)}</p>
  <div class="cred"><div style="color:var(--mut);font-size:13px;margin-bottom:8px">${esc(t('credH'))}</div>
  <div>${esc(t('login'))}: <code>${esc(b.login)}</code></div><div>${esc(t('password'))}: <code>${esc(b.password)}</code></div></div>
  <div class="row" style="justify-content:flex-end;margin-top:18px"><button class="btn ghost" id="cc">${esc(t('copy'))}</button><button class="btn" id="cx">${esc(t('close'))}</button></div>`, () => {
    $('cc').onclick = () => copyText(txt); $('cx').onclick = closeDlg;
  });
}

// ---------------- Іске қосу ----------------
(async () => {
  renderStatic();
  await detect();
  renderStatic();
  if (S.token && S.role === 'student') {
    try { const r = await api('me'); S.student = r.student; S.progress = r.progress || {}; pickTrack(); } catch (e) { S.token = null; S.role = null; LS.del('av_tok'); LS.del('av_role'); }
  }
  if (S.token && S.role === 'admin') loadStudents();
  const h = location.hash.slice(1);
  go(['home', 'login', 'cabinet', 'admin'].includes(h) ? h : 'home', false);
})();

// Atomverse — оқушы панелі: білім картасы (граф) + бөлімдер көрінісі + талдау
// app.js-тен кейін жүктеледі; оның глобал функциялары мен айнымалыларын пайдаланады.
(function () {
  const TX2 = {
    kk: {
      hi: 'Сәлем', map: 'Білім картасы', mapSub: 'Түйінді басыңыз: пән → бөлім → тапсырма. Тышқанмен жылжытып, дөңгелекпен үлкейтіңіз.',
      secMods: 'Модульдер', secMock: 'Сынақ олимпиада', secVar: 'Тест нұсқалары', secOl: 'Олимпиада есептері', secErr: 'Қатемен жұмыс',
      stProg: 'жалпы прогресс', stAvg: 'орташа нәтиже', stTests: 'тапсырылған тест', stErr: 'қатемен жұмыс',
      search: 'Іздеу: модуль, нұсқа, пән…', myPlan: 'Менің жоспарым', analysis: 'Талдау', close: 'Жабу',
      warnH: 'Назар аудар', nextH: 'Келесі қадам', warnNone: 'Әлсіз тақырып жоқ. Жарайсыз!', nextNone: 'Барлық тапсырма басталған. Нәтижені жақсартыңыз!',
      lowRes: 'нәтиже', notStarted: 'әлі басталмаған', errN: 'қайта шығаратын есеп',
      legOk: 'Орындалды', legPart: 'Жартылай', legBad: 'Төмен / қате', legNew: 'Жаңа',
      done: 'орындалды', items: 'тапсырма', open: 'Ашу', startB: 'Бастау', again: 'Қайта тапсыру', solB: 'Шешімдерді ашу',
      result: 'Нәтиже', tries: 'талпыныс', best: 'ең жақсы', last: 'соңғы', secChart: 'Бөлім бойынша нәтижелер', none: '—',
      qN: 'сұрақ', probN: 'есеп', fullN: 'толық шығарылды', varT: 'Нұсқа', back: '← Картаға қайту', viewMap: 'Карта', viewList: 'Бөлімдер', pick: 'Тізімнен тапсырманы таңдаңыз', noMatch: 'Ештеңе табылмады'
    },
    ru: {
      hi: 'Привет', map: 'Карта знаний', mapSub: 'Нажмите на узел: предмет → раздел → задание. Перетаскивайте мышью, масштаб — колесом.',
      secMods: 'Модули', secMock: 'Пробная олимпиада', secVar: 'Варианты тестов', secOl: 'Олимпиадные задачи', secErr: 'Работа над ошибками',
      stProg: 'общий прогресс', stAvg: 'средний результат', stTests: 'тестов пройдено', stErr: 'работа над ошибками',
      search: 'Поиск: модуль, вариант, предмет…', myPlan: 'Мой план', analysis: 'Анализ', close: 'Закрыть',
      warnH: 'Обратите внимание', nextH: 'Следующий шаг', warnNone: 'Слабых тем нет. Отлично!', nextNone: 'Все задания начаты. Улучшайте результаты!',
      lowRes: 'результат', notStarted: 'ещё не начато', errN: 'задач для повторного решения',
      legOk: 'Выполнено', legPart: 'Частично', legBad: 'Низкий / ошибка', legNew: 'Новое',
      done: 'выполнено', items: 'заданий', open: 'Открыть', startB: 'Начать', again: 'Пройти снова', solB: 'Открыть решения',
      result: 'Результат', tries: 'попыток', best: 'лучший', last: 'последний', secChart: 'Результаты по разделу', none: '—',
      qN: 'вопросов', probN: 'задач', fullN: 'решено полностью', varT: 'Вариант', back: '← К карте', viewMap: 'Карта', viewList: 'Разделы', pick: 'Выберите задание из списка', noMatch: 'Ничего не найдено'
    }
  };
  const T2 = (k) => (TX2[LANG] || TX2.kk)[k] || k;
  const CV = window.AV_CABVIEW = window.AV_CABVIEW || { mode: 'map', track: null, sec: null, item: null, ana: false, q: '' };

  // ---------- Деректер моделі: пән → бөлім → тапсырма ----------
  const stOf = (pct) => pct == null ? 'new' : pct >= 80 ? 'ok' : pct >= 50 ? 'part' : 'bad';
  function model() {
    const P = S.progress || {};
    return myTracks().map((tr) => {
      const secs = [];
      if (tr.mods.length) secs.push({ id: 'mods', t: T2('secMods'), items: tr.mods.map((m, i) => ({ key: m.id, t: (i + 1) + '. ' + L(m.t), short: String(i + 1), pct: pctOf(P[m.id]), p: P[m.id], meta: m.qs.length + ' ' + T2('qN'), open: () => { setTrack(tr.id); SUB = { type: 'module', i }; } })) });
      if (tr.mock && tr.mods.length) secs.push({ id: 'mock', t: T2('secMock'), items: [{ key: tr.mock, t: T2('secMock'), short: '★', pct: pctOf(P[tr.mock]), p: P[tr.mock], meta: '15 мин', open: () => { setTrack(tr.id); startMock(); return true; } }] });
      if (VAR && hasVar(tr)) { const M = VAR.meta(tr.id); secs.push({ id: 'var', t: T2('secVar'), items: Array.from({ length: VAR.count }, (_, i) => { const k = VAR.key(tr.id, i + 1); return { key: k, t: T2('varT') + ' ' + (i + 1), short: String(i + 1), pct: pctOf(P[k]), p: P[k], meta: M.per + ' ' + T2('qN') + ' · ' + M.minutes + ' мин', open: () => { setTrack(tr.id); startExam(tr.id, i + 1); return true; } }; }) }); }
      if (tr.ol && OL[tr.id]) {
        secs.push({ id: 'ol', t: T2('secOl'), items: Array.from({ length: 10 }, (_, i) => { const ks = [1, 2, 3, 4, 5].map((k) => P[olKey(tr.ol, i + 1, k)]); const n = ks.filter(Boolean).length, ok = ks.filter((x) => x && x.best >= 2).length;
          return { key: 'olv' + tr.ol + '-' + (i + 1), t: T2('varT') + ' ' + (i + 1), short: String(i + 1), pct: n ? Math.round(ks.reduce((a, x) => a + (x ? x.best : 0), 0) / 10 * 100) : null, olp: ks, meta: '5 ' + T2('probN') + ' · ' + ok + '/5 ' + T2('fullN'), open: () => { setTrack(tr.id); SUB = { type: 'olv', v: i + 1, open: {} }; } }; }) });
        const errs = Object.keys(P).filter((k) => (olParse(k) || {}).track === tr.id && P[k].best < 2).length;
        secs.push({ id: 'err', t: T2('secErr'), items: [{ key: 'olerr-' + tr.id, t: T2('secErr'), short: '!', pct: null, err: errs, st: errs ? 'bad' : (Object.keys(P).some((k) => (olParse(k) || {}).track === tr.id) ? 'ok' : 'new'), meta: errs + ' ' + T2('errN'), open: () => { setTrack(tr.id); SUB = { type: 'olerr', open: {} }; } }] });
      }
      secs.forEach((s) => s.items.forEach((it) => { it.st = it.st || stOf(it.pct); it.tr = tr; it.sec = s; }));
      const all = secs.flatMap((s) => s.items.filter((x) => x.sec.id !== 'err'));
      const dn = all.filter((x) => x.pct != null);
      return { tr, secs, total: all.length, done: dn.length, avg: dn.length ? Math.round(dn.reduce((a, x) => a + x.pct, 0) / dn.length) : null };
    });
  }
  function openItem(it) { const r = it.open(); scrollTo(0, 0); if (r !== true) renderCabinet(); }

  // ---------- Негізгі көрініс ----------
  window.renderMapHome = function () {
    document.body.classList.add('cabx');
    const box = $('cab'), M = model(), first = String(S.student.name || '').split(/\s+/)[0] || S.student.login;
    const items = M.flatMap((m) => m.secs.flatMap((s) => s.items)).filter((x) => x.sec.id !== 'err');
    const done = items.filter((x) => x.pct != null), tot = items.length;
    const avg = done.length ? Math.round(done.reduce((a, x) => a + x.pct, 0) / done.length) : null;
    const tests = done.filter((x) => x.sec.id === 'var' || x.sec.id === 'mock').length;
    const errs = M.flatMap((m) => m.secs.flatMap((s) => s.items)).filter((x) => x.sec.id === 'err').reduce((a, x) => a + x.err, 0) + done.filter((x) => x.pct < 50 && x.sec.id !== 'ol').length;
    if (CV.mode === 'track' && M.some((m) => m.tr.id === CV.track)) return renderDrill(M, first);
    CV.mode = 'map';
    box.innerHTML = `<div class="mx">
      <div class="mx-top"><div><span class="mx-kick">${esc(pkgLabel(pkgOf(S.student)))}</span><h2>${esc(T2('hi'))}, ${esc(first)}</h2><p>${esc(T2('mapSub'))}</p></div>
        <div class="mx-seg"><button class="on">${esc(T2('viewMap'))}</button><button id="mxList">${esc(T2('viewList'))}</button></div></div>
      <div class="mx-stage" id="mxStage"><canvas id="mxc"></canvas>
        <div class="mx-tools"><button data-z="1" aria-label="+">+</button><button data-z="-1" aria-label="−">−</button><button data-z="0" aria-label="reset">⟲</button></div>
        <div class="mx-legend"><span><i class="lg ok"></i>${esc(T2('legOk'))}</span><span><i class="lg part"></i>${esc(T2('legPart'))}</span><span><i class="lg bad"></i>${esc(T2('legBad'))}</span><span><i class="lg new"></i>${esc(T2('legNew'))}</span></div>
        <div class="mx-tip hidden" id="mxTip"></div>
        <div class="mx-dockwrap">
          <div class="mx-ana ${CV.ana ? '' : 'hidden'}" id="mxAna"></div>
          <div class="mx-dock">
            <div class="mx-stats">
              <div><span>${esc(T2('stProg'))}</span><b>↗ ${tot ? Math.round(done.length / tot * 100) : 0}%</b></div>
              <div><span>${esc(T2('stAvg'))}</span><b>◎ ${avg == null ? '—' : avg + '%'}</b></div>
              <div><span>${esc(T2('stTests'))}</span><b>▤ ${tests}</b></div>
              <div><span>${esc(T2('stErr'))}</span><b class="${errs ? 'warn' : ''}">⚑ ${errs}</b></div>
            </div>
            <div class="mx-ask"><input id="mxQ" placeholder="${esc(T2('search'))}" value="${esc(CV.q)}" autocomplete="off"><button id="mxGo" aria-label="go">➤</button></div>
            <div class="mx-row"><button id="mxPlan" class="mx-chip">◉ ${esc(T2('myPlan'))}</button><span class="mx-cnt">${done.length}/${tot} ${esc(T2('done'))}</span><button id="mxAnaB" class="mx-chip ana ${CV.ana ? 'on' : ''}">✦ ${esc(T2('analysis'))}</button></div>
          </div>
        </div>
      </div></div>`;
    renderAna(M);
    $('mxAnaB').onclick = () => { CV.ana = !CV.ana; $('mxAna').classList.toggle('hidden', !CV.ana); $('mxAnaB').classList.toggle('on', CV.ana); };
    $('mxPlan').onclick = () => { CV.mode = 'track'; CV.track = (M.find((m) => m.tr.id === TK) || M[0]).tr.id; CV.sec = null; CV.item = null; renderCabinet(); };
    $('mxList').onclick = () => $('mxPlan').onclick();
    startGraph(M);
  };

  function renderAna(M) {
    const all = M.flatMap((m) => m.secs.flatMap((s) => s.items));
    const weak = all.filter((x) => (x.pct != null && x.pct < 70) || (x.sec.id === 'err' && x.err)).sort((a, b) => (a.pct ?? -1) - (b.pct ?? -1)).slice(0, 3);
    const cur = M.find((m) => m.tr.id === TK) || M[0];
    const next = [cur, ...M.filter((m) => m !== cur)].flatMap((m) => m.secs.flatMap((s) => s.items)).filter((x) => x.pct == null && x.sec.id !== 'err').slice(0, 2);
    const card = (x, kind) => `<button class="mx-ac ${kind}" data-ak="${esc(x.key)}"><div><b>${kind === 'bad' ? '⚠ ' : '→ '}${esc(x.t)}</b><span>${esc(L(x.tr.t))} · ${esc(x.sec.t)}</span></div><em>${x.sec.id === 'err' ? x.err + ' ' + esc(T2('errN')) : x.pct != null ? esc(T2('lowRes')) + ' ' + x.pct + '%' : esc(T2('notStarted'))} ↗</em></button>`;
    $('mxAna').innerHTML = `<div class="mx-ah"><span>✦ ${esc(T2('analysis').toUpperCase())}</span><button id="mxAnaX" aria-label="${esc(T2('close'))}">✕</button></div>
      <div class="mx-ag">${esc(T2('warnH'))}</div>${weak.length ? weak.map((x) => card(x, 'bad')).join('') : `<p class="mx-an">${esc(T2('warnNone'))}</p>`}
      <div class="mx-ag">${esc(T2('nextH'))}</div>${next.length ? next.map((x) => card(x, 'next')).join('') : `<p class="mx-an">${esc(T2('nextNone'))}</p>`}`;
    $('mxAnaX').onclick = () => { CV.ana = false; $('mxAna').classList.add('hidden'); $('mxAnaB').classList.remove('on'); };
    $('mxAna').querySelectorAll('[data-ak]').forEach((b) => b.onclick = () => { const it = all.find((x) => x.key === b.dataset.ak); if (it) openItem(it); });
  }

  // ---------- Граф (canvas) ----------
  let RAF = 0;
  const COL = { ok: [77, 240, 196], part: [255, 196, 107], bad: [255, 107, 138], new: [104, 160, 170] };
  function startGraph(M) {
    cancelAnimationFrame(RAF);
    const cv = $('mxc'), stage = $('mxStage'), ctx = cv.getContext('2d'), tip = $('mxTip');
    const nodes = [], edges = [];
    const root = { x: 0, y: 0, r: 30, kind: 'root', label: S.student.name || S.student.login, d: 0 }; nodes.push(root);
    const nT = M.length, R1 = nT === 1 ? 0 : 160, R2 = nT === 1 ? 190 : 330, R3 = nT === 1 ? 330 : 480;
    M.forEach((m, ti) => {
      const a0 = -Math.PI / 2 + ti / nT * Math.PI * 2, W = Math.PI * 2 / nT;
      const tn = nT === 1 ? root : { x: Math.cos(a0) * R1, y: Math.sin(a0) * R1, r: 17, kind: 'track', label: L(m.tr.t), sub: m.done + '/' + m.total, m, d: 1 };
      if (tn !== root) { nodes.push(tn); edges.push({ a: root, b: tn, w: 2.6, kind: 'gold' }); } else { root.label = L(m.tr.t); root.m = m; root.kind = 'root1'; }
      const nS = m.secs.length;
      m.secs.forEach((s, si) => {
        const as = nT === 1 ? -Math.PI / 2 + si / nS * Math.PI * 2 : a0 + (nS === 1 ? 0 : (si / nS - (nS - 1) / (2 * nS)) * W * 0.92);
        const sn = { x: Math.cos(as) * R2, y: Math.sin(as) * R2, r: 11, kind: 'sec', label: s.t, s, m, d: 2 };
        const ok = s.items.filter((x) => x.st === 'ok').length; sn.sub = ok + '/' + s.items.length;
        nodes.push(sn); edges.push({ a: tn, b: sn, w: 1.6, kind: 'violet' });
        const nI = s.items.length, span = nT === 1 ? Math.min(Math.PI * 2 / nS * 0.8, 1.7) : Math.min(W / nS * 0.95, 1.1);
        s.items.forEach((it, ii) => {
          const ai = as + (nI === 1 ? 0 : (ii / (nI - 1) - 0.5) * span);
          const rr = R3 + (nI > 6 ? (ii % 2) * 46 : 0);
          const n = { x: Math.cos(ai) * rr, y: Math.sin(ai) * rr, r: s.id === 'err' ? 8 : 5.5, kind: 'item', label: it.t, short: it.short, it, m, d: 3 };
          nodes.push(n); edges.push({ a: sn, b: n, w: 0.9, kind: 'teal', st: it.st });
        });
      });
    });
    nodes.forEach((n) => { n.bx = n.x; n.by = n.y; });
    // жұлдыздар
    const stars = Array.from({ length: 140 }, (_, i) => ({ x: (Math.sin(i * 91.7) * 0.5 + 0.5), y: (Math.cos(i * 37.3) * 0.5 + 0.5), r: (i % 7 === 0 ? 1.4 : 0.7), p: i * 0.37 }));
    const parts = edges.map((e, i) => ({ e, t: (i * 0.137) % 1, v: 0.12 + (i % 5) * 0.03 }));
    let W = 0, H = 0, CY = 0, DPR = 1, cam = { x: 0, y: 0, z: 1 }, fit = 1, hover = null, t0 = performance.now(), drag = null, moved = false;
    const q = () => (CV.q || '').trim().toLowerCase();
    const match = (n) => q() && (String(n.label).toLowerCase().includes(q()) || (n.m && L(n.m.tr.t).toLowerCase().includes(q()) && n.kind !== 'item'));
    function resize() {
      const r = stage.getBoundingClientRect(), mob = innerWidth <= 700; DPR = Math.min(2, devicePixelRatio || 1); W = r.width; H = mob ? Math.round(innerHeight * 0.58) : r.height;
      cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      CY = mob ? H / 2 : (H - 190) / 2 + 6;
      const av = mob ? H : H - 190, ax = mob ? 1 : Math.max(1, Math.min(1.9, W / av * 0.8)), ay = mob ? Math.max(1, Math.min(1.7, H / W * 0.85)) : 1;
      nodes.forEach((n) => { n.x = n.bx * ax; n.y = n.by * ay; }); const ex = Math.max(...nodes.map((n) => Math.abs(n.x))) + 70, ey = Math.max(...nodes.map((n) => Math.abs(n.y))) + 34; fit = Math.min((W - 30) / (2 * ex), ((mob ? H : H - 190) - 20) / (2 * ey)); if (!drag) cam.z = Math.max(cam.z, 0.01);
    }
    resize(); cam.z = fit * 0.35;
    const ro = new ResizeObserver(() => resize()); ro.observe(stage);
    const toScr = (n) => [W / 2 + (n.x - cam.x) * cam.z, CY + (n.y - cam.y) * cam.z];
    const toWorld = (sx, sy) => [(sx - W / 2) / cam.z + cam.x, (sy - CY) / cam.z + cam.y];
    let target = { z: fit, x: 0, y: 0 };
    function frame(now) {
      if (!cv.isConnected) { ro.disconnect(); return; }
      const T = (now - t0) / 1000;
      cam.z += (target.z - cam.z) * 0.07; cam.x += (target.x - cam.x) * 0.07; cam.y += (target.y - cam.y) * 0.07;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
      // фон
      const g = ctx.createRadialGradient(W / 2, CY, 10, W / 2, CY, Math.max(W, H) * 0.75);
      g.addColorStop(0, 'rgba(30,80,74,.55)'); g.addColorStop(0.55, 'rgba(10,32,32,.35)'); g.addColorStop(1, 'rgba(3,10,12,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      stars.forEach((s) => { ctx.globalAlpha = 0.25 + 0.25 * Math.sin(T * 1.3 + s.p); ctx.fillStyle = '#bfeee4'; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;
      const hl = hover ? new Set([hover, ...pathOf(hover)]) : null, anyQ = !!q();
      // сызықтар
      ctx.lineCap = 'round';
      edges.forEach((e) => {
        const appear = Math.min(1, Math.max(0, (T - 0.25 * e.b.d) * 1.6)); if (appear <= 0) return;
        const [x1, y1] = toScr(e.a), [x2r, y2r] = toScr(e.b), x2 = x1 + (x2r - x1) * appear, y2 = y1 + (y2r - y1) * appear;
        const lit = hl ? hl.has(e.b) : anyQ ? match(e.b) || match(e.a) : false, dim = (hl && !lit) || (anyQ && !lit);
        const gr = ctx.createLinearGradient(x1, y1, x2, y2);
        if (e.kind === 'gold') { gr.addColorStop(0, 'rgba(255,226,160,.95)'); gr.addColorStop(1, 'rgba(255,170,190,.55)'); }
        else if (e.kind === 'violet') { gr.addColorStop(0, 'rgba(255,190,210,.6)'); gr.addColorStop(1, 'rgba(170,140,255,.55)'); }
        else { const c = COL[e.st]; gr.addColorStop(0, 'rgba(170,140,255,.35)'); gr.addColorStop(1, `rgba(${c},.55)`); }
        ctx.strokeStyle = gr; ctx.globalAlpha = dim ? 0.18 : lit ? 1 : 0.8;
        ctx.lineWidth = e.w * (lit ? 1.8 : 1) * Math.max(0.6, Math.min(1.4, cam.z / fit));
        if (e.kind !== 'teal') { ctx.shadowColor = e.kind === 'gold' ? 'rgba(255,210,140,.9)' : 'rgba(190,150,255,.7)'; ctx.shadowBlur = 10; }
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      // ағын бөлшектері
      parts.forEach((p) => {
        if (T < 0.25 * p.e.b.d + 0.6) return;
        p.t = (p.t + p.v / 60) % 1; const [x1, y1] = toScr(p.e.a), [x2, y2] = toScr(p.e.b);
        const x = x1 + (x2 - x1) * p.t, y = y1 + (y2 - y1) * p.t, dim = (hl && !hl.has(p.e.b)) || (anyQ && !(match(p.e.b) || match(p.e.a)));
        ctx.globalAlpha = dim ? 0.1 : 0.9 * Math.sin(p.t * Math.PI);
        ctx.fillStyle = p.e.kind === 'gold' ? '#fff2cc' : p.e.kind === 'violet' ? '#e9dcff' : '#c8fff1';
        ctx.beginPath(); ctx.arc(x, y, p.e.kind === 'teal' ? 1.3 : 2, 0, 7); ctx.fill();
      });
      ctx.globalAlpha = 1;
      // түйіндер
      nodes.forEach((n) => {
        const appear = Math.min(1, Math.max(0, (T - 0.25 * n.d - 0.15) * 2)); if (appear <= 0) return;
        const [x, y] = toScr(n), lit = hl ? hl.has(n) : anyQ ? match(n) : true, k = Math.max(0.42, Math.min(1.5, cam.z * 1.15));
        const r = n.r * k * appear * (n === hover ? 1.25 : 1) * (n.kind === 'root' || n.kind === 'root1' ? 1 + 0.04 * Math.sin(T * 2) : 1);
        ctx.globalAlpha = lit ? 1 : 0.22;
        let c1, c2, glow;
        if (n.kind === 'root' || n.kind === 'root1') { c1 = '#fff6dc'; c2 = '#c98a2e'; glow = 'rgba(255,205,120,.95)'; }
        else if (n.kind === 'track') { c1 = '#ffd7e4'; c2 = '#d8456f'; glow = 'rgba(255,110,150,.8)'; }
        else if (n.kind === 'sec') { c1 = '#efe6ff'; c2 = '#7b54e8'; glow = 'rgba(160,120,255,.8)'; }
        else { const c = COL[n.it.st]; c1 = `rgb(${c.map((v) => Math.min(255, v + 90))})`; c2 = `rgb(${c.map((v) => v * 0.55)})`; glow = `rgba(${c},.85)`; }
        ctx.shadowColor = glow; ctx.shadowBlur = n.kind === 'item' ? 8 : 22;
        const gg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
        gg.addColorStop(0, c1); gg.addColorStop(1, c2); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        if (n.kind === 'root' || n.kind === 'root1') { // күн тәрізді сақина
          ctx.strokeStyle = 'rgba(255,220,150,.55)'; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y, r * (1.35 + i * 0.28) + Math.sin(T * 1.5 + i) * 2, 0, 7); ctx.globalAlpha = (lit ? 0.5 : 0.15) / (i + 1); ctx.stroke(); }
          ctx.globalAlpha = lit ? 1 : 0.22;
        }
        // белгілер
        const zr = cam.z / fit, nearHover = hover && (hover === n || (n.m && hover.m === n.m && n.kind === 'sec' && hover.kind !== 'item'));
        const showLbl = (n.kind === 'root' && n === hover) || n.kind === 'root1' || n.kind === 'track' || (n.kind === 'sec' && (M.length <= 2 || zr > 1.25 || nearHover)) || n === hover || (n.kind === 'item' && zr > 1.9) || (anyQ && match(n));
        if (showLbl && appear > 0.6) {
          const fs = innerWidth <= 700 ? 0.86 : 1; ctx.font = `${n.kind === 'item' ? 600 : 700} ${Math.round((n.kind === 'root' || n.kind === 'root1' ? 14 : n.kind === 'track' ? 13 : 12) * fs)}px Montserrat, Inter, sans-serif`;
          ctx.fillStyle = '#eafffa'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 6;
          const isRoot = n.kind === 'root' || n.kind === 'root1', left = !isRoot && n.x < -4;
          ctx.textAlign = isRoot ? 'center' : left ? 'right' : 'left';
          const lx = isRoot ? x : left ? x - r - 7 : x + r + 7, ly = isRoot ? y + r * 1.9 + 10 : y;
          ctx.fillText(n.kind === 'item' && zr <= 1.9 && n !== hover ? n.short : n.label, lx, ly);
          if (n.sub) { ctx.font = '600 10.5px Inter, sans-serif'; ctx.fillStyle = 'rgba(190,240,228,.75)'; ctx.fillText(n.sub, lx, ly + 14); }
          ctx.shadowBlur = 0; ctx.textAlign = 'left';
        } else if (n.kind === 'item' && appear > 0.6 && (cam.z / fit > 1.25 || M.length <= 2)) {
          ctx.font = '600 9.5px Inter, sans-serif'; ctx.fillStyle = 'rgba(200,245,235,.7)'; ctx.textBaseline = 'middle'; ctx.textAlign = n.x < 0 ? 'right' : 'left'; ctx.fillText(n.short, n.x < 0 ? x - r - 4 : x + r + 4, y); ctx.textAlign = 'left';
        }
        ctx.globalAlpha = 1;
      });
      RAF = requestAnimationFrame(frame);
    }
    function pathOf(n) { const out = []; let cur = n; for (let i = 0; i < 4; i++) { const e = edges.find((x) => x.b === cur); if (!e) break; out.push(e.a); cur = e.a; } edges.forEach((e) => { if (e.a === n) out.push(e.b); }); return out; }
    function hit(sx, sy) { let best = null, bd = 1e9; const k = Math.max(0.42, Math.min(1.5, cam.z * 1.15)); nodes.forEach((n) => { const [x, y] = toScr(n), d = Math.hypot(x - sx, y - sy); if (d < Math.max(12, n.r * k + 6) && d < bd) { bd = d; best = n; } }); return best; }
    function showTip(n, sx, sy) {
      if (!n) { tip.classList.add('hidden'); return; }
      let h = '';
      if (n.kind === 'item') { const it = n.it; h = `<b>${esc(it.t)}</b><span>${esc(L(it.tr.t))} · ${esc(it.sec.t)}</span><em class="st-${it.st}">${it.sec.id === 'err' ? it.err + ' ' + esc(T2('errN')) : it.pct == null ? esc(T2('legNew')) : it.pct + '%'}</em>`; }
      else if (n.kind === 'sec') h = `<b>${esc(n.label)}</b><span>${esc(L(n.m.tr.t))} · ${esc(n.sub)} ${esc(T2('done'))}</span>`;
      else if (n.m) h = `<b>${esc(L(n.m.tr.t))}</b><span>${n.m.done}/${n.m.total} ${esc(T2('done'))}${n.m.avg != null ? ' · ' + n.m.avg + '%' : ''}</span>`;
      else h = `<b>${esc(n.label)}</b>`;
      tip.innerHTML = h; tip.classList.remove('hidden');
      tip.style.left = Math.min(W - 220, sx + 14) + 'px'; tip.style.top = Math.max(8, sy - 12) + 'px';
    }
    function click(n) {
      if (!n) return;
      if (n.kind === 'item') return openItem(n.it);
      if (n.kind === 'sec') { CV.mode = 'track'; CV.track = n.m.tr.id; CV.sec = n.s.id; CV.item = null; return renderCabinet(); }
      if (n.m) { CV.mode = 'track'; CV.track = n.m.tr.id; CV.sec = null; CV.item = null; return renderCabinet(); }
    }
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const pointers = new Map(); let pinch = null;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pointers.set(e.pointerId, pt(e)); moved = false;
      if (pointers.size === 1) drag = { p: pt(e), cx: target.x, cy: target.y };
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: target.z }; drag = null; } });
    cv.addEventListener('pointermove', (e) => {
      const p = pt(e);
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, p);
      if (pinch && pointers.size === 2) { const [a, b] = [...pointers.values()]; target.z = Math.max(fit * 0.5, Math.min(fit * 4, pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d)); moved = true; return; }
      if (drag) { const dx = p[0] - drag.p[0], dy = p[1] - drag.p[1]; if (Math.abs(dx) + Math.abs(dy) > 4) moved = true; target.x = drag.cx - dx / cam.z; target.y = drag.cy - dy / cam.z; cam.x = target.x; cam.y = target.y; }
      else { hover = hit(p[0], p[1]); cv.style.cursor = hover ? 'pointer' : 'grab'; showTip(hover, p[0], p[1]); }
    });
    const up = (e) => { const p = pt(e); pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null;
      if (drag && !moved) click(hit(p[0], p[1])); drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); drag = null; pinch = null; });
    cv.addEventListener('pointerleave', () => { hover = null; showTip(null); });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const p = pt(e), [wx, wy] = toWorld(p[0], p[1]); const nz = Math.max(fit * 0.5, Math.min(fit * 4, target.z * Math.exp(-e.deltaY * 0.0015)));
      target.x = wx - (p[0] - W / 2) / nz; target.y = wy - (p[1] - CY) / nz; target.z = nz; }, { passive: false });
    stage.querySelectorAll('[data-z]').forEach((b) => b.onclick = () => { const z = +b.dataset.z; if (!z) target = { z: fit, x: 0, y: 0 }; else target.z = Math.max(fit * 0.5, Math.min(fit * 4, target.z * (z > 0 ? 1.35 : 1 / 1.35))); });
    const inp = $('mxQ');
    const focusMatch = () => { const f = nodes.find((n) => match(n)); if (f) target = { z: Math.max(target.z, fit * 1.6), x: f.x, y: f.y }; return f; };
    inp.oninput = () => { CV.q = inp.value; };
    inp.onkeydown = (e) => { if (e.key === 'Enter') { const f = focusMatch(); if (!f && q()) toast(T2('noMatch')); } };
    $('mxGo').onclick = () => { const f = focusMatch(); if (!f && q()) toast(T2('noMatch')); };
    if (q()) focusMatch();
    RAF = requestAnimationFrame(frame);
  }

  // ---------- Бөлімдер көрінісі (drill) ----------
  function renderDrill(M, first) {
    cancelAnimationFrame(RAF);
    const m = M.find((x) => x.tr.id === CV.track) || M[0];
    const sec = m.secs.find((s) => s.id === CV.sec) || m.secs[0]; CV.sec = sec.id;
    const it = sec.items.find((x) => x.key === CV.item) || null;
    const box = $('cab');
    const chip = (x) => x.sec.id === 'err' ? `<span class="mx-st st-${x.st}">${x.err}</span>` : `<span class="mx-st st-${x.st}">${x.pct == null ? esc(T2('legNew')) : x.pct + '%'}</span>`;
    box.innerHTML = `<div class="mx dr">
      <div class="mx-top"><div><button class="back" id="drBack">${esc(T2('back'))}</button><h2>${esc(L(m.tr.t))}</h2><p>${m.done}/${m.total} ${esc(T2('done'))}${m.avg != null ? ' · ' + esc(T2('stAvg')) + ' ' + m.avg + '%' : ''}</p></div>
        <div class="mx-seg">${M.length > 1 ? M.map((x) => `<button data-dt="${x.tr.id}" class="${x === m ? 'on' : ''}">${esc(L(x.tr.t))}</button>`).join('') : ''}</div></div>
      <div class="dr-grid">
        <div class="dr-left glass2">
          <div class="dr-core"><div class="dr-orb"><div class="orb"></div><div class="orb-ring"></div><div class="orb-ring r2"></div></div>
          <h3>${esc(L(m.tr.t))}</h3><span class="mx-kick">${m.done}/${m.total} ${esc(T2('done'))}</span></div>
          <svg class="dr-lines" id="drLines"></svg>
          <div class="dr-secs" id="drSecs">${m.secs.map((s) => { const ok = s.items.filter((x) => x.st === 'ok').length; return `<button class="dr-sec ${s === sec ? 'on' : ''}" data-ds="${s.id}"><b>${s.id === 'err' ? s.items[0].err : s.items.length}</b><span>${esc(s.t)}</span><i style="width:${s.items.length ? ok / s.items.length * 100 : 0}%"></i></button>`; }).join('')}</div>
        </div>
        <div class="dr-list glass2"><div class="dr-h">${esc(sec.t)} <span>${sec.items.length}</span></div>
          ${sec.items.map((x) => `<button class="dr-item ${x === it ? 'on' : ''}" data-di="${esc(x.key)}"><span class="dot st-${x.st}"></span><div><b>${esc(x.t)}</b><span>${esc(x.meta)}</span></div>${chip(x)}</button>`).join('')}
        </div>
        <div class="dr-detail glass2" id="drDetail">${detailHtml(sec, it, m)}</div>
      </div></div>`;
    $('drBack').onclick = () => { CV.mode = 'map'; renderCabinet(); };
    box.querySelectorAll('[data-dt]').forEach((b) => b.onclick = () => { CV.track = b.dataset.dt; CV.sec = null; CV.item = null; renderCabinet(); });
    box.querySelectorAll('[data-ds]').forEach((b) => b.onclick = () => { CV.sec = b.dataset.ds; CV.item = null; renderCabinet(); });
    box.querySelectorAll('[data-di]').forEach((b) => b.onclick = () => { CV.item = b.dataset.di; renderCabinet(); if (innerWidth < 900) $('drDetail').scrollIntoView({ behavior: 'smooth' }); });
    const go1 = $('drGo'); if (go1) go1.onclick = () => openItem(it || sec.items[0]);
    drawLines();
    const ro = new ResizeObserver(drawLines); ro.observe($('drSecs'));
  }
  function drawLines() {
    const svg = $('drLines'); if (!svg) return; const left = svg.parentElement, lr = left.getBoundingClientRect(), orb = left.querySelector('.dr-orb').getBoundingClientRect();
    const ox = orb.left + orb.width / 2 - lr.left, oy = orb.top + orb.height / 2 - lr.top;
    svg.setAttribute('width', lr.width); svg.setAttribute('height', lr.height); svg.setAttribute('viewBox', `0 0 ${lr.width} ${lr.height}`);
    const wide = lr.width > 380 && innerWidth > 700;
    svg.innerHTML = `<defs><linearGradient id="dlg" x1="0" x2="1"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".9"/><stop offset="1" stop-color="#5ff0cf" stop-opacity=".6"/></linearGradient></defs>` +
      [...left.querySelectorAll('.dr-sec')].map((b) => { const r = b.getBoundingClientRect(), x = r.left - lr.left, y = r.top + r.height / 2 - lr.top;
        if (!wide) return '';
        const on = b.classList.contains('on');
        return `<path d="M${ox} ${oy} C ${ox + (x - ox) * 0.55} ${oy}, ${ox + (x - ox) * 0.45} ${y}, ${x} ${y}" fill="none" stroke="url(#dlg)" stroke-width="${on ? 2.4 : 1.2}" opacity="${on ? 1 : 0.55}" ${on ? 'filter="drop-shadow(0 0 4px #ffd890)"' : ''}/><circle r="2.4" fill="#fff4d0"><animateMotion dur="${2 + Math.random()}s" repeatCount="indefinite" path="M${ox} ${oy} C ${ox + (x - ox) * 0.55} ${oy}, ${ox + (x - ox) * 0.45} ${y}, ${x} ${y}"/></circle>`; }).join('');
  }
  function detailHtml(sec, it, m) {
    const bars = sec.items.map((x) => `<i class="st-${x.st} ${x === it ? 'on' : ''}" style="height:${x.pct == null ? 6 : Math.max(8, x.pct)}%" title="${esc(x.t)}"></i>`).join('');
    if (!it) {
      const dn = sec.items.filter((x) => x.pct != null), av = dn.length ? Math.round(dn.reduce((a, x) => a + x.pct, 0) / dn.length) : null;
      return `<span class="mx-kick">${esc(L(m.tr.t))}</span><h3>${esc(sec.t)}</h3>
        <div class="dd-big"><span>${esc(T2('stAvg'))}</span><b>${av == null ? '—' : av + '%'}</b></div>
        <div class="dd-chart">${bars}</div><div class="dd-cap">${esc(T2('secChart'))}</div>
        <div class="dd-facts"><div><b>${sec.items.length}</b><span>${esc(T2('items'))}</span></div><div><b>${dn.length}</b><span>${esc(T2('done'))}</span></div></div>
        <p class="mx-an">${esc(T2('pick'))}</p><button class="btn" id="drGo">${esc(T2('open'))} · ${esc(sec.items[0].t)}</button>`;
    }
    const p = it.p;
    let facts = `<div><b>${p ? p.tries || 1 : 0}</b><span>${esc(T2('tries'))}</span></div><div><b>${p && p.total ? Math.round(p.score / p.total * 100) + '%' : '—'}</b><span>${esc(T2('last'))}</span></div>`;
    if (it.olp) facts = `<div><b>${it.olp.filter((x) => x && x.best >= 2).length}/5</b><span>${esc(T2('fullN'))}</span></div><div><b>${it.olp.filter(Boolean).length}/5</b><span>${esc(T2('done'))}</span></div>`;
    if (it.sec.id === 'err') facts = `<div><b>${it.err}</b><span>${esc(T2('errN'))}</span></div>`;
    const olBars = it.olp ? `<div class="dd-ol">${it.olp.map((x, i) => `<div><i class="st-${!x ? 'new' : x.best >= 2 ? 'ok' : x.best >= 1 ? 'part' : 'bad'}"></i><span>№${i + 1}</span></div>`).join('')}</div>` : '';
    return `<span class="mx-kick">${esc(L(m.tr.t))} · ${esc(sec.t)}</span><h3>${esc(it.t)}</h3><p class="mx-an">${esc(it.meta)}</p>
      <div class="dd-big"><span>${esc(T2('result'))} · ${esc(T2('best'))}</span><b class="st-${it.st}">${it.sec.id === 'err' ? it.err : it.pct == null ? '—' : it.pct + '%'}</b></div>
      ${olBars || `<div class="dd-chart">${bars}</div><div class="dd-cap">${esc(T2('secChart'))}</div>`}
      <div class="dd-facts">${facts}</div>
      <button class="btn" id="drGo">${esc(it.sec.id === 'ol' || it.sec.id === 'err' ? T2('open') : it.pct == null ? T2('startB') : T2('again'))} →</button>`;
  }
})();

}
