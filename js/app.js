{
const $ = id => document.getElementById(id), KEY = 'ent-aitu-v1';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = s => esc(s).replace(/~~~([\s\S]+?)~~~/g, '<pre>$1</pre>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/_\{([^}]+)\}/g, '<sub>$1</sub>').replace(/\n(?!<pre>)(?![^<]*<\/pre>)/g, '<br>').replace(/\n<pre>/g, '<pre>');
let S = { done: {}, plan: {}, err: {}, hist: [], calc: {}, track: 'se', start: '', wiz: {}, docs: {}, test: null };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return n + ' ' + (d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c); };
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

// Навигация
const route = () => { const h = location.hash.slice(1) || 'start', ok = $('v-' + h) ? h : 'start';
  document.querySelectorAll('[data-v]').forEach(v => v.hidden = v.id !== 'v-' + ok);
  document.querySelectorAll('nav a').forEach(a => { if (a.hash === '#' + ok) { a.setAttribute('aria-current', 'page'); const n = a.parentNode; n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2; } else a.removeAttribute('aria-current'); });
  if (ok === 'test') home(); if (ok === 'theory') theory(); scrollTo(0, 0); };

// Бланк
$('b1').innerHTML = Array.from({ length: 20 }, (_, i) => `<i class="${i % 3 ? 'f' : ''}">${i + 1}</i>`).join('');
$('b2').innerHTML = Array.from({ length: 40 }, (_, i) => `<i class="${i >= 20 && i < 30 ? 'y' : i % 4 && i < 20 ? 'f' : ''}">${i + 1}</i>`).join('');

// Выбор маршрута
const WQ = [['p', 'Программа', [['se', 'Software Engineering'], ['im', 'IT Management']]], ['r', 'Специальность в колледже родственная?', [['y', 'Да'], ['n', 'Нет'], ['x', 'Не знаю']]], ['m', 'Как хотите учиться?', [['g', 'На гранте'], ['b', 'Платно']]]];
const wiz = () => { const w = Object.assign({ p: 'se', r: 'y', m: 'g' }, S.wiz), se = w.p === 'se';
  $('wq').innerHTML = WQ.map(([k, t, o]) => `<fieldset><legend>${t}</legend><div class="chips">${o.map(([v, n]) => `<button data-wz="${k}:${v}" aria-pressed="${w[k] === v}">${n}</button>`).join('')}</div></fieldset>`).join('');
  let h, l;
  if (w.r === 'y' && w.m === 'g') { h = 'ЕНТ ТиПО: 60 заданий, 70 баллов'; l = [se ? 'Математика (20 заданий) и основы алгоритмизации и программирования (40).' : 'Основы экономики (20 заданий) и менеджмент (40).', `Порог AITU для гранта: ${se ? 45 : 35} баллов.`, 'AET до 9 июля: английский от 30, компьютерные науки и логика от 25.', 'Регистрация на ЕНТ 10–25 апреля.']; if (!se) l.push('Уточните в AITU, есть ли гранты по B044 на сокращённый срок.'); }
  else if (w.r === 'y') { h = 'Собеседование и AET'; l = ['ЕНТ для родственной специальности платно обычно не нужно: берут по собеседованию.', 'AET обязателен: английский от 20, компьютерные науки и логика от 10. Если английский ниже 30 или логика ниже 25, придётся пройти курсы.', 'Стоимость 2 500 000 ₸ в год.', 'Документы до 24 августа.']; }
  else if (w.r === 'n') { h = 'Полное ЕНТ: 120 заданий, 140 баллов'; l = [`Профильные: математика и ${se ? 'информатика' : 'география'}. Плюс история Казахстана, грамотность чтения и математическая грамотность.`, w.m === 'g' ? `Порог AITU для гранта: ${se ? 100 : 75} баллов. Регистрация 10–25 апреля.` : 'Порог AITU для платного обучения: 70 баллов.', 'AET обязателен и здесь.']; }
  else { h = 'Сначала узнайте, родственная ли специальность'; l = ['Позвоните в приёмную комиссию: +7 (7172) 64-57-10. Назовите код специальности из колледжа.', se ? 'Пока учите математику: она нужна в любом случае.' : 'Пока учите английский для AET: он нужен в любом случае.', se ? 'Если родственная, добавите алгоритмизацию. Если нет, информатику и историю Казахстана.' : 'Если родственная, учите экономику и менеджмент. Если нет, математику, географию и историю Казахстана.']; }
  $('wout').innerHTML = `<h3>${h}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`; };

// План: 20 недель. [тема, предмет теории, индексы тем]
const PLAN = {
se: [['Диагностика', ['Решить пробный экзамен и записать балл', 'Узнать, родственная ли специальность группе B057', 'Скачать спецификацию В057 с сайта НЦТ', 'Проверить свой уровень английского']],
['Алгоритм, типы данных', ['Теория: «Алгоритм и его свойства», «Типы данных»', 'Математика: степени, корни, проценты', '30 заданий по алгоритмизации', 'Английский: времена Present']],
['Операции и ветвление', ['Теория: «Операции», «Ветвление»', 'Математика: сокращённое умножение', 'Написать 5 программ с условиями', 'Английский: времена Past']],
['Циклы', ['Теория: «Циклы», решить трассировки', 'Математика: уравнения и системы', 'Написать 5 программ с циклами', 'Английский: времена Future']],
['Вложенные циклы, повторение', ['Повторить темы недель 2–4', 'Математика: неравенства', '40 смешанных заданий', 'Английский: условные предложения']],
['Массивы', ['Теория: «Массивы и списки»', 'Математика: логарифмы и показательные', 'Программы: максимум, сумма, счётчик', 'Английский: страдательный залог']],
['Строки и файлы', ['Теория: «Строки и файлы»', 'Математика: тригонометрия', '5 программ со строками', 'Английский: модальные глаголы']],
['Контрольная точка 1', ['Пробный экзамен на 120 минут', 'Разобрать каждую ошибку', 'Повторить две самые слабые темы', 'Официальный пробник на prob-ent.testcenter.kz']],
['Функции и рекурсия', ['Теория: «Функции и рекурсия»', 'Математика: прогрессии', 'Написать факториал, Фибоначчи, НОД', 'Английский: предлоги и артикли']],
['Поиск и сортировка', ['Теория: «Поиск, сортировка, сложность»', 'Математика: функции и графики', 'Запрограммировать 3 сортировки', 'Логика: 15 заданий для AET']],
['Структуры данных', ['Теория: «Структуры данных»', 'Математика: производная', 'Стек и очередь своими руками', 'Английский: чтение, 3 текста']],
['ООП и ошибки', ['Теория: «ООП, трансляция, ошибки»', 'Математика: интеграл', 'Написать класс Student', 'Английский: чтение, 3 текста']],
['Контрольная точка 2', ['Пробный экзамен, цель 40+', 'Разбор ошибок', 'Математика: планиметрия', 'Пробный английский, 50 вопросов за 60 минут']],
['Множественный выбор', ['Блок заданий с несколькими ответами', 'Математика: стереометрия', 'Работа над ошибками в тренажёре', 'Собрать документы']],
['Ситуационные задачи', ['Решать задачи с кодом и условием', 'Математика: векторы, вероятность', '40 смешанных заданий', 'Проверить регистрацию на ЕНТ: 10–25 апреля']],
['Скорость', ['20 заданий по математике за 35 минут', '40 по алгоритмизации за 70 минут', 'Подать заявление на ЕНТ', 'Английский: аудио каждый день']],
['Пробник 3', ['Пробный экзамен, цель 48+', 'Разбор ошибок', 'Информатика для AET: системы счисления, логика', 'Записаться на AET']],
['Повторение теории', ['Все темы алгоритмизации по конспекту', 'Все формулы по памяти на одном листе', 'Официальный пробник ещё раз', 'Полный тренировочный AET']],
['Пробник 4', ['Пробный экзамен, цель 52+', 'Только слабые темы', 'Проверить время, адрес и документы', 'Сдать AET, если английский стабильно выше 33']],
['Неделя экзамена', ['Лёгкое повторение формул, без новых тем', 'Спать не меньше 8 часов', 'Удостоверение личности и пропуск положить заранее', 'Сдать ЕНТ и записать впечатления']]],
};
PLAN.im = [['Диагностика', ['Решить пробный экзамен IT Management и записать балл', 'Узнать, родственная ли специальность группе B044', 'Спросить в AITU о грантах B044 на сокращённый срок', 'Скачать спецификацию В044 с сайта НЦТ']],
...[['Сущность менеджмента', 'Предмет экономики'], ['Школы управления', 'Спрос и предложение'], ['Функции менеджмента', 'Эластичность'], ['Планирование, SWOT, SMART', 'Издержки и прибыль'], ['Стратегии и PEST', 'Рынок и конкуренция'], ['Организационные структуры', 'Макроэкономика']].map(([m, e], i) => [m, [`Менеджмент: ${m}`, `Экономика: ${e}`, '40 заданий по темам недели', ['Английский: времена Present', 'Английский: времена Past', 'Английский: времена Future', 'Английский: условные предложения', 'Английский: страдательный залог', 'Английский: модальные глаголы'][i]]]),
['Контрольная точка 1', ['Пробный экзамен на 120 минут', 'Разобрать каждую ошибку', 'Повторить две слабые темы', 'Официальный пробник на prob-ent.testcenter.kz']],
...[['Мотивация', 'Деньги и инфляция'], ['Лидерство и власть', 'Государство и налоги'], ['Конфликты и решения', 'Задачи на равновесие'], ['Коммуникации', 'Задачи на издержки']].map(([m, e], i) => [m, [`Менеджмент: ${m}`, `Экономика: ${e}`, 'Работа над ошибками в тренажёре', ['Логика: 15 заданий для AET', 'Информатика для AET: системы счисления', 'Информатика для AET: логика и алгоритмы', 'Английский: чтение, 3 текста'][i]]]),
['Контрольная точка 2', ['Пробный экзамен, цель 40+', 'Разбор ошибок', 'Менеджмент: проекты, Scrum, Kanban', 'Пробный английский, 50 вопросов за 60 минут']],
['Множественный выбор', ['Блок заданий с несколькими ответами', 'Экономика: все формулы на одном листе', 'Собрать документы', 'Основы Python для AET']],
['Ситуационные задачи', ['Решать кейсы и объяснять выбор вслух', 'Экономика: 40 смешанных заданий', 'Проверить регистрацию на ЕНТ: 10–25 апреля', 'Английский: аудио каждый день']],
...PLAN.se.slice(15).map(([t, a]) => [t, a.map(x => x.replace('20 заданий по математике за 35 минут', '20 заданий по экономике за 35 минут').replace('40 по алгоритмизации за 70 минут', '40 по менеджменту за 70 минут').replace('Все темы алгоритмизации', 'Все темы менеджмента'))])];
const full = (n, B, mB) => { const m = SUBJ.math.t.map(x => x[0]), b = SUBJ[B].t.map(x => x[0]), h = ['Древний Казахстан', 'Тюркские государства', 'Золотая Орда и Ак Орда', 'Казахское ханство XV–XVI веков', 'Казахское ханство XVII века', 'XVIII век: борьба с джунгарами', 'Реформы и восстания XIX века', 'Начало XX века и Алаш', 'Советский период до 1945 года', 'Советский период после 1945 года', 'Независимый Казахстан'];
  const w = [['Диагностика', ['Решить бесплатный пробник полного ЕНТ', 'Записать баллы по пяти предметам', 'Уточнить в AITU, точно ли специальность неродственная', 'Взять учебники истории Казахстана 6–11 классов']]];
  let k = 0; for (let i = 2; i <= 20; i++) { if ([7, 13].includes(i)) w.push(['Контрольная точка', ['Полный пробник, 240 минут', 'Разбор ошибок по всем предметам', 'Повторить три слабые темы', 'Английский: тест на 50 вопросов']]);
    else if (i > 14) w.push([['Скорость', 'Слабые темы', 'Пробник', 'Повторение', 'Пробник', 'Неделя экзамена'][i - 15], i === 20 ? ['Лёгкое повторение дат и формул', 'Спать не меньше 8 часов', 'Проверить документы и адрес', 'Сдать ЕНТ'] : [i % 2 ? 'Полный пробник, 240 минут' : '60 заданий по слабым темам', 'История: даты и карты', i === 15 ? 'Проверить регистрацию на ЕНТ: 10–25 апреля' : 'Грамотность чтения: 3 текста', i === 18 ? 'Сдать AET до 9 июля' : 'Английский и логика для AET']]);
    else { w.push([m[k % m.length], ['Математика: ' + m[k % m.length] + (k === 10 ? '; ' + m[11] : ''), n + ': ' + b[k % b.length] + (k >= b.length ? ' (повторение)' : ''), 'История Казахстана: ' + h[k % h.length], k % 2 ? 'Грамотность чтения: 2 текста, английский' : 'Математическая грамотность: 20 заданий, английский']]); k++; } }
  return w; };
PLAN.fse = full('Информатика', 'inf'); PLAN.fim = full('География', 'geo');

const defStart = () => { const d = new Date(); d.setDate(d.getDate() + ((8 - d.getDay()) % 7)); return ymd(d); };
const weeks = () => { if (!S.start) S.start = defStart(); $('pstart').value = S.start; $('track').value = S.track; const P = PLAN[S.track], [y, m, d] = S.start.split('-').map(Number), f = x => x.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }), now = new Date();
  $('weeks').innerHTML = P.map(([t, a], i) => { const s = new Date(y, m - 1, d + i * 7), e = new Date(y, m - 1, d + i * 7 + 6, 23, 59);
    return `<div class="wk${now >= s && now <= e ? ' now' : ''}"><div><h3>Неделя ${i + 1}</h3><span class="small">${f(s)} — ${f(e)}</span></div><div><b>${esc(t)}</b>${a.map((x, j) => { const id = `${S.track}-${i}-${j}`; return `<label class="ck"><input type="checkbox" data-pl="${id}" ${S.plan[id] ? 'checked' : ''}><span>${esc(x)}</span></label>`; }).join('')}</div></div>`; }).join(''); pbar(); };
