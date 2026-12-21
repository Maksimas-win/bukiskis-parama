/* Local artwork. Calculations use the same integer-cent rules as the full simulator. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var now = function () { return (window.performance && performance.now) ? performance.now() : Date.now(); };

  /* ---------- Движение: системная настройка + своя кнопка ---------- */
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var motionUser = null;                       // null — следуем системе
  var motionSubs = [];
  const forced = window.matchMedia('(forced-colors: active)');
  function restrictedMotion() { return mq.matches || forced.matches || root.dataset.reading === 'comfortable'; }
  function motionOn() { return !restrictedMotion() && motionUser !== false; }
  doc.addEventListener('gpm:reading-mode-change',applyMotion);
  forced.addEventListener?.('change',applyMotion);
  if(mq.addEventListener) mq.addEventListener('change',applyMotion);
  else mq.addListener?.(applyMotion);

  function applyMotion() {
    var on = motionOn();
    root.setAttribute('data-motion', on ? 'on' : 'off');
    var t = $('[data-motion-toggle]'); if (t) { t.setAttribute('aria-pressed', String(on)); t.disabled = restrictedMotion(); }
    doc.dispatchEvent(new CustomEvent('gpm:motion-change'));
    var r = $('[data-replay]'); if (r) r.disabled = !on;
    motionSubs.forEach(function (f) { f(on); });
  }
  var mt = $('[data-motion-toggle]');
  if (mt) mt.addEventListener('click', function () { motionUser = !motionOn(); applyMotion(); });

  /* ---------- Размер текста ---------- */
  var tsBtns = $$('button[data-ts]');
  tsBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      root.style.setProperty('--ts', b.getAttribute('data-ts'));
      root.setAttribute('data-ts', b.getAttribute('data-ts'));
      tsBtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      window.dispatchEvent(new Event('hram:layout'));
    });
  });

  /* ---------- Деньги: целые центы, округление только в конце ---------- */
  const nf = new Intl.NumberFormat(window.PARISH.t.locale, {style:'currency',currency:'EUR'});
  const pf = new Intl.NumberFormat(window.PARISH.t.locale, {style:'percent',minimumFractionDigits:1,maximumFractionDigits:1});
  function percent(step) { return pf.format(step / 1000); }
  function money(c) { return nf.format(c/100); }
  function parseAmount(raw) {
    if (!String(raw).trim()) return {empty:true};
    const cents=window.ParishMath.parseAmountToCents(raw);
    return cents==null ? {error:true} : {cents};
  }
  function shareCents(c) {return window.ParishMath.supportCents(c)}


  /* ---------- Соломенный сад: 1000 соломинок, 12 светятся ---------- */
  function initSodas(canvas) {
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return null;
    var A = [], B = [], K = [], nOct = 0, nPyr = 0;
    function seg(p, q, k) { A.push(p); B.push(q); K.push(k); }
    function oct(c, r, k) {
      nOct++;
      var x = c[0], y = c[1], z = c[2];
      var eq = [[x + r, y, z], [x, y, z + r], [x - r, y, z], [x, y, z - r]], top = [x, y + r, z], bot = [x, y - r, z];
      for (var i = 0; i < 4; i++) { seg(eq[i], top, k); seg(eq[i], bot, k); seg(eq[i], eq[(i + 1) % 4], k); }
      return { top: top, bot: bot, eq: eq };
    }
    function hang(v, r) { return oct([v[0], v[1] - r, v[2]], r, 0); }
    function tassel(apex, h, s) {          // перевёрнутая пирамидка: 8 соломинок
      nPyr++;
      var y = apex[1] - h, b = [[apex[0] + s, y, apex[2]], [apex[0], y, apex[2] + s], [apex[0] - s, y, apex[2]], [apex[0], y, apex[2] - s]];
      for (var i = 0; i < 4; i++) { seg(apex, b[i], 0); seg(b[i], b[(i + 1) % 4], 0); }
      return y;
    }
    var F = 0.44, r1 = F, r2 = F * F, r3 = r2 * F, r4 = r3 * F;
    var big = oct([0, 0, 0], 1, 0);
    var heart = oct([0, 0, 0], 0.34, 1);                       // сердце: 12 соломинок
    var ymin = tassel(heart.bot, 0.3, 0.13);
    var axialTip = null;
    big.eq.concat([big.bot]).forEach(function (v) {
      var o1 = hang(v, r1);
      o1.eq.concat([o1.bot]).forEach(function (w) {
        var o4 = hang(hang(hang(w, r2).bot, r3).bot, r4);
        if (v === big.bot && w === o1.bot) axialTip = o4.bot;
      });
    });
    ymin = Math.min(ymin, tassel(axialTip, 0.17, 0.065));
    var N = A.length, D = new Float32Array(N), Dmax = 0, rmax = 0, i;
    for (i = 0; i < N; i++) {
      var mx = (A[i][0] + B[i][0]) / 2, my = (A[i][1] + B[i][1]) / 2, mz = (A[i][2] + B[i][2]) / 2;
      D[i] = Math.sqrt(mx * mx + my * my + mz * mz); if (D[i] > Dmax) Dmax = D[i];
      rmax = Math.max(rmax, Math.hypot(A[i][0], A[i][2]), Math.hypot(B[i][0], B[i][2]));
    }
    var heartCount = K.filter(function (k) { return k === 1; }).length;

    // свечение
    var spr = doc.createElement('canvas'); spr.width = spr.height = 128;
    var sg = spr.getContext('2d'), gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,246,222,.95)'); gr.addColorStop(0.16, 'rgba(255,226,166,.6)');
    gr.addColorStop(0.45, 'rgba(237,185,94,.16)'); gr.addColorStop(1, 'rgba(237,185,94,0)');
    sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);

    var NB = 14, COL = [];
    for (i = 0; i < NB; i++) {
      var l = (i + 0.5) / NB, m = Math.pow(l, 1.25);
      COL.push('rgba(' + Math.round(186 + 69 * m) + ',' + Math.round(136 + 98 * m) + ',' + Math.round(66 + 120 * m) + ',' + l.toFixed(3) + ')');
    }

    var W = 0, H = 0, S = 1, CX = 0, CY = 0, dpr = 1;
    var TILT = 0.2, CAM = 7, REST = 0.42, spin = 0;
    var st = {
      inView: true, raf: 0,
      intro: -1, introT0: 0,
      pulse: -1, pulseT0: 0,
      rot: 0, rotTarget: 0, kick: 0,
      heartI: 1, heartTarget: 1,
      frames: 0
    };
    function size() {
      var r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      var top = H * 0.085;
      S = Math.min(W * 0.95 / (2 * rmax * 1.16), (H - top - 8) / ((1 - ymin) * 1.12));
      CX = W / 2; CY = top + S * 1.0;
      measureBox();
      return true;
    }
    // Рамка орнамента при любом повороте (по 48 углам четверти оборота — фигура симметрична на 90°)
    var box = { top: 0, bottom: 0, left: 0, right: 0 };
    function measureBox() {
      var t = 1e9, bo = -1e9, l = 1e9, r = -1e9;
      for (var n = 0; n < 48; n++) {
        var th = n / 48 * Math.PI / 2;
        for (var q = 0; q < N; q++) {
          var a = projPoint(A[q], th), b = projPoint(B[q], th);
          t = Math.min(t, a[1], b[1]); bo = Math.max(bo, a[1], b[1]); l = Math.min(l, a[0], b[0]); r = Math.max(r, a[0], b[0]);
        }
      }
      box = { top: t, bottom: bo, left: l, right: r };
      var fig = canvas.parentNode;
      if (fig && fig.style) fig.style.setProperty('--replay-top', Math.round(Math.min(H - 52, bo + 14)) + 'px');
    }
    function ease(t) { return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3); }

    var PX = new Float32Array(N * 2), PY = new Float32Array(N * 2), PZ = new Float32Array(N);
    function project(th) {
      var c = Math.cos(th), s = Math.sin(th), ct = Math.cos(TILT), stt = Math.sin(TILT);
      function pr(p, o, j) {
        var x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c;
        var y2 = p[1] * ct - z * stt, z2 = p[1] * stt + z * ct;
        var k = CAM / (CAM - z2);
        PX[o] = CX + x * k * S; PY[o] = CY - y2 * k * S;
        return z2;
      }
      for (var j = 0; j < N; j++) { PZ[j] = (pr(A[j], j * 2) + pr(B[j], j * 2 + 1)) / 2; }
      return pr;
    }
    function projPoint(p, th) {
      var c = Math.cos(th), s = Math.sin(th), ct = Math.cos(TILT), stt = Math.sin(TILT);
      var x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c, y2 = p[1] * ct - z * stt, z2 = p[1] * stt + z * ct, k = CAM / (CAM - z2);
      return [CX + x * k * S, CY - y2 * k * S];
    }

    function draw(t) {
      if (!W) return;
      st.frames++;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var introOn = st.intro >= 0, it = introOn ? st.intro : 99;
      var th = REST + spin + st.rot + st.kick - (introOn ? 1.15 * (1 - ease(it / 2.5)) : 0);
      project(th);
      var lwBase = Math.max(0.55, Math.min(1.62, S / 96));
      var hi = st.heartI * (introOn ? ease((it - 0.35) / 0.6) : 1);
      var pk = st.pulse >= 0 ? st.pulse / 1.2 : -1, boost = pk >= 0 ? 0.65 * Math.pow(1 - pk, 2) : 0;
      var front = pk >= 0 ? pk * Dmax * 1.08 : -9;

      // нить от балки
      var topP = projPoint([0, 1, 0], th), thr = introOn ? ease(it / 0.45) : 1;
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(237,185,94,.5)';
      ctx.beginPath(); ctx.moveTo(topP[0], 0); ctx.lineTo(topP[0], topP[1] * thr); ctx.stroke();
      if (thr >= 1) {
        var hp = projPoint([0, 0.34, 0], th);
        ctx.strokeStyle = 'rgba(237,185,94,' + (0.18 + 0.3 * hi).toFixed(3) + ')'; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(topP[0], topP[1]); ctx.lineTo(hp[0], hp[1]); ctx.stroke();
      }

      var paths = [], j;
      for (j = 0; j < NB * 2; j++) paths.push(null);
      var light = Math.min(1.6, hi + boost);
      for (j = 0; j < N; j++) {
        if (K[j] === 1) continue;
        var d = D[j], depth = 0.5 + 0.5 * Math.max(-1, Math.min(1, PZ[j] / 1.6));
        var a = (0.22 + 0.38 * depth) + light * 1.1 / (1 + 3.4 * d * d);
        if (front > -1) a += 0.55 * Math.exp(-Math.pow((d - front) / 0.24, 2)) * (1 - pk);
        if (introOn) { var rv = (it - (0.6 + 1.25 * d / Dmax)) / 0.5; a *= rv <= 0 ? 0 : ease(rv); }
        if (a < 0.02) continue;
        var b = Math.min(NB - 1, (a * NB) | 0), w = depth > 0.6 ? 1 : 0, idx = w * NB + b;
        var P = paths[idx] || (paths[idx] = new Path2D());
        P.moveTo(PX[j * 2], PY[j * 2]); P.lineTo(PX[j * 2 + 1], PY[j * 2 + 1]);
      }
      ctx.lineCap = 'round';
      for (j = 0; j < NB * 2; j++) {
        if (!paths[j]) continue;
        ctx.strokeStyle = COL[j % NB]; ctx.lineWidth = lwBase * (j >= NB ? 1.15 : 0.75);
        ctx.stroke(paths[j]);
      }
      // сердце
      if (hi > 0.01) {
        ctx.globalCompositeOperation = 'lighter';
        var hc = projPoint([0, 0, 0], th), R = S * (0.95 + 0.5 * boost) * Math.min(1.2, hi);
        ctx.globalAlpha = Math.min(1, 0.85 * hi);
        ctx.drawImage(spr, hc[0] - R, hc[1] - R, R * 2, R * 2);
        ctx.globalAlpha = 1;
        var core = new Path2D();
        for (j = 0; j < N; j++) if (K[j] === 1) { core.moveTo(PX[j * 2], PY[j * 2]); core.lineTo(PX[j * 2 + 1], PY[j * 2 + 1]); }
        ctx.strokeStyle = 'rgba(255,214,140,' + (0.28 * Math.min(1, hi)).toFixed(3) + ')'; ctx.lineWidth = lwBase * 5; ctx.stroke(core);
        ctx.strokeStyle = 'rgba(255,244,214,' + Math.min(1, hi).toFixed(3) + ')'; ctx.lineWidth = lwBase * 1.7; ctx.stroke(core);
        ctx.globalCompositeOperation = 'source-over';
      } else {
        var core2 = new Path2D();
        for (j = 0; j < N; j++) if (K[j] === 1) { core2.moveTo(PX[j * 2], PY[j * 2]); core2.lineTo(PX[j * 2 + 1], PY[j * 2 + 1]); }
        ctx.strokeStyle = 'rgba(214,170,98,.35)'; ctx.lineWidth = lwBase; ctx.stroke(core2);
      }
    }

    var lastT = 0;
    function busy() {
      return st.intro >= 0 || st.pulse >= 0 || Math.abs(st.rot - st.rotTarget) > 0.0005 ||
        Math.abs(st.kick) > 0.0005 || Math.abs(st.heartI - st.heartTarget) > 0.003;
    }
    function step(tNow) {
      var dt = lastT ? Math.min(0.05, (tNow - lastT) / 1000) : 0.016; lastT = tNow;
      if (st.intro >= 0) { st.intro = (tNow - st.introT0) / 1000; if (st.intro > 2.6) st.intro = -1; }
      if (st.pulse >= 0) { st.pulse = (tNow - st.pulseT0) / 1000; if (st.pulse > 1.2) st.pulse = -1; }
      var k = 1 - Math.pow(0.001, dt);            // плавное приближение
      st.rot += (st.rotTarget - st.rot) * Math.min(1, k * 1.6);
      st.kick += (0 - st.kick) * Math.min(1, k * 0.9);
      st.heartI += (st.heartTarget - st.heartI) * Math.min(1, k * 1.4);
    }
    function tick() {
      st.raf = 0;
      var t = now();
      step(t);
      draw(t);
      if (busy() && st.inView && !doc.hidden) st.raf = requestAnimationFrame(tick);
      else lastT = 0;
    }
    function wake() {
      if (!motionOn()) { settle(); return; }
      if (!st.raf && st.inView && !doc.hidden) st.raf = requestAnimationFrame(tick);
    }
    function settle() {           // без движения: сразу итоговое состояние
      if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
      st.intro = -1; st.pulse = -1; st.kick = 0; st.rot = st.rotTarget = 0; st.heartI = st.heartTarget; lastT = 0;
      draw(0);
    }
    function replay() {          // вступление с начала, полностью; вызывать, когда фигура на экране
      if (!motionOn()) { settle(); return; }
      if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
      st.intro = 0; st.introT0 = now(); st.pulse = -1; st.kick = 0; st.rot = st.rotTarget; lastT = 0;
      var r = canvas.getBoundingClientRect();
      st.inView = r.bottom > 0 && r.top < window.innerHeight;
      wake();
    }
    function pulse() {
      if (!motionOn()) { draw(0); return; }
      st.pulse = 0; st.pulseT0 = now(); st.kick += 0.32;
      wake();
    }
    function setHeart(on) {
      st.heartTarget = on ? 1 : 0.22;
      if (!motionOn()) { st.heartI = st.heartTarget; draw(0); } else wake();
    }
    function onScroll() {
      if (!motionOn()) return;
      st.rotTarget = (window.scrollY || 0) * 0.0019;
      wake();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        st.inView = es[es.length - 1].isIntersecting;
        if (st.inView) { if (busy()) wake(); else draw(0); }
        else if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; lastT = 0; }
      }).observe(canvas);
    }
    function relayout() { if (size()) { if (st.raf) return; draw(0); } }
    if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(canvas);
    window.addEventListener('resize', relayout);
    window.addEventListener('hram:layout', relayout);
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) wake(); });
    motionSubs.push(function (on) { if (on) { onScroll(); wake(); } else settle(); });

    size();
    if (motionOn()) replay(); else settle();
    return {
      replay: replay, pulse: pulse, setHeart: setHeart, rotate: function (angle) { spin = angle; if (!st.raf) draw(0); },
      box: function () { return { top: box.top, bottom: box.bottom, left: box.left, right: box.right }; },
      info: function () { return { straws: N, heart: heartCount, octahedra: nOct, tassels: nPyr, animating: !!st.raf, intro: st.intro, frames: st.frames, heartI: st.heartI }; }
    };
  }

  var sodas = null, sc = $('[data-sodas]');
  try { sodas = sc ? initSodas(sc) : null; } catch (e) { sodas = null; }
  var rp = $('[data-replay]'), rpWrap = $('[data-replay-wrap]'), replayToken = 0;
  function figRegion() {
    var c = sc.getBoundingClientRect(), bx = sodas.box(), w = rpWrap.getBoundingClientRect();
    return { top: c.top + bx.top - 6, bottom: Math.max(c.top + bx.bottom + 6, w.bottom), beam: c.top, centre: c.top + (bx.top + bx.bottom) / 2 };
  }
  function figShown(r, ih) {
    if (r.bottom - r.top + 16 <= ih) return r.top >= -1 && r.bottom <= ih + 1;
    return r.centre >= ih * 0.25 && r.centre <= ih * 0.75;
  }
  // Своя плавная прокрутка к фигуре. Как только человек сам крутит колесо, касается экрана, жмёт клавишу
  // прокрутки или страница сдвинулась не нами — просто перестаём двигать: его прокрутку не трогаем,
  // вступление за экраном не запускаем.
  function glideTo(target, token, done) {
    var y0 = window.scrollY, dist = target - y0, dur = Math.min(760, Math.max(340, Math.abs(dist) * 0.9));
    var t0 = now(), expected = y0, took = false;
    var KEYS = { ArrowUp: 1, ArrowDown: 1, PageUp: 1, PageDown: 1, Home: 1, End: 1, ' ': 1, Spacebar: 1 };
    function user(e) { if (e.type !== 'keydown' || KEYS[e.key]) took = true; }
    var pas = { passive: true };
    window.addEventListener('wheel', user, pas); window.addEventListener('touchstart', user, pas); window.addEventListener('keydown', user, true);
    function end(ok) {
      window.removeEventListener('wheel', user, pas); window.removeEventListener('touchstart', user, pas); window.removeEventListener('keydown', user, true);
      if (token === replayToken) done(ok);
    }
    function frame() {
      if (token !== replayToken || took || Math.abs(window.scrollY - expected) > 3) return end(false);
      var k = Math.min(1, (now() - t0) / dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      window.scrollTo({top:Math.round(y0 + dist * e),behavior:'instant'});
      expected = window.scrollY;
      if (k < 1) requestAnimationFrame(frame); else end(true);
    }
    requestAnimationFrame(frame);
  }
  function requestReplay() {
    if (!sodas || !motionOn()) return;
    var token = ++replayToken, ih = window.innerHeight, r = figRegion();
    if (figShown(r, ih)) { sodas.replay(); return; }
    var y = window.scrollY, m = 12, max = Math.max(0, doc.documentElement.scrollHeight - ih);
    var lo = y + r.bottom + m - ih, hi = y + Math.min(r.top, r.beam) - m, target;
    if (hi >= lo) target = lo <= 0 ? 0 : Math.min(Math.max(y, lo), hi);   // целиком: к началу страницы, если влезает, иначе минимальный сдвиг
    else target = y + r.centre - ih / 2;                                     // выше экрана: центр орнамента посередине
    target = Math.round(Math.max(0, Math.min(max, target)));
    if (Math.abs(target - y) < 1.5) { sodas.replay(); return; }
    rp.setAttribute('aria-busy', 'true');
    glideTo(target, token, function (ok) {
      rp.removeAttribute('aria-busy');
      if (ok && motionOn() && figShown(figRegion(), window.innerHeight)) sodas.replay();
    });
  }
  if (rp) rp.addEventListener('click', requestReplay);
  $('.hero-cta a[href="#steps"]')?.addEventListener('click', function (event) {
    if (sodas && motionOn() && !event.defaultPrevented && !event.button &&
        !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) sodas.pulse();
  });
  if (!sodas && rpWrap) rpWrap.hidden=true;
  motionSubs.push(function (on) { if (!on) { replayToken++; if (rp) rp.removeAttribute('aria-busy'); } });

  /* ---------- Расчёт ---------- */
  function initCalc(box) {
    var input = $('[data-calc-input]', box), field = $('[data-calc-field]', box), err = $('[data-calc-error]', box);
    var formula = $('[data-calc-formula]', box), vis = $('[data-calc-vis]', box), sr = $('[data-calc-sr]', box);
    var chips = $$('[data-calc-set]', box), cap=$('[data-calc-cap]');
    const threshold = $('#minimum').textContent;
    const note = doc.createElement('strong');
    note.className = 'minimum-note';
    note.textContent = threshold;
    const factor=new Intl.NumberFormat(window.PARISH.t.locale).format(0.012);
    var baseDesc = input.getAttribute('aria-describedby') || '';
    var ERR = window.PARISH.t.calcInvalid;
    var shown = null, tw = 0, srT = 0, lastValid = null;
    function setVis(c) { vis.textContent = c == null ? '—' : money(c); }
    function tweenTo(target) {
      if (tw) { cancelAnimationFrame(tw); tw = 0; }
      if (!motionOn() || shown == null || target == null || shown === target) { shown = target; setVis(target); return; }
      var from = shown, t0 = now();
      (function f() {
        var k = Math.min(1, (now() - t0) / 520), e = 1 - Math.pow(1 - k, 3);
        shown = Math.round(from + (target - from) * e); setVis(shown);
        if (k < 1) tw = requestAnimationFrame(f); else { tw = 0; shown = target; setVis(target); }
      })();
    }
    function say(text, instant) {
      clearTimeout(srT);
      if (instant) sr.textContent = text; else srT = setTimeout(function () { sr.textContent = text; }, 600);
    }
    function render(byUser, instant) {
      var r = parseAmount(input.value);
      if (r.cents != null) {
        var s = shareCents(r.cents);
        formula.textContent = money(r.cents) + ' × ' + factor + ' = ' + money(s);
        if (s < 300) formula.append(note);
        if (cap) cap.textContent=cap.dataset.template.replace('{sum}',money(r.cents)).replace('{total}',money(s));
        if (cap && s < 300) cap.append(' ', threshold);
        if (err.textContent) err.textContent = '';
        input.removeAttribute('aria-invalid'); field.removeAttribute('data-invalid');
        input.setAttribute('aria-describedby', baseDesc);
        tweenTo(s); say(s < 300 ? money(s) + '. ' + threshold : money(s), instant);

        if (sodas) { sodas.setHeart(true); if (byUser && s !== lastValid) sodas.pulse(); }
        lastValid = s;
      } else {
        tweenTo(null); say('—', instant);
        if(cap) cap.textContent='';
        if (r.empty) {
          formula.textContent = '—';
          if (err.textContent) err.textContent = '';
          input.removeAttribute('aria-invalid'); field.removeAttribute('data-invalid');
          input.setAttribute('aria-describedby', baseDesc);
        } else {
          formula.textContent = '';
          if (err.textContent !== ERR) err.textContent = ERR;
          input.setAttribute('aria-invalid', 'true'); field.setAttribute('data-invalid', '');
          input.setAttribute('aria-describedby', (err.id + ' ' + baseDesc).trim());
        }

        if (sodas) sodas.setHeart(false);
        lastValid = null;
      }
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', String(r.cents != null && r.cents === parseInt(c.getAttribute('data-calc-set'), 10) * 100));
      });
    }
    input.addEventListener('input', function () { render(true, false); });
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        input.value = c.getAttribute('data-calc-set').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
        render(true, true);
      });
    });
    render(false, true);
    motionSubs.push(function (on) {
      if (!on && tw) render(false, true);
    });
    return { render: render };
  }
  var calcBox = $('[data-calc]'), calc = calcBox ? initCalc(calcBox) : null;
  applyMotion();
