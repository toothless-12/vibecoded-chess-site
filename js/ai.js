/* Простой ИИ: минимакс с альфа-бета отсечением, материальная + позиционная оценка. */
const ChessAI = (() => {
  'use strict';

  const VALUE = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

  const PST = {
    p: [
       0,  0,  0,  0,  0,  0,  0,  0,
      50, 50, 50, 50, 50, 50, 50, 50,
      10, 10, 20, 30, 30, 20, 10, 10,
       5,  5, 10, 27, 27, 10,  5,  5,
       0,  0,  0, 25, 25,  0,  0,  0,
       5, -5,-10,  0,  0,-10, -5,  5,
       5, 10, 10,-25,-25, 10, 10,  5,
       0,  0,  0,  0,  0,  0,  0,  0
    ],
    n: [
     -50,-40,-30,-30,-30,-30,-40,-50,
     -40,-20,  0,  0,  0,  0,-20,-40,
     -30,  0, 10, 15, 15, 10,  0,-30,
     -30,  5, 15, 20, 20, 15,  5,-30,
     -30,  0, 15, 20, 20, 15,  0,-30,
     -30,  5, 10, 15, 15, 10,  5,-30,
     -40,-20,  0,  5,  5,  0,-20,-40,
     -50,-40,-20,-30,-30,-20,-40,-50
    ],
    b: [
     -20,-10,-10,-10,-10,-10,-10,-20,
     -10,  0,  0,  0,  0,  0,  0,-10,
     -10,  0,  5, 10, 10,  5,  0,-10,
     -10,  5,  5, 10, 10,  5,  5,-10,
     -10,  0, 10, 10, 10, 10,  0,-10,
     -10, 10, 10, 10, 10, 10, 10,-10,
     -10,  5,  0,  0,  0,  0,  5,-10,
     -20,-10,-40,-10,-10,-40,-10,-20
    ],
    r: [
       0,  0,  0,  0,  0,  0,  0,  0,
       5, 10, 10, 10, 10, 10, 10,  5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
      -5,  0,  0,  0,  0,  0,  0, -5,
       0,  0,  0,  5,  5,  0,  0,  0
    ],
    q: [
     -20,-10,-10, -5, -5,-10,-10,-20,
     -10,  0,  0,  0,  0,  0,  0,-10,
     -10,  0,  5,  5,  5,  5,  0,-10,
      -5,  0,  5,  5,  5,  5,  0, -5,
       0,  0,  5,  5,  5,  5,  0, -5,
     -10,  5,  5,  5,  5,  5,  0,-10,
     -10,  0,  5,  0,  0,  0,  0,-10,
     -20,-10,-10, -5, -5,-10,-10,-20
    ],
    k: [
     -30,-40,-40,-50,-50,-40,-40,-30,
     -30,-40,-40,-50,-50,-40,-40,-30,
     -30,-40,-40,-50,-50,-40,-40,-30,
     -30,-40,-40,-50,-50,-40,-40,-30,
     -20,-30,-30,-40,-40,-30,-30,-20,
     -10,-20,-20,-20,-20,-20,-20,-10,
      20, 20,  0,  0,  0,  0, 20, 20,
      20, 30, 10,  0,  0, 10, 30, 20
    ]
  };

  function mirror(i) {
    const r = Chess.row(i), c = Chess.col(i);
    return (7 - r) * 8 + c;
  }

  function evaluate(st) {
    let score = 0;
    for (let i = 0; i < 64; i++) {
      const p = st.board[i];
      if (!p) continue;
      const t = Chess.typeOf(p);
      if (Chess.colorOf(p) === 'w') score += VALUE[t] + PST[t][i];
      else score -= VALUE[t] + PST[t][mirror(i)];
    }
    return score;
  }

  function orderMoves(st, moves) {
    return moves
      .map((m) => {
        let s = 0;
        if (m.capture) s += 100 + VALUE[Chess.typeOf(st.board[m.to] || 'p')] - VALUE[Chess.typeOf(st.board[m.from])] / 10;
        if (m.promo) s += 90;
        if (m.castle) s += 30;
        return [m, s];
      })
      .sort((a, b) => b[1] - a[1])
      .map(([m]) => m);
  }

  function quiesce(st, alpha, beta, depth) {
    const stand = st.turn === 'w' ? evaluate(st) : -evaluate(st);
    if (depth === 0) return stand;
    if (st.turn === 'w') {
      if (stand >= beta) return beta;
      alpha = Math.max(alpha, stand);
    } else {
      if (stand <= alpha) return alpha;
      beta = Math.min(beta, stand);
    }
    const caps = orderMoves(st, Chess.legalMoves(st).filter((m) => m.capture || m.promo));
    for (const m of caps) {
      const score = quiesce(Chess.makeMove(st, m), alpha, beta, depth - 1);
      if (st.turn === 'w') alpha = Math.max(alpha, score);
      else beta = Math.min(beta, score);
      if (beta <= alpha) break;
    }
    return st.turn === 'w' ? alpha : beta;
  }

  function search(st, depth, alpha, beta) {
    if (depth === 0) return quiesce(st, alpha, beta, 2);
    const moves = orderMoves(st, Chess.legalMoves(st));
    if (!moves.length) {
      if (Chess.inCheck(st)) return st.turn === 'w' ? -100000 - depth : 100000 + depth;
      return 0;
    }
    if (st.turn === 'w') {
      let best = -Infinity;
      for (const m of moves) {
        best = Math.max(best, search(Chess.makeMove(st, m), depth - 1, alpha, beta));
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return best;
    }
    let best = Infinity;
    for (const m of moves) {
      best = Math.min(best, search(Chess.makeMove(st, m), depth - 1, alpha, beta));
      beta = Math.min(beta, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  function bestMove(st, depth) {
    depth = depth || 2;
    const moves = orderMoves(st, Chess.legalMoves(st));
    if (!moves.length) return null;
    const scored = [];
    for (const m of moves) {
      const s = search(Chess.makeMove(st, m), depth - 1, -Infinity, Infinity);
      scored.push({ m, s });
    }
    scored.sort((a, b) => (st.turn === 'w' ? b.s - a.s : a.s - b.s));
    const top = scored.filter((x) => x.s === scored[0].s);
    return top[Math.floor(Math.random() * top.length)].m;
  }

  return { bestMove, evaluate };
})();

if (typeof module !== 'undefined') module.exports = ChessAI;
