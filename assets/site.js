/* Summit IT Services - menu, filters, reveal, quote form with live estimate */
/* Language: the Spanish page (/es/) has <html lang="es">. L(en, es) picks the visitor's language. Data sent to the
   dashboard stays in English (plus lang: 'es'), so the owner's lead list reads the same for every visitor. */
const SIT_ES = (document.documentElement.lang || '').toLowerCase().startsWith('es');
const L = (en, es) => (SIT_ES ? es : en);
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // menu
  const burger = $('.burger'), links = $('.links');
  if (burger) {
    burger.onclick = () => { const o = links.classList.toggle('open'); burger.setAttribute('aria-expanded', o); };
    $$('.links a').forEach(a => a.onclick = () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', false); });
  }

  // section headings: wrap each word so it can slide up out of a mask when the heading scrolls in
  $$('.shead h2, .ctaband h2').forEach(h => {
    if (h.children.length) return;
    const words = h.textContent.trim().split(/\s+/);
    h.textContent = '';
    words.forEach((w, i) => { const o = document.createElement('span'), n = document.createElement('span'); o.className = 'w'; n.textContent = w; n.style.setProperty('--d', i); o.appendChild(n); h.appendChild(o); if (i < words.length - 1) h.appendChild(document.createTextNode(' ')); });
    h.classList.add('split'); if (!h.closest('.rv')) h.classList.add('rv');
  });
  // reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.rv').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  // cards in one grid arrive one after another, not all at once
  $$('.rv').forEach(el => { const sib = [...el.parentElement.children].filter(c => c.classList.contains('rv')); const i = sib.indexOf(el); if (i > 0) el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms'; });

  // hero ridges + photo drift at different speeds; the How-it-works trail fills in gold as you scroll through it
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroEl = $('.hero'), trail = $('.trail'), marks = trail ? $$('.tmark', trail) : [];
  let tick = false;
  const frame = () => {
    tick = false;
    if (heroEl && !still) { const y = Math.min(scrollY, heroEl.offsetHeight); heroEl.style.setProperty('--sy', y + 'px'); heroEl.style.setProperty('--hf', Math.max(0, 1 - y / 900).toFixed(3)); }
    const max = document.documentElement.scrollHeight - innerHeight; document.documentElement.style.setProperty('--sp', max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0);
    if (trail && marks.length) {
      const top = trail.getBoundingClientRect().top, c = marks.map(m => m.offsetTop + m.offsetHeight / 2 + m.parentElement.offsetTop);
      const t0 = c[0], t1 = c[c.length - 1], reach = innerHeight * .62 - top;
      const fill = still ? (reach > t0 ? t1 - t0 : 0) : Math.max(0, Math.min(t1, reach) - t0);
      trail.style.setProperty('--t0', t0 + 'px'); trail.style.setProperty('--t1', t1 + 'px'); trail.style.setProperty('--tf', fill + 'px');
      marks.forEach((m, i) => m.parentElement.classList.toggle('lit', c[i] <= t0 + fill + 1));
    }
  };
  const ask = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); ask();

  // prices count up from zero the first time the pricing cards come into view
  if (!still && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const tn = [...e.target.childNodes].find(n => n.nodeType === 3 && /\$[\d,]+/.test(n.textContent)); if (!tn) return;
      const orig = tn.textContent, to = +orig.match(/\$([\d,]+)/)[1].replace(/,/g, ''), t0 = performance.now(), dur = 900;
      const step = now => { const k = Math.min(1, (now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        tn.textContent = orig.replace(/\$[\d,]+/, '$' + v.toLocaleString('en-US')); if (k < 1) requestAnimationFrame(step); else tn.textContent = orig; };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    $$('.plan .ours').forEach(el => cio.observe(el));
  }

  // EN | ES toggle: the thumb slides toward the language you picked, and finishes sliding on the new page
  const here = SIT_ES ? 'es' : 'en', root = document.documentElement;
  try {
    const from = sessionStorage.getItem('sitLangFrom'); sessionStorage.removeItem('sitLangFrom');
    if (from && from !== here && !still) { root.classList.add('lang-from-' + from); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('lang-from-' + from))); }
  } catch (e) { /* private mode: no slide-in, the switch still works */ }
  $$('.topbar .lang a, .foot .langlink a').forEach(a => a.addEventListener('click', () => {
    const to = a.getAttribute('lang') || (a.getAttribute('href').includes('/es') ? 'es' : 'en'); if (to === here) return;
    root.classList.add('lang-go-' + to); try { sessionStorage.setItem('sitLangFrom', here); } catch (e) { }
  }));

  // sample filters
  $$('.filters button').forEach(b => b.onclick = () => {
    $$('.filters button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const c = b.dataset.cat;
    if (c !== 'all') $('.samples').classList.add('open');
    $$('.samples .wcard').forEach(card => { card.hidden = c !== 'all' && card.dataset.cat !== c; if (!card.hidden) card.classList.add('in'); });
  });
  // phones: show 6 samples first, the rest on request
  const more = $('.moreline .more');
  if (more) more.onclick = () => { $('.samples').classList.add('open'); $$('.samples .wcard').forEach(c => c.classList.add('in')); };

  // mobile sticky CTA: show after the hero, hide while the quote form is on screen
  const m = $('.mcta'), hero = $('.hero'), quote = $('#quote');
  if (m && hero && quote) {
    const upd = () => { const h = hero.getBoundingClientRect().bottom < 0, q = quote.getBoundingClientRect(); const inQ = q.top < innerHeight && q.bottom > 0; m.classList.toggle('show', h && !inQ); };
    addEventListener('scroll', upd, { passive: true }); upd();
  }
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  // "Pick your business": a button swaps the laptop + phone to that kind of site. It plays through the types on its own
  // (a bar fills inside the current button) until the visitor picks one, and pauses while the hero is off screen.
  const pks = $$('.pk'), pkd = $('#pkd'), pkm = $('#pkm'), pkgo = $('.pk-go');
  if (pks.length && pkd && pkm && pkgo) {
    const base = (pkd.querySelector('img').getAttribute('src') || '').replace(/[^/]+$/, '');
    const swap = (vp, src) => { const im = new Image(); im.alt = ''; im.className = 'in'; im.src = src;
      im.onload = () => { vp.appendChild(im); setTimeout(() => [...vp.querySelectorAll('img')].slice(0, -1).forEach(x => x.remove()), 600); }; };
    let cur = 0, timer = null, auto = !still;
    const show = (i, user) => {
      cur = i; const b = pks[i], slug = b.dataset.slug;
      pks.forEach(x => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('auto', auto && x === b); });
      swap(pkd, base + slug + '.webp'); swap(pkm, base + slug + '_m.webp');
      pkgo.href = '/' + slug + '/'; pkgo.querySelector('b').textContent = b.dataset.name;
      if (user) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: still ? 'auto' : 'smooth' });
    };
    const AUTO_MS = 4500;
    const tick = () => { clearTimeout(timer); if (!auto) return; timer = setTimeout(() => { show((cur + 1) % pks.length); tick(); }, AUTO_MS); };
    pks.forEach((b, i) => b.addEventListener('click', () => { auto = false; clearTimeout(timer); show(i, true); }));
    // preload the next pictures so each swap is instant
    pks.forEach(b => { new Image().src = base + b.dataset.slug + '.webp'; new Image().src = base + b.dataset.slug + '_m.webp'; });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { if (!auto) return; if (e.isIntersecting) { show(cur); tick(); } else clearTimeout(timer); })).observe($('.hero'));
    else tick();
  }

  // Cloudflare Turnstile: an invisible spam check run when a form is sent. If it cannot run, the request still goes through.
  let tsId = null, tsDone = null;
  window.SIT_TS = key => new Promise(res => {
    let over = false; const fin = v => { if (!over) { over = true; res(v || ''); } };
    if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) key = '1x00000000000000000000AA';   // Cloudflare's always-pass test key for local previews
    if (!key || !window.turnstile) return fin('');
    setTimeout(() => fin(''), 5000); tsDone = fin;
    try {
      if (tsId === null) { const box = document.createElement('div'); document.body.appendChild(box);
        tsId = turnstile.render(box, { sitekey: key, execution: 'execute', language: L('en', 'es'), callback: t => tsDone && tsDone(t), 'error-callback': () => { tsDone && tsDone(''); return true; } }); }
      else turnstile.reset(tsId);
      turnstile.execute(tsId);
    } catch (e) { fin(''); }
  });

  // ---------------------------------------------------------------- quote form
  const f = $('#qf'); if (!f) return;
  const t0 = Date.now();
  const steps = $$('.qstep', f), bars = $$('.prog i', f), names = L(['What you need', 'Your business', 'The details', 'How to reach you'], ['Lo que necesitas', 'Tu negocio', 'Los detalles', 'Cómo contactarte']);
  let cur = 0;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const vals = n => $$('[name="' + n + '"]:checked', f).map(i => i.value);
  const val = n => { const el = f.elements[n]; if (!el) return ''; if (el instanceof RadioNodeList) return el.value || ''; return (el.value || '').trim(); };

  // Prices are "from" figures. Typical = published Colorado / US price ranges (see the pricing sources).
  const TIER = {
    starter: { n: 'One-page website', ours: 549, mk: [1850, 2600], d: [5, 7] },
    business: { n: 'Business website', ours: 1299, mk: [2500, 7500], d: [14, 21] },
    store: { n: 'Booking / online-store site', ours: 1999, mk: [4000, 8000], d: [21, 28] },
    app: { n: 'Web app with logins', ours: 2999, mk: [10000, 25000], d: [28, 42] }
  };
  // Spanish names for the estimate lines (shown only; the dashboard gets the English ones)
  const LINE_ES = { 'One-page website': 'Sitio de una página', 'Business website': 'Sitio web de negocio', 'Booking / online-store site': 'Sitio con reservas o tienda en línea',
    'Web app with logins': 'App web con usuarios', '6–10 pages': '6–10 páginas', '10+ pages': '10+ páginas', 'Spanish version': 'Versión en español',
    'Writing + photo help': 'Ayuda con textos y fotos', '1 automation': '1 automatización', '2-3 automations': '2-3 automatizaciones', '4+ automations': '4+ automatizaciones',
    'Google Business Profile setup': 'Perfil de Google Business' };
  const AUTO = { '1': { ours: 249, mk: [500, 1500], n: 1 }, '2-3': { ours: 629, mk: [1000, 4500], n: 3 }, '4+': { ours: 999, mk: [2000, 6000], n: 4 } };

  function estimate() {
    const sv = vals('services'), ft = vals('features'), pages = val('pages'), content = val('content'), autos = val('autos') || '1';
    const lines = []; let ours = 0, lo = 0, hi = 0, d0 = 0, d1 = 0;
    const siteWanted = sv.some(s => ['website', 'redesign', 'booking', 'store', 'app'].includes(s));
    if (siteWanted) {
      let k = 'business';
      if (sv.includes('app') || ft.includes('logins')) k = 'app';
      else if (sv.includes('booking') || sv.includes('store') || ft.includes('booking') || ft.includes('payments') || ft.includes('shop')) k = 'store';
      else if (pages === '1') k = 'starter';
      const t = TIER[k]; lines.push([t.n, t.ours]); ours += t.ours; lo += t.mk[0]; hi += t.mk[1]; d0 = t.d[0]; d1 = t.d[1];
      if (k === 'business' || k === 'store') {
        if (pages === '6-10') { lines.push(['6–10 pages', 349]); ours += 349; d0 += 3; d1 += 5; }
        if (pages === '10+') { lines.push(['10+ pages', 749]); ours += 749; d0 += 5; d1 += 10; }
      }
      // apps come in English and Spanish as standard (home page, 'Built in'), so only sites pay for the Spanish version
      if (ft.includes('spanish') && k !== 'app') { lines.push(['Spanish version', 249]); ours += 249; d0 += 2; d1 += 4; }
      if (content === 'help') { lines.push(['Writing + photo help', 199]); ours += 199; d0 += 3; d1 += 5; }
    }
    if (sv.includes('automation')) {
      const a = AUTO[autos] || AUTO['1'];
      lines.push([a.n === 1 ? '1 automation' : (autos + ' automations'), a.ours]); ours += a.ours; lo += a.mk[0]; hi += a.mk[1];
      if (siteWanted) { d1 += 3; } else { d0 = 3; d1 = a.n === 1 ? 7 : a.n * 4; }
    }
    if (sv.includes('gbp')) { lines.push(['Google Business Profile setup', 129]); ours += 129; lo += 300; hi += 2200; if (!d1) { d0 = 2; d1 = 4; } }
    const care = sv.includes('care'), video = sv.includes('video');
    if (!lines.length && video) return { videoOnly: true, care };
    if (!lines.length && care) return { careOnly: true };
    if (!lines.length) return null;
    const span = (d, w) => d1 <= 8 ? (d0 === d1 ? d0 + ' ' + d : d0 + '–' + d1 + ' ' + d) : Math.max(1, Math.round(d0 / 7)) + '–' + Math.ceil(d1 / 7) + ' ' + w;
    const tier = siteWanted ? (sv.includes('app') || ft.includes('logins') ? 'app' : 'site') : '';
    return { lines, ours, lo, hi, time: span('days', 'weeks'), time_es: span('días', 'semanas'), care, video, tier, sv, ft };
  }

  // 12-14 upsell: up to two things people often add to what they picked, each one tap (ticks the matching box in the form)
  function bumps(e) {
    const out = [], has = s => e.sv.includes(s);
    if (e.tier && !has('gbp')) out.push(['gbp', L('Google Maps listing', 'Ficha en Google Maps'), '+$129', L('Most local searches end on the map.', 'La mayoría de las búsquedas locales terminan en el mapa.')]);
    if (e.tier === 'app' && !has('automation')) out.push(['automation', L('An automation', 'Una automatización'), '+$249', L('For example, a Monday report by email.', 'Por ejemplo, un reporte por correo cada lunes.')]);
    if (e.tier === 'site' && !e.ft.includes('spanish')) out.push(['f:spanish', L('Spanish version', 'Versión en español'), '+$249', L('For Spanish-speaking customers and staff.', 'Para clientes y personal que hablan español.')]);
    if (!e.tier && has('automation') && !has('gbp')) out.push(['gbp', L('Google Maps listing', 'Ficha en Google Maps'), '+$129', L('Most local searches end on the map.', 'La mayoría de las búsquedas locales terminan en el mapa.')]);
    if (!e.care) out.push(['care', L('Care plan', 'Plan de soporte'), e.tier === 'app' ? L('$39/mo', '$39/mes') : L('from $29/mo', 'desde $29/mes'), L('Updates, backups and small changes. Cancel any time.', 'Actualizaciones, copias de seguridad y cambios pequeños. Cancela cuando quieras.')]);
    if (!out.length) return '';
    return '<div class="bumps"><p>' + L('Often added', 'Lo que más se suma') + '</p>' + out.slice(0, 2).map(b =>
      '<button type="button" class="bump" data-add="' + b[0] + '"><span class="bpl" aria-hidden="true">+</span><span><b>' + b[1] + '</b><small>' + b[3] + '</small></span><em>' + b[2] + '</em></button>').join('') + '</div>';
  }

  const out = $('#est');
  function render() {
    const e = estimate();
    if (!e) { out.innerHTML = '<p class="empty">' + L('Pick what you need and your estimate appears here: what others usually charge, our price, and how long it takes.', 'Elige lo que necesitas y aquí aparece tu estimado: lo que otros suelen cobrar, nuestro precio y cuánto tarda.') + '</p>'; return; }
    const vid = L('Shorts &amp; Reels videos', 'Videos para Shorts y Reels');
    if (e.videoOnly) {
      out.innerHTML = '<div class="row"><span>' + vid + '</span><b>' + L('Quoted after a quick chat', 'Precio tras una charla breve') + '</b></div><p class="fine">' +
        L('Tell us how many videos you need and what to feature. We send a fixed price before any work starts.', 'Cuéntanos cuántos videos necesitas y qué quieres mostrar. Te enviamos un precio fijo antes de empezar.') + '</p>';
      return;
    }
    if (e.careOnly) {
      out.innerHTML = '<div class="row"><span>' + L('Care plan', 'Plan de soporte') + '</span><b class="big">$29<small style="font-size:.9rem;font-weight:500">' + L('/mo', '/mes') + '</small></b></div><div class="row"><span>' + L('Typical elsewhere', 'Precio típico en otros lados') + '</span><b class="them">$75–200' + L('/mo', '/mes') + '</b></div><p class="fine">' +
        L('Hosting checks, backups, security updates and small changes every month. Cancel any time.', 'Revisión del hosting, copias de seguridad, actualizaciones y cambios pequeños cada mes. Cancela cuando quieras.') + '</p>';
      return;
    }
    const save = e.lo ? Math.max(0, Math.round((1 - e.ours / e.lo) * 100)) : 0;
    out.innerHTML =
      '<div class="row"><span>' + L('Typical price elsewhere', 'Precio típico en otros lados') + '</span><b class="them">' + money(e.lo) + '–' + money(e.hi) + '</b></div>' +
      '<div class="row"><span>' + L('Our estimate', 'Nuestro estimado') + '</span><b><span class="big">' + L('from ', 'desde ') + money(e.ours) + '</span>' + (save >= 10 ? '<br><span class="save">' + L('about ' + save + '% under the typical low end', 'cerca de ' + save + '% menos que el precio típico más bajo') + '</span>' : '') + '</b></div>' +
      '<div class="row"><span>' + L('Estimated timeline', 'Tiempo estimado') + '</span><b>' + L(e.time, e.time_es) + '</b></div>' +
      '<ul class="lines">' + e.lines.map(l => '<li><span>' + L(l[0], LINE_ES[l[0]] || l[0]) + '</span><span>' + money(l[1]) + '</span></li>').join('') + (e.video ? '<li><span>' + vid + '</span><span>' + L('quoted after the chat', 'precio tras la charla') + '</span></li>' : '') + '</ul>' +
      bumps(e) +
      '<div class="sup"><b style="color:#fff">' + L('Support after launch:', 'Soporte después del lanzamiento:') + '</b> ' +
      (e.care && e.tier === 'app' ? L('30 days of free fixes. Then your app care plan, $39/mo per app.', '30 días de arreglos gratis. Después, tu plan de soporte para la app, $39/mes por app.') :
      L('30 days of free fixes. Then ' + (e.care ? 'your care plan from $29/mo (typical $75–200/mo).' : 'an optional care plan from $29/mo, or pay only when you need a change.'),
        '30 días de arreglos gratis. Después, ' + (e.care ? 'tu plan de soporte desde $29/mes (lo típico es $75–200/mes).' : 'un plan de soporte opcional desde $29/mes, o pagas solo cuando necesites un cambio.'))) + '</div>' +
      '<p class="fine">' + L('An estimate, not a bill. After a free chat and a free mockup you get a fixed price in writing, and you pay nothing until you approve it.',
        'Es un estimado, no una factura. Después de una charla y un diseño de muestra gratis recibes un precio fijo por escrito, y no pagas nada hasta que lo apruebes.') + '</p>';
  }
  f.addEventListener('change', render); f.addEventListener('input', render); render();
  // tick a box from outside the current step (estimate add-ons, the "sets" on the home page); keys: service value or f:<feature>
  window.SIT_ADD = (keys, only) => {
    if (only) $$('[name="services"]', f).forEach(i => { i.checked = false; });
    keys.forEach(k => { const [n, v] = k.startsWith('f:') ? ['features', k.slice(2)] : ['services', k];
      const i = f.querySelector('[name="' + n + '"][value="' + v + '"]'); if (i) i.checked = true; });
    if (only && f.elements.autos) f.elements.autos.value = '1';
    f.dispatchEvent(new Event('change'));
    const box = out.closest('.est'); if (box) { box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash'); }
  };
  out.addEventListener('click', ev => { const b = ev.target.closest('.bump'); if (!b) return; SIT_ADD([b.dataset.add]);
    const nb = out.querySelector('.bump') || out; nb.focus && nb.focus({ preventScroll: true }); });

  // show the automation count only when automation is picked
  const autoRow = $('#autoRow');
  const syncAuto = () => { if (autoRow) autoRow.hidden = !vals('services').includes('automation'); };
  f.addEventListener('change', syncAuto); syncAuto();

  // steps
  function show(i) {
    cur = i; steps.forEach((s, k) => s.classList.toggle('on', k === i)); bars.forEach((b, k) => b.classList.toggle('on', k <= i));
    $('.stepname', f).textContent = L('Step ', 'Paso ') + (i + 1) + L(' of ', ' de ') + steps.length + ' · ' + names[i];
    $('#qerr').textContent = '';
    const top = f.getBoundingClientRect().top; if (top < 0 || top > innerHeight * .6) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function check(i) {
    const err = $('#qerr');
    if (i === 0 && !vals('services').length) { err.textContent = L('Pick at least one thing you need.', 'Elige al menos una opción.'); return false; }
    if (i === 1 && !val('business')) { err.textContent = L('What is the business called? A working name is fine.', '¿Cómo se llama tu negocio? Un nombre provisional está bien.'); f.elements.business.focus(); return false; }
    if (i === 3) {
      if (!val('name')) { err.textContent = L('Please add your name.', 'Escribe tu nombre, por favor.'); f.elements.name.focus(); return false; }
      const em = val('email'), ph = val('phone');
      if (!em && !ph) { err.textContent = L('Add an email or a phone number so we can reply.', 'Agrega un correo o un teléfono para poder responderte.'); f.elements.email.focus(); return false; }
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err.textContent = L('That email doesn’t look right.', 'Ese correo no parece correcto.'); f.elements.email.focus(); return false; }
      if (ph && ph.replace(/\D/g, '').length < 10) { err.textContent = L('Please include the area code in the phone number.', 'Incluye el código de área en el teléfono, por favor.'); f.elements.phone.focus(); return false; }
    }
    return true;
  }
  $$('[data-next]', f).forEach(b => b.onclick = () => { if (check(cur)) show(cur + 1); });
  $$('[data-back]', f).forEach(b => b.onclick = () => show(cur - 1));

  // submit -> the dashboard API (which also copies it to the Google Sheet). If that fails, straight to the Sheet (Apps Script).
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (!check(3)) return;
    const e = estimate() || {};
    const data = {
      name: val('name'), email: val('email'), phone: val('phone'), contact_pref: val('contact_pref'), best_time: val('best_time'),
      business: val('business'), type: val('type'), town: val('town'), current_site: val('current_site'),
      services: vals('services').join(', '), pages: val('pages'), features: vals('features').join(', '), content: val('content'),
      timeline: val('timeline'), budget: val('budget'), autos: vals('services').includes('automation') ? val('autos') : '',
      est_ours: e.ours ? money(e.ours) : (e.careOnly ? '$29/mo' : ''), est_typical: e.lo ? money(e.lo) + '–' + money(e.hi) : '', est_time: e.time || '',
      est_lines: (e.lines || []).map(l => l[0] + ' ' + money(l[1])).join('; '),
      heard: val('heard'), message: val('message'), website_hp: val('website_hp'), t: String(Date.now() - t0), page: location.href, lang: L('en', 'es')
    };
    const btn = $('#qsend'), err = $('#qerr');
    const ep = f.dataset.endpoint, backup = f.dataset.backup;
    btn.disabled = true; btn.textContent = L('Sending…', 'Enviando…'); err.textContent = '';
    const tick = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg>';
    // Stopgap only while no Sheet endpoint is built in: hand the request to the visitor's email app.
    if (!ep) {
      const body = Object.entries(data).filter(([k, v]) => v && !['website_hp', 't', 'page'].includes(k)).map(([k, v]) => k.replace(/_/g, ' ') + ': ' + v).join('\n');
      location.href = 'mailto:' + f.dataset.mail + '?subject=' + encodeURIComponent('Quote request: ' + (data.business || data.name)) + '&body=' + encodeURIComponent(body);
      f.innerHTML = '<div class="done">' + tick + '<h3>Almost done</h3><p>Your email app should open with your request filled in. Press <b>Send</b> and we reply within one business day.</p>' +
        '<p class="muted small">Nothing opened? Email us at <a href="mailto:' + f.dataset.mail + '">' + f.dataset.mail + '</a>.</p></div>';
      return;
    }
    // Never opens an email app. Dashboard first; the Sheet directly as the backup so a request is never lost.
    const tok = await window.SIT_TS(f.dataset.ts);   // sent to the dashboard only, not to the Sheet backup
    let ok = false;
    for (let i = 0; i < 2 && !ok; i++) {
      try { const r = await fetch(ep, { method: 'POST', body: new URLSearchParams({ ...data, cf_token: tok }) }); ok = r.ok && (await r.json()).status === 'ok'; }
      catch (x) { await new Promise(r => setTimeout(r, 800)); }
    }
    for (let i = 0; i < 3 && backup && !ok; i++) {
      try { await fetch(backup, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) }); ok = true; }
      catch (x) { await new Promise(r => setTimeout(r, 1200 * (i + 1))); }
    }
    if (!ok) {
      btn.disabled = false; btn.textContent = L('Try again', 'Intentar de nuevo');
      err.innerHTML = L('We couldn’t send that just now (check your connection), so your answers are still here. Press “Try again”, or email us at ',
        'No se pudo enviar ahora (revisa tu conexión). Tus respuestas siguen aquí. Presiona “Intentar de nuevo” o escríbenos a ') + '<a href="mailto:' + f.dataset.mail + '">' + f.dataset.mail + '</a>.';
      return;
    }
    const first = data.name.split(' ')[0].replace(/[<>&"]/g, '');
    if (SIT_ES) {
      f.innerHTML = '<div class="done">' + tick + '<h3>¡Gracias, ' + first + '!</h3><p>Recibimos tu solicitud. ' +
        (data.email ? 'Te llegará un correo de confirmación con tu estimado. ' : '') +
        'Te respondemos en un día hábil con algunas preguntas y una hora para tu diseño de muestra gratis.</p><p class="muted small">Tu estimado: ' +
        (data.est_ours ? 'desde ' + data.est_ours + (e.time_es ? ', unas ' + e.time_es : '') : 'lo vemos juntos') + '.</p></div>';
      return;
    }
    f.innerHTML = '<div class="done">' + tick +
      '<h3>Thanks, ' + (first || 'we got it') + '!</h3><p>Your request is in. ' +
      (data.email ? 'A confirmation with your estimate is on its way to your inbox. ' : '') +
      'We reply within one business day with a few questions and a time for your free mockup.</p><p class="muted small">Your estimate: ' + (data.est_ours ? 'from ' + data.est_ours + (data.est_time ? ', about ' + data.est_time : '') : 'we will work it out together') + '.</p></div>';
  });
})();