(()=>{
'use strict';
const api={createSodas:initSodas,parseAmount,money,sodas,motionOn};
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
const TAU=Math.PI*2,{sin,cos,min,max,sqrt,pow}=Math;
const random=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const mode=()=>api.motionOn();
const dlg=$('#gallery'), rod=$('#sculpture'), mainRod=$('[data-sodas]');
const themes=[
 {sky:['#050e26','#132b54','#17637a','#dcad92'],light:'66,239,198',tail:'123,106,254',wave:'117,240,230',glint:'244,245,226',sea:'#071935'},
 {sky:['#150f2d','#40244a','#9d4f61','#ffbf7e'],light:'255,161,70',tail:'250,79,141',wave:'255,199,124',glint:'255,225,172',sea:'#1b182e'},
 {sky:['#060b22','#162054','#4b5e9f','#acbddd'],light:'155,191,255',tail:'161,101,250',wave:'123,169,255',glint:'215,244,255',sea:'#081333'}
];
let choice=0, figure=null, angle=0, starTime=0, pageTime=0, plotTime=0, filmTime=0;
const rgba=(v,a)=>'rgba('+v+','+max(0,min(1,a))+')';
function setup(el,cap=1.6){
 const w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return null;
 const d=min(cap,window.devicePixelRatio||1,sqrt(3500000/(w*h)));
 el.width=Math.round(w*d);el.height=Math.round(h*d);
 const c=el.getContext('2d'); if(!c)return null;
 c.setTransform(el.width/w,0,0,el.height/h,0,0);
 return{el,c,w,h,d};
}
function grad(c,x,y,u,v,stops){
 const g=c.createLinearGradient(x,y,u,v);
 for(let [p,color] of stops)g.addColorStop(p,color);
 return g;
}
function glow(c,x,y,r,color,a=1,squash=1){
 c.save();c.translate(x,y);c.scale(1,squash);
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,rgba(color,a));g.addColorStop(.24,rgba(color,a*.64));
 g.addColorStop(.6,rgba(color,a*.2));g.addColorStop(1,rgba(color,0));
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}
function point(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function line(c,x,y,u,v,color,b=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=b;c.stroke();
}
function sparkle(c,x,y,r,col,a){
 glow(c,x,y,r*3.1,col,a*.45);
 c.save();c.translate(x,y);c.scale(r,r);
 c.beginPath();c.moveTo(0,-1.7);
 c.quadraticCurveTo(.04,-.085,.94,0);c.quadraticCurveTo(.04,.085,0,1.7);
 c.quadraticCurveTo(-.04,.085,-.94,0);c.quadraticCurveTo(-.04,-.085,0,-1.7);
 c.fillStyle=rgba(col,a);c.fill();c.restore();
}
function ring(c,x,y,r,col,lw=.8,a=0,b=TAU){
 c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(x,y,r,a,b);c.stroke();
}
function pine(c,x,y,t,rand){
 const wr=t*(.1+.055*rand());
 c.beginPath();c.moveTo(x,y-t);
 for(let i=1;i<=9;i++){
  const u=i/9,b=y-t+u*t;
  c.lineTo(x-u*wr*(.78+rand()*.45),b);c.lineTo(x-.36*u*wr,b-.035*t);
 }
 c.lineTo(x,y);
 for(let i=9;i>0;i--){
  const u=i/9,b=y-t+u*t;
  c.lineTo(x+u*wr*(.84+rand()*.42),b);c.lineTo(x+.34*u*wr,b-t*.14);
 }
 c.closePath();c.fill();
}
/* The curtains consist of fine rays with a curved lower edge and a folded violet fringe. */
function curtain(c,w,h,H,k,t,rand){
 const shift=k===0?.34:.017,weight=k===0?.48:1;
 const density=1.12,unit=min(H*1.95,w);
 c.save();c.globalCompositeOperation='screen';
 for(let i=-1;i<w+1;i+=density){
  let x=i/w,z=x+shift;
  let ribbon=.54+.17*sin(z*6.9-.83)+.077*sin(z*18.6+1.6)+.026*cos(z*44-.7);
  let y=H*(ribbon+(k===0?-.2:.03))+.002*H*sin(143*z);
  let fold=(.52+.47*sin(z*16.7+.13))*(.48+.48*pow(Math.abs(cos(z*29.4)),3));
  let len=H*(.4+rand()*.15+fold*.35+.09*sin(46*z));
  let a=(.32+.46*fold+.11*sin(65*z)+.05*sin(390*z))*(.38+.59*rand())*weight;
  let tilt=(.54-x)*unit*.5+.013*unit*sin(z*13);
  const stroke=grad(c,i+tilt,y-len,i,y+len*.12,[
   [0,rgba(t.tail,0)],[.24,rgba(t.tail,a*.17)],[.54,rgba(t.wave,a*.17)],
   [.83,rgba(t.light,a*.73)],[.889,rgba(t.light,a)],[.898,rgba(t.glint,a*.6)],
   [.912,rgba(t.light,a*.42)],[1,rgba(t.light,0)]
  ]);
  line(c,i+tilt,y-len,i-tilt*.12,y+len*.12,stroke,density*1.18);
 }
 c.restore();
}
function landscape(el,kind,t){
 const s=setup(el);if(!s)return null;
 const {c,w,h,d}=s,home=kind==='home',dusk=kind==='dusk',small=w<(dusk?821:700);
 const rand=random(8013),H=h*(dusk?.66:home?(small?.49:.54):.68);
 const focus=dusk?(small?.63:.79):home?(small?.74:.78):.48;
 const moonX=(dusk?focus:home?.917:.786)*w,moonY=H*(dusk?.81:.34),mr=min(H,w)*(dusk?.101:.05);
 c.fillStyle=grad(c,0,0,0,H,[[0,t.sky[0]],[.44,t.sky[1]],[.865,t.sky[2]],[1,t.sky[3]]]);c.fillRect(0,0,w,h);
 glow(c,w*focus,.68*H,w*.46,t.tail,.24,.63);
 glow(c,w*focus,H,.34*w,dusk?'255,150,46':t.light,.56,.27);
 c.save();c.globalCompositeOperation='screen';
 for(let j=0;j<min(2400,w*H/315);j++){
  let x=rand()*w,y=rand()*H*.91,r=.24+pow(rand(),5)*1.03;
  point(c,x,y,r,rgba(j%5?t.glint:'255,205,127',(.17+rand()*.73)*(1-y/H*.82)));
  if(r>1.17)glow(c,x,y,6,t.glint,.3);
 }
 c.restore();
 if(!dusk){curtain(c,w,h,H,0,t,rand);curtain(c,w,h,H,1,t,rand)}
 else{
  c.save();c.globalCompositeOperation='screen';
  for(let n=0;n<36;n++){
    let x=rand()*w,y=H*(.2+.65*rand());
    glow(c,x,y,w*(.06+.23*rand()),'255,143,80',.08+.12*rand(),.012+.033*rand());
  }c.restore();
 }
 if(!home||w>700){
  glow(c,moonX,moonY,mr*5,t.glint,.24);
  glow(c,moonX,moonY,mr*2,t.glint,.22);
  if(dusk){
   point(c,moonX,moonY,mr,'#fff2c7');ring(c,moonX,moonY,mr*1.55,'#ffe9b680');
   for(let j=0;j<68;j++){
    let a=j*TAU/68,rr=mr*(j%2?1.88:2.24);
    line(c,moonX+1.64*mr*sin(a),moonY+1.64*mr*cos(a),moonX+rr*sin(a),moonY+rr*cos(a),'#ffd9a881',.72);
   }
  }else{
   c.save();c.translate(moonX,moonY);c.rotate(-.53);
   c.beginPath();c.arc(0,0,mr,-1.21,2.14,true);
   c.bezierCurveTo(-mr*.62,.26*mr,-mr*.56,-.52*mr,mr*cos(-1.21),mr*sin(-1.21));
   c.fillStyle=rgba(t.glint,.98);c.fill();c.restore();
   ring(c,moonX,moonY,mr*1.7,rgba(t.glint,.36),.8);sparkle(c,moonX+mr*1.7,moonY,4,t.glint,.93);
  }
 }
 const edge=(x,k)=>H-H*(.144-.045*k+(.042-.008*k)*sin(11*x+1.52*k)+.027*sin(23*x-.81*k)+.007*cos(81*x+1.85*k));
 const hills=dusk?['#75404e','#452947','#201c37']:['#1b3853','#102741','#071831'];
 for(let k=0;k<3;k++){
  c.fillStyle=hills[k];c.globalAlpha=k===0?.62:.91;c.beginPath();c.moveTo(0,H+1);
  for(let x=0;x<=w+3;x+=2)c.lineTo(x,edge(x/w,k));
  c.lineTo(w,H+1);c.closePath();c.fill();c.globalAlpha=1;
  if(k>0)for(let x=0;x<w;x+=.6+rand()*2.9){
   const b=min(H+1,edge(x/w,k)+2),ht=H*(.008+rand()*.022)*(k===2?1.62:.77);
   pine(c,x,b,ht,rand);
  }
 }
 c.fillStyle=dusk?'#171a32':'#08172c';c.fillRect(0,H-5,w,6);
 for(let j=0;j<32;j++){
  const x=(j%2?focus-.17:focus+.143)*w+(rand()-.5)*w*.12,y=H-5-rand()*5;
  glow(c,x,y,6,'255,164,50',.48);
  c.fillStyle=rgba('255,209,127',rand()*.54+.46);c.fillRect(x,y,1.5+rand()*1.7,1.5);
 }
 const lh=h-H;
 c.fillStyle=grad(c,0,H,0,h,[[0,t.sky[2]],[.38,t.sea],[1,'#08132a']]);c.fillRect(0,H,w,lh);
 const mirror=document.createElement('canvas');
 mirror.width=el.width;mirror.height=Math.ceil(H*d);
 mirror.getContext('2d').drawImage(el,0,0);
 // Reflect the sky one strip at a time. Longer displacement toward the foreground.
 c.save();
 for(let j=0;j<lh;j+=1.1){
  const u=j/lh,p=min(.996,j/H*1.3);
  const dx=(rand()-.5)*(3+u*72)+(sin(j*3.81)+cos(j*.34))*u*7;
  c.globalAlpha=(.56+.21*rand())*pow(1-u,1.35);
  c.drawImage(mirror,0,max(0,(H*(1-p)-2)*d),mirror.width,max(1.45*d,1),dx-20,H+j,w+40,1.45);
 }
 c.restore();
 glow(c,moonX,H+lh*.15,lh*.65,t.glint,.16,.29);
 for(let i=0;i<min(3600,w*lh/100);i++){
  let z=pow(rand(),1.7),x=(i%3?rand()*w:moonX+(rand()-.5)*(.022+.24*z)*w),y=H+lh*z;
  const moon=max(0,1-Math.abs(x-moonX)/(mr*.7+z*w*.2));
  c.fillStyle=rgba(moon>.4?t.glint:t.wave,(.04+rand()*.18+moon*moon*.49)*(1-z));
  c.fillRect(x,y,rand()*(3+37*z)+.8,.4+rand()*1.1);
 }
 for(let side of [-1,1]){
  const base=(side===1?w:0),end=w*(home?.15:.19);
  c.fillStyle=dusk?'#111327':'#061223';
  c.beginPath();c.moveTo(base,H);
  for(let j=0;j<=end;j+=3)c.lineTo(base-side*j,H+lh*(.012+.084*j/end+.007*sin(j*.052)));
  c.lineTo(base,H+lh*.135);c.closePath();c.fill();
  for(let j=0;j<=end;j+=1+rand()*3.5){
   const u=1-j/end;
   pine(c,base-side*j,H+lh*(.022+.077*j/end+.005*sin(j*.052)),H*(.03+.35*u*u)*(.4+.62*rand()),rand);
  }
 }
 c.fillStyle=grad(c,0,H,0,h,[[0,rgba('8,19,44',0)],[1,dusk?'#15162a':'#08142c']]);c.fillRect(0,H,w,lh);
 s.horizon=H;s.focus=focus;return s;
}
function heavens(bg,fg,kind,theme){
 const b=landscape(bg,kind,theme);if(!b)return;
 const s=setup(fg,1.26);if(!s)return;
 const {w,h}=s,rand=random(591);
 const points=Array.from({length:Math.round(min(112,w*h/4500))},(_,j)=>[rand()*w,rand()*b.horizon,rand(),j%8===0]);
 let el=kind==='home'?mainRod:rod,cr=el.getBoundingClientRect(),ar=fg.getBoundingClientRect();
 const box=(kind==='home'?api.sodas:figure)?.box();
 s.x=cr.left-ar.left+cr.width*.5;
 s.y=cr.top-ar.top+(box?box.top+(box.bottom-box.top)*.415:cr.height*.43);
 s.r=max(28,min(cr.width*.49,cr.height*.44));
 Object.assign(s,{b,theme,points,kind,start:-10,activity:0,mx:0,my:0});
 return s;
}
function shine(s,t){
 if(!s)return;
 const {c,w,h,x,y,r,b,theme,points}=s;
 c.clearRect(0,0,w,h);
 const pulse=mode()?min(1,max(0,(t-s.start)/1.84)):1;
 const peak=sin(pulse*Math.PI);
 c.save();c.globalCompositeOperation='screen';
 const a=t*.22;
 // The light follows the pointer without moving the text or the controls.
 glow(c,x+s.mx*r*.25,y+s.my*r*.25,r*1.12,'255,191,92',.095+.035*sin(t*.71)+peak*.12);
 if(s.activity>.02)glow(c,x+s.mx*r,y+s.my*r,r*.46,theme.wave,.16*s.activity);
 s.activity*=.94;
 for(const [u,v,f,bright] of points){
  let lum=.49+.47*sin(t*(.42+f)+f*29);
  if(bright)sparkle(c,u,v,1.25+f*3.8,theme.glint,lum);
  else point(c,u,v+sin(f*13+a)*1.8,.55+f*.7,rgba(theme.glint,lum));
 }
 // Soft moving streamers tracing the lower edge of the aurora
 for(let k=0;k<3;k++){
  const p=.47+.15*k+.042*sin(a*1.8+k*2);
  glow(c,w*p,b.horizon*(.38+.148*sin(a+k)),min(h*.28,w*.19),k===1?theme.tail:theme.light,.093+.05*sin(a*2+k),.69);
 }
 c.translate(x,y);
 if(r>70){
  c.save();c.rotate(.02*sin(a)-.075);
  ring(c,0,0,r*.946,'rgba(255,230,173,.21)',.8);
  ring(c,0,0,r*1.01,'rgba(255,237,192,.35)',.72,.35,1.96);
  ring(c,0,0,r*1.01,'rgba(255,237,192,.35)',.72,3.54,5.23);
  for(let i=0;i<96;i++){
   let f=TAU*i/96+Math.PI/8,tick=(i%12===0?.052:i%4===0?.029:.011),rad=r*.946;
   if(i%12===0)sparkle(c,cos(f)*rad,sin(f)*rad,3.5,'255,218,153',.65+.24*cos(a*3+f*4));
   if(i%12!==0)line(c,cos(f)*(rad+2),sin(f)*(rad+2),cos(f)*(rad+2+r*tick),sin(f)*(rad+2+r*tick),rgba('255,231,175',i%4?.32:.7),.82);
  }
  for(let i=0;i<2;i++){
   const f=.23+a*.41+Math.PI*i;
   ring(c,0,0,r*.946,'rgba(255,220,147,.6)',1.16,f-.16,f);
   sparkle(c,cos(f)*r*.946,sin(f)*r*.946,4.7+1.2*sin(2*a),'255,224,145',.96);
  }
  c.restore();
 }
 if(pulse<1){
  let spread=1-pow(1-pulse,3);
  ring(c,0,0,r*spread,rgba('255,216,145',peak*.55),1);
  for(let i=0;i<60;i++){
   let phase=TAU*i/60+spread*.21,d=r*spread*(.76+.35*cos(i*267.32));
   let px=d*cos(phase),py=d*sin(phase);
   line(c,px*.89,py*.89,px,py,rgba('250,212,134',peak*.54),.83);
   if(i%5===0)sparkle(c,px,py,2+peak*3,'255,216,139',peak);else point(c,px,py,1.4,rgba('255,220,140',peak));
  }
 }
 c.restore();
}
let home=null,full=null,plot=null,film=null,lastStep=12,pulseAt=-10;
const part=$('#part'),gpm=$('#gpm');
function calcShare(cents,step){return window.ParishMath.supportCents(cents,step)}
function shares(){
 const step=Number(part.value);
 const pct=percent(step);
 const amount=api.parseAmount(gpm.value);
 if(lastStep!==step){pulseAt=plotTime;wake()}
 lastStep=step;
 part.style.setProperty('--progress',((step-1)/11*100)+'%');
 const value=amount.cents!=null?calcShare(amount.cents,step):null;
 const small=value!=null&&value<300;
 const minimum=$('#minimum');
 minimum.classList.toggle('minimum-note',small);
 part.setAttribute('aria-valuetext',small?pct+' · '+api.money(value)+'. '+minimum.textContent:pct);
 $('#part-pct').textContent=pct;
 $('#sum-basis').textContent=amount.cents!=null?api.money(amount.cents):'—';
 $('#part-eur').textContent=value!=null?api.money(value):'—';
 $('#lights-label').textContent=step+' '+$('#lights-label').dataset.of+' 1\u00a0000';
 flower(plot,plotTime);
}
function botanics(){
 const s=setup($('#constellation'),2);if(!s)return;
 const r=min(s.w,s.h)*.46,points=[];
 for(let i=0;i<988;i++){
  const a=i*2.399963229728653,d=r*sqrt(.037+.82*(i+.5)/988);
  points.push([d*cos(a),d*sin(a),d/r,a]);
 }
 for(let i=0;i<12;i++)points.push([r*.133*sin(TAU*i/12),-r*.133*cos(TAU*i/12),.133,i*TAU/12]);
 return Object.assign(s,{r,points});
}
function flower(s,t){
 if(!s)return;
 const {c,w,h,r,points}=s;
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2);
 c.globalCompositeOperation='screen';
 const a=t*.22;
 const wave=mode()?min(1,max(0,(t-pulseAt)/1.45)):1;
 const flare=sin(wave*Math.PI);
 glow(c,0,0,r*.55,'247,165,51',.08+.012*lastStep+.12*flare);
 ring(c,0,0,r*.987,'#99f1d956',.76);
 for(let i=0;i<120;i++){
  let b=i*TAU/120;
  const scale=i%10===0?1.048:i%5===0?1.027:1.014;
  line(c,r*cos(b),r*sin(b),scale*r*cos(b),scale*r*sin(b),i%10===0?'#ffe5acbe':'#9bd8e276',.82);
 }
 c.save();c.rotate(.06*sin(a));
 for(let k=0;k<12;k++){
  c.rotate(TAU/12);c.beginPath();c.moveTo(0,-r*.15);
  c.bezierCurveTo(-.21*r,-.39*r,-.07*r,-.8*r,0,-r*.986);
  c.bezierCurveTo(.07*r,-.8*r,.21*r,-.39*r,0,-r*.15);
  c.strokeStyle=rgba(k<lastStep?'255,205,127':'124,217,222',k<lastStep?.25:.14);c.lineWidth=.85;c.stroke();
 }
 c.restore();
 if(flare>0)ring(c,0,0,r*(.14+.88*wave),rgba('255,209,127',.65*flare),1.1);
 c.save();c.rotate(a*.13);
 for(let i=0;i<988;i++){
   const [x,y,d,b]=points[i],f=.5+.5*cos(d*14-a*1.7+sin(b*5+a));
   const lum=.35+.44*f+.2*sin(b*6-a);
   const p=max(.87,r*.007)*(.6+f*.79);
   point(c,x,y,p,rgba(i%3?'116,233,226':'171,200,255',lum));
 }
 c.restore();
 ring(c,0,0,r*.133,'#ffdea04d',1);
 for(let j=0;j<12;j++){
  const [x,y]=points[988+j],lit=j<lastStep;
  if(lit){
   glow(c,x,y,r*.084,'254,167,47',.55+.21*sin(j+a*2));
   point(c,x,y,max(2,r*.017),'#ffe799');
   point(c,x,y,max(1.2,r*.009),'#fff9e7');
  }else ring(c,x,y,max(2,r*.014),'#80d4de91',1);
 }
 sparkle(c,0,0,r*(.031+.011*sin(a*3)+flare*.022),'255,219,145',.9);
 c.restore();
}
function weave(s,t){
 if(!s)return;
 let {c,w,h}=s,small=w<=820;
 const x=small?w*.5:w*.775,y=small?h*.43:h*.5,r=min(w*(small?.39:.212),h*(small?.41:.535));
 c.clearRect(0,0,w,h);c.save();c.translate(x,y);
 c.globalCompositeOperation='screen';
 glow(c,0,0,r*1.1,'255,150,64',.27);
 c.rotate(t*.018);
 for(let j=0;j<3;j++){
  c.save();
  c.rotate((j%2?-.072:.024)*t);
  let R=r*(1-j*.219);
  for(let i=0;i<112;i++){
   const a=TAU*i/112,off=(.33-.081*j+.025*sin(t*.4+j))*TAU;
   const hi=.2+.68*pow(cos(4*a+t*.17),4);
   const col=(j===0?'255,199,112':j===1?'132,229,224':'255,213,147');
   line(c,cos(a)*R,sin(a)*R,cos(a+off)*R,sin(a+off)*R,rgba(col,.53*hi),.85);
   point(c,cos(a)*R,sin(a)*R,i%7?1.05:1.9,rgba(col,hi+.09));
   if(!(i%14))sparkle(c,cos(a)*R,sin(a)*R,2.4+j*.86,col,hi);
  }
  c.restore();
 }
 for(let k=0;k<8;k++){
  c.rotate(Math.PI/4);c.beginPath();c.moveTo(0,-r*.55);c.lineTo(r*.145,-r*.275);c.lineTo(0,0);c.lineTo(-r*.145,-r*.275);c.closePath();c.strokeStyle='#ffcb84ad';c.lineWidth=1;c.stroke();
 }
 sparkle(c,0,0,r*.09,'255,225,164',.87);c.restore();
}
function resizeSky(){
 home=heavens($('#sky'),$('#stars'),'home',themes[choice]);
 if(home){home.start=pageTime<1?0:-10;shine(home,pageTime)}
}
function cinema(){
 if(!dlg.open)return;
 full=heavens($('#gallery-sky'),$('#gallery-stars'),'gallery',themes[choice]);
 if(full){full.start=starTime;shine(full,starTime)}
}
function stir(s,t){if(s&&mode()){s.start=t;wake()}}
function theme(i){
 choice=i;
 all('[data-tone]').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
 cinema();resizeSky();
}
function turnBy(da){
 angle+=da;
 if(figure)figure.rotate(angle);
}
const trigger=$('[data-gallery]');
trigger.hidden=typeof dlg.showModal!=='function'||!api.sodas;
trigger.setAttribute('aria-haspopup','dialog');
trigger.setAttribute('aria-controls','gallery');
trigger.addEventListener('click',()=>{
 if(dlg.open)return;
 dlg.showModal();
 if(!figure)figure=api.createSodas(rod);
 else{window.dispatchEvent(new Event('hram:layout'));figure.replay()}
 cinema();wake();
});
$('#leave').addEventListener('click',()=>dlg.close());
dlg.addEventListener('close',()=>{
 full=null;trigger.focus({preventScroll:true});render();wake();
});
$('#reduce').addEventListener('click',()=>$('[data-motion-toggle]').click());
$('#reset-garden').addEventListener('click',()=>{
 turnBy(-angle);if(figure)figure.replay();stir(full,starTime);
});
all('[data-tone]').forEach(el=>el.addEventListener('click',()=>theme(Number(el.dataset.tone))));
all('[data-turn]').forEach(el=>el.addEventListener('click',()=>turnBy(Number(el.dataset.turn)*Math.PI/8)));
let drag=null;
rod.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false||e.button!==0)return;
 drag={x:e.clientX,id:e.pointerId};
 rod.setPointerCapture(e.pointerId);
});
rod.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 turnBy((e.clientX-drag.x)*Math.PI/max(120,rod.clientWidth*.44));drag.x=e.clientX;
});
for(const event of ['pointerup','lostpointercapture','pointercancel'])rod.addEventListener(event,()=>drag=null);
function follow(e,s){
 if(!mode()||!s||e.pointerType==='touch')return;
 const br=s.el.getBoundingClientRect();
 s.mx=(e.clientX-br.left-s.x)/s.r;s.my=(e.clientY-br.top-s.y)/s.r;
 s.activity=1;
 wake();
}
$('.hero').addEventListener('pointermove',e=>follow(e,home),{passive:true});
rod.addEventListener('pointermove',e=>follow(e,full),{passive:true});
$('[data-replay]').addEventListener('click',()=>stir(home,pageTime));
all('[data-calc-set]').forEach(b=>b.addEventListener('click',()=>{shares();stir(home,pageTime)}));
gpm.addEventListener('input',()=>{shares();if(api.parseAmount(gpm.value).cents!=null)stir(home,pageTime)});
part.addEventListener('input',shares);
// One value across the two views. The percentage slider never changes the 1.2% ceiling.
const groupAmount=$('#gpm-amount');
function syncAmount(){
 if(groupAmount.value===gpm.value)return;
 groupAmount.value=gpm.value;
 groupAmount.dispatchEvent(new Event('input',{bubbles:true}));
}
gpm.addEventListener('input',syncAmount);
all('[data-calc-set]').forEach(b=>b.addEventListener('click',syncAmount));
groupAmount.addEventListener('input',()=>{
 if(groupAmount.value===gpm.value)return;
 gpm.value=groupAmount.value;
 calc.render(true,true);
 shares();
});
window.addEventListener('pageshow',()=>{
 if(groupAmount.value!=='3000'&&gpm.value==='3000')gpm.value=groupAmount.value;
 calc.render(false,true);syncAmount();shares();
});

