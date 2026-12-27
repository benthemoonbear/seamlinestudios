/* Seamline Studio homepage. GSAP turns scrolling into time; the film is drawn frame by frame to a canvas.
   The page is complete without this file: the first frame, the words and every site still show. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var gs = window.gsap, ST = window.ScrollTrigger, go = gs && ST && !calm; if (gs && ST) gs.registerPlugin(ST);
  // a mouse wheel moves in steps; this rounds them off. Touch and reduced motion keep the browser's own scrolling
  var glide = go && window.Lenis && matchMedia('(hover:hover) and (pointer:fine)').matches ? new Lenis({ lerp: 0.14, wheelMultiplier: 1.1, smoothWheel: true, syncTouch: false, prevent: function (n) { return n.closest && n.closest('.sa,.menu,dialog'); } }) : null;
  if (glide) { glide.on('scroll', ST.update); gs.ticker.add(function (t) { glide.raf(t * 1000); }); gs.ticker.lagSmoothing(0); }
  var LAG = 0.12, HOLD = matchMedia('(max-width:860px)').matches ? 1.1 : 1.4, phone = matchMedia('(max-width:860px)').matches, travel = function (top) { if (glide) glide.scrollTo(top, { duration: 1.1 }); else scrollTo({ top: top, behavior: calm ? 'auto' : 'smooth' }); };
  if (glide) document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'), to = a && a.hash.length > 1 && document.getElementById(a.hash.slice(1)); if (!to || e.defaultPrevented) return; e.preventDefault(); history.pushState(null, '', a.hash); travel(to.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(to).scrollMarginTop) || 0)); });
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); }, ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  // the assistant loads once the page is ready, or the moment someone reaches for it
  var asked, helper = function () { return asked || (asked = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '/assistant/assistant.js?v=271227'; s.onload = ok; s.onerror = no; document.body.appendChild(s); })); };
  addEventListener('load', function () { setTimeout(helper, 2500); }); ['pointerdown', 'keydown'].forEach(function (e) { addEventListener(e, helper, { once: true, passive: true }); });

  /* ---------- the menu on small screens ---------- */
  var menu = $('#menu'), menuB = $('.menu-b');
  if (menu && menu.showModal) {
    document.documentElement.classList.add('has-menu');
    var shut = function () { if (menu.open) menu.close(); };
    menuB.onclick = function () {
      menu.showModal(); document.documentElement.classList.add('menu-open');
      if (go) { gs.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.55, ease: 'expo.out', clearProps: 'clipPath' });
        gs.fromTo($$('li a, .menu-end > *', menu), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.045, delay: 0.08, clearProps: 'transform,opacity' }); }
    };
    $('.menu-x').onclick = shut;
    menu.addEventListener('close', function () { document.documentElement.classList.remove('menu-open'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) shut(); });
    $('.menu-ask').onclick = function () { shut(); helper().then(function () { SeamlineAssistant.open(); }).catch(function () { $('#contact').scrollIntoView(); }); };
    matchMedia('(min-width:761px)').addEventListener('change', function (e) { if (e.matches) shut(); });
  }

  var tall = matchMedia('(max-width:860px) and (orientation:portrait)').matches;
  function film(cv, name, total, loop) {
    var wide = loop || !tall, step = 1, KEEP = tall ? 7 : 13, count = Math.ceil(total / step), dir = '/film/' + name + (wide ? '-wide/' : '-tall/'), src = [], bmp = {}, low = [], lq = [], lows = 0, x = cv.getContext('2d'), at = -1, want = 0, begun = false;
    var url = function (n) { var f = ('00' + (n * step + 1)).slice(-3); return (window.SLfilm && SLfilm[name + (wide ? '-wide/' : '-tall/') + f]) || dir + f + '.webp'; };
    // packed-in frames are unpacked here, because some previews refuse to fetch them; older browsers draw from a plain image
    var get = function (u) { if (u.slice(0, 5) !== 'data:') return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }); return new Promise(function (ok) { var t = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); ok(new Blob([a], { type: 'image/webp' })); }); };
    var plain = function (b) { return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(b); i.onload = function () { i.close = function () { URL.revokeObjectURL(u); }; ok(i); }; i.onerror = no; i.src = u; }); };
    var decode = function (b) { return window.createImageBitmap ? createImageBitmap(b).catch(function () { return plain(b); }) : plain(b); };
    // rough steps first, then the frames between them, so it can be scrubbed almost at once
    var order = []; [16, 8, 4, 2, 1].forEach(function (g) { for (var n = 0; n < count; n += g) if (order.indexOf(n) < 0) order.push(n); }); order.splice(1, 0, count - 1);
    var at0 = function (n) { return loop ? ((n % count) + count) % count : n; }, gap = function (a, b) { var d = Math.abs(a - b); return loop ? Math.min(d, count - d) : d; };
    function near(n) { for (var d = 0; d < count; d++) { if (src[at0(n - d)]) return at0(n - d); if (src[at0(n + d)]) return at0(n + d); } return -1; }
    // phones wait for the first touch or scroll before unpacking, so the page itself loads first
    var touched = scrollY > 5; if (!touched) ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(function (e) { addEventListener(e, function () { if (!touched) { touched = true; small(); } }, { once: true, passive: true }); });
    // every frame also keeps a small, already unpacked copy, so however fast it's scrolled the right one is there at once; the sharp one takes over as soon as it's ready
    function small() { if ((tall && !touched) || lows > 1 || !lq.length || !window.createImageBitmap) return; var gapTo = function (n) { return gap(n, want); }; lq.sort(function (a, b) { return gapTo(a) - gapTo(b); }); var n = lq.shift(); lows++; createImageBitmap(src[n], { resizeWidth: tall ? 324 : 800, resizeQuality: 'medium' }).then(function (b) { low[n] = b; if (n === want) draw(); }, function () { lq = []; }).then(function () { lows--; small(); }); small(); }
    // only the frames round the playhead stay decoded
    function keep(n) { Object.keys(bmp).forEach(function (k) { if (gap(+k, n) > KEEP) { if (bmp[k].close) bmp[k].close(); delete bmp[k]; } }); for (var d = 0; d <= (tall ? 5 : 9); d++) [at0(n + d), at0(n - d)].forEach(function (m) { if (src[m] && !bmp[m]) { bmp[m] = {}; decode(src[m]).then(function (b) { if (gap(m, want) > KEEP) { b.close(); delete bmp[m]; return; } bmp[m] = b; draw(); }, function () { delete bmp[m]; }); } }); }
    // while it moves, neighbouring frames melt into each other; when it stops, it settles on one clean frame
    var mix = 0, shown = '', rest, tick = 0, pace = 16, melt = !tall; // phones have every frame, so they need no melting; on a machine that can't keep up, frames go back to being shown whole
    function draw() {
      var n = near(want); if (n < 0) return; var pic = function (k) { return bmp[k] && bmp[k].width ? bmp[k] : low[k]; }, b = pic(n);
      if (!b) { for (var d = 1; d < 12; d++) { var l = at0(n - d), g = at0(n + d); if (pic(l)) { n = l; break; } if (pic(g)) { n = g; break; } } b = pic(n); if (!b) return; }
      var o = n === want && mix ? pic(at0(n + (mix > 0 ? 1 : -1))) : null, m = o ? Math.round(Math.abs(mix) * 32) / 32 : 0, key = n + '|' + (m ? mix > 0 : '') + m + '|' + b.width + '|' + (o ? o.width : ''); if (key === shown) return; shown = key; at = n;
      var W = tall && !loop ? 810 : 1920, H = tall && !loop ? 1440 : 1080; if (cv.width !== W) { cv.width = W; cv.height = H; }
      x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.drawImage(b, 0, 0, W, H); if (m) { x.globalAlpha = m; x.drawImage(o, 0, 0, W, H); x.globalAlpha = 1; }
      if (!cv.classList.contains('in')) { cv.classList.add('in'); cv.previousElementSibling.style.visibility = 'hidden'; }
    }
    function go2(v) { var n = Math.round(v), p = want, t = performance.now(), dt = t - tick; tick = t; if (dt < 120) { pace += (dt - pace) * 0.06; if (pace > 25) melt = false; } mix = melt ? v - n : 0; if (!loop) n = clamp(n, 0, count - 1); want = at0(n); if (want !== p || at < 0) { var m = near(want); if (m >= 0) keep(m); } draw(); clearTimeout(rest); if (mix) rest = setTimeout(settle, 110); }
    function settle() { mix *= 0.72; if (Math.abs(mix) < 0.02) mix = 0; draw(); if (mix) rest = requestAnimationFrame(settle); }
    function load() { if (begun) return; begun = true; var q = order.slice(), lane = function () { var n = q.shift(); if (n === undefined) return; get(url(n)).then(function (b) { src[n] = b; if (gap(n, want) < 17) { keep(near(want)); } if (cv.id === 'screen') { lq.push(n); small(); } }).catch(function () { }).then(lane); }; for (var i = 0; i < 5; i++) lane(); }
    return { load: load, frame: function (n) { cancelAnimationFrame(rest); go2(n / step); } };
  }
  /* ---------- the stage: the metal logo opens on to the work, each client's site comes past, and then it's your turn ---------- */
  var reel = $('#film'), head = $('#topbar'), words = $('#open'), jump = $('#jump'), next = $('#next'), cv = $('#screen'), jobs = $$('.job'), rigs = jobs.map(function (j) { return $('.rig', j); }), says = jobs.map(function (j) { return $('.say', j); }), FN = 71;
  var bar = function () { head.classList.toggle('past', scrollY > innerHeight * 0.5); };
  if (go && innerHeight >= 480) {
    // lengths, in screens: the logo, each client, and the hold on the offer
    var A = phone ? 0.75 : 1, J = phone ? 0.6 : 0.95, C = jobs.length; reel.classList.add('on');
    var F = film(cv, 'logo', FN), now = { p: 0 }, rise = { z: 1, f: 0 }, stage = $('.stage'), tabs = $$('button', jump), rigN = $('#rig'), sayN = $('.next .say'), procN = $('#process');
    var run = function () { return reel.offsetHeight - innerHeight * (1 + HOLD); }, len = A + J * C, goto = function (i) { travel(reel.offsetTop + (A + J * i + (i < C ? 0.1 * J : 0)) / len * run()); };
    var show = function (e, o, y) { e.style.opacity = o.toFixed(3); e.style.visibility = o > 0.01 ? 'visible' : 'hidden'; if (y !== undefined) e.style.transform = y; };
    // d is how far a screen is from centre stage: 1 is waiting on the right, -1 has gone past on the left
    var place = function (rig, say, d, grow) {
      var a = Math.abs(d); if (a > 0.985) { rig.style.visibility = 'hidden'; show(say, 0); return; }
      // the one leaving goes out of focus and is gone before the next one's words come up
      if (rig !== rigN) { var g = d < 0 ? ease((a - 0.06) / 0.5) : 0, bl = Math.round(g * 9) * 2; rig.style.opacity = (1 - g).toFixed(3); if (rig._bl !== bl) { rig._bl = bl; rig.style.filter = bl ? 'blur(' + bl + 'px)' : ''; } if (g > 0.99) { rig.style.visibility = 'hidden'; show(say, 0); return; } }
      rig.style.visibility = 'visible'; rig.style.transform = 'translate3d(' + (d * (phone ? 108 : 74)).toFixed(2) + 'vw,0,0) scale(' + (lite() && grow === 1 ? 1 : (1 - a * 0.16) * grow).toFixed(4) + ')'; show(say, clamp(1 - a * (d < 0 ? 7 : 2.7), 0, 1), 'translate3d(0,' + (d * 60).toFixed(1) + 'px,0)');
    };
    var lite = function () { return window.SLsky && SLsky.lite; }, setv = function (e, k, v) { if (e['_' + k] !== v) { e['_' + k] = v; e.style.setProperty(k, v); } };
    var turn = function (rig, d) { if (lite()) return; rig.style.setProperty('--ry', (-11 - d * 44).toFixed(2) + 'deg'); rig.style.setProperty('--rx', (3 + Math.abs(d) * 7).toFixed(2) + 'deg'); rig.style.setProperty('--z', Math.min(1, 0.16 + Math.abs(d) * 1.3).toFixed(3)); };
    var longs, draw = function () {
      var p = now.p * len, f = clamp(p / A, 0, 1) * (FN - 1) + rise.f, s = clamp((p - A) / J, 0, C), k = Math.min(C, Math.floor(s)), pos = k + ease((s - k - 0.48) / 0.52), longs = longs || jobs.map(function (j) { return $('.pg img', j); });
      if (f < FN - 0.5) { F.frame(f); if (cv._off !== 0) { cv._off = 0; cv.style.display = ''; } } else if (cv._off !== 1) { cv._off = 1; cv.style.display = 'none'; }
      var fits = Math.min(1, stage.clientWidth / stage.clientHeight / (tall ? 9 / 16 : 16 / 9)), z = (fits + (1 - fits) * ease(f / 50)) * rise.z; cv.style.transform = z > 0.9999 ? 'none' : 'scale(' + z.toFixed(4) + ')';
      var o = 1 - ease((f - rise.f - 2) / 18); show(words, o, 'translate3d(0,' + ((1 - o) * 46).toFixed(1) + 'px,0)');
      // the first site is waiting behind the logo and comes through the gap
      var e = phone ? ease((f - 39) / 32) : ease((f - 37) / 27); jobs.forEach(function (j, i) { var d = i - pos; if (Math.abs(d) < 1) turn(rigs[i], d); place(rigs[i], says[i], d, i ? 1 : 0.1 + 0.9 * e); if (!i && p < A) { rigs[0].style.transform = 'translate3d(' + (phone ? 0 : (e - 1) * 21).toFixed(2) + 'vw,' + (phone ? (e - 1) * 22 : (1 - e) * 9).toFixed(2) + 'svh,0) ' + rigs[0].style.transform; rigs[0].style.opacity = ease((f - 37) / 7).toFixed(3); show(says[0], ease((f - (phone ? 63 : 56)) / (phone ? 7 : 14))); } });
      // while a client is centre stage, their real page scrolls inside the screen
      longs.forEach(function (im, i) { if (s < i - 1 || s > i + 1.1) return; var g = clamp((s - i - 0.1) / 0.72, 0, 1); g = g * g * (3 - 2 * g); im.style.transform = 'translate3d(0,' + (-g * 47).toFixed(2) + '%,0)'; });
      var d = C - pos, on = d < 0.985; next.style.visibility = on ? 'visible' : 'hidden'; next.style.pointerEvents = d < 0.1 ? 'auto' : 'none'; if (!on) rigN.style.visibility = sayN.style.visibility = procN.style.visibility = 'hidden'; if (on) { place(rigN, sayN, d, 1); sayN.style.setProperty('--o', clamp(1 - Math.abs(d) * 2.7, 0, 1).toFixed(3)); show(procN, clamp(1 - d * 2.7, 0, 1)); }
      show(jump, Math.min(ease((f - 58) / 12), clamp((d - 0.62) * 2.7, 0, 1))); var at = Math.round(Math.min(pos, C - 1)); tabs.forEach(function (b, i) { b.classList.toggle('was', i < at); if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); jump.style.setProperty('--f', clamp(s - at + 0.35, 0, 1).toFixed(3));
      // the room's light opens with the logo, follows the screen in front, and swings across as one leaves and the next arrives
      if (window.SLsky) { var sw = clamp(p / A, 0, 1), gone = s - k > 0.48 && k < C ? ease((s - k - 0.48) / 0.52) : 0; SLsky.x = phone ? 0.5 + Math.sin(gone * Math.PI) * 0.22 : 0.5 + 0.2 * ease(sw) - Math.sin(gone * Math.PI) * 0.42; SLsky.y = phone ? 0.5 + 0.12 * ease(sw) : 0.48; SLsky.p = 0.62 + 0.36 * ease(sw) - Math.sin(gone * Math.PI) * 0.25; SLsky.a = pos; }
      bar();
    };
    window.SLdraw = draw; var woken = false, ready = function () { if (woken) return; woken = true; reel.classList.add('awake'); F.load(); draw(); var unpack = function () { var q = $$('.job img, #rig img, .yours img'), one = function () { var i = q.shift(); if (!i) return; i.loading = 'eager'; var nx = function () { setTimeout(one, 30); }; if (i.decode) i.decode().then(nx, nx); else nx(); }; one(); }; if (phone && scrollY < 5) addEventListener('scroll', function () { setTimeout(unpack, 200); }, { once: true, passive: true }); else setTimeout(unpack, 250); }; draw(); var soon = function () { if (scrollY > 4) ready(); else { setTimeout(ready, 900); addEventListener('scroll', ready, { once: true, passive: true }); addEventListener('touchstart', ready, { once: true, passive: true }); } }; if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
    tabs.forEach(function (b, i) { b.onclick = function () { goto(i); }; });
    gs.to(now, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: reel, start: 'top top', end: function () { return '+=' + run(); }, invalidateOnRefresh: true, scrub: phone ? 0.06 : true } });
    addEventListener('resize', draw);
    // then the screen holds while scrolling takes it from brief to launch
    var hold = { p: 0 }; gs.to(hold, { p: 1, ease: 'none', onUpdate: function () { if (window.SLhold) SLhold(hold.p); }, scrollTrigger: { trigger: reel, start: function () { return 'top top-=' + run(); }, end: 'bottom bottom', invalidateOnRefresh: true, scrub: LAG } });
    $$('a[href="#process"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); goto(C); }); });
    // links to the work go to the first site
    $$('a[href="#work"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); goto(0); }); });
    if (location.hash === '#work') setTimeout(function () { scrollTo({ top: reel.offsetTop + (A + 0.1 * J) / len * run(), behavior: 'instant' }); }, 60);
  }

  /* ---------- see it before you pay: a homepage that builds itself round a name ---------- */
  (function () {
    var rig = $('#rig'), pageKinds = $$('.yours,.ready').forEach(function (e) { e.dataset.kind = 'cafe'; }), biz = $('#biz'), list = $('#process'), steps = $$('button', list), kinds = $$('.kinds button'), T = [2100, 3000, 2600], timer, started = false, pen = document.createElement('canvas').getContext('2d');
    var K = {
      cafe: { n: 'Your Café', f: 'TryCafe', w: [90, 24, 11], p: [84, 34], nav: 'Menu   Visit   Book', tag: 'Good coffee, fresh cake and a seat by the window.', go: 'See the menu', list: ['Menu', ['Flat white', 'Carrot cake', 'Cheese toastie', 'Pot of tea']], what: 'We\u2019re a café.', want: 'We want more people through the door.' },
      trade: { n: 'Your Plumbers', f: 'TryTrade', w: [91, 23, 7.5], p: [84, 40], nav: 'Services   Areas   Call', tag: 'Heating and plumbing, fixed properly.', go: 'Get a quote', list: ['Services', ['Boiler service', 'Leaks and repairs', 'New bathrooms', 'Call-out']], what: 'We\u2019re plumbers.', want: 'We want more jobs, closer to home.' },
      shop: { n: 'Your Shop', f: 'TryShop', w: [52, 29, 11], p: [84, 34], nav: 'Shop   About   Basket', tag: 'Handmade pieces for the home.', go: 'Shop the range', list: ['What we make', ['Vases', 'Bowls', 'Made to order', 'Gift sets']], what: 'We\u2019re a small shop.', want: 'We want to sell online.' } };
    var kind = 'cafe', site = '';
    // a name goes on one line or two, whichever lets it be bigger
    function fit(name, k, maxW, maxH, most) {
      pen.font = '100px ' + k.f; var tight = kind === 'trade' ? 0.995 : 0.94, lh = kind === 'trade' ? 1.06 : 0.98, w = function (t) { return pen.measureText(t).width / 100 * tight; }, best = { s: Math.min(maxW / w(name), maxH / lh), t: name }, parts = name.split(' ');
      for (var i = 1; i < parts.length; i++) { var a = parts.slice(0, i).join(' '), b = parts.slice(i).join(' '), s = Math.min(maxW / Math.max(w(a), w(b)), maxH / lh / 2); if (s > best.s) best = { s: s, t: a + '\n' + b }; }
      return { s: Math.min(best.s, 60), t: best.t };
    }
    var mks = $$('.hero.mk,.ready.mk'); mks.concat($('.ph', rig)).forEach(function (m) { if (!$('.pr img', m)) $('.pr', m).innerHTML = $('.pr', rig).innerHTML; });
    var hero = function (root, name, r, k, top) { var n = $('.nm span', root); n.textContent = r.t; n.style.setProperty('--fs', r.s.toFixed(2)); if (top) n.style.setProperty('--nt', top + 'cqw'); $('.top b', root).textContent = name; $('.tag', root).textContent = k.tag; $('.go2', root).textContent = k.go; };
    function paint() {
      var k = K[kind], name = biz.value.trim().replace(/\s+/g, ' ') || k.n, big = kind === 'trade' ? name.toUpperCase() : name, wide = fit(big, k, k.w[0], k.w[1]);
      $$('[data-kind]:not(button)').forEach(function (e) { if (/^(cafe|trade|shop)$/.test(e.dataset.kind)) e.dataset.kind = kind; });
      hero($('.scr', rig), name, wide, k, k.w[2]); hero($('.ph', rig), name, fit(big, k, k.p[0], k.p[1]), k); mks.forEach(function (m) { hero(m, name, wide, k, k.w[2]); $('.top span', m).textContent = k.nav; });
      $('.scr .top span', rig).textContent = k.nav; $('.f-n', rig).textContent = name; $('.f-n', rig).classList.toggle('typed', !!biz.value.trim()); $$('.fc i', rig).forEach(function (c) { c.className = c.dataset.k === kind ? 'on' : ''; }); $('.f-w', rig).textContent = k.want;
      var us = document.documentElement.dataset.region === 'us' || /region=us/.test(location.search); site = (name.toLowerCase().normalize('NFD').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '') || 'yourname') + (us ? '.com' : '.co.uk'); if (rig.dataset.step === '3') address(calm);
      $$('.mk-url').forEach(function (e) { e.textContent = site; }); $$('.mk-n').forEach(function (e) { e.textContent = name; }); $('.mk-sv').textContent = k.list[0]; $('.sv ul').innerHTML = k.list[1].map(function (x) { return '<li><span>' + x + '</span><i></i><b>' + (us ? '$' : '\u00a3') + '0.00</b></li>'; }).join(''); $('.b-logo').textContent = name.charAt(0).toUpperCase();
      if (window.SLfit) SLfit();
    }
    var typing; function address(now) { clearInterval(typing); var b = $('.bar b', rig), i = now ? site.length : 0; b.textContent = site.slice(0, i); if (!now) typing = setInterval(function () { b.textContent = site.slice(0, ++i); if (i >= site.length) clearInterval(typing); }, 45); }
    function step(n, auto) {
      clearTimeout(timer); clearInterval(typing); rig.dataset.step = n; if (n < 3) $('.bar b', rig).textContent = n ? '' : 'seamlinestudios.co.uk'; else setTimeout(function () { if (rig.dataset.step === '3') address(calm); }, calm ? 0 : 500);
      list.classList.toggle('run', !!auto && n < 3); list.style.setProperty('--t', (T[n] || 0) + 'ms'); list.style.setProperty('--f', 1); steps.forEach(function (b, i) { b.classList.toggle('was', i < n); if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (auto && n < 3) timer = setTimeout(function () { step(n + 1, true); }, T[n]);
    }
    steps.forEach(function (b, i) { b.onclick = function () { started = true; step(i); }; });
    kinds.forEach(function (b) { b.onclick = function () { started = true; kind = b.dataset.kind; kinds.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); paint(); step(1, true); }; });
    var was = 0; biz.addEventListener('input', function () { started = true; paint(); if (+rig.dataset.step < 2 || list.classList.contains('run')) step(2); if (!was++ && window.slTrack) slTrack('tried_a_name'); });
    biz.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); biz.blur(); step(3); } });
    // scrolling moves it from brief to launch, until someone takes over
    window.SLhold = function (p) { if (started) return; var n = Math.min(3, Math.floor(p * 4)); if (n !== +rig.dataset.step) step(n); list.style.setProperty('--f', clamp(p * 4 - n, 0, 1).toFixed(3)); };
    // whatever they typed goes along with the enquiry
    window.SLpreview = function () { var n = biz.value.trim(); return n ? 'Business name: ' + n + ' (' + { cafe: 'café', trade: 'plumber', shop: 'shop' }[kind] + ')' : undefined; };
    paint(); if (document.fonts) Promise.all(['cafe', 'trade', 'shop'].map(function (k) { return document.fonts.load('100px ' + K[k].f); })).then(paint).catch(function () { });
    if (!go || !reel.classList.contains('on')) { step(3); started = true; }
  })();


  /* ---------- the advert: plays quietly while it's on screen; the button starts it again with sound ---------- */
  var ad = $('#advert'), snd = $('#sound');
  if (ad) {
    var loud = false, still = calm;
    // plays itself while it's on screen. If a phone's saving power or a browser says no, it tries again at the next touch, and tapping the picture always works
    var seen = false, start = function () { if (!seen || still || !ad.paused) return; ad.preload = 'auto'; var p = ad.play(); if (p) p.catch(function () { }); };
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) start(); else ad.pause(); }, { threshold: 0.2 }).observe(ad); else { seen = true; start(); }
    ['touchend', 'pointerup', 'keyup'].forEach(function (n) { addEventListener(n, function () { setTimeout(start, 0); }, { passive: true }); }); ad.addEventListener('canplay', start); document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    ad.style.cursor = 'pointer'; ad.addEventListener('click', function () { if (ad.paused) { still = false; seen = true; ad.play(); } else { still = true; ad.pause(); } });
    var PARTS = [['Product films', 12.3], ['Explainers', 17], ['Website demos', 19.3], ['Social adverts', 22], ['Review videos', 24.5], ['Launches', 26.9], ['Screens and signs', 29.6], ['Logo reveals', 32.4]], parts = $('.parts');
    PARTS.forEach(function (a) { var b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; b.onclick = function () { still = false; ad.currentTime = a[1]; ad.play(); var r = $('.reel').getBoundingClientRect(); if (r.top < -r.height * 0.25 || r.bottom > innerHeight + r.height * 0.25) travel(scrollY + r.top - Math.max(64, (innerHeight - r.height) / 2)); }; parts.appendChild(b); });
    ad.addEventListener('timeupdate', function () { var t = ad.currentTime, on = -1; PARTS.forEach(function (a, i) { if (t >= a[1]) on = i; }); if (t > 36) on = -1; $$('button', parts).forEach(function (b, i) { b.classList.toggle('on', i === on); }); });
    snd.onclick = function () { loud = !loud; still = false; ad.muted = !loud; if (loud) ad.currentTime = 0; ad.play(); snd.textContent = loud ? 'Turn sound off' : 'Play with sound'; if (loud && window.slTrack) slTrack('advert_played'); };
  }

  /* ---------- after the film ---------- */
  if (go) {
    // the menu's glass turns blue over the blue and dark over the rest
addEventListener('scroll', bar, { passive: true }); bar();
    // the blue wall steps back into the dark as you leave it
    // words light up as they're read
    $$('.lit').forEach(function (p) {
      p.innerHTML = p.textContent.split(' ').map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' '); var ws = $$('.w', p);
      var at = -1, lit = function (s) { var k = Math.round(s.progress * (ws.length + 1)); if (k === at) return; at = k; ws.forEach(function (w, n) { w.classList.toggle('on', n < k); }); };
      ST.create({ trigger: p, start: 'top 82%', end: 'bottom 46%', scrub: true, onUpdate: lit, onRefresh: lit });
    });
    // the tape measure rolls out along the page
    gs.fromTo('.strip', { xPercent: phone ? 0 : -100, x: 0 }, { xPercent: 0, x: function () { return phone ? innerWidth - 1080 : 0; }, ease: 'none', scrollTrigger: { invalidateOnRefresh: true, trigger: '.tape', start: 'top 92%', end: phone ? 'top 12%' : 'top 36%', scrub: LAG } });
    // the advert starts as a screen in the room and opens out to fill yours
    var grow = $('.grow'), ah = $('.ads-h');
    if (!phone && innerHeight >= 560) { grow.classList.add('on'); $('.pin', grow).insertBefore(ah, $('.reel')); var aft = document.createElement('div'); aft.className = 'after'; aft.appendChild($('.parts')); aft.appendChild($('.ads-w')); $('.pin', grow).appendChild(aft);
      var RH = function () { return innerWidth * 402 / 960; }, room = function () { return innerHeight - 64 - aft.offsetHeight - Math.max(22, Math.min(56, innerHeight * 0.04)); }, back = function () { return Math.min(0.8, (room() - innerHeight * 0.07) / RH()); };
      gs.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: grow, start: 'top 30%', end: 'bottom bottom', scrub: LAG, invalidateOnRefresh: true } })
        .fromTo(ah, { y: 0 }, { y: function () { return -innerHeight * 0.5; }, duration: 0.5 }, 0.22).to(ah, { opacity: 0, duration: 0.22 }, 0.34)
        .fromTo('.reel', { scale: 0.62, y: function () { return ah.offsetTop + ah.offsetHeight + innerHeight * 0.045 + RH() * 0.31 - innerHeight / 2; }, borderRadius: 40 }, { scale: 1, y: 0, borderRadius: 0, duration: 0.55, ease: 'power1.inOut' }, 0.2)
        .to('.reel', { scale: back, y: function () { return 64 + room() / 2 - innerHeight / 2; }, borderRadius: 30, duration: 0.3, ease: 'power1.inOut' }, 0.9).fromTo(aft, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power1.out' }, 1.02).to({}, { duration: 0.1 }, 1.22);
    }
    // whatever the advert is showing spills into the room, and its file is fetched a little before it's needed
    if (window.IntersectionObserver) new IntersectionObserver(function (e, me) {
      if (!e[0].isIntersecting) return; me.disconnect(); ad.preload = 'auto'; if (!window.SLsky || SLsky.weak) return;
      var one = document.createElement('canvas'); one.width = one.height = 2; var ctx = one.getContext('2d', { willReadFrequently: true });
      setInterval(function () { var r = grow.getBoundingClientRect(); if (r.top > innerHeight * 0.8 || r.bottom < innerHeight * 0.3 || ad.readyState < 2) { SLsky.film = [0, 0, 0]; return; } try { ctx.drawImage(ad, 0, 0, 2, 2); var d = ctx.getImageData(0, 0, 2, 2).data; SLsky.film = [0, 1, 2].map(function (n) { return (d[n] + d[n + 4] + d[n + 8] + d[n + 12]) / 1020 * 0.55; }); } catch (x) { } }, 180);
    }, { rootMargin: '150% 0px' }).observe(grow);
    // their homepage never leaves: the screen from the offer glides across, straightens up and becomes the one they build on
    var pr = $('#pricing'), ys = $('.yours'), scr = $('.scr', ys), oScr = $('.scr', rigN), oView = 0, G = {}, flyOn = reel.classList.contains('on');
    // everything else eases in from the floor of the room and drifts back as it goes, tied to the scroll, so nothing pops and nothing is cut off
    var flow = [], spot = function (e) { var y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
    [['.pick>h2,.pick>.big,.pick>.region,.b-adds button,.b-free'], ['.worth'], ['.incl > div', 0.06], ['.incl ~ p'], ['.about > .lit', 0, 1], ['.two p', 0.05], ['.faq h2'], ['details'], ['.c-say > *'], ['.c-grid > div:last-child']].concat(phone ? [['.ads-h'], ['.parts'], ['.ads-w > *']] : []).forEach(function (a) { $$(a[0]).forEach(function (e, n) { flow.push({ e: e, w: (a[1] || 0) * (n % 3), out: a[2], pick: !!e.closest('.pick'), o: -1 }); }); });
    var mixn = function (a, b, k) { return a + (b - a) * k; }, pose = function (e, nat) {
      var k0 = G.w / G.W, k = mixn(k0, 1, e), hv = mixn(Math.min(G.H, G.h / k0), G.H, e), cx = mixn(G.x, G.X + G.W / 2, e), cy = mixn(G.y, G.top + G.H / 2, e);
      scr.style.transformOrigin = '50% ' + (hv / 2).toFixed(1) + 'px'; scr.style.clipPath = 'inset(0 0 ' + (G.H - hv).toFixed(1) + 'px 0 round 10px)';
      scr.style.transform = 'translate3d(' + (cx - G.X - G.W / 2).toFixed(1) + 'px,' + (cy - nat - hv / 2).toFixed(1) + 'px,0) ' + (lite() ? '' : 'perspective(1500px) rotateY(' + (-11 * (1 - e)).toFixed(2) + 'deg) rotateX(' + (3 * (1 - e)).toFixed(2) + 'deg) ') + 'scale(' + k.toFixed(4) + ')';
    };
    var gauge = function () {
      flow.forEach(function (f) { f.y = spot(f.e); f.h = f.e.offsetHeight; });
      if (!flyOn) return; var t = scr.style.transform, c = scr.style.clipPath; scr.style.transform = 'none'; scr.style.clipPath = 'none'; rigN.style.translate = 'none';
      var tilt = rigN.style.transform, was = rigN.dataset.step; rigN.classList.add('hush'); rigN.dataset.step = 3; rigN.style.transform = 'none'; var a = oScr.getBoundingClientRect(), st = stage.getBoundingClientRect(), n0 = $('.scr .nm span', rigN).getBoundingClientRect(); rigN.style.transform = tilt; rigN.dataset.step = was; void rigN.offsetWidth; rigN.classList.remove('hush');
      G = { q: G.q, near: G.near, s0: reel.offsetTop + reel.offsetHeight - innerHeight, x: a.left + a.width / 2, y: a.top - st.top + a.height / 2, w: a.width, h: a.height, top: parseFloat(getComputedStyle(ys).top) || 84, W: scr.offsetWidth, H: scr.offsetHeight, X: ys.getBoundingClientRect().left }; G.s1 = spot($('.make')) - G.top; if (a.width) {
        // line the two screens up by their lettering, so the change from one to the other can't be seen
        var n1 = n0, n2, n = 0; for (; n < 3; n++) { pose(0, ys.getBoundingClientRect().top); n2 = $('.hero .nm span', ys).getBoundingClientRect(); if (!n2.width) break; G.w *= n1.width / n2.width; pose(0, ys.getBoundingClientRect().top); n2 = $('.hero .nm span', ys).getBoundingClientRect(); G.x += n1.left + n1.width / 2 - n2.left - n2.width / 2; G.y += n1.top - st.top + n1.height / 2 - n2.top - n2.height / 2; }
      }
      scr.style.transform = t; scr.style.clipPath = c;
    };
    var seen = -1, move = function (force) {
      var y = scrollY, vh = innerHeight; if (y === seen && force !== true) return; seen = y;
      if (flyOn && G.W && y > G.s0 - vh * 0.7 && !(G.q > 0) && !G.near) { gauge(); G.near = true; } else if (G.near && y < G.s0 - vh) G.near = false;
      if (flyOn && G.w) {
        var q = clamp((y - G.s0) / (G.s1 - G.s0), 0, 1), e = ease(clamp((q - 0.03) / 0.62, 0, 1)), inn = clamp(q / 0.02, 0, 1);
        pr.classList.toggle('flying', q < 1); scr.style.opacity = inn; scr.style.visibility = q > 0 ? '' : 'hidden';
        if (q > 0 && q < 1) {
          pose(e, Math.max(G.top, G.s1 + G.top - y));
        } else { scr.style.transform = scr.style.clipPath = ''; }
        var gone = clamp((q - 0.04) / 0.1, 0, 1); rigN.style.translate = '0 ' + (q > 0 && gone < 1 ? y - G.s0 : 0).toFixed(1) + 'px'; rigN.style.opacity = 1 - gone;
        if (q > 0 || G.q > 0) { var t = 1 - clamp(q / 0.42, 0, 1); sayN.style.opacity = phone ? 1 : t; sayN.style.setProperty('--o', t); procN.style.opacity = t; } if (q === 0 && G.q > 0) { G.q = 0; if (window.SLdraw) SLdraw(); } G.q = q; G.e = e;
      }
      flow.forEach(function (f) {
        var top = f.y - y, i = f.out ? 1 : clamp((vh * (1.02 - f.w) - top) / (vh * 0.27), 0, 1), o = clamp((top + f.h - (f.pick && phone && G.H ? G.top + G.H + 10 : 58)) / (f.pick && phone ? 60 : Math.min(vh * 0.2, 150)), 0, 1); if (f.e.contains(document.activeElement)) i = o = 1; i = i * (2 - i); if (f.pick && !phone && G.q < 1) i = Math.min(i, clamp((G.e - 0.8) / 0.2, 0, 1));
        var v = Math.round(Math.min(i, o) * 100) / 100, d = Math.round((1 - i) * 74 + (1 - o) * 26); if (v === f.o && d === f.d) return; f.o = v; f.d = d; f.e.style.opacity = v === 1 ? '' : v; f.e.style.translate = d ? '0 ' + d + 'px' : '';
      });
    };
    gauge(); gs.ticker.add(move); ST.addEventListener('refresh', function () { gauge(); move(true); }); if (window.ResizeObserver) { var rz; new ResizeObserver(function () { clearTimeout(rz); rz = setTimeout(function () { gauge(); move(true); }, 120); }).observe($('main')); }
    // the logo closes as you reach the end
    var last27 = $('#closing'), L, last = { f: 46 }, end = function () { if (L) L.frame(last.f); };
    ST.create({ trigger: '.foot', start: 'top 250%', once: true, onEnter: function () { (window.requestIdleCallback || setTimeout)(function () { L = film(last27, 'logo', FN); L.load(); end(); }); } });
    gs.to(last, { f: 0, ease: 'none', onUpdate: end, scrollTrigger: { trigger: '.close', start: 'top 92%', end: 'max', scrub: LAG } });
    addEventListener('load', function () { ST.refresh(); });
  }

  /* ---------- pricing: build your own ---------- */
  var D = window.SEAMLINE, box = $('#builder');
  if (D && box) {
    var tot = $('#b-total'), adds = $$('.b-adds button'), st = {}, shown = '', live = document.createElement('span');
    $('.b-ctl', box).hidden = false; live.setAttribute('role', 'status'); live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; box.appendChild(live);
    var PR = function () { var s = $('[data-region-switch]'); return D.prices[s && s.dataset.active === 'us' ? 'us' : 'uk']; };
    var fmt = function (n) { return PR().cur + n.toLocaleString('en-GB'); };
    var lt, wide = [], measure = function () { var m = document.createElement('span'); m.style.cssText = 'position:absolute;visibility:hidden'; tot.appendChild(m); for (var d = 0; d < 10; d++) { m.textContent = d; wide[d] = m.offsetWidth / parseFloat(getComputedStyle(tot).fontSize); } m.remove(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); $$('.tick', tot).forEach(function (t, k) { t.style.width = wide[shown.replace(/\D/g, '')[k]] + 'em'; }); });
    // number ticker: every digit is a reel of 0-9 that springs to its place
    var paint = function (text, first) {
      if (text === shown) return; var same = shown.length === text.length && shown[0] === text[0]; shown = text; tot.setAttribute('aria-label', text); tot.setAttribute('role', 'text');
      if (!same || !tot.querySelector('.tick')) { tot.innerHTML = text.split('').map(function (ch) { return /\d/.test(ch) ? '<span class="tick" aria-hidden="true"><span>' + '0123456789'.split('').map(function (d) { return '<i>' + d + '</i>'; }).join('') + '</span></span>' : '<span aria-hidden="true">' + ch + '</span>'; }).join(''); }
      var ds = text.replace(/\D/g, ''); $$('.tick > span', tot).forEach(function (r, k) { if (wide[ds[k]]) r.parentNode.style.width = wide[ds[k]] + 'em'; var y = -ds[k] * 10 + '%'; if (first) r.style.transition = 'none'; else r.style.transition = ''; r.style.transform = 'translateY(' + y + ')'; });
    };
    var calc = function (first) {
      var p = PR(), t = p.landing;
      adds.forEach(function (b) { var w = p[b.dataset.add]; $('em', b).textContent = '+' + fmt(w); if (st[b.dataset.add]) t += w; });
      $('#b-year').textContent = fmt(t + p.yr); $('#b-now').textContent = fmt(t); paint(fmt(t), first); clearTimeout(lt); if (!first) lt = setTimeout(function () { live.textContent = fmt(t) + ', or ' + fmt(t + p.yr) + ' in the first year with hosting'; }, 500); return t;
    };
    // each thing they tap drops into their page, and the page steps back so all of it stays in view
    var lng = $('.long', box), view = $('.view', box), blocks = $$('.bk[data-b]', lng), yours = $('.yours'); $('.mon', lng).innerHTML = Array.apply(null, Array(28)).map(function (_, n) { return '<i' + (n === 17 ? ' class="on"' : [3, 8, 12, 20, 25].indexOf(n) > -1 ? ' class="full"' : '') + '>' + (n + 1) + '</i>'; }).join('');
    var newest = ''; window.SLfit = function () {
      var W = view.clientWidth, H = view.clientHeight, y = 0, spot = 0, size = 0; $$('.bk', lng).forEach(function (b) { var on = !b.dataset.b || b.classList.contains('on'), h = !on ? 0 : b.dataset.b ? b.firstElementChild.scrollHeight : b.offsetHeight; if (b.dataset.b && b.dataset.b === newest && on) { spot = y; size = h; } y += h; });
      var z = clamp(H / y, 0.66, 1), top = size ? clamp((spot + size / 2) * z - H / 2, 0, Math.max(0, y * z - H)) : 0; lng.style.transform = 'translate3d(' + ((1 - z) * W / 2).toFixed(1) + 'px,' + (-top).toFixed(1) + 'px,0) scale(' + z.toFixed(4) + ')'; };
    var build = function () { blocks.forEach(function (b) { b.classList.toggle('on', !!st[b.dataset.b]); }); ['language', 'logo', 'motion'].forEach(function (k) { yours.classList.toggle('has-' + k, !!st[k]); }); SLfit(); };
    addEventListener('resize', function () { SLfit(); }); if (window.ResizeObserver) new ResizeObserver(function () { SLfit(); }).observe(view);
    var used = false, use = function () { if (!used) { used = true; if (window.slTrack) slTrack('calculator_used'); } };
    adds.forEach(function (b) { b.addEventListener('click', function () { use(); var k = b.dataset.add; st[k] = !st[k]; newest = st[k] ? k : ''; b.setAttribute('aria-pressed', !!st[k]); build(); calc(); }); });
    var free = $$('[data-free]', box); free.forEach(function (b) { b.addEventListener('click', function () { use(); b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); });
    addEventListener('sl-region', function () { calc(); });
    $('#b-send').addEventListener('click', function () {
      var ex = adds.filter(function (b) { return st[b.dataset.add]; }).map(function (b) { return $('b', b).textContent.toLowerCase(); }), t = calc();
      SLform('website', 'Price: ' + fmt(t) + ' (one-page website' + (ex.length ? ', ' + ex.join(', ') : '') + ').' + (function (c) { return c.length ? ' Connect for free: ' + c.join(', ') + '.' : ''; })(free.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).map(function (b) { return b.textContent; })) + ' First year with yearly hosting: ' + fmt(t + PR().yr) + '.');
      if (window.slTrack) slTrack('quote_request');
      travel($('#contact').getBoundingClientRect().top + scrollY - 60); setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, calm ? 0 : 900);
    });
    calc(true);
  }
})();