/* nav: shadow once scrolled, highlight the section in view */
(function () {
  const nav = document.querySelector('.nav'); if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30); addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const links = [...document.querySelectorAll('.links a')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { links.forEach(a => a.classList.remove('on')); const a = map.get(e.target.id); if (a) a.classList.add('on'); } }), { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
})();

// sample promo videos: start muted when on screen (unless the device asks for reduced motion), pause off screen.
// A play button shows whenever a video is not playing (reduced motion, Low Power Mode, in-app browsers); tapping it plays with sound.
(() => {
  const figs = [...document.querySelectorAll('.reel')]; if (!figs.length) return;
  const vids = figs.map(f => f.querySelector('video'));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>';
  const OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m23 9-6 6M17 9l6 6"/></svg>';
  const load = v => { if (!v.getAttribute('src')) { v.src = v.dataset.src; v.load(); } };
  const setSound = (v, on) => { v.muted = !on; const b = v.parentNode.querySelector('.snd'); b.setAttribute('aria-pressed', on); b.innerHTML = on ? ON : OFF; };
  const soundOnly = v => { vids.forEach(o => { if (o !== v && !o.muted) setSound(o, false); }); setSound(v, true); };
  const playWithSound = v => {
    load(v); soundOnly(v);
    v.play().catch(() => { setSound(v, false); v.play().catch(() => {}); });   // sound refused: at least play muted
  };
  figs.forEach((f, i) => {
    const v = vids[i];
    v.addEventListener('playing', () => f.classList.add('on'));
    v.addEventListener('pause', () => f.classList.remove('on'));
    f.querySelector('.pbtn').addEventListener('click', () => playWithSound(v));
    const toggle = () => { if (v.paused) return playWithSound(v); if (v.muted) soundOnly(v); else setSound(v, false); };
    f.querySelector('.snd').addEventListener('click', toggle); v.addEventListener('click', toggle);
  });
  const io = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting && en.intersectionRatio >= .55) { load(v); if (!calm) v.play().catch(() => {}); }
    else if (!v.paused) { v.pause(); if (!v.muted) setSound(v, false); }
  }), { threshold: [0, .55] });
  vids.forEach(v => io.observe(v));
})();


