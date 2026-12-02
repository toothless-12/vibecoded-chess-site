/* Задачи: позиция, эталонное решение, автоответ соперника. */
(function () {
  'use strict';

  const PUZZLES = [
    {
      id: 1,
      title: 'Мат в один ход',
      theme: 'мат в 1',
      rating: 800,
      fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
      solution: ['Ra8#'],
      replies: [],
      note: 'Ладья ставит классический мат на последней горизонтали: пешки короля отрезают ему отступление.'
    },
    {
      id: 2,
      title: 'Детский мат',
      theme: 'мат в 1 · ферзь и слон',
      rating: 900,
      fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
      solution: ['Qxf7#'],
      replies: [],
      note: 'Ферзь и слон бьют f7 — самое слабое поле в дебюте. Чёрные ошиблись, сыграв 3…Nf6 вместо защиты.'
    },
    {
      id: 3,
      title: 'Вилка конём',
      theme: 'двойной удар',
      rating: 1200,
      fen: '4k3/8/4N3/3q4/8/8/8/4K3 w - - 0 1',
      solution: ['Nc7+', 'Nxd5'],
      replies: ['Kd8'],
      note: 'Конь с e6 прыгает на c7 — одновременно шах королю и удар по ферзю. Ферзя спасти нельзя.'
    },
    {
      id: 4,
      title: 'Двойной удар ферзём',
      theme: 'вилка',
      rating: 1100,
      fen: '4k3/8/8/8/8/1r6/8/4Q1K1 w - - 0 1',
      solution: ['Qe6+', 'Qxb3'],
      replies: ['Kd8'],
      note: 'Ферзь на e6 даёт шах по вертикали и заодно нападает на ладью b3 — по одной линии недобраться до обеих фигур.'
    },
    {
      id: 5,
      title: 'Мат в два хода',
      theme: 'мат в 2 · эндшпиль',
      rating: 1000,
      fen: '7k/8/8/5K2/8/8/8/6Q1 w - - 0 1',
      solution: ['Kf6', 'Qg7#'],
      replies: ['Kh7'],
      note: 'Сначала король занимает ключевое поле f6, отрезая чёрному королю поля g8 и g7. Ферзь ставит мат сам.'
    },
    {
      id: 6,
      title: 'Размен на последней горизонтали',
      theme: 'жертва · мат в 1',
      rating: 1150,
      fen: '3r2k1/5ppp/8/8/8/8/5PPP/3QR1K1 w - - 0 1',
      solution: ['Qxd8#'],
      replies: [],
      note: 'Ладья d1 поддерживает ферзя: после размена мат всё равно неизбежен, потому что королю некуда бежать.'
    }
  ];

  const els = {
    list: document.getElementById('puzzle-list'),
    boardShell: document.getElementById('puzzle-board'),
    title: document.getElementById('puzzle-title'),
    meta: document.getElementById('puzzle-meta'),
    note: document.getElementById('puzzle-note'),
    feedback: document.getElementById('puzzle-feedback'),
    progress: document.getElementById('puzzle-progress'),
    btnReset: document.getElementById('btn-puzzle-reset'),
    btnNext: document.getElementById('btn-puzzle-next')
  };

  const view = BoardUI.create(els.boardShell, {});
  let current = null;
  let step = 0;
  let solved = false;
  const done = new Set();

  function load(id) {
    current = PUZZLES.find((p) => p.id === id);
    step = 0;
    solved = false;
    els.title.textContent = current.title;
    els.meta.textContent = '#' + current.id + ' · ' + current.theme + ' · рейтинг ' + current.rating;
    els.note.textContent = current.note;
    els.feedback.textContent = 'Ход белых. Найдите лучший ход.';
    els.feedback.className = 'puzzle-feedback';
    els.btnNext.disabled = true;
    renderList();
    render();
  }

  function state() {
    return current ? history().states[0] : Chess.initialState();
  }

  function render() {
    if (!current) return;
    const h = history();
    const st = h.states[h.states.length - 1];
    const last = h.moves.length ? h.moves[h.moves.length - 1] : null;
    let checkSq = null;
    if (Chess.inCheck(st)) checkSq = Chess.kingSq(st.board, st.turn);
    view.render(st, { lastMove: last, check: checkSq, selected: null, targets: null });
    els.progress.textContent = solved
      ? 'Решено · ' + done.size + '/' + PUZZLES.length
      : 'Ход ' + (step + 1) + ' из ' + current.solution.length;
  }

  function history() {
    const states = [Chess.parseFEN(current.fen)];
    const moves = [];
    for (let i = 0; i < step; i++) {
      const san = current.solution[i];
      const m = Chess.moveFromSAN(states[states.length - 1], san);
      if (!m) break;
      states.push(Chess.makeMove(states[states.length - 1], m));
      moves.push(m);
    }
    return { states, moves };
  }

  function onSquareClick(e) {
    if (!current || solved) return;
    const h = history();
    const st = h.states[h.states.length - 1];
    const sq = e.target.closest('.board__sq');
    if (!sq) return;
    const idx = +sq.dataset.idx;
    const piece = st.board[idx];

    if (Chess.colorOf(piece) !== 'w') { render(); return; }

    const expected = current.solution[step];
    const candidate = Chess.moveFromSAN(st, expected);
    if (!candidate) { render(); return; }

    const legal = Chess.legalMoves(st);
    const isExact = candidate.from === idx;
    if (!isExact) {
      const anyMove = legal.filter((m) => m.from === idx);
      if (!anyMove.length) { render(); return; }
      fail('Не тот ход. Ищите вынужденный вариант.');
      return;
    }

    step++;
    if (step >= current.solution.length) {
      solved = true;
      done.add(current.id);
      els.feedback.textContent = 'Верно! ' + current.solution.map((s, i) => (i % 2 === 0 ? (Math.floor(i / 2) + 1) + '. ' + s : '… ' + s)).join('  ');
      els.feedback.className = 'puzzle-feedback puzzle-feedback--ok';
      els.btnNext.disabled = done.size >= PUZZLES.length;
      renderList();
    } else {
      els.feedback.textContent = 'Точно! Ответ соперника сделан — продолжайте.';
      els.feedback.className = 'puzzle-feedback puzzle-feedback--ok';
    }
    render();
  }

  function fail(text) {
    els.feedback.textContent = text;
    els.feedback.className = 'puzzle-feedback puzzle-feedback--bad';
    els.boardShell.classList.add('shake');
    setTimeout(() => els.boardShell.classList.remove('shake'), 300);
  }

  function renderList() {
    els.list.innerHTML = '';
    for (const p of PUZZLES) {
      const b = document.createElement('button');
      b.className = 'puzzle-list-item' + (current && p.id === current.id ? ' is-active' : '');
      b.innerHTML =
        '<span class="p-no">' + (done.has(p.id) ? '✓' : '#' + p.id) + '</span>' +
        '<span><span class="p-title">' + p.title + '</span><br><span class="p-meta">' + p.theme + '</span></span>' +
        '<span class="p-meta num">' + p.rating + '</span>';
      b.addEventListener('click', () => load(p.id));
      els.list.appendChild(b);
    }
    if (!PUZZLES.length) {
      els.list.innerHTML = '<div class="empty-state">Задачи загружаются…</div>';
    }
  }

  els.boardShell.addEventListener('click', onSquareClick);
  els.btnReset.addEventListener('click', () => current && load(current.id));
  els.btnNext.addEventListener('click', () => {
    const next = PUZZLES.find((p) => !done.has(p.id));
    load(next ? next.id : PUZZLES[0].id);
  });

  load(PUZZLES[0].id);
})();
