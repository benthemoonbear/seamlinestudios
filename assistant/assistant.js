/* Seamline assistant. Runs in the visitor's browser: no server and no running cost.
   Prices and wording live in data.js. Three layers of understanding:
   1. fuzzy matching on example questions (instant, English and Spanish)
   2. a small language model, fetched only when layer 1 is unsure and the connection is good
   3. the browser's own translator, where it exists, for other languages */
(function () {
  'use strict';
  var D = window.SEAMLINE; if (!D || window.SeamlineAssistant) return;
  var A = D.answers, BY = {}; A.forEach(function (a) { BY[a.id] = a; });

  /* ---------- understanding ---------- */
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
  var STOP = {}; 'a an the i im me my we our you your is are am be been do does did can could would will should to of for in on at it its this that these and or with have has had get got there so just please about what whats how who when where which why any some if el la los las un una unos de del en y o que es son mi tu su con para por se me te lo al hay si como cual cuando quien donde necesito quiero necesitas quieres need want'.split(' ').forEach(function (w) { STOP[w] = 1; });
  function feats(s) {
    var f = {}, ws = norm(s).split(' '), prev = '';
    ws.forEach(function (w) {
      if (!w) return;
      var stop = STOP[w], g = '^' + w + '$';
      f['w:' + w] = (f['w:' + w] || 0) + (stop ? 0.35 : 1.6);
      if (prev) f['b:' + prev + ' ' + w] = 0.8;
      if (!stop) for (var i = 0; i + 3 <= g.length; i++) { var t = 't:' + g.substr(i, 3); f[t] = (f[t] || 0) + 0.55; }
      prev = w;
    });
    return f;
  }
  var DF = {}, EX = [];
  A.forEach(function (a) { a.ask.concat(a.label).forEach(function (q) { var f = feats(q); EX.push({ id: a.id, q: q, f: f }); for (var k in f) DF[k] = (DF[k] || 0) + 1; }); });
  function weigh(f, known) { var n = 0, o = {}; for (var k in f) { if (known && !DF[k] && k[0] !== 'w') continue; var v = f[k] * Math.log(1 + EX.length / (1 + (DF[k] || 0))); o[k] = v; n += v * v; } return { v: o, n: Math.sqrt(n) || 1 }; }
  EX.forEach(function (e) { e.w = weigh(e.f); });
  function rank(text) {
    var q = weigh(feats(text), true), best = {};
    EX.forEach(function (e) { var d = 0; for (var k in q.v) if (e.w.v[k]) d += q.v[k] * e.w.v[k]; d /= q.n * e.w.n; if (d > (best[e.id] || 0)) best[e.id] = d; });
    return sorted(best);
  }
  function sorted(o) { return Object.keys(o).map(function (id) { return { id: id, s: o[id] }; }).sort(function (a, b) { return b.s - a.s; }); }

  // Layer 2: MiniLM, about 23 MB, cached by the browser after the first use
  var model = null, vecs = null;
  function modelAllowed() { var c = navigator.connection; return !(c && (c.saveData || (c.effectiveType && c.effectiveType !== '4g'))) && !(navigator.deviceMemory && navigator.deviceMemory < 4); }
  // it runs in a worker, so the page never freezes while it loads or thinks
  var WORKER = "import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.0';" +
    "let pipe, o = { pooling: 'mean', normalize: true };" +
    "onmessage = async e => { const m = e.data; try { if (!pipe) pipe = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2', { dtype: 'q8' });" +
    "postMessage({ id: m.id, out: (await pipe(m.texts, o)).tolist() }); } catch (x) { postMessage({ id: m.id, err: String(x) }); } };";
  var brain = null, calls = {}, nth = 0;
  function embed(texts) {
    return new Promise(function (ok, no) {
      if (!brain) {
        brain = new Worker(URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' })), { type: 'module' });
        brain.onmessage = function (e) { var c = calls[e.data.id]; delete calls[e.data.id]; if (c) e.data.err ? c[1](e.data.err) : c[0](e.data.out); };
        brain.onerror = function (e) { if (e.preventDefault) e.preventDefault(); for (var k in calls) calls[k][1]('worker'); calls = {}; brain = null; };
      }
      calls[++nth] = [ok, no]; brain.postMessage({ id: nth, texts: texts });
    });
  }
  function loadModel() {
    if (model) return model;
    model = embed(EX.map(function (e) { return e.q; })).then(function (out) { vecs = out; });
    model.catch(function () { model = null; });
    return model;
  }
  function deepRank(text) {
    return loadModel().then(function () { return embed([text]); }).then(function (out) {
      var q = out[0], best = {};
      EX.forEach(function (e, i) { var d = 0; for (var j = 0; j < q.length; j++) d += q[j] * vecs[i][j]; if (d > (best[e.id] || 0)) best[e.id] = d; });
      return sorted(best);
    });
  }
  function within(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(function () { r(null); }, ms); })]).catch(function () { return null; }); }

  var MARKS = { es: 'el la los las que como cuanto cuesta puedo una un para con quiero necesito tienes hola gracias por pagina mi tu es haces donde trabajas', en: 'the is are do does how much what can you my for a an with i need want hello thanks website work will of to' };
  function guess(text) {
    var ws = norm(text).split(' '), sc = { en: 0, es: 0 };
    for (var l in MARKS) { var set = ' ' + MARKS[l] + ' '; ws.forEach(function (w) { if (set.indexOf(' ' + w + ' ') >= 0) sc[l]++; }); }
    if (/[¿¡ñ]/.test(text)) sc.es += 2;
    return sc.es > sc.en ? 'es' : sc.en > sc.es ? 'en' : null;
  }

  /* ---------- state ---------- */
  var lang = /^es\b/i.test(navigator.language || '') ? 'es' : 'en', foreign = null, flow = null, last = '', lastId = null, started = false, turn = 0;
  function T() { return D.ui[lang]; }
  function region() { var s = document.querySelector('[data-region-switch]'); return s && s.dataset.active === 'us' ? 'us' : 'uk'; }
  function P() { return D.prices[region()]; }
  function money(n) { return P().cur + n.toLocaleString('en-GB'); }
  function fill(s) { var p = P(); return s.replace(/\{(\w+)\}/g, function (m, k) { return k === 'tld' ? p.tld : p[k] != null ? money(p[k]) : m; }); }
  function setUS() { var b = document.querySelector('[data-region-switch] [data-region="us"]'); if (b) b.click(); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

  /* ---------- interface ---------- */
  var ic = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var I = {
    chat: ic('<path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5z"/>'),
    quote: ic('<path d="M12 3v18M16.5 7.5C16 6 14.300 5.200 12 5.200c-2.700 0-4.500 1.300-4.500 3.200 0 4.600 9.300 2.200 9.300 6.900 0 2.100-2 3.500-4.800 3.500-2.600 0-4.400-1.100-4.900-2.900"/>'),
    check: ic('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500M8.500 11l2 2 3.200-3.500"/>'),
    ask: ic('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.600 2.200c-.8.4-1.100.9-1.100 1.800M12 16.800v.1"/>'),
    ben: ic('<path d="m21 3-9.500 18-2.500-7.500L2 11z"/><path d="M21 3 9 13.500"/>'),
    x: ic('<path d="M6 6l12 12M18 6 6 18"/>'), go: ic('<path d="M5 12h13M13 6l6 6-6 6"/>')
  };
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/assistant/assistant.css'; document.head.appendChild(css);
  var root = document.createElement('div'); root.className = 'sa'; root.hidden = true;
  css.onload = function () { root.hidden = false; };
  root.innerHTML = '<button type="button" class="sa-launch" aria-expanded="false" aria-controls="sa-panel">' + I.chat + '<span></span></button>' +
    '<div class="sa-panel" id="sa-panel" role="dialog" aria-labelledby="sa-title"><div class="sa-head"><svg class="mk" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="11" fill="#F2F3F5"/><path d="M0 17C8 12 13 12 17 17s9 5 17 0v6a11 11 0 0 1-11 11H11A11 11 0 0 1 0 23z" fill="#5B74F0"/></svg><div><b id="sa-title"></b><span></span></div><button type="button">' + I.x + '</button></div>' +
    '<div class="sa-log" role="log" aria-live="polite" tabindex="0"></div><form class="sa-form" novalidate><label class="sa-sr" for="sa-in"></label><input id="sa-in" maxlength="600" autocomplete="off" enterkeyhint="send"><button type="submit" disabled>' + I.go + '</button></form><p class="sa-foot"></p></div>';
  document.body.appendChild(root);
  var $ = function (s) { return root.querySelector(s); };
  var launch = $('.sa-launch'), panel = $('.sa-panel'), log = $('.sa-log'), form = $('.sa-form'), input = $('#sa-in'), sendB = form.querySelector('button'), closeB = $('.sa-head button');
  function labels() {
    var t = T(); launch.querySelector('span').textContent = t.open; $('#sa-title').textContent = t.title; $('.sa-head span').textContent = t.status;
    input.placeholder = t.ph; $('.sa-form label').textContent = t.tAsk; $('.sa-foot').textContent = t.foot; closeB.setAttribute('aria-label', t.close); sendB.setAttribute('aria-label', t.send); panel.lang = lang; launch.lang = lang;
  }
  function put(el, top) { log.appendChild(el); requestAnimationFrame(function () { log.scrollTo({ top: top ? el.offsetTop - log.offsetTop - 12 : log.scrollHeight, behavior: 'smooth' }); }); return el; }
  function el(cls, html) { var d = document.createElement('div'); d.className = cls; d.innerHTML = html || ''; return d; }
  function me(text) { var d = el('sa-m sa-me'); d.textContent = text; put(d); }
  function bot(html) {
    var d = el('sa-m sa-bot', html); put(d);
    if (foreign) translate(d, foreign);
    return d;
  }
  function btn(text, fn, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = 'sa-chip' + (cls ? ' ' + cls : ''); b.textContent = text; b.onclick = function () { fn(b); }; return b; }
  function chips(list) { var c = el('sa-chips'); list.forEach(function (x) { if (x) c.appendChild(btn(x[0], x[1], x[2])); }); if (c.children.length) put(c); return c; }
  function think(ms, fn) {
    var my = ++turn, d = put(el('sa-m sa-bot sa-dots', '<i></i><i></i><i></i>'));
    setTimeout(function () { d.remove(); if (my === turn) fn(); }, ms);
  }
  // A tapped option is echoed as the visitor's message and its group retires, so old choices can't be pressed twice
  function pick(b, fn) { var g = b.closest('.sa-chips,.sa-tools'); if (g) g.remove(); me(b.dataset.say || b.textContent); fn(); }

  function translate(node, to) {
    if (!('Translator' in self)) return;
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), ns = [], n; while ((n = walker.nextNode())) ns.push(n);
    self.Translator.create({ sourceLanguage: 'en', targetLanguage: to }).then(function (t) {
      return Promise.all(ns.map(function (x) { return x.data.trim() ? t.translate(x.data).then(function (r) { x.data = (/^\s/.test(x.data) ? ' ' : '') + r.trim() + (/\s$/.test(x.data) ? ' ' : ''); }) : 0; }));
    }).then(function () { node.lang = to; }).catch(function () {});
  }

  /* ---------- actions ---------- */
  function next(ids) {
    var t = T(), map = {
      '#quote': [t.tQuote, function (b) { pick(b, startQuote); }, 'cta'], '#check': [t.tCheck, function (b) { pick(b, startCheck); }], '#ben': [t.tBen, function (b) { pick(b, function () { startLead(''); }); }],
      '#mock': [t.mock, function (b) { pick(b, function () { startLead('Free homepage mock-up, please.', 'A free homepage mock-up'); }); }, 'cta'],
      '#us': region() === 'us' ? null : ['USD $', function (b) { pick(b, function () { setUS(); think(350, function () { bot(t.usd); reply(BY.price); }); }); }]
    };
    chips(ids.map(function (id) { return map[id] !== undefined ? map[id] : [BY[id].label[lang === 'es' ? 1 : 0], function (b) { pick(b, function () { think(450, function () { reply(BY[id]); }); }); }]; }));
  }
  function reply(a) { lastId = a.id; bot(fill(a.a[lang === 'es' ? 1 : 0])); next(a.next); }

  function home() {
    var t = T(); bot(t.hello);
    var g = el('sa-tools');
    [['quote', t.tQuote, t.dQuote, startQuote], ['check', t.tCheck, t.dCheck, startCheck], ['ask', t.tAsk, t.dAsk, function () { think(300, function () { bot(t.askAway); next(['price', 'time', 'where', 'template']); input.focus(); }); }], ['ben', t.tBen, t.dBen, function () { startLead(''); }]].forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sa-tool'; b.dataset.say = x[1]; b.innerHTML = I[x[0]] + '<b>' + x[1] + '</b><span>' + x[2] + '</span>'; b.onclick = function () { pick(b, x[3]); }; g.appendChild(b);
    });
    put(g);
  }

  // starting something new retires every leftover option, so an old conversation can't answer a new one
  function fresh() { turn++; log.querySelectorAll('.sa-chips,.sa-tools').forEach(function (x) { x.remove(); }); }
  function count(n) { if (window.slTrack) slTrack(n); }

  /* quote */
  function startQuote(pre) {
    fresh();
    pre = pre && !pre.type && !pre.pages ? {} : pre || {}; var t = T(); flow = { name: 'quote', type: pre.type, pages: pre.pages || 0, x: {} };
    if (flow.pages) return think(400, askExtras);
    if (flow.type) return think(400, askPages);
    think(400, function () {
      bot(t.q1);
      chips([['landing', t.oLanding], ['biz', t.oBiz], ['shop', t.oShop], ['unsure', t.oUnsure]].map(function (o) { return [o[1], function (b) { pick(b, function () { flow.type = o[0]; if (o[0] === 'landing') { flow.pages = 1; think(350, askExtras); } else if (o[0] === 'unsure') { flow.pages = 3; think(350, askExtras); } else think(350, askPages); }); }]; }));
    });
  }
  function askPages() { bot(T().q2); chips([2, 3, 5, 8, 12].map(function (n) { return [String(n), function (b) { pick(b, function () { flow.pages = n; think(350, askExtras); }); }]; })); }
  function askExtras() {
    var t = T(); bot(t.q3); var g = el('sa-chips');
    [['shop', t.xShop], ['blog', t.xBlog], ['logo', t.xLogo], ['book', t.xBook]].forEach(function (x) {
      if (x[0] === 'shop' && flow.type === 'shop') return;
      var b = btn(x[1], function () { flow.x[x[0]] = !flow.x[x[0]]; b.setAttribute('aria-pressed', !!flow.x[x[0]]); }); b.setAttribute('aria-pressed', 'false'); g.appendChild(b);
    });
    var names = { shop: t.xShop, blog: t.xBlog, logo: t.xLogo, book: t.xBook };
    g.appendChild(btn(t.done, function (b) { var on = Object.keys(flow.x).filter(function (k) { return flow.x[k]; }); b.dataset.say = on.length ? on.map(function (k) { return names[k]; }).join(', ') : t.done; pick(b, function () { think(600, showQuote); }); }, 'cta'));
    put(g);
  }
  function quote(f) {
    var p = P(), t = T(), extra = Math.max(0, f.pages - 1), rows = [[t.lLanding, p.landing]];
    if (extra) rows.push([t.lPages(extra), extra * p.page]);
    if (f.type === 'shop' || f.x.shop) rows.push([t.lShop, p.shop]);
    if (f.x.blog) rows.push([t.lBlog, p.blog]);
    if (f.x.logo) rows.push([t.lLogo, p.logo]);
    if (f.x.book) rows.push([t.lBook, 0]);
    return { rows: rows, total: rows.reduce(function (s, r) { return s + r[1]; }, 0) };
  }
  function showQuote() {
    count('quote_request'); var t = T(), p = P(), q = quote(flow), unsure = flow.type === 'unsure'; flow = null;
    var c = el('sa-card', '<h4>' + t.est + '</h4><dl>' + q.rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + (r[1] ? money(r[1]) : t.incl) + '</dd>'; }).join('') + '</dl><div class="sa-total"><span>' + t.total + '</span><strong>' + money(q.total) + '</strong></div><p>' + t.hostLine(money(p.mo), money(p.yr)) + ' ' + (unsure ? t.unsureNote + ' ' : '') + t.estNote + '</p>');
    put(c); if (foreign) translate(c, foreign);
    var note = 'Instant quote: ' + money(q.total) + ' (' + q.rows.map(function (r) { return r[0] + ' ' + (r[1] ? money(r[1]) : t.incl); }).join(', ') + ')';
    chips([[t.sendQuote, function (b) { pick(b, function () { startLead(note, 'A new website'); }); }, 'cta'], [t.restart, function (b) { pick(b, function () { startQuote(); }); }]]);
  }

  /* message to Ben, through the site's own Netlify form */
  function startLead(note, kind) { fresh(); var k = kind || 'Not sure yet'; flow = { name: 'lead', step: 'name', note: note || '', kind: kind || 'Not sure yet' }; think(400, function () { bot(T().name); if (window.SLform) chips([[T().form, function (b) { b.closest('.sa-chips').remove(); flow = null; close(true); SLform(k, note || ''); var c = document.getElementById('contact'); c.scrollIntoView(); setTimeout(function () { document.getElementById('f-name').focus({ preventScroll: true }); }, 350); }]]); input.focus(); }); }
  function leadStep(v) {
    var t = T(), f = flow;
    if (f.step === 'name') { f.who = v.replace(/^(my name is|i'?m|it'?s|me llamo|soy)\s+/i, '').slice(0, 80); f.step = 'email'; return think(350, function () { bot(t.email(esc(f.who.split(' ')[0]))); }); }
    if (f.step === 'email') { var m = v.match(/[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}/i); if (!m) return think(300, function () { bot(t.bademail); }); f.email = m[0]; f.step = 'biz'; return think(350, function () { bot(t.biz); chips([[t.skip, function (b) { pick(b, function () { confirmLead(); }); }]]); }); }
    if (f.step === 'biz') { f.biz = v; confirmLead(); }
  }
  function confirmLead() {
    var t = T(), f = flow; f.step = 'confirm'; f.msg = [f.biz, f.note].filter(Boolean).join('\n\n') || '-';
    think(400, function () {
      bot(t.review);
      put(el('sa-card', '<dl class="stack"><dt>' + t.fName + '</dt><dd>' + esc(f.who) + '</dd><dt>' + t.fEmail + '</dt><dd>' + esc(f.email) + '</dd><dt>' + t.fMsg + '</dt><dd>' + esc(f.msg).replace(/\n/g, '<br>') + '</dd></dl>'));
      chips([[t.yesSend, function (b) { pick(b, function () { sendLead(f); }); }, 'cta'], [t.cancel, function (b) { pick(b, cancel); }]]);
    });
  }
  function cancel() { flow = null; think(300, function () { bot(T().cancelled); next(['#quote', 'price', 'process']); }); }
  function sendLead(f) {
    var t = T(); flow = null; turn++; var d = put(el('sa-m sa-bot', t.sending));
    var body = new URLSearchParams({ 'form-name': 'enquiry', name: f.who, email: f.email, project: f.kind, message: f.msg + '\n\n(Sent from the website assistant, prices shown in ' + (region() === 'us' ? 'USD' : 'GBP') + ')', company: '' });
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() }).then(function (r) { if (!r.ok) throw 0; d.remove(); count('enquiry_sent'); bot(t.sent); next(['process', 'work']); })
      .catch(function () { d.remove(); bot(t.fail + ' <a href="mailto:ben@seamlinestudios.co.uk?subject=' + encodeURIComponent('Website enquiry from ' + f.who) + '&amp;body=' + encodeURIComponent(f.msg) + '">' + t.mail + '</a>'); });
  }

  /* website check */
  function findUrl(v, strict) {
    var m = v.match(/(?:https?:\/\/)?(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?:\/\S*)?/i); if (!m || /@/.test(v)) return null;
    try { var u = new URL(/^https?:/i.test(m[0]) ? m[0] : 'https://' + m[0]); return u.href; } catch (e) { return null; }
  }
  function startCheck() { fresh(); flow = { name: 'check' }; think(400, function () { bot(T().url); input.focus(); }); }
  function check(url) {
    var t = T(), host = new URL(url).hostname; flow = null; count('website_check');
    function manual() { bot(t.manual); chips([[t.tBen, function (b) { pick(b, function () { startLead('Please take a look at my current website: ' + url, 'A redesign'); }); }, 'cta']]); }
    if (!D.pagespeedKey) return think(500, manual);
    turn++; var d = put(el('sa-m sa-bot', t.checking)), ab = new AbortController(), to = setTimeout(function () { ab.abort(); }, 60000);
    var api = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&category=performance&category=seo&category=accessibility&category=best-practices&key=' + encodeURIComponent(D.pagespeedKey) + '&url=' + encodeURIComponent(url);
    fetch(api, { signal: ab.signal }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      clearTimeout(to); d.remove(); var L = j.lighthouseResult, cs = ['performance', 'seo', 'accessibility', 'best-practices'].map(function (k) { return Math.round((L.categories[k].score || 0) * 100); });
      var bad = Object.keys(D.fixes).filter(function (k) { var a = L.audits[k]; return a && a.score !== null && a.score < 0.9; }).sort(function (a, b) { return L.audits[a].score - L.audits[b].score; }).slice(0, 4);
      var c = el('sa-card', '<h4>' + esc(host) + '</h4><div class="sa-rings">' + cs.map(function (s, i) { return '<div><div class="sa-ring" style="color:' + (s >= 90 ? '#1FA971' : s >= 50 ? '#D08700' : '#D64545') + '"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="24"/><circle cx="27" cy="27" r="24" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" data-s="' + s + '"/></svg>' + s + '</div>' + t.scores[i] + '</div>'; }).join('') + '</div>' + (bad.length ? '<b>' + t.fixes + '</b><ul>' + bad.map(function (k) { return '<li>' + D.fixes[k][lang === 'es' ? 1 : 0] + '</li>'; }).join('') + '</ul>' : '<b>' + t.clean + '</b>') + '<p>' + t.by + '</p>');
      put(c, true); setTimeout(function () { c.querySelectorAll('[data-s]').forEach(function (x) { x.style.strokeDashoffset = 100 - x.dataset.s; }); }, 80);
      chips([[t.mock, function (b) { pick(b, function () { startLead('Website check for ' + url + ': speed ' + cs[0] + ', SEO ' + cs[1] + ', accessibility ' + cs[2] + ', good practice ' + cs[3] + '.', 'A free homepage mock-up'); }); }, 'cta'], [t.tQuote, function (b) { pick(b, startQuote); }]]);
    }).catch(function () { clearTimeout(to); d.remove(); manual(); });
  }

  /* ---------- free text ---------- */
  var WORDS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, diez: 10 };
  function pagesIn(n) { var m = n.match(/\b(\d{1,2}|[a-z]+) ?(?:page|pagina)/); var v = m && (+m[1] || WORDS[m[1]]); return v && v > 0 && v <= 40 ? v : 0; }
  function handle(text) {
    var n = norm(text), g = guess(text);
    if (flow) {
      if (/^(cancel|stop|nevermind|never mind|cancelar|salir)$/.test(n)) return cancel();
      if (flow.name === 'lead' && flow.step !== 'confirm' && !(flow.step !== 'biz' && /\?\s*$/.test(text))) return leadStep(text);
      if (flow.name === 'check') { var u = findUrl(text); if (u) return check(u); if (!/\?|\s\S+\s/.test(text)) return think(300, function () { bot(T().badurl); }); }
      if (flow.name === 'quote' && !flow.pages) { var k = +n || WORDS[n] || pagesIn(n); if (k && k <= 40) { flow.pages = k; return think(350, askExtras); } }
      flow = null;
    }
    if (g && g !== lang && (g === 'es' || n.split(' ').length > 2)) { lang = g; foreign = null; labels(); }
    last = text;
    var url = findUrl(text); if (url) return check(url);
    if (/^(hi|hello|hey|hiya|good (morning|afternoon|evening)|hola|buenas|buenos dias|buenas tardes)( there)?$/.test(n)) return think(300, function () { bot(T().hi); next(['price', 'time', 'where']); });
    if (/^(thanks|thank you|thank you so much|cheers|ok|okay|great|perfect|brilliant|gracias|muchas gracias|vale|perfecto)( ben)?$/.test(n)) return think(300, function () { bot(T().thanks); });
    var pg = pagesIn(n), usd = /\b(dollars?|usd|dolares)\b/.test(n) || /\bus prices\b/.test(n); if (usd) setUS();
    if (pg || /\b(quote|estimate|presupuesto|cotizacion)\b/.test(n)) return startQuote({ type: /\b(shop|store|ecommerce|tienda)\b/.test(n) ? 'shop' : pg ? 'biz' : undefined, pages: pg });
    if (/\b(check|review|look at|audit|revisa|revisar)\b.*\b(site|website|web|pagina)\b/.test(n)) return startCheck();
    if (usd) { return think(350, function () { bot(T().usd); reply(lastId === 'hosting' ? BY.hosting : BY.price); }); }
    foreignCheck(text, g).then(function (q) { answer(q); });
  }
  // Other languages: if the browser can detect and translate on the device, use that
  function foreignCheck(text, g) {
    if (g || text.length < 8 || !('LanguageDetector' in self) || !('Translator' in self)) { if (g) foreign = null; return Promise.resolve(text); }
    return within(self.LanguageDetector.create().then(function (d) { return d.detect(text); }).then(function (r) {
      var l = r[0] && r[0].confidence > 0.7 ? r[0].detectedLanguage : 'en'; if (l === 'en' || l === 'es' || l === 'und') return text;
      return self.Translator.create({ sourceLanguage: l, targetLanguage: 'en' }).then(function (t) { return t.translate(text); }).then(function (en) { lang = 'en'; foreign = l; return en; });
    }), 8000).then(function (r) { return r || text; });
  }
  // Confident answers only: a near-exact match, or both layers agreeing. Otherwise offer choices or Ben.
  function decide(text) {
    var r = rank(text), a = r[0] || { s: 0 }, b = r[1] || { s: 0 };
    if (a.s >= 0.72 && a.s - b.s > 0.12) return Promise.resolve({ id: a.id, near: r });
    return (lang === 'en' && modelAllowed() ? within(deepRank(text), 3000) : Promise.resolve(null)).then(function (deep) {
      if (!deep) return { id: a.s >= 0.42 || (a.s >= 0.3 && a.s - b.s > 0.09) ? a.id : null, near: r.filter(function (x) { return x.s >= 0.18; }) };
      var lex = {}, mix = {}; r.forEach(function (x) { lex[x.id] = x.s; }); deep.forEach(function (x) { mix[x.id] = 0.7 * x.s + 0.3 * (lex[x.id] || 0); });
      var m = sorted(mix); return { id: m[0].s >= 0.4 ? m[0].id : null, near: m.filter(function (x) { return x.s >= 0.3; }) };
    });
  }
  function answer(text) {
    var my = ++turn, d = put(el('sa-m sa-bot sa-dots', '<i></i><i></i><i></i>')), t0 = Date.now();
    decide(text).then(function (r) { setTimeout(function () { d.remove(); if (my !== turn) return; if (r.id) reply(BY[r.id]); else unsure(text, r.near.slice(0, 2)); }, Math.max(0, 450 - (Date.now() - t0))); });
  }
  function unsure(text, near) {
    var t = T(); bot(t.unsure);
    chips([[t.tBen, function (b) { pick(b, function () { startLead('Question: ' + text); }); }, 'cta']]);
    if (near.length) { bot(t.also); next(near.map(function (x) { return x.id; })); }
  }

  /* ---------- open, close, events ---------- */
  function open() {
    var n = $('.sa-nudge'); if (n) n.remove(); try { sessionStorage.setItem('sa-seen', 1); } catch (e) {}
    root.classList.add('is-open'); launch.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; home(); }
    setTimeout(function () { (matchMedia('(pointer:fine)').matches ? input : closeB).focus({ preventScroll: true }); }, 260);
  }
  function close(quiet) { root.classList.remove('is-open'); launch.setAttribute('aria-expanded', 'false'); if (quiet !== true) setTimeout(function () { launch.focus({ preventScroll: true }); }, 280); }
  launch.onclick = open; closeB.onclick = close;
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  input.oninput = function () { if (lang === 'en' && !flow && modelAllowed()) loadModel(); sendB.disabled = !input.value.trim(); };
  form.onsubmit = function (e) { e.preventDefault(); var v = input.value.trim(); if (!v) return; input.value = ''; sendB.disabled = true; me(v); handle(v); };
  log.addEventListener('click', function (e) { if (e.target.closest('a[data-close]')) close(); });
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-assistant]'); if (!a) return; e.preventDefault(); open(); if (a.dataset.assistant === 'quote') { me(T().tQuote); startQuote(); } if (a.dataset.assistant === 'check') { me(T().tCheck); startCheck(); } });
  if (innerWidth > 820) setTimeout(function nudge() {
    var busy = ['found', 'pricing'].some(function (id) { var e = document.getElementById(id), b = e && e.getBoundingClientRect(); return b && b.top < innerHeight && b.bottom > 0; }); if (busy) return setTimeout(nudge, 8000);
    var pr = document.getElementById('pricing'); if (pr && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { var o = $('.sa-nudge'); if (o && es[0].isIntersecting) o.remove(); }).observe(pr);
    try { if (sessionStorage.getItem('sa-seen')) return; sessionStorage.setItem('sa-seen', 1); } catch (e) { return; }
    var ct = document.getElementById('contact'); if (started || (ct && ct.getBoundingClientRect().top < innerHeight)) return; var n = el('sa-nudge'), a = document.createElement('button'), x = document.createElement('button'); a.type = x.type = 'button'; a.textContent = T().nudge; x.textContent = '×'; x.setAttribute('aria-label', T().close);
    addEventListener('scroll', function () { if (ct && ct.getBoundingClientRect().top < innerHeight) n.remove(); }, { passive: true });
    a.onclick = function () { open(); me(T().tQuote); startQuote(); }; x.onclick = function () { n.remove(); }; n.append(a, x); root.appendChild(n); setTimeout(function () { n.remove(); }, 12000);
  }, 20000);
  labels();
  // on phones the button steps aside while you read down, and comes back when you scroll up
  var lastY = scrollY; addEventListener('scroll', function () { var y = scrollY, d = y - lastY; if (Math.abs(d) < 8) return; root.classList.toggle('tuck', d > 0 && y > 300); lastY = y; }, { passive: true });
  window.SeamlineAssistant = { open: open, lead: function (say, note, kind) { open(); me(say); startLead(note, kind); }, decide: decide, setLang: function (l) { lang = l; labels(); } };
})();
