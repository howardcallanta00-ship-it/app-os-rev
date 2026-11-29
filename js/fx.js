/* Small effects layer: confetti, toasts, number count-up, shake/pop, swipe. */
(function () {
  'use strict';
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS = ['#3d5afe', '#e0457b', '#12a37d', '#f2a93b', '#8b5cf6', '#0ea5c6'];

  /* ---------- confetti ---------- */
  let canvas = null; let ctx = null; let parts = []; let running = false;
  const ensure = () => {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.className = 'fx-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    const size = () => { const d = window.devicePixelRatio || 1; canvas.width = innerWidth * d; canvas.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    size(); window.addEventListener('resize', size);
  };
  const loop = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 40);
    parts.forEach((p) => {
      p.vy += 0.18; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 1;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.globalAlpha = Math.min(1, p.life / 40);
      ctx.fillStyle = p.c;
      if (p.shape) ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      else { ctx.beginPath(); ctx.arc(0, 0, p.s / 3, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    });
    if (parts.length) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  };
  const confetti = (o) => {
    if (reduce()) return;
    o = Object.assign({ x: innerWidth / 2, y: innerHeight * 0.35, count: 140, power: 11, spread: Math.PI * 2, angle: -Math.PI / 2 }, o || {});
    ensure();
    for (let i = 0; i < o.count; i++) {
      const a = o.angle + (Math.random() - 0.5) * o.spread;
      const v = o.power * (0.45 + Math.random() * 0.75);
      parts.push({ x: o.x, y: o.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, s: 6 + Math.random() * 7, c: COLORS[i % COLORS.length], life: 120 + Math.random() * 60, shape: Math.random() < 0.7 });
    }
    if (!running) { running = true; requestAnimationFrame(loop); }
  };
  const burstAt = (el, count) => {
    if (!el) return confetti();
    const r = el.getBoundingClientRect();
    confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: count || 36, power: 7, spread: Math.PI * 1.2 });
  };

  /* ---------- toasts ---------- */
  let wrap = null;
  const toast = (html, kind) => {
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toasts'; wrap.setAttribute('role', 'status'); wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.innerHTML = html;
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }, 2600);
  };

  /* ---------- floating "+10" ---------- */
  const floatText = (el, text) => {
    if (!el || reduce()) return;
    const r = el.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'float-text'; f.textContent = text;
    f.style.left = r.left + r.width / 2 + 'px'; f.style.top = r.top + 'px';
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1000);
  };

  /* ---------- count-up for result numbers ---------- */
  const countUp = (root) => {
    if (reduce()) return;
    (root || document).querySelectorAll('.stat b, [data-count]').forEach((el) => {
      const txt = el.textContent.trim();
      const m = txt.match(/^(-?\d+(?:\.\d+)?)(.*)$/);
      if (!m) return;
      const to = parseFloat(m[1]); const suffix = m[2]; const dec = (m[1].split('.')[1] || '').length;
      if (!to) return;
      const t0 = performance.now(); const dur = 700;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - k, 3);
        el.textContent = (to * e).toFixed(dec) + suffix;
        if (k < 1) requestAnimationFrame(step); else el.textContent = txt;
      };
      requestAnimationFrame(step);
    });
  };

  /* ---------- restartable class animations ---------- */
  const replay = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /* ---------- horizontal swipe ---------- */
  const swipe = (el, onLeft, onRight) => {
    let x0 = null; let y0 = null; let dx = 0; let id = null;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; dx = 0; id = e.pointerId; });
    el.addEventListener('pointermove', (e) => {
      if (x0 === null || e.pointerId !== id) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) {
        el.style.transition = 'none';
        el.parentElement.style.transform = `translateX(${dx}px) rotate(${dx / 25}deg)`;
        el.parentElement.dataset.lean = dx > 0 ? 'right' : 'left';
      }
    });
    const end = () => {
      if (x0 === null) return;
      const p = el.parentElement; p.style.transform = ''; delete p.dataset.lean; el.style.transition = '';
      const moved = dx; x0 = null;
      if (moved > 90) onRight(); else if (moved < -90) onLeft();
      return Math.abs(moved) > 8;
    };
    el.addEventListener('pointerup', (e) => { if (end()) e.preventDefault(); });
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', (e) => { if (Math.abs(dx) > 8) { e.stopImmediatePropagation(); dx = 0; } }, true);
  };

  window.FX = { confetti, burstAt, toast, floatText, countUp, replay, swipe, reduce };
})();
