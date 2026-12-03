/* Connectia · sitio v3 — everything is connected
   Un punto solo es un punto. Muchos, conectados, son un universo. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IS_HOME = document.body.dataset.page === 'home';
  const DPR = Math.min(devicePixelRatio || 1, 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const TINT = [210, 129, 217];

  /* ---------- transición entre páginas ---------- */
  const tx = document.createElement('div'); tx.className = 'tx'; document.body.appendChild(tx);
  try {
    const s = sessionStorage.getItem('cx-tx');
    if (s) {
      const [x, y] = s.split(','); sessionStorage.removeItem('cx-tx');
      tx.style.setProperty('--x', x); tx.style.setProperty('--y', y);
      tx.classList.add('instant', 'cover');
      requestAnimationFrame(() => requestAnimationFrame(() => { tx.classList.remove('instant'); tx.classList.remove('cover'); }));
    }
  } catch (e) {}
  addEventListener('pageshow', e => { if (e.persisted) tx.classList.remove('cover'); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.protocol.indexOf('http') !== 0) return;
    if (url.pathname === location.pathname && url.hash) return;
    if (a.getAttribute('href').startsWith('mailto:')) return;
    e.preventDefault();
    const x = (e.clientX || innerWidth / 2) + 'px', y = (e.clientY || innerHeight / 2) + 'px';
    tx.style.setProperty('--x', x); tx.style.setProperty('--y', y);
    try { sessionStorage.setItem('cx-tx', x + ',' + y); } catch (e) {}
    tx.classList.add('cover');
    setTimeout(() => { location.href = url.href; }, RM ? 0 : 720);
  });

  /* ---------- navegación ---------- */
  const nav = $('.nav'); let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hide', y > lastY && y > 300 && !document.body.classList.contains('menu-open'));
    lastY = y;
  }, { passive: true });
  const burger = $('.nav__burger'), menu = $('.menu');
  if (burger) burger.addEventListener('click', () => {
    const o = !menu.classList.contains('open');
    menu.classList.toggle('open', o); document.body.classList.toggle('menu-open', o);
    burger.setAttribute('aria-expanded', o);
  });

  /* ---------- aparición ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* ---------- videos: solo corren si se ven ---------- */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (v.dataset.src && !v.getAttribute('src')) { v.src = (innerWidth < 800 && v.dataset.srcM) || v.dataset.src; } v.play().catch(() => {}); }
    else v.pause();
  }), { rootMargin: '200px' });
  $$('video[data-auto]').forEach(v => { v.muted = true; v.playsInline = true; vio.observe(v); });

  /* ---------- texto que cabe siempre ---------- */
  const fits = $$('[data-fit]');
  const fitAll = () => fits.forEach(el => {
    el.style.fontSize = '';
    const cs = getComputedStyle(el.parentElement);
    const w = el.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.display = 'inline-block'; const sw = el.getBoundingClientRect().width; el.style.display = '';
    if (sw > w) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * w / sw * .985) + 'px';
  });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitAll);
  addEventListener('resize', fitAll);

  /* ---------- cielo: estrellas + red ---------- */
  const sky = $('#sky');
  const ctx = sky.getContext('2d');
  let W = 0, H = 0;
  const mouse = { x: .5, y: .5, sx: .5, sy: .5, px: -9999, py: -9999 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / W; mouse.y = e.clientY / H; mouse.px = e.clientX; mouse.py = e.clientY; }, { passive: true });

  const stars = [];
  const NS = innerWidth < 700 ? 260 : 620;
  for (let i = 0; i < NS; i++) stars.push({ x: Math.random(), y: Math.random(), z: .15 + Math.random() * .85, p: Math.random() * 6.28, s: .4 + Math.random() * 1.1 });

  // red: 4 constelaciones (home) — un solo punto primero, luego el universo
  const UNITS = ['ooh', 'print', 'creatividad', 'experiencias'];
  const PER = innerWidth < 700 ? 15 : 22;
  const net = [];
  if (IS_HOME) {
    net.push({ hx: 0, hy: 0, c: 0, ox: 0, oy: 0, t0: 0, first: true });
    for (let i = 1; i < PER * 4; i++) {
      const a = Math.random() * 6.283, r = Math.pow(Math.random(), .6);
      net.push({ hx: Math.cos(a) * r, hy: Math.sin(a) * r * .62, c: i % 4, ox: 0, oy: 0, t0: .9 + r * 1.5 + Math.random() * .35 });
    }
    // forma de cada constelación: puntos con separación mínima dentro de un disco
    UNITS.forEach((u, ci) => {
      const pts = net.filter(p => p.c === ci); const placed = [];
      pts.forEach(p => {
        let best = null, bd = -1;
        for (let k = 0; k < 40; k++) {
          const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * .46;
          const x = Math.cos(a) * r, y = Math.sin(a) * r;
          const d = placed.reduce((m, q) => Math.min(m, Math.hypot(q[0] - x, q[1] - y)), 9);
          if (d > bd) { bd = d; best = [x, y]; }
        }
        placed.push(best); p.ox = best[0]; p.oy = best[1];
      });
    });
  }

  const consts = $$('.const');
  let hoverC = -1;
  consts.forEach((el, i) => {
    el.addEventListener('pointerenter', () => { hoverC = i; const v = $('video', el); if (v) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } });
    el.addEventListener('pointerleave', () => { hoverC = -1; const v = $('video', el); if (v) v.pause(); });
  });
  // en táctil: la constelación más centrada se enciende sola
  const touch = matchMedia('(hover: none)').matches;

  const resize = () => {
    W = innerWidth; H = innerHeight;
    sky.width = W * DPR; sky.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  resize(); addEventListener('resize', resize);

  const start = performance.now();
  const intro = $('.intro');
  if (intro) setTimeout(() => intro.classList.add('ready'), RM ? 0 : 2600);
  const galaxy = $('.galaxy');

  function frame(now) {
    const t = RM ? 99 : (now - start) / 1000;
    mouse.sx = lerp(mouse.sx, mouse.x, .04); mouse.sy = lerp(mouse.sy, mouse.y, .04);
    ctx.clearRect(0, 0, W, H);

    // estrellas con paralaje
    const sy = scrollY;
    const starA = IS_HOME ? clamp((t - .4) / 2.2, 0, 1) : 1;
    for (const s of stars) {
      const x = ((s.x * W + (mouse.sx - .5) * -40 * s.z) % W + W) % W;
      const y = ((s.y * H - sy * .06 * s.z + (mouse.sy - .5) * -26 * s.z) % H + H) % H;
      const a = (.25 + .55 * s.z) * (.6 + .4 * Math.sin(t * 1.3 + s.p)) * starA;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillRect(x, y, s.s * s.z + .3, s.s * s.z + .3);
    }

    if (IS_HOME && net.length) {
      // progreso: del universo (intro) a las 4 constelaciones (galaxy)
      let p = 0;
      if (galaxy) { const gr = galaxy.getBoundingClientRect(); p = clamp(1 - (gr.top / H), 0, 1); }
      const pe = ease(p);
      const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .62;
      const rects = consts.map(el => el.getBoundingClientRect());
      // en táctil, encender la constelación más cercana al centro
      let hc = hoverC;
      if (touch && p > .6) { let bd = 1e9; rects.forEach((r, i) => { const d = Math.abs(r.top + r.height / 2 - H / 2); if (d < bd) { bd = d; hc = i; } }); consts.forEach((el, i) => { el.classList.toggle('on', i === hc); const v = $('video', el); if (v) { if (i === hc) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause(); } }); }

      const P = net.map((n, i) => {
        const appear = n.first ? clamp(t / .5, 0, 1) : clamp((t - n.t0) / .8, 0, 1);
        const drift = Math.sin(t * .35 + i) * 6;
        const hx = cx + n.hx * R + (mouse.sx - .5) * 30 + drift, hy = cy + n.hy * R + (mouse.sy - .5) * 20 + Math.cos(t * .3 + i) * 5;
        const r = rects[n.c];
        const gx = r ? r.left + r.width / 2 + n.ox * r.width * 1.05 + Math.sin(t * .5 + i) * 3 : hx;
        const gy = r ? r.top + r.height / 2 + n.oy * r.height * 1.05 + Math.cos(t * .45 + i) * 3 : hy;
        return { x: lerp(hx, gx, pe), y: lerp(hy, gy, pe), a: appear, c: n.c, first: n.first };
      });

      // líneas
      const introLink = clamp((t - 1.6) / 1.6, 0, 1);
      const D1 = Math.min(W, H) * .2 * introLink;
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
        const a = P[i], b = P[j];
        const same = a.c === b.c;
        const D = lerp(D1, same ? (rects[a.c] ? rects[a.c].width * .42 : 0) : 0, pe);
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > D || D <= 0) continue;
        let al = (1 - d / D) * .55 * Math.min(a.a, b.a);
        if (same && (hc === a.c)) al *= 2.2;
        const col = same && hc === a.c ? TINT : [255, 255, 255];
        ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${al})`;
        ctx.lineWidth = same && hc === a.c ? 1.1 : .7;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      // hilos entre constelaciones: todo está conectado
      if (pe > .3) {
        const hubs = UNITS.map((u, ci) => P.find(q => q.c === ci));
        ctx.setLineDash([2, 6]);
        for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
          ctx.strokeStyle = `rgba(210,129,217,${.22 * (pe - .3) / .7})`; ctx.lineWidth = .8;
          ctx.beginPath(); ctx.moveTo(hubs[i].x, hubs[i].y); ctx.lineTo(hubs[j].x, hubs[j].y); ctx.stroke();
        }
        ctx.setLineDash([]);
      }
      // puntos
      for (const q of P) {
        if (q.a <= 0) continue;
        const on = hc === q.c && pe > .5;
        const rr = q.first ? lerp(3.2, 2, clamp((t - 1) / 1.5, 0, 1)) : (on ? 2.4 : 1.6);
        const g = q.first && t < 2.2 ? 26 * (1 + .25 * Math.sin(t * 5)) : (on ? 14 : 8);
        const grd = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, g);
        grd.addColorStop(0, `rgba(${TINT[0]},${TINT[1]},${TINT[2]},${.55 * q.a})`); grd.addColorStop(1, 'rgba(210,129,217,0)');
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(q.x, q.y, g, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(255,255,255,${q.a})`; ctx.beginPath(); ctx.arc(q.x, q.y, rr, 0, 6.283); ctx.fill();
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- red sobre el hero de cada unidad ---------- */
  const hn = $('.hero__net');
  if (hn) {
    const c2 = hn.getContext('2d'); let w2, h2;
    const pts = Array.from({ length: innerWidth < 700 ? 18 : 34 }, () => ({ x: Math.random(), y: Math.random() * .8 + .05, vx: (Math.random() - .5) * .00025, vy: (Math.random() - .5) * .00018 }));
    const rs = () => { const r = hn.getBoundingClientRect(); w2 = r.width; h2 = r.height; hn.width = w2 * DPR; hn.height = h2 * DPR; c2.setTransform(DPR, 0, 0, DPR, 0, 0); };
    rs(); addEventListener('resize', rs);
    const born = performance.now();
    (function loop(now) {
      const k = clamp((now - born) / 2200, 0, 1);
      c2.clearRect(0, 0, w2, h2);
      const hr = hn.getBoundingClientRect();
      const mx = mouse.px - hr.left, my = mouse.py - hr.top;
      const P2 = pts.map(p => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > 1) p.vx *= -1; if (p.y < .02 || p.y > .9) p.vy *= -1; return [p.x * w2, p.y * h2]; });
      const D = Math.min(w2, h2) * .26;
      for (let i = 0; i < P2.length; i++) {
        for (let j = i + 1; j < P2.length; j++) {
          const d = Math.hypot(P2[i][0] - P2[j][0], P2[i][1] - P2[j][1]);
          if (d < D) { c2.strokeStyle = `rgba(255,255,255,${(1 - d / D) * .32 * k})`; c2.lineWidth = .7; c2.beginPath(); c2.moveTo(...P2[i]); c2.lineTo(...P2[j]); c2.stroke(); }
        }
        const dm = Math.hypot(P2[i][0] - mx, P2[i][1] - my);
        if (dm < D * 1.2) { c2.strokeStyle = `rgba(210,129,217,${(1 - dm / (D * 1.2)) * .8})`; c2.lineWidth = 1; c2.beginPath(); c2.moveTo(...P2[i]); c2.lineTo(mx, my); c2.stroke(); }
        c2.fillStyle = `rgba(255,255,255,${.85 * k})`; c2.beginPath(); c2.arc(P2[i][0], P2[i][1], 1.6, 0, 6.283); c2.fill();
      }
      if (hr.bottom > 0) { /* visible */ }
      requestAnimationFrame(loop);
    })(born);
  }

  /* ---------- servicios: la línea que une los puntos ---------- */
  $$('.svc').forEach(svc => {
    const svg = $('.svc__net', svc); if (!svg) return;
    const draw = () => {
      const r = svc.getBoundingClientRect();
      const dots = $$('.svc__dot', svc).map(d => { const b = d.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]; });
      svg.setAttribute('viewBox', `0 0 ${r.width} 120`);
      const ys = [52, 30, 70, 44];
      let dpath = ''; dots.forEach((p, i) => { dpath += (i ? 'L' : 'M') + p[0] + ' ' + p[1] + ' '; });
      const extra = dots.length > 3 ? `M${dots[0][0]} ${dots[0][1]} Q ${(dots[0][0] + dots[2][0]) / 2} ${-10} ${dots[2][0]} ${dots[2][1]} M${dots[1][0]} ${dots[1][1]} Q ${(dots[1][0] + dots[3][0]) / 2} ${118} ${dots[3][0]} ${dots[3][1]}` : '';
      svg.innerHTML = `<path d="${dpath}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1" pathLength="1" class="ln"/><path d="${extra}" fill="none" stroke="rgba(210,129,217,.45)" stroke-width="1" stroke-dasharray="2 6"/>`;
    };
    draw(); addEventListener('resize', draw);
  });

  /* ---------- visor de galería ---------- */
  const tiles = $$('.tile');
  if (tiles.length) {
    const lb = document.createElement('div'); lb.className = 'lb';
    lb.innerHTML = '<button class="x">Cerrar</button><button class="pv">←</button><button class="nx">→</button><div class="m"></div><p></p>';
    document.body.appendChild(lb);
    let k = 0;
    const show = i => {
      k = (i + tiles.length) % tiles.length; const t = tiles[k];
      const v = $('video', t), im = $('img', t);
      const m = $('.m', lb);
      if (v) m.innerHTML = `<video src="${v.dataset.full || v.currentSrc || v.dataset.src}" autoplay muted loop playsinline controls></video>`;
      else m.innerHTML = `<img src="${im.dataset.full || im.currentSrc || im.src}" alt="">`;
      $('p', lb).textContent = ($('figcaption', t) || {}).innerText || '';
      lb.classList.add('open');
    };
    tiles.forEach((t, i) => t.addEventListener('click', () => show(i)));
    $('.x', lb).onclick = () => { lb.classList.remove('open'); $('.m', lb).innerHTML = ''; };
    $('.pv', lb).onclick = () => show(k - 1); $('.nx', lb).onclick = () => show(k + 1);
    addEventListener('keydown', e => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') $('.x', lb).click(); if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); });
  }

  /* ---------- reel del home ---------- */
  const reel = $('.reel video');
  $$('.reel__chips button').forEach(b => b.addEventListener('click', () => {
    $$('.reel__chips button').forEach(x => x.classList.toggle('on', x === b));
    reel.src = b.dataset.v; reel.play().catch(() => {});
  }));
})();
