/* Summit IT Services home page (v3, apps first): hero entrance, receipt, pinned demo-app tour, count-ups,
   scroll effects and the rent-vs-own calculator. Works in English and Spanish, and without motion when the visitor asks for less. */
(() => {
  const root = document.documentElement, ES = root.lang === 'es';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const ease = t => 1 - Math.pow(1 - t, 3);
  const seen = (el, fn, opt) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) return fn();
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), opt || { threshold: .3 });
    io.observe(el);
  };
  const tween = (el, from, to, ms, fmt) => {
    if (still || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), id = (el._tw = (el._tw || 0) + 1);
    const step = now => {
      if (el._tw !== id) return;
      const k = Math.min(1, (now - t0) / ms);
      el.textContent = fmt(from + (to - from) * ease(k));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // hero entrance: split the headline into words, then play once the fonts are in (the inline head script plays it anyway at 2.5 s)
  const h1 = $('.h3 h1');
  if (h1 && !h1.children.length) {
    const words = h1.textContent.trim().split(/\s+/);
    h1.textContent = '';
    words.forEach((w, i) => {
      const o = document.createElement('span'), n = document.createElement('span');
      o.className = 'hw'; n.textContent = w; n.style.setProperty('--d', i); o.appendChild(n); h1.appendChild(o);
      if (i < words.length - 1) h1.appendChild(document.createTextNode(' '));
    });
    h1.classList.add('split');
  }
  let playAt = 0;
  const play = () => { if (playAt) return; playAt = performance.now(); requestAnimationFrame(() => root.classList.add('play')); };
  if (root.classList.contains('play')) playAt = performance.now() - 3000;
  else Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 700))]).then(play);

  // the receipt prints when it comes into view (after the hero has landed), then its bars draw
  const rc = $('#receipt');
  // (watch the wrapper: the receipt itself is clipped to nothing until it prints, so it never counts as visible)
  seen(rc && rc.parentElement, () => setTimeout(() => rc.classList.add('drawn'), still ? 0 : Math.max(0, (playAt || performance.now()) + 900 - performance.now())), { threshold: .2 });

  // the full suite: rules draw across row by row
  const sl = $('.slist');
  if (sl) { $$('li', sl).forEach((li, i) => li.querySelector('a').style.setProperty('--i', i)); seen(sl, () => sl.classList.add('seen'), { threshold: .15 }); }

  // device icons draw themselves once
  $$('.dv svg').forEach(svg => {
    const parts = $$('path,rect,circle,line,polyline,ellipse', svg).filter(p => p.getTotalLength);
    if (still || !parts.length) return;
    const lens = parts.map(p => { try { return p.getTotalLength(); } catch (e) { return 0; } });
    if (lens.some(l => !l)) return;
    parts.forEach((p, i) => { p.style.strokeDasharray = lens[i]; p.style.strokeDashoffset = lens[i]; });
    seen(svg, () => {
      const d = $$('.dv svg').indexOf(svg) * 180;
      parts.forEach((p, i) => {
        p.style.transition = `stroke-dashoffset 1.3s cubic-bezier(.3,.6,.2,1) ${d + i * 120}ms`;
        p.style.strokeDashoffset = 0;
        p.addEventListener('transitionend', () => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; p.style.transition = ''; }, { once: true });
      });
    }, { threshold: .6 });
  });

  // shipped-work numbers count up the first time they show
  $$('[data-count]').forEach(b => {
    const to = +b.dataset.count, pre = b.dataset.prefix || '';
    if (still || !to) return;
    const fmt = n => pre + Math.round(n).toLocaleString('en-US');
    b.textContent = fmt(0);
    seen(b, () => tween(b, 0, to, 1600, fmt), { threshold: .6 });
  });

  // demo apps: one tab per app (arrow keys move between tabs)
  const tabs = $$('.atab'), stage = $('#astage'), atabs = stage && $('.apin', stage);
  let pinned = false, cur = 0, lockUntil = 0;
  const pick = (t, focus) => {
    cur = tabs.indexOf(t);
    tabs.forEach(x => {
      const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus({ preventScroll: pinned });
  };
  // on big screens the tabs stay pinned while you scroll, and the scroll position picks the app
  const span = () => stage.offsetHeight - atabs.offsetHeight;
  const goTo = i => {
    if (!pinned) return;
    const top = stage.getBoundingClientRect().top + scrollY - parseFloat(stage.style.getPropertyValue('--pt'));
    lockUntil = performance.now() + 1000;
    scrollTo({ top: top + span() * (i + .5) / tabs.length, behavior: 'smooth' });
  };
  const choose = (t, focus) => { pick(t, focus); goTo(tabs.indexOf(t)); };
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => choose(t));
    t.addEventListener('keydown', ev => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
      if (d) { ev.preventDefault(); choose(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  const pinOK = matchMedia('(min-width: 981px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
  const layout = () => {
    if (!stage || tabs.length < 2) return;
    pinned = pinOK.matches;
    stage.classList.toggle('pin', pinned);
    if (!pinned) { stage.style.height = ''; return; }
    const h = atabs.offsetHeight, nav = ($('.nav') || { offsetHeight: 66 }).offsetHeight;
    stage.style.setProperty('--pt', Math.max(nav + 20, Math.min(nav + 56, (innerHeight - h) / 2 + nav / 2)) + 'px');
    stage.style.height = Math.round(h + (tabs.length - 1) * innerHeight * .65 + innerHeight * .25) + 'px';
  };

  // kinds of apps: words light up as the list passes the middle of the screen
  const kinds = $$('.kinds li');
  if (still) kinds.forEach(li => li.classList.add('lit'));

  let tick = false;
  const frame = () => {
    tick = false;
    if (pinned) {
      const pt = parseFloat(stage.style.getPropertyValue('--pt')) || 90;
      const p = Math.max(0, Math.min(1, (pt - stage.getBoundingClientRect().top) / span()));
      stage.style.setProperty('--ap', p.toFixed(4));
      const i = Math.min(tabs.length - 1, Math.floor(p * tabs.length));
      if (i !== cur && performance.now() > lockUntil) pick(tabs[i]);
    }
    if (kinds.length && !still) {
      const r = kinds[0].parentElement.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * .78 - r.top) / (r.height + innerHeight * .2)));
      kinds.forEach((li, i) => li.classList.toggle('lit', i < Math.ceil(p * kinds.length + .001) && p > 0));
    }
  };
  const ask = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { layout(); ask(); });
  if (pinOK.addEventListener) pinOK.addEventListener('change', () => { layout(); ask(); });
  addEventListener('load', () => { layout(); ask(); });
  layout(); frame();

  // rent vs own: monthly bill x years, and the month an app from $2,999 has paid for itself
  const bill = $('#cbill'), yrs = $('#cyears');
  if (bill && yrs) {
    const OWN = 2999, rent = $('#crent'), yout = $('#cyout'), pay = $('#cpay');
    let shown = null;
    const run = () => {
      const b = Math.max(0, Math.min(20000, +bill.value || 0)), y = +yrs.value, total = b * 12 * y;
      yout.textContent = y;
      if (shown === null) rent.textContent = money(total); else tween(rent, shown, total, 420, money);
      shown = total;
      if (!b) { pay.textContent = ES ? 'Escribe lo que pagas al mes.' : 'Enter what you pay each month.'; return; }
      const m = Math.ceil(OWN / b);
      pay.textContent = m <= 1
        ? (ES ? 'Una app desde $2,999 se paga sola en el primer mes.' : 'An app from $2,999 pays for itself in the first month.')
        : (ES ? `Una app desde $2,999 se paga sola en el mes ${m}.` : `An app from $2,999 pays for itself in month ${m}.`);
    };
    bill.addEventListener('input', run); yrs.addEventListener('input', run); run();
  }

  // common sets: fill the quote form with the set's pieces, then show the estimate (site.js SIT_ADD)
  $$('[data-set]').forEach(a => a.addEventListener('click', ev => {
    const box = $('.quote');
    if (!window.SIT_ADD || !box) return;          // without the form script the link still jumps to #quote
    ev.preventDefault();
    window.SIT_ADD(a.dataset.set.split(','), true);
    const nav = $('.nav'), y = box.getBoundingClientRect().top + scrollY - (nav ? nav.offsetHeight : 0) - 16;
    window.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
  }));
})();