const pbar = () => { const P = PLAN[S.track], all = P.reduce((s, w) => s + w[1].length, 0), n = Object.keys(S.plan).filter(k => S.plan[k] && k.startsWith(S.track + '-')).length, [y, m, d] = S.start.split('-').map(Number), end = new Date(y, m - 1, d + 139);
  $('pbar').style.width = n / all * 100 + '%'; const late = end > new Date(end.getFullYear(), 6, 10) && end.getMonth() > 5;
  $('pinfo').textContent = `Сделано ${n} из ${all}. План закончится ${end.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', ' года')}.` + (late ? ' Это позже окна ЕНТ (до 10 июля): начните раньше или проходите по две недели за одну.' : ''); };

// Теория
let sub = 'prog';
const theory = () => { const q = $('q').value.trim().toLowerCase(), strip = h => h.replace(/<[^>]+>/g, ' ').toLowerCase();
  $('ths').innerHTML = Object.entries(SUBJ).map(([k, s]) => { const n = s.t.filter((_, i) => S.done[k + i]).length; return `<button data-th="${k}" aria-pressed="${!q && k === sub}">${s.n} ${n}/${s.t.length}</button>`; }).join('');
  const list = q ? Object.entries(SUBJ).flatMap(([k, s]) => s.t.map((t, i) => [k, i, t]).filter(x => strip(x[2][0] + ' ' + x[2][1]).includes(q))) : SUBJ[sub].t.map((t, i) => [sub, i, t]);
  $('thnote').textContent = q ? (list.length ? 'Найдено: ' + plural(list.length, 'тема', 'темы', 'тем') : 'Ничего не нашлось. Попробуйте другое слово.') : SUBJ[sub].note;
  $('th').innerHTML = list.map(([k, i, t], n) => `<details ${q ? (n < 3 ? 'open' : '') : n === 0 ? 'open' : ''}><summary>${q ? SUBJ[k].n + ': ' : ''}${t[0]} <span class="d">${S.done[k + i] ? 'изучено' : ''}</span></summary><div class="tb">${t[1].replace(/<table>/g, '<div class="scroll"><table>').replace(/<\/table>/g, '</table></div>')}<label class="ck"><input type="checkbox" data-dn="${k + i}" ${S.done[k + i] ? 'checked' : ''}><span>Тема изучена</span></label><button data-sub="${k}">Решать задания: ${SUBJ[k].n}</button></div></details>`).join(''); };

