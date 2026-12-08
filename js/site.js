// Air Care site motion: a rebuild of the Pactum reference's motion (see framer33-pactum dossier, motion catalogue).
// Every effect runs for everyone, including Reduce Motion (owner rule). Nothing loops where nobody can see it.
(() => {
  const d = document, vh = () => innerHeight, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $ = s => d.querySelector(s), $$ = s => [...d.querySelectorAll(s)];

  // ---- character colour reveal: scroll-scrubbed, offset ["start 0.75","start 0.15"], reverses exactly ----
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const reveals = $$('.reveal').map(el => {
    const from = hex(el.dataset.from), to = hex(el.dataset.to), words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim()); el.textContent = '';
    const chars = [];
    words.forEach((w, wi) => {
      const ws = d.createElement('span'); ws.className = 'w'; ws.setAttribute('aria-hidden', 'true');
      const s = wi / words.length, e = (wi + 1) / words.length, step = (e - s) / w.length;
      [...w].forEach((c, ci) => { const sp = d.createElement('span'); sp.textContent = c; ws.appendChild(sp); chars.push({ sp, a: s + step * ci, b: s + step * (ci + 1) }); });
      el.appendChild(ws);
    });
    return { el, from, to, chars, last: -1 };
  });
  const updReveal = r => {
    const top = r.el.getBoundingClientRect().top, H = vh();
    const p = clamp((0.75 * H - top) / (0.6 * H));
    if (Math.abs(p - r.last) < 0.0005) return; r.last = p;
    for (const c of r.chars) { const t = clamp((p - c.a) / (c.b - c.a)); c.sp.style.color = `rgb(${r.from.map((f, i) => Math.round(f + (r.to[i] - f) * t)).join(',')})`; }
  };

  // ---- nav: hide on scroll down, show on scroll up; light variant over light sections; CTAs hidden while the home hero shows ----
  const nav = $('#nav'), dock = $('#dock'), hero = $('.hero'), heroBg = $('#heroBg'), talk = $('#talk'), talkT = $('#talkT');
  const aimg = $('.aimg-in');
  const firstScreen = $('.hero, .phead, .bhead, .legal, .consult');
  let lastY = scrollY, talkS = 2, ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, H = vh();
    if (y > lastY + 2 && y > 98) nav.classList.add('hide'); else if (y < lastY - 2) nav.classList.remove('hide');
    lastY = y;
    let theme = 'dark';
    for (const s of themed) { const r = s.getBoundingClientRect(); if (r.top <= 50 && r.bottom > 50) { theme = s.dataset.theme; break; } }
    nav.classList.toggle('light', theme === 'light');
    const fs = firstScreen ? firstScreen.getBoundingClientRect().bottom : 0;
    nav.classList.toggle('top', fs > 120);
    d.body.classList.toggle('past-hero', fs < 0);
    // the Call/Book dock shows once the first screen is gone and the header (with its own Call/Book) has hidden, or always on phones
    dock.classList.toggle('show', fs < 80 && (nav.classList.contains('hide') || innerWidth < 1200));
    if (heroBg && y < H * 1.2) heroBg.style.transform = `translate(0,${(y * 0.1).toFixed(1)}px)`;
    reveals.forEach(updReveal);
    if (aimg) { const r = aimg.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) aimg.style.transform = `translate(0,${(clamp((H - r.top) / (H + r.height)) * 120 - 60).toFixed(1)}px)`; }
    if (talk) {
      const tr = talk.getBoundingClientRect(), target = 2 - clamp((H - tr.top) / tr.height);
      talkS += (target - talkS) * 0.25; if (Math.abs(target - talkS) < 0.001) talkS = target;
      const mx = Math.min(2, innerWidth * .96 / (talkT.offsetWidth || 1)); talkT.style.transform = `scale(${(1 + (talkS - 1) * (mx - 1)).toFixed(4)})`;
      if (talkS !== target) req(); // keep easing until settled, then stop (idle = 0 frames)
    }
  }
  const themed = $$('[data-theme]');
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); req();

  // ---- feature tabs: 4s per tab, progress bar, 1s image crossfade; only while visible ----
  const tabsEl = $('#tabs');
  if (tabsEl) {
    const tabs = $$('#tabs .tab'), imgs = $$('#tabimg img'); let ti = 0, tt, vis = false;
    const setTab = i => { tabs.forEach((t, k) => { t.classList.toggle('on', k === i); t.setAttribute('aria-pressed', k === i); }); imgs.forEach((m, k) => m.classList.toggle('on', k === i)); ti = i; clearTimeout(tt); if (vis) tt = setTimeout(() => setTab((ti + 1) % tabs.length), 4000); };
    tabs.forEach((t, i) => t.addEventListener('click', () => { const b = t.querySelector('.pb b'); t.classList.remove('on'); void b.offsetWidth; setTab(i); }));
    new IntersectionObserver(es => { vis = es[0].isIntersecting; tabsEl.classList.toggle('vis', vis); if (vis) setTab(ti); else clearTimeout(tt); }, { threshold: 0.2 }).observe(tabsEl);
  }

  // ---- appear on view (once): counters frame, step columns, service icons, consultation, counters in the checkerboard ----
  const countUp = (el, to, dur, pad) => { const t0 = performance.now(), ease = t => 1 - Math.pow(1 - t, 3);
    (function step(now) { const t = clamp((now - t0) / dur), v = Math.round(to * ease(t)); el.textContent = pad ? String(v).padStart(2, '0') : v; if (t < 1) requestAnimationFrame(step); })(t0); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; io.unobserve(el); el.classList.add('in');
    if (el.classList.contains('col')) { const n = el.querySelector('.num'); countUp(n, +n.dataset.to, 1600, true); }
    el.querySelectorAll('.cnt').forEach(c => countUp(c, +c.dataset.to, 1800));
  }), { threshold: 0.35 });
  $$('.col .num').forEach(n => n.textContent = '00'); $$('.cnt').forEach(c => c.textContent = '0');
  $$('.counters, .col, .ss-count, .consult').forEach(el => io.observe(el));
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io2.unobserve(e.target); setTimeout(() => e.target.classList.add('in'), (+e.target.dataset.i || 0) * 100); } }), { threshold: 0.3 });
  $$('.scard').forEach((el, i) => { el.dataset.i = i % 2; io2.observe(el); });

  // ---- reviews: Pactum's testimonial arrows; the dated Google cells pick a review too. No autoplay. ----
  const rv = $('#reviews');
  if (rv) { const items = $$('#reviews .rv-item'), days = $$('#reviews .rv-day'), pos = rv.querySelector('.rv-pos span'), list = rv.querySelector('.rv-list'); let ri = 0;
    const show = i => { ri = (i + items.length) % items.length;
      items.forEach((el, k) => { const on = k === ri; el.classList.toggle('on', on); el.setAttribute('aria-hidden', on ? 'false' : 'true'); el.inert = !on; });
      days.forEach((b, k) => { b.classList.toggle('on', k === ri); b.setAttribute('aria-pressed', k === ri); }); pos.textContent = ri + 1; };
    rv.querySelector('.rv-prev').addEventListener('click', () => show(ri - 1)); rv.querySelector('.rv-next').addEventListener('click', () => show(ri + 1));
    days.forEach(b => b.addEventListener('click', () => { show(+b.dataset.i); if (list.getBoundingClientRect().top < 80) list.scrollIntoView({ block: 'center', behavior: 'smooth' }); }));
    show(0); }

  // ---- footer marquee runs only while the footer is on screen ----
  const mq = $('.marq-wrap'); if (mq) new IntersectionObserver(es => mq.classList.toggle('on', es[0].isIntersecting)).observe(mq);

  // ---- service-area map sequence (once, ~3.5s, when 45% visible) ----
  const amap = $('.amap');
  if (amap) { const EASE = 'cubic-bezier(.16,1,.3,1)';
    const play = () => { amap.classList.add('on'); const o = { easing: EASE, fill: 'backwards' };
      amap.querySelectorAll('img').forEach(i => i.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { ...o, duration: 2600 }));
      amap.querySelector('.am-trace').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1500, delay: 150, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' });
      amap.querySelector('.am-lit').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 1100, easing: 'ease-out', fill: 'backwards' });
      amap.querySelectorAll('.pin').forEach((g, i) => g.animate([{ opacity: 0, transform: 'translate(0,-22px)' }, { opacity: 1, transform: 'none' }], { ...o, duration: 650, delay: 2000 + i * 200 })); };
    new IntersectionObserver((es, ob) => { if (!es[0].isIntersecting) return; ob.disconnect(); play(); }, { threshold: 0.45 }).observe(amap); }

  // ---- request form: no backend yet, so it opens a text to Air Care with the details filled in ----
  $$('.cform').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const v = n => (f.elements.namedItem(n).value || '').trim(), err = f.querySelector('.cerr');
    if (!v('name') || !v('phone') || !v('need')) { err.hidden = false; return; } err.hidden = true;
    const body = `Service request from the website\nName: ${v('name')}\nPhone: ${v('phone')}\nNeed: ${v('need')}${v('msg') ? '\nDetails: ' + v('msg') : ''}`;
    location.href = `${f.dataset.sms}?&body=${encodeURIComponent(body)}`;
  }));

  // ---- mobile menu ----
  const menu = $('#menu'), burger = $('#burger');
  const setMenu = on => { menu.hidden = !on; burger.setAttribute('aria-expanded', on); d.body.classList.toggle('menu-open', on); d.documentElement.style.overflow = on ? 'hidden' : ''; if (on) $('#mx').focus(); else burger.focus(); };
  burger.addEventListener('click', () => setMenu(true)); $('#mx').addEventListener('click', () => setMenu(false));
  d.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  // ---- chat open state keeps the dock out of the way ----
  const as = $('.assist'); if (as) new MutationObserver(() => d.body.classList.toggle('assist-open', as.classList.contains('open'))).observe(as, { attributes: true });

  // ---- list -> detail -> Back returns to the same spot (browser restores; we make sure nothing overrides it) ----
  if ('scrollRestoration' in history) history.scrollRestoration = 'auto';

  // ---- prefetch same-site pages on hover or touch ----
  const seen = new Set();
  const pre = e => { const a = e.target.closest && e.target.closest('a[href^="/"]'); if (!a || seen.has(a.href)) return; seen.add(a.href); const l = d.createElement('link'); l.rel = 'prefetch'; l.href = a.href; d.head.appendChild(l); };
  d.addEventListener('pointerover', pre, { passive: true }); d.addEventListener('touchstart', pre, { passive: true });
})();
