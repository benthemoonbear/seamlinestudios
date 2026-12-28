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
  var asked, helper = function () { return asked || (asked = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '/assistant/assistant.js?v=271237'; s.onload = ok; s.onerror = no; document.body.appendChild(s); })); };
  addEventListener('load', function () { setTimeout(helper, 2500); }); ['pointerdown', 'keydown'].forEach(function (e) { addEventListener(e, helper, { once: true, passive: true }); });

  // out of focus by so many pixels, in steps of two so it's only redrawn when it shows. Slow computers just fade
  var soft = function (e, px) { px = window.SLsky && SLsky.lite ? 0 : Math.round(px / 2) * 2; if (e._sf === px) return; e._sf = px; e.style.filter = px ? 'blur(' + px + 'px)' : ''; };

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
  // the opening logo is drawn live from its own outlines, so it's sharp at any size: it comes towards you, parts along its seam, and you go through the gap
  var LOGO = ['M715.66 44.24Q715.66 35.44 721.93 29.61Q728.2 23.78 738.1 23.78Q747.78 23.78 754.05 29.61Q760.32 35.44 760.32 44.24Q760.32 52.82 754.05 58.65Q747.78 64.48 738.1 64.48Q728.2 64.48 721.93 58.65Q715.66 52.82 715.66 44.24ZM1001.58 126.74Q1001.58 117.06 994.98 111.34Q988.38 105.62 978.48 105.62Q969.02 105.62 962.53 111.12Q956.04 116.62 954.5 126.74L1001.58 126.74ZM34.21 128.72Q31 122.43 31 113.54Q31 102.98 36.83 94.29Q42.66 85.6 53.99 80.54Q65.32 75.48 80.94 75.48Q104.04 75.48 117.35 86.92Q130.66 98.36 132.64 117.28L97.88 117.28Q97 110.9 92.27 107.16Q87.54 103.42 79.84 103.42Q73.24 103.42 69.72 105.95Q66.2 108.48 66.2 112.88Q66.2 118.16 71.81 120.8Q74.4 122.02 78.33 123.24C64.53 124.78 49.87 126.6 34.21 128.72ZM147.77 117.27Q149.64 110.85 152.73 105.18Q160.54 90.88 174.62 83.18Q188.7 75.48 206.96 75.48Q224.78 75.48 238.64 82.96Q252.5 90.44 260.31 104.3Q264.04 110.91 265.99 118.58C253.2 117.63 240.42 116.86 227.15 116.38Q225.58 113.56 223.02 111.34Q216.42 105.62 206.52 105.62Q197.06 105.62 190.57 111.12Q188.13 113.19 186.39 115.92C174.25 116.08 161.46 116.51 147.77 117.27ZM330.56 75.48Q343.54 75.48 353.33 80.76Q363.12 86.04 368.4 94.62L368.4 77.24L406.02 77.24L406.02 130.09C392.11 129.27 379.15 128.35 366.89 127.39Q364.97 120.96 360.59 116.4Q352.78 108.26 341.56 108.26Q330.34 108.26 322.53 116.29Q319.63 119.28 317.8 123.1C304.23 121.84 291.28 120.63 278.47 119.57Q280.25 111.87 283.59 105.18Q290.74 90.88 303.06 83.18Q315.38 75.48 330.56 75.48ZM635.88 128.28L635.88 135.88C624.11 135.33 611.68 134.86 598.48 134.49L598.48 133.34Q598.48 121.46 592.21 114.97Q585.94 108.48 574.94 108.48Q563.94 108.48 557.67 114.97Q551.4 121.46 551.4 133.34L551.4 133.69C545.41 133.64 539.28 133.62 533 133.62C526.51 133.62 520.18 133.6 514 133.55L514 133.34Q514 121.46 507.73 114.97Q501.46 108.48 490.46 108.48Q479.46 108.48 473.19 114.97Q467.08 121.29 466.92 132.73C453.64 132.36 441.14 131.88 429.3 131.33L429.3 77.24L466.92 77.24L466.92 92.64Q472.64 84.94 481.88 80.43Q491.12 75.92 502.78 75.92Q516.64 75.92 527.53 81.86Q538.42 87.8 544.58 98.8Q550.96 88.68 561.96 82.3Q572.96 75.92 585.94 75.92Q608.82 75.92 622.35 89.78Q635.88 103.64 635.88 128.28ZM695.9 37.2L695.9 139.6C684.09 138.69 671.62 137.82 658.28 137.05L658.28 37.2L695.9 37.2ZM756.8 77.24L756.8 144.94C744.79 143.83 732.37 142.66 719.18 141.52L719.18 77.24L756.8 77.24ZM902.18 128.28L902.18 150.73C888.98 151.25 876.61 151.44 864.78 151.39L864.78 133.34Q864.78 121.02 858.4 114.2Q852.02 107.38 841.24 107.38Q830.46 107.38 824.08 114.2Q817.7 121.02 817.7 133.34L817.7 149.85C805.09 149.1 792.7 148.13 780.08 147.04L780.08 77.24L817.7 77.24L817.7 93.52Q823.42 85.38 833.1 80.65Q842.78 75.92 854.88 75.92Q876.44 75.92 889.31 89.89Q902.18 103.86 902.18 128.28ZM917.64 150Q916.88 144.54 916.88 138.62Q916.88 119.48 924.69 105.18Q932.5 90.88 946.58 83.18Q960.66 75.48 978.92 75.48Q996.74 75.48 1010.6 82.96Q1024.46 90.44 1032.27 104.3Q1040.08 118.16 1040.08 136.64Q1040.08 137.01 1040.08 137.38C990.97 144.23 951.52 148.13 917.64 150Z', 'M27.04 159.74L64.22 159.74Q64.88 166.12 70.16 170.08Q75.44 174.04 83.14 174.04Q90.18 174.04 94.03 171.29Q97.88 168.54 97.88 164.14Q97.88 158.86 92.38 156.33Q86.88 153.8 74.56 150.72Q61.36 147.64 52.56 144.23Q46.55 141.9 41.67 137.72C64.71 134.68 85.55 132.32 104.65 130.53Q108.42 131.78 111.52 133.01Q120.1 136.42 126.59 144.01Q133.08 151.6 133.3 164.36Q133.3 175.14 127.25 183.61Q121.2 192.08 109.87 196.92Q98.54 201.76 83.58 201.76Q67.52 201.76 54.98 196.26Q42.44 190.76 35.18 181.19Q27.92 171.62 27.04 159.74ZM267.46 147.64L182.32 147.64Q183.2 159.08 189.69 165.13Q196.18 171.18 205.64 171.18Q219.72 171.18 225.22 159.3L265.26 159.3Q262.18 171.4 254.15 181.08Q246.12 190.76 234.02 196.26Q221.92 201.76 206.96 201.76Q188.92 201.76 174.84 194.06Q160.76 186.36 152.84 172.06Q144.92 157.76 144.92 138.62Q144.92 132.78 145.65 127.39C158.74 126.64 171.01 126.18 182.66 125.97Q182.6 126.35 182.54 126.74L229.62 126.74Q229.62 126.61 229.62 126.47C242.61 126.98 255.17 127.76 267.74 128.71Q268.12 132.56 268.12 136.64Q268.12 141.92 267.46 147.64ZM406.02 140.09L406.02 200L368.4 200L368.4 182.62Q362.9 191.2 353.11 196.48Q343.32 201.76 330.34 201.76Q315.38 201.76 303.06 193.95Q290.74 186.14 283.59 171.73Q276.44 157.32 276.44 138.4Q276.44 133.78 276.87 129.44C289.33 130.46 301.92 131.63 315.05 132.85Q314.72 135.49 314.72 138.4Q314.72 152.48 322.53 160.73Q330.34 168.98 341.56 168.98Q352.78 168.98 360.59 160.84Q368.4 152.7 368.4 138.62Q368.4 138.06 368.39 137.51C380.2 138.43 392.68 139.31 406.02 140.09ZM635.88 145.88L635.88 200L598.48 200L598.48 144.49C611.68 144.86 624.11 145.33 635.88 145.88ZM551.4 143.69L551.4 200L514 200L514 143.55C520.18 143.6 526.51 143.62 533 143.62C539.28 143.62 545.41 143.64 551.4 143.69ZM466.92 142.73L466.92 200L429.3 200L429.3 141.33C441.14 141.88 453.64 142.36 466.92 142.73ZM695.9 149.6L695.9 200L658.28 200L658.28 147.05C671.62 147.82 684.09 148.69 695.9 149.6ZM756.8 154.94L756.8 200L719.18 200L719.18 151.52C732.37 152.66 744.79 153.83 756.8 154.94ZM902.18 160.73L902.18 200L864.78 200L864.78 161.39C876.61 161.44 888.98 161.25 902.18 160.73ZM817.7 159.85L817.7 200L780.08 200L780.08 157.04C792.7 158.13 805.09 159.1 817.7 159.85ZM956.33 157.17Q958.2 161.91 961.65 165.13Q968.14 171.18 977.6 171.18Q991.68 171.18 997.18 159.3L1037.22 159.3Q1034.14 171.4 1026.11 181.08Q1018.08 190.76 1005.98 196.26Q993.88 201.76 978.92 201.76Q960.88 201.76 946.8 194.06Q932.72 186.36 924.8 172.06Q921.64 166.36 919.74 159.88C931.24 159.22 943.39 158.33 956.33 157.17Z', 'M1081.82 179.04L1096.45 179.04Q1096.82 183.38 1100.61 186.3Q1104.39 189.21 1110.09 189.21Q1116.04 189.21 1119.33 186.92Q1122.62 184.62 1122.62 181.03Q1122.62 177.18 1118.96 175.32Q1115.3 173.46 1107.36 171.23Q1099.68 169.12 1094.84 167.14Q1090 165.16 1086.47 161.06Q1082.94 156.97 1082.94 150.28Q1082.94 144.82 1086.16 140.29Q1089.38 135.77 1095.4 133.16Q1101.41 130.56 1109.22 130.56Q1120.88 130.56 1128.01 136.45Q1135.14 142.34 1135.64 152.51L1121.5 152.51Q1121.13 147.92 1117.78 145.19Q1114.43 142.46 1108.73 142.46Q1103.15 142.46 1100.17 144.57Q1097.2 146.68 1097.2 150.15Q1097.2 152.88 1099.18 154.74Q1101.16 156.6 1104.02 157.65Q1106.87 158.71 1112.45 160.32Q1119.89 162.3 1124.66 164.35Q1129.44 166.4 1132.91 170.36Q1136.38 174.33 1136.5 180.9Q1136.5 186.73 1133.28 191.32Q1130.06 195.91 1124.17 198.51Q1118.28 201.12 1110.34 201.12Q1102.28 201.12 1095.89 198.2Q1089.51 195.29 1085.79 190.27Q1082.07 185.24 1081.82 179.04ZM1168.25 143.21L1168.25 181.03Q1168.25 184.87 1170.05 186.55Q1171.84 188.22 1176.18 188.22L1184.86 188.22L1184.86 200L1173.7 200Q1164.16 200 1159.07 195.54Q1153.99 191.07 1153.99 181.03L1153.99 143.21L1145.93 143.21L1145.93 131.68L1153.99 131.68L1153.99 114.69L1168.25 114.69L1168.25 131.68L1184.86 131.68L1184.86 143.21L1168.25 143.21ZM1259.76 131.68L1259.76 200L1245.62 200L1245.62 191.94Q1242.28 196.16 1236.88 198.57Q1231.49 200.99 1225.41 200.99Q1217.35 200.99 1210.97 197.64Q1204.58 194.3 1200.92 187.72Q1197.26 181.15 1197.26 171.85L1197.26 131.68L1211.28 131.68L1211.28 169.74Q1211.28 178.92 1215.86 183.82Q1220.45 188.72 1228.39 188.72Q1236.32 188.72 1240.97 183.82Q1245.62 178.92 1245.62 169.74L1245.62 131.68L1259.76 131.68ZM1306.01 130.56Q1312.71 130.56 1319.22 133.47Q1325.73 136.39 1329.57 141.22L1329.57 108.24L1343.83 108.24L1343.83 200L1329.57 200L1329.57 189.71Q1326.1 194.67 1319.96 197.89Q1313.82 201.12 1305.89 201.12Q1296.96 201.12 1289.58 196.59Q1282.2 192.06 1277.93 183.94Q1273.65 175.82 1273.65 165.53Q1273.65 155.24 1277.93 147.3Q1282.2 139.36 1289.58 134.96Q1296.96 130.56 1306.01 130.56ZM1308.86 142.84Q1303.41 142.84 1298.7 145.5Q1293.98 148.17 1291.07 153.31Q1288.16 158.46 1288.16 165.53Q1288.16 172.6 1291.07 177.93Q1293.98 183.26 1298.76 186.05Q1303.53 188.84 1308.86 188.84Q1314.32 188.84 1319.03 186.11Q1323.74 183.38 1326.66 178.11Q1329.57 172.84 1329.57 165.78Q1329.57 158.71 1326.66 153.5Q1323.74 148.29 1319.03 145.56Q1314.32 142.84 1308.86 142.84ZM1360.57 113.57Q1360.57 109.73 1363.18 107.12Q1365.78 104.52 1369.62 104.52Q1373.34 104.52 1375.95 107.12Q1378.55 109.73 1378.55 113.57Q1378.55 117.42 1375.95 120.02Q1373.34 122.62 1369.62 122.62Q1365.78 122.62 1363.18 120.02Q1360.57 117.42 1360.57 113.57ZM1376.57 131.68L1376.57 200L1362.43 200L1362.43 131.68L1376.57 131.68ZM1390.58 165.78Q1390.58 155.36 1395.17 147.3Q1399.76 139.24 1407.69 134.9Q1415.63 130.56 1425.42 130.56Q1435.22 130.56 1443.16 134.9Q1451.09 139.24 1455.68 147.3Q1460.27 155.36 1460.27 165.78Q1460.27 176.19 1455.56 184.25Q1450.84 192.31 1442.72 196.71Q1434.6 201.12 1424.8 201.12Q1415.13 201.12 1407.32 196.71Q1399.51 192.31 1395.04 184.31Q1390.58 176.32 1390.58 165.78ZM1445.76 165.78Q1445.76 158.34 1442.91 153.19Q1440.06 148.04 1435.34 145.44Q1430.63 142.84 1425.18 142.84Q1419.72 142.84 1415.07 145.44Q1410.42 148.04 1407.69 153.19Q1404.96 158.34 1404.96 165.78Q1404.96 176.81 1410.61 182.83Q1416.25 188.84 1424.8 188.84Q1430.26 188.84 1435.03 186.24Q1439.81 183.63 1442.78 178.42Q1445.76 173.22 1445.76 165.78Z'], INK = ['#fff', '#5870E8', '#fff'];
  function film(cv, name, count) {
    var x = cv.getContext('2d'), P = LOGO.map(function (d) { return new Path2D(d); }), W = 0, H = 0, k = 1, on = false, last = 0, shown = '';
    // the box is measured once and again when the window changes, never while scrolling
    function size() { W = cv.clientWidth; H = cv.clientHeight; if (!W) return; k = Math.min(window.devicePixelRatio || 1, (window.SLsky && SLsky.lite ? 1920 : 3840) / W); cv.width = Math.round(W * k); cv.height = Math.round(H * k); shown = ''; }
    function draw() {
      if (!on) return; if (!W) size(); if (!W) return;
      var t = clamp(last / (count - 1), 0, 1), key = t.toFixed(4); if (key === shown) return; shown = key;
      var u = W * (W < 861 ? 0.84 : 0.72) / 1433.2, z = 1 / (1 - 0.88 * Math.pow(t, 1.35)), gap = 0.75 * H * Math.pow(clamp((t - 0.05) / 0.82, 0, 1), W < 861 ? 2.2 : 3.2) / (u * z), s = u * z * k;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height);
      for (var i = 0; i < 3; i++) { x.setTransform(s, 0, 0, s, W * k / 2 - 743.6 * s, H * k * (cv.id === 'screen' ? 0.47 : 0.5) + ((i ? gap : -gap) - 112.8 - 30 * t) * s); x.fillStyle = INK[i]; x.fill(P[i]); }
      soft(cv, ease((t - 0.36) / 0.42) * (W < 861 ? 14 : 24)); cv.style.opacity = (1 - ease((t - 0.56) / 0.28)).toFixed(3);
      if (!cv.classList.contains('in')) { cv.classList.add('in'); cv.previousElementSibling.style.visibility = 'hidden'; }
    }
    addEventListener('resize', function () { size(); draw(); });
    return { load: function () { on = true; draw(); }, frame: function (n) { last = n; if (n > 0.02) on = true; draw(); } };
  }
  /* ---------- the stage: the logo opens on to the work, each client's site comes past, and then it's your turn ---------- */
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
if (rig !== rigN) { var g = d < 0 ? ease((a - 0.06) / 0.5) : ease((a - 0.1) / 0.66); rig.style.opacity = (1 - g).toFixed(3); soft(rig, Math.max(g * 18, rig._in || 0)); if (d < 0 && g > 0.99) { rig.style.visibility = 'hidden'; show(say, 0); return; } } else { var gn = d > 0 ? ease((a - 0.1) / 0.66) : 0; soft(rig, gn * 18); rig._o = 1 - gn; rig.style.opacity = rig._o.toFixed(3); }
      rig.style.visibility = 'visible'; rig.style.transform = 'translate3d(' + (d * (phone ? 62 : 40)).toFixed(2) + 'vw,0,0) scale(' + (lite() && grow === 1 ? 1 : (1 - a * 0.16) * grow).toFixed(4) + ')'; show(say, clamp(1 - a * (d < 0 ? 7 : 2.7), 0, 1), 'translate3d(0,' + (d * 60).toFixed(1) + 'px,0)'); soft(say, clamp(a * (d < 0 ? 7 : 2.7), 0, 1) * 12);
    };
    var topF = $('#top-f'), lite = function () { return window.SLsky && SLsky.lite; }, setv = function (e, k, v) { if (e['_' + k] !== v) { e['_' + k] = v; e.style.setProperty(k, v); } };
    var turn = function (rig, d) { if (lite()) return; rig.style.setProperty('--ry', (-11 - d * 44).toFixed(2) + 'deg'); rig.style.setProperty('--rx', (3 + Math.abs(d) * 7).toFixed(2) + 'deg'); rig.style.setProperty('--z', Math.min(1, 0.16 + Math.abs(d) * 1.3).toFixed(3)); };
    var still0 = cv.previousElementSibling, longs, draw = function () {
      var p = now.p * len, f = clamp(p / A, 0, 1) * (FN - 1) + rise.f, s = clamp((p - A) / J, 0, C), k = Math.min(C, Math.floor(s)), pos = k + ease((s - k - 0.48) / 0.52), longs = longs || jobs.map(function (j) { return $('.pg img', j); });
      if (f < FN - 0.5) { if (cv._off !== 0) { cv._off = 0; cv.style.display = ''; } F.frame(f); } else if (cv._off !== 1) { cv._off = 1; cv.style.display = 'none'; }
      var sv = cv.classList.contains('in') || f >= FN - 0.5 ? 'hidden' : ''; if (still0.style.visibility !== sv) still0.style.visibility = sv;
      var o = 1 - ease((f - rise.f - 2) / 18); show(words, o, 'translate3d(0,' + ((1 - o) * 46).toFixed(1) + 'px,0)'); soft(words, (1 - o) * 14); var tv = p < A ? 1 - ease((f - rise.f - 6) / 34) : 0; if (topF && topF._v !== tv) { topF._v = tv; topF.style.opacity = tv.toFixed(3); topF.style.visibility = tv ? '' : 'hidden'; soft(topF, (1 - tv) * 16); } rigs[0]._in = p < A ? (1 - ease((f - 40) / 22)) * 16 : 0;
      // the first site is waiting behind the logo and comes through the gap
      var e = phone ? ease((f - 39) / 32) : ease((f - 37) / 27); jobs.forEach(function (j, i) { var d = i - pos; if (Math.abs(d) < 1) turn(rigs[i], d); place(rigs[i], says[i], d, i ? 1 : 0.3 + 0.7 * e); if (!i && p < A) { rigs[0].style.transform = 'translate3d(' + (phone ? 0 : (e - 1) * 21).toFixed(2) + 'vw,' + (phone ? (e - 1) * 22 : (1 - e) * 9).toFixed(2) + 'svh,0) ' + rigs[0].style.transform; rigs[0].style.opacity = ease((f - 37) / 7).toFixed(3); var so = ease((f - (phone ? 63 : 56)) / (phone ? 7 : 14)); show(says[0], so); soft(says[0], (1 - so) * 12); } });
      // while a client is centre stage, their real page scrolls inside the screen
      longs.forEach(function (im, i) { if (s < i - 1 || s > i + 1.1) return; var g = clamp((s - i - 0.1) / 0.72, 0, 1); g = g * g * (3 - 2 * g); im.style.transform = 'translate3d(0,' + (-g * 47).toFixed(2) + '%,0)'; });
      var d = C - pos, on = d < 0.985; next.style.visibility = on ? 'visible' : 'hidden'; next.style.pointerEvents = d < 0.1 ? 'auto' : 'none'; if (!on) rigN.style.visibility = sayN.style.visibility = procN.style.visibility = 'hidden'; if (on) { place(rigN, sayN, d, 1); sayN.style.setProperty('--o', clamp(1 - Math.abs(d) * 2.7, 0, 1).toFixed(3)); show(procN, clamp(1 - d * 2.7, 0, 1)); soft(procN, clamp(d * 2.7, 0, 1) * 12); }
      show(jump, Math.min(ease((f - 58) / 12), clamp((d - 0.62) * 2.7, 0, 1))); var at = Math.round(Math.min(pos, C - 1)); tabs.forEach(function (b, i) { b.classList.toggle('was', i < at); if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); jump.style.setProperty('--f', clamp(s - at + 0.35, 0, 1).toFixed(3));
      // the room's light opens with the logo, follows the screen in front, and swings across as one leaves and the next arrives
      if (window.SLsky) { var sw = clamp(p / A, 0, 1), gone = s - k > 0.48 && k < C ? ease((s - k - 0.48) / 0.52) : 0; SLsky.x = phone ? 0.5 + Math.sin(gone * Math.PI) * 0.22 : 0.5 + 0.2 * ease(sw) - Math.sin(gone * Math.PI) * 0.42; SLsky.y = phone ? 0.5 + 0.12 * ease(sw) : 0.48; SLsky.p = 0.62 + 0.36 * ease(sw) - Math.sin(gone * Math.PI) * 0.25; SLsky.a = pos; }
      bar();
    };
    window.SLdraw = draw; var woken = false, ready = function () { if (woken) return; woken = true; reel.classList.add('awake'); F.load(); draw(); var unpack = function () { var q = $$('.job img, #rig img, .yours img'), one = function () { var i = q.shift(); if (!i) return; i.loading = 'eager'; var nx = function () { setTimeout(one, 30); }; if (i.decode) i.decode().then(nx, nx); else nx(); }; one(); }; if (phone && scrollY < 5) addEventListener('scroll', function () { setTimeout(unpack, 200); }, { once: true, passive: true }); else setTimeout(unpack, 250); }; draw(); var soon = function () { if (scrollY > 4) ready(); else { setTimeout(ready, 900); addEventListener('scroll', ready, { once: true, passive: true }); addEventListener('touchstart', ready, { once: true, passive: true }); } }; if (document.readyState === 'complete') soon(); else addEventListener('load', soon);
    // opened or refreshed part-way down: put everything where it belongs without waiting for the first scroll
    var place0 = function () { if (scrollY < 5) return; ready(); var q = clamp((scrollY - reel.offsetTop) / run(), 0, 1); now.p = q; draw(); };
    addEventListener('load', function () { [60, 400, 1200].forEach(function (t) { setTimeout(place0, t); }); }); addEventListener('pageshow', function () { setTimeout(place0, 60); });
    tabs.forEach(function (b, i) { b.onclick = function () { goto(i); }; });
    // the places the run-through visits: each site settled, one going out of focus by degrees, and the offer
    window.SLwarm = { steps: [0.75].concat([0.2, 0.62, 0.68, 0.72, 0.76, 0.8, 0.86, 1.2, 1.72, 2.2, 2.56, 2.64, 2.72, 2.8, 2.9, C].map(function (v) { return A + J * v; }), [0.3, 0.55, 0.8].map(function (v) { return A + J * C + HOLD * v; })), at: function (p) { stage.classList.add('warm'); rigN.classList.add('hush'); var k = now.p, sky = window.SLsky && [SLsky.x, SLsky.y, SLsky.p, SLsky.a]; if (p > len && window.SLhold) SLhold((p - len) / HOLD); now.p = Math.min(1, p / len); draw(); now.p = k; F.frame(0); cv.style.display = ''; cv._off = 0; show(words, 1, 'none'); soft(words, 0); if (sky) { SLsky.x = sky[0]; SLsky.y = sky[1]; SLsky.p = sky[2]; SLsky.a = sky[3]; } }, end: function () { stage.classList.remove('warm'); if (window.SLhold && now.p < 1) SLhold(0); draw(); void rigN.offsetWidth; rigN.classList.remove('hush'); } };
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
      cafe: { n: 'Your Café', f: 'TryCafe', w: [90, 24, 11], p: [84, 34], nav: 'Menu   Visit   Book', tag: 'Good coffee, fresh cake and a seat by the window.', go: 'See the menu', list: ['Menu', ['Flat white', 'Carrot cake', 'Cheese toastie', 'Pot of tea']] },
      trade: { n: 'Your Plumbers', f: 'TryTrade', w: [91, 23, 7.5], p: [84, 40], nav: 'Services   Areas   Call', tag: 'Heating and plumbing, fixed properly.', go: 'Get a quote', list: ['Services', ['Boiler service', 'Leaks and repairs', 'New bathrooms', 'Call-out']] },
      shop: { n: 'Your Shop', f: 'TryShop', w: [52, 29, 11], p: [84, 34], nav: 'Shop   About   Basket', tag: 'Handmade pieces for the home.', go: 'Shop the range', list: ['What we make', ['Vases', 'Bowls', 'Made to order', 'Gift sets']] },
      other: { n: 'Your Business', f: 'TryCafe', w: [86, 40, 14], p: [84, 34], nav: 'About   Work   Contact', tag: 'What you do, said plainly.', go: 'Get in touch', list: ['What we do', ['First service', 'Second service', 'Made to order', 'Ask about anything']] } };
    var kind = 'cafe', picked = '', site = '';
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
      $$('[data-kind]:not(button)').forEach(function (e) { if (/^(cafe|trade|shop)$/.test(e.dataset.kind)) { e.dataset.kind = kind === 'other' ? 'cafe' : kind; e.toggleAttribute('data-other', kind === 'other'); } });
      hero($('.scr', rig), name, wide, k, k.w[2]); hero($('.ph', rig), name, fit(big, k, k.p[0], k.p[1]), k); mks.forEach(function (m) { hero(m, name, wide, k, k.w[2]); $('.top span', m).textContent = k.nav; });
      $('.scr .top span', rig).textContent = k.nav;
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
    kinds.forEach(function (b) { b.onclick = function () { started = true; kind = picked = b.dataset.kind; kinds.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); paint(); step(1, true); }; });
    var was = 0; biz.addEventListener('input', function () { started = true; paint(); if (+rig.dataset.step < 2 || list.classList.contains('run')) step(2); if (!was++ && window.slTrack) slTrack('tried_a_name'); });
    // scrolling moves it from brief to launch, until someone takes over
    window.SLhold = function (p) { if (started) return; var n = Math.min(3, Math.floor(p * 4)); if (n !== +rig.dataset.step) step(n); list.style.setProperty('--f', clamp(p * 4 - n, 0, 1).toFixed(3)); };
    var KINDS = { cafe: 'café', trade: 'trade', shop: 'shop', other: 'something else' };
    // whatever they typed goes along with the longer form too
    window.SLpreview = function () { var n = biz.value.trim(); return n ? 'Business name: ' + n + (picked ? ' (' + KINDS[picked] + ')' : '') : undefined; };
    // the real thing: this goes to the same inbox as the form at the foot of the page
    var form = $('#quick'), mail = $('#q-email'), note = $('#q-note'), plain = note.innerHTML, btn = $('[type=submit]', form);
    var say = function (t, e) { note.classList.toggle('bad', !!t && !!e); if (t) note.textContent = t; else note.innerHTML = plain; [biz, mail].forEach(function (x) { if (x === e) x.setAttribute('aria-invalid', 'true'); else x.removeAttribute('aria-invalid'); }); if (e) e.focus(); };
    [biz, mail].forEach(function (x) { x.addEventListener('input', function () { if (x.getAttribute('aria-invalid')) say(''); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); if (btn.disabled) return;
      if (!biz.value.trim()) return say('Please add your business name.', biz);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail.value.trim())) return say('Please add an email like name@example.com.', mail);
      started = true; $('#q-details').value = 'From "See it before you pay". Business: ' + biz.value.trim() + '. What they do: ' + (picked ? KINDS[picked] : 'not chosen') + '.';
      btn.disabled = true; say('Sending\u2026');
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() }).then(function (a) {
        if (!a.ok) throw 0; if (window.slTrack) slTrack('quick_enquiry_sent');
        $('#q-to').textContent = mail.value.trim(); form.hidden = true; $('#q-sent').hidden = false; $('#q-sent').focus({ preventScroll: true }); step(3);
      }).catch(function () { say("That didn't send. Please try again, or email ben@seamlinestudios.co.uk."); note.classList.add('bad'); }).then(function () { btn.disabled = false; });
    });
    paint(); if (document.fonts) Promise.all(['cafe', 'trade', 'shop'].map(function (k) { return document.fonts.load('100px ' + K[k].f); })).then(paint).catch(function () { });
    if (!go || !reel.classList.contains('on')) { step(3); started = true; }
  })();


  /* ---------- the advert: plays quietly while it's on screen; the button starts it again with sound ---------- */
  var ad = $('#advert'), snd = $('#sound');
  if (ad) {
    var loud = false, still = calm;
    // the first seconds are black and white, a build-up that needs the sound. Playing quietly, it starts where the colour does, and comes back to there
    var FROM = 9.3, quiet = function () { if (!loud && ad.currentTime < FROM - 0.3) ad.currentTime = FROM; };
    ad.loop = false; ad.addEventListener('loadedmetadata', quiet); ad.addEventListener('ended', function () { ad.currentTime = loud ? 0 : FROM; ad.play(); });
    // plays itself while it's on screen. If a phone's saving power or a browser says no, it tries again at the next touch, and tapping the picture always works
    var seen = false, start = function () { if (!seen || still || !ad.paused) return; ad.preload = 'auto'; var p = ad.play(); if (p) p.catch(function () { }); };
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) start(); else ad.pause(); }, { threshold: 0.2 }).observe(ad); else { seen = true; start(); }
    ['touchend', 'pointerup', 'keyup'].forEach(function (n) { addEventListener(n, function () { setTimeout(start, 0); }, { passive: true }); }); ad.addEventListener('canplay', start); document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
    ad.style.cursor = 'pointer'; ad.addEventListener('click', function () { if (ad.paused) { still = false; seen = true; ad.play(); } else { still = true; ad.pause(); } });
    var PARTS = [['Product films', 12.3], ['Explainers', 17], ['Website demos', 19.3], ['Social adverts', 22], ['Review videos', 24.5], ['Launches', 26.9], ['Screens and signs', 29.6], ['Logo reveals', 32.4]], parts = $('.parts');
    PARTS.forEach(function (a) { var b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; b.onclick = function () { still = false; ad.currentTime = a[1]; ad.play(); var r = $('.reel').getBoundingClientRect(); if (r.top < -r.height * 0.25 || r.bottom > innerHeight + r.height * 0.25) travel(scrollY + r.top - Math.max(64, (innerHeight - r.height) / 2)); }; parts.appendChild(b); });
    ad.addEventListener('timeupdate', function () { var t = ad.currentTime, on = -1; PARTS.forEach(function (a, i) { if (t >= a[1]) on = i; }); if (t > 36) on = -1; $$('button', parts).forEach(function (b, i) { b.classList.toggle('on', i === on); }); });
    snd.onclick = function () { loud = !loud; still = false; ad.muted = !loud; if (loud) ad.currentTime = 0; else quiet(); ad.play(); snd.textContent = loud ? 'Turn sound off' : 'Play with sound'; if (loud && window.slTrack) slTrack('advert_played'); };
    // the film fills the opening behind the logo, silently. The button opens the whole thing with sound, and the showcase stays where it is
    var fb = $('#film-b'), pl = $('#player'), tf = $('#top-f'); if (fb && pl && pl.showModal) {
      var peek = $('video', tf), slow = navigator.connection && (navigator.connection.saveData || /2g|3g/.test(navigator.connection.effectiveType || '')), near = scrollY < innerHeight;
      var play = function () { if (peek.src && !pl.open && near && !document.hidden) { var p = peek.play(); if (p) p.catch(function () { }); } else peek.pause(); };
      fb.hidden = false; peek.addEventListener('playing', function () { tf.classList.add('in'); }, { once: true });
      // it comes up when the stage light would, once the page itself has loaded. Slow connections and people who prefer less movement keep the plain stage
      if (!calm && !slow) { var rollFilm = function () { setTimeout(function () { peek.src = phone ? '/video/top-film-phone.mp4' : peek.canPlayType('video/mp4; codecs="av01.0.08M.10"') === 'probably' ? '/video/top-film-av1.mp4' : '/video/top-film.mp4'; play(); }, Math.max(0, 900 - performance.now())); }; if (document.readyState === 'complete') rollFilm(); else addEventListener('load', rollFilm); }
      addEventListener('scroll', function () { var n = scrollY < innerHeight; if (n !== near) { near = n; play(); } }, { passive: true }); document.addEventListener('visibilitychange', play); addEventListener('touchend', function () { if (near && peek.paused) play(); }, { passive: true });
      fb.onclick = function () { var v = document.createElement('video'); v.controls = true; v.playsInline = true; v.poster = ad.poster; v.innerHTML = ad.innerHTML; pl.appendChild(v); pl.showModal(); document.documentElement.style.overflow = 'hidden'; if (glide) glide.stop(); play(); v.play().catch(function () { }); v.onended = function () { pl.close(); }; if (window.slTrack) slTrack('film_opened'); };
      pl.addEventListener('click', function (e) { if (e.target === pl || e.target.closest('.menu-x')) pl.close(); });
      pl.addEventListener('close', function () { var v = $('video', pl); if (v) { v.pause(); v.remove(); } document.documentElement.style.overflow = ''; if (glide) glide.start(); play(); fb.focus({ preventScroll: true }); });
    }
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
        .fromTo(ah, { y: 0 }, { y: function () { return -innerHeight * 0.5; }, duration: 0.5 }, 0.22).to(ah, { opacity: 0, duration: 0.22, onUpdate: function () { soft(ah, (1 - ah.style.opacity) * 14); } }, 0.34)
        .fromTo('.reel', { scale: 0.62, y: function () { return ah.offsetTop + ah.offsetHeight + innerHeight * 0.045 + RH() * 0.31 - innerHeight / 2; }, borderRadius: 40 }, { scale: 1, y: 0, borderRadius: 0, duration: 0.55, ease: 'power1.inOut' }, 0.2)
        .to('.reel', { scale: back, y: function () { return 64 + room() / 2 - innerHeight / 2; }, borderRadius: 30, duration: 0.3, ease: 'power1.inOut' }, 0.9).fromTo(aft, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power1.out' }, 1.02).to({}, { duration: 0.1 }, 1.22);
    }
    // whatever the advert is showing spills into the room, and its file is fetched a little before it's needed
    if (window.IntersectionObserver) new IntersectionObserver(function (e, me) {
      if (!e[0].isIntersecting) return; me.disconnect(); ad.preload = 'auto'; if (!window.SLsky || SLsky.weak) return;
      // its colours, four a second, worked out beforehand: reading them off the playing video would make the page stumble
      var COL = '22233344444444444444433322222222222222222211111111111111111111111111111111111111111111111111111111111111122211100000022322422433422412333422322411300211111122533633633633633634734623523523423433533511211411332643743743743843844954a55b32723634734844844844845845934924a35a35b46b44b35b44a45b45b55c67e53853853853753753753754765832744755855855855955955966a66b22522422422433623623622622756d56d001001012113124225225225225225236336236236225225225225225225225225225225225225225225225225225235225124001000111112112122122223223223223223223223223223223223223223112111000', at = function (i, n) { return parseInt(COL[clamp(i, 0, COL.length / 3 - 1) * 3 + n], 16) / 15 * 0.55; };
      setInterval(function () { var r = grow.getBoundingClientRect(); if (r.top > innerHeight * 0.8 || r.bottom < innerHeight * 0.3 || ad.readyState < 2) { SLsky.film = [0, 0, 0]; return; } var t = ad.currentTime * 4, i = Math.floor(t), k = t - i; SLsky.film = [0, 1, 2].map(function (n) { return at(i, n) * (1 - k) + at(i + 1, n) * k; }); }, 180);
    }, { rootMargin: '150% 0px' }).observe(grow);
    // their homepage never leaves: the screen from the offer glides across, straightens up and becomes the one they build on
    var pr = $('#pricing'), ys = $('.yours'), scr = $('.scr', ys), oScr = $('.scr', rigN), oView = 0, G = {}, flyOn = reel.classList.contains('on');
    // everything else eases in from the floor of the room and drifts back as it goes, tied to the scroll, so nothing pops and nothing is cut off
    var flow = [], spot = function (e) { var y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; };
    [['.pick>h2,.pick>.big,.pick>.region,.b-adds button,.b-free'], ['.worth'], ['.incl > div', 0.06], ['.incl ~ p'], ['.about > .lit', 0, 1], ['.two p', 0.05], ['.faq h2'], ['details'], ['.c-say > *'], ['.c-grid > div:last-child']].concat(phone ? [['.ads-h'], ['.parts'], ['.ads-w > *']] : []).forEach(function (a) { $$(a[0]).forEach(function (e, n) { flow.push({ e: e, w: (a[1] || 0) * (n % 3), out: a[2], pick: !!e.closest('.pick'), plain: e.tagName === 'BUTTON' || e.tagName === 'DETAILS', o: -1 }); }); });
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
        var gone = clamp((q - 0.04) / 0.1, 0, 1); rigN.style.translate = '0 ' + (q > 0 && gone < 1 ? y - G.s0 : 0).toFixed(1) + 'px'; rigN.style.opacity = ((1 - gone) * (rigN._o === undefined || q > 0 ? 1 : rigN._o)).toFixed(3);
        if (q > 0 || G.q > 0) { var t = 1 - clamp(q / 0.42, 0, 1); sayN.style.opacity = phone ? 1 : t; sayN.style.setProperty('--o', t); procN.style.opacity = t; } if (q === 0 && G.q > 0) { G.q = 0; if (window.SLdraw) SLdraw(); } G.q = q; G.e = e;
      }
      flow.forEach(function (f) {
        var top = f.y - y, i = f.out ? 1 : clamp((vh * (1.02 - f.w) - top) / (vh * 0.27), 0, 1), o = clamp((top + f.h - (f.pick && phone && G.H ? G.top + G.H + 10 : 58)) / (f.pick && phone ? 60 : Math.min(vh * 0.2, 150)), 0, 1); if (f.e.contains(document.activeElement)) i = o = 1; i = i * (2 - i); if (f.pick && !phone && G.q < 1) i = Math.min(i, clamp((G.e - 0.8) / 0.2, 0, 1));
        var v = Math.round(Math.min(i, o) * 100) / 100, d = Math.round((1 - i) * 74 + (1 - o) * 26); if (v === f.o && d === f.d) return; f.o = v; f.d = d; f.e.style.opacity = v === 1 ? '' : v; if (!f.plain) soft(f.e, (1 - v) * (phone ? 8 : 12)); f.e.style.translate = d ? '0 ' + d + 'px' : '';
      });
    };
    gauge(); gs.ticker.add(move); ST.addEventListener('refresh', function () { gauge(); move(true); }); if (window.ResizeObserver) { var rz; new ResizeObserver(function () { clearTimeout(rz); rz = setTimeout(function () { gauge(); move(true); }, 120); }).observe($('main')); }
    // the logo closes as you reach the end
    var last27 = $('#closing'), L, last = { f: 46 }, end = function () { if (L) L.frame(last.f); };
    ST.create({ trigger: '.foot', start: 'top 250%', once: true, onEnter: function () { (window.requestIdleCallback || setTimeout)(function () { L = film(last27, 'logo', FN); L.load(); end(); }); } });
    gs.to(last, { f: 0, ease: 'none', onUpdate: end, scrollTrigger: { trigger: '.close', start: 'top 92%', end: 'max', scrub: LAG } });
    addEventListener('load', function () { ST.refresh(); });
    // the first time a graphics card meets an effect it stops to prepare it. So while the logo is still sitting there, every effect
    // is run through once at next to no opacity, and nothing has to be prepared in the middle of a scroll
    if (!phone && reel.classList.contains('on')) {
      var rehearse = function () {
        removeEventListener('pointermove', rehearse); if (scrollY > 4 || !window.SLwarm || lite()) return;
        var box = document.createElement('main'), stop = false, q = SLwarm.steps.slice(), n = 0, end2 = function () { if (stop) return; stop = true; removeEventListener('scroll', end2); SLwarm.end(); box.remove(); };
        box.className = 'warm-box'; box.setAttribute('aria-hidden', 'true'); box.inert = true;
        ['#pricing', '#ads', '#about', '#faq', '#contact', '.foot'].forEach(function (k) { var e = $(k); if (!e) return; e = e.cloneNode(true); $$('video,canvas,script', e).forEach(function (v) { v.remove(); }); $$('[name]', e).forEach(function (v) { v.removeAttribute('name'); }); $$('[style]', e).forEach(function (v) { v.style.opacity = ''; v.style.filter = ''; v.style.translate = ''; v.style.visibility = ''; }); $$('h2,p,button', e).forEach(function (v, i) { if (i % 2 === 0) { v.style.opacity = 0.5; v.style.filter = 'blur(' + (2 + i % 12) + 'px)'; } });
          if (k === '#pricing') { e.classList.add('flying'); var c = $('.yours .scr', e); if (c) { c.style.transform = 'perspective(1500px) rotateY(-5deg) rotateX(1deg) scale(.7)'; c.style.clipPath = 'inset(0 0 10px 0 round 10px)'; } } box.appendChild(e); });
        addEventListener('scroll', end2, { passive: true }); var parts = [].slice.call(box.children), y = 0;
        // one thing at a time, so even this is never felt
        (function next() { if (stop) return; if (scrollY > 4) return end2(); if (n++ % 2) return requestAnimationFrame(next); if (q.length) { SLwarm.at(q.shift()); return requestAnimationFrame(next); }
          if (!box.parentNode) { SLwarm.end(); document.body.appendChild(box); parts.forEach(function (e) { e._h = e.offsetHeight; }); }
          var more = false; parts.forEach(function (e) { e.style.transform = 'translateY(' + -y + 'px)'; if (e._h - y > innerHeight) more = true; }); y += innerHeight * 0.8; if (more && y < innerHeight * 5) return requestAnimationFrame(next); setTimeout(end2, 60);
        })();
      };
      // it runs in the still moment between the logo fading in and the light coming on
      var moved = false, note = function () { moved = true; }; addEventListener('pointermove', note, { once: true, passive: true });
      var due = function () { setTimeout(function () { if (moved) rehearse(); else addEventListener('pointermove', rehearse, { passive: true }); }, Math.max(60, 1080 - performance.now())); }; if (document.readyState === 'complete') due(); else addEventListener('load', due);
    }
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
