/* Тарифы: переключатель месяц/год. */
(function () {
  'use strict';

  const PRICES = {
    month: { free: '0 ₽', club: '390 ₽', master: '890 ₽' },
    year: { free: '0 ₽', club: '3 900 ₽', master: '8 900 ₽' }
  };

  const seg = document.getElementById('billing-seg');
  const cells = document.querySelectorAll('[data-price]');
  const notes = document.querySelectorAll('[data-price-note]');

  function apply(mode) {
    cells.forEach((c) => { c.textContent = PRICES[mode][c.dataset.price]; });
    notes.forEach((n) => {
      n.textContent = mode === 'year' ? 'в год — два месяца бесплатно' : 'в месяц';
    });
  }

  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.classList.contains('is-on')) return;
    seg.querySelectorAll('button').forEach((x) => x.classList.remove('is-on'));
    b.classList.add('is-on');
    apply(b.dataset.mode);
  });

  apply('month');
})();
