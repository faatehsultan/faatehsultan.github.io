/* faatehsultan.com — interactions (no dependencies) */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- live Lahore clock ---------- */
  function fmt(opts) {
    try { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'Asia/Karachi' }, opts)).format(new Date()); }
    catch (e) { return ''; }
  }
  function tickClock() {
    var t = fmt({ hour: '2-digit', minute: '2-digit' });
    $$('[data-clock]').forEach(function (el) { el.textContent = t; });
    var full = fmt({ weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
    $$('[data-clock-full]').forEach(function (el) { el.textContent = full; });
  }
  tickClock(); setInterval(tickClock, 10000);
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- nav: scrolled state, progress, active link ---------- */
  var nav = $('#nav'), bar = $('.progress span');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, h = doc.scrollHeight - window.innerHeight;
    nav.classList.toggle('is-scrolled', y > 8);
    if (bar) bar.style.setProperty('--p', h > 0 ? (y / h).toFixed(4) : 0);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  var links = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'projects', 'stack', 'contact'].forEach(function (id) { var s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- mobile menu ---------- */
  var burger = $('.burger'), mnav = $('#mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', open);
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mnav.classList.toggle('is-open', open);
    });
    $$('a', mnav).forEach(function (a) {
      a.addEventListener('click', function () { burger.setAttribute('aria-expanded', 'false'); mnav.classList.remove('is-open'); });
    });
  }

  /* ---------- hero rotating word ---------- */
  var track = $('[data-rotator]');
  if (track && !reduce) {
    var n = track.children.length - 1, i = 0; // last child duplicates the first for a seamless loop
    setInterval(function () {
      i++;
      track.classList.remove('no-t');
      track.style.transform = 'translateY(-' + (i * 1.16) + 'em)';
      if (i === n) {
        setTimeout(function () { track.classList.add('no-t'); track.style.transform = 'translateY(0)'; i = 0; }, 800);
      }
    }, 2400);
  }

  /* ---------- in-view helper ---------- */
  function inView(el, cb, opts) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { cb(e.isIntersecting, e); });
    }, opts || { threshold: 0.35 }).observe(el);
  }

  /* ---------- scroll reveal ---------- */
  var rvs = $$('.rv');
  if (reduce || !('IntersectionObserver' in window)) {
    rvs.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var rvObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); rvObs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rvs.forEach(function (el) { rvObs.observe(el); });
  }

  /* ---------- count-up stats ---------- */
  var counters = $$('[data-count]');
  if (counters.length) {
    var ran = false;
    inView($('.proof'), function (yes) {
      if (!yes || ran) return; ran = true;
      var t0 = performance.now(), dur = reduce ? 1 : 1400;
      (function step(now) {
        var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        counters.forEach(function (c) { c.textContent = Math.round(+c.dataset.count * e); });
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: 0.4 });
  }

  /* ---------- portrait tilt ---------- */
  var tilt = $('[data-tilt]');
  if (tilt && canHover && !reduce) {
    tilt.addEventListener('mousemove', function (e) {
      var r = tilt.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'perspective(900px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg)';
    });
    tilt.addEventListener('mouseleave', function () { tilt.style.transform = ''; });
  }

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(function (btn) {
    var label = $('[data-copy-label]', btn), t;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        label.textContent = 'Copied ✓';
        clearTimeout(t); t = setTimeout(function () { label.textContent = 'Copy email'; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { window.location.href = 'mailto:' + text; });
      } else { window.location.href = 'mailto:' + text; }
    });
  });

  /* ==========================================================
     Drift — notch demo
     ========================================================== */
  var drift = $('[data-drift]');
  if (drift) {
    var mac = $('.mac', drift), notch = $('[data-notch]', drift);
    var scenes = $$('.scene', drift), tabs = $$('[data-go]', drift);
    var order = scenes.map(function (s) { return s.dataset.scene; });
    var cur = 0, cycle = null, hovering = false, visible = false, autoTimer = null;
    var ring = $('.ring__p', drift), focusEl = $('[data-focus]', drift), cdEl = $('[data-countdown]', drift);
    var focusSecs = 24 * 60 + 12, cdSecs = 4 * 60 + 59;

    function show(idx) {
      cur = (idx + order.length) % order.length;
      scenes.forEach(function (s, k) { s.classList.toggle('is-on', k === cur); });
      tabs.forEach(function (b, k) { b.setAttribute('aria-pressed', k === cur ? 'true' : 'false'); });
    }
    function open() { notch.classList.add('is-open'); mac.classList.add('is-open'); }
    function close() { notch.classList.remove('is-open'); mac.classList.remove('is-open'); }
    function startCycle() {
      stopCycle();
      if (reduce) return;
      cycle = setInterval(function () { show(cur + 1); }, 3200);
    }
    function stopCycle() { clearInterval(cycle); cycle = null; }

    // live numbers inside the scenes
    setInterval(function () {
      if (!notch.classList.contains('is-open')) return;
      focusSecs = focusSecs > 0 ? focusSecs - 1 : 25 * 60;
      cdSecs = cdSecs > 0 ? cdSecs - 1 : 5 * 60;
      var m = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
      if (focusEl) focusEl.textContent = m(focusSecs);
      if (cdEl) cdEl.textContent = m(cdSecs);
      if (ring) ring.style.strokeDashoffset = (113 * (1 - focusSecs / (25 * 60))).toFixed(1);
    }, 1000);

    // desktop: hover the screen to open, leave to close
    mac.addEventListener('mouseenter', function () { hovering = true; clearTimeout(autoTimer); open(); startCycle(); });
    mac.addEventListener('mouseleave', function () { hovering = false; stopCycle(); close(); });
    // tap the screen on touch devices
    mac.addEventListener('click', function () {
      if (canHover) return;
      if (notch.classList.contains('is-open')) { show(cur + 1); startCycle(); } else { open(); startCycle(); }
    });
    // feature tabs jump straight to a scene
    tabs.forEach(function (b, k) {
      b.addEventListener('click', function () { show(k); open(); startCycle(); });
      b.addEventListener('mouseenter', function () { if (canHover) { show(k); open(); stopCycle(); } });
    });
    $('.demo-tabs', drift).addEventListener('mouseleave', function () { if (!hovering && canHover) { close(); } });

    // auto preview: open briefly when it scrolls into view, then on touch keep cycling
    inView(drift, function (yes) {
      visible = yes;
      if (!yes) { if (!hovering) { stopCycle(); close(); } return; }
      clearTimeout(autoTimer);
      autoTimer = setTimeout(function () {
        if (hovering || !visible) return;
        open(); startCycle();
        if (canHover) autoTimer = setTimeout(function () { if (!hovering) { stopCycle(); close(); show(0); } }, 6500);
      }, 700);
    }, { threshold: 0.5 });
  }

  /* ==========================================================
     Eaze AI — chat demo
     ========================================================== */
  var chat = $('[data-chat]');
  if (chat) {
    var body = $('[data-chat-body]', chat);
    var msgs = $$('.msg', body), typing = $('.typing', body), timers = [], playing = false;
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function play() {
      if (playing) return; playing = true; clear();
      msgs.forEach(function (m) { m.classList.remove('is-shown'); });
      typing.classList.remove('is-shown');
      var t = 200;
      msgs.forEach(function (m, k) {
        var bot = m.classList.contains('msg--bot');
        if (bot && !reduce) {
          timers.push(setTimeout(function () { body.appendChild(typing); typing.classList.add('is-shown'); }, t));
          t += 1100;
        }
        timers.push(setTimeout(function () {
          typing.classList.remove('is-shown');
          body.insertBefore(m, typing);
          m.classList.add('is-shown');
          if (k === msgs.length - 1) playing = false;
        }, t));
        t += bot ? 700 : 900;
      });
    }
    inView(chat, function (yes) { if (yes) play(); }, { threshold: 0.45 });
    chat.addEventListener('mouseenter', function () { if (!playing) play(); });
  }

  /* ==========================================================
     Adaura — campaign fan-out
     ========================================================== */
  var ads = $('[data-ads]');
  if (ads) {
    var stage = $('.demo-ads', ads), adT;
    ads.addEventListener('mouseenter', function () { clearTimeout(adT); stage.classList.add('is-fanned'); });
    ads.addEventListener('mouseleave', function () { stage.classList.remove('is-fanned'); });
    inView(ads, function (yes) {
      clearTimeout(adT);
      if (yes) adT = setTimeout(function () { stage.classList.add('is-fanned'); }, 600);
      else stage.classList.remove('is-fanned');
    }, { threshold: 0.5 });
    ads.addEventListener('click', function (e) { if (!canHover && !e.target.closest('a')) stage.classList.toggle('is-fanned'); });
  }
  /* ==========================================================
     Try-it demos
     ========================================================== */
  var press = function (list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); };

  var pocki = $('[data-pocki]');
  if (pocki) {
    var safeEl = $('[data-safe]', pocki), sayEl = $('[data-say]', pocki), cat = $('.pk__cat', pocki);
    var safe, left, budget = { groceries: 6000, eating: 2500, fun: 3000 };
    var paint = function () {
      safeEl.textContent = 'PKR ' + safe.toLocaleString('en-US');
      $$('[data-env]', pocki).forEach(function (i) { i.style.transform = 'scaleX(' + left[i.dataset.env] / budget[i.dataset.env] + ')'; });
    };
    var reset = function () { safe = 9600; left = Object.assign({}, budget); paint(); };
    reset();
    $$('[data-spend]', pocki).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = +b.dataset.spend, k = b.dataset.to;
        if (v > safe) { sayEl.textContent = 'That one would dip into bills. Maybe next week?'; return; }
        safe -= v; left[k] = Math.max(0, left[k] - v); paint();
        sayEl.textContent = left[k] ? 'Noted. Bills and goals are still covered.' : 'That envelope is empty, and that’s okay. Want to move some over?';
        cat.classList.remove('is-hop'); void cat.getBoundingClientRect(); cat.classList.add('is-hop');
      });
    });
    $('[data-reset]', pocki).addEventListener('click', function () { reset(); sayEl.textContent = 'Fresh month. You’ve got this.'; });
  }

  var omni = $('[data-omni]');
  if (omni) {
    // [question, tool the assistant calls, reply]
    var shops = {
      perfume: ['Aurelia Parfums', [['Something fresh?', 'search_products', 'Try Sport Fresh, PKR 2,200.'], ['Add it to my cart', 'add_to_cart', 'Done. Delivery is free over Rs 3,000.']]],
      coffee: ['Kaffa Roasters', [['Beans for a French press?', 'search_products', 'A medium-dark roast will suit you.'], ['Is it in stock?', 'check_stock', 'Yes, ready to ship.']]],
      apparel: ['Kanvas', [['Have this tee in M?', 'check_stock', 'Yes, M is available.'], ['What goes with it?', 'find_related_products', 'Here are a few pieces that pair well.']]],
      skincare: ['Lumé Skincare', [['My skin is sensitive', 'search_products', 'Start with a gentle, fragrance-free routine.'], ['Do people like it?', 'get_reviews', 'Pulling up the reviews for you.']]],
      audio: ['Pulse Audio', [['Where is my order?', 'get_order_status', 'Share your order number and I’ll check.'], ['I want a person', 'escalate_to_human', 'Of course, handing you to the team.']]]
    };
    var demo = $('.demo-omni', omni), log = $('[data-log]', omni), asks = $('[data-asks]', omni);
    var stores = $$('[data-store]', omni), omT = [];
    var el = function (tag, cls, text) { var e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
    var add = function (cls, text) { log.appendChild(el('p', cls, text)); while (log.children.length > 4) log.removeChild(log.firstChild); };
    var openShop = function (key) {
      omT.forEach(clearTimeout); omT = [];
      demo.dataset.theme = key; $('[data-name]', omni).textContent = shops[key][0];
      log.textContent = ''; asks.textContent = '';
      add('msg msg--bot', 'Hi! How can I help today?');
      shops[key][1].forEach(function (q) {
        var b = el('button', 'chipbtn', q[0]); b.type = 'button';
        b.addEventListener('click', function () {
          add('msg msg--me', q[0]);
          omT.push(setTimeout(function () { add('om__tool mono', '⚙ ' + q[1] + '()'); }, 350));
          omT.push(setTimeout(function () { add('msg msg--bot', q[2]); }, 1000));
        });
        asks.appendChild(b);
      });
    };
    stores.forEach(function (b) { b.addEventListener('click', function () { press(stores, b); openShop(b.dataset.store); }); });
    openShop('perfume');
  }

  var cv = $('[data-canvas]');
  if (cv) {
    var art = $('[data-art]', cv), status = $('[data-status]', cv), gen = $('[data-gen]', cv);
    var looks = $$('button[data-look]', cv), kinds = $$('[data-kind]', cv), kind = 'Image';
    looks.forEach(function (b) { b.addEventListener('click', function () { press(looks, b); art.dataset.look = b.dataset.look; }); });
    kinds.forEach(function (b) { b.addEventListener('click', function () { press(kinds, b); kind = b.dataset.kind; art.classList.remove('is-video'); }); });
    gen.addEventListener('click', function () {
      gen.disabled = true; art.classList.remove('is-video'); art.classList.add('is-busy');
      status.textContent = 'Queued…';
      setTimeout(function () { status.textContent = 'Running on the Mac…'; }, 700);
      setTimeout(function () {
        art.classList.remove('is-busy'); art.classList.toggle('is-video', kind === 'Video');
        status.textContent = kind + ' ready ✓'; gen.disabled = false;
      }, 2400);
    });
  }

  var ana = $('[data-ana]');
  if (ana) {
    var rows = [
      ['Improved platform performance significantly', 'Optimised MongoDB pipelines: 70% faster queries, 40–50% less DB load'],
      ['Responsible for customer support systems', 'Replaced a 40+ person support operation with AI voice agents at 95% case resolution'],
      ['Led engineering efforts across the company', 'Architected a full vehicle claims platform from zero: system design, cloud infra, stack']
    ];
    var anDemo = $('.demo-ana', ana), line = $('[data-line]', ana), state = $('[data-state]', ana), score = $('[data-score]', ana), rb = $('[data-rebuild]', ana), at = 0;
    var render = function (after) {
      anDemo.classList.toggle('is-after', after);
      state.textContent = after ? 'After' : 'Before';
      line.textContent = after ? rows[at][1] : '“' + rows[at][0] + '”';
      line.classList.remove('is-new'); void line.offsetWidth; line.classList.add('is-new');
      score.textContent = after ? 94 : 31;
      rb.textContent = after ? '↺ Show before' : '✦ Rebuild it';
    };
    rb.addEventListener('click', function () { render(!anDemo.classList.contains('is-after')); });
    $('[data-next]', ana).addEventListener('click', function () { at = (at + 1) % rows.length; render(false); });
  }
})();
