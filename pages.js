/* Phone menu for every page except the homepage, built from the links already in the header */
(function () {
  var nav = document.querySelector('header nav'); if (!nav || !window.HTMLDialogElement) return;
  var links = [].slice.call(nav.querySelectorAll('a:not(.cta)')), root = document.documentElement;
  var b = document.createElement('button'); b.type = 'button'; b.className = 'menu-b'; b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', 'Open menu'); b.innerHTML = '<i></i><i></i>'; nav.appendChild(b);
  var d = document.createElement('dialog'); d.className = 'menu'; d.setAttribute('aria-label', 'Menu');
  d.innerHTML = '<button class="menu-x" type="button" aria-label="Close menu"><i></i><i></i></button><ul>' + links.map(function (a) { return '<li><a href="' + a.getAttribute('href') + '">' + a.textContent + '</a></li>'; }).join('') + '</ul><div class="menu-end"><a class="btn" href="/?enquiry=mockup#contact">Get my free mock-up <span class="arr">→</span></a></div>';
  document.body.appendChild(d); root.classList.add('has-menu');
  b.onclick = function () { d.showModal(); root.classList.add('menu-open'); }; d.querySelector('.menu-x').onclick = function () { d.close(); };
  d.addEventListener('close', function () { root.classList.remove('menu-open'); }); d.addEventListener('click', function (e) { if (e.target.closest('a')) d.close(); });
})();
