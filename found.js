/* The "SEO, explained" demo: five things a good website gets right, and what changes when you add them */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var gs = window.gsap, ST = window.ScrollTrigger, go = gs && ST && !calm; if (gs && ST) gs.registerPlugin(ST);
  var fx = $('#found');
  if (fx) {
    if (gs && ST) ST.create({ trigger: fx, start: 'top 34px', end: 'bottom 34px', onToggle: function (s) { $('#topbar').classList.toggle('night', !!s.isActive); }, onRefresh: function (s) { $('#topbar').classList.toggle('night', !!s.isActive); } });
    var btns = $$('[data-fix]', fx), on = {}, stg = $('.found-stage', fx), say = $('.found-say', fx), list = $('.f-list', fx), mine = $('.mine', fx), rivals = $$('.f-list li:not(.mine)', fx), net = $('.f-net', fx), nsv = $('svg', net), ans = $('.f-ans', fx), tabsF = $$('[role=tab]', fx), show = null, ai = false;
    var SAY = { words: ['Now the listing says what you do, so it matches what people type.', 'Now the assistant knows what you do.'], fast: ['It opens before people lose patience.', 'The assistant can read the whole page, quickly.'], easy: ['Most searches happen on phones, and yours works on one.', 'Clear buttons let an assistant place an order or book for someone.'], trust: ['Reviews and links tell a search engine that others vouch for you.', 'It can tell people what your customers think.'], facts: ['This one adds your hours to the listing, right where people decide.', 'It can quote your hours and prices instead of guessing.'] };
    var nm = function () { return 'Your business'; };
    var wires = function () {
      if (!ai) return; var b = net.getBoundingClientRect(), o = $('.f-orb', net).getBoundingClientRect(), x2 = o.left - b.left + 6, y2 = o.top - b.top + o.height / 2, h = '<defs><linearGradient id="g-net" gradientUnits="userSpaceOnUse" x1="0" x2="' + b.width + '"><stop stop-color="#8EA2FF"/><stop offset=".6" stop-color="#B49CFF"/><stop offset="1" stop-color="#5FD3E0"/></linearGradient></defs>';
      $$('li', net).forEach(function (l, i) { var r = l.getBoundingClientRect(), x = r.right - b.left, y = r.top - b.top + r.height / 2, d = 'M' + x + ' ' + y + 'C' + (x + (x2 - x) * 0.55) + ' ' + y + ' ' + (x2 - (x2 - x) * 0.45) + ' ' + y2 + ' ' + x2 + ' ' + y2, k = on[l.dataset.n]; l.classList.toggle('on', !!k); h += '<path class="' + (k ? 'on' : '') + '" d="' + d + '"/>' + (k ? '<path class="run" style="animation-delay:-' + i * 0.43 + 's" d="' + d + '"/>' : ''); }); nsv.innerHTML = h;
    };
    var talk = function () {
      var n = nm(), s = []; if (!on.words) s = ['I found a page for ' + n + ', but I can\'t tell what they do. I\'ll suggest somewhere else.'];
      else { s.push(n + ' is a bakery that makes birthday cakes to order.'); if (on.trust) s.push('Their customers rate them highly.'); s.push(on.facts ? 'They\'re open until 5pm on Saturday, and the site lists cake prices.' : 'I couldn\'t find their opening hours or prices.'); if (!on.fast) s.push('The page was slow, so I may have missed something.'); if (on.easy) s.push('Shall I fill in their order form for you?'); }
      ans.innerHTML = ''; var p = document.createElement('p'); s.join(' ').split(' ').forEach(function (w) { var e = document.createElement('span'); e.textContent = w; p.append(e, ' '); }); ans.appendChild(p);
      if (go && ai) gs.from(p.children, { opacity: 0, duration: 0.3, stagger: 0.025, ease: 'none' });
    };
    var sort = function (move) {
      var was = $$('li', list).map(function (l) { return [l, l.offsetTop]; }), rank = 4 - ['words', 'fast', 'easy', 'trust'].filter(function (k) { return on[k]; }).length;
      $('.f-name', fx).textContent = on.words ? nm() + ': fresh bread, baked daily' : 'Home'; $('.f-desc', fx).textContent = on.words ? 'Sourdough, pastries and birthday cakes, made to order.' : 'Welcome to our website. Click here for more.'; $('.f-stars', fx).hidden = !on.trust; $('.f-hours', fx).hidden = !on.facts;
      list.insertBefore(mine, rivals[rank] || null);
      if (move && gs && !calm) was.forEach(function (w) { var d = w[1] - w[0].offsetTop; if (d) gs.fromTo(w[0], { y: d }, { y: 0, duration: 0.7, ease: 'back.out(1.3)' }); });
      return rank + 1;
    };
    var render = function (k, move) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', !!on[b.dataset.fix]); }); $('.found-count b', fx).textContent = btns.filter(function (b) { return on[b.dataset.fix]; }).length + ' of ' + btns.length + ' added'; var rk = sort(move); wires(); talk();
      say.textContent = k && on[k] ? SAY[k][ai ? 1 : 0] : ai ? 'This is what an AI assistant could say after reading your page.' : 'You\'re number ' + rk + ' of 5 in this example.';
    };
    var stop = function () { if (show) { show.kill(); show = null; } };
    btns.forEach(function (b) { b.addEventListener('click', function () { stop(); var k = b.dataset.fix; on[k] = !on[k]; render(k, true); }); });
    var tab = function (a) { ai = a; stg.classList.toggle('ai', a); tabsF.forEach(function (t, i) { var s = !!i === a; t.setAttribute('aria-selected', s); t.tabIndex = s ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !s; }); render(); };
    tabsF.forEach(function (t, i) { t.addEventListener('click', function () { stop(); tab(!!i); }); t.addEventListener('keydown', function (e) { if (!/Arrow(Left|Right)/.test(e.key)) return; stop(); tab(!ai); tabsF[ai ? 1 : 0].focus(); }); });
    addEventListener('resize', wires);
    if (go) { render(); show = gs.timeline({ scrollTrigger: { trigger: stg, start: 'top 62%', once: true } }); ['words', 'fast', 'easy', 'trust', 'facts'].forEach(function (k, i) { show.call(function () { on[k] = true; render(k, true); }, null, 0.9 + i * 1.5); }); show.call(function () { tab(true); }, null, 9.6); }
    else { ['words', 'fast', 'easy', 'trust', 'facts'].forEach(function (k) { on[k] = true; }); render(); }
  }
})();
