/* Переиспользуемый компонент доски: рендер, подсветка, клики, анимация хода. */
const BoardUI = (() => {
  'use strict';

  const GLYPH = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };

  const FILES = 'abcdefgh';

  function create(container, opts) {
    opts = opts || {};
    const board = document.createElement('div');
    board.className = 'board' + (opts.flipped ? ' board--flipped' : '');
    board.setAttribute('role', 'grid');
    board.setAttribute('aria-label', 'Шахматная доска');
    container.appendChild(board);

    const coords = document.createElement('div');
    coords.className = 'board-coords' + (opts.flipped ? ' board-coords--flipped' : '');
    container.appendChild(coords);

    const squares = new Array(64);

    function build() {
      board.innerHTML = '';
      coords.innerHTML = '';
      const order = [];
      for (let i = 0; i < 64; i++) order.push(i);
      if (opts.flipped) order.reverse();
      for (const i of order) {
        const sq = document.createElement('div');
        sq.className = 'board__sq' + (((Chess.row(i) + Chess.col(i)) % 2) ? ' board__sq--dark' : '');
        sq.dataset.idx = i;
        sq.dataset.name = Chess.sqName(i);
        board.appendChild(sq);
        squares[i] = sq;
      }
      for (let f = 0; f < 8; f++) {
        const file = document.createElement('span');
        file.textContent = FILES[opts.flipped ? 7 - f : f];
        coords.appendChild(file);
      }
    }

    build();

    return {
      el: board,
      squares,
      render(st, view) {
        view = view || {};
        const target = view.lastMove ? view.lastMove.to : null;
        const from = view.lastMove ? view.lastMove.from : null;
        for (let i = 0; i < 64; i++) {
          const sq = squares[i];
          const p = st.board[i];
          let html = '';
          if (p) {
            const cls = Chess.colorOf(p) === 'w' ? 'board__piece board__piece--w' : 'board__piece board__piece--b';
            html = '<span class="' + cls + '" aria-hidden="true">' + GLYPH[Chess.typeOf(p)] + '</span>';
          }
          sq.innerHTML = html;
          sq.classList.remove('is-last', 'is-sel', 'is-target', 'is-capture', 'is-check');
          if (i === target || i === from) sq.classList.add('is-last');
          if (view.selected === i) sq.classList.add('is-sel');
          if (view.check === i) sq.classList.add('is-check');
        }
        if (view.targets) {
          for (const t of view.targets) {
            squares[t.to].classList.add(t.capture ? 'is-capture' : 'is-target');
          }
        }
        if (view.lastMove && view.lastMove.to != null && view.lastMove.from != null && st.board[view.lastMove.to]) {
          const fromSq = squares[view.lastMove.from];
          const toSq = squares[view.lastMove.to];
          if (fromSq && toSq && fromSq !== toSq) {
            const a = fromSq.getBoundingClientRect();
            const b = toSq.getBoundingClientRect();
            const piece = toSq.querySelector('.board__piece');
            if (piece && (a.width || b.width)) {
              piece.classList.add('board__piece--anim');
              piece.style.setProperty('--dx', (a.left - b.left) + 'px');
              piece.style.setProperty('--dy', (a.top - b.top) + 'px');
            }
          }
        }
      },
      flip(flipped) {
        opts.flipped = flipped;
        board.classList.toggle('board--flipped', flipped);
        coords.classList.toggle('board-coords--flipped', flipped);
        build();
      }
    };
  }

  return { create, GLYPH };
})();
