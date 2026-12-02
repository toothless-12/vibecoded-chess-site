/* Шахматный движок: генерация ходов, правила FIDE, FEN, SAN. */
const Chess = (() => {
  'use strict';

  const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  const FILES = 'abcdefgh';

  function sqName(i) { return FILES[i % 8] + (8 - Math.floor(i / 8)); }
  function nameToSq(s) { return FILES.indexOf(s[0]) + (8 - +s[1]) * 8; }
  function row(i) { return Math.floor(i / 8); }
  function col(i) { return i % 8; }
  function inside(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function isWhite(p) { return p === p.toUpperCase(); }
  function colorOf(p) { return p ? (isWhite(p) ? 'w' : 'b') : null; }
  function typeOf(p) { return p ? p.toLowerCase() : null; }

  function parseFEN(fen) {
    const parts = fen.trim().split(/\s+/);
    const board = new Array(64).fill(null);
    let i = 0;
    for (const ch of parts[0]) {
      if (ch === '/') continue;
      if (ch >= '1' && ch <= '8') { i += +ch; continue; }
      board[i++] = ch;
    }
    return {
      board,
      turn: parts[1] || 'w',
      castling: parts[2] && parts[2] !== '-' ? parts[2] : '',
      ep: parts[3] && parts[3] !== '-' ? nameToSq(parts[3]) : null,
      halfmove: parts[4] ? +parts[4] : 0,
      fullmove: parts[5] ? +parts[5] : 1
    };
  }

  function toFEN(st) {
    let rows = [];
    for (let r = 0; r < 8; r++) {
      let s = '', empty = 0;
      for (let c = 0; c < 8; c++) {
        const p = st.board[r * 8 + c];
        if (p) { if (empty) { s += empty; empty = 0; } s += p; }
        else empty++;
      }
      if (empty) s += empty;
      rows.push(s);
    }
    return [
      rows.join('/'), st.turn,
      st.castling || '-', st.ep == null ? '-' : sqName(st.ep),
      st.halfmove, st.fullmove
    ].join(' ');
  }

  function initialState() { return parseFEN(START_FEN); }

  function cloneState(st) {
    return {
      board: st.board.slice(),
      turn: st.turn,
      castling: st.castling,
      ep: st.ep,
      halfmove: st.halfmove,
      fullmove: st.fullmove
    };
  }

  const KNIGHT_D = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  const KING_D = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  const BISHOP_D = [[-1,-1],[-1,1],[1,-1],[1,1]];
  const ROOK_D = [[-1,0],[1,0],[0,-1],[0,1]];

  function isAttacked(board, sq, by) {
    const r = row(sq), c = col(sq);

    const pr = by === 'w' ? r + 1 : r - 1;
    for (const dc of [-1, 1]) {
      if (inside(pr, c + dc) && board[pr * 8 + c + dc] === (by === 'w' ? 'P' : 'p')) return true;
    }
    for (const [dr, dc] of KNIGHT_D) {
      if (inside(r + dr, c + dc) && board[(r + dr) * 8 + c + dc] === (by === 'w' ? 'N' : 'n')) return true;
    }
    for (const [dr, dc] of KING_D) {
      if (inside(r + dr, c + dc) && board[(r + dr) * 8 + c + dc] === (by === 'w' ? 'K' : 'k')) return true;
    }
    const diag = by === 'w' ? ['B', 'Q'] : ['b', 'q'];
    for (const [dr, dc] of BISHOP_D) {
      let rr = r + dr, cc = c + dc;
      while (inside(rr, cc)) {
        const p = board[rr * 8 + cc];
        if (p) { if (diag.includes(p)) return true; break; }
        rr += dr; cc += dc;
      }
    }
    const line = by === 'w' ? ['R', 'Q'] : ['r', 'q'];
    for (const [dr, dc] of ROOK_D) {
      let rr = r + dr, cc = c + dc;
      while (inside(rr, cc)) {
        const p = board[rr * 8 + cc];
        if (p) { if (line.includes(p)) return true; break; }
        rr += dr; cc += dc;
      }
    }
    return false;
  }

  function kingSq(board, color) {
    const k = color === 'w' ? 'K' : 'k';
    for (let i = 0; i < 64; i++) if (board[i] === k) return i;
    return -1;
  }

  function inCheck(st, color) {
    color = color || st.turn;
    return isAttacked(st.board, kingSq(st.board, color), color === 'w' ? 'b' : 'w');
  }

  function pseudoMoves(st, color) {
    color = color || st.turn;
    const board = st.board, moves = [];
    const own = (p) => p && colorOf(p) === color;
    const enemy = (p) => p && colorOf(p) !== color;

    const push = (from, to, extra) => moves.push(Object.assign({ from, to, promo: null }, extra));

    for (let i = 0; i < 64; i++) {
      const p = board[i];
      if (!own(p)) continue;
      const t = typeOf(p), r = row(i), c = col(i);

      if (t === 'p') {
        const dir = color === 'w' ? -1 : 1;
        const startRow = color === 'w' ? 6 : 1;
        const lastRow = color === 'w' ? 0 : 7;
        const one = (r + dir) * 8 + c;
        if (inside(r + dir, c) && !board[one]) {
          if (r + dir === lastRow) {
            for (const promo of ['q', 'r', 'b', 'n']) push(i, one, { promo });
          } else {
            push(i, one);
            const two = (r + 2 * dir) * 8 + c;
            if (r === startRow && !board[two]) push(i, two, { double: true });
          }
        }
        for (const dc of [-1, 1]) {
          const rr = r + dir, cc = c + dc;
          if (!inside(rr, cc)) continue;
          const to = rr * 8 + cc;
          if (enemy(board[to])) {
            if (rr === lastRow) {
              for (const promo of ['q', 'r', 'b', 'n']) push(i, to, { promo, capture: true });
            } else push(i, to, { capture: true });
          } else if (to === st.ep) {
            push(i, to, { capture: true, ep: true });
          }
        }
      }

      if (t === 'n' || t === 'k') {
        const D = t === 'n' ? KNIGHT_D : KING_D;
        for (const [dr, dc] of D) {
          const rr = r + dr, cc = c + dc;
          if (!inside(rr, cc)) continue;
          const to = rr * 8 + cc, tp = board[to];
          if (!tp || enemy(tp)) push(i, to, tp ? { capture: true } : {});
        }
        if (t === 'k') {
          const rights = color === 'w' ? ['K', 'Q'] : ['k', 'q'];
          const homeR = color === 'w' ? 7 : 0;
          if (i === homeR * 8 + 4 && !isAttacked(board, i, color === 'w' ? 'b' : 'w')) {
            if (st.castling.includes(rights[0]) &&
                !board[homeR * 8 + 5] && !board[homeR * 8 + 6] &&
                !isAttacked(board, homeR * 8 + 5, color === 'w' ? 'b' : 'w') &&
                !isAttacked(board, homeR * 8 + 6, color === 'w' ? 'b' : 'w')) {
              push(i, homeR * 8 + 6, { castle: 'K' });
            }
            if (st.castling.includes(rights[1]) &&
                !board[homeR * 8 + 3] && !board[homeR * 8 + 2] && !board[homeR * 8 + 1] &&
                !isAttacked(board, homeR * 8 + 3, color === 'w' ? 'b' : 'w') &&
                !isAttacked(board, homeR * 8 + 2, color === 'w' ? 'b' : 'w')) {
              push(i, homeR * 8 + 2, { castle: 'Q' });
            }
          }
        }
      }

      if (t === 'b' || t === 'r' || t === 'q') {
        const dirs = t === 'b' ? BISHOP_D : t === 'r' ? ROOK_D : BISHOP_D.concat(ROOK_D);
        for (const [dr, dc] of dirs) {
          let rr = r + dr, cc = c + dc;
          while (inside(rr, cc)) {
            const to = rr * 8 + cc, tp = board[to];
            if (!tp) push(i, to);
            else { if (enemy(tp)) push(i, to, { capture: true }); break; }
            rr += dr; cc += dc;
          }
        }
      }
    }
    return moves;
  }

  function makeMove(st, m) {
    const n = cloneState(st);
    const board = n.board;
    const piece = board[m.from];
    const color = colorOf(piece);

    if (m.ep) {
      board[m.to + (color === 'w' ? 8 : -8)] = null;
    }
    if (m.castle) {
      const homeR = color === 'w' ? 7 : 0;
      if (m.castle === 'K') { board[homeR * 8 + 5] = board[homeR * 8 + 7]; board[homeR * 8 + 7] = null; }
      else { board[homeR * 8 + 3] = board[homeR * 8 + 0]; board[homeR * 8 + 0] = null; }
    }
    board[m.to] = m.promo ? (color === 'w' ? m.promo.toUpperCase() : m.promo) : piece;
    board[m.from] = null;

    let rights = n.castling;
    if (piece === 'K') rights = rights.replace(/[KQ]/g, '');
    if (piece === 'k') rights = rights.replace(/[kq]/g, '');
    if (m.from === 63 || m.to === 63) rights = rights.replace('K', '');
    if (m.from === 56 || m.to === 56) rights = rights.replace('Q', '');
    if (m.from === 7 || m.to === 7) rights = rights.replace('k', '');
    if (m.from === 0 || m.to === 0) rights = rights.replace('q', '');
    n.castling = rights;

    n.ep = m.double ? (m.from + m.to) / 2 : null;
    n.halfmove = (typeOf(piece) === 'p' || m.capture) ? 0 : st.halfmove + 1;
    n.fullmove = st.turn === 'b' ? st.fullmove + 1 : st.fullmove;
    n.turn = st.turn === 'w' ? 'b' : 'w';
    return n;
  }

  function legalMoves(st, color) {
    color = color || st.turn;
    const opp = color === 'w' ? 'b' : 'w';
    return pseudoMoves(st, color).filter((m) => {
      const next = makeMove(st, m);
      return !isAttacked(next.board, kingSq(next.board, color), opp);
    });
  }

  function status(st) {
    const moves = legalMoves(st);
    const check = inCheck(st);
    if (!moves.length) return { over: true, result: check ? (st.turn === 'w' ? '0-1' : '1-0') : '1/2-1/2', reason: check ? 'checkmate' : 'stalemate', check, moves };
    if (st.halfmove >= 100) return { over: true, result: '1/2-1/2', reason: 'fifty', check, moves };
    if (insufficientMaterial(st.board)) return { over: true, result: '1/2-1/2', reason: 'material', check, moves };
    return { over: false, check, moves };
  }

  function insufficientMaterial(board) {
    const pieces = board.filter(Boolean).map(typeOf).filter((t) => t !== 'k');
    if (pieces.length === 0) return true;
    if (pieces.length === 1 && (pieces[0] === 'n' || pieces[0] === 'b')) return true;
    if (pieces.length === 2 && pieces.every((t) => t === 'b')) {
      const bs = board.map((p, i) => [p, i]).filter(([p]) => p && typeOf(p) === 'b');
      if ((row(bs[0][1]) + col(bs[0][1])) % 2 === (row(bs[1][1]) + col(bs[1][1])) % 2) return true;
    }
    return false;
  }

  function moveToSAN(st, m, moves) {
    moves = moves || legalMoves(st);
    const piece = st.board[m.from];
    const t = typeOf(piece);

    if (m.castle) {
      const base = m.castle === 'K' ? 'O-O' : 'O-O-O';
      return base + checkSuffix(st, m);
    }

    let s = '';
    if (t === 'p') {
      if (m.capture) s += FILES[m.from % 8] + 'x';
      s += sqName(m.to);
      if (m.promo) s += '=' + m.promo.toUpperCase();
    } else {
      s += t.toUpperCase();
      const ambiguous = moves.filter((o) =>
        o.to === m.to && o.from !== m.from && typeOf(st.board[o.from]) === t && colorOf(st.board[o.from]) === colorOf(piece));
      if (ambiguous.length) {
        const sameFile = ambiguous.some((o) => col(o.from) === col(m.from));
        const sameRank = ambiguous.some((o) => row(o.from) === row(m.from));
        if (!sameFile) s += FILES[col(m.from)];
        else if (!sameRank) s += String(8 - row(m.from));
        else s += sqName(m.from);
      }
      if (m.capture) s += 'x';
      s += sqName(m.to);
    }
    return s + checkSuffix(st, m);
  }

  function checkSuffix(st, m) {
    const next = makeMove(st, m);
    const st2 = status(next);
    if (st2.reason === 'checkmate') return '#';
    if (st2.check) return '+';
    return '';
  }

  function findMove(st, from, to, promo) {
    return legalMoves(st).find((m) => m.from === from && m.to === to && (m.promo || null) === (promo || null)) || null;
  }

  function moveFromSAN(st, san) {
    const clean = san.replace(/[+#!?]/g, '');
    return legalMoves(st).find((m) => moveToSAN(st, m).replace(/[+#!?]/g, '') === clean) || null;
  }

  return {
    START_FEN, FILES, parseFEN, toFEN, initialState, cloneState,
    isAttacked, inCheck, kingSq, legalMoves, pseudoMoves, makeMove,
    status, moveToSAN, moveFromSAN, findMove, sqName, nameToSq, row, col, colorOf, typeOf,
    insufficientMaterial
  };
})();

if (typeof module !== 'undefined') module.exports = Chess;
