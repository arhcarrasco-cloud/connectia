/* CONNECTIA · Home v3 — interacciones (sin dependencias) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const VIOLET = [135, 43, 144], TINT = [210, 129, 217];
  const dpr = Math.min(devicePixelRatio || 1, 2);

  /* ---------- Constelación reutilizable ---------- */
  function constellation(canvas, opts = {}) {
    const ctx = canvas.getContext('2d');
    let w, h, pts = [], mouse = { x: -999, y: -999 }, raf, visible = true, t0 = performance.now();
    const n = opts.n || 70, link = opts.link || 150, nodes = opts.nodes || null;
    function size() {
      const r = canvas.getBoundingClientRect(); w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, r: Math.random() * 1.4 + .4 }));
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 120) { p.x += dx / d * .6; p.y += dy / d * .6; }
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < link) { ctx.strokeStyle = `rgba(${TINT},${(1 - d / link) * .16})`; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      for (const p of pts) { ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
      if (nodes) nodes(ctx, w, h, (t - t0) / 1000);
    }
    size(); addEventListener('resize', size);
    canvas.parentElement.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    canvas.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
    if (!reduce) raf = requestAnimationFrame(frame); else frame(0);
    return { stop: () => cancelAnimationFrame(raf) };
  }

  /* ---------- Preloader: puntos que convergen ---------- */
  const loader = $('#loader');
  (function intro() {
    const c = $('#loaderCanvas'), ctx = c.getContext('2d');
    const W = innerWidth, H = innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = Array.from({ length: 90 }, () => { const a = Math.random() * 6.283, r = Math.max(W, H) * (.4 + Math.random() * .5); return { x: W / 2 + Math.cos(a) * r, y: H / 2 + Math.sin(a) * r, tx: W / 2 + (Math.random() - .5) * 260, ty: H / 2 + (Math.random() - .5) * 120, s: Math.random() * 1.6 + .5 }; });
    const start = performance.now(), dur = reduce ? 1 : 1500;
    (function f(t) {
      const k = Math.min((t - start) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      ctx.clearRect(0, 0, W, H);
      P.forEach((p, i) => {
        const x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e;
        ctx.fillStyle = i % 9 === 0 ? `rgba(${TINT},${.9 - e * .5})` : `rgba(255,255,255,${.75 - e * .45})`;
        ctx.beginPath(); ctx.arc(x, y, p.s, 0, 6.283); ctx.fill();
      });
      if (k > .35) loader.classList.add('on');
      if (k < 1) requestAnimationFrame(f);
    })(start);
  })();
  function ready() {
    setTimeout(() => { loader.classList.add('done'); document.body.classList.add('ready'); }, reduce ? 0 : 1900);
  }
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready);
  setTimeout(ready, 4500); // tope: no esperar a que cargue todo el video

  /* ---------- Cursor ---------- */
  const cur = $('#cursor');
  let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
  if (fine) {
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
    (function loop() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    $$('[data-gallery] .gallery__track, [data-cursor]').forEach(el => {
      el.addEventListener('pointerenter', () => { cur.classList.add('big'); cur.firstElementChild.textContent = el.dataset.cursor || 'Arrastra'; });
      el.addEventListener('pointerleave', () => cur.classList.remove('big'));
    });
  }

  /* ---------- Nav ---------- */
  const nav = $('#nav'); let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hide', y > lastY && y > innerHeight * .8 && !document.body.classList.contains('menu-open'));
    lastY = y;
  }, { passive: true });
  $('#burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  $$('#mmenu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));
  const secs = ['ooh', 'print', 'creatividad', 'experiencias'].map(id => document.getElementById(id));
  const ioNav = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $$('.nav__links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach(s => ioNav.observe(s));

  /* ---------- Reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('.rv, .mask').forEach(el => io.observe(el));

  /* ---------- Manifiesto palabra por palabra ---------- */
  const man = $('#manifesto');
  const accent = ['curamos', 'presencia.', 'cultura', 'Out', 'Noise.'];
  man.innerHTML = man.textContent.trim().split(/\s+/).map(w => `<span class="w${accent.includes(w) ? ' v' : ''}">${w}</span>`).join(' ');
  const words = $$('.w', man);
  function manScroll() {
    const r = man.getBoundingClientRect(), vh = innerHeight;
    const k = Math.min(Math.max((vh * .82 - r.top) / (r.height + vh * .35), 0), 1);
    const on = Math.round(k * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < on));
  }
  addEventListener('scroll', manScroll, { passive: true }); manScroll();

  /* ---------- Contadores ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, from = end > 1000 ? end - 40 : 0, t0 = performance.now();
    (function f(t) { const k = Math.min((t - t0) / 1600, 1), v = Math.round(from + (end - from) * (1 - Math.pow(1 - k, 3))); el.textContent = v; if (k < 1) requestAnimationFrame(f); })(t0);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- Índice: constelación con 4 nodos conectados ---------- */
  const rows = $$('.urow');
  let hovered = -1;
  constellation($('#constCanvas'), {
    n: innerWidth < 700 ? 30 : 60, link: 130,
    nodes(ctx, w, h, t) {
      const cr = $('#constCanvas').getBoundingClientRect();
      const P = rows.map((r, i) => { const b = r.querySelector('.n').getBoundingClientRect(); return { x: b.left - cr.left + 44 + Math.sin(t * .8 + i) * 3, y: b.top - cr.top + b.height * .5 + Math.cos(t * .7 + i) * 5 }; });
      ctx.lineWidth = 1;
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i], b = P[i + 1];
        const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y); g.addColorStop(0, `rgba(${TINT},.55)`); g.addColorStop(1, `rgba(${VIOLET},.55)`);
        ctx.strokeStyle = g; ctx.setLineDash([3, 6]); ctx.lineDashOffset = -t * 18; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.setLineDash([]);
      P.forEach((p, i) => {
        const on = i === hovered, rr = on ? 7 : 4;
        ctx.fillStyle = `rgba(${TINT},${on ? .25 : .12})`; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 3 + Math.sin(t * 2 + i) * 2, 0, 6.283); ctx.fill();
        ctx.fillStyle = on ? '#fff' : `rgb(${TINT})`; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 6.283); ctx.fill();
      });
    }
  });

  /* ---------- Índice: preview de video que sigue al cursor ---------- */
  const prev = $('#preview'), ulist = $('#ulist');
  let px = 0, py = 0, qx = 0, qy = 0;
  if (fine) {
    (function loop() { qx += (px - qx) * .12; qy += (py - qy) * .12; prev.style.left = qx + 'px'; prev.style.top = qy + 'px'; requestAnimationFrame(loop); })();
    ulist.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; });
    rows.forEach((r, i) => {
      r.addEventListener('pointerenter', e => {
        hovered = i; ulist.classList.add('hovering'); prev.classList.add('on');
        if (!qx) { qx = px = e.clientX; qy = py = e.clientY; }
        $$('video', prev).forEach(v => { const on = v.dataset.u === r.dataset.u; v.classList.toggle('on', on); if (on) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); });
      });
      r.addEventListener('pointerleave', () => { hovered = -1; ulist.classList.remove('hovering'); prev.classList.remove('on'); });
    });
  }

  /* ---------- Ventanas que se abren al hacer scroll ---------- */
  const wins = $$('[data-window]');
  const padPx = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 40;
  function winScroll() {
    const vh = innerHeight, mob = innerWidth < 700;
    wins.forEach(w => {
      const r = w.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const k = Math.min(Math.max((vh - r.top) / (vh * .95), 0), 1), e = 1 - Math.pow(1 - k, 2);
      const side = (mob ? 16 : Math.min(innerWidth * .042, 72)) * (1 - e), tb = (mob ? 6 : 9) * (1 - e), rad = 10 * (1 - e);
      w.style.clipPath = `inset(${tb}% ${side}px ${tb}% ${side}px round ${rad}px)`;
      const m = w.firstElementChild; m.style.transform = `scale(${1.15 - .15 * e}) translateY(${(r.top / vh) * -4}%)`;
    });
  }
  if (!reduce) { addEventListener('scroll', winScroll, { passive: true }); addEventListener('resize', winScroll); winScroll(); }

  /* ---------- Autoplay de videos solo cuando se ven ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { threshold: .15 });
  $$('video[data-autoplay]').forEach(v => vio.observe(v));

  /* ---------- Galerías arrastrables ---------- */
  $$('[data-gallery]').forEach(g => {
    const tr = $('.gallery__track', g), bar = $('.gallery__bar i', g);
    let down = false, sx = 0, sl = 0, moved = 0;
    tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = tr.scrollLeft; tr.classList.add('drag'); });
    addEventListener('pointerup', () => { down = false; tr.classList.remove('drag'); });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.abs(dx); tr.scrollLeft = sl - dx; });
    tr.addEventListener('click', e => { if (moved > 5) e.preventDefault(); }, true);
    const upd = () => { const max = tr.scrollWidth - tr.clientWidth; const vis = tr.clientWidth / tr.scrollWidth; bar.style.width = vis * 100 + '%'; bar.style.left = (max ? tr.scrollLeft / max : 0) * (100 - vis * 100) + '%'; };
    tr.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); setTimeout(upd, 500);
  });

  /* ---------- Riel del estudio (flotilla 8K) ---------- */
  const rail = $('#studioRail');
  function railScroll() {
    const r = rail.parentElement.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    const k = (vh - r.top) / (vh + r.height);
    const max = rail.scrollWidth - innerWidth;
    rail.style.transform = `translateX(${-k * max * .9}px)`;
  }
  if (!reduce) { addEventListener('scroll', railScroll, { passive: true }); railScroll(); }

  /* ---------- Duplicar marquee ---------- */
  const mq = $('#marquee'); mq.innerHTML += mq.innerHTML;

  /* ---------- Contacto: constelación ---------- */
  constellation($('#contactCanvas'), { n: innerWidth < 700 ? 30 : 70, link: 140 });

  /* ---------- Video del hero: respaldo móvil ---------- */
  const hv = $('#heroVideo'); hv.play().catch(() => {});
})();
