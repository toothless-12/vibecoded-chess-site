/* Рейтинг игроков: поиск и сортировка по клику на заголовок. */
(function () {
  'use strict';

  const PLAYERS = [
    { name: 'Анна Верещагина', title: 'КМС', fed: 'RUS', city: 'Москва', std: 2148, rapid: 2095, blitz: 2163, games: 412, since: 2013 },
    { name: 'Пётр Хабаров', title: 'МС', fed: 'RUS', city: 'Казань', std: 2210, rapid: 2244, blitz: 2301, games: 587, since: 2011 },
    { name: 'Марина Коваль', title: 'КМС', fed: 'RUS', city: 'Санкт-Петербург', std: 1843, rapid: 1899, blitz: 1910, games: 305, since: 2016 },
    { name: 'Артём Лисицын', title: 'КМС', fed: 'RUS', city: 'Новосибирск', std: 2011, rapid: 1987, blitz: 2044, games: 498, since: 2014 },
    { name: 'Ольга Дементьева', title: '1 разряд', fed: 'RUS', city: 'Самара', std: 1677, rapid: 1721, blitz: 1655, games: 189, since: 2019 },
    { name: 'Дмитрий Соловьёв', title: 'КМС', fed: 'BLR', city: 'Минск', std: 1988, rapid: 2010, blitz: 1975, games: 344, since: 2015 },
    { name: 'Ирина Мельник', title: 'КМС', fed: 'UKR', city: 'Киев', std: 1902, rapid: 1866, blitz: 1938, games: 276, since: 2017 },
    { name: 'Сергей Гайдар', title: 'ФМ', fed: 'RUS', city: 'Екатеринбург', std: 2280, rapid: 2198, blitz: 2266, games: 701, since: 2011 },
    { name: 'Полина Ершова', title: '2 разряд', fed: 'RUS', city: 'Пермь', std: 1512, rapid: 1544, blitz: 1490, games: 97, since: 2022 },
    { name: 'Никита Прохоров', title: '1 разряд', fed: 'RUS', city: 'Воронеж', std: 1745, rapid: 1790, blitz: 1802, games: 233, since: 2018 },
    { name: 'Елена Старовойтова', title: 'КМС', fed: 'KAZ', city: 'Алматы', std: 1966, rapid: 1998, blitz: 1931, games: 312, since: 2015 },
    { name: 'Владимир Ким', title: 'ФМ', fed: 'UZB', city: 'Ташкент', std: 2159, rapid: 2120, blitz: 2187, games: 522, since: 2012 },
    { name: 'Максим Бельский', title: '1 разряд', fed: 'BLR', city: 'Гродно', std: 1690, rapid: 1712, blitz: 1677, games: 158, since: 2020 },
    { name: 'Ксения Тарасова', title: 'КМС', fed: 'RUS', city: 'Нижний Новгород', std: 1855, rapid: 1877, blitz: 1839, games: 264, since: 2017 },
    { name: 'Роман Шилов', title: 'Мастер FIDE', fed: 'RUS', city: 'Краснодар', std: 2301, rapid: 2277, blitz: 2340, games: 833, since: 2010 },
    { name: 'Дарья Луценко', title: '1 разряд', fed: 'RUS', city: 'Уфа', std: 1621, rapid: 1655, blitz: 1598, games: 141, since: 2021 },
    { name: 'Григорий Антонов', title: '2 разряд', fed: 'RUS', city: 'Тула', std: 1487, rapid: 1501, blitz: 1455, games: 76, since: 2023 },
    { name: 'Алина Ковалёва', title: 'КМС', fed: 'LTU', city: 'Вильнюс', std: 1930, rapid: 1902, blitz: 1966, games: 298, since: 2016 },
    { name: 'Тимур Аскаров', title: '1 разряд', fed: 'KAZ', city: 'Астана', std: 1758, rapid: 1780, blitz: 1749, games: 205, since: 2018 },
    { name: 'Вера Пименова', title: 'ММ', fed: 'RUS', city: 'Ростов-на-Дону', std: 2077, rapid: 2055, blitz: 2110, games: 466, since: 2013 }
  ];

  const COLUMNS = [
    { key: 'name', label: 'Игрок', num: false },
    { key: 'title', label: 'Звание', num: false },
    { key: 'city', label: 'Город', num: false },
    { key: 'std', label: 'Классика', num: true },
    { key: 'rapid', label: 'Рапид', num: true },
    { key: 'blitz', label: 'Блиц', num: true },
    { key: 'games', label: 'Партий', num: true }
  ];

  const tbody = document.getElementById('players-body');
  const search = document.getElementById('player-search');
  const empty = document.getElementById('players-empty');
  let sortKey = 'std';
  let sortDir = -1;
  let query = '';

  function filtered() {
    return PLAYERS
      .filter((p) => (p.name + ' ' + p.city + ' ' + p.title).toLowerCase().includes(query))
      .sort((a, b) => {
        const x = a[sortKey], y = b[sortKey];
        if (typeof x === 'string') return sortDir * x.localeCompare(y, 'ru');
        return sortDir * (x - y);
      });
  }

  function renderHead() {
    const tr = document.getElementById('players-head');
    tr.innerHTML = '<th>#</th>' + COLUMNS.map((c) =>
      '<th class="sortable' + (c.num ? ' num' : '') + (sortKey === c.key ? (sortDir === 1 ? ' sorted-asc' : ' sorted-desc') : '') + '" data-key="' + c.key + '" scope="col">' + c.label + '</th>'
    ).join('');
    tr.querySelectorAll('.sortable').forEach((th) => {
      th.addEventListener('click', () => {
        const key = th.dataset.key;
        if (sortKey === key) sortDir = -sortDir;
        else { sortKey = key; sortDir = key === 'name' || key === 'city' || key === 'title' ? 1 : -1; }
        render();
      });
    });
  }

  function render() {
    renderHead();
    const rows = filtered();
    empty.hidden = rows.length > 0;
    tbody.innerHTML = rows.map((p, i) =>
      '<tr>' +
      '<td class="num faint mono">' + (i + 1) + '</td>' +
      '<td style="font-weight:600;">' + p.name + '</td>' +
      '<td><span class="tag">' + p.title + '</span></td>' +
      '<td class="muted">' + p.city + '</td>' +
      '<td class="num mono" style="font-weight:600;">' + p.std + '</td>' +
      '<td class="num mono">' + p.rapid + '</td>' +
      '<td class="num mono">' + p.blitz + '</td>' +
      '<td class="num mono faint">' + p.games + '</td>' +
      '</tr>'
    ).join('');
    document.getElementById('players-count').textContent = rows.length + ' из ' + PLAYERS.length;
  }

  search.addEventListener('input', () => { query = search.value.trim().toLowerCase(); render(); });

  render();
})();
