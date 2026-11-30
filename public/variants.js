// Atomverse — әр сыныпқа 10 нұсқа тест (20 сұрақ, 30 минут), kk / ru
// Есептер детерминистік генератормен жасалады: бір нұсқа әрқашан бірдей шығады (админ жауаптарды қайта көре алады).
(function () {
  const COUNT = 10, PER = 20, MIN = 30;
  const AR = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 64, Zn: 65, P: 31, Mn: 55, Cr: 52 };
  const NM = { // [kk атау, kk ілік септік, ru атау, ru род. падеж]
    H: ['сутек', 'сутектің', 'водород', 'водорода'], O: ['оттек', 'оттектің', 'кислород', 'кислорода'], C: ['көміртек', 'көміртектің', 'углерод', 'углерода'],
    N: ['азот', 'азоттың', 'азот', 'азота'], S: ['күкірт', 'күкірттің', 'сера', 'серы'], Na: ['натрий', 'натрийдің', 'натрий', 'натрия'],
    Mg: ['магний', 'магнийдің', 'магний', 'магния'], Al: ['алюминий', 'алюминийдің', 'алюминий', 'алюминия'], Cl: ['хлор', 'хлордың', 'хлор', 'хлора'],
    K: ['калий', 'калийдің', 'калий', 'калия'], Ca: ['кальций', 'кальцийдің', 'кальций', 'кальция'], Fe: ['темір', 'темірдің', 'железо', 'железа'],
    Cu: ['мыс', 'мыстың', 'медь', 'меди'], Zn: ['мырыш', 'мырыштың', 'цинк', 'цинка'], P: ['фосфор', 'фосфордың', 'фосфор', 'фосфора'],
    Mn: ['марганец', 'марганецтің', 'марганец', 'марганца'], Cr: ['хром', 'хромның', 'хром', 'хрома']
  };
  const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
  const sub = (n) => n === 1 ? '' : String(n).split('').map((d) => SUB[d]).join('');
  // Қосылыстар: формула + құрамы
  const CMP = [
    ['H₂O', { H: 2, O: 1 }], ['CO₂', { C: 1, O: 2 }], ['NaCl', { Na: 1, Cl: 1 }], ['CaCO₃', { Ca: 1, C: 1, O: 3 }], ['H₂SO₄', { H: 2, S: 1, O: 4 }],
    ['NaOH', { Na: 1, O: 1, H: 1 }], ['HCl', { H: 1, Cl: 1 }], ['Fe₂O₃', { Fe: 2, O: 3 }], ['Al₂O₃', { Al: 2, O: 3 }], ['MgO', { Mg: 1, O: 1 }],
    ['KNO₃', { K: 1, N: 1, O: 3 }], ['CuSO₄', { Cu: 1, S: 1, O: 4 }], ['NH₃', { N: 1, H: 3 }], ['CH₄', { C: 1, H: 4 }], ['SO₃', { S: 1, O: 3 }],
    ['P₂O₅', { P: 2, O: 5 }], ['HNO₃', { H: 1, N: 1, O: 3 }], ['Ca(OH)₂', { Ca: 1, O: 2, H: 2 }], ['CuO', { Cu: 1, O: 1 }], ['ZnO', { Zn: 1, O: 1 }],
    ['SO₂', { S: 1, O: 2 }], ['Na₂CO₃', { Na: 2, C: 1, O: 3 }], ['K₂SO₄', { K: 2, S: 1, O: 4 }], ['MgCl₂', { Mg: 1, Cl: 2 }], ['FeS', { Fe: 1, S: 1 }]
  ];
  const Mr = (el) => Object.entries(el).reduce((a, [e, n]) => a + AR[e] * n, 0);
  const GAS = [['O₂', 32], ['N₂', 28], ['CO₂', 44], ['H₂', 2], ['NH₃', 17], ['CH₄', 16], ['SO₂', 64], ['Cl₂', 71]];

  function rngOf(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const fmt = (x, d = 2) => { let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, ''); return s.replace('.', ','); };
  const bi = (kk, ru) => ({ kk, ru: ru == null ? kk : ru });
  // Жауап нұсқаларын құру: дұрыс жауап + 3 түрлі алдағыш
  function opts(r, correct, wrongs, unit, dd) {
    const u = unit || ''; const show = (x) => typeof x === 'number' ? fmt(x, dd ?? 2) + u : x;
    const seen = new Set([show(correct)]); const w = [];
    const tryAdd = (x) => { if (w.length >= 3 || x == null || (typeof x === 'number' && !(x > 0))) return; const s = show(x); if (!seen.has(s)) { seen.add(s); w.push(x); } };
    wrongs.forEach(tryAdd);
    for (let k = 0; w.length < 3 && k < 60 && typeof correct === 'number'; k++) tryAdd(correct * [0.5, 1.5, 2, 3, 0.25, 4, 1.25, 0.75][Math.floor(r() * 8)]);
    const all = [correct, ...w];
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    return { o: all.map(show), a: all.indexOf(correct) };
  }
  const num = (r, c, wr, u, d) => { const f = (x) => Math.round(x * 10 ** (d ?? 2)) / 10 ** (d ?? 2); const R = opts(r, f(c), wr.map(f).filter((x) => x > 0), u, d ?? 2); return R; };

  // ---------------- 7-сынып шаблондары ----------------
  const T7 = [
    (r) => { const [F, el] = pick(r, CMP); const m = Mr(el); const wrong = [m + 16, Math.max(2, m - 16), Object.keys(el).reduce((a, e) => a + AR[e], 0)];
      const R = num(r, m, wrong, '', 1);
      return { q: bi(`${F} затының салыстырмалы молекулалық массасы (Mr):`, `Относительная молекулярная масса (Mr) вещества ${F}:`), ...R,
        e: bi(`Mr = ${Object.entries(el).map(([e, n]) => `${n > 1 ? n + '·' : ''}${fmt(AR[e], 1)}`).join(' + ')} = ${fmt(m)}.`) }; },
    (r) => { const [F, el] = pick(r, CMP); const E = pick(r, Object.keys(el)); const m = Mr(el), w = AR[E] * el[E] / m * 100;
      const R = num(r, w, [AR[E] / m * 100, 100 - w, w / 2], '%', 1);
      return { q: bi(`${F} құрамындағы ${NM[E][1]} массалық үлесі:`, `Массовая доля ${NM[E][3]} в ${F}:`), ...R,
        e: bi(`ω(${E}) = ${el[E] > 1 ? el[E] + '·' : ''}${fmt(AR[E], 1)} / ${fmt(m)} · 100% = ${fmt(w, 1)}%.`) }; },
    (r) => { const [F, E, v, nE, nO] = pick(r, [['Fe₂O₃', 'Fe', 3, 2, 3], ['CuO', 'Cu', 2, 1, 1], ['SO₃', 'S', 6, 1, 3], ['P₂O₅', 'P', 5, 2, 5], ['Cl₂O₇', 'Cl', 7, 2, 7], ['N₂O₅', 'N', 5, 2, 5], ['MnO₂', 'Mn', 4, 1, 2], ['Cr₂O₃', 'Cr', 3, 2, 3], ['SO₂', 'S', 4, 1, 2], ['Na₂O', 'Na', 1, 2, 1], ['Al₂O₃', 'Al', 3, 2, 3], ['NO₂', 'N', 4, 1, 2]]);
      const R = opts(r, ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][v - 1], ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'].filter((x, i) => i !== v - 1).sort(() => r() - 0.5));
      return { q: bi(`${F} құрамындағы ${NM[E][1]} валенттілігі:`, `Валентность ${NM[E][3]} в ${F}:`), ...R,
        e: bi(`Оттек II валентті: ${nO}·II = ${nO * 2}; ${nO * 2} / ${nE} = ${v}.`, `Кислород двухвалентен: ${nO}·II = ${nO * 2}; ${nO * 2} / ${nE} = ${v}.`) }; },
    (r) => { const [E, v] = pick(r, [['Al', 3], ['Fe', 3], ['S', 6], ['P', 5], ['N', 5], ['Cl', 7], ['C', 4], ['Mg', 2], ['Na', 1], ['Cu', 2], ['Mn', 7], ['Cr', 6]]);
      const g = (a, b) => b ? g(b, a % b) : a; const L = v * 2 / g(v, 2); const f = (x, y) => `${E}${sub(x)}O${sub(y)}`;
      const c = f(L / v, L / 2); const R = opts(r, c, [f(1, v), f(v, 2), f(2, v), f(1, 1), f(2, 1)].filter((x) => x !== c));
      const rom = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][v - 1];
      return { q: bi(`${NM[E][0][0].toUpperCase() + NM[E][0].slice(1)} (${rom}) оксидінің формуласы:`, `Формула оксида ${NM[E][3]} (${rom}):`), ...R,
        e: bi(`ЕКОЕ(${v}, 2) = ${L}: ${E} — ${L}/${v} = ${L / v}, O — ${L}/2 = ${L / 2} → ${c}.`, `НОК(${v}, 2) = ${L}: ${E} — ${L}/${v} = ${L / v}, O — ${L}/2 = ${L / 2} → ${c}.`) }; },
    (r) => { const [F, el] = pick(r, CMP.filter(([, e]) => Object.values(e).some((n) => n > 1))); const E = pick(r, Object.keys(el).filter((x) => el[x] > 1)); const k = 2 + Math.floor(r() * 4); const c = k * el[E];
      const R = opts(r, c, [k + el[E], el[E], k, c + k]);
      return { q: bi(`${k}${F} жазбасындағы ${E} атомдарының жалпы саны:`, `Общее число атомов ${E} в записи ${k}${F}:`), ...R,
        e: bi(`Коэффициент × индекс = ${k} × ${el[E]} = ${c}.`) }; },
    (r) => { const [a, b, pr, rk, rr] = pick(r, [[56, 32, 'FeS', 'Темір мен күкірт', 'Железо и сера'], [24, 16, 'MgO', 'Магний мен оттек', 'Магний и кислород'], [64, 32, 'CuS', 'Мыс пен күкірт', 'Медь и сера'], [12, 32, 'CO₂', 'Көміртек пен оттек', 'Углерод и кислород'], [65, 32, 'ZnS', 'Мырыш пен күкірт', 'Цинк и сера']]);
      const k = pick(r, [0.5, 1, 1.5, 2]); const A = a * k, B = b * k, c = A + B;
      const R = num(r, c, [A, Math.abs(A - B), c * 2], ' г', 1);
      return { q: bi(`${rk} толық әрекеттесті: ${fmt(A)} г + ${fmt(B)} г. Түзілген ${pr} массасы:`, `${rr} прореагировали полностью: ${fmt(A)} г + ${fmt(B)} г. Масса образовавшегося ${pr}:`), ...R,
        e: bi(`Массаның сақталу заңы: ${fmt(A)} + ${fmt(B)} = ${fmt(c)} г.`, `Закон сохранения массы: ${fmt(A)} + ${fmt(B)} = ${fmt(c)} г.`) }; }
  ];
  // ---------------- 8-сынып шаблондары ----------------
  const T8 = [
    (r) => { const [F, el] = pick(r, CMP); const M = Mr(el); const n = pick(r, [0.1, 0.2, 0.25, 0.5, 1.5, 2, 3]); const m = n * M;
      const R = num(r, n, [m * M / 100, n * 2, M / m], ' моль', 3);
      return { q: bi(`${fmt(m)} г ${F} зат мөлшері:`, `Количество вещества в ${fmt(m)} г ${F}:`), ...R, e: bi(`M(${F}) = ${fmt(M)} г/моль; n = m / M = ${fmt(m)} / ${fmt(M)} = ${fmt(n, 3)} моль.`) }; },
    (r) => { const [F, M] = pick(r, GAS); const n = pick(r, [0.1, 0.2, 0.25, 0.5, 1.5, 2]); const m = n * M, V = n * 22.4;
      const R = num(r, V, [m * 22.4, V * 2, 22.4 / n], ' л', 2);
      return { q: bi(`${fmt(m)} г ${F} қалыпты жағдайда қандай көлем алады?`, `Какой объём (н.у.) занимают ${fmt(m)} г ${F}?`), ...R, e: bi(`n = ${fmt(m)} / ${M} = ${fmt(n)} моль; V = n · 22,4 = ${fmt(V)} л.`) }; },
    (r) => { const [F, M] = pick(r, GAS); const n = pick(r, [0.1, 0.2, 0.25, 0.5, 1.5, 2]); const V = n * 22.4, m = n * M;
      const R = num(r, m, [V * M, m * 2, M / n], ' г', 2);
      return { q: bi(`${fmt(V)} л ${F} (қ.ж.) массасы:`, `Масса ${fmt(V)} л ${F} (н.у.):`), ...R, e: bi(`n = ${fmt(V)} / 22,4 = ${fmt(n)} моль; m = n · M = ${fmt(n)} · ${M} = ${fmt(m)} г.`) }; },
    (r) => { const n = pick(r, [0.1, 0.2, 0.5, 1.5, 2, 3]); const N = n * 6.02; const f = (x) => { let e = 23, v = x; while (v >= 10) { v /= 10; e++; } while (v < 1) { v *= 10; e--; } return `${fmt(v, 3)}·10${String(e).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}`; };
      const c = f(N); const R = opts(r, c, [f(N * 2), f(N / 2), f(6.02 / n)].filter((x) => x !== c));
      const [F] = pick(r, GAS);
      return { q: bi(`${fmt(n)} моль ${F} құрамындағы молекулалар саны:`, `Число молекул в ${fmt(n)} моль ${F}:`), ...R, e: bi(`N = n · Nₐ = ${fmt(n)} · 6,02·10²³ = ${c}.`) }; },
    (r) => { const ms = pick(r, [100, 150, 200, 250, 300, 400, 500]); const w = pick(r, [5, 8, 10, 12, 15, 20, 25]); const m = ms * w / 100;
      const R = num(r, m, [ms - m, w, m * 2], ' г', 1);
      return { q: bi(`${ms} г ${w}% ас тұзы ерітіндісіндегі тұздың массасы:`, `Масса соли в ${ms} г ${w}%-го раствора поваренной соли:`), ...R, e: bi(`m = ${ms} · ${w} / 100 = ${fmt(m)} г.`) }; },
    (r) => { const ms = pick(r, [100, 200, 250, 300, 400]); const w = pick(r, [10, 15, 20, 25]); const add = pick(r, [50, 100, 150, 200]); const m = ms * w / 100, w2 = m / (ms + add) * 100;
      const R = num(r, w2, [m / ms * 100 - add / 10, m / add * 100, w / 2], '%', 1);
      return { q: bi(`${ms} г ${w}% ерітіндіге ${add} г су қосылды. Жаңа массалық үлес:`, `К ${ms} г ${w}%-го раствора добавили ${add} г воды. Новая массовая доля:`), ...R,
        e: bi(`m(зат) = ${fmt(m)} г; m(ер.) = ${ms + add} г; ω = ${fmt(m)} / ${ms + add} · 100% = ${fmt(w2, 1)}%.`, `m(в-ва) = ${fmt(m)} г; m(р-ра) = ${ms + add} г; ω = ${fmt(m)} / ${ms + add} · 100% = ${fmt(w2, 1)}%.`) }; },
    (r) => { const [F, M] = pick(r, GAS.filter((g) => g[0] !== 'H₂')); const air = r() < 0.4; const D = air ? M / 29 : M / 2;
      const R = num(r, M, [air ? D * 2 : D * 29, D, M * 2], ' г/моль', 1);
      return { q: bi(`Газдың ${air ? 'ауа' : 'сутек'} бойынша тығыздығы ${fmt(D, 2)}. Оның молярлық массасы:`, `Плотность газа по ${air ? 'воздуху' : 'водороду'} равна ${fmt(D, 2)}. Его молярная масса:`), ...R,
        e: bi(`M = D · ${air ? 29 : 2} = ${fmt(D, 2)} · ${air ? 29 : 2} ≈ ${fmt(M, 1)} г/моль.`) }; },
    (r) => { const [E, M, val] = pick(r, [['Mg', 24, 2], ['Zn', 65, 2], ['Fe', 56, 2], ['Ca', 40, 2], ['Al', 27, 3]]); const n = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5]); const m = n * M; const nH = n * val / 2, V = nH * 22.4;
      const R = num(r, V, [n * 22.4 * (val === 3 ? 1 : 2), V / 2, V * 2], ' л', 2);
      const eq = val === 3 ? `2Al + 6HCl → 2AlCl₃ + 3H₂` : `${E} + 2HCl → ${E}Cl₂ + H₂`;
      return { q: bi(`${fmt(m)} г ${NM[E][0]} тұз қышқылымен толық әрекеттескенде бөлінетін H₂ көлемі (қ.ж.):`, `Объём H₂ (н.у.) при полном взаимодействии ${fmt(m)} г ${NM[E][3]} с соляной кислотой:`), ...R,
        e: bi(`${eq}. n(${E}) = ${fmt(m)} / ${M} = ${fmt(n)} моль → n(H₂) = ${fmt(nH)} моль → V = ${fmt(V)} л.`) }; },
    (r) => { const [E, Z, A] = pick(r, [['Na', 11, 23], ['Mg', 12, 24], ['Al', 13, 27], ['P', 15, 31], ['S', 16, 32], ['Cl', 17, 35], ['K', 19, 39], ['Ca', 20, 40], ['Fe', 26, 56], ['Cu', 29, 64], ['Zn', 30, 65]]);
      const kind = Math.floor(r() * 2); const c = kind ? A - Z : Z;
      const R = opts(r, c, [A, kind ? Z : A - Z, A + Z, c + 1]);
      const sup = String(A).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
      return { q: kind ? bi(`${sup}${E} атомы ядросындағы нейтрон саны:`, `Число нейтронов в ядре атома ${sup}${E}:`) : bi(`${sup}${E} атомындағы протон саны:`, `Число протонов в атоме ${sup}${E}:`), ...R,
        e: kind ? bi(`N = A − Z = ${A} − ${Z} = ${A - Z}.`) : bi(`Протон саны = реттік нөмір Z = ${Z}.`, `Число протонов = порядковый номер Z = ${Z}.`) }; }
  ];
  // ---------------- 9-сынып шаблондары ----------------
  const T9 = [
    (r) => { const g = pick(r, [2, 3, 4]); const dT = pick(r, [10, 20, 30, 40]); const c = g ** (dT / 10);
      const R = opts(r, c, [g * dT / 10, g * dT, c / g, c * g]);
      return { q: bi(`γ = ${g}. Температура ${dT} °C-қа артса, реакция жылдамдығы неше есе артады?`, `γ = ${g}. Во сколько раз возрастёт скорость реакции при нагревании на ${dT} °C?`), ...R, e: bi(`v₂/v₁ = γ^(Δt/10) = ${g}^${dT / 10} = ${c}.`) }; },
    (r) => { const [eq, sp, ord] = pick(r, [['2NO + O₂ → 2NO₂', 'NO', 2], ['2NO + O₂ → 2NO₂', 'O₂', 1], ['2SO₂ + O₂ → 2SO₃', 'SO₂', 2], ['H₂ + I₂ → 2HI', 'H₂', 1], ['2H₂ + O₂ → 2H₂O', 'H₂', 2]]); const k = pick(r, [2, 3, 4]); const c = k ** ord;
      const R = opts(r, c, [k ** (3 - ord), k * 2, k + ord, k ** 3]);
      return { q: bi(`${eq}. [${sp}] ${k} есе артса, жылдамдық неше есе артады?`, `${eq}. Во сколько раз возрастёт скорость, если [${sp}] увеличить в ${k} раза?`), ...R,
        e: bi(`v ~ [${sp}]^${ord}; ${k}^${ord} = ${c}.`) }; },
    (r) => { const c1 = pick(r, [0.08, 0.1, 0.12, 0.2, 0.5]); const c2 = c1 / pick(r, [2, 4, 5]); const t = pick(r, [10, 20, 40, 50]); const v = (c1 - c2) / t;
      const R = num(r, v, [(c1 + c2) / t, c1 / t, (c1 - c2) * t], ' моль/(л·с)', 5);
      return { q: bi(`${t} с ішінде зат концентрациясы ${fmt(c1, 3)}-тен ${fmt(c2, 3)} моль/л-ге төмендеді. Орташа жылдамдық:`, `За ${t} с концентрация вещества снизилась с ${fmt(c1, 3)} до ${fmt(c2, 3)} моль/л. Средняя скорость:`), ...R,
        e: bi(`v = (${fmt(c1, 3)} − ${fmt(c2, 3)}) / ${t} = ${fmt(v, 5)} моль/(л·с).`) }; },
    (r) => { const tot = pick(r, [100, 200, 300, 400, 500]); const d = tot * pick(r, [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4]); const a = d / tot * 100;
      const R = num(r, a, [100 - a, tot / d, a / 10], '%', 1);
      return { q: bi(`Ерітіндідегі ${tot} молекуланың ${d}-і иондарға ыдыраған. Диссоциация дәрежесі:`, `Из ${tot} молекул в растворе ${d} распались на ионы. Степень диссоциации:`), ...R, e: bi(`α = ${d} / ${tot} = ${fmt(a, 1)}%.`) }; },
    (r) => { const [F, c, ions] = pick(r, [['Al₂(SO₄)₃', 5, '2Al³⁺ + 3SO₄²⁻'], ['Na₃PO₄', 4, '3Na⁺ + PO₄³⁻'], ['Fe₂(SO₄)₃', 5, '2Fe³⁺ + 3SO₄²⁻'], ['K₂SO₄', 3, '2K⁺ + SO₄²⁻'], ['CaCl₂', 3, 'Ca²⁺ + 2Cl⁻'], ['AlCl₃', 4, 'Al³⁺ + 3Cl⁻'], ['Ca(NO₃)₂', 3, 'Ca²⁺ + 2NO₃⁻'], ['Na₂CO₃', 3, '2Na⁺ + CO₃²⁻']]);
      const R = opts(r, c + ' моль', [1, 2, 3, 4, 5, 6, 7].filter((x) => x !== c).map((x) => x + ' моль').sort(() => r() - 0.5));
      return { q: bi(`1 моль ${F} толық диссоциацияланғанда түзілетін иондардың жалпы мөлшері:`, `Общее количество ионов при полной диссоциации 1 моль ${F}:`), ...R, e: bi(`${F} → ${ions}: барлығы ${c} моль ион.`, `${F} → ${ions}: всего ${c} моль ионов.`) }; },
    (r) => { const [F, E, c, how] = pick(r, [['KMnO₄', 'Mn', 7, '+1 + x + 4(−2) = 0'], ['K₂Cr₂O₇', 'Cr', 6, '2(+1) + 2x + 7(−2) = 0'], ['H₂SO₄', 'S', 6, '2(+1) + x + 4(−2) = 0'], ['Na₂SO₃', 'S', 4, '2(+1) + x + 3(−2) = 0'], ['HNO₃', 'N', 5, '+1 + x + 3(−2) = 0'], ['NH₃', 'N', -3, 'x + 3(+1) = 0'], ['H₂S', 'S', -2, '2(+1) + x = 0'], ['KClO₃', 'Cl', 5, '+1 + x + 3(−2) = 0'], ['HClO₄', 'Cl', 7, '+1 + x + 4(−2) = 0'], ['MnO₂', 'Mn', 4, 'x + 2(−2) = 0'], ['Fe₂O₃', 'Fe', 3, '2x + 3(−2) = 0'], ['NaNO₂', 'N', 3, '+1 + x + 2(−2) = 0']]);
      const s = (x) => (x > 0 ? '+' : '−') + Math.abs(x); const R = opts(r, s(c), [s(-c), s(c - 2 || 1), s(c + 2 > 8 ? c - 4 : c + 2), s(c === 4 ? 6 : 4)]);
      return { q: bi(`${F} құрамындағы ${NM[E][1]} тотығу дәрежесі:`, `Степень окисления ${NM[E][3]} в ${F}:`), ...R, e: bi(`${how} → x = ${s(c)}.`) }; },
    (r) => { const nZn = pick(r, [0.1, 0.2, 0.3]); const nHCl = pick(r, [0.1, 0.2, 0.3, 0.4]); const mZn = nZn * 65, mH = nHCl * 36.5; const nH2 = Math.min(nZn, nHCl / 2), V = nH2 * 22.4;
      const R = num(r, V, [nZn * 22.4, nHCl * 22.4, V * 2], ' л', 3);
      const lim = nZn <= nHCl / 2 ? bi('Zn жетіспейді', 'Zn в недостатке') : bi('HCl жетіспейді', 'HCl в недостатке');
      return { q: bi(`${fmt(mZn)} г мырыш құрамында ${fmt(mH)} г HCl бар ерітіндімен әрекеттесті. Бөлінген H₂ көлемі (қ.ж.):`, `${fmt(mZn)} г цинка прореагировали с раствором, содержащим ${fmt(mH)} г HCl. Объём выделившегося H₂ (н.у.):`), ...R,
        e: bi(`Zn + 2HCl → ZnCl₂ + H₂. n(Zn) = ${fmt(nZn)}, n(HCl) = ${fmt(nHCl)} моль — ${lim.kk}. n(H₂) = ${fmt(nH2)} моль → ${fmt(V)} л.`, `Zn + 2HCl → ZnCl₂ + H₂. n(Zn) = ${fmt(nZn)}, n(HCl) = ${fmt(nHCl)} моль — ${lim.ru}. n(H₂) = ${fmt(nH2)} моль → ${fmt(V)} л.`) }; },
    (r) => { const VN = pick(r, [11.2, 22.4, 44.8]); const th = VN * 2; const eta = pick(r, [20, 25, 40, 50, 60, 75, 80]); const pr = th * eta / 100;
      const R = num(r, eta, [pr / VN * 100, 100 - eta, eta / 2], '%', 1);
      return { q: bi(`${fmt(VN)} л азот (қ.ж.) артық сутекпен әрекеттесіп, ${fmt(pr)} л аммиак алынды. Аммиактың шығымы:`, `${fmt(VN)} л азота (н.у.) прореагировали с избытком водорода, получено ${fmt(pr)} л аммиака. Выход аммиака:`), ...R,
        e: bi(`N₂ + 3H₂ → 2NH₃: теориялық V(NH₃) = ${fmt(th)} л. η = ${fmt(pr)} / ${fmt(th)} = ${eta}%.`, `N₂ + 3H₂ → 2NH₃: теоретически V(NH₃) = ${fmt(th)} л. η = ${fmt(pr)} / ${fmt(th)} = ${eta}%.`) }; },
    (r) => { const p = pick(r, [10, 20, 25, 40]); const nC = pick(r, [0.5, 1, 1.5, 2]); const mPure = nC * 100; const m = mPure / (1 - p / 100); const V = nC * 22.4;
      const R = num(r, V, [m / 100 * 22.4, V * p / 100, V / 2], ' л', 2);
      return { q: bi(`${p}% қоспасы бар ${fmt(m)} г әктасты күйдіргенде бөлінетін CO₂ көлемі (қ.ж.):`, `Объём CO₂ (н.у.) при обжиге ${fmt(m)} г известняка, содержащего ${p}% примесей:`), ...R,
        e: bi(`m(CaCO₃) = ${fmt(m)} · ${fmt((100 - p) / 100)} = ${fmt(mPure)} г = ${fmt(nC)} моль; CaCO₃ → CaO + CO₂ → V = ${fmt(V)} л.`) }; },
    (r) => { const [E, M] = pick(r, [['Mg', 24], ['Ca', 40], ['Zn', 65], ['Fe', 56]]); const n = pick(r, [0.05, 0.1, 0.2]); const m = n * M, V = n * 22.4;
      const R = opts(r, E, ['Mg', 'Ca', 'Zn', 'Fe', 'Cu'].filter((x) => x !== E).sort(() => r() - 0.5));
      return { q: bi(`Екі валентті металдың ${fmt(m)} г-ы қышқылдан ${fmt(V)} л H₂ (қ.ж.) ығыстырды. Бұл металл:`, `${fmt(m)} г двухвалентного металла вытеснили из кислоты ${fmt(V)} л H₂ (н.у.). Этот металл:`), ...R,
        e: bi(`n(H₂) = ${fmt(V)} / 22,4 = ${fmt(n)} моль = n(Me); M = ${fmt(m)} / ${fmt(n)} = ${M} г/моль → ${E}.`) }; }
  ];
  const POOL = { c7: () => window.AV_COURSE7 || [], base: () => window.AV_COURSE || [], c9: () => window.AV_COURSE9 || [] };
  const TPL = { c7: T7, base: T8, c9: T9 };
  const GN = { c7: 7, base: 8, c9: 9 };
  const cache = {};
  const BIO = { b7: 1, b8: 1 };
  function make(track, v) {
    const key = track + ':' + v; if (cache[key]) return cache[key];
    if (BIO[track]) { const V = (window.AV_BIO || {})[track] || []; return (cache[key] = { qs: V[v - 1] || [] }); }
    const r = rngOf(GN[track] * 1000 + v * 37 + 11); const tpl = TPL[track]; const qs = [];
    const nCalc = 14;
    const pool = POOL[track]().flatMap((m) => m.qs); const start = ((v - 1) * 6) % Math.max(1, pool.length);
    const picks = []; for (let i = 0; i < PER - nCalc && pool.length; i++) picks.push(pool[(start + i * 7) % pool.length]);
    const seen = new Set(picks.map((q) => q.q.kk));
    for (let i = 0; i < nCalc; i++) { let q, k = 0; do { q = tpl[(i + v + k * 3) % tpl.length](r); k++; } while (seen.has(q.q.kk) && k < 25); seen.add(q.q.kk); qs.push(q); }
    picks.forEach((q) => qs.push(q));
    // аралас ретпен
    for (let i = qs.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [qs[i], qs[j]] = [qs[j], qs[i]]; }
    return (cache[key] = { qs });
  }
  const meta = (track) => BIO[track] ? { per: 30, minutes: 60, pts: 50 } : { per: PER, minutes: MIN, pts: PER };
  window.AV_VARIANTS = { count: COUNT, per: PER, minutes: MIN, meta, make, key: (track, v) => BIO[track] ? `v${track}-${v}` : `v${GN[track]}-${v}`, parse: (key) => { const b = /^v(b7|b8)-(\d+)$/.exec(key || ''); if (b) return { track: b[1], v: +b[2] }; const m = /^v([789])-(\d+)$/.exec(key || ''); if (!m) return null; return { track: { 7: 'c7', 8: 'base', 9: 'c9' }[m[1]], v: +m[2] }; } };
})();
