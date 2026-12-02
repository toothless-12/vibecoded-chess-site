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
