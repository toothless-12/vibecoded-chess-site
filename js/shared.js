/* Общий каркас: шапка, подвал, мобильное меню. */
(function () {
  'use strict';

  const NAV = [
    ['index.html', 'Главная'],
    ['play.html', 'Играть'],
    ['puzzles.html', 'Задачи'],
    ['openings.html', 'Дебюты'],
    ['players.html', 'Игроки'],
    ['tournaments.html', 'Турниры'],
    ['pricing.html', 'Тарифы']
  ];

  const page = (location.pathname.split('/').pop() || 'index.html');

  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML =
    '<div class="container site-header__inner">' +
      '<a class="wordmark" href="index.html">Гамбит <small>chess club</small></a>' +
      '<button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Меню</button>' +
      '<nav class="site-nav" id="site-nav" aria-label="Основная навигация">' +
        NAV.map(([href, label]) =>
          '<a href="' + href + '"' + (page === href ? ' aria-current="page"' : '') + '>' + label + '</a>'
        ).join('') +
      '</nav>' +
      '<div class="header-actions">' +
        '<a class="btn btn--ghost btn--sm" href="login.html">Войти</a>' +
        '<a class="btn btn--accent btn--sm" href="play.html">Сыграем</a>' +
      '</div>' +
    '</div>';

  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML =
    '<div class="container">' +
      '<div class="site-footer__grid">' +
        '<div>' +
          '<a class="wordmark" href="index.html">Гамбит <small>chess club</small></a>' +
          '<p class="muted" style="margin-top:12px;max-width:34ch;font-size:14px;">Клубный шахматный сервер: игра с компьютером, задачи, разбор дебютов и турниры.</p>' +
        '</div>' +
        '<div><h4>Играть</h4><ul>' +
          '<li><a href="play.html">Партия с компьютером</a></li>' +
          '<li><a href="puzzles.html">Задачи</a></li>' +
          '<li><a href="openings.html">Дебюты</a></li>' +
        '</ul></div>' +
        '<div><h4>Клуб</h4><ul>' +
          '<li><a href="players.html">Рейтинг игроков</a></li>' +
          '<li><a href="tournaments.html">Турниры</a></li>' +
          '<li><a href="pricing.html">Тарифы</a></li>' +
        '</ul></div>' +
        '<div><h4>Аккаунт</h4><ul>' +
          '<li><a href="login.html">Вход</a></li>' +
          '<li><a href="login.html#register">Регистрация</a></li>' +
        '</ul></div>' +
      '</div>' +
      '<div class="site-footer__bottom">' +
        '<span>© 2025 Клуб «Гамбит». Прототип.</span>' +
        '<span>a1–h8 · правило 50 ходов · ФИДЕ-нотация</span>' +
      '</div>' +
    '</div>';

  document.body.prepend(header);
  document.body.append(footer);

  const toggle = header.querySelector('.nav-toggle');
  const nav = header.querySelector('.site-nav');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
})();

/* ---------- v3: линейка прогресса, reveal, курсор, магнит ---------- */
(function () {
  'use strict';

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  /* Линейка прогресса чтения */
  const rail = document.createElement('div');
  rail.className = 'scroll-rail';
  rail.setAttribute('aria-hidden', 'true');
  const bar = document.createElement('div');
  bar.className = 'scroll-rail__bar';
  rail.appendChild(bar);
  document.body.prepend(rail);

  if (!window.CSS || !CSS.supports('animation-timeline: scroll()')) {
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    };
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
  }

  /* Reveal при прокрутке: IO только как триггер, анимация — transform/opacity */
  document.documentElement.classList.add('js');

  if (!still && 'IntersectionObserver' in window) {
    const STAGGER = ['.feature-row', '.stat-strip > div'];
    const targets = [
      '.page-head', '.ticker', '.auth-layout > div', '.section > .split',
      '.stat-strip > div', '.feature-row'
    ];
    targets.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el) => {
        if (el.closest('no-reveal') || el.dataset.rv != null) return;
        el.dataset.rv = '';
        if (STAGGER.includes(sel)) {
          const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((s) => s.dataset.rv != null) : [];
          el.style.setProperty('--rv-delay', Math.min(sibs.indexOf(el), 5) * 70 + 'ms');
        }
      });
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('rv-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('[data-rv]').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('[data-rv], [data-rv=""]').forEach((el) => el.classList.add('rv-in'));
  }

  /* Курсор: точка следует мгновенно, кольцо — с инерцией (lerp в общем rAF) */
  if (fine && !still) {
    document.documentElement.classList.add('has-cursor');

    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    dot.setAttribute('aria-hidden', 'true');
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.append(dot, ring);

    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, seen = false;

    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY; seen = true;
    }, { passive: true });

    document.addEventListener('mouseover', (e) => {
      const hot = !!(e.target.closest && e.target.closest(
        'a, button, .board__sq, .puzzle-list-item, .opening-row, .sortable, input, select, label'
      ));
      ring.classList.toggle('is-hot', hot);
    });

    (function loop() {
      if (seen) {
        dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)';
      }
      requestAnimationFrame(loop);
    })();

    /* Магнитные кнопки: лёгкое притяжение к курсору */
    document.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        btn.style.setProperty('--pull-x', (dx * 5).toFixed(1) + 'px');
        btn.style.setProperty('--pull-y', (dy * 4).toFixed(1) + 'px');
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--pull-x', '0px');
        btn.style.setProperty('--pull-y', '0px');
      });
    });
  }
})();
