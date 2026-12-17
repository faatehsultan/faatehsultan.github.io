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
    var tones = {
      friendly: ['We do, 2–3 days. Shipping’s free on your first order.', 'Easy: 14 days, no questions asked. Want the link?', 'Here you go → Returns & exchanges'],
      formal: ['Certainly. Delivery takes 2–3 days, and your first order ships free.', 'Returns are accepted within 14 days. May I share the policy?', 'Please find it here → Returns & exchanges'],
      playful: ['Oh yes! 2–3 days, and the first one’s on us 🚚', 'Changed your mind? 14 days, zero drama. Link? 👀', 'Ta-da ✨ → Returns & exchanges']
    };
    var toneBtns = $$('[data-tone]', chat), bots = $$('.msg--bot', body);
    toneBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        press(toneBtns, b);
        bots.forEach(function (m, k) { m.textContent = tones[b.dataset.tone][k]; });
        playing = false; play();
      });
    });
    inView(chat, function (yes) { if (yes) play(); }, { threshold: 0.45 });
    chat.addEventListener('mouseenter', function () { if (!playing) play(); });
  }

  /* ==========================================================
     Adaura — campaign fan-out
     ========================================================== */
  var ads = $('[data-ads]');
  if (ads) {
    var stage = $('.demo-ads', ads), adT;
    var copy = { developers: 'Ship faster.', founders: 'Launch today.', students: 'Learn by doing.' };
    var auds = $$('[data-aud]', ads), head = $('[data-head]', ads);
    auds.forEach(function (b) {
      b.addEventListener('click', function () {
        var who = b.dataset.aud;
        auds.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        clearTimeout(adT); stage.classList.remove('is-fanned');
        $$('.ad__a', ads).forEach(function (p) { p.textContent = 'Audience: ' + who; });
        adT = setTimeout(function () { head.textContent = copy[who]; stage.classList.add('is-fanned'); }, 800);
      });
    });
    ads.addEventListener('mouseenter', function () { clearTimeout(adT); stage.classList.add('is-fanned'); });
    ads.addEventListener('mouseleave', function () { stage.classList.remove('is-fanned'); });
    inView(ads, function (yes) {
      clearTimeout(adT);
      if (yes) adT = setTimeout(function () { stage.classList.add('is-fanned'); }, 600);
      else stage.classList.remove('is-fanned');
    }, { threshold: 0.5 });
    ads.addEventListener('click', function (e) { if (!canHover && !e.target.closest('a, button')) stage.classList.toggle('is-fanned'); });
  }
  /* ==========================================================
     Try-it demos
     ========================================================== */
  var press = function (list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); };
  var tween = function (el, from, to, fmtr) {
    cancelAnimationFrame(el._raf);
    var t0 = performance.now(), dur = reduce ? 1 : 700;
    (function step(now) {
      var p = Math.max(0, Math.min(1, (now - t0) / dur));
      el.textContent = fmtr(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) el._raf = requestAnimationFrame(step);
    })(t0);
  };
  var burst = function (from, chars) {
    if (reduce || !from.animate) return;
    var box = from.closest('.card__demo'), r = from.getBoundingClientRect(), o = box.getBoundingClientRect();
    for (var i = 0; i < 12; i++) {
      var s = document.createElement('span');
      s.className = 'spark'; s.textContent = chars[i % chars.length]; s.setAttribute('aria-hidden', 'true');
      s.style.left = (r.left - o.left + r.width / 2) + 'px'; s.style.top = (r.top - o.top) + 'px';
      box.appendChild(s);
      var x = (Math.random() - 0.5) * 220, y = -40 - Math.random() * 110;
      s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + x + 'deg)', opacity: 1, offset: 0.6 }, { transform: 'translate(' + x * 1.2 + 'px,' + (y + 90) + 'px)', opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = s.remove.bind(s);
    }
  };
  // cursor spotlight on every demo panel
  if (canHover) $$('.card__demo').forEach(function (d) {
    d.addEventListener('pointermove', function (e) {
      var r = d.getBoundingClientRect();
      d.style.setProperty('--mx', (e.clientX - r.left) + 'px'); d.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  var pocki = $('[data-pocki]');
  if (pocki) {
    var safeEl = $('[data-safe]', pocki), sayEl = $('[data-say]', pocki), cat = $('.pk__cat', pocki);
    var safe = 9600, left, budget = { groceries: 6000, eating: 2500, fun: 3000 };
    var money = function (n) { return 'PKR ' + n.toLocaleString('en-US'); };
    var paint = function (to, msg, worried) {
      tween(safeEl, safe, to, money); safe = to;
      $$('[data-env]', pocki).forEach(function (i) { i.style.transform = 'scaleX(' + left[i.dataset.env] / budget[i.dataset.env] + ')'; });
      sayEl.textContent = msg; cat.classList.toggle('is-worried', !!worried);
      cat.classList.remove('is-hop'); void cat.getBoundingClientRect(); cat.classList.add('is-hop');
    };
    var fill = function () { left = Object.assign({}, budget); };
    fill();
    $$('[data-spend]', pocki).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = +b.dataset.spend, k = b.dataset.to;
        if (v > safe) { paint(safe, 'That one would dip into bills. Maybe next week?', true); return; }
        left[k] = Math.max(0, left[k] - v); burst(b, ['🪙']);
        paint(safe - v, left[k] ? 'Noted. Bills and goals are still covered.' : 'That envelope is empty, and that’s okay. Want to move some over?', !left[k]);
      });
    });
    $('[data-payday]', pocki).addEventListener('click', function (e) { fill(); burst(e.target, ['🪙', '✨', '🎉']); paint(safe + 20000, 'Payday! Envelopes are full again.'); });
    $('[data-reset]', pocki).addEventListener('click', function () { fill(); paint(9600, 'Fresh month. You’ve got this.'); });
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
    var stores = $$('[data-store]', omni), omT = [], cartEl = $('[data-cart]', omni), items = 0;
    var el = function (tag, cls, text) { var e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
    var add = function (cls, text) { log.appendChild(el('p', cls, text)); while (log.children.length > 4) log.removeChild(log.firstChild); };
    var openShop = function (key) {
      omT.forEach(clearTimeout); omT = [];
      demo.dataset.theme = key; $('[data-name]', omni).textContent = shops[key][0];
      items = 0; cartEl.textContent = '🛍 0';
      log.textContent = ''; asks.textContent = '';
      add('msg msg--bot', 'Hi! How can I help today?');
      shops[key][1].forEach(function (q) {
        var b = el('button', 'chipbtn', q[0]); b.type = 'button';
        b.addEventListener('click', function () {
          add('msg msg--me', q[0]);
          var dots;
          omT.push(setTimeout(function () { add('om__tool mono', '⚙ ' + q[1] + '()'); add('om__dots', '•••'); dots = log.lastChild; }, 350));
          omT.push(setTimeout(function () {
            dots.remove(); add('msg msg--bot', q[2]);
            if (q[1] === 'add_to_cart') { cartEl.textContent = '🛍 ' + (++items); burst(cartEl, ['🛍', '✨']); }
          }, 1300));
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
    var join = $('[data-join]', cv), packet = $('[data-packet]', cv), turn = 0;
    join.addEventListener('click', function () {
      var on = join.getAttribute('aria-pressed') !== 'true';
      join.setAttribute('aria-pressed', on); join.textContent = on ? '✓ Your machine' : '+ Share yours';
      status.textContent = on ? 'Your machine joined the pool' : 'Your machine left the pool';
      if (on) burst(join, ['✦', '💜']);
    });
    gen.addEventListener('click', function () {
      var hosts = $$('[data-host]', cv);
      if (join.getAttribute('aria-pressed') === 'true') hosts.push(join);
      var host = hosts[turn++ % hosts.length], name = host === join ? 'your machine' : host.textContent;
      gen.disabled = true; join.disabled = true; art.classList.remove('is-video'); art.classList.add('is-busy');
      status.textContent = 'Queued…'; packet.classList.add('is-go');
      setTimeout(function () { host.classList.add('is-working'); status.textContent = 'Running on ' + name + '…'; }, 700);
      setTimeout(function () {
        host.classList.remove('is-working'); packet.classList.remove('is-go');
        art.classList.remove('is-busy'); art.classList.toggle('is-video', kind === 'Video');
        status.textContent = kind + ' ready ✓ from ' + name; gen.disabled = false; join.disabled = false;
      }, 2800);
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
    var said = $('[data-said]', ana), typer;
    var render = function (after) {
      var text = after ? rows[at][1] : '“' + rows[at][0] + '”', n = 0;
      anDemo.classList.toggle('is-after', after);
      state.textContent = after ? 'After' : 'Before';
      said.textContent = state.textContent + ': ' + text;
      clearInterval(typer);
      if (after && !reduce) {
        line.textContent = '';
        typer = setInterval(function () { n += 2; line.textContent = text.slice(0, n); if (n >= text.length) clearInterval(typer); }, 18);
      } else line.textContent = text;
      tween(score, +score.textContent, after ? 94 : 31, String);
      if (after) burst(rb, ['✦', '✨']);
      rb.textContent = after ? '↺ Show before' : '✦ Rebuild it';
    };
    rb.addEventListener('click', function () { render(!anDemo.classList.contains('is-after')); });
    $('[data-next]', ana).addEventListener('click', function () { at = (at + 1) % rows.length; render(false); });
  }
})();
