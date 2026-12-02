/* Страница игры: партия против движка, часы, нотация, отмена хода. */
(function () {
  'use strict';

  const els = {
    boardShell: document.getElementById('play-board'),
    topClock: document.getElementById('clock-top'),
    bottomClock: document.getElementById('clock-bottom'),
    topStrip: document.getElementById('strip-top'),
    bottomStrip: document.getElementById('strip-bottom'),
    movesList: document.getElementById('moves-list'),
    status: document.getElementById('game-status'),
    evalFill: document.getElementById('eval-fill'),
    evalNum: document.getElementById('eval-num'),
    btnNew: document.getElementById('btn-new'),
    btnUndo: document.getElementById('btn-undo'),
    btnFlip: document.getElementById('btn-flip'),
    btnResign: document.getElementById('btn-resign'),
    segColor: document.getElementById('seg-color'),
    segLevel: document.getElementById('seg-level'),
    segTime: document.getElementById('seg-time'),
    capturedTop: document.getElementById('captured-top'),
    capturedBottom: document.getElementById('captured-bottom')
  };

  const LEVELS = { 1: 1, 2: 2, 3: 3 };
  const TIME_CONTROLS = { none: null, '3+2': { base: 180, inc: 2 }, '5+0': { base: 300, inc: 0 }, '10+0': { base: 600, inc: 0 } };

  const GLYPH = BoardUI.GLYPH;

  let game = null;
  let view = BoardUI.create(els.boardShell, {});
  let selected = null;
  let pendingPromo = null;
  let clock = null;
  let clockTimer = null;
  let gameOver = false;
  let aiThinking = false;

  function segValue(seg) { return seg.querySelector('.is-on').dataset.value; }

  function newGame() {
    game = {
      state: Chess.initialState(),
      history: [],
      sans: [],
      humanColor: segValue(els.segColor),
      depth: LEVELS[segValue(els.segLevel)],
      tc: TIME_CONTROLS[segValue(els.segTime)]
    };
    gameOver = false;
    selected = null;
    aiThinking = false;
    setupClock();
    if (game.humanColor === 'b') view.flip(true); else view.flip(false);
    els.btnUndo.disabled = false;
    els.btnResign.disabled = false;
    setStatus('Ход белых.', '');
    if (game.tc) {
      els.topClock.classList.remove('clock--hidden');
      els.bottomClock.classList.remove('clock--hidden');
    } else {
      els.topClock.classList.add('clock--hidden');
      els.bottomClock.classList.add('clock--hidden');
    }
    render();
    if (game.humanColor === 'b') queueAI();
  }

  function setupClock() {
    clearInterval(clockTimer);
    clockTimer = null;
    clock = game.tc ? { w: game.tc.base * 1000, b: game.tc.base * 1000 } : null;
  }

  function startClock() {
    if (!clock || gameOver) return;
    clearInterval(clockTimer);
    clockTimer = setInterval(() => {
      const side = game.state.turn;
      clock[side] -= 100;
      if (clock[side] <= 0) {
        clock[side] = 0;
        endGame(side === 'w' ? '0-1' : '1-0', side === game.humanColor ? 'Ваше время вышло.' : 'У соперника вышло время.');
        return;
      }
      renderClocks();
    }, 100);
  }

  function renderClocks() {
    if (!clock) return;
    const fmt = (ms) => {
      const s = Math.max(0, Math.ceil(ms / 1000));
      return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    };
    const human = game.humanColor;
    const topSide = human === 'w' ? 'b' : 'w';
    setClock(els.topClock, clock[topSide], game.state.turn === topSide && !gameOver);
    setClock(els.bottomClock, clock[human], game.state.turn === human && !gameOver);
  }

  function setClock(el, ms, active) {
    el.textContent = fmt(ms);
    el.classList.toggle('clock--active', active);
    el.classList.toggle('clock--low', ms < 20000);
  }

  function fmt(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function targetsFor(sq) {
    return Chess.legalMoves(game.state).filter((m) => m.from === sq);
  }

  function onSquareClick(e) {
    if (gameOver || aiThinking || pendingPromo) return;
    if (game.state.turn !== game.humanColor) return;
    const sq = e.target.closest('.board__sq');
    if (!sq) return;
    const idx = +sq.dataset.idx;
    const piece = game.state.board[idx];

    if (selected != null) {
      const cands = targetsFor(selected).filter((m) => m.to === idx);
      if (cands.length) {
        if (cands.length > 1 && cands[0].promo) {
          askPromotion(cands);
          return;
        }
        playHuman(cands[0]);
        return;
      }
    }
    if (piece && Chess.colorOf(piece) === game.humanColor) {
      selected = idx;
      render();
    } else {
      selected = null;
      render();
    }
  }

  function askPromotion(cands) {
    pendingPromo = cands;
    const overlay = document.createElement('div');
    overlay.className = 'promo-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Выбор фигуры превращения');
    for (const t of ['q', 'r', 'b', 'n']) {
      const b = document.createElement('button');
      b.textContent = GLYPH[t];
      b.setAttribute('aria-label', 'Превратить в ' + ({ q: 'ферзя', r: 'ладью', b: 'слона', n: 'коня' })[t]);
      b.addEventListener('click', () => {
        const m = pendingPromo.find((x) => x.promo === t);
        overlay.remove();
        pendingPromo = null;
        playHuman(m);
      });
      overlay.appendChild(b);
    }
    els.boardShell.appendChild(overlay);
  }

  function playHuman(m) {
    applyMove(m);
    selected = null;
    if (!gameOver) queueAI();
  }

  function applyMove(m) {
    const st = game.state;
    const san = Chess.moveToSAN(st, m);
    game.history.push({ state: Chess.cloneState(st), move: m, san });
    game.sans.push(san);
    game.state = Chess.makeMove(st, m);

    const st2 = Chess.status(game.state);
    if (st2.over) {
      endGame(st2.result, resultText(st2));
    } else {
      setStatus(st2.check ? 'Шах!' : (game.state.turn === game.humanColor ? 'Ваш ход.' : 'Ход компьютера…'), '');
      startClock();
    }
    renderClocks();
    render();
  }

  function resultText(st2) {
    const human = game.humanColor;
    if (st2.reason === 'checkmate') {
      const winner = st2.result === '1-0' ? 'w' : 'b';
      return winner === human ? 'Мат. Вы победили.' : 'Мат. Компьютер победил.';
    }
    if (st2.reason === 'stalemate') return 'Пат — ничья.';
    if (st2.reason === 'fifty') return 'Ничья: правило 50 ходов.';
    if (st2.reason === 'material') return 'Ничья: недостаточно материала.';
    return 'Партия окончена.';
  }

  function queueAI() {
    if (gameOver) return;
    aiThinking = true;
    els.btnUndo.disabled = true;
    setStatus('Компьютер думает…', '');
    setTimeout(() => {
      if (!game || gameOver) { aiThinking = false; return; }
      const m = ChessAI.bestMove(game.state, game.depth);
      aiThinking = false;
      els.btnUndo.disabled = false;
      if (m) applyMove(m); else render();
    }, 220);
  }

  function endGame(result, text) {
    gameOver = true;
    clearInterval(clockTimer);
    els.btnResign.disabled = true;
    const humanWon = result === '1/2-1/2' || (result === '1-0' ? game.humanColor === 'w' : game.humanColor === 'b');
    setStatus(text + ' ' + result, humanWon ? 'game-status--win' : 'game-status--lose');
    render();
  }

  function setStatus(text, cls) {
    els.status.className = 'game-status' + (cls ? ' ' + cls : '');
    els.status.textContent = text;
  }

  function undo() {
    if (!game.history.length || aiThinking) return;
    const human = game.humanColor;
    let steps = 1;
    if (game.history.length >= 2) {
      const last = game.history[game.history.length - 1];
      if (Chess.colorOf(game.state.board[last.move.to] || 'p') !== human && last.move.to !== undefined) {
        const lastMoverWhite = game.history[game.history.length - 1].state.turn === 'w';
        if ((lastMoverWhite ? 'w' : 'b') !== human) steps = 2;
      }
    }
    steps = Math.min(steps, game.history.length);
    for (let i = 0; i < steps; i++) {
      const h = game.history.pop();
      game.sans.pop();
      game.state = h.state;
    }
    gameOver = false;
    clearInterval(clockTimer);
    setStatus('Ход отменён. Ваш ход.', '');
    startClock();
    renderClocks();
    render();
  }

  function capturedList() {
    const START = { p: 8, n: 2, b: 2, r: 2, q: 1 };
    const count = { w: { p: 0, n: 0, b: 0, r: 0, q: 0 }, b: { p: 0, n: 0, b: 0, r: 0, q: 0 } };
    for (const p of game.state.board) {
      if (!p || Chess.typeOf(p) === 'k') continue;
      count[Chess.colorOf(p)][Chess.typeOf(p)]++;
    }
    const human = game.humanColor;
    const opp = human === 'w' ? 'b' : 'w';
    const lostByOpp = [], lostByHuman = [];
    for (const t of ['q', 'r', 'b', 'n', 'p']) {
      const missing = START[t] - count[opp][t];
      for (let i = 0; i < missing; i++) lostByOpp.push('<span class="cap-' + opp + '">' + GLYPH[t] + '</span>');
      const missing2 = START[t] - count[human][t];
      for (let i = 0; i < missing2; i++) lostByHuman.push('<span class="cap-' + human + '">' + GLYPH[t] + '</span>');
    }
    els.capturedTop.innerHTML = lostByOpp.join('');
    els.capturedBottom.innerHTML = lostByHuman.join('');
  }

  function renderMoves() {
    const sans = game.sans;
    if (!sans.length) {
      els.movesList.innerHTML = '<div class="moves-empty">Ходов ещё не было — сделайте первый.</div>';
      return;
    }
    let html = '<ol>';
    for (let i = 0; i < sans.length; i += 2) {
      html += '<li><span class="mv-no">' + (i / 2 + 1) + '.</span>' +
        '<span class="mv' + (i === sans.length - 1 ? ' mv--current' : '') + '">' + sans[i] + '</span>' +
        '<span class="mv' + (i + 1 === sans.length - 1 ? ' mv--current' : '') + '">' + (sans[i + 1] || '') + '</span></li>';
    }
    html += '</ol>';
    els.movesList.innerHTML = html;
    els.movesList.scrollTop = els.movesList.scrollHeight;
  }

  function renderEval() {
    const score = ChessAI.evaluate(game.state) / 100;
    const clamped = Math.max(-8, Math.min(8, score));
    els.evalFill.style.width = (50 + clamped * 5.5) + '%';
    els.evalNum.textContent = (score > 0 ? '+' : '') + score.toFixed(1);
  }

  function renderNames() {
    const human = game.humanColor;
    const opp = human === 'w' ? 'b' : 'w';
    const lvlName = { 1: 'компьютер · новичок', 2: 'компьютер · клубный', 3: 'компьютер · мастер' }[game.depth];
    els.topStrip.innerHTML = '<span class="player-strip__name">' + lvlName + ' <span class="faint num">' + (opp === 'w' ? '2700' : '2700') + '</span></span>';
    els.bottomStrip.innerHTML = '<span class="player-strip__name">Вы <span class="faint num">≈1500</span></span>';
  }

  function render() {
    const st = Chess.status(game.state);
    let checkSq = null;
    if (st.check) checkSq = Chess.kingSq(game.state.board, game.state.turn);
    view.render(game.state, {
      selected,
      targets: selected != null ? targetsFor(selected) : null,
      lastMove: game.history.length ? game.history[game.history.length - 1].move : null,
      check: checkSq
    });
    renderMoves();
    renderEval();
    capturedList();
    renderNames();
    renderClocks();
  }

  function segClick(seg, after) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.classList.contains('is-on')) return;
      seg.querySelectorAll('button').forEach((x) => x.classList.remove('is-on'));
      b.classList.add('is-on');
      if (after) after();
    });
  }

  segClick(els.segLevel, null);
  segClick(els.segTime, null);
  segClick(els.segColor, null);

  els.btnNew.addEventListener('click', newGame);
  els.btnUndo.addEventListener('click', undo);
  els.btnFlip.addEventListener('click', () => view.flip(!view.el.classList.contains('board--flipped')));
  els.btnResign.addEventListener('click', () => {
    if (gameOver) return;
    endGame(game.humanColor === 'w' ? '0-1' : '1-0', 'Вы сдались.');
  });

  els.boardShell.addEventListener('click', onSquareClick);

  newGame();
})();
