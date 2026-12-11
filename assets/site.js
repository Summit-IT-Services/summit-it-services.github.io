/* Summit IT Services - menu, filters, reveal, quote form with live estimate */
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

  // reveal on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.rv').forEach(el => io ? io.observe(el) : el.classList.add('in'));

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

  // ---------------------------------------------------------------- quote form
  const f = $('#qf'); if (!f) return;
  const t0 = Date.now();
  const steps = $$('.qstep', f), bars = $$('.prog i', f), names = ['What you need', 'Your business', 'The details', 'How to reach you'];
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
      if (ft.includes('spanish')) { lines.push(['Spanish version', 249]); ours += 249; d0 += 2; d1 += 4; }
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
    const time = d1 <= 8 ? (d0 === d1 ? d0 + ' days' : d0 + '–' + d1 + ' days') : Math.max(1, Math.round(d0 / 7)) + '–' + Math.ceil(d1 / 7) + ' weeks';
    return { lines, ours, lo, hi, time, care, video };
  }

  const out = $('#est');
  function render() {
    const e = estimate();
    if (!e) { out.innerHTML = '<p class="empty">Pick what you need and your estimate appears here: what others usually charge, our price, and how long it takes.</p>'; return; }
    if (e.videoOnly) {
      out.innerHTML = '<div class="row"><span>Shorts &amp; Reels videos</span><b>Quoted after a quick chat</b></div><p class="fine">Tell us how many videos you need and what to feature. We send a fixed price before any work starts.</p>';
      return;
    }
    if (e.careOnly) {
      out.innerHTML = '<div class="row"><span>Care plan</span><b class="big">$29<small style="font-size:.9rem;font-weight:500">/mo</small></b></div><div class="row"><span>Typical elsewhere</span><b class="them">$75–200/mo</b></div><p class="fine">Hosting checks, backups, security updates and small changes every month. Cancel any time.</p>';
      return;
    }
    const save = e.lo ? Math.max(0, Math.round((1 - e.ours / e.lo) * 100)) : 0;
    out.innerHTML =
      '<div class="row"><span>Typical price elsewhere</span><b class="them">' + money(e.lo) + '–' + money(e.hi) + '</b></div>' +
      '<div class="row"><span>Our estimate</span><b><span class="big">from ' + money(e.ours) + '</span>' + (save >= 10 ? '<br><span class="save">about ' + save + '% under the typical low end</span>' : '') + '</b></div>' +
      '<div class="row"><span>Estimated timeline</span><b>' + e.time + '</b></div>' +
      '<ul class="lines">' + e.lines.map(l => '<li><span>' + l[0] + '</span><span>' + money(l[1]) + '</span></li>').join('') + (e.video ? '<li><span>Shorts &amp; Reels videos</span><span>quoted after the chat</span></li>' : '') + '</ul>' +
      '<div class="sup"><b style="color:#fff">Support after launch:</b> 30 days of free fixes. Then ' + (e.care ? 'your care plan from $29/mo (typical $75–200/mo).' : 'an optional care plan from $29/mo, or pay only when you need a change.') + '</div>' +
      '<p class="fine">An estimate, not a bill. After a free chat and a free mockup you get a fixed price in writing, and you pay nothing until you approve it.</p>';
  }
  f.addEventListener('change', render); f.addEventListener('input', render); render();

  // show the automation count only when automation is picked
  const autoRow = $('#autoRow');
  const syncAuto = () => { if (autoRow) autoRow.hidden = !vals('services').includes('automation'); };
  f.addEventListener('change', syncAuto); syncAuto();

  // steps
  function show(i) {
    cur = i; steps.forEach((s, k) => s.classList.toggle('on', k === i)); bars.forEach((b, k) => b.classList.toggle('on', k <= i));
    $('.stepname', f).textContent = 'Step ' + (i + 1) + ' of ' + steps.length + ' · ' + names[i];
    $('#qerr').textContent = '';
    const top = f.getBoundingClientRect().top; if (top < 0 || top > innerHeight * .6) f.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function check(i) {
    const err = $('#qerr');
    if (i === 0 && !vals('services').length) { err.textContent = 'Pick at least one thing you need (or "Not sure yet").'; return false; }
    if (i === 1 && !val('business')) { err.textContent = 'What is the business called? A working name is fine.'; f.elements.business.focus(); return false; }
    if (i === 3) {
      if (!val('name')) { err.textContent = 'Please add your name.'; f.elements.name.focus(); return false; }
      const em = val('email'), ph = val('phone');
      if (!em && !ph) { err.textContent = 'Add an email or a phone number so we can reply.'; f.elements.email.focus(); return false; }
      if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { err.textContent = 'That email doesn’t look right.'; f.elements.email.focus(); return false; }
      if (ph && ph.replace(/\D/g, '').length < 10) { err.textContent = 'Please include the area code in the phone number.'; f.elements.phone.focus(); return false; }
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
      heard: val('heard'), message: val('message'), website_hp: val('website_hp'), t: String(Date.now() - t0), page: location.href
    };
    const btn = $('#qsend'), err = $('#qerr');
    const ep = f.dataset.endpoint, backup = f.dataset.backup;
    btn.disabled = true; btn.textContent = 'Sending…'; err.textContent = '';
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
    let ok = false;
    for (let i = 0; i < 2 && !ok; i++) {
      try { const r = await fetch(ep, { method: 'POST', body: new URLSearchParams(data) }); ok = r.ok && (await r.json()).status === 'ok'; }
      catch (x) { await new Promise(r => setTimeout(r, 800)); }
    }
    for (let i = 0; i < 3 && backup && !ok; i++) {
      try { await fetch(backup, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) }); ok = true; }
      catch (x) { await new Promise(r => setTimeout(r, 1200 * (i + 1))); }
    }
    if (!ok) {
      btn.disabled = false; btn.textContent = 'Try again';
      err.innerHTML = 'We couldn’t send that just now (check your connection), so your answers are still here. Press “Try again”, or email us at <a href="mailto:' + f.dataset.mail + '">' + f.dataset.mail + '</a>.';
      return;
    }
    f.innerHTML = '<div class="done">' + tick +
      '<h3>Thanks, ' + (data.name.split(' ')[0] || 'we got it').replace(/[<>&"]/g, '') + '!</h3><p>Your request is in. ' +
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
    if (!name) { err.textContent = 'Please add your name.'; fld('name').focus(); return; }
    if (isMail ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(reach) : digits.length < 10) { err.textContent = 'Please add a phone number (10 digits) or an email address.'; fld('reach').focus(); return; }
    const data = { name, email: isMail ? reach : '', phone: isMail ? '' : reach, contact_pref: isMail ? 'email' : 'text', message: need ? 'Quick request: ' + need : 'Quick request (call back)',
      heard: '', website_hp: fld('website_hp').value, t: String(Date.now() - t0), page: location.href };
    btn.disabled = true; btn.textContent = 'Sending…';
    let ok = false;
    for (let i = 0; i < 2 && !ok; i++) {
      try { const r = await fetch(q.dataset.endpoint, { method: 'POST', body: new URLSearchParams(data) }); ok = r.ok && (await r.json()).status === 'ok'; }
      catch (x) { await new Promise(r => setTimeout(r, 800)); }
    }
    for (let i = 0; i < 3 && q.dataset.backup && !ok; i++) {
      try { await fetch(q.dataset.backup, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) }); ok = true; }
      catch (x) { await new Promise(r => setTimeout(r, 1200 * (i + 1))); }
    }
    if (!ok) { btn.disabled = false; btn.textContent = 'Try again'; err.textContent = 'That didn’t go through (check your connection). Please try again.'; return; }
    q.innerHTML = '<div class="done"><h3>Thanks, ' + name.split(' ')[0].replace(/[<>&"]/g, '') + '!</h3><p>We’ll ' + (isMail ? 'email' : 'text or call') + ' you within one business day.</p></div>';
  });
})();

// visitors from Facebook / Instagram (link tag ?from=fb… or a Facebook referrer): greet them and point to the quick request
(() => {
  const from = (new URLSearchParams(location.search).get('from') || '').toLowerCase();
  const fb = /^(fb|facebook|ig|insta)/.test(from) || /facebook\.com|instagram\.com/.test(document.referrer);
  const pill = document.getElementById('tbpill'), text = document.getElementById('tbtext'), link = document.getElementById('tblink');
  if (!fb || !pill || !text || !link) return;
  pill.textContent = 'Hi from ' + (/ig|insta/.test(from) || /instagram/.test(document.referrer) ? 'Instagram' : 'Facebook');
  text.innerHTML = 'Your free live mockup takes <b>1–2 days</b>. Websites from <b>$549</b>.';
  link.firstChild.textContent = 'Leave your number '; link.setAttribute('href', '#qq');
})();
