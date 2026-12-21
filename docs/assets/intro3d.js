/* Variant IV. Step progress stays in this page, with no form submission or storage. */
(() => {
  'use strict';
  const doc=document, $=(s,r=doc)=>r.querySelector(s), $$=(s,r=doc)=>[...r.querySelectorAll(s)];
  const motionOn=()=>doc.documentElement.dataset.motion==='on';
  function revealTarget(el) {
    for(let node=el;node;node=node.parentElement) if(node.matches('details')) node.open=true;
  }
  function visitHash() {
    const target=doc.getElementById(location.hash.slice(1));
    if(!target) return;
    if(target.closest('details:not([open])')){
      revealTarget(target);
      target.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  window.addEventListener('hashchange',visitHash);
  visitHash();
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey) return;
    const target=doc.getElementById(a.hash.slice(1));
    if (target) revealTarget(target);
    if (target && target === section) lightThread(target);
  });
  document.getElementById('screen')?.addEventListener('toggle',event=>{
    if(!event.target.open && !$('#stop-video').hidden) $('#stop-video').click();
  });
  function goTo(t) {
    if (!t) return;
    t.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto', block: 'start' });
    if (!t.hasAttribute('tabindex') && t.tabIndex < 0) t.setAttribute('tabindex', '-1');
    try { t.focus({ preventScroll: true }); } catch (e) { t.focus(); }
  }
  // Follow the native link. Its focus, scroll and browser history remain entirely native.
  let cancelThread;
  function lightThread(sec) {
    cancelThread?.();
    if (!motionOn() || !sec.classList.contains('is-one') ||
        !window.IntersectionObserver || !window.AbortController) return;
    const rail = $('[data-rail-wrap]', sec);
    const controller = new AbortController();
    const {signal} = controller;
    const observer = new IntersectionObserver(([entry]) => {
      if (signal.aborted || entry.intersectionRatio < .6) return;
      observer.disconnect();
      clearTimeout(timer);
      if (!motionOn() || !sec.classList.contains('is-one')) return stop();
      rail.classList.add('straw');
      timer = setTimeout(stop, 1250);
    }, {threshold: .6});
    let timer = setTimeout(stop, 2500);
    function stop() {
      controller.abort();
      observer.disconnect();
      clearTimeout(timer);
      rail.classList.remove('straw');
      cancelThread = null;
    }
    cancelThread = stop;
    for (const type of ['wheel','touchstart','pointerdown','keydown','pagehide']) {
      window.addEventListener(type,stop,{passive:true,signal});
    }
    // A native fragment navigation can emit popstate even when arriving at #steps.
    window.addEventListener('hashchange',()=>{ if (location.hash !== '#steps') stop(); },{signal});
    doc.addEventListener('gpm:motion-change',stop,{signal});
    doc.addEventListener('visibilitychange',stop,{signal});
    // Wrapped captions can extend below a short viewport even when the
    // current diamond is fully visible.
    observer.observe($('[aria-current="step"] .node', rail) || rail);
  }
  function initPlayer(sec) {
    const labels = sec.dataset;
    var steps = $$('.step', sec), rail = $$('[data-goto]', sec), railWrap = $('[data-rail-wrap]', sec), list = $('[data-list]', sec);
    var count = $('[data-count]', sec), prev = $('[data-prev]', sec), next = $('[data-next]', sec), modes = $$('[data-mode]', sec);
    var titles = steps.map(function (s) { return $('h3', s).textContent.replace(/\s+/g, ' ').trim(); });
    var i = 0, mode = 'one', last = steps.length - 1;
    function setP(p) { railWrap.style.setProperty('--p', Math.max(0, Math.min(1, p / last)).toFixed(4)); }
    function mark(el, cls, on) { el.classList.toggle(cls, on); }
    function render(dir) {
      steps.forEach(function (s, k) { mark(s, 'is-current', k === i); });
      rail.forEach(function (b, k) { if (k === i && mode === 'one') b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      prev.disabled = i === 0;
      next.textContent = i < last ? labels.nextLabel : labels.finish;
      if (i < last) {
        const title = doc.createElement('span');
        title.className = 'next-title';
        title.textContent = titles[i + 1];
        next.append(title);
      }
      count.textContent = mode === 'one' ? labels.stepWord + ' ' + (i + 1) + ' ' + labels.of + ' 5 · ' + titles[i] : labels.allLabel;
      if (mode === 'one') { setP(i); rail.forEach(function (b) { b.classList.remove('is-lit'); }); }
      railWrap.classList.toggle('has-spark', mode === 'one' && i > 0);
      if (dir && mode === 'one' && motionOn()) {
        var s = steps[i];
        s.classList.remove('enter-next', 'enter-prev', 'ignite'); void s.offsetWidth;
        s.classList.add(dir > 0 ? 'enter-next' : 'enter-prev', 'ignite');
      }
    }
    function keepInView() {
      var h = $('h3', steps[i]), r = h.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.8) h.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto', block: 'start' });
    }
    next.addEventListener('click', function () {
      if (i < last) { i++; render(1); keepInView(); }
      else goTo($('#faq h2') || $('#faq'));
    });
    prev.addEventListener('click', function () {
      if (i > 0) { i--; render(-1); keepInView(); }
      if (prev.disabled) next.focus();
    });
    rail.forEach(function (b, k) {
      b.addEventListener('click', function () {
        if (mode === 'one') { var d = k - i; i = k; render(d); keepInView(); }
        else goTo($('h3', steps[k]));
      });
    });
    $$('[data-done]', sec).forEach(function (cb, k) {
      var srd = $('[data-done-sr]', rail[k]);
      cb.addEventListener('change', function () { rail[k].classList.toggle('is-done', cb.checked); if (srd) srd.textContent = cb.checked ? ', ' + labels.doneLabel : ''; });
    });
    // «Все сразу»: нить загорается при прокрутке, как маршрут
    var ticking = false;
    function fill() {
      ticking = false;
      if (mode !== 'all') return;
      var y = window.innerHeight * 0.62, f, lit = 0;
      var nodes = steps.map(function (s) { var r = $('.step-n', s).getBoundingClientRect(); return r.top + r.height / 2; });
      var y0 = nodes[0], y1 = nodes[last];
      f = motionOn() ? (y - y0) / ((y1 - y0) || 1) : 1;
      f = Math.max(0, Math.min(1, f));
      list.style.setProperty('--fill', f.toFixed(4));
      steps.forEach(function (s, k) { var on = !motionOn() || nodes[k] <= y + 1; mark(s, 'is-lit', on); if (on) lit = k + 1; });
      rail.forEach(function (b, k) { b.classList.toggle('is-lit', k < lit); });
      setP(Math.max(0, lit - 1));
    }
    function onScroll() { if (mode === 'all' && !ticking) { ticking = true; requestAnimationFrame(fill); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('hram:layout', onScroll);
    // WebKit can retain the old pixel offset on rotation. Only re-align a
    // focused fragment that the reader has not scrolled away from.
    const orientation = matchMedia('(orientation: landscape)');
    let landscape = orientation.matches, pinned = false;
    const atSteps = () => doc.activeElement === sec && location.hash === '#steps';
    const aligned = () => Math.abs(sec.getBoundingClientRect().top - parseFloat(getComputedStyle(sec).scrollMarginTop)) < 3;
    function rememberStart() {
      if (orientation.matches === landscape) pinned = atSteps() && aligned();
    }
    sec.addEventListener('focus', rememberStart);
    window.addEventListener('scroll', rememberStart, {passive:true});
    orientation.addEventListener?.('change', () => {
      landscape = orientation.matches;
      if (pinned && atSteps()) requestAnimationFrame(() => {
        if (atSteps() && !aligned()) sec.scrollIntoView({block:'start',behavior:'instant'});
      });
    });
    document.addEventListener('gpm:motion-change',function () { if (mode === 'all') fill(); });
    modes.forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-mode');
        modes.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        sec.classList.toggle('is-one', mode === 'one'); sec.classList.toggle('is-all', mode === 'all');
        if (mode === 'all') fill(); else steps.forEach(function (s) { s.classList.remove('is-lit'); });
        render(0);
      });
    });
    sec.classList.add('is-one');
    render(0);
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { sec.classList.add('is-arrived'); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(railWrap);
    }
    rail.forEach((button,k)=>button.addEventListener('keydown',e=>{
      const delta={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
      const index=e.key==='Home'?0:e.key==='End'?last:delta?(k+delta+steps.length)%steps.length:null;
      if(index===null) return;
      e.preventDefault();
      rail[index].focus({preventScroll:true});
      rail[index].click();
    }));
  }
  const section=$('[data-player]');
  if(section) initPlayer(section);
})();
