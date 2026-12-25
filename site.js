/* Seamline Studio motion. GSAP drives scroll scenes, Motion drives springs and presses.
   The page is complete without this file; everything here is added on top. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var gs = window.gsap, ST = window.ScrollTrigger, M = null, go = gs && ST && !calm; if (gs && ST) gs.registerPlugin(ST);
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var motion = function (then) { var f = function () { setTimeout(function () { if (window.Motion) { M = window.Motion; return then(); } var s = document.createElement('script'); s.src = '/vendor/motion.min.js'; s.onload = function () { M = window.Motion; then(); }; document.body.appendChild(s); }, 1200); }; if (document.readyState === 'complete') f(); else addEventListener('load', f); };
  // the assistant loads once the page is ready, or the moment someone reaches for it
  var asked, helper = function () { return asked || (asked = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '/assistant/assistant.js'; s.onload = ok; s.onerror = no; document.body.appendChild(s); })); };
  addEventListener('load', function () { setTimeout(helper, 2500); }); ['pointerdown', 'keydown'].forEach(function (e) { addEventListener(e, helper, { once: true, passive: true }); });
  if (fine) document.addEventListener('pointermove', function (e) { var c = e.target.closest && e.target.closest('.magic'); if (!c) return; var b = c.getBoundingClientRect(); c.style.setProperty('--mx', e.clientX - b.left + 'px'); c.style.setProperty('--my', e.clientY - b.top + 'px'); }, { passive: true });
  // one gradient runs through each heading, however many words it has
  function flow() { var hs = $$('h2 .soft').map(function (s) { return $$('.w', s).map(function (w) { return [w, w.offsetLeft]; }); }); hs.forEach(function (ws) { if (!ws.length) return; var a = Math.min.apply(0, ws.map(function (x) { return x[1]; })), z = Math.max.apply(0, ws.map(function (x) { return x[1] + x[0].offsetWidth; })); ws.forEach(function (x) { x[0].style.setProperty('--bw', z - a + 'px'); x[0].style.setProperty('--bx', a - x[1] + 'px'); }); }); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(flow); addEventListener('resize', flow);
  if (go) {
    var gl = $$('.hero-field .glow');
    if (fine) { var mv = gl.map(function (g, i) { return [gs.quickTo(g, '--gx', { duration: 1.6, ease: 'power3' }), gs.quickTo(g, '--gy', { duration: 1.6, ease: 'power3' }), [70, -50, 40][i]]; }), hero = $('#hero');
      hero.addEventListener('pointermove', function (e) { var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; mv.forEach(function (m) { m[0](x * m[2]); m[1](y * m[2]); }); }, { passive: true }); }
    gs.to('.found-sky i', { y: function (i) { return [160, -140, -120][i]; }, x: function (i) { return [90, -70, 60][i]; }, ease: 'none', scrollTrigger: { trigger: '.found', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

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
    matchMedia('(min-width:721px)').addEventListener('change', function (e) { if (e.matches) shut(); });
  }

  /* ---------- the fitting ---------- */
  var site = $('.fit-site'), room = $('.fit-room'), grip = $('.fit-grip'), nameIn = $('#fit-name'), tape = $('.fit-tape'), cloths = $$('.fit-cloth button');
  var fit = { v: 100 }, MINW = 250, touched = false, demo;
  for (var n = 1; n < 24; n++) { var b = document.createElement('b'); b.textContent = n * 5; b.style.left = n * 40 + 'px'; tape.appendChild(b); }
  function size() {
    var W = room.clientWidth, w = MINW + (W - MINW) * fit.v / 100; site.style.width = w + 'px';
    grip.setAttribute('aria-valuenow', Math.round(fit.v)); grip.setAttribute('aria-valuetext', w < 340 ? 'Phone' : w < 520 ? 'Tablet' : 'Computer');
  }
  function to(v, spring) { if (demo) { demo.kill(); demo = null; } v = clamp(v, 0, 100); if (spring && M && !calm) M.animate(fit.v, v, { type: 'spring', stiffness: 320, damping: 26, onUpdate: function (x) { fit.v = x; size(); } }); else { fit.v = v; size(); } }
  var drag = null;
  grip.addEventListener('pointerdown', function (e) { touched = true; if (demo) { demo.kill(); demo = null; } drag = { x: e.clientX, v: fit.v }; grip.setPointerCapture(e.pointerId); grip.classList.add('held'); });
  grip.addEventListener('pointermove', function (e) { if (drag) to(drag.v + (e.clientX - drag.x) / Math.max(1, room.clientWidth - MINW) * 100); });
  ['pointerup', 'pointercancel'].forEach(function (t) { grip.addEventListener(t, function () { drag = null; grip.classList.remove('held'); }); });
  grip.addEventListener('keydown', function (e) { var d = { ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10 }[e.key], v = e.key === 'Home' ? 0 : e.key === 'End' ? 100 : d ? Math.round(fit.v) + d : null; if (v === null) return; e.preventDefault(); touched = true; to(v, true); });
  function wear() { var v = nameIn.value.trim() || 'Your business', s = $('.ms-name .split'); $('.ms-s').textContent = v; s.dataset.text = v; $('.t', s).textContent = v; $('.ms-name').style.setProperty('--len', Math.max(7, v.length)); }
  nameIn.addEventListener('input', wear);
  function pick(b) {
    cloths.forEach(function (c) { var on = c === b; c.setAttribute('aria-checked', on); c.tabIndex = on ? 0 : -1; }); site.dataset.cloth = b.dataset.cloth;
    if (M && !calm) M.animate('.ms-hero', { y: [14, 0], opacity: [0.4, 1] }, { type: 'spring', stiffness: 260, damping: 22 });
  }
  cloths.forEach(function (b, i) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); var t = cloths[(i + d + cloths.length) % cloths.length]; pick(t); t.focus(); }); });
  addEventListener('resize', size); size(); wear();
  // a mock-up request carries the name they tried on
  // the name and colour someone tries on go into their mock-up request
  window.SLpreview = function () { var v = nameIn.value.trim(), c = site.dataset.cloth, CL = { forest: 'forest green', navy: 'navy pinstripe', rust: 'rust', silk: 'blue and violet' }, o = [];
    if (v) o.push('Business name: ' + v); if (v || c !== 'silk') o.push('Colour: ' + CL[c]); return o.length ? o.join(' · ') : undefined; };
  if (go) {
    demo = gs.timeline({ delay: 1.6, onUpdate: size }).to(fit, { v: 40, duration: 1.1, ease: 'power3.inOut' }).to(fit, { v: 100, duration: 1.1, ease: 'power3.inOut' }, '+=.35');
    gs.from('.fit-tape', { scaleX: 0, transformOrigin: '0 50%', duration: 1.2, delay: 0.7, ease: 'power3.out' });
    gs.from('.fit-ctl > *', { y: 18, opacity: 0, stagger: 0.08, duration: 0.8, delay: 1.1, ease: 'power3.out', clearProps: 'all' });
  }

  // each section sets itself up in its own turn, so the page stays responsive
  var jobs = [];
  jobs.push(function () {
  /* ---------- work: each project's name arrives first, then its site comes into focus behind it ---------- */
  var cuts = $('#cuts'), panels = $$('.panel', cuts);
  if (go && cuts.classList.contains('on')) {
    var stage = $('.cuts-stage'), N = panels.length, head = $('#topbar');
    var add = function (cls, to) { var e = document.createElement('i'); e.className = cls; e.setAttribute('aria-hidden', 'true'); to.appendChild(e); return e; };
    var set = panels.map(function (p, k) {
      var s = $('.panel-shot', p), m = $('.panel-shot img', p), h = $('h3', p);
      // the title rises word by word; screen readers still get it as one line
      var t = h.textContent; h.setAttribute('aria-label', t); h.innerHTML = t.split(' ').map(function (w) { return '<span class="mk" aria-hidden="true"><span>' + w + '</span></span>'; }).join(' ');
      return { p: p, shot: s, img: m, words: $$('.mk > span', h), h: h, chars: s && $$('.mk > span', h).reduce(function (all, w) { var t = w.textContent; w.innerHTML = t.split('').map(function (c) { return '<i class="ch">' + c + '</i>'; }).join(''); return all.concat($$('.ch', w)); }, []), rest: $$(s ? '.panel-copy > :not(h3)' : '.invite-in > :not(h3)', p), inn: $('.panel-in, .invite-in', p) };
    });
    
    var fetchTo = function (k) { set.forEach(function (s, n) { var m = s.img; if (n <= k && m && m.dataset.u) { if (m.dataset.s) m.srcset = m.dataset.s; m.src = m.dataset.u; delete m.dataset.u; m.loading = 'eager'; } }); };
    var nav = document.createElement('div'); nav.className = 'cuts-nav'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Go to a project');
    panels.forEach(function (p, k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = p.dataset.name; b.onclick = function () { scrollTo({ top: cuts.getBoundingClientRect().top + scrollY + (k + 0.3) / N * (cuts.offsetHeight - innerHeight), behavior: 'smooth' }); }; nav.appendChild(b); });
    stage.appendChild(nav); var tabs = $$('button', nav);

    var cur = -1, want = -1, tl = null;
    var mark = function (k) { tabs.forEach(function (b, n) { if (n === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); };
    // where the project's name sits while it's set large across the picture, measured from its resting place
    var spot = function (e) { var x = 0, y = 0; while (e && e !== stage) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; };
    var large = function (s, small) {
      var a = spot(s.shot), b = spot(s.h), w = Math.max.apply(0, $$('.mk', s.h).map(function (m) { return spot(m)[0] - b[0] + m.offsetWidth; })), h = s.h.offsetHeight, W = s.shot.offsetWidth, H = s.shot.offsetHeight, z = Math.min(W * 0.84 / w, H * 0.62 / h, small ? 1.35 : 1.75);
      return { scale: z, x: a[0] + (W - w * z) / 2 - b[0], y: a[1] + (H - h * z) / 2 - b[1] };
    };
    var settle = function (k) { // no animation: just show project k
      if (tl) { tl.kill(); tl = null; }
      set.forEach(function (s, n) { gs.set(s.p, { autoAlpha: n === k ? 1 : 0, scale: 1 }); gs.set([].concat(s.words, s.rest), { clearProps: 'transform,opacity,filter' }); if (s.shot) { gs.set([s.shot, s.h], { clearProps: 'transform' }); gs.set(s.img, { clearProps: 'filter', scale: 1 }); gs.set(s.chars, { clearProps: 'transform,opacity,filter' }); } gs.set(s.inn, { opacity: 1, scale: 1 }); });
      gs.set(nav, { opacity: 1 }); cur = k;
    };
    var play = function (k) {
      var from = set[cur], s = set[k], small = innerWidth < 821, t0 = from ? 0.35 : 0, txt = t0 + (s.shot ? 1.45 : 0.25); fetchTo(k + 1); cur = k; mark(k);
      set.forEach(function (o) { if (o !== from && o !== s) gs.set(o.p, { autoAlpha: 0 }); o.p.style.zIndex = o === s ? 2 : 1; });
      tl = gs.timeline({ onComplete: function () { tl = null; if (from) { gs.set(from.p, { autoAlpha: 0 }); gs.set(from.inn, { opacity: 1 }); if (from.img) gs.set(from.img, { clearProps: 'filter' }); } if (s.img) gs.set(s.img, { clearProps: 'filter' }); if (want !== cur) play(want); } });
      // the last project softens and fades where it stands
      if (from) { tl.to(from.inn, { opacity: 0, duration: 0.45, ease: 'sine.inOut' }, 0); if (from.img) tl.to(from.img, { filter: 'blur(' + (small ? 8 : 14) + 'px) brightness(.8)', duration: 0.45, ease: 'sine.in' }, 0); }
      if (from) tl.fromTo(s.p, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'sine.inOut' }, 0.2).set(s.inn, { opacity: 1 }, 0);
      else tl.set(s.p, { autoAlpha: 1 }, 0).fromTo(s.inn, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0);
      if (s.shot) {
        var f = large(s, small), soft = small ? 12 : 22;
        // the picture waits, out of focus, in its own frame
        tl.fromTo(s.shot, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'sine.out' }, t0);
        tl.fromTo(s.img, { filter: 'blur(' + soft + 'px) brightness(.5)', scale: 1.1, transformOrigin: '50% 12%' }, { filter: 'blur(0px) brightness(1)', scale: 1, duration: 1.15, ease: 'sine.inOut' }, t0 + 0.8);
        // its name is set across it, letter by letter, then moves to its place as the picture sharpens
        tl.set(s.h, { transformOrigin: '0 0', x: f.x, y: f.y, scale: f.scale }, 0);
        tl.fromTo(s.chars, small ? { opacity: 0, yPercent: 35 } : { opacity: 0, yPercent: 30, filter: 'blur(10px)' }, small ? { opacity: 1, yPercent: 0, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.35 } } : { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.7, ease: 'power3.out', stagger: { amount: 0.4 } }, t0 + 0.1);
        tl.to(s.h, { x: 0, y: 0, scale: 1, duration: 1, ease: 'power3.inOut' }, t0 + 0.95);
      } else tl.fromTo(s.words, { opacity: 0, yPercent: 30, filter: 'blur(' + (small ? 6 : 12) + 'px)' }, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.95, ease: 'power3.out', stagger: 0.1 }, t0 + 0.1);
      tl.fromTo(s.rest, { opacity: 0, y: 18 }, { opacity: function (i, e) { return e.classList.contains('type') ? 0.85 : 1; }, y: 0, duration: 0.75, ease: 'power3.out', stagger: 0.09 }, txt);
    };
    // scrolling chooses the project; the reveal then plays at its own pace, and hurries if you move on
    var ask = function (k, quiet) { if (k === want) return; want = k; if (quiet) { fetchTo(k + 1); settle(k); mark(k); return; } if (tl) tl.timeScale(2.6); else play(k); };
    set.forEach(function (s, n) { gs.set(s.p, { autoAlpha: n ? 0 : 1 }); }); gs.set(set[0].inn, { opacity: 0 });
    var reach = 1, learn = function () { set.forEach(function (s) { s.len = s.shot ? Math.max(0, s.shot.clientWidth * 1800 / 960 - s.shot.clientHeight) : 0; }); }; learn();
    var at = function (st) { var u = clamp(st.progress * N, 0, N - 0.001), k = Math.floor(u); return [k, u - k]; };
    var pan = set.map(function (s) { return s.img && gs.quickTo(s.img, 'y', { duration: 0.7, ease: 'power3' }); });
    ST.create({ trigger: cuts, start: 'top top', end: 'bottom bottom', onUpdate: function (st) { var a = at(st); ask(a[0]); if (pan[a[0]]) pan[a[0]](-clamp((a[1] - 0.25) / 0.75, 0, 1) * set[a[0]].len); }, onRefresh: function (st) { learn(); if (st.progress > 0) ask(at(st)[0], want < 0 || st.progress === 1); } });
    ST.create({ trigger: cuts, start: 'top 125%', once: true, onEnter: function () { fetchTo(1); } });
    ST.create({ trigger: cuts, start: 'top 45%', once: true, onEnter: function () { if (want < 0) ask(0); } });
    ST.create({ trigger: cuts, start: 'bottom bottom-=60', end: 'max', onToggle: function (st) { nav.classList.toggle('gone', !!st.isActive); } });
    var over = function (st) { head.classList.toggle('over', !!st.isActive); }; head.style.setProperty('--hf', '#F5F6FF');
    ST.create({ trigger: cuts, start: 'top 60px', end: 'bottom 50px', onToggle: over, onRefresh: over });
  }
  });

  jobs.push(function () {
  /* ---------- phones: a 3D ring to drag, swipe or click ---------- */
  var ring = $('#ring'), pods = $$('.ring figure');
  if (ring && gs) {
    var rs = $('.ring-stage'), N5 = pods.length, st5 = { p: 0, r: 1 }, soft5 = 9, LIFT = 104, goal = 0, X = 0, Z = 0, turn = null, auto = !calm, seen = false, held = false, wait = null, front = -1;
    var nameA = $('.ring-name a'), say = document.createElement('span'); say.className = 'ring-say'; say.setAttribute('role', 'status'); ring.appendChild(say);
    ring.classList.add('on'); $('.ring-bar').hidden = false;
    var mod = function (n) { return ((n % N5) + N5) % N5; };
    var draw = function () {
      pods.forEach(function (f, k) {
        var a = (k - st5.p) / N5 * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), back = (1 - c) / 2;
        f.style.transform = 'translate3d(' + (sn * X).toFixed(1) + 'px,' + (-back * LIFT).toFixed(1) + 'px,' + ((c - 1) * Z).toFixed(1) + 'px) rotateX(-7deg) rotateY(' + (sn * 46).toFixed(2) + 'deg)';
        f.style.zIndex = Math.round(c * 50) + 60; 
        // depth of field: phones soften and fade as they turn to the back, and sharpen as they come round
        var bl = Math.round((Math.pow(Math.max(0, back - 0.06), 1.15) * soft5 + (1 - st5.r) * 14) * 2) / 2; if (f._b !== bl) { f._b = bl; f.style.filter = bl ? 'blur(' + bl + 'px)' : 'none'; }
        f.style.opacity = (Math.max(0.14, 1 - Math.pow(back, 0.85) * 0.92) * st5.r).toFixed(3);
      });
      var k = mod(Math.round(st5.p)); if (k === front) return; front = k;
      pods.forEach(function (f, n) { if (n === k) f.removeAttribute('aria-hidden'); else f.setAttribute('aria-hidden', 'true'); });
      nameA.textContent = $('figcaption', pods[k]).textContent; nameA.href = pods[k].dataset.href;
      if (go) gs.fromTo(nameA, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', overwrite: true });
    };
    var fit5 = function () { var w = ring.clientWidth, small = w < 700; X = Math.min(w * (small ? 0.44 : 0.33), 430); Z = small ? 250 : 380; soft5 = small ? 6 : 9; LIFT = small ? 64 : 104; draw(); };
    var turnTo = function (g, d) { goal = g; if (turn) turn.kill(); if (calm) { st5.p = g; return draw(); } turn = gs.to(st5, { p: g, duration: d || 1, ease: 'power3.out', onUpdate: draw }); };
    var tick = function () { clearTimeout(wait); if (auto && seen && !held) wait = setTimeout(function () { turnTo(Math.round(goal) + 1, 1.5); tick(); }, 3400); };
    var step = function (n) { auto = false; tick(); turnTo(Math.round(goal) + n); setTimeout(function () { say.textContent = nameA.textContent; }, 700); };
    ring.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else return; e.preventDefault(); });
    ring.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; tick(); } }); ring.addEventListener('pointerleave', function () { held = false; tick(); });
    ring.addEventListener('focusin', function () { held = true; tick(); }); ring.addEventListener('focusout', function () { held = false; tick(); });
    // drag: follows the finger, then settles on the nearest phone
    var x0 = null, p0, vx, lx, lt5, moved;
    rs.addEventListener('pointerdown', function (e) { if (e.button) return; x0 = lx = e.clientX; p0 = st5.p; vx = moved = 0; lt5 = e.timeStamp; if (turn) turn.kill(); clearTimeout(wait); });
    addEventListener('pointermove', function (e) { if (x0 === null) return; var d = e.clientX - x0; if (!moved && Math.abs(d) < 5) return; if (!moved) { moved = 1; auto = false; tick(); rs.classList.add('drag'); try { rs.setPointerCapture(e.pointerId); } catch (x) {} } vx = (e.clientX - lx) / Math.max(1, e.timeStamp - lt5); lx = e.clientX; lt5 = e.timeStamp; st5.p = p0 - d / (X * 0.95); draw(); });
    var drop = function (e) {
      if (x0 === null) return; x0 = null; rs.classList.remove('drag');
      if (moved) return turnTo(Math.round(st5.p - clamp(vx, -2, 2) * 0.55), 0.9);
      if (e.type === 'pointercancel') return turnTo(Math.round(goal));
      var f = document.elementsFromPoint(e.clientX, e.clientY).map(function (n) { return n.closest('.ring figure'); }).filter(Boolean)[0], k = pods.indexOf(f); if (k < 0) return turnTo(Math.round(goal));
      var d = mod(k - Math.round(goal)); if (d > N5 / 2) d -= N5; if (d) step(d); else { auto = false; tick(); turnTo(Math.round(goal)); } // tapping the front phone stops it turning
    };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    addEventListener('resize', fit5); fit5();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; tick(); }, { threshold: 0.35 }).observe(ring);
    // it spins into place the first time you reach it
    if (go) { st5.p = -2; st5.r = 0; draw(); ST.create({ trigger: ring, start: 'top 72%', once: true, onEnter: function () { gs.to(st5, { r: 1, duration: 1.3, ease: 'power2.out' }); turnTo(0, 2.2); } }); }
  }
  });

  jobs.push(function () {
  /* ---------- process: sewn as you scroll ---------- */
  var line = $('.line');
  if (go) {
    line.classList.add('live'); var lis = $$('li', line), sv2 = $('svg', line);
    ST.create({ trigger: line, start: 'top 78%', end: innerWidth < 821 ? 'bottom 60%' : 'top 30%', scrub: true, onUpdate: function (s) { sv2.style.setProperty('--p', s.progress.toFixed(3)); lis.forEach(function (l, k) { l.classList.toggle('sewn-li', s.progress > k / 4 + 0.04); }); }, onRefresh: function (s) { sv2.style.setProperty('--p', s.progress.toFixed(3)); lis.forEach(function (l, k) { l.classList.toggle('sewn-li', s.progress > k / 4 + 0.04); }); } });
    gs.from('.about-card .mono', { yPercent: 30, ease: 'none', scrollTrigger: { trigger: '.about-card', start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  });

  jobs.push(function () {
  /* ---------- found: how search and AI read a site ---------- */
  var fx = $('#found');
  if (fx) {
    if (gs && ST) ST.create({ trigger: fx, start: 'top 34px', end: 'bottom 34px', onToggle: function (s) { $('#topbar').classList.toggle('night', !!s.isActive); }, onRefresh: function (s) { $('#topbar').classList.toggle('night', !!s.isActive); } });
    var btns = $$('[data-fix]', fx), on = {}, stg = $('.found-stage', fx), say = $('.found-say', fx), list = $('.f-list', fx), mine = $('.mine', fx), rivals = $$('.f-list li:not(.mine)', fx), net = $('.f-net', fx), nsv = $('svg', net), ans = $('.f-ans', fx), tabsF = $$('[role=tab]', fx), show = null, ai = false;
    var SAY = { words: ['Now the listing says what you do, so it matches what people type.', 'Now the assistant knows what you do.'], fast: ['It opens before people lose patience.', 'The assistant can read the whole page, quickly.'], easy: ['Most searches happen on phones, and yours works on one.', 'Clear buttons let an assistant place an order or book for someone.'], trust: ['Reviews and links tell a search engine that others vouch for you.', 'It can tell people what your customers think.'], facts: ['This one adds your hours to the listing, right where people decide.', 'It can quote your hours and prices instead of guessing.'] };
    var nm = function () { return nameIn.value.trim() || 'Your business'; };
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
      if (move && M && !calm) was.forEach(function (w) { var d = w[1] - w[0].offsetTop; if (d) M.animate(w[0], { y: [d, 0] }, { type: 'spring', stiffness: 210, damping: 24 }); });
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
    nameIn.addEventListener('input', function () { render(); }); addEventListener('resize', wires);
    if (go) { render(); show = gs.timeline({ scrollTrigger: { trigger: stg, start: 'top 62%', once: true } }); ['words', 'fast', 'easy', 'trust', 'facts'].forEach(function (k, i) { show.call(function () { on[k] = true; render(k, true); }, null, 0.9 + i * 1.5); }); show.call(function () { tab(true); }, null, 9.6); }
    else { ['words', 'fast', 'easy', 'trust', 'facts'].forEach(function (k) { on[k] = true; }); render(); }
  }
  });

  jobs.push(function () {
  /* ---------- pricing: build your own ---------- */
  var D = window.SEAMLINE, box = $('#builder');
  if (D && box) {
    var tot = $('#b-total'), range = $('#b-pages'), out = $('#b-out'), adds = $$('.b-adds button'), st = {}, shown = '', live = document.createElement('span');
    $('.b-ctl', box).hidden = false; live.setAttribute('role', 'status'); live.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'; box.appendChild(live);
    var PR = function () { var s = $('[data-region-switch]'); return D.prices[s && s.dataset.active === 'us' ? 'us' : 'uk']; };
    var fmt = function (n) { return PR().cur + n.toLocaleString('en-GB'); };
    var lt, wide = [], measure = function () { var m = document.createElement('span'); m.style.cssText = 'position:absolute;visibility:hidden'; tot.appendChild(m); for (var d = 0; d < 10; d++) { m.textContent = d; wide[d] = m.getBoundingClientRect().width / parseFloat(getComputedStyle(tot).fontSize); } m.remove(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); $$('.tick', tot).forEach(function (t, k) { t.style.width = wide[shown.replace(/\D/g, '')[k]] + 'em'; }); });
    // number ticker: every digit is a reel of 0-9 that springs to its place
    var paint = function (text, first) {
      if (text === shown) return; var same = shown.length === text.length; shown = text; tot.setAttribute('aria-label', text); tot.setAttribute('role', 'text');
      if (!same || !tot.querySelector('.tick')) { tot.innerHTML = text.split('').map(function (ch) { return /\d/.test(ch) ? '<span class="tick" aria-hidden="true"><span>' + '0123456789'.split('').map(function (d) { return '<i>' + d + '</i>'; }).join('') + '</span></span>' : '<span aria-hidden="true">' + ch + '</span>'; }).join(''); }
      var ds = text.replace(/\D/g, ''); $$('.tick > span', tot).forEach(function (r, k) { if (wide[ds[k]]) r.parentNode.style.width = wide[ds[k]] + 'em'; var y = -ds[k] * 10 + '%'; if (M && !calm && !first) M.animate(r, { y: y }, { type: 'spring', stiffness: 130, damping: 19, delay: k * 0.04 }); else r.style.transform = 'translateY(' + y + ')'; });
    };
    var calc = function (first) {
      var p = PR(), pg = +range.value, t = p.landing + (pg - 1) * p.page; ['shop', 'blog', 'logo'].forEach(function (k) { if (st[k]) t += p[k]; });
      out.textContent = pg === 1 ? 'One page' : pg + ' pages'; range.setAttribute('aria-valuetext', out.textContent); range.style.setProperty('--f', (pg - 1) / 11 * 100 + '%');
      adds.forEach(function (b) { var k = b.dataset.add; if (k !== 'book') $('span', b).textContent = '+' + fmt(p[k]); });
      $('#b-year').textContent = fmt(t + p.yr); paint(fmt(t), first); clearTimeout(lt); if (!first) lt = setTimeout(function () { live.textContent = fmt(t) + ', or ' + fmt(t + p.yr) + ' in the first year with hosting'; }, 500); return t;
    };
    var used = false, use = function () { if (!used) { used = true; if (window.slTrack) slTrack('calculator_used'); } };
    range.addEventListener('input', function () { use(); calc(); });
    adds.forEach(function (b) { b.addEventListener('click', function () { use(); var k = b.dataset.add; st[k] = !st[k]; b.setAttribute('aria-pressed', !!st[k]); calc(); }); });
    addEventListener('sl-region', function () { calc(); });
    $('#b-send').addEventListener('click', function () {
      var ex = adds.filter(function (b) { return st[b.dataset.add]; }).map(function (b) { return $('b', b).textContent.toLowerCase(); }), t = calc();
      SLform('website', 'Price: ' + fmt(t) + ' (' + out.textContent.toLowerCase() + (ex.length ? ', ' + ex.join(', ') : '') + '). First year with yearly hosting: ' + fmt(t + PR().yr) + '.');
      if (window.slTrack) slTrack('quote_request');
      $('#contact').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); setTimeout(function () { $('#f-name').focus({ preventScroll: true }); }, calm ? 0 : 900);
    });
    calc(true);
  }
  });

  jobs.push(function () {
  /* ---------- presses ---------- */
  // Motion's springs load once the page has settled
  if (!calm) motion(function () {
    M.press('.btn, .b-adds button, .fit-cloth button', function (el) { M.animate(el, { scale: 0.96 }, { type: 'spring', stiffness: 700, damping: 32 }); return function () { M.animate(el, { scale: 1 }, { type: 'spring', stiffness: 480, damping: 16 }); }; });
  });
  });

  (function next() {
    var f = jobs.shift(); if (f) { f(); return setTimeout(next, 0); }
    if (go) { ST.sort(); ST.refresh(); if (document.readyState !== 'complete') addEventListener('load', function () { ST.refresh(); }); }
    var t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'instant' });
  })();
})();