// quick request: name + phone or email (+ optional need), same endpoint and Sheet fallback as the full form
(() => {
  const q = document.getElementById('qq'); if (!q) return;
  const t0 = Date.now(), err = document.getElementById('qqerr'), btn = document.getElementById('qqsend');
  q.addEventListener('submit', async ev => {
    ev.preventDefault(); err.textContent = '';
    const fld = k => q.elements.namedItem(k);
    const name = fld('name').value.trim(), reach = fld('reach').value.trim(), need = fld('need').value.trim();
    const isMail = reach.includes('@'), digits = reach.replace(/\D/g, '');
    if (!name) { err.textContent = L('Please add your name.', 'Escribe tu nombre, por favor.'); fld('name').focus(); return; }
    if (isMail ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(reach) : digits.length < 10) { err.textContent = L('Please add a phone number (10 digits) or an email address.', 'Escribe un teléfono (10 dígitos) o un correo.'); fld('reach').focus(); return; }
    const data = { name, email: isMail ? reach : '', phone: isMail ? '' : reach, contact_pref: isMail ? 'email' : 'text', message: need ? 'Quick request: ' + need : 'Quick request (call back)',
      heard: '', website_hp: fld('website_hp').value, t: String(Date.now() - t0), page: location.href, lang: L('en', 'es') };
    btn.disabled = true; btn.textContent = L('Sending…', 'Enviando…');
    const tok = await window.SIT_TS(q.dataset.ts);
    let ok = false;
    for (let i = 0; i < 2 && !ok; i++) {
      try { const r = await fetch(q.dataset.endpoint, { method: 'POST', body: new URLSearchParams({ ...data, cf_token: tok }) }); ok = r.ok && (await r.json()).status === 'ok'; }
      catch (x) { await new Promise(r => setTimeout(r, 800)); }
    }
    for (let i = 0; i < 3 && q.dataset.backup && !ok; i++) {
      try { await fetch(q.dataset.backup, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) }); ok = true; }
      catch (x) { await new Promise(r => setTimeout(r, 1200 * (i + 1))); }
    }
    if (!ok) { btn.disabled = false; btn.textContent = L('Try again', 'Intentar de nuevo'); err.textContent = L('That didn’t go through (check your connection). Please try again.', 'No se pudo enviar (revisa tu conexión). Inténtalo de nuevo.'); return; }
    const first = name.split(' ')[0].replace(/[<>&"]/g, '');
    q.innerHTML = '<div class="done"><h3>' + L('Thanks, ', '¡Gracias, ') + first + '!</h3><p>' +
      L('We’ll ' + (isMail ? 'email' : 'text or call') + ' you within one business day.', 'Te ' + (isMail ? 'escribimos por correo' : 'enviamos un texto o te llamamos') + ' en un día hábil.') + '</p></div>';
  });
})();

