/* Лендинг: автопроигрывание «Оперной партии» Моргенштерна–Андерсена (1858). */
(function () {
  'use strict';

  const SAN_LINE = [
    'e4','e5','Nf3','d6','d4','Bg4','dxe5','Bxf3','Qxf3','dxe5','Bc4','Nf6','Qb3','Qe7',
    'Nc3','c6','Bg5','b5','Nxb5','cxb5','Bxb5+','Nbd7','O-O-O','Rd8','Rxd7','Rxd7',
    'Rd1','Qe6','Bxd7+','Nxd7','Qb8+','Nxb8','Rd8#'
  ];

  const view = BoardUI.create(document.getElementById('hero-board'), { flipped: false });

  let states = [Chess.initialState()];
  for (const san of SAN_LINE) {
    const m = Chess.moveFromSAN(states[states.length - 1], san);
    if (!m) break;
    states.push(Chess.makeMove(states[states.length - 1], m));
  }

  let idx = 0;
  let timer = null;

  function render() {
    view.render(states[idx], { lastMove: idx > 0 ? { from: null, to: lastTo(idx) } : null });
    document.getElementById('hero-ply').textContent =
      idx === 0 ? 'начальная позиция' : 'ход ' + Math.ceil(idx / 2) + (idx % 2 ? '. ' + SAN_LINE[idx - 1] : '… ' + SAN_LINE[idx - 1]);
  }

  function lastTo(i) {
    const a = states[i - 1].board, b = states[i].board;
    for (let k = 0; k < 64; k++) if (a[k] !== b[k] && b[k]) return k;
    return null;
  }

  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function play() {
    stop();
    timer = setInterval(() => {
      if (idx >= states.length - 1) { idx = 0; } else { idx++; }
      render();
    }, 900);
  }

  render();
  play();

  document.getElementById('hero-board').addEventListener('click', () => {
    stop();
    idx = idx >= states.length - 1 ? 0 : idx + 1;
    render();
    play();
  });
})();
