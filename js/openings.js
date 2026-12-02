/* Дебютный справочник: 10 дебютов на живой доске. */
(function () {
  'use strict';

  const OPENINGS = [
    {
      name: 'Итальянская партия', eco: 'C50', line: 'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3',
      white: 'Постепенное развитие: пешка d3 держит центр, слон c4 целится в f7. Быстрая рокировка и атака по линии «g».',
      black: 'Симметричный ответ с контригрой: иногда выпад …Bxf2+ в некоторых вариантах, чаще — спокойное развитие и удар …d5.'
    },
    {
      name: 'Защита Найдорфа', eco: 'B90', line: 'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6',
      white: 'Борьба за центр разменом и давлением на d6: варианты с g4 или f4 — самые острые.',
      black: 'Контргамма …b5 и …e5: чёрные получают «малый центр» и нападают на ферзевый фланг белых.'
    },
    {
      name: 'Французская защита, вариант Винавера', eco: 'C18', line: 'e4 e6 d4 d5 Nc3 Bb4',
      white: 'Пространственный перевес на королевском фланге, связка коня c3 — повод для g4 и атаки.',
      black: 'Бьют по связке: …Bxc3 и …dxe4, затем давление на пешку d4 и слабые светлые поля.'
    },
    {
      name: 'Испанская партия', eco: 'C70', line: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4',
      white: 'Давление на коня c6 через слона a4 и пешку c3; длинная стратегическая игра вокруг пешки e5.',
      black: 'Ответ …b5 выгоняет слона. Дальше — варианты Морфи, открытая и закрытая системы; у чёрных прочная структура.'
    },
    {
      name: 'Ферзевый гамбит', eco: 'D30', line: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7',
      white: 'Пешка c4 подрывает центр d5. Гамбитная пешка часто остаётся у белых — угроза захвата центра cxd5.',
      black: 'Принять (dxc4) или отказать (e6)? Классический путь — крепкий центр и своевременный …c5.'
    },
    {
      name: 'Защита Каро-Канн', eco: 'B18', line: 'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5',
      white: 'Спокойный центр и попытка использовать слабость поля e6: варианты Ne5 или Ng3 — на выбор.',
      black: 'Слон выходит на f5 до развития коня b8 — структура без «плохого» слона, прочная и надёжная.'
    },
    {
      name: 'Скандинавская защита', eco: 'B01', line: 'e4 d5 exd5 Qxd5 Nc3 Qa5',
      white: 'Быстрое развитие с перевесом в темпах: ферзь чёрных выходит рано и становится целью.',
      black: 'Простая стратегия: после размена ферзь уходит на a5, чёрные развивают фигуры и получают удобную игру.'
    },
    {
      name: 'Староиндийская защита', eco: 'E60', line: 'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O',
      white: 'Занять центр пешками e4 и d4, закрыть центр и начать штурм королевского фланга (f4-f5).',
      black: 'Контригра на ферзевом фланге: …c5, …Nc6, …a6 и прорыв …b5. Классическая борьба флангов.'
    },
    {
      name: 'Дебют Рети', eco: 'A04', line: 'Nf3 d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O',
      white: 'Флонго-слон g2 давит на большой центр d4–e5. Пешечная структура гибкая, позиционная борьба.',
      black: 'Занять центр пешками d5 и e6, завершить развитие и доказать, что раннее развитие слона g2 упустило темп.'
    },
    {
      name: 'Английское начало', eco: 'A20', line: 'c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6',
      white: 'Игра по флангу с перевесом на d5 и поздним d4. Часто переходит в перевернутое сицилианское начало.',
      black: 'Ранний …d5 уравнивает: захват центра и быстрое развитие, обычно с крепкой позицией на e5.'
    }
  ];

  const els = {
    list: document.getElementById('opening-list'),
    boardShell: document.getElementById('opening-board'),
    name: document.getElementById('opening-name'),
    eco: document.getElementById('opening-eco'),
    white: document.getElementById('opening-white'),
    black: document.getElementById('opening-black'),
    line: document.getElementById('opening-line'),
    btnStart: document.getElementById('btn-open-start'),
    btnEnd: document.getElementById('btn-open-end')
  };

  const view = BoardUI.create(els.boardShell, {});
  let current = null;
  let ply = 0;

  function states(opening) {
    const arr = [Chess.initialState()];
    for (const san of opening.line.split(' ')) {
      const m = Chess.moveFromSAN(arr[arr.length - 1], san);
      if (!m) break;
      arr.push(Chess.makeMove(arr[arr.length - 1], m));
    }
    return arr;
  }

  function load(idx, atEnd) {
    current = OPENINGS[idx];
    ply = atEnd ? states(current).length - 1 : 0;
    els.name.textContent = current.name;
    els.eco.textContent = current.eco;
    els.white.textContent = current.white;
    els.black.textContent = current.black;
    renderList();
    render();
  }

  function renderList() {
    els.list.innerHTML = '';
    OPENINGS.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'opening-row' + (current === o ? ' is-active' : '');
      b.innerHTML =
        '<span><span class="opening-row__name">' + o.name + '</span><br>' +
        '<span class="opening-row__eco">' + o.line.split(' ').slice(0, 5).join(' ') + ' …</span></span>' +
        '<span class="opening-row__eco">' + o.eco + '</span>';
      b.addEventListener('click', () => load(i));
      els.list.appendChild(b);
    });
  }

  function render() {
    const arr = states(current);
    ply = Math.max(0, Math.min(ply, arr.length - 1));
    const st = arr[ply];
    const last = ply > 0 ? lastMove(arr[ply - 1], st) : null;
    let checkSq = null;
    if (Chess.inCheck(st)) checkSq = Chess.kingSq(st.board, st.turn);
    view.render(st, { lastMove: last, check: checkSq });
    renderLine(arr);
    els.btnStart.disabled = ply === 0;
    els.btnEnd.disabled = ply === arr.length - 1;
  }

  function lastMove(prev, next) {
    for (let i = 0; i < 64; i++) if (prev.board[i] !== next.board[i] && next.board[i]) return i;
    return null;
  }

  function renderLine(arr) {
    const sans = current.line.split(' ');
    const visible = Math.min(ply, sans.length);
    let html = '';
    for (let i = 0; i < sans.length; i += 2) {
      html += '<span class="mv-no">' + (i / 2 + 1) + '.</span>';
      html += '<button type="button" data-ply="' + (i + 1) + '"' + (ply === i + 1 ? ' class="is-current"' : '') + '>' + sans[i] + '</button>';
      if (sans[i + 1]) {
        html += '<button type="button" data-ply="' + (i + 2) + '"' + (ply === i + 2 ? ' class="is-current"' : '') + '>' + sans[i + 1] + '</button>';
      }
    }
    els.line.innerHTML = html;
    els.line.querySelectorAll('button').forEach((b) => {
      b.addEventListener('click', () => { ply = +b.dataset.ply; render(); });
    });
  }

  els.btnStart.addEventListener('click', () => { ply = 0; render(); });
  els.btnEnd.addEventListener('click', () => { ply = states(current).length - 1; render(); });
  els.boardShell.addEventListener('click', () => {
    const arr = states(current);
    if (ply < arr.length - 1) { ply++; render(); } else { ply = 0; render(); }
  });

  load(0);
})();