// visitors from Facebook / Instagram (link tag ?from=fb… or a Facebook referrer): greet them and point to the quick request
(() => {
  const from = (new URLSearchParams(location.search).get('from') || '').toLowerCase();
  const fb = /^(fb|facebook|ig|insta)/.test(from) || /facebook\.com|instagram\.com/.test(document.referrer);
  const pill = document.getElementById('tbpill'), text = document.getElementById('tbtext'), link = document.getElementById('tblink');
  if (!fb || !pill || !text || !link) return;
  pill.textContent = L('Hi from ', 'Hola desde ') + (/ig|insta/.test(from) || /instagram/.test(document.referrer) ? 'Instagram' : 'Facebook');
  text.innerHTML = L('Free live mockup in <b>1–2 days</b>. Custom apps from <b>$2,999</b>, one time.', 'Diseño de muestra gratis en <b>1–2 días</b>. Apps a la medida desde <b>$2,999</b>, un solo pago.');
  const tel = document.querySelector('a.tel[data-show]');   // Spanish page: the call/text line instead of the form
  if (SIT_ES && tel) { link.firstChild.textContent = 'Llama o escribe: ' + tel.dataset.show + ' '; link.setAttribute('href', tel.getAttribute('href')); }
  else { link.firstChild.textContent = L('Leave your number ', 'Deja tu número '); link.setAttribute('href', '#qq'); }
})();
