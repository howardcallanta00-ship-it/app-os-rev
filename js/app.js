(function () {
  'use strict';
  const MODS = window.MODULES;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const main = $('#main');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nums = (s) => String(s).split(/[\s,;]+/).filter((x) => x !== '').map(Number).filter((x) => !Number.isNaN(x));
  const fmt = (x) => (Math.round(x * 100) / 100).toString();
  const close = (a, b) => Math.abs(a - b) < 0.011;
  const parseNum = (s) => { const t = String(s).trim().replace(/,/g, ''); if (t === '') return NaN; if (/^-?\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?$/.test(t)) { const [x, y] = t.split('/').map(Number); return x / y; } return Number(t.replace(/[^\d.\-]/g, '')); };
  const modColor = (id) => `var(--m${id})`;
  const isAnim = (arg) => arg === undefined || arg === true;

  /* ---------------- storage ---------------- */
  const KEY = 'osReviewer.v1';
  const store = (() => {
    let d;
    try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
    d.done = d.done || {}; d.flash = d.flash || {}; d.stats = d.stats || {}; d.mistakes = d.mistakes || [];
    d.opened = d.opened || {}; d.xp = d.xp || 0; d.days = d.days || [];
    return { d, save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage blocked */ } } };
  })();
  const S = store.d;
  const today = () => new Date().toISOString().slice(0, 10);
  const streak = () => {
    const set = new Set(S.days); let n = 0; const d = new Date();
    if (!set.has(today())) d.setDate(d.getDate() - 1);
    while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
  const drawXP = () => { $('#xpVal').textContent = S.xp; };
  const addXP = (n, el) => {
    S.xp += n;
    if (!S.days.includes(today())) { S.days.push(today()); if (S.days.length > 60) S.days.shift(); }
    store.save(); drawXP();
    FX.replay($('#xpChip'), 'bump');
    FX.floatText(el || $('#xpChip'), `+${n} XP`);
  };
  drawXP();
  const record = (q, ok) => {
    const st = S.stats[q.m] = S.stats[q.m] || { right: 0, total: 0 };
    st.total++; if (ok) st.right++;
    const i = S.mistakes.findIndex((x) => x.id === q.id);
    if (!ok && i === -1) S.mistakes.push(q);
    if (ok && i !== -1) S.mistakes.splice(i, 1);
    store.save();
  };

  /* ---------------- theme (circle reveal where supported) ---------------- */
  /* Each scheme: id, name, tone, best-for text, swatch colours [bg, surface, text, accent]. */
  const THEMES = [
    { id: 'system', name: 'Match my device', tone: null, group: 'Automatic', d: 'Bright by day, Midnight at night, following your phone or laptop setting.', sw: ['#f4f6fc', '#12142a', '#1b1e3a', '#3d5afe'] },
    { id: 'paper', name: 'Paper', tone: 'light', group: 'Light, for daytime', rec: true, d: 'Soft warm grey with charcoal text. Less glare than pure white for long reading.', sw: ['#eceae4', '#f6f5f1', '#2b2a33', '#2f5bd3'] },
    { id: 'sage', name: 'Sage', tone: 'light', group: 'Light, for daytime', d: 'Calm green-grey with a teal accent. Easy on the eyes and still fresh.', sw: ['#e5ece7', '#f2f6f3', '#1f2d27', '#19796a'] },
    { id: 'sepia', name: 'Sepia', tone: 'light', group: 'Light, for daytime', d: 'Warm, book-like tones with less blue light. Good for evenings with lights on.', sw: ['#efe4cc', '#f7eedb', '#3a2e21', '#b4531b'] },
    { id: 'light', name: 'Bright', tone: 'light', group: 'Light, for daytime', d: 'Crisp and high contrast. Best in very bright rooms or outdoors.', sw: ['#f4f6fc', '#ffffff', '#1b1e3a', '#3d5afe'] },
    { id: 'dusk', name: 'Dusk', tone: 'dark', group: 'Dark, for night', rec: true, d: 'Warm dark plum with off-white text and an amber accent. Gentle at night without feeling dull.', sw: ['#1e1b22', '#27232c', '#e6dfd6', '#e8a75d'] },
    { id: 'frost', name: 'Frost', tone: 'dark', group: 'Dark, for night', d: 'Cool blue-grey with medium contrast. Not as dark as Midnight, so text stays sharp.', sw: ['#2b303b', '#323844', '#e5e9f0', '#88c0d0'] },
    { id: 'dark', name: 'Midnight', tone: 'dark', group: 'Dark, for night', d: 'Deep navy with bright colours. Best in a dark room.', sw: ['#12142a', '#1a1d38', '#e8eaf7', '#7c8cff'] }
  ];
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const resolve = (id) => (id === 'system' ? (mq && mq.matches ? 'dark' : 'light') : id);
  const applyTheme = (id) => {
    const real = resolve(id); const t = THEMES.find((x) => x.id === real) || THEMES[1];
    document.documentElement.dataset.theme = real;
    document.documentElement.dataset.tone = t.tone;
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = t.sw[0];
    S.theme = id; store.save();
  };
  applyTheme(S.theme || 'system');
  if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (S.theme === 'system') applyTheme('system'); });

  const pop = document.createElement('div');
  pop.className = 'theme-pop'; pop.id = 'themePop'; pop.hidden = true;
  pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Colour scheme');
  document.body.appendChild(pop);
  const drawPop = () => {
    let last = '';
    pop.innerHTML = `<h2>Colour scheme</h2><p class="sub">Pick what feels comfortable for long study sessions.</p><div role="radiogroup" aria-label="Colour scheme">` +
      THEMES.map((t) => {
        const head = t.group !== last ? `<div class="theme-group">${t.group}</div>` : ''; last = t.group;
        const [bg, card, txt, acc] = t.sw;
        const sw = t.id === 'system'
          ? `<span class="sw" style="background:linear-gradient(135deg,${bg} 50%,${card} 50%)"><i class="s-acc" style="background:${acc}"></i></span>`
          : `<span class="sw" style="background:${bg}"><i class="s-card" style="background:${card}"></i><i class="s-line" style="background:${txt}"></i><i class="s-line2" style="background:${txt}"></i><i class="s-acc" style="background:${acc}"></i></span>`;
        return `${head}<button type="button" class="theme-opt" role="radio" aria-checked="${S.theme === t.id}" data-theme-id="${t.id}">${sw}<span><b>${t.name}${t.rec ? '<span class="rec">Recommended</span>' : ''}</b><span class="d">${t.d}</span></span></button>`;
      }).join('') +
      '</div><p class="theme-tip">Tip: for long sessions, use Paper or Sage in the daytime and Dusk at night, and lower your screen brightness to match the room.</p>';
  };
  const openPop = (o) => {
    if (o) { drawPop(); pop.hidden = false; const cur = $('[aria-checked="true"]', pop) || $('.theme-opt', pop); cur.focus(); } else pop.hidden = true;
    $('#themeBtn').setAttribute('aria-expanded', o);
  };
  const switchTheme = (id, from) => {
    if (id === S.theme) return;
    if (!document.startViewTransition || FX.reduce()) { applyTheme(id); drawPop(); return; }
    const r = (from || $('#themeBtn')).getBoundingClientRect();
    const x = r.left + r.width / 2; const y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => { applyTheme(id); drawPop(); });
    vt.ready.then(() => {
      document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] }, { duration: 560, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' });
    });
  };
  $('#themeBtn').setAttribute('aria-haspopup', 'dialog');
  $('#themeBtn').setAttribute('aria-expanded', 'false');
  $('#themeBtn').setAttribute('aria-label', 'Choose colour scheme');
  $('#themeBtn').onclick = (e) => { e.stopPropagation(); openPop(pop.hidden); };
  pop.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest('[data-theme-id]'); if (!b) return;
    switchTheme(b.dataset.themeId, b.querySelector('.sw'));
    setTimeout(() => { const nb = $(`[data-theme-id="${b.dataset.themeId}"]`, pop); if (nb) nb.focus(); }, 30);
  });
  pop.addEventListener('keydown', (e) => {
    const opts = $$('.theme-opt', pop); const i = opts.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus(); }
  });
  document.addEventListener('click', () => { if (!pop.hidden) openPop(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pop.hidden) { openPop(false); $('#themeBtn').focus(); } });

  /* ---------------- button ripple ---------------- */
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn');
    if (!b || b.disabled || FX.reduce()) return;
    const r = b.getBoundingClientRect(); const s = Math.max(r.width, r.height);
    const sp = document.createElement('span'); sp.className = 'ripple';
    sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(sp); setTimeout(() => sp.remove(), 600);
  });

  /* ---------------- nav ---------------- */
  const navMods = $('#navModules');
  const drawNav = () => {
    navMods.innerHTML = MODS.map((m) => `<a href="#/m/${m.id}" data-nav="m/${m.id}" style="--mc:${modColor(m.id)}"><span class="nav-num">M${m.id}</span>${esc(m.short)}${S.done[m.id] ? '<span class="nav-check" title="Lesson done">✓</span>' : ''}</a>`).join('');
  };
  drawNav();
  const setNavOpen = (o) => { document.body.classList.toggle('nav-open', o); $('#menuBtn').setAttribute('aria-expanded', o); };
  $('#menuBtn').onclick = () => setNavOpen(!document.body.classList.contains('nav-open'));
  $('#scrim').onclick = () => setNavOpen(false);

  /* ---------------- reading progress (lessons) ---------------- */
  const rp = $('#readProgress');
  let rpOn = false;
  const onScroll = () => {
    if (!rpOn) { rp.style.transform = 'scaleX(0)'; return; }
    const h = document.documentElement.scrollHeight - innerHeight;
    rp.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- shared render helpers ---------------- */
  const colorOf = (i) => `var(--c${(i % 8) + 1})`;
  const table = (head, rows, foot, cls) => `<div class="table-wrap"><table class="${cls || ''}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map((c) => `<td>${c}</td>`).join('')}</tr></tfoot>` : ''}</table></div>`;
  const seg = (name, opts, cur) => `<div class="seg" role="group" data-seg="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
  const setSeg = (name, v) => $$(`[data-seg="${name}"] button`).forEach((x) => { x.classList.toggle('on', x.dataset.v === v); x.setAttribute('aria-pressed', x.dataset.v === v); });
  const bindSeg = (root, name, cb) => { $$(`[data-seg="${name}"] button`, root).forEach((b) => { b.onclick = () => { setSeg(name, b.dataset.v); cb(b.dataset.v); }; }); };
  const ICONS = {
    cpu: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>',
    mem: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="3" width="16" height="5" rx="1.5"/><rect x="4" y="10" width="16" height="4" rx="1.5"/><rect x="4" y="16" width="10" height="5" rx="1.5"/></svg>',
    paging: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M10 8h4M10 16h4M12.5 6.5 14 8l-1.5 1.5"/></svg>',
    page: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="9.5" y="4" width="5" height="16" rx="1.5"/><rect x="16" y="4" width="5" height="16" rx="1.5"/><path d="M5.5 9v0M12 13v0M18.5 8v0"/></svg>',
    disk: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><path d="M12 12l7-5"/></svg>'
  };

  /* ---------------- step player (page replacement and disk) ---------------- */
  const REG = new Map(); let regN = 0;
  const reg = (obj) => { const id = 'p' + (++regN); REG.set(id, obj); return id; };
  const PLAY_ICON = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';
  const PAUSE_ICON = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>';
  const playerBar = () => `<div class="player">
      <button class="pbtn" data-act="first" aria-label="Go to start"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M6 5v14M19 5 9 12l10 7z" fill="currentColor" stroke="currentColor" stroke-width="1.5"/></svg></button>
      <button class="pbtn" data-act="prev" aria-label="Previous step"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
      <button class="pbtn play" data-act="play" aria-label="Play">${PLAY_ICON}</button>
      <button class="pbtn" data-act="next" aria-label="Next step"><svg viewBox="0 0 24 24" width="18" height="18"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
      <input type="range" min="0" value="0" aria-label="Step">
      <span class="pos"></span></div>`;
  const mountPlayers = (root) => {
    $$('[data-player]', root).forEach((host) => {
      const cfg = REG.get(host.dataset.player);
      if (!cfg) return;
      const n = cfg.n; let k = null; let timer = null;
      const view = $('.pl-view', host); const note = $('.step-note', host);
      const range = $('input[type=range]', host); const pos = $('.pos', host); const playBtn = $('[data-act=play]', host);
      range.max = n - 1; range.value = n - 1;
      const show = (nk) => {
        k = nk;
        view.innerHTML = cfg.render(k);
        view.classList.toggle('no-anim', k !== null);
        if (k === null) { note.textContent = cfg.idle; pos.textContent = `all ${n}`; range.value = n - 1; } else {
          note.innerHTML = cfg.note(k); FX.replay(note, 'flash'); pos.textContent = `${k + 1} / ${n}`; range.value = k;
        }
      };
      const stop = () => { clearInterval(timer); timer = null; playBtn.innerHTML = PLAY_ICON; playBtn.setAttribute('aria-label', 'Play'); };
      const play = () => {
        if (timer) return stop();
        if (k === null || k >= n - 1) show(0);
        playBtn.innerHTML = PAUSE_ICON; playBtn.setAttribute('aria-label', 'Pause');
        timer = setInterval(() => { if (!host.isConnected) return stop(); if (k >= n - 1) { stop(); return; } show(k + 1); }, cfg.speed || 1100);
      };
      host.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]'); if (!b) return;
        const a = b.dataset.act;
        if (a === 'play') return play();
        stop();
        if (a === 'first') show(0);
        if (a === 'prev') show(k === null ? n - 1 : Math.max(0, k - 1));
        if (a === 'next') show(k === null ? 0 : Math.min(n - 1, k + 1));
      });
      range.oninput = () => { stop(); show(+range.value); };
      show(cfg.start === undefined ? null : cfg.start);
    });
  };

  /* ===== CPU ===== */
  const MOD_PROCS = (set) => [5, 3, 8, 6].map((b, i) => ({ id: 'P' + (i + 1), at: set === 'zero' ? 0 : i, bt: b, pr: [1, 3, 2, 4][i] }));
  const gantt = (segs, procs) => {
    const end = segs[segs.length - 1].end; const start = segs[0].start; const span = end - start || 1;
    const idx = {}; procs.forEach((p, i) => { idx[p.id] = i; });
    const minW = Math.max(100, segs.length * 44);
    const bars = segs.map((s, i) => `<div class="g ${s.id === null ? 'idle' : ''}" style="--i:${i};flex:${s.end - s.start} 0 0;${s.id !== null ? `background:${colorOf(idx[s.id])}` : ''}" title="${s.id === null ? 'idle' : esc(s.id)}: ${s.start}–${s.end}">${s.id === null ? 'idle' : esc(s.id)}</div>`).join('');
    const pts = [start].concat(segs.map((s) => s.end));
    const ticks = pts.map((t, i) => `<span style="--i:${i};left:${((t - start) / span) * 100}%">${t}</span>`).join('');
    return `<div class="gantt-wrap"><div style="min-width:${minW}px"><div class="gantt">${bars}</div><div class="gantt-ticks">${ticks}</div></div></div>`;
  };
  /* ================= Symbol keys: what every letter means ================= */
  const SYMBOLS = {
    cpu: [
      ['P1, P2 …', 'Process 1, process 2 …', 'The programs waiting for their turn on the CPU.', 'given'],
      ['AT', 'Arrival Time', 'The moment the process shows up. It cannot run before this time.', 'given'],
      ['BT', 'Burst Time', 'How long the process needs the CPU in total.', 'given'],
      ['Priority', 'Importance', 'Used by priority scheduling. In your module a smaller number means more important.', 'given'],
      ['q', 'Time quantum', 'Round Robin only: the longest a process may run in one turn.', 'given'],
      ['t', 'The clock', '"t = 5" means "5 ms after the start". You move it forward as you draw the chart.', 'work'],
      ['ms', 'Milliseconds', 'The unit of time. Just write it after your answers.', ''],
      ['Gantt chart', 'The timeline you draw', 'One box for each turn on the CPU, with the start and end times written under it.', 'work'],
      ['CT', 'Completion Time', 'When the process finishes. You do not calculate it: read it from the end of that process\'s last box on the Gantt chart.', 'work'],
      ['TAT', 'Turnaround Time = CT − AT', 'Total time from arriving to finishing.', 'work'],
      ['WT', 'Waiting Time = TAT − BT', 'The part of that time it spent waiting instead of running.', 'work'],
      ['Average', 'Add up, then divide', 'Add up a whole column, then divide by the number of processes.', 'work']
    ],
    mem: [
      ['K', 'Kilobytes', 'The unit of memory size. 8K is a slot of 8 kilobytes.', ''],
      ['Partition', 'A memory slot', 'In fixed partitions, the slot sizes are given in order from top to bottom.', 'given'],
      ['Job', 'A program needing memory', 'Its size is given. Jobs are placed in queue order (first come, first served).', 'given'],
      ['First / best / worst fit', 'The rule for choosing a slot', 'First fit: the first free slot big enough. Best fit: the smallest free slot big enough. Worst fit: the biggest free slot.', 'given'],
      ['IF', 'Internal fragmentation', 'Wasted space inside a used slot = slot size − job size. Add these up for every used slot.', 'work'],
      ['EF', 'External fragmentation', 'Empty slots that the waiting job does not fit into. Add up their sizes. It is 0 if no job is waiting.', 'work'],
      ['Utilisation', 'How much memory is used', '(total size of jobs placed ÷ total user memory) × 100.', 'work']
    ],
    paging: [
      ['LA', 'Logical address', 'The address the program asks for.', 'given'],
      ['Page size', 'Size of one page', 'Pages and frames are always the same size.', 'given'],
      ['Page table', 'Where each page lives', 'A list such as "page 0 → frame 5, page 1 → frame 6".', 'given'],
      ['p', 'Page number', 'LA ÷ page size, keeping only the whole number. Example: 13 ÷ 4 = 3.25, so p = 3.', 'work'],
      ['d', 'Offset', 'The remainder of that same division. Example: 13 = 4 × 3 + 1, so d = 1.', 'work'],
      ['mod', 'Remainder', '"13 mod 4" means the remainder after dividing 13 by 4, which is 1.', ''],
      ['f', 'Frame number', 'Look up page p in the page table.', 'work'],
      ['PA', 'Physical address = f × page size + d', 'The real location in memory. This is the answer.', 'work'],
      ['Base, limit', 'Segment table values', 'Segmentation only. Base is where the segment starts; limit is its length. PA = base + offset if offset < limit, otherwise it is a trap (error).', 'given']
    ],
    page: [
      ['Reference string', 'The pages asked for, in order', 'For example 7, 0, 1, 2 … Go through it left to right.', 'given'],
      ['Frames', 'Slots that hold pages', 'How many pages fit in memory at once (usually 3). They start empty.', 'given'],
      ['Hit', 'Already there', 'The page is already in a frame. Nothing changes.', 'work'],
      ['F', 'Page fault', 'The page is not in any frame, so it must be loaded. Count these: that is the answer.', 'work'],
      ['Victim', 'The page thrown out', 'When every frame is full, the algorithm\'s rule picks which page to remove.', 'work'],
      ['FIFO / LRU / Optimal', 'The rule for the victim', 'FIFO: the page loaded longest ago. LRU: the page not used for the longest time. Optimal: the page not needed for the longest time in the future.', 'given']
    ],
    disk: [
      ['Track', 'A numbered ring on the disk', 'For example tracks 0 to 199.', 'given'],
      ['Head', 'The reader', 'Its starting track is given, for example 53.', 'given'],
      ['Request queue', 'Tracks to visit', 'Listed in the order they arrived.', 'given'],
      ['Direction', 'Which way to move first', 'Used by SCAN, C-SCAN, LOOK and C-LOOK.', 'given'],
      ['|a − b|', 'Distance between two tracks', 'Bigger number minus smaller number. |98 − 53| = 45.', 'work'],
      ['THM', 'Total head movement', 'Add up every distance. That is the answer.', 'work']
    ]
  };
  const symbolsHTML = (kind, open) => `<details class="expl symbols" ${open === false ? '' : 'open'}><summary>What do the letters mean?</summary>
    <div class="sym-list">${SYMBOLS[kind].map(([k, name, d, src]) => `<div class="sym-row"><span class="sym-k">${k}</span><span class="sym-d"><b>${name}</b><span>${d}</span></span>${src ? `<span class="sym-src ${src}">${src === 'given' ? 'Given in the problem' : 'You work it out'}</span>` : '<span></span>'}</div>`).join('')}</div></details>`;

  /* ================= Guided CPU walkthrough ================= */
  const RULES = {
    fcfs: 'FCFS rule: whoever arrived first goes first (smallest AT).',
    sjf: 'SJF rule: among those waiting, the shortest job goes first (smallest BT).',
    prio: 'Priority rule: among those waiting, the smallest priority number goes first.',
    srtf: 'SRTF rule: among those waiting, the one with the least time left goes first. A newcomer with less time left can interrupt.',
    pprio: 'Preemptive priority rule: the smallest priority number goes first, and a newcomer with a smaller number can interrupt.',
    rr: 'Round Robin rule: take whoever is at the front of the line. Each turn lasts at most one quantum.'
  };
  const KEYS = { fcfs: ['AT', 'at'], sjf: ['BT', 'bt'], prio: ['priority', 'pr'], srtf: ['time left', 'rem'], pprio: ['priority', 'pr'] };
  const andList = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  const buildWalk = (res) => {
    const W = res.steps.map((s, si) => ({ phase: s.kind, si }));
    res.rows.forEach((r, ri) => { if (ri === 0) ['ct', 'tat', 'wt'].forEach((ph) => W.push({ phase: ph, ri })); else W.push({ phase: 'row', ri }); });
    W.push({ phase: 'avg' });
    return W;
  };
  const walkGantt = (res, procs, w) => {
    const end = res.steps[res.steps.length - 1].end;
    const idx = {}; procs.forEach((p, i) => { idx[p.id] = i; });
    const upto = w.si !== undefined ? w.si : res.steps.length - 1;
    const rid = w.ri !== undefined ? res.rows[w.ri].id : null;
    const mine = rid ? res.steps.map((s, i) => [s, i]).filter(([s]) => s.pick === rid) : [];
    const lastMine = mine.length ? mine[mine.length - 1][1] : -1;
    let boxes = ''; const tickSet = new Set([0]);
    res.steps.forEach((s, i) => {
      if (i > upto) return;
      const cls = [s.kind === 'idle' ? 'idle' : '', i === w.si || i === lastMine ? 'cur' : '', rid && s.pick === rid ? 'mine' : '', rid && s.pick !== rid ? 'dim' : ''].join(' ');
      boxes += `<div class="wbox ${cls}" style="left:${(s.start / end) * 100}%;width:${((s.end - s.start) / end) * 100}%;${s.kind === 'run' ? `background:${colorOf(idx[s.pick])}` : ''}">${s.kind === 'idle' ? 'idle' : esc(s.pick)}</div>`;
      tickSet.add(s.start); tickSet.add(s.end);
    });
    const ctHl = (w.phase === 'ct' || w.phase === 'row') ? res.rows[w.ri].ct : null;
    const ticks = Array.from(tickSet).sort((a, b) => a - b).map((t) => `<span style="left:${(t / end) * 100}%" class="${t === ctHl ? 'hl' : ''}">${t}</span>`).join('');
    const s = w.si !== undefined ? res.steps[w.si] : null;
    const clock = s ? `<div class="wclock" style="left:${(s.start / end) * 100}%"><span>t = ${s.start}</span></div>` : '';
    return `<div class="wg-wrap"><div class="wg" style="min-width:${res.steps.length > 7 ? res.steps.length * 40 : 0}px"><div class="wtrack">${boxes}${clock}</div><div class="wticks">${ticks}</div></div></div>`;
  };
  const walkTable = (res, algo, w) => {
    const usesPr = OS.CPU_ALGOS[algo].usesPr;
    const order = ['ct', 'tat', 'wt'];
    const filled = (ri, col) => {
      if (w.phase === 'avg') return true;
      if (w.ri === undefined) return false;
      if (ri < w.ri) return true;
      if (ri > w.ri) return false;
      if (w.phase === 'row') return true;
      return order.indexOf(col) <= order.indexOf(w.phase);
    };
    const cell = (ri, col, v) => {
      const cur = ri === w.ri && (w.phase === col || w.phase === 'row');
      const src = ri === w.ri && ((w.phase === 'tat' && col === 'ct') || (w.phase === 'wt' && col === 'tat'));
      return `<td class="num ${cur ? 'hl' : ''} ${src ? 'src' : ''}">${filled(ri, col) ? v : '<span class="q">?</span>'}</td>`;
    };
    const s = w.si !== undefined ? res.steps[w.si] : null;
    const rows = res.rows.map((r, ri) => {
      const pick = s && s.pick === r.id;
      const srcAT = ri === w.ri && w.phase === 'tat'; const srcBT = ri === w.ri && w.phase === 'wt';
      return `<tr class="${pick ? 'pick' : ''} ${ri === w.ri ? 'cur' : ''}"><td><b>${esc(r.id)}</b></td><td class="num ${srcAT ? 'src' : ''}">${r.at}</td><td class="num ${srcBT ? 'src' : ''}">${r.bt}</td>${usesPr ? `<td class="num">${r.pr}</td>` : ''}${cell(ri, 'ct', r.ct)}${cell(ri, 'tat', r.tat)}${cell(ri, 'wt', r.wt)}</tr>`;
    }).join('');
    const foot = w.phase === 'avg' ? `<tfoot><tr><td>Average</td><td></td><td></td>${usesPr ? '<td></td>' : ''}<td></td><td class="num hl">${fmt(res.avgTAT)}</td><td class="num hl">${fmt(res.avgWT)}</td></tr></tfoot>` : '';
    return `<div class="table-wrap"><table class="wtable"><thead><tr><th>Process</th><th class="num">AT</th><th class="num">BT</th>${usesPr ? '<th class="num">Priority</th>' : ''}<th class="num">CT</th><th class="num">TAT</th><th class="num">WT</th></tr></thead><tbody>${rows}</tbody>${foot}</table></div>`;
  };
  const walkNote = (res, algo, W, k) => {
    const w = W[k]; const nRun = res.steps.length;
    if (w.phase === 'idle') {
      const s = res.steps[w.si];
      return `<p class="wn-h">Step ${w.si + 1} of ${nRun}: the clock is at t = ${s.start}</p><p>Nobody has arrived yet: the next arrival is at t = ${s.end}. The CPU has nothing to do, so draw an empty <b>idle</b> box from ${s.start} to ${s.end}.</p>`;
    }
    if (w.phase === 'run') {
      const s = res.steps[w.si]; const pick = s.ready.find((p) => p.id === s.pick);
      let html = `<p class="wn-h">Step ${w.si + 1} of ${nRun}: the clock is at t = ${s.start}</p>`;
      if (algo === 'rr') {
        html += `<p><b>Look at the line.</b> Waiting in order, front to back: ${s.ready.map((p) => `<b>${esc(p.id)}</b> (needs ${p.rem} more)`).join(', ')}.${s.later.length ? ` Not here yet: ${s.later.map((p) => `${esc(p.id)} arrives at t = ${p.at}`).join(', ')}.` : ''}</p>`;
        html += `<p><b>Apply the rule.</b> ${RULES.rr} The front of the line is <b>${esc(s.pick)}</b>.</p>`;
      } else {
        const [label, key] = KEYS[algo];
        html += `<p><b>Ask: who is waiting right now?</b> A process is waiting if it has arrived (its AT is ${s.start} or less) and is not finished: ${s.ready.map((p) => `<b>${esc(p.id)}</b> (AT ${p.at})`).join(', ')}.${s.later.length ? ` Not here yet: ${s.later.map((p) => `${esc(p.id)} (arrives at t = ${p.at})`).join(', ')}.` : ''}</p>`;
        html += s.ready.length === 1
          ? `<p><b>Apply the rule.</b> Only ${esc(s.pick)} is waiting, so it gets the CPU.</p>`
          : `<p><b>Apply the rule.</b> ${RULES[algo]} Compare their ${label}: ${s.ready.map((p) => `${esc(p.id)} = ${p[key]}`).join(', ')}. The winner is <b>${esc(s.pick)}</b>${s.ready.filter((p) => p[key] === pick[key]).length > 1 ? ' (a tie, so the one that arrived first wins)' : ''}.</p>`;
      }
      html += `<p class="wn-res"><b>So ${esc(s.pick)} runs from t = ${s.start} to t = ${s.end}.</b> `;
      if (!OS.CPU_ALGOS[algo].pre) html += `Non-preemptive means once it starts, it runs until it is done: start + BT = ${s.start} + ${pick.bt} = ${s.end}.`;
      else if (s.why === 'finish' && algo === 'rr') html += `It only needs ${s.remBefore} more ms, which fits inside one quantum (${s.q} ms), so it finishes at ${s.start} + ${s.remBefore} = ${s.end} and leaves the line.`;
      else if (s.why === 'finish') html += `It needs ${s.remBefore} more ms and nobody interrupts it, so it finishes at ${s.start} + ${s.remBefore} = ${s.end}.`;
      else if (s.why === 'quantum') html += `It may only run for one quantum (${s.q} ms), so it stops at t = ${s.end} with ${s.left} ms still needed and goes to the back of the line${s.newcomers && s.newcomers.length ? `, behind ${andList(s.newcomers)}, who arrived while it was running` : ''}.`;
      else if (s.why === 'preempt') {
        const by = res.rows.find((r) => r.id === s.by);
        html += algo === 'srtf'
          ? `At t = ${s.end}, ${esc(s.by)} arrives needing only ${by.bt} ms, which is less than the ${s.left} ms ${esc(s.pick)} still has left. So ${esc(s.pick)} is interrupted (preempted) and waits with ${s.left} ms left.`
          : `At t = ${s.end}, ${esc(s.by)} arrives with priority ${by.pr}, a smaller number than ${esc(s.pick)}'s ${pick.pr}. So ${esc(s.pick)} is interrupted (preempted) and waits with ${s.left} ms left.`;
      }
      html += ` Move the clock to ${s.end}.</p>`;
      if (w.si === nRun - 1) html += '<p class="muted">Every process is finished, so the Gantt chart is complete.</p>';
      return html;
    }
    const r = w.ri !== undefined ? res.rows[w.ri] : null;
    const boxes = r ? res.steps.filter((s) => s.pick === r.id).length : 0;
    const id = r ? esc(r.id) : '';
    if (w.phase === 'ct') {
      return `<p class="wn-h">The chart is done. Now fill in the table, starting with ${id}.</p><p><b>CT (Completion Time)</b> is the moment ${id} finishes. You don't calculate it: you read it off the chart. Find ${id}'s ${boxes > 1 ? `<b>last</b> box (it has ${boxes} boxes because it was interrupted)` : 'box'}, highlighted above. It ends at <b>${r.ct}</b>.</p><p class="wn-res"><b>CT = ${r.ct}</b></p>`;
    }
    if (w.phase === 'tat') {
      return `<p class="wn-h">Still ${id}: turnaround time</p><p><b>TAT (Turnaround Time)</b> is how long ${id} was in the system, from arriving to finishing. It arrived at AT = ${r.at} and finished at CT = ${r.ct}.</p><p class="wn-res"><b>TAT = CT − AT = ${r.ct} − ${r.at} = ${r.tat}</b></p>`;
    }
    if (w.phase === 'wt') {
      return `<p class="wn-h">Still ${id}: waiting time</p><p><b>WT (Waiting Time)</b> is the part of those ${r.tat} ms that ${id} spent waiting instead of running. It ran for its whole burst, BT = ${r.bt} ms, so the rest was waiting.</p><p class="wn-res"><b>WT = TAT − BT = ${r.tat} − ${r.bt} = ${r.wt}</b></p>${boxes === 1 ? `<p class="muted">Check: it started at t = ${r.start} and arrived at t = ${r.at}, so it waited ${r.start} − ${r.at} = ${r.wt}. Same answer.</p>` : ''}`;
    }
    if (w.phase === 'row') {
      return `<p class="wn-h">Same three moves for ${id}</p><ul class="wn-list"><li><b>CT</b>: ${id}'s ${boxes > 1 ? 'last ' : ''}box ends at <b>${r.ct}</b>.</li><li><b>TAT</b> = CT − AT = ${r.ct} − ${r.at} = <b>${r.tat}</b></li><li><b>WT</b> = TAT − BT = ${r.tat} − ${r.bt} = <b>${r.wt}</b></li></ul>`;
    }
    return `<p class="wn-h">Last step: the averages</p><p>Add up each column, then divide by the number of processes (${res.n}).</p><ul class="wn-list"><li><b>Average WT</b> = (${res.rows.map((x) => x.wt).join(' + ')}) ÷ ${res.n} = ${res.totWT} ÷ ${res.n} = <b>${fmt(res.avgWT)} ms</b></li><li><b>Average TAT</b> = (${res.rows.map((x) => x.tat).join(' + ')}) ÷ ${res.n} = ${res.totTAT} ÷ ${res.n} = <b>${fmt(res.avgTAT)} ms</b></li></ul><p class="muted">These two averages are usually the final answer the exam asks for.</p>`;
  };
  const cpuWalkHTML = (res, procs, algo) => {
    const W = buildWalk(res);
    const id = reg({
      n: W.length, speed: 4200, start: 0, idle: '',
      render: (k) => walkGantt(res, procs, W[k]) + walkTable(res, algo, W[k]),
      note: (k) => walkNote(res, algo, W, k)
    });
    return `<div class="walk" data-player="${id}"><div class="walk-intro"><b>Walk me through it.</b> Press the next arrow to build the answer one small step at a time. Each step says where every number comes from.</div>${playerBar()}<div class="pl-view"></div><div class="step-note wnote"></div><div class="walk-nav"><button class="btn" data-act="prev">Back</button><button class="btn primary" data-act="next">Next step</button></div></div>`;
  };

  const cpuResultHTML = (res, procs, algo, opts) => {
    opts = opts || {};
    const usesPr = OS.CPU_ALGOS[algo].usesPr; const pre = OS.CPU_ALGOS[algo].pre;
    const head = ['Process', 'Arrival', 'Burst'].concat(usesPr ? ['Priority'] : []).concat(['Completion', 'Turnaround<br><span class="small muted">CT − AT</span>', 'Waiting<br><span class="small muted">' + (pre ? 'sum of waits' : 'start − AT') + '</span>']);
    const rows = res.rows.map((r) => [`<b>${esc(r.id)}</b>`, r.at, r.bt].concat(usesPr ? [r.pr] : []).concat([r.ct, r.tatExpr, r.wtExpr]));
    const foot = ['Average', '', ''].concat(usesPr ? [''] : []).concat(['', `${res.totTAT}/${res.n} = <b>${fmt(res.avgTAT)} ms</b>`, `${res.totWT}/${res.n} = <b>${fmt(res.avgWT)} ms</b>`]);
    return `${gantt(res.segs, procs)}
      ${table(head, rows, foot)}
      <div class="result-big"><div class="stat"><span>Average waiting time</span><b>${fmt(res.avgWT)} ms</b></div><div class="stat"><span>Average turnaround time</span><b>${fmt(res.avgTAT)} ms</b></div></div>
      <details class="expl" ${opts.openLog ? 'open' : ''}><summary>Step-by-step explanation</summary><ol class="log">${res.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>
      <p class="small">Then for every process: <b>turnaround = completion − arrival</b> and <b>waiting = turnaround − burst</b>${pre ? '. The waiting column shows each wait added up: (start − arrival) + (restart − when it was stopped) and so on' : ''}.</p></details>`;
  };

  /* ===== Memory ===== */
  const fixedHTML = (res, osSize) => {
    const maxH = 240; const total = (osSize || 0) + res.total;
    const h = (k) => Math.max(26, (k / total) * maxH);
    const blocks = []; let bi = 0;
    if (osSize) blocks.push(`<div class="blk os" style="--i:${bi++};height:${h(osSize)}px"><span>OS</span><span>${osSize}K</span></div>`);
    res.parts.forEach((p) => {
      if (p.job) {
        blocks.push(`<div class="blk job" style="--i:${bi++};height:${h(p.job.size)}px;background:${colorOf(p.job.j)}"><span>P${p.i + 1}: Job ${p.job.j + 1}</span><span>${p.job.size}K</span></div>`);
        if (p.size > p.job.size) blocks.push(`<div class="blk ifrag" style="--i:${bi++};height:${h(p.size - p.job.size)}px"><span>internal frag.</span><span>${p.size - p.job.size}K</span></div>`);
      } else blocks.push(`<div class="blk free" style="--i:${bi++};height:${h(p.size)}px"><span>P${p.i + 1}: free${res.waiting ? ' (ext. frag.)' : ''}</span><span>${p.size}K</span></div>`);
    });
    const rows = res.parts.map((p) => [`Partition ${p.i + 1}`, `${p.size}K`, p.job ? `Job ${p.job.j + 1} (${p.job.size}K)` : '<span class="muted">empty</span>', p.job ? `${p.size - p.job.size}K` : '—']);
    return `<div class="grid grid-2" style="align-items:start">
      <div class="memmap" aria-label="Memory map">${blocks.join('')}</div>
      <div>${table(['Partition', 'Size', 'Holds', 'Internal frag.'], rows)}</div></div>
      <ol class="log">${res.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>
      <div class="result-big">
        <div class="stat"><span>Internal fragmentation</span><b>${res.IF}K</b><span>${res.ifExpr}</span></div>
        <div class="stat"><span>External fragmentation</span><b>${res.EF}K</b><span>${res.efExpr}</span></div>
        <div class="stat"><span>Memory utilisation</span><b>${fmt(res.util)}%</b><span>${res.used}K ÷ ${res.total}K × 100</span></div>
      </div>`;
  };
  const mvtHTML = (res, total) => {
    const maxH = 230;
    const snaps = res.snaps.map((s, si) => `<div class="snap"><h4>${esc(s.title)}</h4><div class="memmap">${s.items.map((it, ii) => `<div class="blk ${it.type}" style="--i:${si * 2 + ii};height:${Math.max(18, (it.size / total) * maxH)}px;${it.type === 'job' ? `background:${colorOf(it.i)}` : ''}"><span>${esc(it.label)}</span><span>${it.start}K</span></div>`).join('')}</div></div>`).join('');
    const rows = res.rows.map((r) => [`Job ${r.job}`, `${r.mem}K`, r.run, r.at, r.start === null ? '—' : r.start, r.end === null ? 'never fits' : r.end, r.wait === null ? '—' : r.wait, r.avail === null ? '—' : `${r.avail}K`]);
    return `<h4>Memory map at each event</h4><div class="snapshots">${snaps}</div>
      ${table(['Job', 'Memory', 'Run time', 'Arrival', 'Started', 'Finished', 'Waiting<br><span class="small muted">start − arrival</span>', 'Free memory left<br><span class="small muted">after it was placed</span>'], rows)}
      <div class="result-big"><div class="stat"><span>Last job finishes at</span><b>${res.last} ms</b></div></div>
      <details class="expl"><summary>Step-by-step explanation</summary><ol class="log">${res.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol></details>`;
  };

  /* ===== Paging ===== */
  const pagingHTML = (r) => {
    if (!r.valid) return `<p class="feedback no">Page ${r.p} does not exist: the page table only has pages 0 to ${r.numPages - 1}. The logical address is too large.</p>`;
    let bin = '';
    if (r.isPow2) {
      const la = OS.toBin(r.logical, r.pBits + r.dBits);
      bin = `<h4>In binary</h4>
        <p>Page size ${r.pageSize} = 2<sup>${r.dBits}</sup>, so the offset is the last <b>${r.dBits}</b> bits. ${r.numPages} pages need <b>${r.pBits}</b> bits; ${r.numFrames} frames need <b>${r.fBits}</b> bits.</p>
        <p>Logical <span class="addr"><span class="p">${la.slice(0, r.pBits)}</span><span class="d">${la.slice(r.pBits)}</span></span> becomes physical <span class="addr"><span class="fr">${OS.toBin(r.f, r.fBits)}</span><span class="d">${OS.toBin(r.d, r.dBits)}</span></span></p>
        <p class="small muted">Blue is the page number, violet the frame number, green the offset (the offset never changes).</p>`;
    }
    return `<ol class="steps">
      <li><b>Page number</b> p = ${r.logical} ÷ ${r.pageSize} = <b>${r.p}</b> (whole-number part)</li>
      <li><b>Offset</b> d = ${r.logical} mod ${r.pageSize} = <b>${r.d}</b> (the remainder)</li>
      <li>Look up page ${r.p} in the page table: <b>frame ${r.f}</b></li>
      <li><b>Physical address</b> = f × page size + d = ${r.f} × ${r.pageSize} + ${r.d} = <b>${r.physical}</b></li></ol>${bin}
      <div class="result-big"><div class="stat"><span>Physical address</span><b>${r.physical}</b></div></div>`;
  };

  /* ===== Page replacement ===== */
  const frameGrid = (res, nFrames, cur) => {
    const st = (c) => (cur === null || cur === undefined ? '' : c > cur ? 'future' : c === cur ? 'now' : '');
    const head = `<tr><td class="rowlbl">ref</td>${res.steps.map((s, c) => `<th class="${st(c)}">${s.ref}</th>`).join('')}</tr>`;
    let body = '';
    for (let f = 0; f < nFrames; f++) {
      body += `<tr><td class="rowlbl">frame ${f + 1}</td>${res.steps.map((s, c) => {
        const v = s.frames[f]; const cls = s.slot === f ? (s.fault ? 'new' : 'hitcell') : '';
        return `<td class="${cls} ${st(c)}" style="--c:${c}">${v === null ? '' : v}</td>`;
      }).join('')}</tr>`;
    }
    const marks = `<tr><td class="rowlbl">fault?</td>${res.steps.map((s, c) => `<td class="${s.fault ? 'f' : 'h'} ${st(c)}" style="--c:${c}">${s.fault ? 'F' : '✓'}</td>`).join('')}</tr>`;
    return `<div class="table-wrap" style="border:0;background:none"><table class="frames">${head}${body}${marks}</table></div>`;
  };
  const pageHTML = (res, nFrames, opts) => {
    const id = reg({
      n: res.steps.length, speed: 1000,
      idle: 'Press play to watch each reference one at a time, or use the arrows to step.',
      render: (k) => frameGrid(res, nFrames, k),
      note: (k) => { const faults = res.steps.slice(0, k + 1).filter((s) => s.fault).length; return `${esc(res.log[k])} <span class="muted">Faults so far: <b>${faults}</b>.</span>`; }
    });
    return `<div data-player="${id}">${playerBar()}<div class="step-note"></div><div class="pl-view"></div></div>
      <p class="small muted">Red cell: page brought in on a fault (F). Green cell: page was already there (hit ✓).</p>
      <div class="result-big"><div class="stat"><span>Page faults</span><b>${res.faults}</b></div><div class="stat"><span>Hits</span><b>${res.hits}</b></div><div class="stat"><span>Fault rate</span><b>${res.rate}%</b></div></div>
      <details class="expl" ${opts && opts.openLog ? 'open' : ''}><summary>Full written explanation</summary><ol class="log">${res.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol></details>`;
  };
  const beladyHTML = (refs, maxF) => {
    const data = OS.belady(refs, maxF);
    const W = 520; const H = 200; const pad = 34;
    const mx = Math.max(...data.map((d) => d.faults)); const bw = (W - pad * 2) / data.length;
    const bars = data.map((d, i) => {
      const h = (d.faults / mx) * (H - 60); const x = pad + i * bw + 6; const y = H - 30 - h;
      const up = i > 0 && d.faults > data[i - 1].faults;
      return `<g class="dot" style="--i:${i * 0.5};transform-origin:${x + (bw - 12) / 2}px ${H - 30}px"><rect x="${x}" y="${y}" width="${bw - 12}" height="${h}" rx="6" fill="${up ? 'var(--bad)' : 'var(--m4)'}"/>
        <text x="${x + (bw - 12) / 2}" y="${y - 6}" text-anchor="middle" style="fill:var(--text);font-weight:700">${d.faults}</text></g>
        <text x="${x + (bw - 12) / 2}" y="${H - 12}" text-anchor="middle">${d.frames}</text>`;
    }).join('');
    return `<svg class="disk-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="FIFO page faults by number of frames">${bars}<text x="${W / 2}" y="${H}" text-anchor="middle">number of frames</text></svg>
      <p class="small muted">FIFO faults for each number of frames. A red bar means more frames gave more faults: Belady's anomaly.</p>`;
  };

  /* ===== Disk ===== */
  const diskSVG = (res, max, cur) => {
    const W = 640; const pad = 26; const top = 36; const step = 30;
    const H = top + res.path.length * step;
    const x = (t) => pad + (t / max) * (W - pad * 2);
    const pts = res.path.map((t, i) => [x(t), top + i * step]);
    const fut = (i) => (cur !== null && cur !== undefined && i > cur ? 'opacity:.12;' : '');
    const lines = res.moves.map((m, i) => {
      const [x1, y1] = pts[i]; const [x2, y2] = pts[i + 1];
      const jump = m.kind === 'jump' || m.kind === 'jumpreq';
      return `<line class="dl ${jump ? 'jump' : ''}" ${jump ? '' : 'pathLength="1"'} style="--i:${i};${fut(i)}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${cur === i ? 'var(--m2)' : 'var(--m5)'}" stroke-width="${cur === i ? 3.4 : 2.4}" stroke-linecap="round"/>`;
    }).join('');
    const dots = pts.map(([px, py], i) => {
      const t = res.path[i]; const kind = i === 0 ? 'start' : res.moves[i - 1].kind;
      const fill = i === 0 ? 'var(--good)' : kind === 'end' || kind === 'jump' ? 'var(--muted)' : 'var(--m5)';
      const right = px > W - 70;
      return `<g class="dot" style="--i:${Math.max(0, i - 1) + (i ? 0.9 : 0)};${fut(i - 1)}"><circle cx="${px}" cy="${py}" r="${cur === i - 1 ? 7 : 5}" fill="${fill}"/><text x="${px + (right ? -9 : 9)}" y="${py + 4}" text-anchor="${right ? 'end' : 'start'}" style="fill:var(--text);font-weight:600">${t}</text></g>`;
    }).join('');
    const ticks = [0, max].concat(res.path).filter((v, i, a) => a.indexOf(v) === i).map((t) => `<line x1="${x(t)}" y1="${top - 14}" x2="${x(t)}" y2="${top - 7}" stroke="var(--muted)"/>`).join('');
    return `<svg class="disk-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Head movement chart">
      <line x1="${pad}" y1="${top - 10}" x2="${W - pad}" y2="${top - 10}" stroke="var(--border)" stroke-width="2"/>${ticks}
      <text x="${pad}" y="14">0</text><text x="${W - pad}" y="14" text-anchor="end">${max}</text><text x="${W / 2}" y="14" text-anchor="middle">track number</text>
      ${lines}${dots}</svg>`;
  };
  const diskHTML = (head, res, max) => {
    const noteOf = (m) => (m.kind === 'end' ? ' <span class="tag">go to end of disk</span>' : m.kind === 'jump' ? ' <span class="tag">jump back, nothing served</span>' : m.kind === 'jumpreq' ? ' <span class="tag">jump to farthest request</span>' : '');
    const rows = res.moves.map((m) => [`${m.from} to ${m.to}${noteOf(m)}`, `<span style="white-space:nowrap">|${m.to} − ${m.from}| = <b>${m.dist}</b></span>`]);
    let run = 0; const totals = res.moves.map((m) => (run += m.dist));
    const id = reg({
      n: res.moves.length, speed: 1000,
      idle: 'Press play to move the head one request at a time.',
      render: (k) => diskSVG(res, max, k),
      note: (k) => { const m = res.moves[k]; return `Move ${k + 1}: head goes from <b>${m.from}</b> to <b>${m.to}</b>${noteOf(m)}: |${m.to} − ${m.from}| = <b>${m.dist}</b>. Running total: <b>${totals[k]}</b> tracks.`; }
    });
    return `<div data-player="${id}">${playerBar()}<div class="step-note"></div><div class="pl-view"></div></div>
      ${table(['Move', 'Tracks'], rows, ['<b>Total head movement</b>', `<b>${res.total} tracks</b>`])}
      <p class="small muted">Order served: ${res.path.join(', ')}. A dashed line is a jump that serves nothing.</p>`;
  };

  /* ---------------- demos inside lessons ---------------- */
  const MOD_REFS = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
  const MOD_DISK = [98, 183, 37, 122, 14, 124, 65, 67];
  const MOD_SEG = [[1000, 1400], [400, 6300], [400, 4300], [1100, 3200], [1000, 4700]].map(([limit, base]) => ({ limit, base }));
  const MVT_JOBS = [[60, 10], [100, 5], [30, 20], [70, 8], [50, 15]].map(([mem, run]) => ({ mem, run, at: 0 }));
  const renderDemos = (root) => {
    $$('[data-demo]', root).forEach((el) => {
      const [type, a, b] = el.dataset.demo.split(':');
      let html = '';
      if (type === 'cpu') {
        const procs = MOD_PROCS(b); const res = OS.cpu(procs, a, 3);
        html = cpuWalkHTML(res, procs, a) + `<details class="expl"><summary>See the whole answer at once</summary>${cpuResultHTML(res, procs, a, { openLog: true })}</details><p><a class="btn" href="#/solve/cpu?algo=${a}&set=${b}">Open in the solver</a></p>`;
      } else if (type === 'symbols') html = symbolsHTML(a, true) + '<p class="small"><a href="#/how">See every problem type explained on the How to solve page</a></p>';
      else if (type === 'fixed') html = fixedHTML(OS.fixed([8, 6, 4, 4], [4, 6, 6, 2], a), 10);
      else if (type === 'mvt') html = mvtHTML(OS.mvt(256, 40, MVT_JOBS, 'first', a === 'compact'), 256);
      else if (type === 'paging') {
        const r = OS.paging(4, [5, 6, 1, 2], 5, 32);
        const list = [0, 3, 4, 13].map((la) => { const x = OS.paging(4, [5, 6, 1, 2], la, 32); return [la, `page ${x.p}, offset ${x.d}`, `frame ${x.f}`, `${x.f} × 4 + ${x.d} = <b>${x.physical}</b>`]; });
        html = `<p>Translate logical address <b>5</b>:</p>${pagingHTML(r)}<h4>More from the module</h4>${table(['Logical', 'Page, offset', 'Frame', 'Physical'], list)}`;
      } else if (type === 'seg') {
        html = table(['Segment', 'Limit', 'Base'], MOD_SEG.map((s, i) => [i, s.limit, s.base])) +
          `<ul><li>Segment <b>3</b>, byte <b>852</b>: 852 &lt; 1100 (limit), so physical = 3200 + 852 = <b>4052</b>.</li>
          <li>Segment <b>0</b>, byte <b>1222</b>: 1222 ≥ 1000 (limit), so it <b>traps</b> to the OS.</li></ul>`;
      } else if (type === 'page') html = pageHTML(OS.pageReplace(MOD_REFS, 3, a), 3);
      else if (type === 'belady') html = beladyHTML([1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], 6);
      else if (type === 'disk') html = diskHTML(53, OS.disk(53, MOD_DISK, 199, a, b), 199);
      else if (type === 'bitvec') {
        const v = OS.bitVector([2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 17, 18, 25, 26, 27], 32);
        html = `<p class="mono" style="word-break:break-all;font-size:1.05rem">${v.split('').map((c, i) => `<span title="block ${i}" style="color:${c === '0' ? 'var(--good)' : 'var(--muted)'};font-weight:${c === '0' ? 700 : 400}">${c}</span>`).join(' ')}</p>
          <p class="small muted">Block 0 is the first digit. Green 0 = free, grey 1 = allocated.</p>`;
      }
      el.innerHTML = html;
    });
    mountPlayers(root);
  };

  /* ---------------- home ---------------- */
  const modStats = (id) => { const st = S.stats[id]; return st && st.total ? Math.round((st.right / st.total) * 100) : null; };
  const stateOf = (id) => (S.done[id] ? ['terminated', 'Terminated', 'Lesson finished'] : S.opened[id] ? ['running', 'Running', 'Lesson started'] : ['new', 'New', 'Not started']);
  const nextModule = () => MODS.find((m) => !S.done[m.id]);

  const schedHTML = () => {
    const total = MODS.reduce((a, m) => a + m.mins, 0);
    let acc = 0; let cursor = 0; let ticks = '<span style="left:0">0</span>';
    const nxt = nextModule();
    const blocks = MODS.map((m, i) => {
      acc += m.mins;
      if (S.done[m.id]) cursor = acc;
      ticks += `<span style="left:${(acc / total) * 100}%">${acc}</span>`;
      const cls = S.done[m.id] ? 'done' : nxt && nxt.id === m.id ? 'run' : '';
      return `<a class="sched-blk ${cls}" href="#/m/${m.id}" style="--c:${modColor(m.id)};--i:${i};flex:${m.mins} 0 0" title="Module ${m.id}: ${esc(m.title)} (${stateOf(m.id)[1]})"><span class="id">M${m.id}</span><span class="nm">${esc(m.short)}</span></a>`;
    }).join('');
    const doneN = MODS.filter((m) => S.done[m.id]).length;
    return `<div class="sched" aria-label="Study schedule">
      <div class="sched-head"><b>Your study schedule</b><span class="small muted">${doneN} of 6 modules done, ${total - cursor} min left</span></div>
      <div class="sched-track">${blocks}<span class="sched-cursor" style="left:calc(${(cursor / total) * 100}% - 1px)"></span></div>
      <div class="sched-ticks">${ticks}</div>
      <div class="sched-legend"><span><i class="l-done"></i>Done</span><span><i class="l-new"></i>Waiting</span><span>Minutes of study, scheduled like CPU bursts</span></div></div>`;
  };

  const pageHome = () => {
    const nxt = nextModule();
    const cards = window.FLASHCARDS.length;
    const mastered = Object.values(S.flash).filter((b) => b >= 2).length;
    const tot = Object.values(S.stats).reduce((a, s) => [a[0] + s.right, a[1] + s.total], [0, 0]);
    const acc = tot[1] ? Math.round((tot[0] / tot[1]) * 100) + '%' : '—';
    main.innerHTML = `
      <section class="home-hero">
        <h1>Learn operating systems one process at a time.</h1>
        <p class="lead">Every topic from Modules 1 to 6, explained from zero, with solvers that show each step of every exam problem.</p>
      </section>
      ${schedHTML()}
      <div class="card next-card">
        <div class="ttl">${nxt ? `<span class="small muted">Up next</span><b>Module ${nxt.id}: ${esc(nxt.title)}</b><span class="small muted">About ${nxt.mins} minutes. ${esc(nxt.kind)}.</span>` : '<span class="small muted">All lessons done</span><b>Time for the mock exam</b><span class="small muted">Aim for 85% or higher, then redo your mistakes.</span>'}</div>
        <div class="btn-row" style="margin:0">${nxt ? `<a class="btn primary" href="#/m/${nxt.id}">${S.opened[nxt.id] ? 'Continue' : 'Start'} Module ${nxt.id}</a>` : '<a class="btn primary" href="#/mock">Start the mock exam</a>'}<a class="btn" href="#/quiz">Quick quiz</a></div>
      </div>
      <div class="stats-row">
        <div class="mini-stat"><b data-count>${S.xp}</b><span>XP earned</span></div>
        <div class="mini-stat"><b>${streak()}</b><span>Day streak</span></div>
        <div class="mini-stat"><b>${mastered}/${cards}</b><span>Cards mastered</span></div>
        <div class="mini-stat"><b>${acc}</b><span>Quiz accuracy</span></div>
      </div>
      <h2>Modules</h2>
      <p class="small muted" style="margin-top:-6px">Each module moves through the process states you will learn in Module 2: New, Running, then Terminated when you finish the lesson.</p>
      <div class="ptable">
        <div class="ptable-head"><span>PID</span><span>Module</span><span>State</span><span style="text-align:right">Quiz</span></div>
        ${MODS.map((m) => { const s = stateOf(m.id); const pct = modStats(m.id); return `<a class="prow" href="#/m/${m.id}" style="--mc:${modColor(m.id)}"><span class="pid">M${m.id}</span><span class="pname"><b>${esc(m.title)}</b><span>${esc(m.blurb)}</span></span><span class="state ${s[0]}" title="${s[2]}">${s[1]}</span><span class="pq">${pct === null ? '—' : pct + '%'}</span></a>`; }).join('')}
      </div>
      <h2>Problem solvers</h2>
      <a class="card how-link" href="#/how"><b>New to solving these?</b><span>Start here: what AT, BT, CT and the other letters mean, and a simple recipe for each problem type.</span></a>
      ${solverCards()}
      <p class="small muted" style="margin-top:26px">Progress is saved in this browser only.</p>`;
    FX.countUp(main);
  };

  const SOLVERS = [
    ['cpu', 'CPU scheduling', 2, 'FCFS, SJF, Priority, SRTF and Round Robin with Gantt charts.'],
    ['mem', 'Memory partitions', 3, 'First, best and worst fit, fragmentation, compaction.'],
    ['paging', 'Paging and segmentation', 3, 'Logical to physical addresses, in decimal and binary.'],
    ['page', 'Page replacement', 4, 'FIFO, Optimal and LRU, played one reference at a time.'],
    ['disk', 'Disk scheduling', 5, 'All six algorithms with an animated head path.']
  ];
  const solverCards = () => `<div class="solver-list">${SOLVERS.map(([k, t, m, d]) => `<a class="solver-link" href="#/solve/${k}" style="--mc:${modColor(m)}"><span class="ico">${ICONS[k]}</span><span><b>${t}</b><span>${d}</span></span></a>`).join('')}</div>`;

  const pageLearn = () => {
    main.innerHTML = `<h1>Learn</h1><p class="lead">Go in order. Each lesson takes 40 to 100 minutes.</p>${schedHTML()}
      <div class="ptable">${MODS.map((m) => { const s = stateOf(m.id); return `<a class="prow" href="#/m/${m.id}" style="--mc:${modColor(m.id)}"><span class="pid">M${m.id}</span><span class="pname"><b>${esc(m.title)}</b><span>About ${m.mins} minutes</span></span><span class="state ${s[0]}">${s[1]}</span><span class="pq"></span></a>`; }).join('')}</div>`;
  };
  const pageSolveList = () => { main.innerHTML = `<h1>Problem solvers</h1><p class="lead">Type in any problem, or press Practice for a random one, and see every step.</p><a class="card how-link" href="#/how"><b>New to solving these?</b><span>Start here: what every letter means and a simple recipe for each problem type.</span></a>${solverCards()}`; };
  const pagePractice = () => {
    main.innerHTML = `<h1>Practice</h1><p class="lead">Pick how you want to test yourself.</p><div class="solver-list">
      <a class="solver-link" href="#/flash" style="--mc:var(--m1)"><span class="ico">${ICONS.page}</span><span><b>Flashcards</b><span>${window.FLASHCARDS.length} cards. Swipe right if you knew it, left if not.</span></span></a>
      <a class="solver-link" href="#/quiz" style="--mc:var(--m3)"><span class="ico">${ICONS.mem}</span><span><b>Quiz</b><span>Pick modules and get instant feedback.</span></span></a>
      <a class="solver-link" href="#/mock" style="--mc:var(--m2)"><span class="ico">${ICONS.cpu}</span><span><b>Mock exam</b><span>50 items, timed, scored by module.</span></span></a>
      <a class="solver-link" href="#/mistakes" style="--mc:var(--m4)"><span class="ico">${ICONS.paging}</span><span><b>My mistakes</b><span>${S.mistakes.length} question(s) to redo.</span></span></a></div>`;
  };


  /* ---------------- How to solve: start here ---------------- */
  const HOW = [
    { k: 'cpu', m: 2, t: 'CPU scheduling', given: 'a table of processes with AT and BT (sometimes priority or a quantum)', find: 'the Gantt chart, then CT, TAT and WT for each process, then the averages',
      steps: ['Copy the table and add three empty columns: CT, TAT, WT.', 'Start the clock at t = 0.', 'Ask: who has arrived (AT is t or less) and is not finished yet?', 'Use the algorithm\'s rule to pick one. Draw its box on the Gantt chart and write the start and end times under it.', 'Move the clock to the end of that box and repeat until every process is done.', 'For each process: CT = where its last box ends. TAT = CT − AT. WT = TAT − BT.', 'Add up the TAT and WT columns and divide by the number of processes.'] },
    { k: 'mem', m: 3, t: 'Memory partitions', given: 'the partition (slot) sizes and the job sizes, in order', find: 'which job goes where, internal and external fragmentation, and utilisation',
      steps: ['List the slots from top to bottom and the jobs in queue order.', 'Take the first job. Use the rule (first, best or worst fit) to choose a free slot that is big enough.', 'If no free slot fits, that job waits, and so does every job behind it.', 'IF: for each used slot, slot size − job size. Add them up.', 'EF: if a job is waiting, add up the sizes of the empty slots. Otherwise EF = 0.', 'Utilisation = (sizes of placed jobs added up ÷ total slot memory) × 100.'] },
    { k: 'paging', m: 3, t: 'Paging address translation', given: 'a logical address (LA), the page size and the page table', find: 'the physical address (PA)',
      steps: ['p = LA ÷ page size. Keep only the whole number.', 'd = the remainder of that division.', 'Find page p in the page table. The number beside it is the frame f.', 'PA = f × page size + d.'] },
    { k: 'page', m: 4, t: 'Page replacement', given: 'a reference string and the number of frames', find: 'the number of page faults',
      steps: ['Write the reference string across the top. Draw one empty row per frame under it.', 'Go left to right. If the page is already in a frame, it is a hit: copy the column as it is.', 'If not, it is a fault (write F). Put it in an empty frame if there is one.', 'If every frame is full, the rule picks the victim to remove. FIFO: loaded longest ago. LRU: unused longest. Optimal: needed furthest in the future.', 'Count the Fs.'] },
    { k: 'disk', m: 5, t: 'Disk scheduling', given: 'the head\'s starting track, the request queue and the number of tracks (and sometimes a direction)', find: 'the total head movement (THM)',
      steps: ['Work out the order the head visits the tracks, using the algorithm\'s rule.', 'For each move, subtract: bigger track − smaller track.', 'Add up all the moves. That is the THM.'] }
  ];
  const pageHow = () => {
    main.innerHTML = `<div class="eyebrow">Start here</div><h1>How to solve the problems</h1>
      <p class="lead">Every problem in this course works the same way: copy what the problem gives you, follow the rule one small step at a time, then do some simple arithmetic. Nothing is guessed.</p>
      <div class="callout tip"><span class="ct">The best way to learn this</span><p>Open a solver and press the next arrow in the walkthrough. Read each step, then try the next one yourself on paper before you press again.</p></div>
      ${HOW.map((h) => `<section class="how-sec" style="--mc:${modColor(h.m)}"><h2><span class="sn">M${h.m}</span><span>${h.t}</span></h2>
        <div class="gf"><div><span class="tag">You are given</span><p>${h.given}</p></div><div><span class="tag">You must find</span><p>${h.find}</p></div></div>
        ${symbolsHTML(h.k, h.k === 'cpu')}
        <h3>The recipe</h3><ol class="steps">${h.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
        <p><a class="btn primary" href="#/solve/${h.k}">${h.k === 'cpu' ? 'Open the step-by-step walkthrough' : 'Try it in the solver'}</a></p></section>`).join('')}`;
  };

  /* ---------------- lesson ---------------- */
  const pageModule = (id) => {
    const m = MODS.find((x) => x.id === id);
    if (!m) return pageHome();
    if (!S.opened[id]) { S.opened[id] = true; store.save(); }
    const prev = MODS.find((x) => x.id === id - 1); const next = MODS.find((x) => x.id === id + 1);
    main.innerHTML = `
      <header class="lesson-head">
        <span class="big-id" aria-hidden="true">M${m.id}</span>
        <div class="eyebrow">Module ${m.id}</div>
        <h1>${esc(m.title)}</h1>
        <p class="lead">${esc(m.blurb)}</p>
        <div class="lesson-meta"><span class="tag">About ${m.mins} min</span><span class="tag">${esc(m.kind)}</span><span class="tag ${m.weight === 'High' ? 'hot' : ''}">${m.weight} exam weight</span>${S.done[m.id] ? '<span class="tag ok">Finished</span>' : ''}</div>
      </header>
      <nav class="toc" aria-label="In this lesson">${m.sections.map((s) => `<a href="#/m/${m.id}" data-jump="${s.id}">${esc(s.h.replace(/^Start here: /, ''))}</a>`).join('')}<a href="#/m/${m.id}" data-jump="review">Last-minute review</a></nav>
      ${m.sections.map((s, i) => `<section class="section" id="sec-${s.id}"><h2><span class="sn">${m.id}.${i + 1}</span><span>${s.h}</span></h2>${s.html}</section>`).join('')}
      <section class="section" id="sec-review"><h2><span class="sn">${m.id}.✓</span><span>Last-minute review</span></h2><div class="card"><ul>${m.summary.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></section>
      <div class="btn-row mark-done">
        <button class="btn ${S.done[m.id] ? 'good' : 'primary'}" id="markDone">${S.done[m.id] ? '✓ Lesson finished' : 'Finish this lesson'}</button>
        <a class="btn" href="#/flash?m=${m.id}">Flashcards for M${m.id}</a>
        <a class="btn" href="#/quiz?m=${m.id}">Quiz on M${m.id}</a>
      </div>
      <div class="lesson-nav">${prev ? `<a class="btn ghost" href="#/m/${prev.id}">Back to M${prev.id}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#/m/${next.id}">Next: M${next.id} ${esc(next.short)}</a>` : '<a class="btn ghost" href="#/mock">Next: mock exam</a>'}</div>`;
    renderDemos(main);
    $$('[data-jump]', main).forEach((a) => { a.onclick = (e) => { e.preventDefault(); const t = $('#sec-' + a.dataset.jump); if (t) t.scrollIntoView({ behavior: FX.reduce() ? 'auto' : 'smooth' }); }; });
    $('#markDone').onclick = (e) => {
      const was = S.done[m.id];
      S.done[m.id] = !was; store.save(); drawNav();
      const b = $('#markDone');
      if (!was) {
        addXP(50, b);
        FX.confetti();
        FX.toast(`Module ${m.id} finished. ${next ? `Up next: ${esc(next.short)}.` : 'All six done!'}`, 'good');
        b.className = 'btn good done-pop'; b.textContent = '✓ Lesson finished';
      } else { b.className = 'btn primary'; b.textContent = 'Finish this lesson'; }
    };
  };

  /* ---------- practice box helper ---------- */
  const practiceBox = (fields) => `<div class="practice-box hidden" id="pbox"><h3>Solve it yourself first</h3>
      <p class="small">The solution is hidden. Work it out on paper, type your answers, then check.</p>
      <div class="answer-row" id="prow">${fields.map(([k, l]) => `<div><label class="f" for="ans-${k}">${l}</label><input type="text" inputmode="decimal" id="ans-${k}" autocomplete="off"></div>`).join('')}
      <div style="flex:0 0 auto"><button class="btn primary" id="pcheck">Check my answer</button></div></div>
      <div class="feedback" id="pfb" aria-live="polite"></div>
      <div class="btn-row"><button class="btn" id="preveal">Show the solution</button><button class="btn ghost" id="pexit">Exit practice</button></div></div>`;
  const wirePractice = (getAnswers, onReveal, onExit) => {
    $('#pcheck').onclick = () => {
      const ans = getAnswers(); let ok = true; const msgs = [];
      ans.forEach(([k, label, correct]) => {
        const v = parseNum($('#ans-' + k).value); const good = close(v, correct);
        ok = ok && good; msgs.push(`${label}: ${good ? 'correct' : Number.isNaN(v) ? 'no answer yet' : 'not quite'}`);
      });
      const fb = $('#pfb'); fb.className = 'feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = ok ? 'All correct. Open the solution to compare your steps.' : msgs.join('. ') + '. Try again or show the solution.';
      if (ok) { FX.burstAt($('#pcheck'), 50); addXP(20, $('#pcheck')); $('#pcheck').disabled = true; } else FX.replay($('#prow'), 'shake');
    };
    $('#preveal').onclick = onReveal;
    $('#pexit').onclick = onExit;
  };
  const finishRender = (out, anim) => {
    out.classList.toggle('no-anim', !anim);
    mountPlayers(out);
    if (anim) FX.countUp(out);
  };

  /* ---------- CPU solver ---------- */
  const pageCPU = (params) => {
    let algo = params.get('algo') || 'fcfs';
    let procs = MOD_PROCS(params.get('set') || 'arr');
    let q = 3; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 2 solver</div><h1>CPU scheduling</h1>
      <p class="lead">Pick an algorithm and edit the processes. The walkthrough below rebuilds as you type.</p>${symbolsHTML('cpu', false)}
      <div class="card">
        <label class="f">Algorithm</label>${seg('algo', Object.entries(OS.CPU_ALGOS).map(([k, v]) => [k, v.name]), algo)}
        <p class="small muted" id="algoDesc"></p>
        <div id="qRow" class="form-row"><div><label class="f" for="quantum">Time quantum</label><input type="number" id="quantum" min="1" value="${q}"></div></div>
        <div class="table-wrap"><table class="proc-table" id="ptable"></table></div>
        <div class="btn-row"><button class="btn" id="addP">Add process</button>
          <button class="btn" id="ex0">Module example, all arrive at 0</button><button class="btn" id="ex1">Module example, arrive 0 to 3</button>
          <button class="btn primary" id="practiceBtn">Practice a random problem</button></div>
        <p class="small muted">Priority: lower number = higher priority. Ties go to whoever arrived first.</p>
      </div>
      ${practiceBox([['wt', 'Average waiting time'], ['tat', 'Average turnaround time']])}
      <div class="card solver-out" id="out"></div>`;
    const drawTable = (newRow) => {
      const usesPr = OS.CPU_ALGOS[algo].usesPr;
      $('#ptable').innerHTML = `<thead><tr><th>Process</th><th>Arrival</th><th>Burst</th>${usesPr ? '<th>Priority</th>' : ''}<th></th></tr></thead><tbody>${procs.map((p, i) => `<tr class="${newRow && i === procs.length - 1 ? 'row-new' : ''}">
        <td><input type="text" data-i="${i}" data-k="id" value="${esc(p.id)}" aria-label="Process name"></td>
        <td><input type="number" min="0" data-i="${i}" data-k="at" value="${p.at}" aria-label="Arrival time"></td>
        <td><input type="number" min="1" data-i="${i}" data-k="bt" value="${p.bt}" aria-label="Burst time"></td>
        ${usesPr ? `<td><input type="number" min="0" data-i="${i}" data-k="pr" value="${p.pr}" aria-label="Priority"></td>` : ''}
        <td><button class="del" data-del="${i}" aria-label="Remove process">✕</button></td></tr>`).join('')}</tbody>`;
      $$('#ptable input').forEach((inp) => { inp.oninput = () => { const p = procs[+inp.dataset.i]; p[inp.dataset.k] = inp.dataset.k === 'id' ? inp.value : Math.max(0, Math.floor(+inp.value || 0)); solve(false); }; });
      $$('#ptable [data-del]').forEach((b) => { b.onclick = () => { if (procs.length > 1) { procs.splice(+b.dataset.del, 1); drawTable(); solve(); } }; });
    };
    const solve = (arg) => {
      const anim = isAnim(arg);
      $('#algoDesc').textContent = OS.CPU_ALGOS[algo].full + (OS.CPU_ALGOS[algo].pre ? ', preemptive' : ', non-preemptive');
      $('#qRow').classList.toggle('hidden', algo !== 'rr');
      const valid = procs.filter((p) => p.bt > 0);
      const out = $('#out');
      if (!valid.length) { out.innerHTML = '<p>Add at least one process with a burst time above 0.</p>'; return; }
      const res = OS.cpu(valid, algo, q);
      out.innerHTML = `<div class="out-head"><h3>${OS.CPU_ALGOS[algo].full}${algo === 'rr' ? `, quantum ${q}` : ''}</h3></div>` + cpuWalkHTML(res, valid, algo) + `<details class="expl"><summary>See the whole answer at once</summary><div class="btn-row" style="margin-top:0"><button class="btn ghost" id="replay">Replay animation</button></div>${cpuResultHTML(res, valid, algo)}</details>`;
      out.classList.toggle('hidden', practice);
      finishRender(out, anim);
      $('#replay').onclick = () => solve();
    };
    bindSeg(main, 'algo', (v) => { algo = v; drawTable(); solve(); });
    $('#quantum').oninput = (e) => { q = Math.max(1, +e.target.value || 1); solve(false); };
    $('#addP').onclick = () => { procs.push({ id: 'P' + (procs.length + 1), at: 0, bt: 1, pr: 1 }); drawTable(true); solve(); };
    $('#ex0').onclick = () => { procs = MOD_PROCS('zero'); drawTable(); solve(); };
    $('#ex1').onclick = () => { procs = MOD_PROCS('arr'); drawTable(); solve(); };
    $('#practiceBtn').onclick = () => {
      procs = OS.randomProcs(); if (algo === 'rr') { q = OS.ri(2, 4); $('#quantum').value = q; }
      practice = true; $('#pbox').classList.remove('hidden'); $('#pfb').textContent = ''; $('#pcheck').disabled = false; $$('#pbox input').forEach((i) => { i.value = ''; });
      drawTable(); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    wirePractice(() => { const r = OS.cpu(procs, algo, q); return [['wt', 'Average waiting time', r.avgWT], ['tat', 'Average turnaround time', r.avgTAT]]; },
      () => { practice = false; solve(); $('#out').scrollIntoView({ behavior: 'smooth' }); },
      () => { practice = false; $('#pbox').classList.add('hidden'); solve(); });
    drawTable(); solve();
  };

  /* ---------- Memory solver ---------- */
  const pageMem = () => {
    let mode = 'fixed'; let strat = 'first'; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 3 solver</div><h1>Memory partitions</h1>
      <p class="lead">Fixed partitions (MFT) or variable partitions (MVT). Jobs are taken in strict first-come order, as in the module.</p>${symbolsHTML('mem', false)}
      <div class="card">
        ${seg('mode', [['fixed', 'Fixed partitions (MFT)'], ['mvt', 'Variable partitions (MVT)']], mode)}
        <label class="f">Placement</label>${seg('strat', [['first', 'First-fit'], ['best', 'Best-fit'], ['worst', 'Worst-fit']], strat)}
        <div id="fixedIn"><div class="form-row">
            <div><label class="f" for="osz">OS size in K (for the picture)</label><input type="number" id="osz" value="10"></div>
            <div><label class="f" for="parts">Partition sizes in K, top to bottom</label><input type="text" id="parts" value="8, 6, 4, 4"></div>
            <div><label class="f" for="jobs">Job sizes in K, in queue order</label><input type="text" id="jobs" value="4, 6, 6, 2"></div></div></div>
        <div id="mvtIn" class="hidden">
          <div class="form-row">
            <div><label class="f" for="mtot">Total memory (K)</label><input type="number" id="mtot" value="256"></div>
            <div><label class="f" for="mos">OS size (K)</label><input type="number" id="mos" value="40"></div>
            <div><label class="f" for="mcomp">Compaction</label><select id="mcomp"><option value="0">Off (MVT)</option><option value="1">On (MRVT)</option></select></div></div>
          <label class="f" for="mjobs">Jobs, one per line: <code>memory, run time</code>, with an optional third value for arrival</label>
          <textarea id="mjobs" rows="5">60, 10\n100, 5\n30, 20\n70, 8\n50, 15</textarea></div>
        <div class="btn-row"><button class="btn" id="mex">Load the module example</button><button class="btn primary" id="mprac">Practice a random problem</button></div>
      </div>
      <div id="pholder"></div>
      <div class="card solver-out" id="out"></div>`;
    const parseJobs = () => $('#mjobs').value.split('\n').map((l) => nums(l)).filter((a) => a.length >= 2).map(([mem, run, at]) => ({ mem, run, at: at || 0 }));
    const runMVT = () => OS.mvt(+$('#mtot').value, +$('#mos').value, parseJobs(), strat, $('#mcomp').value === '1');
    const solve = (arg) => {
      const anim = isAnim(arg);
      $('#fixedIn').classList.toggle('hidden', mode !== 'fixed'); $('#mvtIn').classList.toggle('hidden', mode !== 'mvt');
      let html;
      if (mode === 'fixed') {
        const parts = nums($('#parts').value).filter((x) => x > 0); const jobs = nums($('#jobs').value).filter((x) => x > 0);
        html = !parts.length || !jobs.length ? '<p>Enter partition sizes and job sizes.</p>' : `<h3 style="margin-top:0">Solution</h3>` + fixedHTML(OS.fixed(parts, jobs, strat), +$('#osz').value || 0);
      } else {
        html = !parseJobs().length ? '<p>Enter at least one job.</p>' : `<h3 style="margin-top:0">Solution</h3>` + mvtHTML(runMVT(), +$('#mtot').value);
      }
      const out = $('#out');
      out.innerHTML = html + `<p class="small muted">Internal fragmentation adds up (partition − job) for occupied partitions. External fragmentation adds up the free partitions while a job waits. Utilisation = jobs inside ÷ total user memory × 100.</p>`;
      out.classList.toggle('hidden', practice);
      finishRender(out, anim);
    };
    const startPractice = () => {
      $('#pholder').innerHTML = mode === 'fixed' ? practiceBox([['if', 'Internal fragmentation (K)'], ['ef', 'External fragmentation (K)'], ['ut', 'Utilisation (%)']]) : practiceBox([['last', 'Time the last job finishes']]);
      wirePractice(() => {
        if (mode === 'fixed') { const r = OS.fixed(nums($('#parts').value), nums($('#jobs').value), strat); return [['if', 'Internal fragmentation', r.IF], ['ef', 'External fragmentation', r.EF], ['ut', 'Utilisation', r.util]]; }
        return [['last', 'Last finish', runMVT().last]];
      }, () => { practice = false; solve(); $('#out').scrollIntoView({ behavior: 'smooth' }); },
      () => { practice = false; $('#pholder').innerHTML = ''; solve(); });
      $('#pbox').classList.remove('hidden');
    };
    bindSeg(main, 'mode', (v) => { mode = v; practice = false; $('#pholder').innerHTML = ''; solve(); });
    bindSeg(main, 'strat', (v) => { strat = v; solve(); });
    $$('#fixedIn input, #mvtIn input, #mvtIn textarea').forEach((i) => { i.oninput = solve; });
    $('#mcomp').onchange = () => solve();
    $('#mex').onclick = () => {
      if (mode === 'fixed') { $('#osz').value = 10; $('#parts').value = '8, 6, 4, 4'; $('#jobs').value = '4, 6, 6, 2'; }
      else { $('#mtot').value = 256; $('#mos').value = 40; $('#mjobs').value = '60, 10\n100, 5\n30, 20\n70, 8\n50, 15'; }
      solve();
    };
    $('#mprac').onclick = () => {
      if (mode === 'fixed') {
        $('#parts').value = Array.from({ length: OS.ri(3, 5) }, () => OS.ri(2, 10)).join(', ');
        $('#jobs').value = Array.from({ length: OS.ri(3, 5) }, () => OS.ri(1, 9)).join(', ');
      } else {
        $('#mtot').value = 256; $('#mos').value = 40;
        $('#mjobs').value = Array.from({ length: OS.ri(4, 6) }, () => `${OS.ri(2, 11) * 10}, ${OS.ri(2, 20)}`).join('\n');
      }
      practice = true; startPractice(); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    solve();
  };

  /* ---------- Paging solver ---------- */
  const pagePaging = () => {
    let mode = 'paging'; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 3 solver</div><h1>Paging and segmentation</h1>
      <p class="lead">Translate logical addresses to physical ones, count pages, and check segment limits.</p>${symbolsHTML('paging', false)}
      <div class="card">
        ${seg('pm', [['paging', 'Paging address'], ['pages', 'Pages needed'], ['seg', 'Segmentation']], mode)}
        <div id="in-paging"><div class="form-row">
          <div><label class="f" for="psz">Page / frame size</label><input type="number" id="psz" value="4"></div>
          <div><label class="f" for="pmem">Physical memory size</label><input type="number" id="pmem" value="32"></div>
          <div><label class="f" for="ptab">Page table: frame for page 0, 1, 2 …</label><input type="text" id="ptab" value="5, 6, 1, 2"></div>
          <div><label class="f" for="pla">Logical address</label><input type="number" id="pla" value="5"></div></div></div>
        <div id="in-pages" class="hidden"><div class="form-row">
          <div><label class="f" for="nps">Process size (bytes)</label><input type="number" id="nps" value="72766"></div>
          <div><label class="f" for="npg">Page size (bytes)</label><input type="number" id="npg" value="2048"></div></div></div>
        <div id="in-seg" class="hidden">
          <label class="f" for="stab">Segment table, one line per segment: <code>limit, base</code></label>
          <textarea id="stab" rows="5">1000, 1400\n400, 6300\n400, 4300\n1100, 3200\n1000, 4700</textarea>
          <div class="form-row"><div><label class="f" for="ss">Segment number</label><input type="number" id="ss" value="3"></div><div><label class="f" for="sd">Offset (byte)</label><input type="number" id="sd" value="852"></div></div></div>
        <div class="btn-row"><button class="btn primary" id="pprac">Practice a random problem</button></div>
      </div>
      <div id="pholder"></div>
      <div class="card solver-out" id="out"></div>`;
    const segTable = () => $('#stab').value.split('\n').map((l) => nums(l)).filter((a) => a.length >= 2).map(([limit, base]) => ({ limit, base }));
    const solve = (arg) => {
      const anim = isAnim(arg);
      ['paging', 'pages', 'seg'].forEach((k) => $('#in-' + k).classList.toggle('hidden', k !== mode));
      let html = '';
      if (mode === 'paging') {
        const ps = +$('#psz').value; const tab = nums($('#ptab').value);
        if (ps > 0 && tab.length) html = pagingHTML(OS.paging(ps, tab, Math.max(0, +$('#pla').value || 0), +$('#pmem').value || 0));
      } else if (mode === 'pages') {
        const r = OS.pagesNeeded(+$('#nps').value, +$('#npg').value);
        html = `<ol class="steps"><li>${$('#nps').value} ÷ ${$('#npg').value} = <b>${r.full}</b> full pages with <b>${r.rest}</b> bytes left over.</li>
          <li>The leftover needs one more page, so the process needs <b>${r.pages} pages</b>.</li>
          <li>Internal fragmentation = page size − leftover = ${$('#npg').value} − ${r.rest} = <b>${r.IF} bytes</b>${r.rest ? '' : ' (it fits exactly)'}.</li></ol>
          <div class="result-big"><div class="stat"><span>Pages needed</span><b>${r.pages}</b></div><div class="stat"><span>Internal fragmentation</span><b>${r.IF} bytes</b></div></div>`;
      } else {
        const tab = segTable(); const s = +$('#ss').value; const d = +$('#sd').value; const r = OS.segment(tab, s, d);
        html = table(['Segment', 'Limit', 'Base'], tab.map((x, i) => [i, x.limit, x.base]));
        if (r.error) html += `<p class="feedback no">${r.error}</p>`;
        else if (r.trap) html += `<ol class="steps"><li>Segment ${s}: limit ${r.limit}, base ${r.base}.</li><li>Is the offset ${d} smaller than the limit ${r.limit}? <b>No</b>.</li><li>So this is an addressing error: <b>trap to the OS</b>.</li></ol><div class="result-big"><div class="stat"><span>Result</span><b>TRAP</b></div></div>`;
        else html += `<ol class="steps"><li>Segment ${s}: limit ${r.limit}, base ${r.base}.</li><li>Is the offset ${d} smaller than the limit ${r.limit}? <b>Yes</b>.</li><li>Physical = base + offset = ${r.base} + ${d} = <b>${r.physical}</b>.</li></ol><div class="result-big"><div class="stat"><span>Physical address</span><b>${r.physical}</b></div></div>`;
      }
      const out = $('#out');
      out.innerHTML = `<h3 style="margin-top:0">Solution</h3>${html}`;
      out.classList.toggle('hidden', practice);
      finishRender(out, anim);
    };
    const answers = () => {
      if (mode === 'paging') return [['a', 'Physical address', OS.paging(+$('#psz').value, nums($('#ptab').value), +$('#pla').value, +$('#pmem').value).physical]];
      if (mode === 'pages') { const r = OS.pagesNeeded(+$('#nps').value, +$('#npg').value); return [['a', 'Pages', r.pages], ['b', 'Internal fragmentation', r.IF]]; }
      const r = OS.segment(segTable(), +$('#ss').value, +$('#sd').value); return [['a', 'Physical address', r.trap ? -1 : r.physical]];
    };
    const labels = { paging: [['a', 'Physical address']], pages: [['a', 'Pages needed'], ['b', 'Internal fragmentation (bytes)']], seg: [['a', 'Physical address (type -1 if it traps)']] };
    bindSeg(main, 'pm', (v) => { mode = v; practice = false; $('#pholder').innerHTML = ''; solve(); });
    $$('#in-paging input, #in-pages input, #in-seg input, #in-seg textarea').forEach((i) => { i.oninput = solve; });
    $('#pprac').onclick = () => {
      if (mode === 'paging') {
        const ps = [2, 4, 8, 16][OS.ri(0, 3)]; const np = OS.ri(3, 6); const nf = np + OS.ri(2, 6);
        $('#psz').value = ps; $('#pmem').value = nf * ps; $('#ptab').value = shuffle(Array.from({ length: nf }, (_, i) => i)).slice(0, np).join(', '); $('#pla').value = OS.ri(0, np * ps - 1);
      } else if (mode === 'pages') {
        const ps = [512, 1024, 2048, 4096][OS.ri(0, 3)]; $('#npg').value = ps; $('#nps').value = OS.ri(ps * 3, ps * 40);
      } else {
        let base = OS.ri(10, 30) * 100;
        const rows = Array.from({ length: OS.ri(3, 5) }, () => { const l = OS.ri(2, 15) * 100; const r = `${l}, ${base}`; base += l + OS.ri(0, 10) * 100; return r; });
        $('#stab').value = shuffle(rows).join('\n');
        const tab = segTable(); const s = OS.ri(0, tab.length - 1); $('#ss').value = s;
        $('#sd').value = Math.random() < 0.25 ? tab[s].limit + OS.ri(1, 300) : OS.ri(0, tab[s].limit - 1);
      }
      practice = true; $('#pholder').innerHTML = practiceBox(labels[mode]);
      wirePractice(answers, () => { practice = false; solve(); $('#out').scrollIntoView({ behavior: 'smooth' }); }, () => { practice = false; $('#pholder').innerHTML = ''; solve(); });
      $('#pbox').classList.remove('hidden'); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    solve();
  };

  /* ---------- Page replacement solver ---------- */
  const pagePage = () => {
    let algo = 'fifo'; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 4 solver</div><h1>Page replacement</h1>
      <p class="lead">Enter a reference string and the number of frames, then play it one reference at a time.</p>${symbolsHTML('page', false)}
      <div class="card">
        ${seg('pa', [['fifo', 'FIFO'], ['opt', 'Optimal'], ['lru', 'LRU'], ['all', 'Compare all three']], algo)}
        <div class="form-row">
          <div style="grid-column:1/-1"><label class="f" for="refs">Reference string</label><input type="text" id="refs" value="${MOD_REFS.join(', ')}"></div>
          <div><label class="f" for="nf">Number of frames</label><input type="number" id="nf" min="1" max="10" value="3"></div></div>
        <div class="btn-row"><button class="btn" id="rex">Load the module example</button><button class="btn" id="bex">Show Belady's anomaly</button><button class="btn primary" id="rprac">Practice a random problem</button></div>
      </div>
      <div id="pholder"></div>
      <div class="card solver-out" id="out"></div>`;
    const names = { fifo: 'FIFO', opt: 'Optimal', lru: 'LRU' };
    const solve = (arg) => {
      const anim = isAnim(arg);
      const refs = nums($('#refs').value); const nf = Math.min(10, Math.max(1, +$('#nf').value || 1));
      const out = $('#out');
      if (!refs.length) { out.innerHTML = '<p>Enter a reference string.</p>'; return; }
      let html;
      if (algo === 'all') {
        const rs = ['fifo', 'opt', 'lru'].map((a) => [a, OS.pageReplace(refs, nf, a)]);
        html = `<h3 style="margin-top:0">Comparison with ${nf} frames</h3>${table(['Algorithm', 'Page faults', 'Hits'], rs.map(([a, r]) => [names[a], `<b>${r.faults}</b>`, r.hits]))}
          ${rs.map(([a, r]) => `<h4>${names[a]}: ${r.faults} faults</h4>${frameGrid(r, nf)}`).join('')}
          <h4>FIFO with 1 to 7 frames</h4>${beladyHTML(refs, 7)}`;
      } else {
        html = `<h3 style="margin-top:0">${names[algo]} with ${nf} frames</h3>${pageHTML(OS.pageReplace(refs, nf, algo), nf, { openLog: false })}`;
      }
      out.innerHTML = html;
      out.classList.toggle('hidden', practice);
      finishRender(out, anim);
    };
    bindSeg(main, 'pa', (v) => { algo = v; solve(); });
    $('#refs').oninput = solve; $('#nf').oninput = solve;
    $('#rex').onclick = () => { $('#refs').value = MOD_REFS.join(', '); $('#nf').value = 3; solve(); };
    $('#bex').onclick = () => { $('#refs').value = '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5'; $('#nf').value = 4; algo = 'all'; setSeg('pa', 'all'); solve(); };
    $('#rprac').onclick = () => {
      if (algo === 'all') { algo = 'fifo'; setSeg('pa', 'fifo'); }
      $('#refs').value = OS.randomRefs().join(', '); $('#nf').value = OS.ri(3, 4);
      practice = true; $('#pholder').innerHTML = practiceBox([['f', 'Number of page faults']]);
      wirePractice(() => [['f', 'Page faults', OS.pageReplace(nums($('#refs').value), +$('#nf').value, algo).faults]],
        () => { practice = false; solve(); $('#out').scrollIntoView({ behavior: 'smooth' }); }, () => { practice = false; $('#pholder').innerHTML = ''; solve(); });
      $('#pbox').classList.remove('hidden'); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    solve();
  };

  /* ---------- Disk solver ---------- */
  const pageDisk = () => {
    let algo = 'fcfs'; let dir = 'up'; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 5 solver</div><h1>Disk scheduling</h1>
      <p class="lead">Enter the head position and the request queue, then watch the head move.</p>${symbolsHTML('disk', false)}
      <div class="card">
        ${seg('da', Object.entries(OS.DISK_ALGOS).concat([['all', 'Compare all']]), algo)}
        <label class="f">Starting direction (used by SCAN, C-SCAN, LOOK and C-LOOK)</label>${seg('dd', [['up', 'Toward higher tracks'], ['down', 'Toward track 0']], dir)}
        <div class="form-row">
          <div><label class="f" for="dh">Head starts at</label><input type="number" id="dh" value="53"></div>
          <div><label class="f" for="dm">Last track number</label><input type="number" id="dm" value="199"></div>
          <div style="grid-column:1/-1"><label class="f" for="dq">Request queue</label><input type="text" id="dq" value="${MOD_DISK.join(', ')}"></div></div>
        <div class="btn-row"><button class="btn" id="dex">Load the module example</button><button class="btn primary" id="dprac">Practice a random problem</button></div>
        <p class="small muted">C-SCAN and C-LOOK count the jump back in the total, as the module does.</p>
      </div>
      <div id="pholder"></div>
      <div class="card solver-out" id="out"></div>`;
    const solve = (arg) => {
      const anim = isAnim(arg);
      const head = +$('#dh').value || 0; const max = +$('#dm').value || 199; const q = nums($('#dq').value).filter((x) => x >= 0 && x <= max);
      const out = $('#out');
      if (!q.length) { out.innerHTML = '<p>Enter at least one request between 0 and the last track.</p>'; return; }
      let html;
      if (algo === 'all') {
        const rs = Object.keys(OS.DISK_ALGOS).map((a) => [a, OS.disk(head, q, max, a, dir)]);
        const best = Math.min(...rs.map(([, r]) => r.total));
        html = `<h3 style="margin-top:0">Comparison: head at ${head}, moving ${dir === 'up' ? 'up' : 'toward 0'}</h3>${table(['Algorithm', 'Order served', 'Total head movement'], rs.map(([a, r]) => [`<b>${OS.DISK_ALGOS[a]}</b>`, r.path.join(', '), r.total === best ? `<b>${r.total}</b> <span class="tag ok">lowest</span>` : r.total]))}`;
      } else {
        const r = OS.disk(head, q, max, algo, dir);
        html = `<h3 style="margin-top:0">${OS.DISK_ALGOS[algo]}${['scan', 'cscan', 'look', 'clook'].includes(algo) ? `, moving ${dir === 'up' ? 'toward higher tracks' : 'toward track 0'}` : ''}</h3>${diskHTML(head, r, max)}<div class="result-big"><div class="stat"><span>Total head movement</span><b>${r.total} tracks</b></div></div>`;
      }
      out.innerHTML = html;
      out.classList.toggle('hidden', practice);
      finishRender(out, anim);
    };
    bindSeg(main, 'da', (v) => { algo = v; solve(); });
    bindSeg(main, 'dd', (v) => { dir = v; solve(); });
    ['#dh', '#dm', '#dq'].forEach((s) => { $(s).oninput = solve; });
    $('#dex').onclick = () => { $('#dh').value = 53; $('#dm').value = 199; $('#dq').value = MOD_DISK.join(', '); solve(); };
    $('#dprac').onclick = () => {
      if (algo === 'all') { algo = 'sstf'; setSeg('da', 'sstf'); }
      const r = OS.randomDisk(); $('#dh').value = r.head; $('#dm').value = r.max; $('#dq').value = r.reqs.join(', ');
      practice = true; $('#pholder').innerHTML = practiceBox([['t', 'Total head movement']]);
      wirePractice(() => [['t', 'Total head movement', OS.disk(+$('#dh').value, nums($('#dq').value), +$('#dm').value, algo, dir).total]],
        () => { practice = false; solve(); $('#out').scrollIntoView({ behavior: 'smooth' }); }, () => { practice = false; $('#pholder').innerHTML = ''; solve(); });
      $('#pbox').classList.remove('hidden'); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    solve();
  };

  /* ---------------- Flashcards ---------------- */
  const pageFlash = (params) => {
    let mod = params.get('m') ? +params.get('m') : 0;
    let reverse = false; let deck = []; let pos = 0; let flipped = false; let busy = false;
    const keyOf = (c) => `${c.m}:${c.t}`;
    const box = (c) => (S.flash[keyOf(c)] || 0);
    const build = () => { deck = shuffle(window.FLASHCARDS.filter((c) => !mod || c.m === mod)).sort((a, b) => box(a) - box(b)); pos = 0; flipped = false; };
    const draw = () => {
      const cards = window.FLASHCARDS.filter((c) => !mod || c.m === mod);
      const mastered = cards.filter((c) => box(c) >= 2).length;
      const c = deck[pos];
      document.body.style.setProperty('--mc', c ? modColor(c.m) : 'var(--accent)');
      main.innerHTML = `
        <div class="eyebrow">Practice</div><h1>Flashcards</h1>
        ${seg('fm', [['0', 'All']].concat(MODS.map((m) => [String(m.id), 'M' + m.id])), String(mod))}
        <div class="q-meta"><span>Card ${Math.min(pos + 1, deck.length)} of ${deck.length}</span><span>Mastered ${mastered} of ${cards.length}</span></div>
        <div class="bar"><i style="width:${cards.length ? (mastered / cards.length) * 100 : 0}%"></i></div>
        ${c ? `<div class="flash-stage enter" id="stage"><div class="flashcard ${flipped ? 'flipped' : ''}" id="card" role="button" tabindex="0" aria-label="Flip card">
          <div class="flash-face"><div class="small muted">Module ${c.m}. ${reverse ? 'Which term is this?' : 'What does this mean?'}</div><div class="${reverse ? 'a' : 'q'}" style="margin-top:12px">${esc(reverse ? c.d : c.t)}</div><div class="hint">Tap to flip. Swipe right if you knew it, left if not.</div></div>
          <div class="flash-face back"><div class="small muted">Answer</div><div class="${reverse ? 'q' : 'a'}" style="margin-top:12px">${esc(reverse ? c.t : c.d)}</div></div>
        </div></div>
        <div class="btn-row" style="justify-content:center">
          <button class="btn bad" id="again">Didn't know <span class="kbd-hint">1</span></button>
          <button class="btn good" id="knew">Knew it <span class="kbd-hint">2</span></button></div>`
    : `<div class="card" style="margin-top:16px;text-align:center"><h3>Deck finished</h3><p>Cards you missed come first next round.</p><button class="btn primary" id="again2">Go again</button></div>`}
        <div class="btn-row"><label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="rev" ${reverse ? 'checked' : ''}> Show the definition first (harder)</label>
          <button class="btn ghost" id="resetF">Reset card progress</button></div>`;
      bindSeg(main, 'fm', (v) => { mod = +v; build(); draw(); });
      const card = $('#card');
      if (card) {
        const flip = () => { flipped = !flipped; card.classList.toggle('flipped', flipped); };
        card.onclick = flip;
        card.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
        const grade = (ok) => {
          if (busy) return; busy = true;
          S.flash[keyOf(c)] = ok ? Math.min(5, box(c) + 1) : 0; store.save();
          if (ok) addXP(2, $('#knew'));
          const stage = $('#stage'); stage.classList.remove('enter'); stage.classList.add(ok ? 'leave-right' : 'leave-left');
          setTimeout(() => { busy = false; pos++; flipped = false; draw(); }, FX.reduce() ? 0 : 260);
        };
        $('#again').onclick = () => grade(false); $('#knew').onclick = () => grade(true);
        FX.swipe(card, () => grade(false), () => grade(true));
        document.onkeydown = (e) => {
          if (!location.hash.startsWith('#/flash') || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
          if (e.key === ' ') { e.preventDefault(); flip(); } else if (e.key === '1') grade(false); else if (e.key === '2') grade(true);
        };
      } else {
        $('#again2').onclick = () => { build(); draw(); };
        if (cards.length && mastered === cards.length) FX.confetti();
      }
      $('#rev').onchange = (e) => { reverse = e.target.checked; flipped = false; draw(); };
      $('#resetF').onclick = () => { if (confirm('Reset flashcard progress?')) { S.flash = {}; store.save(); build(); draw(); } };
    };
    build(); draw();
  };

  /* ---------------- Question pool ---------------- */
  const fromBank = () => window.QUIZ.map((x, i) => {
    const base = { id: 'q' + i, m: x.m, q: x.q, why: x.why };
    if (x.o) return Object.assign(base, { kind: 'mc', o: x.o, a: x.a });
    if ('tf' in x) return Object.assign(base, { kind: 'mc', o: ['True', 'False'], a: x.tf ? 0 : 1, noShuffle: true });
    return Object.assign(base, { kind: 'id', ans: x.id });
  });
  const fromCards = () => {
    const cards = window.FLASHCARDS.filter((c) => !/^\d/.test(c.t));
    return cards.map((c) => {
      const others = shuffle(cards.filter((o) => o.m === c.m && o.t !== c.t)).slice(0, 3).map((o) => o.t);
      return { id: 'f:' + c.m + ':' + c.t, m: c.m, kind: 'mc', q: `Which term matches this description?<br><i>"${esc(c.d)}"</i>`, o: [c.t].concat(others), a: 0, why: `<b>${esc(c.t)}</b>: ${esc(c.d)}`, html: true };
    });
  };
  const procTable = (procs, pr) => table(['Process', 'Arrival', 'Burst'].concat(pr ? ['Priority'] : []), procs.map((p) => [p.id, p.at, p.bt].concat(pr ? [p.pr] : [])));
  const makeProblem = (kind) => {
    const id = 'gen:' + Date.now() + ':' + Math.random();
    if (kind === 'cpu') {
      const algos = Object.keys(OS.CPU_ALGOS); const algo = algos[OS.ri(0, algos.length - 1)];
      const procs = OS.randomProcs(4); const q = OS.ri(2, 4);
      const r = OS.cpu(procs, algo, q); const ask = Math.random() < 0.5 ? 'wt' : 'tat';
      return { id, m: 2, kind: 'num', html: true, q: `Using <b>${OS.CPU_ALGOS[algo].full}</b>${algo === 'rr' ? ` with quantum <b>${q}</b>` : ''}, what is the <b>average ${ask === 'wt' ? 'waiting' : 'turnaround'} time</b>?${procTable(procs, OS.CPU_ALGOS[algo].usesPr)}<span class="small muted">Lower priority number = higher priority. You can type a fraction like 23/4.</span>`, num: ask === 'wt' ? r.avgWT : r.avgTAT, why: cpuResultHTML(r, procs, algo) };
    }
    if (kind === 'page') {
      const algo = ['fifo', 'opt', 'lru'][OS.ri(0, 2)]; const refs = OS.randomRefs(12); const nf = 3;
      const r = OS.pageReplace(refs, nf, algo);
      return { id, m: 4, kind: 'num', html: true, q: `With <b>${nf} frames</b> and <b>${{ fifo: 'FIFO', opt: 'Optimal', lru: 'LRU' }[algo]}</b> page replacement, how many <b>page faults</b> occur for this reference string?<br><b class="mono">${refs.join(', ')}</b>`, num: r.faults, why: `${frameGrid(r, nf)}<p><b>${r.faults}</b> page faults.</p>` };
    }
    if (kind === 'disk') {
      const algos = Object.keys(OS.DISK_ALGOS); const algo = algos[OS.ri(0, algos.length - 1)]; const d = OS.randomDisk(); const dir = Math.random() < 0.5 ? 'up' : 'down';
      const r = OS.disk(d.head, d.reqs, d.max, algo, dir);
      return { id, m: 5, kind: 'num', html: true, q: `Disk with tracks 0 to ${d.max}. The head is at <b>${d.head}</b>${['scan', 'cscan', 'look', 'clook'].includes(algo) ? `, moving <b>${dir === 'up' ? 'toward higher tracks' : 'toward track 0'}</b>` : ''}. Queue: <b class="mono">${d.reqs.join(', ')}</b>. Using <b>${OS.DISK_ALGOS[algo]}</b>, what is the <b>total head movement</b>?`, num: r.total, why: `${diskSVG(r, d.max)}<p>Order: ${r.path.join(', ')}. Total = <b>${r.total}</b> tracks.</p>` };
    }
    if (kind === 'paging') {
      const ps = [4, 8, 16][OS.ri(0, 2)]; const np = 4; const frames = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, np); const la = OS.ri(0, np * ps - 1);
      const r = OS.paging(ps, frames, la, 8 * ps);
      return { id, m: 3, kind: 'num', html: true, q: `Page size = <b>${ps}</b>. Page table: ${frames.map((f, i) => `page ${i} → frame ${f}`).join(', ')}. What is the <b>physical address</b> of logical address <b>${la}</b>?`, num: r.physical, why: pagingHTML(r) };
    }
    const parts = Array.from({ length: 4 }, () => OS.ri(3, 10)); const jobs = Array.from({ length: 4 }, () => OS.ri(1, 8)); const strat = Math.random() < 0.5 ? 'first' : 'best';
    const r = OS.fixed(parts, jobs, strat);
    return { id, m: 3, kind: 'num', html: true, q: `Fixed partitions, top to bottom: <b>${parts.map((p) => p + 'K').join(', ')}</b>. Jobs in arrival order: <b>${jobs.map((j) => j + 'K').join(', ')}</b>. Using <b>${strat === 'first' ? 'first-fit' : 'best-fit'}</b>, what is the total <b>internal fragmentation</b> in K?`, num: r.IF, why: fixedHTML(r, 0) };
  };

  /* ---------------- Quiz engine ---------------- */
  const pageQuizSetup = (params) => {
    const pre = params.get('m');
    const sel = new Set(pre ? [+pre] : MODS.map((m) => m.id));
    let count = '15'; let terms = true; let probs = true;
    const draw = () => {
      main.innerHTML = `<div class="eyebrow">Practice</div><h1>Quiz</h1><p class="lead">You get feedback and an explanation after every question.</p>
        <div class="card">
          <label class="f">Modules</label>
          <div class="seg" id="msel">${MODS.map((m) => `<button type="button" data-v="${m.id}" class="${sel.has(m.id) ? 'on' : ''}">M${m.id} ${esc(m.short)}</button>`).join('')}</div>
          <label class="f">Number of questions</label>${seg('cnt', [['10', '10'], ['15', '15'], ['25', '25'], ['50', '50'], ['all', 'All']], count)}
          <label class="small" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="terms" ${terms ? 'checked' : ''}> Include "which term is this?" questions</label>
          <label class="small" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="probs" ${probs ? 'checked' : ''}> Include computation problems (Modules 2 to 5)</label>
          <div class="btn-row"><button class="btn primary" id="go">Start the quiz</button></div>
        </div>`;
      $$('#msel button').forEach((b) => { b.onclick = () => { const v = +b.dataset.v; if (sel.has(v)) { if (sel.size > 1) sel.delete(v); } else sel.add(v); draw(); }; });
      bindSeg(main, 'cnt', (v) => { count = v; });
      $('#terms').onchange = (e) => { terms = e.target.checked; };
      $('#probs').onchange = (e) => { probs = e.target.checked; };
      $('#go').onclick = () => {
        let pool = fromBank().filter((q) => sel.has(q.m));
        if (terms) pool = pool.concat(shuffle(fromCards().filter((q) => sel.has(q.m))).slice(0, Math.ceil(pool.length / 2)));
        pool = shuffle(pool);
        let qs = pool.slice(0, count === 'all' ? pool.length : +count);
        if (probs) {
          const kinds = [[2, 'cpu'], [3, 'paging'], [3, 'fixed'], [4, 'page'], [5, 'disk']].filter(([m]) => sel.has(m));
          if (kinds.length) {
            const k = Math.max(1, Math.round(qs.length / 5));
            qs = shuffle(qs.slice(0, qs.length - k).concat(Array.from({ length: k }, (_, i) => makeProblem(kinds[i % kinds.length][1]))));
          }
        }
        runQuiz(qs, { title: 'Quiz', instant: true });
      };
    };
    draw();
  };

  const prepQuestion = (q) => {
    if (q.kind === 'mc' && !q.noShuffle) { const order = shuffle(q.o.map((_, i) => i)); return Object.assign({}, q, { o: order.map((i) => q.o[i]), a: order.indexOf(q.a) }); }
    return Object.assign({}, q);
  };
  const isRight = (q, resp) => {
    if (resp === undefined || resp === null || resp === '') return false;
    if (q.kind === 'mc') return resp === q.a;
    if (q.kind === 'num') return close(parseNum(resp), q.num);
    const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
    return q.ans.some((a) => norm(a) === norm(resp));
  };
  const correctText = (q) => (q.kind === 'mc' ? esc(q.o[q.a]) : q.kind === 'num' ? fmt(q.num) : esc(q.ans[0]));
  const whyHTML = (q) => (q.html || q.kind === 'num' ? q.why : esc(q.why));
  const ring = (pct) => {
    const r = 54; const c = 2 * Math.PI * r;
    const col = pct >= 75 ? 'var(--good)' : pct >= 50 ? 'var(--m4)' : 'var(--bad)';
    return `<svg class="ring" viewBox="0 0 132 132" aria-hidden="true"><circle class="bg" cx="66" cy="66" r="${r}"/><circle class="fg" id="ringFg" cx="66" cy="66" r="${r}" stroke="${col}" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-to="${c * (1 - pct / 100)}"/><text x="66" y="75" text-anchor="middle" data-count>${pct}%</text></svg>`;
  };

  const runQuiz = (questions, opts) => {
    const qs = questions.map(prepQuestion);
    const resp = new Array(qs.length).fill(undefined);
    const checked = new Array(qs.length).fill(false);
    let i = 0; let timer = null; let left = opts.seconds || 0; let combo = 0;
    const finish = () => {
      if (timer) clearInterval(timer);
      document.onkeydown = null;
      qs.forEach((q, k) => { if (!checked[k]) record(q, isRight(q, resp[k])); });
      const right = qs.filter((q, k) => isRight(q, resp[k])).length;
      const pct = Math.round((right / qs.length) * 100);
      if (!opts.instant) addXP(right * 10);
      const byMod = MODS.map((m) => { const mine = qs.map((q, k) => [q, k]).filter(([q]) => q.m === m.id); return [m, mine.length, mine.filter(([q, k]) => isRight(q, resp[k])).length]; }).filter(([, n]) => n);
      main.innerHTML = `<div class="eyebrow">${esc(opts.title)} results</div><h1>You scored ${right} out of ${qs.length}</h1>
        <div class="card"><div class="score-wrap">${ring(pct)}<div style="flex:1 1 220px"><p style="font-size:1.05rem">${pct >= 85 ? 'Excellent. You are ready for these topics.' : pct >= 75 ? 'Good. Review the questions you missed below.' : 'Keep going. Reread the lessons for your weakest modules, then redo your mistakes.'}</p>
        <div class="btn-row"><a class="btn primary" href="#/mistakes">Redo my mistakes (${S.mistakes.length})</a><a class="btn" href="#/quiz">New quiz</a></div></div></div>
        ${table(['Module', 'Score', ''], byMod.map(([m, n, r]) => [`<span style="color:${modColor(m.id)};font-weight:700">M${m.id}</span> ${esc(m.short)}`, `${r}/${n}`, `<div class="bar" style="min-width:90px"><i style="width:${(r / n) * 100}%;background:${r / n >= 0.75 ? 'var(--good)' : 'var(--bad)'}"></i></div>`]))}</div>
        <h2>Review</h2>${qs.map((q, k) => {
          const ok = isRight(q, resp[k]);
          return `<details class="expl" ${ok ? '' : 'open'}><summary><span style="color:${ok ? 'var(--good)' : 'var(--bad)'}">${ok ? '✓' : '✗'}</span> Question ${k + 1}, Module ${q.m}</summary><div class="q-text">${q.html ? q.q : esc(q.q)}</div>
            <p>Your answer: <b>${resp[k] === undefined || resp[k] === '' ? 'none' : q.kind === 'mc' ? esc(q.o[resp[k]]) : esc(resp[k])}</b>. Correct answer: <b>${correctText(q)}</b></p><div class="explain">${whyHTML(q)}</div></details>`;
        }).join('')}`;
      window.scrollTo(0, 0);
      requestAnimationFrame(() => requestAnimationFrame(() => { const fg = $('#ringFg'); if (fg) fg.style.strokeDashoffset = fg.dataset.to; FX.countUp(main); }));
      if (pct >= 75) setTimeout(() => FX.confetti(), 500);
    };
    const draw = (fresh) => {
      const q = qs[i]; const done = checked[i]; const ok = done && isRight(q, resp[i]);
      const answered = resp.filter((r) => r !== undefined && r !== '').length;
      document.body.style.setProperty('--mc', modColor(q.m));
      let body;
      if (q.kind === 'mc') {
        body = `<div class="opts">${q.o.map((o, k) => {
          let cls = '';
          if (opts.instant && done) { if (k === q.a) cls = 'correct'; else if (k === resp[i]) cls = 'wrong'; } else if (resp[i] === k) cls = 'sel';
          return `<button class="opt ${cls}" data-k="${k}" ${opts.instant && done ? 'disabled' : ''}><span class="k">${'ABCD'[k] || k + 1}</span><span>${esc(o)}</span></button>`;
        }).join('')}</div>`;
      } else {
        body = `<div class="answer-row" id="arow"><div><label class="f" for="typed">${q.kind === 'num' ? 'Your answer (a number)' : 'Type your answer'}</label><input type="text" id="typed" autocomplete="off" ${q.kind === 'num' ? 'inputmode="decimal"' : ''} value="${resp[i] !== undefined ? esc(resp[i]) : ''}" ${opts.instant && done ? 'disabled' : ''}></div>
          ${opts.instant && !done ? '<div style="flex:0 0 auto"><button class="btn primary" id="submitTyped">Check</button></div>' : ''}</div>`;
      }
      const fb = opts.instant && done ? `<div class="feedback ${ok ? 'ok' : 'no'}">${ok ? 'Correct.' : `Not quite. The answer is ${correctText(q)}.`}</div><div class="explain">${whyHTML(q)}</div>` : '';
      main.innerHTML = `<div class="eyebrow">${esc(opts.title)}</div>
        <div class="q-meta"><span>Question ${i + 1} of ${qs.length}, Module ${q.m}</span>${opts.seconds ? '<span class="timer" id="timer"></span>' : combo >= 2 ? `<span class="combo" id="combo">${ICONS_FIRE} ${combo} in a row</span>` : `<span>${answered} answered</span>`}</div>
        <div class="bar"><i style="width:${((i + 1) / qs.length) * 100}%"></i></div>
        <div class="card q-card ${fresh ? 'enter' : ''}" id="qcard"><div class="q-text">${q.html ? q.q : esc(q.q)}</div>${body}${fb}</div>
        <div class="btn-row" style="justify-content:space-between">
          <button class="btn ghost" id="prev" ${i === 0 ? 'disabled' : ''}>Back</button>
          ${i < qs.length - 1 ? `<button class="btn ${opts.instant && !done ? '' : 'primary'}" id="next">${opts.instant && !done ? 'Skip' : 'Next question'}</button>` : '<button class="btn primary" id="fin">Finish and see my score</button>'}
        </div>
        ${opts.seconds ? `<div class="card"><div class="small muted" style="margin-bottom:8px">Jump to a question. Highlighted numbers are answered.</div><div class="qpal">${qs.map((_, k) => `<button type="button" data-jump="${k}" class="${resp[k] !== undefined && resp[k] !== '' ? 'on' : ''} ${k === i ? 'cur' : ''}">${k + 1}</button>`).join('')}</div>
          <div class="btn-row"><button class="btn bad" id="fin2">Submit the exam now</button></div></div>` : ''}`;
      const commit = (val, srcEl) => {
        resp[i] = val;
        if (opts.instant) {
          checked[i] = true; const good = isRight(q, val); record(q, good);
          if (good) { combo++; addXP(10, srcEl); } else combo = 0;
          draw(false);
          if (good) { FX.burstAt($('.opt.correct') || $('#arow') || $('#qcard'), combo >= 3 ? 60 : 28); if (combo >= 3) FX.replay($('#combo'), 'bump'); } else FX.replay($('#arow'), 'shake');
        } else draw(false);
      };
      $$('.opt', main).forEach((b) => { b.onclick = () => commit(+b.dataset.k, b); });
      const typed = $('#typed');
      if (typed) {
        if (opts.instant) { if ($('#submitTyped')) $('#submitTyped').onclick = () => commit(typed.value.trim(), $('#submitTyped')); typed.onkeydown = (e) => { if (e.key === 'Enter' && !done) commit(typed.value.trim(), typed); }; }
        else typed.oninput = () => { resp[i] = typed.value.trim(); };
        if (!done) typed.focus({ preventScroll: true });
      }
      $('#prev').onclick = () => { i--; draw(true); };
      if ($('#next')) $('#next').onclick = () => { i++; draw(true); window.scrollTo(0, 0); };
      if ($('#fin')) $('#fin').onclick = () => { if (opts.seconds && resp.some((r) => r === undefined || r === '') && !confirm('Some questions are unanswered. Submit anyway?')) return; finish(); };
      if ($('#fin2')) $('#fin2').onclick = () => { if (confirm('Submit the exam now?')) finish(); };
      $$('[data-jump]', main).forEach((b) => { b.onclick = () => { i = +b.dataset.jump; draw(true); }; });
      if (opts.seconds) tick();
      document.onkeydown = (e) => {
        if (!/^#\/(quiz|mock|mistakes)/.test(location.hash) || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
        if (q.kind === 'mc' && !(opts.instant && done)) { const k = 'abcd'.indexOf(e.key.toLowerCase()); if (k >= 0 && k < q.o.length) commit(k, $$('.opt', main)[k]); }
        if (e.key === 'ArrowRight' && i < qs.length - 1) { i++; draw(true); }
        if (e.key === 'ArrowLeft' && i > 0) { i--; draw(true); }
      };
    };
    const tick = () => { const el = $('#timer'); if (el) { el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left`; el.classList.toggle('low', left <= 300); } };
    if (opts.seconds) {
      timer = setInterval(() => { left--; tick(); if (left <= 0) { clearInterval(timer); alert('Time is up. Your exam will be submitted.'); finish(); } }, 1000);
      const stop = () => { clearInterval(timer); window.removeEventListener('hashchange', stop); };
      window.addEventListener('hashchange', stop);
    }
    draw(true);
  };
  const ICONS_FIRE = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z" fill="currentColor"/></svg>';

  const pageMock = () => {
    main.innerHTML = `<div class="eyebrow">Practice</div><h1>Mock exam</h1>
      <p class="lead">50 items from all six modules: 40 theory questions and 10 computation problems. You see no feedback until you submit, like the real exam.</p>
      <div class="card"><ul>
        <li><b>Time limit:</b> 60 minutes. The exam submits itself when time runs out.</li>
        <li>You can move between questions and change answers before you submit.</li>
        <li>Keep scratch paper ready for the computation problems.</li>
        <li>You get a score per module at the end, and missed items go to My mistakes.</li></ul>
        <div class="btn-row"><button class="btn primary" id="startMock">Start the mock exam</button></div></div>`;
    $('#startMock').onclick = () => {
      const bank = fromBank(); const cards = fromCards(); let qs = [];
      MODS.forEach((m) => { qs = qs.concat(shuffle(bank.filter((q) => q.m === m.id)).slice(0, 5)); qs = qs.concat(shuffle(cards.filter((q) => q.m === m.id)).slice(0, 2)); });
      qs = shuffle(qs).slice(0, 40);
      const probs = ['cpu', 'cpu', 'cpu', 'fixed', 'paging', 'page', 'page', 'disk', 'disk', 'disk'].map(makeProblem);
      runQuiz(qs.concat(probs), { title: 'Mock exam', instant: false, seconds: 60 * 60 });
    };
  };

  const pageMistakes = () => {
    const list = S.mistakes;
    main.innerHTML = `<div class="eyebrow">Practice</div><h1>My mistakes</h1>
      <p class="lead">${list.length ? `${list.length} question(s) you got wrong. Answer them correctly to clear them.` : 'Nothing here yet. Questions you miss in quizzes and the mock exam show up here.'}</p>
      ${list.length ? `<div class="btn-row"><button class="btn primary" id="retry">Retry all ${list.length}</button><button class="btn ghost" id="clear">Clear the list</button></div>
      <div>${MODS.map((m) => { const n = list.filter((q) => q.m === m.id).length; return n ? `<span class="tag" style="margin:0 6px 6px 0;color:${modColor(m.id)}">M${m.id}: ${n}</span>` : ''; }).join('')}</div>
      <div style="margin-top:12px">${list.map((q) => `<details class="expl"><summary>Module ${q.m}: ${q.html ? 'problem or term question' : esc(q.q.slice(0, 90))}${!q.html && q.q.length > 90 ? '…' : ''}</summary><div class="q-text">${q.html ? q.q : esc(q.q)}</div><p>Correct answer: <b>${correctText(q)}</b></p><div class="explain">${whyHTML(q)}</div></details>`).join('')}</div>` : '<a class="btn primary" href="#/quiz">Take a quiz</a>'}`;
    if (list.length) {
      $('#retry').onclick = () => runQuiz(shuffle(list.slice()), { title: 'Mistakes retry', instant: true });
      $('#clear').onclick = () => { if (confirm('Clear all mistakes?')) { S.mistakes = []; store.save(); pageMistakes(); } };
    }
  };

  /* ---------------- router ---------------- */
  const SOLVER_MOD = { cpu: 2, mem: 3, paging: 3, page: 4, disk: 5 };
  const route = () => {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const params = new URLSearchParams(qs || '');
    const parts = path.split('/').filter(Boolean);
    document.onkeydown = null;
    setNavOpen(false);
    let navKey = parts.join('/') || 'home';
    let mc = 'var(--accent)';
    if (parts[0] === 'm' && SOLVER_MOD) mc = modColor(+parts[1] || 1);
    if (parts[0] === 'solve' && SOLVER_MOD[parts[1]]) mc = modColor(SOLVER_MOD[parts[1]]);
    document.body.style.setProperty('--mc', mc);
    rpOn = parts[0] === 'm';
    if (parts[0] === 'm') pageModule(+parts[1]);
    else if (parts[0] === 'learn') pageLearn();
    else if (parts[0] === 'how') pageHow();
    else if (parts[0] === 'solve' && parts[1] === 'cpu') pageCPU(params);
    else if (parts[0] === 'solve' && parts[1] === 'mem') pageMem();
    else if (parts[0] === 'solve' && parts[1] === 'paging') pagePaging();
    else if (parts[0] === 'solve' && parts[1] === 'page') pagePage();
    else if (parts[0] === 'solve' && parts[1] === 'disk') pageDisk();
    else if (parts[0] === 'solve') pageSolveList();
    else if (parts[0] === 'practice') pagePractice();
    else if (parts[0] === 'flash') pageFlash(params);
    else if (parts[0] === 'quiz') pageQuizSetup(params);
    else if (parts[0] === 'mock') pageMock();
    else if (parts[0] === 'mistakes') pageMistakes();
    else { navKey = 'home'; pageHome(); }
    $$('.sidebar a').forEach((a) => a.classList.toggle('active', a.dataset.nav === navKey));
    const tab = navKey === 'home' ? 'home' : parts[0] === 'm' || parts[0] === 'learn' ? 'learn' : parts[0] === 'solve' || parts[0] === 'how' ? 'solve' : 'practice';
    $$('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
    const sol = SOLVERS.find((s) => s[0] === parts[1]);
    document.title = (parts[0] === 'm' && MODS[+parts[1] - 1] ? `M${parts[1]} ${MODS[+parts[1] - 1].short}` : sol ? sol[1] : { home: 'Home', learn: 'Learn' }[tab] || (parts[0] ? parts[0][0].toUpperCase() + parts[0].slice(1) : 'Home')) + ' | OS Reviewer';
    FX.replay(main, 'page-in');
    window.scrollTo(0, 0);
    onScroll();
    main.focus({ preventScroll: true });
  };
  window.addEventListener('hashchange', route);
  route();
})();
