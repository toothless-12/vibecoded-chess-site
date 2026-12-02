/* Лендинг: «Оперная партия» (1858) на доске, счётчики статистики, тикер идущих партий. */
(function () {
  'use strict';

  const SAN_LINE = [
    'e4','e5','Nf3','d6','d4','Bg4','dxe5','Bxf3','Qxf3','dxe5','Bc4','Nf6','Qb3','Qe7',
    'Nc3','c6','Bg5','b5','Nxb5','cxb5','Bxb5+','Nbd7','O-O-O','Rd8','Rxd7','Rxd7',
    'Rd1','Qe6','Bxd7+','Nxd7','Qb8+','Nxb8','Rd8#'
  ];

  const boardEl = document.getElementById('hero-board');
  const view = BoardUI.create(boardEl, { flipped: false });

  let states = [Chess.initialState()];
  for (const san of SAN_LINE) {
    const m = Chess.moveFromSAN(states[states.length - 1], san);
    if (!m) break;
    states.push(Chess.makeMove(states[states.length - 1], m));
  }

  let idx = 0;
  let timer = null;

  function lastTo(i) {
    const a = states[i - 1].board, b = states[i].board;
    for (let k = 0; k < 64; k++) if (a[k] !== b[k] && b[k]) return k;
    return null;
  }

  function render() {
    view.render(states[idx], {
      lastMove: idx > 0 ? { from: null, to: lastTo(idx) } : null,
      animate: true
    });
    document.getElementById('hero-ply').textContent =
      idx === 0 ? 'начальная позиция' : 'ход ' + Math.ceil(idx / 2) + (idx % 2 ? '. ' + SAN_LINE[idx - 1] : '… ' + SAN_LINE[idx - 1]);
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function play() {
    stop();
    timer = setInterval(() => {
      idx = idx >= states.length - 1 ? 0 : idx + 1;
      render();
    }, 1100);
  }

  render();
  play();

  boardEl.addEventListener('click', () => {
    stop();
    idx = idx >= states.length - 1 ? 0 : idx + 1;
    render();
    play();
  });

  /* ---------- Счётчики ---------- */

  function countUp(el) {
    const target = +el.dataset.count;
    const dur = 900;
    const t0 = performance.now();
    function frame(t) {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('ru-RU');
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll('[data-count]').forEach(countUp);

  /* ---------- Тикер идущих партий ---------- */

  const GAMES = [
    { who: 'Шилов — Хабаров', moves: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4', eval: '+0.4' },
    { who: 'Верещагина — Мельник', moves: '1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5', eval: '0.0' },
    { who: 'Лисицын — Ким', moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4', eval: '+0.2' },
    { who: 'Старовойтова — Пименова', moves: '1.c4 e5 2.Nc3 Nf6 3.g3 d5', eval: '-0.1' },
    { who: 'Коваль — Дементьева', moves: '1.e4 c6 2.d4 d5 3.Nc3 dxe4', eval: '+0.6' },
    { who: 'Гайдар — Соловьёв', moves: '1.Nf3 d5 2.c4 e6 3.g3 Nf6', eval: '+0.3' },
    { who: 'Ковалёва — Прохоров', moves: '1.e4 d5 2.exd5 Qxd5 3.Nc3', eval: '+0.9' },
    { who: 'Аскаров — Тарасова', moves: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7', eval: '0.0' },
    { who: 'Хабаров — Шилов', moves: '1.e4 e6 2.d4 d5 3.Nc3 Bb4 4.e5', eval: '-0.3' },
    { who: 'Бельский — Ершова', moves: '1.e4 c5 2.Nf3 Nc6 3.d4 cxd4', eval: '+0.1' }
  ];

  const body = document.getElementById('ticker-body');
  if (body) {
    let shown = 0;
    function addRow() {
      const g = GAMES[shown % GAMES.length];
      shown++;
      const row = document.createElement('div');
      row.className = 'ticker__row';
      row.innerHTML =
        '<span class="t-who">' + g.who + '</span>' +
        '<span class="t-moves">' + g.moves + '</span>' +
        '<span class="t-eval">' + g.eval + '</span>';
      body.prepend(row);
      while (body.children.length > 6) body.removeChild(body.lastChild);
    }
    for (let i = 0; i < 4; i++) addRow();
    setInterval(addRow, 3200);
  }
})();