// Тренажёр
const TS = { prog: 'Алгоритмизация', math: 'Математика', inf: 'Информатика', geo: 'География', eco: 'Основы экономики', mgmt: 'Менеджмент', en: 'Английский для AET', logic: 'Логика для AET' };
$('tsub').innerHTML = Object.entries(TS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
const mk1 = (s, [q, o, e], ctx) => { const opts = shuffle(o); return { s, q, ctx, o: opts, a: [opts.indexOf(o[0])], e, r: [] }; };
const mkM = (s, [q, g, b, e]) => { const opts = shuffle([...g, ...b]); return { s, q, m: 1, o: opts, a: g.map(x => opts.indexOf(x)).sort((x, y) => x - y), e, r: [] }; };
const gens = (s, n) => { const out = []; let pool = []; while (GEN[s] && out.length < n) { if (!pool.length) pool = shuffle(GEN[s]); out.push(mk1(s, pool.pop()())); } return out; };
const ones = (s, n, g) => { const G = gens(s, g || 0); return shuffle([...G, ...shuffle(BANK[s].one).slice(0, n - G.length).map(x => mk1(s, x))]); };
const exam = t => { const [A, B] = t === 'se' ? ['math', 'prog'] : ['eco', 'mgmt'];
  return [...ones(A, 20, t === 'se' ? 6 : 0), ...ones(B, 20, t === 'se' ? 4 : 0), ...shuffle(BANK[B].multi).slice(0, 10).map(x => mkM(B, x)), ...shuffle(BANK[B].ctx).slice(0, 2).flatMap(c => c.qs.map(x => mk1(B, x, c.t)))]; };
const drill = (s, n) => { const g = GEN[s] ? Math.round(n * .3) : 0, m = Math.min(BANK[s].multi.length, Math.round(n * .2)); let L = [...ones(s, Math.min(n - m, BANK[s].one.length + g), g), ...shuffle(BANK[s].multi).slice(0, m).map(x => mkM(s, x))]; return shuffle(L); };
const pts = x => { if (!x.m) return +(x.r[0] === x.a[0]); const er = x.r.filter(i => !x.a.includes(i)).length + x.a.filter(i => !x.r.includes(i)).length; return x.r.length ? Math.max(0, 2 - er) : 0; };
const max = x => x.m ? 2 : 1, ek = x => x.q + (x.ctx ? '|' + x.ctx.length : '');
const start = (L, name, mode, type) => { if (!L.length) return; S.test = { L, i: 0, name, mode, type, end: mode === 'exam' ? Date.now() + 72e5 : 0 }; save(); location.hash = '#test'; home(); };
let tick;
const home = () => { clearInterval(tick); const T = S.test; $('thome').hidden = !!T; $('trun').hidden = !T;
  if (T) { T.fin ? result() : run(); return; }
  const n = Object.keys(S.err).length; $('errinfo').textContent = n ? `Собрано ${plural(n, 'задание', 'задания', 'заданий')}, где вы ошиблись. Верный ответ убирает задание из списка.` : 'Ошибок пока нет. Они появятся здесь после тренировки.'; $('ego').hidden = !n;
  $('hist').innerHTML = S.hist.length ? S.hist.slice(0, 6).map(h => `<p style="margin:6px 0"><b>${h.p} из ${h.m}</b> ${esc(h.n)}, ${esc(h.d)}</p>`).join('') : '<p>Решите первый тест, и результат появится здесь.</p>'; };
const run = () => { const T = S.test, x = T.L[T.i], ex = T.mode === 'exam', shown = !ex && x.ck;
  $('trun').innerHTML = `<div class="tb2"><b>${esc(T.name)}. Задание ${T.i + 1} из ${T.L.length}</b>${ex ? '<span class="timer" id="clock"></span>' : ''}</div>${x.ctx ? `<div class="ctx">${fmt(x.ctx)}</div>` : ''}<div class="q">${fmt(x.q)}</div>${x.m ? '<p class="small">Может быть несколько верных ответов.</p>' : ''}<div>${x.o.map((o, i) => { const on = x.r.includes(i), g = x.a.includes(i); return `<button class="opt${on ? ' on' : ''}${shown && g ? ' good' : ''}${shown && on && !g ? ' bad' : ''}" data-o="${i}" aria-pressed="${on}" ${shown ? 'disabled' : ''}><span>${fmt(o)}</span>${shown && g ? '<em>верно</em>' : shown && on ? '<em>ваш ответ</em>' : ''}</button>`; }).join('')}</div>${shown ? `<div class="note" role="status"><b>${pts(x) === max(x) ? 'Верно.' : pts(x) ? 'Частично верно.' : 'Неверно.'}</b> ${fmt(x.e || '')}</div>` : ''}
<div class="keys"><button data-go="-1" ${T.i ? '' : 'disabled hidden'}>Назад</button>${!ex && !shown ? `<button class="pri" id="chk" ${x.r.length ? '' : 'disabled'}>Проверить</button>` : T.i < T.L.length - 1 ? '<button class="pri" data-go="1">Дальше</button>' : ''}<button id="fin">${T.ask ? 'Точно завершить?' : 'Завершить'}</button></div><div class="tgrid">${T.L.map((y, i) => `<button data-j="${i}" class="${ex ? (y.r.length ? 'a' : '') : y.ck ? (pts(y) === max(y) ? 'g' : 'b') : ''}" ${i === T.i ? 'aria-current="true"' : ''} aria-label="Задание ${i + 1}">${i + 1}</button>`).join('')}</div>`;
  if (ex) { clearInterval(tick); const c = () => { const t = Math.max(0, T.end - Date.now()); if (!$('clock')) return; $('clock').textContent = `${Math.floor(t / 36e5)}:${String(Math.floor(t / 6e4) % 60).padStart(2, '0')}:${String(Math.floor(t / 1e3) % 60).padStart(2, '0')}`; if (!t) finish(); }; c(); if (S.test && !S.test.fin) tick = setInterval(c, 1000); } };
const log = x => { const k = ek(x); if (pts(x) === max(x)) delete S.err[k]; else if (Object.keys(S.err).length < 150) S.err[k] = { ...x, r: [], ck: 0 }; };
const finish = () => { clearInterval(tick); const T = S.test; const L = T.mode === 'exam' ? T.L : T.L.filter(x => x.ck); if (!L.length) { S.test = null; save(); return home(); }
  if (T.mode === 'exam') T.L.forEach(log); T.L = L; T.fin = 1; const p = L.reduce((s, x) => s + pts(x), 0), m = L.reduce((s, x) => s + max(x), 0);
  S.hist.unshift({ n: T.name, p, m, d: new Date().toLocaleDateString('ru-RU') }); S.hist = S.hist.slice(0, 30); save(); home(); scrollTo(0, 0); };
const result = () => { const T = S.test, sum = f => T.L.filter(f).reduce((s, x) => s + pts(x), 0), p = sum(() => 1), m = T.L.reduce((s, x) => s + max(x), 0), by = [...new Set(T.L.map(x => x.s))]; let v = '';
  if (T.mode === 'exam') { const lim = T.type === 'se' ? 45 : 35, low = by.some(s => sum(x => x.s === s) < 5); v = low ? 'По одному из предметов меньше 5 баллов: с таким результатом в конкурсе участвовать нельзя.' : p >= lim ? `Порог AITU для гранта (${lim}) пройден. Держите запас: в 2026 году медиана среди получивших грант в AITU на сокращённую форму была 49.` : p >= 25 ? `Порог по стране (25) пройден, до порога AITU (${lim}) не хватает ${lim - p}.` : `До порога по стране (25) не хватает ${25 - p}.`; }
  $('trun').innerHTML = `<h1>${esc(T.name)}</h1><div class="big">${p} из ${m}</div><p>${v}</p>${by.map(s => { const a = sum(x => x.s === s), b = T.L.filter(x => x.s === s).reduce((q, x) => q + max(x), 0); return `<div class="bar"><span>${TS[s]}</span><span><u style="width:${Math.max(1, a / b * 75)}%"></u>${a} из ${b}</span></div>`; }).join('')}<div class="keys"><button class="pri" id="cls">К списку тестов</button></div><h2 style="margin-top:36px">Разбор</h2>${T.L.map((x, i) => `<details ${0 ? 'open' : ''}><summary>${i + 1}. ${pts(x) === max(x) ? 'Верно' : pts(x) ? 'Частично' : x.r.length ? 'Ошибка' : 'Нет ответа'}: ${esc(x.q.split('\n')[0].replace(/[`{}]|\^\{|_\{/g, '')).slice(0, 90)}</summary><div class="tb">${x.ctx ? `<div class="ctx">${fmt(x.ctx)}</div>` : ''}<div class="q">${fmt(x.q)}</div><p><b>Верный ответ:</b> ${x.a.map(j => fmt(x.o[j])).join('; ')}</p>${pts(x) < max(x) && x.r.length ? `<p><b>Ваш ответ:</b> ${x.r.map(j => fmt(x.o[j])).join('; ')}</p>` : ''}<p>${fmt(x.e || '')}</p></div></details>`).join('')}`; };

// Документы
const DOCS = ['Удостоверение личности: оригинал и копия', 'Сертификат ЕНТ', 'Диплом колледжа с приложением: оригинал и копия', 'Документы на льготу или квоту, если есть', 'Если нет 18 лет: свидетельство о рождении и удостоверение родителя', 'Для людей с инвалидностью: справка 075/у с заключением', 'Международный сертификат по английскому, если есть (подлинник)'];
$('docs').innerHTML = DOCS.map((x, i) => `<label class="ck"><input type="checkbox" data-dc="${i}" ${S.docs[i] ? 'checked' : ''}><span>${x}</span></label>`).join('');

// Калькулятор
const CF = { se: [['g', 'Математика, до 20', 20, 5], ['s', 'Алгоритмизация, до 50', 50, 5]], im: [['g', 'Основы экономики, до 20', 20, 5], ['s', 'Менеджмент, до 50', 50, 5]], fse: [['h', 'История Казахстана, до 20', 20, 5], ['r', 'Грамотность чтения, до 10', 10, 3], ['l', 'Математическая грамотность, до 10', 10, 3], ['p1', 'Математика, до 50', 50, 5], ['p2', 'Информатика, до 50', 50, 5]] };
CF.fim = CF.fse.map(x => x[0] === 'p2' ? ['p2', 'География, до 50', 50, 5] : x);
const LIM = { se: [70, 45, 45], im: [70, 35, 35], fse: [140, 100, 70], fim: [140, 75, 70] };
const AF = [['en', 'AET: английский, до 50', 50], ['cs', 'AET: компьютерные науки, до 50', 50]];
const cform = () => { const t = $('ctrack').value = S.ctrack || S.track, c = S.calc[t] || {}; $('cin').innerHTML = [...CF[t], ...AF].map(([k, n, m]) => `<label>${n}<input type="number" inputmode="numeric" id="c-${k}" data-c="${k}" min="0" max="${m}" value="${c[k] ?? ''}"></label>`).join(''); ccalc(); };
const ccalc = () => { const t = $('ctrack').value, c = S.calc[t] || {}, F = CF[t], [m, gr, pay] = LIM[t], ent = F.every(f => c[f[0]] != null), sum = F.reduce((s, f) => s + (c[f[0]] || 0), 0), low = F.filter(f => c[f[0]] != null && c[f[0]] < f[3]), L = [];
  const en = c.en, cs = c.cs;
  if (!ent) L.push('Введите баллы по всем предметам ЕНТ.'); else { if (low.length) L.push(`Ниже минимума: ${low.map(f => `${f[1].split(',')[0]} (нужно ${f[3]})`).join(', ')}. С таким результатом участвовать в конкурсе нельзя.`); L.push(sum >= gr ? `ЕНТ: порог для гранта (${gr}) пройден, запас ${sum - gr}.` : `ЕНТ: до порога для гранта (${gr}) не хватает ${gr - sum}.`); if (t[0] === 'f') L.push(sum >= pay ? `Порог для платного обучения (${pay}) пройден.` : `До порога для платного обучения (${pay}) не хватает ${pay - sum}.`); else L.push('Платно на родственную специальность принимают по собеседованию.'); }
  if (en != null) L.push(en >= 30 ? 'Английский: достаточно для гранта.' : en >= 20 ? `Английский: только платно и с курсами, для гранта не хватает ${30 - en}.` : 'Английский: пересдача.');
  if (cs != null) L.push(cs >= 25 ? 'Компьютерные науки: достаточно для гранта.' : cs >= 10 ? `Компьютерные науки: только платно и с курсами, для гранта не хватает ${25 - cs}.` : 'Компьютерные науки: пересдача.');
  if (en == null || cs == null) L.push('Для полного вывода нужны оба модуля AET.');
  const all = ent && !low.length && sum >= gr && en >= 30 && cs >= 25;
  $('cout').innerHTML = `<div class="big">${sum} <span style="font-size:.4em">из ${m}</span></div><div class="lvl"><i style="width:${Math.min(100, sum / m * 100)}%"></i><b style="left:${gr / m * 100}%"><span>порог гранта ${gr}</span></b></div>${all ? '<h3>Можно подавать на грант</h3>' : ''}<ul>${L.map(x => `<li>${x}</li>`).join('')}</ul><p class="small">Порог не гарантирует грант: решает конкурс среди всех подавших.</p>`; };

// События
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, T = S.test;
  if (d.wz) { const [k, v] = d.wz.split(':'); S.wiz = { p: 'se', r: 'y', m: 'g', ...S.wiz, [k]: v }; save(); wiz(); document.querySelector(`[data-wz="${d.wz}"]`).focus(); }
  else if (d.th) { sub = d.th; $('q').value = ''; theory(); }
  else if (d.sub) start(drill(d.sub, 15), TS[d.sub], 'drill');
  else if (d.exam) start(exam(d.exam), d.exam === 'se' ? 'Пробное ЕНТ: Software Engineering' : 'Пробное ЕНТ: IT Management', 'exam', d.exam);
  else if (b.id === 'tgo') start(drill($('tsub').value, +$('tn').value), TS[$('tsub').value], 'drill');
  else if (b.id === 'ego') start(shuffle(Object.values(S.err)).slice(0, 20).map(x => ({ ...x, r: [], ck: 0 })), 'Работа над ошибками', 'drill');
  else if (d.o != null && T) { const x = T.L[T.i], i = +d.o; x.r = x.m ? (x.r.includes(i) ? x.r.filter(j => j !== i) : [...x.r, i].sort((p, q) => p - q)) : [i]; T.ask = 0; save(); run(); document.querySelector(`[data-o="${i}"]`)?.focus({ preventScroll: true }); }
  else if (b.id === 'chk') { const x = T.L[T.i]; x.ck = 1; log(x); save(); run(); }
  else if (d.go) { T.i += +d.go; T.ask = 0; save(); run(); $('trun').scrollIntoView(); }
  else if (d.j) { T.i = +d.j; T.ask = 0; save(); run(); $('trun').scrollIntoView(); }
  else if (b.id === 'fin') { const left = T.mode === 'exam' && T.L.some(x => !x.r.length); if (left && !T.ask) { T.ask = 1; run(); } else finish(); }
  else if (b.id === 'cls') { S.test = null; save(); home(); scrollTo(0, 0); }
  else if (b.id === 'cpy') { const c = btoa(unescape(encodeURIComponent(JSON.stringify({ done: S.done, plan: S.plan, hist: S.hist, calc: S.calc, track: S.track, start: S.start, docs: S.docs })))); $('code').value = c; (navigator.clipboard?.writeText(c) || Promise.reject()).then(() => $('cmsg').textContent = 'Код скопирован.', () => { $('code').select(); $('cmsg').textContent = 'Код в поле слева. Скопируйте его вручную.'; }); }
  else if (b.id === 'rst') { try { const o = JSON.parse(decodeURIComponent(escape(atob($('code').value.trim())))); if (!PLAN[o.track] || !/^\d{4}-\d\d-\d\d$/.test(o.start) || !Array.isArray(o.hist)) throw 0; for (const k of ['done', 'plan', 'hist', 'calc', 'track', 'start', 'docs']) if (o[k]) S[k] = o[k]; save(); weeks(); cform(); $('cmsg').textContent = 'Прогресс загружен.'; } catch (x) { $('cmsg').textContent = 'Код не подошёл. Проверьте, что он скопирован целиком.'; } } });
document.addEventListener('change', e => { const t = e.target, d = t.dataset; if (d.pl) { S.plan[d.pl] = t.checked; save(); pbar(); } else if (d.dn) { S.done[d.dn] = t.checked; save(); const o = t.closest('details').querySelector('.d'); o.textContent = t.checked ? 'изучено' : ''; const k = d.dn.replace(/\d+$/, ''), bt = document.querySelector(`[data-th="${k}"]`); bt.textContent = `${SUBJ[k].n} ${SUBJ[k].t.filter((_, i) => S.done[k + i]).length}/${SUBJ[k].t.length}`; } else if (d.dc) { S.docs[d.dc] = t.checked; save(); } else if (t.id === 'track') { S.track = t.value; save(); weeks(); } else if (t.id === 'pstart' && t.value) { S.start = t.value; save(); weeks(); } else if (t.id === 'ctrack') { S.ctrack = t.value; save(); cform(); } });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'q') theory(); if (t.dataset.c) { const k = $('ctrack').value; S.calc[k] ||= {}; if (t.value === '') delete S.calc[k][t.dataset.c]; else S.calc[k][t.dataset.c] = Math.max(0, Math.min(+t.max, Math.round(+t.value) || 0)); save(); ccalc(); } });
wiz(); weeks(); cform(); addEventListener('hashchange', route); route();
}
