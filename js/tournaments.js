/* Турниры: расписание и таблица прошедшего турнира, состояния кнопок. */
(function () {
  'use strict';

  const SCHEDULE = [
    { date: '06.12.2025', name: 'Декабрьская швейцарка', format: '90+30 · 5 туров', seats: 34, cap: 48, status: 'open' },
    { date: '10.12.2025', name: 'Среда-блиц №41', format: '3+2 · 9 туров', seats: 48, cap: 48, status: 'full' },
    { date: '20.12.2025', name: 'Рапид-купочка', format: '15+10 · 7 туров', seats: 12, cap: 24, status: 'open' },
    { date: '11.01.2026', name: 'Новогодний блиц-марафон', format: '5+0 · 11 туров', seats: 0, cap: 64, status: 'soon' },
    { date: '25.01.2026', name: 'Клубное первенство по классике', format: '120+30 · 7 туров', seats: 9, cap: 20, status: 'open' }
  ];

  const STANDINGS = [
    { pos: 1, name: 'Роман Шилов', fed: 'RUS', score: 5.5, tie: 21.25 },
    { pos: 2, name: 'Пётр Хабаров', fed: 'RUS', score: 5.0, tie: 22.5 },
    { pos: 3, name: 'Владимир Ким', fed: 'UZB', score: 5.0, tie: 21.0 },
    { pos: 4, name: 'Анна Верещагина', fed: 'RUS', score: 4.5, tie: 20.75 },
    { pos: 5, name: 'Елена Старовойтова', fed: 'KAZ', score: 4.5, tie: 19.0 },
    { pos: 6, name: 'Сергей Гайдар', fed: 'RUS', score: 4.0, tie: 21.5 },
    { pos: 7, name: 'Вера Пименова', fed: 'RUS', score: 4.0, tie: 20.0 },
    { pos: 8, name: 'Артём Лисицын', fed: 'RUS', score: 3.5, tie: 19.25 },
    { pos: 9, name: 'Дмитрий Соловьёв', fed: 'BLR', score: 3.5, tie: 18.0 },
    { pos: 10, name: 'Ирина Мельник', fed: 'UKR', score: 3.0, tie: 18.5 }
  ];

  const tbody = document.getElementById('schedule-body');
  const stbody = document.getElementById('standings-body');

  tbody.innerHTML = SCHEDULE.map((t) => {
    let action;
    if (t.status === 'open') {
      action = '<button class="btn btn--sm btn--accent" data-reg="' + t.name + '">Записаться</button>';
    } else if (t.status === 'full') {
      action = '<button class="btn btn--sm btn--ghost" disabled title="Все места заняты">Мест нет</button>';
    } else {
      action = '<button class="btn btn--sm btn--ghost" disabled>Откроется 01.01</button>';
    }
    const seats = t.status === 'soon' ? '—' : (t.cap - t.seats) + '/' + t.cap;
    const tag = t.status === 'open' ? '<span class="tag tag--live">Регистрация</span>'
      : t.status === 'full' ? '<span class="tag">Заполнен</span>'
      : '<span class="tag tag--soon">Скоро</span>';
    return '<tr>' +
      '<td class="num mono">' + t.date + '</td>' +
      '<td style="font-weight:600;">' + t.name + '</td>' +
      '<td class="mono">' + t.format + '</td>' +
      '<td class="num mono">' + seats + '</td>' +
      '<td>' + tag + '</td>' +
      '<td style="text-align:right;">' + action + '</td>' +
      '</tr>';
  }).join('');

  stbody.innerHTML = STANDINGS.map((r) =>
    '<tr>' +
    '<td class="num mono" style="font-weight:600;">' + r.pos + '</td>' +
    '<td style="font-weight:600;">' + r.name + '</td>' +
    '<td class="mono faint">' + r.fed + '</td>' +
    '<td class="num mono" style="font-weight:600;">' + r.score.toFixed(1) + '</td>' +
    '<td class="num mono faint">' + r.tie.toFixed(2) + '</td>' +
    '</tr>'
  ).join('');

  tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-reg]');
    if (!btn) return;
    btn.disabled = true;
    btn.textContent = 'Вы записаны ✓';
    btn.classList.remove('btn--accent');
    btn.classList.add('btn--ghost');
  });
})();