const v={sky:false,constellation:false,weave:false,dusk:false};
// Freeze on the last painted frame while the guide is being read.
const idleMs=8000;
let raf=0,last=0,restAt=0;
function render(){
 if(dlg.open){shine(full,starTime);return}
 if(v.sky)shine(home,pageTime);
 if(v.constellation)flower(plot,plotTime);
 if(v.weave)weave(film,filmTime);
}
function active(){return mode()&&!document.hidden&&(dlg.open||v.sky||v.constellation||v.weave)}
function wake(){
 if(!active()){if(raf)cancelAnimationFrame(raf);raf=0;last=0;return}
 restAt=now()+idleMs;
 if(!raf)raf=requestAnimationFrame(tick);
}
function tick(t){
 raf=0;if(!active()){last=0;return}
 const dt=min(.08,(t-last)/1000);
 if(!last||dt>=.038){
  last=t;
  if(dlg.open)starTime+=dt;
  else{if(v.sky)pageTime+=dt;if(v.constellation)plotTime+=dt;if(v.weave)filmTime+=dt}
  render();
 }
 if(dlg.open||t<restAt)raf=requestAnimationFrame(tick);
 else last=0;
}
function refresh(id){
 if(id==='sky')resizeSky();
 if(id==='constellation'){plot=botanics();flower(plot,plotTime)}
 if(id==='weave'){film=setup($('#weave'));weave(film,filmTime)}
 if(id==='dusk')landscape($('#dusk'),'dusk',themes[1]);
}
const ids=Object.keys(v);
function visible(id,val){
 v[id]=val;
 if(val)refresh(id);
 wake();
}
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>visible(e.target.id,e.isIntersecting)));
 ids.forEach(id=>io.observe($('#'+id)));
 const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('lit');reveal.unobserve(e.target)}
 }),{threshold:.08});
 all('.chapter,.video,.help,.faq,.steps,.src,.hero-cap,.hero-notes').forEach(el=>reveal.observe(el));
}else ids.forEach(id=>visible(id,true));
const resizes=new Map();
function schedule(id){
 clearTimeout(resizes.get(id));
 resizes.set(id,setTimeout(()=>{
  if(id==='gallery-sky')cinema();else if(v[id])refresh(id)
 },105));
}
if('ResizeObserver' in window){
 const ro=new ResizeObserver(entries=>entries.forEach(e=>schedule(e.target.id)));
 [...ids,'gallery-sky'].forEach(id=>ro.observe($('#'+id)));
}else window.addEventListener('resize',()=>[...ids,'gallery-sky'].forEach(schedule));
function motion(){
 $('#reduce').setAttribute('aria-pressed',String(mode()));
 $('#reduce').disabled=restrictedMotion();
 if(!mode()){
  if(home){home.mx=home.my=home.activity=0}
  if(full){full.mx=full.my=full.activity=0}
 }
 render();wake();
}
new MutationObserver(motion).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
document.addEventListener('visibilitychange',wake);
window.addEventListener('scroll',wake,{passive:true});
window.addEventListener('keydown',wake);
window.addEventListener('pointerdown',wake,{passive:true});
shares();motion();
})();
})();
