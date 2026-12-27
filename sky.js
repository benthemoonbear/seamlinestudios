/* The room behind the page: haze, a wall, a floor and shafts of light that swing to whatever you're looking at.
   One small shader on one canvas. It draws at full size with less than one step of noise, so there are no bands and no grain to see. */
(function () {
  'use strict';
  var cv = document.getElementById('sky'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width:860px)').matches; if (!cv) return;
  var S = window.SLsky = { x: 0.66, y: 0.46, p: 0.6, a: 0, film: [0, 0, 0], poke: function () { } };
  // is there a graphics card to draw with? Asked on a spare canvas first. Without one, the same room is shown as pictures rendered from this very shader
  var opts = { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }, soft = /[?&]soft/.test(location.search), able = function (g) { if (!g) return false; var i = g.getExtension('WEBGL_debug_renderer_info'); return soft || !i || !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(g.getParameter(i.UNMASKED_RENDERER_WEBGL)); };
  if (soft) opts.failIfMajorPerformanceCaveat = false;
  var gl = null; try { var spare = !/[?&]flat/.test(location.search) && (window.OffscreenCanvas ? able(new OffscreenCanvas(1, 1).getContext('webgl', opts)) : true); if (spare) { gl = cv.getContext('webgl', opts); if (!able(gl)) gl = null; } } catch (e) { }
  if (!gl) S.weak = true;
  // a browser that owns up to having no graphics card gets the lighter page at once; one that only blocks 3D is timed while the logo opens, and keeps the full page if it's quick enough
  S.lite = false; var root = document.documentElement, lighten = function () { S.lite = true; root.classList.add('lite'); }, tm = 0, tn = 0, y0 = 0;
  if (!gl && !small) { try { var g2 = window.OffscreenCanvas && new OffscreenCanvas(1, 1).getContext('webgl'); if (g2 && !able(g2)) lighten(); } catch (e) { } }
  var V = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', F = [
    'precision highp float;uniform vec2 r,q;uniform float t,p,s;uniform vec3 f;',
    'float h(float n){return fract(sin(n*127.1)*43758.5453);}float n1(float x){float i=floor(x),u=fract(x);u=u*u*(3.-2.*u);return mix(h(i),h(i+1.),u);}',
    // a shaft: how near this point is to the line from the lamp to where it's aimed, with streaks fanning out from the lamp
    'float shaft(vec2 u,vec2 l,vec2 to,float w,float k){vec2 d=normalize(to-l),e=u-l;float al=dot(e,d);if(al<=0.)return 0.;float ac=abs(e.x*d.y-e.y*d.x)/al;',
    'float g=(e.x*d.y-e.y*d.x)/al;float st=.72+.28*n1(g*15.+k+t*.05)*n1(g*34.-k*2.-t*.035)*2.2;float c=smoothstep(w,0.,ac);return c*c*st*exp(-al*.72)*smoothstep(0.,.25,al);}',
    'void main(){vec2 u=gl_FragCoord.xy/r;u.y=1.-u.y;float as=r.x/r.y;vec2 v=vec2(u.x*as,u.y),m=vec2(q.x*as,q.y);',
    'float fl=.76;vec3 ink=vec3(.02,.024,.045),c=ink;',
    // the wall, lit round the aim, and falling away towards the corners
    'vec2 w=(v-m)*vec2(.78,1.);float d=dot(w,w);c+=vec3(.105,.142,.29)*p*exp(-d*2.5)+vec3(.036,.05,.112)*p*exp(-d*.62);',
    // three lamps high up, out of shot
    'float b=shaft(v,vec2(m.x-1.02-.14*s,-.5),vec2(m.x-.46,.86),.2,1.)*.8+shaft(v,vec2(m.x+.98+.12*s,-.5),vec2(m.x+.5,.86),.18,7.)*.75+shaft(v,vec2(m.x-.16+.1*s,-.62),vec2(m.x+.02,.86),.27,13.);',
    'c+=vec3(.25,.32,.6)*b*p;',
    // the floor catches the pool of light and meets the wall in a soft line
    'float o=smoothstep(fl-.035,fl+.05,u.y),dp=(u.y-fl)/(1.-fl);vec2 g=vec2((v.x-m.x)*(1.15-.5*dp),(u.y-fl-.085)*7.);float pool=exp(-dot(g,g)*1.25);vec2 g2=vec2((v.x-m.x-.5)*2.6,(u.y-fl-.1)*13.),g3=vec2((v.x-m.x+.46)*2.4,(u.y-fl-.1)*13.);pool+=.6*exp(-dot(g2,g2)*2.)+.5*exp(-dot(g3,g3)*2.);',
    'c=mix(c,ink*.6+vec3(.014,.019,.043)*p*(1.-dp)+c*.12,o);c+=vec3(.2,.26,.5)*p*pool*o;',
    // a low light where the wall meets the floor
    'c+=vec3(.2,.26,.5)*exp(-abs(u.y-fl)*26.)*exp(-abs(v.x-m.x)*1.3)*p*.2;',
    // what the advert is showing spills into the room
    'c+=f*(exp(-d*1.4)*.34+pool*o*.3);',
    'c*=1.-.3*smoothstep(.35,1.1,abs(u.x-.5)*1.7);c=mix(vec3(.016,.019,.036),c,.79);',
    'float z=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));gl_FragColor=vec4(c+(z-.5)/255.,1.);}'].join('\n');
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; }
  var P, U = {}; if (gl) { P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, V)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { gl = null; S.weak = true; }
  if (gl) { gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'a'), 2, gl.FLOAT, false, 0, 0);
  ['r', 'q', 't', 'p', 's', 'f'].forEach(function (k) { U[k] = gl.getUniformLocation(P, k); }); } }
  // the pictures: one lit from the left, one from the middle, one from the right, melted together as the light swings
  // painted once at the screen's own size, and only painted again while the light is actually moving
  var pics = null, wall = null, wctx = null, step = '';
  function flat() {
    var name = 'room/' + (small && innerHeight > innerWidth ? 'tall-' : '');
    wall = document.createElement('canvas'); wall.id = 'sky'; wall.setAttribute('aria-hidden', 'true'); cv.replaceWith(wall); cv = wall; wctx = wall.getContext('2d', { alpha: false }); pics = {};
    ['m', 'l', 'r'].forEach(function (k) { var i = new Image(); i.onload = function () { (i.decode ? i.decode() : Promise.resolve()).then(function () { pics[k] = { i: i }; fit(k); step = ''; still = 0; if (k === 'm') { paint(0); document.documentElement.classList.add('lit'); } }).catch(function () { }); }; setTimeout(function () { i.src = (window.SLfilm && SLfilm[name + k]) || '/film/' + name + k + '.avif'; }, k === 'm' ? 0 : small ? 2600 : 700); });
  }
  function fit(k) { var p = pics[k]; if (!p || !wall.width) return; var c = document.createElement('canvas'), W = c.width = wall.width, H = c.height = wall.height, z = Math.max(W / p.i.naturalWidth, H / p.i.naturalHeight), w = p.i.naturalWidth * z, h = p.i.naturalHeight * z; c.getContext('2d', { alpha: false }).drawImage(p.i, (W - w) / 2, (H - h) / 2, w, h); p.c = c; }
  // where the light goes in each part of the page: across, down, strength
  var spots = [], own = [['#ads', 0.5, 0.52, 0.8], ['#pricing', 0.3, 0.42, 0.72], ['.incl', 0.62, 0.5, 0.5], ['#about', 0.72, 0.4, 0.85], ['#faq', 0.7, 0.45, 0.62], ['#contact', 0.3, 0.5, 0.8], ['.foot', 0.5, 0.42, 0.7]], stage = document.querySelector('#film');
  function measure() {
    var k = Math.min(1, small ? 1 : devicePixelRatio || 1) * scale; if (gl) { cv.width = Math.round(cv.clientWidth * k); cv.height = Math.round(cv.clientHeight * k); gl.viewport(0, 0, cv.width, cv.height); } else if (wall && (wall.width !== wall.clientWidth || wall.height !== wall.clientHeight)) { wall.width = wall.clientWidth; wall.height = wall.clientHeight; for (var n in pics) fit(n); step = ''; }
    spots = own.map(function (o) { var e = document.querySelector(o[0]); return e && { y: e.getBoundingClientRect().top + scrollY - innerHeight * 0.35, v: small ? [0.5 + (o[1] - 0.5) * 0.5, o[2], o[3]] : o.slice(1) }; }).filter(Boolean);
  }
  var scale = 1, now = [0.66, 0.46, 0.5, 0], film = [0, 0, 0], on = false, last = 0, slow = 0, seen = 0, still = 0;
  function aim() {
    var y = scrollY, i = -1; if (stage && y < stage.offsetTop + stage.offsetHeight - innerHeight * 1.05) return [S.x, S.y, S.p, S.a];
    while (i + 1 < spots.length && spots[i + 1].y <= y) i++;
    var a = i < 0 ? { y: stage.offsetTop + stage.offsetHeight - innerHeight, v: [S.x, S.y, S.p] } : spots[i], b = spots[i + 1], len = b ? Math.min(innerHeight * 0.9, b.y - a.y) : 1, k = b ? Math.max(0, Math.min(1, (y - (b.y - len)) / len)) : 0; k = k * k * (3 - 2 * k);
    return [0, 1, 2].map(function (n) { return b ? a.v[n] + (b.v[n] - a.v[n]) * k : a.v[n]; }).concat(Math.sin(k * Math.PI));
  }
  // the room starts dark. Once the logo has faded in, the stage light comes on: quickly at first, then settling. Scrolling brings it straight up
  var lamp = calm || scrollY > 4 ? 1 : 0, struck = 0;
  function light(t) { if (lamp === 1) return; if (!struck) { if (scrollY > 4) struck = t - 260; else if (t > 1750 && (gl || (pics && pics.m))) struck = t; else return; } lamp = 1 - Math.exp(-(t - struck) / 420); if (lamp > 0.995) lamp = 1; }
  function frame(t) {
    if (!on) return; requestAnimationFrame(frame); if (document.hidden || t - last < (still > 40 && gl ? 45 : 5)) return;
    var dt = t - last; last = t; if (!S.lite && !small && stage && scrollY > 4 && scrollY < stage.offsetTop + stage.offsetHeight && dt < 250 && Math.abs(scrollY - y0) > 1) { tm = tm * 0.95 + (dt > 22 ? 1 : 0) * 0.05; if (++tn > (gl ? 45 : 16) && tm > (gl ? 0.6 : 0.42)) lighten(); } y0 = scrollY; var g = aim(), mv = 0; for (var n = 0; n < 4; n++) { var dd = (g[n] - now[n]) * Math.min(1, dt / 190); now[n] += dd; mv += Math.abs(dd); }
    for (n = 0; n < 3; n++) { dd = (S.film[n] - film[n]) * Math.min(1, dt / 260); film[n] += dd; mv += Math.abs(dd); }
    light(t); still = mv < 0.0006 && lamp === 1 ? still + 1 : 0; if (still > 40 && (small || calm || !gl)) return; // phones rest when the page does
    paint(t); if (gl && ++seen > 40 && dt < 70) { slow += (dt - slow) * 0.05; if (slow > 30 && still < 40 && scale > 0.6) { scale *= 0.7; slow = 16; seen = 0; measure(); paint(t); } }
  }
  function paint(t) { if (!gl) {
      if (!pics || !pics.m || !pics.m.c) return; var x = Math.max(-1, Math.min(1, (now[0] - 0.5) / 0.2)), o = pics[x < 0 ? 'l' : 'r'], q = Math.round(Math.abs(x) * 24) / 24, dk = Math.max(0, (0.95 - now[2]) * 0.75), dk = Math.round((1 - (1 - dk) * lamp) * 60) / 60, id = [x < 0, q, dk, cv.width, cv.height, !!o].join(); if (id === step) return; step = id;
      wctx.globalAlpha = 1; if (!(q === 1 && o)) wctx.drawImage(pics.m.c, 0, 0); if (q && o && o.c) { wctx.globalAlpha = q; wctx.drawImage(o.c, 0, 0); } if (dk) { wctx.globalAlpha = dk; wctx.fillStyle = '#06070d'; wctx.fillRect(0, 0, cv.width, cv.height); } return;
    } gl.uniform2f(U.r, cv.width, cv.height); gl.uniform2f(U.q, now[0], now[1]); gl.uniform1f(U.t, calm ? 0 : t / 1000); gl.uniform1f(U.p, now[2] * lamp); gl.uniform1f(U.s, now[3]); gl.uniform3f(U.f, film[0], film[1], film[2]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  S.measure = measure;
  var start = function () { if (on) return; on = true; if (!gl) flat(); measure(); now = aim(); paint(0); if (gl) document.documentElement.classList.add('lit'); requestAnimationFrame(frame); };
  var w = innerWidth; addEventListener('resize', function () { if (small && innerWidth === w) return; w = innerWidth; measure(); if (on) paint(performance.now()); still = 0; }); addEventListener('load', function () { setTimeout(function () { if (on) { measure(); paint(performance.now()); } }, 1500); });
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); on = false; document.documentElement.classList.remove('lit'); });
  if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', function () { setTimeout(start, 300); });
  addEventListener('scroll', function () { if (scrollY > 4) start(); }, { once: true, passive: true });
})();
