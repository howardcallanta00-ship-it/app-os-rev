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

  /* ---------------- storage ---------------- */
  const KEY = 'osReviewer.v1';
  const store = (() => {
    let d;
    try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
    d.done = d.done || {}; d.flash = d.flash || {}; d.stats = d.stats || {}; d.mistakes = d.mistakes || [];
    return {
      d,
      save() { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage full or blocked */ } }
    };
  })();
  const S = store.d;
  const record = (q, ok) => {
    const st = S.stats[q.m] = S.stats[q.m] || { right: 0, total: 0 };
    st.total++; if (ok) st.right++;
    const i = S.mistakes.findIndex((x) => x.id === q.id);
    if (!ok && i === -1) S.mistakes.push(q);
    if (ok && i !== -1) S.mistakes.splice(i, 1);
    store.save();
  };

  /* ---------------- theme ---------------- */
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; S.theme = t; store.save(); };
  applyTheme(S.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  $('#themeBtn').onclick = () => applyTheme(S.theme === 'dark' ? 'light' : 'dark');

  /* ---------------- nav ---------------- */
  const navMods = $('#navModules');
  const drawNav = () => {
    navMods.innerHTML = MODS.map((m) => `<a href="#/m/${m.id}" data-nav="m/${m.id}"><span class="nav-num">M${m.id}</span>${esc(m.short)}${S.done[m.id] ? '<span class="nav-check" title="Lesson done">✓</span>' : ''}</a>`).join('');
  };
  drawNav();
  const setNavOpen = (o) => { document.body.classList.toggle('nav-open', o); $('#menuBtn').setAttribute('aria-expanded', o); };
  $('#menuBtn').onclick = () => setNavOpen(!document.body.classList.contains('nav-open'));
  $('#scrim').onclick = () => setNavOpen(false);

  /* ---------------- shared render helpers ---------------- */
  const colorOf = (i) => `var(--c${(i % 8) + 1})`;
  const table = (head, rows, foot, cls) => `<div class="table-wrap"><table class="${cls || ''}"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>${foot ? `<tfoot><tr>${foot.map((c) => `<td>${c}</td>`).join('')}</tr></tfoot>` : ''}</table></div>`;
  const seg = (name, opts, cur) => `<div class="seg" role="group" data-seg="${name}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${v === cur ? 'on' : ''}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
  const bindSeg = (root, name, cb) => {
    $$(`[data-seg="${name}"] button`, root).forEach((b) => {
      b.onclick = () => { $$(`[data-seg="${name}"] button`, root).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); cb(b.dataset.v); };
    });
  };

  /* ===== CPU ===== */
  const MOD_PROCS = (set) => [5, 3, 8, 6].map((b, i) => ({ id: 'P' + (i + 1), at: set === 'zero' ? 0 : i, bt: b, pr: [1, 3, 2, 4][i] }));
  const gantt = (segs, procs) => {
    const end = segs[segs.length - 1].end;
    const start = segs[0].start;
    const span = end - start || 1;
    const idx = {}; procs.forEach((p, i) => { idx[p.id] = i; });
    const minW = Math.max(100, segs.length * 44);
    const bars = segs.map((s) => `<div class="g ${s.id === null ? 'idle' : ''}" style="flex:${s.end - s.start} 0 0;${s.id !== null ? `background:${colorOf(idx[s.id])}` : ''}" title="${s.id === null ? 'idle' : esc(s.id)}: ${s.start}–${s.end}">${s.id === null ? 'idle' : esc(s.id)}</div>`).join('');
    const pts = [start].concat(segs.map((s) => s.end));
    const ticks = pts.map((t) => `<span style="left:${((t - start) / span) * 100}%">${t}</span>`).join('');
    return `<div class="gantt-wrap"><div style="min-width:${minW}px"><div class="gantt">${bars}</div><div class="gantt-ticks">${ticks}</div></div></div>`;
  };
  const cpuResultHTML = (res, procs, algo, opts) => {
    opts = opts || {};
    const usesPr = OS.CPU_ALGOS[algo].usesPr;
    const pre = OS.CPU_ALGOS[algo].pre;
    const head = ['Process', 'Arrival', 'Burst'].concat(usesPr ? ['Priority'] : []).concat(['Completion', 'Turnaround<br><span class="small muted">CT − AT</span>', 'Waiting<br><span class="small muted">' + (pre ? 'sum of waits' : 'Start − AT') + '</span>']);
    const rows = res.rows.map((r) => [`<b>${esc(r.id)}</b>`, r.at, r.bt].concat(usesPr ? [r.pr] : []).concat([r.ct, r.tatExpr, r.wtExpr]));
    const foot = ['Average', '', ''].concat(usesPr ? [''] : []).concat(['', `${res.totTAT}/${res.n} = <b>${fmt(res.avgTAT)} ms</b>`, `${res.totWT}/${res.n} = <b>${fmt(res.avgWT)} ms</b>`]);
    return `
      <h4 style="margin:6px 0">Gantt chart</h4>${gantt(res.segs, procs)}
      ${table(head, rows, foot)}
      <div class="result-big"><div class="stat"><span>Average waiting time</span><b>${fmt(res.avgWT)} ms</b></div><div class="stat"><span>Average turnaround time</span><b>${fmt(res.avgTAT)} ms</b></div></div>
      <details class="expl" ${opts.openLog ? 'open' : ''}><summary>Step-by-step explanation</summary><ol class="log">${res.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>
      <p class="small">Then for every process: <b>Turnaround = Completion − Arrival</b> and <b>Waiting = Turnaround − Burst</b>${pre ? ' (shown above as the sum of each wait: (start − arrival) + (restart − when it was stopped) …)' : ''}.</p></details>`;
  };

  /* ===== Memory ===== */
  const fixedHTML = (parts, jobs, res, osSize) => {
    const maxH = 240;
    const total = (osSize || 0) + res.total;
    const h = (k) => Math.max(26, (k / total) * maxH);
    const blocks = [];
    if (osSize) blocks.push(`<div class="blk os" style="height:${h(osSize)}px"><span>OS</span><span>${osSize}K</span></div>`);
    res.parts.forEach((p) => {
      if (p.job) {
        blocks.push(`<div class="blk job" style="height:${h(p.job.size)}px;background:${colorOf(p.job.j)}"><span>P${p.i + 1}: Job ${p.job.j + 1}</span><span>${p.job.size}K</span></div>`);
        if (p.size > p.job.size) blocks.push(`<div class="blk ifrag" style="height:${h(p.size - p.job.size)}px"><span>internal frag</span><span>${p.size - p.job.size}K</span></div>`);
      } else blocks.push(`<div class="blk free" style="height:${h(p.size)}px"><span>P${p.i + 1}: free${res.waiting ? ' (ext. frag)' : ''}</span><span>${p.size}K</span></div>`);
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
    const snaps = res.snaps.map((s) => `<div class="snap"><h4>${esc(s.title)}</h4><div class="memmap">${s.items.map((it) => `<div class="blk ${it.type}" style="height:${Math.max(18, (it.size / total) * maxH)}px;${it.type === 'job' ? `background:${colorOf(it.i)}` : ''}"><span>${esc(it.label)}</span><span>${it.start}K</span></div>`).join('')}</div></div>`).join('');
    const rows = res.rows.map((r) => [`Job ${r.job}`, `${r.mem}K`, r.run, r.at, r.start === null ? '—' : r.start, r.end === null ? 'never fits' : r.end, r.wait === null ? '—' : r.wait, r.avail === null ? '—' : `${r.avail}K`]);
    return `<h4>Memory map at each event</h4><div class="snapshots">${snaps}</div>
      ${table(['Job', 'Memory', 'Run time', 'Arrival', 'Started', 'Finished', 'Waiting<br><span class="small muted">start − arrival</span>', 'Free memory left<br><span class="small muted">after it was placed</span>'], rows)}
      <div class="result-big"><div class="stat"><span>Last job finishes at</span><b>${res.last} ms</b></div></div>
      <details class="expl"><summary>Step-by-step explanation</summary><ol class="log">${res.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol></details>`;
  };

  /* ===== Paging ===== */
  const pagingHTML = (r) => {
    if (!r.valid) return `<p class="feedback no">Page ${r.p} does not exist: the page table only has pages 0 to ${r.numPages - 1}. (Logical address too large.)</p>`;
    let bin = '';
    if (r.isPow2) {
      const la = OS.toBin(r.logical, r.pBits + r.dBits);
      bin = `<h4>In binary</h4>
        <p>Page size ${r.pageSize} = 2<sup>${r.dBits}</sup> → the offset is the last <b>${r.dBits}</b> bits. ${r.numPages} pages need <b>${r.pBits}</b> bits; ${r.numFrames} frames need <b>${r.fBits}</b> bits.</p>
        <p>Logical: <span class="addr"><span class="p">${la.slice(0, r.pBits)}</span><span class="d">${la.slice(r.pBits)}</span></span> &nbsp;→&nbsp; Physical: <span class="addr"><span class="fr">${OS.toBin(r.f, r.fBits)}</span><span class="d">${OS.toBin(r.d, r.dBits)}</span></span></p>
        <p class="small muted">Blue = page number, violet = frame number, green = offset (the offset never changes).</p>`;
    }
    return `<ol class="steps">
      <li><b>Page number</b> p = ${r.logical} ÷ ${r.pageSize} = <b>${r.p}</b> (whole number part)</li>
      <li><b>Offset</b> d = ${r.logical} mod ${r.pageSize} = <b>${r.d}</b> (the remainder)</li>
      <li>Look up page ${r.p} in the page table → <b>frame ${r.f}</b></li>
      <li><b>Physical address</b> = f × page size + d = ${r.f} × ${r.pageSize} + ${r.d} = <b>${r.physical}</b></li></ol>${bin}
      <div class="result-big"><div class="stat"><span>Physical address</span><b>${r.physical}</b></div></div>`;
  };

  /* ===== Page replacement ===== */
  const frameGrid = (res, nFrames) => {
    const head = `<tr><td class="rowlbl">ref</td>${res.steps.map((s) => `<th>${s.ref}</th>`).join('')}</tr>`;
    let body = '';
    for (let f = 0; f < nFrames; f++) {
      body += `<tr><td class="rowlbl">frame ${f + 1}</td>${res.steps.map((s) => {
        const v = s.frames[f];
        const cls = s.slot === f ? (s.fault ? 'new' : 'hitcell') : '';
        return `<td class="${cls}">${v === null ? '' : v}</td>`;
      }).join('')}</tr>`;
    }
    const marks = `<tr><td class="rowlbl">fault?</td>${res.steps.map((s) => (s.fault ? '<td class="f">F</td>' : '<td class="h">✓</td>')).join('')}</tr>`;
    return `<div class="table-wrap" style="border:0"><table class="frames">${head}${body}${marks}</table></div>
      <p class="small muted">Red cell = page brought in on a fault (F). Green cell = page was already there (hit ✓).</p>`;
  };
  const pageHTML = (res, nFrames, opts) => `${frameGrid(res, nFrames)}
      <div class="result-big"><div class="stat"><span>Page faults</span><b>${res.faults}</b></div><div class="stat"><span>Hits</span><b>${res.hits}</b></div><div class="stat"><span>Fault rate</span><b>${res.rate}%</b></div></div>
      <details class="expl" ${opts && opts.openLog ? 'open' : ''}><summary>Step-by-step explanation</summary><ol class="log">${res.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol></details>`;
  const beladyHTML = (refs, maxF) => {
    const data = OS.belady(refs, maxF);
    const W = 520; const H = 200; const pad = 34;
    const mx = Math.max(...data.map((d) => d.faults));
    const bw = (W - pad * 2) / data.length;
    const bars = data.map((d, i) => {
      const h = (d.faults / mx) * (H - 60);
      const x = pad + i * bw + 6; const y = H - 30 - h;
      return `<rect x="${x}" y="${y}" width="${bw - 12}" height="${h}" rx="4" fill="${i > 0 && d.faults > data[i - 1].faults ? 'var(--bad)' : 'var(--accent)'}"/>
        <text x="${x + (bw - 12) / 2}" y="${y - 6}" text-anchor="middle" style="fill:var(--text);font-weight:700">${d.faults}</text>
        <text x="${x + (bw - 12) / 2}" y="${H - 12}" text-anchor="middle">${d.frames}</text>`;
    }).join('');
    return `<svg class="disk-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="FIFO page faults by number of frames">${bars}<text x="${W / 2}" y="${H}" text-anchor="middle">number of frames</text></svg>
      <p class="small muted">FIFO faults for each number of frames. A red bar means MORE frames gave MORE faults: Belady's anomaly.</p>`;
  };

  /* ===== Disk ===== */
  const diskSVG = (head, res, max) => {
    const W = 640; const pad = 24; const top = 34; const step = 30;
    const H = top + res.path.length * step;
    const x = (t) => pad + (t / max) * (W - pad * 2);
    const pts = res.path.map((t, i) => [x(t), top + i * step]);
    const lines = res.moves.map((m, i) => {
      const [x1, y1] = pts[i]; const [x2, y2] = pts[i + 1];
      const dash = m.kind === 'jump' || m.kind === 'jumpreq' ? 'stroke-dasharray="6 5"' : '';
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--accent)" stroke-width="2.2" ${dash}/>`;
    }).join('');
    const dots = pts.map(([px, py], i) => {
      const t = res.path[i];
      const kind = i === 0 ? 'start' : res.moves[i - 1].kind;
      const fill = i === 0 ? 'var(--good)' : kind === 'end' || kind === 'jump' ? 'var(--muted)' : 'var(--accent)';
      return `<circle cx="${px}" cy="${py}" r="5" fill="${fill}"/><text x="${px + (px > W - 60 ? -8 : 8)}" y="${py + 4}" text-anchor="${px > W - 60 ? 'end' : 'start'}" style="fill:var(--text);font-weight:600">${t}</text>`;
    }).join('');
    const ticks = [0, max].concat(res.path).filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b)
      .map((t) => `<line x1="${x(t)}" y1="${top - 12}" x2="${x(t)}" y2="${top - 6}" stroke="var(--muted)"/>`).join('');
    return `<div><svg class="disk-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Head movement chart">
      <line x1="${pad}" y1="${top - 9}" x2="${W - pad}" y2="${top - 9}" stroke="var(--border)" stroke-width="2"/>${ticks}
      <text x="${pad}" y="14">0</text><text x="${W - pad}" y="14" text-anchor="end">${max}</text><text x="${W / 2}" y="14" text-anchor="middle">track number →</text>
      ${lines}${dots}</svg></div>`;
  };
  const diskHTML = (head, res, max, opts) => {
    const rows = res.moves.map((m) => {
      const note = m.kind === 'end' ? ' <span class="tag">go to end of disk</span>' : m.kind === 'jump' ? ' <span class="tag">jump back, nothing served</span>' : m.kind === 'jumpreq' ? ' <span class="tag">jump to farthest request</span>' : '';
      return [`${m.from} → ${m.to}${note}`, `<span style="white-space:nowrap">|${m.to} − ${m.from}| = <b>${m.dist}</b></span>`];
    });
    return `${diskSVG(head, res, max)}
      ${table(['Move', 'Tracks'], rows, ['<b>Total head movement</b>', `<b>${res.total} tracks</b>`])}
      <p class="small muted">Order served: ${res.path.join(' → ')}. Dashed line = a jump that serves nothing.</p>`;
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
        const procs = MOD_PROCS(b);
        const res = OS.cpu(procs, a, 3);
        html = cpuResultHTML(res, procs, a, { openLog: true }) + `<p><a class="btn" href="#/solve/cpu?algo=${a}&set=${b}">Open in solver</a></p>`;
      } else if (type === 'fixed') {
        const res = OS.fixed([8, 6, 4, 4], [4, 6, 6, 2], a);
        html = fixedHTML(null, null, res, 10);
      } else if (type === 'mvt') {
        const res = OS.mvt(256, 40, MVT_JOBS, 'first', a === 'compact');
        html = mvtHTML(res, 256);
      } else if (type === 'paging') {
        const r = OS.paging(4, [5, 6, 1, 2], 5, 32);
        const list = [0, 3, 4, 13].map((la) => { const x = OS.paging(4, [5, 6, 1, 2], la, 32); return [la, `page ${x.p}, offset ${x.d}`, `frame ${x.f}`, `${x.f} × 4 + ${x.d} = <b>${x.physical}</b>`]; });
        html = `<p>Translate logical address <b>5</b>:</p>${pagingHTML(r)}<h4>More from the module</h4>${table(['Logical', 'Page, offset', 'Frame', 'Physical'], list)}`;
      } else if (type === 'seg') {
        html = table(['Segment', 'Limit', 'Base'], MOD_SEG.map((s, i) => [i, s.limit, s.base])) +
          `<ul><li>Segment <b>3</b>, byte <b>852</b>: 852 &lt; 1100 (limit), so physical = 3200 + 852 = <b>4052</b>.</li>
          <li>Segment <b>0</b>, byte <b>1222</b>: 1222 ≥ 1000 (limit) → <b>trap</b> to the OS.</li></ul>`;
      } else if (type === 'page') {
        const res = OS.pageReplace(MOD_REFS, 3, a);
        html = pageHTML(res, 3, { openLog: false });
      } else if (type === 'belady') {
        const refs = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
        html = beladyHTML(refs, 6);
      } else if (type === 'disk') {
        const res = OS.disk(53, MOD_DISK, 199, a, b);
        html = diskHTML(53, res, 199);
      } else if (type === 'bitvec') {
        const v = OS.bitVector([2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 17, 18, 25, 26, 27], 32);
        html = `<p class="mono" style="word-break:break-all;font-size:1.05rem">${v.split('').map((c, i) => `<span title="block ${i}" style="color:${c === '0' ? 'var(--good)' : 'var(--muted)'};font-weight:${c === '0' ? 800 : 400}">${c}</span>`).join(' ')}</p>
          <p class="small muted">Block 0 is the first digit. Green 0 = free, grey 1 = allocated.</p>`;
      }
      el.innerHTML = html;
    });
  };

  /* ---------------- pages ---------------- */
  const modStats = (id) => {
    const st = S.stats[id];
    return st && st.total ? Math.round((st.right / st.total) * 100) : null;
  };

  const pageHome = () => {
    const doneCount = Object.keys(S.done).filter((k) => S.done[k]).length;
    main.innerHTML = `
      <section class="hero">
        <div class="eyebrow">Applied Operating System · Modules 1–6</div>
        <h1>Your OS exam reviewer</h1>
        <p class="lead">Built for starting from zero. Every topic is explained in plain words with an example, and every problem type has a solver that shows each step.</p>
        <div class="btn-row"><a class="btn primary" href="#/m/1">Start with Module 1</a><a class="btn" href="#/mock">Take the mock exam</a></div>
      </section>
      <div class="card">
        <h3>How to use this reviewer</h3>
        <ol class="steps">
          <li><b>Learn</b>: read each module's lesson. Purple boxes are analogies, yellow ones are memory tricks, red ones are traps teachers like to test.</li>
          <li><b>Solve</b>: for Modules 2–5, try each worked example on paper first, then check it in the solver. Use "Practice" to get new random problems.</li>
          <li><b>Remember</b>: go through the flashcards. Cards you don't know come back sooner.</li>
          <li><b>Test</b>: take quizzes and the mock exam, then redo "My mistakes" until it is empty.</li>
        </ol>
      </div>
      <h2>Study plan</h2>
      <div class="card"><ul class="plan-list">${window.STUDY_PLAN.map((s, i) => `<li><span class="day">${s.when}</span><span>${esc(s.what)} <a href="${s.href}">Go →</a>${i < 6 && S.done[i + 1] ? ' <span class="tag ok">done</span>' : ''}</span></li>`).join('')}</ul></div>
      <h2>Modules <span class="small muted">(${doneCount}/6 lessons done)</span></h2>
      <div class="grid grid-2">${MODS.map((m) => {
        const pct = modStats(m.id);
        return `<a class="card mod-card" href="#/m/${m.id}">
          <div class="top"><span class="mod-badge">M${m.id}</span><div><b>${esc(m.title)}</b><div class="small muted">${m.kind} · ~${m.mins} min</div></div></div>
          <p class="small" style="margin:4px 0">${esc(m.blurb)}</p>
          <div><span class="tag ${m.weight === 'High' ? 'hot' : ''}">${m.weight} priority</span> ${S.done[m.id] ? '<span class="tag ok">lesson done</span>' : ''} ${pct !== null ? `<span class="tag">quiz ${pct}%</span>` : ''}</div>
        </a>`;
      }).join('')}</div>
      <h2>Problem solvers</h2>
      ${solverCards()}
      <p class="small muted" style="margin-top:24px">Your progress is saved in this browser only.</p>`;
  };

  const SOLVERS = [
    ['cpu', 'CPU scheduling', 'Module 2', 'FCFS, SJF, Priority, SRTF, Round Robin: Gantt chart, waiting and turnaround times.'],
    ['mem', 'Memory partitions', 'Module 3', 'First/best/worst fit, internal and external fragmentation, utilisation, MVT and compaction.'],
    ['paging', 'Paging & segmentation', 'Module 3', 'Logical → physical address (in decimal and binary), pages needed, segment tables.'],
    ['page', 'Page replacement', 'Module 4', 'FIFO, Optimal, LRU frame-by-frame, page faults, Belady\'s anomaly.'],
    ['disk', 'Disk scheduling', 'Module 5', 'FCFS, SSTF, SCAN, C-SCAN, LOOK, C-LOOK with total head movement.']
  ];
  const solverCards = () => `<div class="grid grid-2">${SOLVERS.map(([k, t, m, d]) => `<a class="card" href="#/solve/${k}"><div class="eyebrow">${m}</div><h3>${t}</h3><p class="small muted" style="margin:0">${d}</p></a>`).join('')}</div>`;

  const pageLearn = () => {
    main.innerHTML = `<h1>Learn</h1><p class="lead">Go in order. Each lesson takes 40–100 minutes.</p>
      <div class="grid">${MODS.map((m) => `<a class="card mod-card" href="#/m/${m.id}"><div class="top"><span class="mod-badge">M${m.id}</span><div><b>${esc(m.title)}</b><div class="small muted">${m.kind} · ~${m.mins} min ${S.done[m.id] ? '· ✓ done' : ''}</div></div></div></a>`).join('')}</div>`;
  };
  const pageSolveList = () => { main.innerHTML = `<h1>Problem solvers</h1><p class="lead">Type in any problem, or press "Practice" for a random one, and see every step.</p>${solverCards()}`; };
  const pagePractice = () => {
    main.innerHTML = `<h1>Practice</h1><div class="grid grid-2">
      <a class="card" href="#/flash"><h3>Flashcards</h3><p class="small muted" style="margin:0">${window.FLASHCARDS.length} cards for terms and definitions.</p></a>
      <a class="card" href="#/quiz"><h3>Quiz</h3><p class="small muted" style="margin:0">Pick modules; instant feedback with explanations.</p></a>
      <a class="card" href="#/mock"><h3>Mock exam</h3><p class="small muted" style="margin:0">50 mixed items including computations, timed, scored by module.</p></a>
      <a class="card" href="#/mistakes"><h3>My mistakes</h3><p class="small muted" style="margin:0">${S.mistakes.length} question(s) to redo.</p></a></div>`;
  };

  const pageModule = (id) => {
    const m = MODS.find((x) => x.id === id);
    if (!m) return pageHome();
    const prev = MODS.find((x) => x.id === id - 1);
    const next = MODS.find((x) => x.id === id + 1);
    main.innerHTML = `
      <div class="eyebrow">Module ${m.id} · ${m.kind} · ~${m.mins} min</div>
      <h1>${esc(m.title)}</h1>
      <p class="lead">${esc(m.blurb)}</p>
      <nav class="toc" aria-label="In this lesson">${m.sections.map((s) => `<a href="#/m/${m.id}" data-jump="${s.id}">${esc(s.h.replace(/^Start here: /, ''))}</a>`).join('')}<a href="#/m/${m.id}" data-jump="review">Last-minute review</a></nav>
      ${m.sections.map((s) => `<section class="section" id="sec-${s.id}"><h2>${s.h}</h2>${s.html}</section>`).join('')}
      <section class="section" id="sec-review"><h2>Last-minute review</h2><div class="card"><ul>${m.summary.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></section>
      <div class="btn-row mark-done">
        <button class="btn ${S.done[m.id] ? 'good' : 'primary'}" id="markDone">${S.done[m.id] ? '✓ Lesson done' : 'Mark lesson as done'}</button>
        <a class="btn" href="#/flash?m=${m.id}">Flashcards for M${m.id}</a>
        <a class="btn" href="#/quiz?m=${m.id}">Quiz on M${m.id}</a>
      </div>
      <div class="lesson-nav">${prev ? `<a class="btn ghost" href="#/m/${prev.id}">← M${prev.id}: ${esc(prev.short)}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#/m/${next.id}">M${next.id}: ${esc(next.short)} →</a>` : '<a class="btn ghost" href="#/mock">Mock exam →</a>'}</div>`;
    renderDemos(main);
    $$('[data-jump]', main).forEach((a) => { a.onclick = (e) => { e.preventDefault(); const t = $('#sec-' + a.dataset.jump); if (t) t.scrollIntoView({ behavior: 'smooth' }); }; });
    $('#markDone').onclick = () => { S.done[m.id] = !S.done[m.id]; store.save(); drawNav(); pageModule(id); };
  };

  /* ---------- practice box helper ---------- */
  const practiceBox = (fields) => `<div class="practice-box hidden" id="pbox"><h3>Practice: solve it yourself first</h3>
      <p class="small">The solution is hidden. Work it out on paper, type your answers, then check.</p>
      <div class="answer-row">${fields.map(([k, l]) => `<div><label class="f" for="ans-${k}">${l}</label><input type="text" inputmode="decimal" id="ans-${k}" autocomplete="off"></div>`).join('')}
      <div style="flex:0 0 auto"><button class="btn primary" id="pcheck">Check</button></div></div>
      <div class="feedback" id="pfb"></div>
      <div class="btn-row"><button class="btn" id="preveal">Show the solution</button><button class="btn ghost" id="pexit">Exit practice</button></div></div>`;
  const wirePractice = (getAnswers, onReveal, onExit) => {
    $('#pcheck').onclick = () => {
      const ans = getAnswers();
      let ok = true; const msgs = [];
      ans.forEach(([k, label, correct]) => {
        const v = parseNum($('#ans-' + k).value);
        const good = close(v, correct);
        ok = ok && good;
        msgs.push(`${label}: ${good ? '✓ correct' : `✗ ${Number.isNaN(v) ? 'no answer' : 'not quite'}`}`);
      });
      const fb = $('#pfb'); fb.className = 'feedback ' + (ok ? 'ok' : 'no');
      fb.textContent = ok ? 'All correct! Open the solution to compare your steps.' : msgs.join(' · ') + '. Try again or show the solution.';
    };
    $('#preveal').onclick = onReveal;
    $('#pexit').onclick = onExit;
  };

  /* ---------- CPU solver ---------- */
  const pageCPU = (params) => {
    let algo = params.get('algo') || 'fcfs';
    let procs = MOD_PROCS(params.get('set') || 'arr');
    let q = 3;
    let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 2 · Solver</div><h1>CPU scheduling</h1>
      <p class="lead">Pick an algorithm, edit the process table, and the Gantt chart and times update with every step explained.</p>
      <div class="card">
        <label class="f">Algorithm</label>${seg('algo', Object.entries(OS.CPU_ALGOS).map(([k, v]) => [k, v.name]), algo)}
        <p class="small muted" id="algoDesc"></p>
        <div id="qRow" class="form-row"><div><label class="f" for="quantum">Time quantum</label><input type="number" id="quantum" min="1" value="${q}"></div></div>
        <div class="table-wrap"><table class="proc-table" id="ptable"></table></div>
        <div class="btn-row"><button class="btn" id="addP">+ Add process</button>
          <button class="btn" id="ex0">Module example (all arrive at 0)</button><button class="btn" id="ex1">Module example (arrive 0,1,2,3)</button>
          <button class="btn primary" id="practiceBtn">Practice: random problem</button></div>
        <p class="small muted">Priority: lower number = higher priority. Ties are broken by arrival time (FCFS).</p>
      </div>
      ${practiceBox([['wt', 'Average waiting time'], ['tat', 'Average turnaround time']])}
      <div class="card" id="out"></div>`;
    const drawTable = () => {
      const usesPr = OS.CPU_ALGOS[algo].usesPr;
      $('#ptable').innerHTML = `<thead><tr><th>Process</th><th>Arrival</th><th>Burst</th>${usesPr ? '<th>Priority</th>' : ''}<th></th></tr></thead><tbody>${procs.map((p, i) => `<tr>
        <td><input type="text" data-i="${i}" data-k="id" value="${esc(p.id)}" aria-label="Process name"></td>
        <td><input type="number" min="0" data-i="${i}" data-k="at" value="${p.at}" aria-label="Arrival time"></td>
        <td><input type="number" min="1" data-i="${i}" data-k="bt" value="${p.bt}" aria-label="Burst time"></td>
        ${usesPr ? `<td><input type="number" min="0" data-i="${i}" data-k="pr" value="${p.pr}" aria-label="Priority"></td>` : ''}
        <td><button class="del" data-del="${i}" aria-label="Remove">✕</button></td></tr>`).join('')}</tbody>`;
      $$('#ptable input').forEach((inp) => {
        inp.oninput = () => { const p = procs[+inp.dataset.i]; p[inp.dataset.k] = inp.dataset.k === 'id' ? inp.value : Math.max(0, Math.floor(+inp.value || 0)); solve(); };
      });
      $$('#ptable [data-del]').forEach((b) => { b.onclick = () => { if (procs.length > 1) { procs.splice(+b.dataset.del, 1); drawTable(); solve(); } }; });
    };
    const solve = () => {
      $('#algoDesc').textContent = OS.CPU_ALGOS[algo].full + (OS.CPU_ALGOS[algo].pre ? ' · preemptive' : ' · non-preemptive');
      $('#qRow').classList.toggle('hidden', algo !== 'rr');
      const valid = procs.filter((p) => p.bt > 0);
      if (!valid.length) { $('#out').innerHTML = '<p>Add at least one process with a burst time above 0.</p>'; return; }
      const res = OS.cpu(valid, algo, q);
      $('#out').innerHTML = `<h3 style="margin-top:0">Solution: ${OS.CPU_ALGOS[algo].full}${algo === 'rr' ? `, quantum ${q}` : ''}</h3>` + cpuResultHTML(res, valid, algo);
      $('#out').classList.toggle('hidden', practice);
      return res;
    };
    bindSeg(main, 'algo', (v) => { algo = v; drawTable(); solve(); });
    $('#quantum').oninput = (e) => { q = Math.max(1, +e.target.value || 1); solve(); };
    $('#addP').onclick = () => { procs.push({ id: 'P' + (procs.length + 1), at: 0, bt: 1, pr: 1 }); drawTable(); solve(); };
    $('#ex0').onclick = () => { procs = MOD_PROCS('zero'); drawTable(); solve(); };
    $('#ex1').onclick = () => { procs = MOD_PROCS('arr'); drawTable(); solve(); };
    $('#practiceBtn').onclick = () => {
      procs = OS.randomProcs(); if (algo === 'rr') { q = OS.ri(2, 4); $('#quantum').value = q; }
      practice = true; $('#pbox').classList.remove('hidden'); $('#pfb').textContent = ''; $$('#pbox input').forEach((i) => { i.value = ''; });
      drawTable(); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    wirePractice(() => { const r = OS.cpu(procs, algo, q); return [['wt', 'Avg WT', r.avgWT], ['tat', 'Avg TAT', r.avgTAT]]; },
      () => { practice = false; $('#out').classList.remove('hidden'); $('#out').scrollIntoView({ behavior: 'smooth' }); },
      () => { practice = false; $('#pbox').classList.add('hidden'); solve(); });
    drawTable(); solve();
  };

  /* ---------- Memory solver ---------- */
  const pageMem = () => {
    let mode = 'fixed'; let strat = 'first'; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 3 · Solver</div><h1>Memory partitions</h1>
      <p class="lead">Fixed partitions (MFT) or variable partitions (MVT). Jobs are taken in strict FCFS order, as in the module.</p>
      <div class="card">
        ${seg('mode', [['fixed', 'Fixed partitions (MFT)'], ['mvt', 'Variable partitions (MVT)']], mode)}
        <label class="f">Placement</label>${seg('strat', [['first', 'First-fit'], ['best', 'Best-fit'], ['worst', 'Worst-fit']], strat)}
        <div id="fixedIn">
          <div class="form-row">
            <div><label class="f" for="osz">OS size (K) <span class="muted">(only for the picture)</span></label><input type="number" id="osz" value="10"></div>
            <div><label class="f" for="parts">User partition sizes (K), top to bottom</label><input type="text" id="parts" value="8, 6, 4, 4"></div>
            <div><label class="f" for="jobs">Job sizes (K), in queue order</label><input type="text" id="jobs" value="4, 6, 6, 2"></div>
          </div>
        </div>
        <div id="mvtIn" class="hidden">
          <div class="form-row">
            <div><label class="f" for="mtot">Total memory (K)</label><input type="number" id="mtot" value="256"></div>
            <div><label class="f" for="mos">OS size (K)</label><input type="number" id="mos" value="40"></div>
            <div><label class="f" for="mcomp">Compaction</label><select id="mcomp"><option value="0">Off (MVT)</option><option value="1">On (MRVT)</option></select></div>
          </div>
          <label class="f" for="mjobs">Jobs: one per line as <code>memory, run time</code> (optional third value: arrival)</label>
          <textarea id="mjobs" rows="5">60, 10\n100, 5\n30, 20\n70, 8\n50, 15</textarea>
        </div>
        <div class="btn-row"><button class="btn" id="mex">Module example</button><button class="btn primary" id="mprac">Practice: random problem</button></div>
      </div>
      <div id="pholder"></div>
      <div class="card" id="out"></div>`;
    const drawPractice = () => {
      $('#pholder').innerHTML = mode === 'fixed' ? practiceBox([['if', 'Internal fragmentation (K)'], ['ef', 'External fragmentation (K)'], ['ut', 'Utilisation (%)']]) : practiceBox([['last', 'Time the last job finishes']]);
      wirePractice(() => {
        if (mode === 'fixed') { const r = OS.fixed(nums($('#parts').value), nums($('#jobs').value), strat); return [['if', 'IF', r.IF], ['ef', 'EF', r.EF], ['ut', 'Utilisation', r.util]]; }
        const r = runMVT(); return [['last', 'Last finish', r.last]];
      }, () => { practice = false; $('#out').classList.remove('hidden'); $('#out').scrollIntoView({ behavior: 'smooth' }); },
      () => { practice = false; $('#pbox').classList.add('hidden'); solve(); });
    };
    const parseJobs = () => $('#mjobs').value.split('\n').map((l) => nums(l)).filter((a) => a.length >= 2).map(([mem, run, at]) => ({ mem, run, at: at || 0 }));
    const runMVT = () => OS.mvt(+$('#mtot').value, +$('#mos').value, parseJobs(), strat, $('#mcomp').value === '1');
    const solve = () => {
      $('#fixedIn').classList.toggle('hidden', mode !== 'fixed');
      $('#mvtIn').classList.toggle('hidden', mode !== 'mvt');
      let html;
      if (mode === 'fixed') {
        const parts = nums($('#parts').value).filter((x) => x > 0); const jobs = nums($('#jobs').value).filter((x) => x > 0);
        if (!parts.length || !jobs.length) html = '<p>Enter partition sizes and job sizes.</p>';
        else { const r = OS.fixed(parts, jobs, strat); html = `<h3 style="margin-top:0">Solution</h3>` + fixedHTML(parts, jobs, r, +$('#osz').value || 0); }
      } else {
        const jobs = parseJobs();
        if (!jobs.length) html = '<p>Enter at least one job.</p>';
        else { const r = runMVT(); html = `<h3 style="margin-top:0">Solution</h3>` + mvtHTML(r, +$('#mtot').value); }
      }
      $('#out').innerHTML = html + `<p class="small muted">Formulas: IF = Σ(partition − job) for occupied partitions · EF = Σ free partitions while a job waits · Utilisation = Σ jobs inside ÷ total user memory × 100.</p>`;
      $('#out').classList.toggle('hidden', practice);
    };
    bindSeg(main, 'mode', (v) => { mode = v; practice = false; $('#pholder').innerHTML = ''; solve(); });
    bindSeg(main, 'strat', (v) => { strat = v; solve(); });
    $$('#fixedIn input, #mvtIn input, #mvtIn select, #mvtIn textarea').forEach((i) => { i.oninput = solve; });
    $('#mex').onclick = () => {
      if (mode === 'fixed') { $('#osz').value = 10; $('#parts').value = '8, 6, 4, 4'; $('#jobs').value = '4, 6, 6, 2'; }
      else { $('#mtot').value = 256; $('#mos').value = 40; $('#mjobs').value = '60, 10\n100, 5\n30, 20\n70, 8\n50, 15'; }
      solve();
    };
    $('#mprac').onclick = () => {
      if (mode === 'fixed') {
        const n = OS.ri(3, 5); const parts = Array.from({ length: n }, () => OS.ri(2, 10));
        const jobs = Array.from({ length: OS.ri(3, 5) }, () => OS.ri(1, 9));
        $('#parts').value = parts.join(', '); $('#jobs').value = jobs.join(', ');
      } else {
        $('#mtot').value = 256; $('#mos').value = 40;
        $('#mjobs').value = Array.from({ length: OS.ri(4, 6) }, () => `${OS.ri(2, 11) * 10}, ${OS.ri(2, 20)}`).join('\n');
      }
      practice = true; drawPractice(); $('#pbox').classList.remove('hidden'); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    solve();
  };

  /* ---------- Paging solver ---------- */
  const pagePaging = () => {
    let mode = 'paging'; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 3 · Solver</div><h1>Paging &amp; segmentation</h1>
      <p class="lead">Translate logical addresses to physical addresses, count pages, and check segment limits.</p>
      <div class="card">
        ${seg('pm', [['paging', 'Paging address'], ['pages', 'Pages needed'], ['seg', 'Segmentation']], mode)}
        <div id="in-paging"><div class="form-row">
          <div><label class="f" for="psz">Page / frame size</label><input type="number" id="psz" value="4"></div>
          <div><label class="f" for="pmem">Physical memory size</label><input type="number" id="pmem" value="32"></div>
          <div><label class="f" for="ptab">Page table: frame for page 0, 1, 2…</label><input type="text" id="ptab" value="5, 6, 1, 2"></div>
          <div><label class="f" for="pla">Logical address</label><input type="number" id="pla" value="5"></div></div></div>
        <div id="in-pages" class="hidden"><div class="form-row">
          <div><label class="f" for="nps">Process size (bytes)</label><input type="number" id="nps" value="72766"></div>
          <div><label class="f" for="npg">Page size (bytes)</label><input type="number" id="npg" value="2048"></div></div></div>
        <div id="in-seg" class="hidden">
          <label class="f" for="stab">Segment table: one line per segment as <code>limit, base</code></label>
          <textarea id="stab" rows="5">1000, 1400\n400, 6300\n400, 4300\n1100, 3200\n1000, 4700</textarea>
          <div class="form-row"><div><label class="f" for="ss">Segment number</label><input type="number" id="ss" value="3"></div><div><label class="f" for="sd">Offset (byte)</label><input type="number" id="sd" value="852"></div></div></div>
        <div class="btn-row"><button class="btn primary" id="pprac">Practice: random problem</button></div>
      </div>
      <div id="pholder"></div>
      <div class="card" id="out"></div>`;
    const segTable = () => $('#stab').value.split('\n').map((l) => nums(l)).filter((a) => a.length >= 2).map(([limit, base]) => ({ limit, base }));
    const solve = () => {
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
        const tab = segTable(); const s = +$('#ss').value; const d = +$('#sd').value;
        const r = OS.segment(tab, s, d);
        html = table(['Segment', 'Limit', 'Base'], tab.map((x, i) => [i, x.limit, x.base]));
        if (r.error) html += `<p class="feedback no">${r.error}</p>`;
        else if (r.trap) html += `<ol class="steps"><li>Segment ${s}: limit ${r.limit}, base ${r.base}.</li><li>Is the offset ${d} &lt; limit ${r.limit}? <b>No</b>.</li><li>So this is an addressing error: <b>trap to the OS</b>.</li></ol><div class="result-big"><div class="stat"><span>Result</span><b>TRAP</b></div></div>`;
        else html += `<ol class="steps"><li>Segment ${s}: limit ${r.limit}, base ${r.base}.</li><li>Is the offset ${d} &lt; limit ${r.limit}? <b>Yes</b>.</li><li>Physical = base + offset = ${r.base} + ${d} = <b>${r.physical}</b>.</li></ol><div class="result-big"><div class="stat"><span>Physical address</span><b>${r.physical}</b></div></div>`;
      }
      $('#out').innerHTML = `<h3 style="margin-top:0">Solution</h3>${html}`;
      $('#out').classList.toggle('hidden', practice);
    };
    const answers = () => {
      if (mode === 'paging') { const r = OS.paging(+$('#psz').value, nums($('#ptab').value), +$('#pla').value, +$('#pmem').value); return [['a', 'Physical address', r.physical]]; }
      if (mode === 'pages') { const r = OS.pagesNeeded(+$('#nps').value, +$('#npg').value); return [['a', 'Pages', r.pages], ['b', 'Internal fragmentation', r.IF]]; }
      const r = OS.segment(segTable(), +$('#ss').value, +$('#sd').value); return [['a', 'Physical address (type -1 for trap)', r.trap ? -1 : r.physical]];
    };
    const labels = { paging: [['a', 'Physical address']], pages: [['a', 'Pages needed'], ['b', 'Internal fragmentation (bytes)']], seg: [['a', 'Physical address (type -1 if it traps)']] };
    bindSeg(main, 'pm', (v) => { mode = v; practice = false; $('#pholder').innerHTML = ''; solve(); });
    $$('#in-paging input, #in-pages input, #in-seg input, #in-seg textarea').forEach((i) => { i.oninput = solve; });
    $('#pprac').onclick = () => {
      if (mode === 'paging') {
        const ps = [2, 4, 8, 16][OS.ri(0, 3)]; const np = OS.ri(3, 6); const nf = np + OS.ri(2, 6);
        const frames = shuffle(Array.from({ length: nf }, (_, i) => i)).slice(0, np);
        $('#psz').value = ps; $('#pmem').value = nf * ps; $('#ptab').value = frames.join(', '); $('#pla').value = OS.ri(0, np * ps - 1);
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
      wirePractice(answers, () => { practice = false; $('#out').classList.remove('hidden'); $('#out').scrollIntoView({ behavior: 'smooth' }); }, () => { practice = false; $('#pholder').innerHTML = ''; solve(); });
      $('#pbox').classList.remove('hidden'); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    solve();
  };

  /* ---------- Page replacement solver ---------- */
  const pagePage = () => {
    let algo = 'fifo'; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 4 · Solver</div><h1>Page replacement</h1>
      <p class="lead">Enter a reference string and the number of frames. See every frame after every reference.</p>
      <div class="card">
        ${seg('pa', [['fifo', 'FIFO'], ['opt', 'Optimal'], ['lru', 'LRU'], ['all', 'Compare all 3']], algo)}
        <div class="form-row">
          <div style="grid-column:1/-1"><label class="f" for="refs">Reference string</label><input type="text" id="refs" value="${MOD_REFS.join(', ')}"></div>
          <div><label class="f" for="nf">Number of frames</label><input type="number" id="nf" min="1" max="10" value="3"></div></div>
        <div class="btn-row"><button class="btn" id="rex">Module example</button><button class="btn" id="bex">Belady example</button><button class="btn primary" id="rprac">Practice: random problem</button></div>
      </div>
      <div id="pholder"></div>
      <div class="card" id="out"></div>`;
    const solve = () => {
      const refs = nums($('#refs').value); const nf = Math.min(10, Math.max(1, +$('#nf').value || 1));
      if (!refs.length) { $('#out').innerHTML = '<p>Enter a reference string.</p>'; return; }
      const names = { fifo: 'FIFO', opt: 'Optimal', lru: 'LRU' };
      let html;
      if (algo === 'all') {
        const rs = ['fifo', 'opt', 'lru'].map((a) => [a, OS.pageReplace(refs, nf, a)]);
        html = `<h3 style="margin-top:0">Comparison with ${nf} frames</h3>${table(['Algorithm', 'Page faults', 'Hits'], rs.map(([a, r]) => [names[a], `<b>${r.faults}</b>`, r.hits]))}
          ${rs.map(([a, r]) => `<h4>${names[a]}: ${r.faults} faults</h4>${frameGrid(r, nf)}`).join('')}
          <h4>FIFO with 1 to 7 frames (Belady check)</h4>${beladyHTML(refs, 7)}`;
      } else {
        const r = OS.pageReplace(refs, nf, algo);
        html = `<h3 style="margin-top:0">${names[algo]} with ${nf} frames</h3>${pageHTML(r, nf, { openLog: true })}`;
      }
      $('#out').innerHTML = html;
      $('#out').classList.toggle('hidden', practice);
    };
    bindSeg(main, 'pa', (v) => { algo = v; solve(); });
    $('#refs').oninput = solve; $('#nf').oninput = solve;
    $('#rex').onclick = () => { $('#refs').value = MOD_REFS.join(', '); $('#nf').value = 3; solve(); };
    $('#bex').onclick = () => { $('#refs').value = '1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5'; $('#nf').value = 4; algo = 'all'; $$('[data-seg="pa"] button').forEach((b) => b.classList.toggle('on', b.dataset.v === 'all')); solve(); };
    $('#rprac').onclick = () => {
      if (algo === 'all') { algo = 'fifo'; $$('[data-seg="pa"] button').forEach((b) => b.classList.toggle('on', b.dataset.v === 'fifo')); }
      $('#refs').value = OS.randomRefs().join(', '); $('#nf').value = OS.ri(3, 4);
      practice = true; $('#pholder').innerHTML = practiceBox([['f', 'Number of page faults']]);
      wirePractice(() => [['f', 'Page faults', OS.pageReplace(nums($('#refs').value), +$('#nf').value, algo).faults]],
        () => { practice = false; $('#out').classList.remove('hidden'); $('#out').scrollIntoView({ behavior: 'smooth' }); }, () => { practice = false; $('#pholder').innerHTML = ''; solve(); });
      $('#pbox').classList.remove('hidden'); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    solve();
  };

  /* ---------- Disk solver ---------- */
  const pageDisk = () => {
    let algo = 'fcfs'; let dir = 'up'; let practice = false;
    main.innerHTML = `
      <div class="eyebrow">Module 5 · Solver</div><h1>Disk scheduling</h1>
      <p class="lead">Enter the head position and the request queue. See the head path and the total head movement.</p>
      <div class="card">
        ${seg('da', Object.entries(OS.DISK_ALGOS).concat([['all', 'Compare all']]), algo)}
        <label class="f">Starting direction (SCAN, C-SCAN, LOOK, C-LOOK)</label>${seg('dd', [['up', 'Toward higher tracks ↑'], ['down', 'Toward track 0 ↓']], dir)}
        <div class="form-row">
          <div><label class="f" for="dh">Head starts at</label><input type="number" id="dh" value="53"></div>
          <div><label class="f" for="dm">Last track number</label><input type="number" id="dm" value="199"></div>
          <div style="grid-column:1/-1"><label class="f" for="dq">Request queue</label><input type="text" id="dq" value="${MOD_DISK.join(', ')}"></div></div>
        <div class="btn-row"><button class="btn" id="dex">Module example</button><button class="btn primary" id="dprac">Practice: random problem</button></div>
        <p class="small muted">C-SCAN and C-LOOK count the jump back in the total, as the module does.</p>
      </div>
      <div id="pholder"></div>
      <div class="card" id="out"></div>`;
    const solve = () => {
      const head = +$('#dh').value || 0; const max = +$('#dm').value || 199; const q = nums($('#dq').value).filter((x) => x >= 0 && x <= max);
      if (!q.length) { $('#out').innerHTML = '<p>Enter at least one request between 0 and the last track.</p>'; return; }
      let html;
      if (algo === 'all') {
        const rs = Object.keys(OS.DISK_ALGOS).map((a) => [a, OS.disk(head, q, max, a, dir)]);
        const best = Math.min(...rs.map(([, r]) => r.total));
        html = `<h3 style="margin-top:0">Comparison (head ${head}, direction ${dir === 'up' ? 'up' : 'toward 0'})</h3>${table(['Algorithm', 'Order served', 'Total head movement'], rs.map(([a, r]) => [`<b>${OS.DISK_ALGOS[a]}</b>`, r.path.join(' → '), r.total === best ? `<b>${r.total}</b> <span class="tag ok">lowest</span>` : r.total]))}`;
      } else {
        const r = OS.disk(head, q, max, algo, dir);
        html = `<h3 style="margin-top:0">${OS.DISK_ALGOS[algo]}${['scan', 'cscan', 'look', 'clook'].includes(algo) ? `, moving ${dir === 'up' ? 'toward higher tracks' : 'toward track 0'}` : ''}</h3>${diskHTML(head, r, max)}`;
      }
      $('#out').innerHTML = html;
      $('#out').classList.toggle('hidden', practice);
    };
    bindSeg(main, 'da', (v) => { algo = v; solve(); });
    bindSeg(main, 'dd', (v) => { dir = v; solve(); });
    ['#dh', '#dm', '#dq'].forEach((s) => { $(s).oninput = solve; });
    $('#dex').onclick = () => { $('#dh').value = 53; $('#dm').value = 199; $('#dq').value = MOD_DISK.join(', '); solve(); };
    $('#dprac').onclick = () => {
      if (algo === 'all') { algo = 'sstf'; $$('[data-seg="da"] button').forEach((b) => b.classList.toggle('on', b.dataset.v === 'sstf')); }
      const r = OS.randomDisk(); $('#dh').value = r.head; $('#dm').value = r.max; $('#dq').value = r.reqs.join(', ');
      practice = true; $('#pholder').innerHTML = practiceBox([['t', 'Total head movement']]);
      wirePractice(() => [['t', 'THM', OS.disk(+$('#dh').value, nums($('#dq').value), +$('#dm').value, algo, dir).total]],
        () => { practice = false; $('#out').classList.remove('hidden'); $('#out').scrollIntoView({ behavior: 'smooth' }); }, () => { practice = false; $('#pholder').innerHTML = ''; solve(); });
      $('#pbox').classList.remove('hidden'); solve(); $('#pbox').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    solve();
  };

  /* ---------------- Flashcards ---------------- */
  const pageFlash = (params) => {
    let mod = params.get('m') ? +params.get('m') : 0;
    let reverse = false;
    let deck = []; let pos = 0; let flipped = false;
    const keyOf = (c) => `${c.m}:${c.t}`;
    const box = (c) => (S.flash[keyOf(c)] || 0);
    const build = () => {
      const cards = window.FLASHCARDS.filter((c) => !mod || c.m === mod);
      deck = shuffle(cards).sort((a, b) => box(a) - box(b));
      pos = 0; flipped = false;
    };
    const draw = () => {
      const cards = window.FLASHCARDS.filter((c) => !mod || c.m === mod);
      const mastered = cards.filter((c) => box(c) >= 2).length;
      const c = deck[pos];
      main.innerHTML = `
        <div class="eyebrow">Practice</div><h1>Flashcards</h1>
        ${seg('fm', [[0, 'All']].concat(MODS.map((m) => [m.id, 'M' + m.id])).map(([v, l]) => [String(v), l]), String(mod))}
        <div class="q-meta"><span>Card ${Math.min(pos + 1, deck.length)} of ${deck.length}</span><span>Mastered ${mastered}/${cards.length}</span></div>
        <div class="bar"><i style="width:${cards.length ? (mastered / cards.length) * 100 : 0}%"></i></div>
        ${c ? `<div class="flash-stage"><div class="flashcard ${flipped ? 'flipped' : ''}" id="card" role="button" tabindex="0" aria-label="Flip card">
          <div class="flash-face"><div class="small muted">M${c.m} · ${reverse ? 'What term is this?' : 'What does this mean?'}</div><div class="${reverse ? 'a' : 'q'}" style="margin-top:10px">${esc(reverse ? c.d : c.t)}</div><div class="hint">Tap / press Space to flip</div></div>
          <div class="flash-face back"><div class="small muted">Answer</div><div class="${reverse ? 'q' : 'a'}" style="margin-top:10px">${esc(reverse ? c.t : c.d)}</div></div>
        </div></div>
        <div class="btn-row" style="justify-content:center">
          <button class="btn bad" id="again">✗ Didn't know <span class="kbd-hint">(1)</span></button>
          <button class="btn good" id="knew">✓ Knew it <span class="kbd-hint">(2)</span></button></div>`
    : `<div class="card" style="margin-top:16px;text-align:center"><h3>Deck finished!</h3><p>Cards you missed are shuffled to the front next round.</p><button class="btn primary" id="again2">Go again</button></div>`}
        <div class="btn-row"><label class="small" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="rev" ${reverse ? 'checked' : ''}> Show the definition first (harder)</label>
          <button class="btn ghost" id="resetF">Reset progress</button></div>`;
      bindSeg(main, 'fm', (v) => { mod = +v; build(); draw(); });
      const card = $('#card');
      if (card) {
        const flip = () => { flipped = !flipped; card.classList.toggle('flipped', flipped); };
        card.onclick = flip;
        card.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
        const grade = (ok) => { const k = keyOf(c); S.flash[k] = ok ? Math.min(5, box(c) + 1) : 0; store.save(); pos++; flipped = false; draw(); };
        $('#again').onclick = () => grade(false); $('#knew').onclick = () => grade(true);
        main.onkeydown = null;
        document.onkeydown = (e) => {
          if (!location.hash.startsWith('#/flash') || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
          if (e.key === ' ') { e.preventDefault(); flip(); } else if (e.key === '1') grade(false); else if (e.key === '2') grade(true);
        };
      } else {
        $('#again2').onclick = () => { build(); draw(); };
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
      return { id, m: 2, kind: 'num', html: true, q: `Using <b>${OS.CPU_ALGOS[algo].full}</b>${algo === 'rr' ? ` with quantum <b>${q}</b>` : ''}, what is the <b>average ${ask === 'wt' ? 'waiting' : 'turnaround'} time</b>?${procTable(procs, OS.CPU_ALGOS[algo].usesPr)}<span class="small muted">Lower priority number = higher priority. You may type a fraction like 23/4.</span>`, num: ask === 'wt' ? r.avgWT : r.avgTAT, why: cpuResultHTML(r, procs, algo) };
    }
    if (kind === 'page') {
      const algo = ['fifo', 'opt', 'lru'][OS.ri(0, 2)]; const refs = OS.randomRefs(12); const nf = 3;
      const r = OS.pageReplace(refs, nf, algo);
      return { id, m: 4, kind: 'num', html: true, q: `With <b>${nf} frames</b> and <b>${{ fifo: 'FIFO', opt: 'Optimal', lru: 'LRU' }[algo]}</b> page replacement, how many <b>page faults</b> occur for the reference string:<br><b class="mono">${refs.join(', ')}</b>`, num: r.faults, why: pageHTML(r, nf) };
    }
    if (kind === 'disk') {
      const algos = Object.keys(OS.DISK_ALGOS); const algo = algos[OS.ri(0, algos.length - 1)]; const d = OS.randomDisk(); const dir = Math.random() < 0.5 ? 'up' : 'down';
      const r = OS.disk(d.head, d.reqs, d.max, algo, dir);
      return { id, m: 5, kind: 'num', html: true, q: `Disk with tracks 0–${d.max}. The head is at <b>${d.head}</b>${['scan', 'cscan', 'look', 'clook'].includes(algo) ? `, moving <b>${dir === 'up' ? 'toward higher tracks' : 'toward track 0'}</b>` : ''}. Queue: <b class="mono">${d.reqs.join(', ')}</b>. Using <b>${OS.DISK_ALGOS[algo]}</b>, what is the <b>total head movement</b>?`, num: r.total, why: diskHTML(d.head, r, d.max) };
    }
    if (kind === 'paging') {
      const ps = [4, 8, 16][OS.ri(0, 2)]; const np = 4; const frames = shuffle([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, np); const la = OS.ri(0, np * ps - 1);
      const r = OS.paging(ps, frames, la, 8 * ps);
      return { id, m: 3, kind: 'num', html: true, q: `Page size = <b>${ps}</b>. Page table: ${frames.map((f, i) => `page ${i} → frame ${f}`).join(', ')}. What is the <b>physical address</b> of logical address <b>${la}</b>?`, num: r.physical, why: pagingHTML(r) };
    }
    const parts = Array.from({ length: 4 }, () => OS.ri(3, 10)); const jobs = Array.from({ length: 4 }, () => OS.ri(1, 8)); const strat = Math.random() < 0.5 ? 'first' : 'best';
    const r = OS.fixed(parts, jobs, strat);
    return { id, m: 3, kind: 'num', html: true, q: `Fixed partitions (top to bottom): <b>${parts.map((p) => p + 'K').join(', ')}</b>. Jobs in FCFS order: <b>${jobs.map((j) => j + 'K').join(', ')}</b>. Using <b>${strat === 'first' ? 'first-fit' : 'best-fit'}</b>, what is the total <b>internal fragmentation</b> (in K)?`, num: r.IF, why: fixedHTML(parts, jobs, r, 0) };
  };

  /* ---------------- Quiz engine ---------------- */
  const pageQuizSetup = (params) => {
    const pre = params.get('m');
    const sel = new Set(pre ? [+pre] : MODS.map((m) => m.id));
    let count = '15'; let terms = true; let probs = true;
    const draw = () => {
      main.innerHTML = `<div class="eyebrow">Practice</div><h1>Quiz</h1><p class="lead">Instant feedback and an explanation after every question.</p>
        <div class="card">
          <label class="f">Modules</label>
          <div class="seg" id="msel">${MODS.map((m) => `<button type="button" data-v="${m.id}" class="${sel.has(m.id) ? 'on' : ''}">M${m.id} ${esc(m.short)}</button>`).join('')}</div>
          <label class="f">Number of questions</label>${seg('cnt', [['10', '10'], ['15', '15'], ['25', '25'], ['50', '50'], ['all', 'All']], count)}
          <label class="small" style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="terms" ${terms ? 'checked' : ''}> Include "which term is this?" questions</label>
          <label class="small" style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" id="probs" ${probs ? 'checked' : ''}> Include computation problems (Modules 2–5)</label>
          <div class="btn-row"><button class="btn primary" id="go">Start quiz</button></div>
        </div>`;
      $$('#msel button').forEach((b) => { b.onclick = () => { const v = +b.dataset.v; if (sel.has(v)) { if (sel.size > 1) sel.delete(v); } else sel.add(v); draw(); }; });
      bindSeg(main, 'cnt', (v) => { count = v; });
      $('#terms').onchange = (e) => { terms = e.target.checked; };
      $('#probs').onchange = (e) => { probs = e.target.checked; };
      $('#go').onclick = () => {
        let pool = fromBank().filter((q) => sel.has(q.m));
        if (terms) pool = pool.concat(shuffle(fromCards().filter((q) => sel.has(q.m))).slice(0, Math.ceil(pool.length / 2)));
        pool = shuffle(pool);
        const n = count === 'all' ? pool.length : +count;
        let qs = pool.slice(0, n);
        if (probs) {
          const kinds = [[2, 'cpu'], [3, 'paging'], [3, 'fixed'], [4, 'page'], [5, 'disk']].filter(([m]) => sel.has(m));
          if (kinds.length) {
            const k = Math.max(1, Math.round(qs.length / 5));
            const gen = Array.from({ length: k }, (_, i) => makeProblem(kinds[i % kinds.length][1]));
            qs = shuffle(qs.slice(0, qs.length - k).concat(gen));
          }
        }
        runQuiz(qs, { title: 'Quiz', instant: true });
      };
    };
    draw();
  };

  const prepQuestion = (q) => {
    if (q.kind === 'mc' && !q.noShuffle) {
      const order = shuffle(q.o.map((_, i) => i));
      return Object.assign({}, q, { o: order.map((i) => q.o[i]), a: order.indexOf(q.a) });
    }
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

  const runQuiz = (questions, opts) => {
    const qs = questions.map(prepQuestion);
    const resp = new Array(qs.length).fill(undefined);
    const checked = new Array(qs.length).fill(false);
    let i = 0; let timer = null; let left = opts.seconds || 0;
    const finish = () => {
      if (timer) clearInterval(timer);
      document.onkeydown = null;
      qs.forEach((q, k) => { if (!checked[k]) record(q, isRight(q, resp[k])); });
      const right = qs.filter((q, k) => isRight(q, resp[k])).length;
      const pct = Math.round((right / qs.length) * 100);
      const byMod = MODS.map((m) => { const mine = qs.map((q, k) => [q, k]).filter(([q]) => q.m === m.id); return [m, mine.length, mine.filter(([q, k]) => isRight(q, resp[k])).length]; }).filter(([, n]) => n);
      main.innerHTML = `<div class="eyebrow">${esc(opts.title)} · results</div><h1>You scored ${right} / ${qs.length}</h1>
        <div class="card"><div class="score-ring" style="color:${pct >= 75 ? 'var(--good)' : 'var(--bad)'}">${pct}%</div>
        <p>${pct >= 85 ? 'Excellent. You are exam-ready on these topics.' : pct >= 75 ? 'Good. Review the questions you missed below.' : 'Keep going: reread the lessons for your weakest modules, then retry "My mistakes".'}</p>
        ${table(['Module', 'Score', ''], byMod.map(([m, n, r]) => [`M${m.id} ${esc(m.short)}`, `${r}/${n}`, `<div class="bar" style="min-width:90px"><i style="width:${(r / n) * 100}%;background:${r / n >= 0.75 ? 'var(--good)' : 'var(--bad)'}"></i></div>`]))}
        <div class="btn-row"><a class="btn primary" href="#/mistakes">Redo my mistakes (${S.mistakes.length})</a><a class="btn" href="#/quiz">New quiz</a></div></div>
        <h2>Review</h2>${qs.map((q, k) => {
          const ok = isRight(q, resp[k]);
          return `<details class="expl" ${ok ? '' : 'open'}><summary>${ok ? '✅' : '❌'} Q${k + 1} · M${q.m}</summary><div class="q-text">${q.html ? q.q : esc(q.q)}</div>
            <p>Your answer: <b>${resp[k] === undefined || resp[k] === '' ? '—' : q.kind === 'mc' ? esc(q.o[resp[k]]) : esc(resp[k])}</b> · Correct: <b>${correctText(q)}</b></p><div class="explain">${q.html || q.kind === 'num' ? q.why : esc(q.why)}</div></details>`;
        }).join('')}`;
      window.scrollTo(0, 0);
    };
    const draw = () => {
      const q = qs[i];
      const done = checked[i];
      const ok = done && isRight(q, resp[i]);
      const answered = resp.filter((r) => r !== undefined && r !== '').length;
      let body;
      if (q.kind === 'mc') {
        body = `<div class="opts">${q.o.map((o, k) => {
          let cls = '';
          if (opts.instant && done) { if (k === q.a) cls = 'correct'; else if (k === resp[i]) cls = 'wrong'; } else if (resp[i] === k) cls = 'sel';
          return `<button class="opt ${cls}" data-k="${k}" ${opts.instant && done ? 'disabled' : ''}><span class="k">${'ABCD'[k] || k + 1}</span><span>${esc(o)}</span></button>`;
        }).join('')}</div>`;
      } else {
        body = `<div class="answer-row"><div><label class="f" for="typed">${q.kind === 'num' ? 'Your answer (number)' : 'Type your answer'}</label><input type="text" id="typed" autocomplete="off" ${q.kind === 'num' ? 'inputmode="decimal"' : ''} value="${resp[i] !== undefined ? esc(resp[i]) : ''}" ${opts.instant && done ? 'disabled' : ''}></div>
          ${opts.instant && !done ? '<div style="flex:0 0 auto"><button class="btn primary" id="submitTyped">Check</button></div>' : ''}</div>`;
      }
      const fb = opts.instant && done ? `<div class="feedback ${ok ? 'ok' : 'no'}">${ok ? '✓ Correct!' : `✗ The answer is: ${correctText(q)}`}</div><div class="explain">${q.html || q.kind === 'num' ? q.why : esc(q.why)}</div>` : '';
      main.innerHTML = `<div class="eyebrow">${esc(opts.title)}</div>
        <div class="q-meta"><span>Question ${i + 1} of ${qs.length} · M${q.m}</span>${opts.seconds ? `<span class="timer" id="timer"></span>` : `<span>${answered} answered</span>`}</div>
        <div class="bar"><i style="width:${((i + 1) / qs.length) * 100}%"></i></div>
        <div class="card q-card"><div class="q-text">${q.html ? q.q : esc(q.q)}</div>${body}${fb}</div>
        <div class="btn-row" style="justify-content:space-between">
          <button class="btn ghost" id="prev" ${i === 0 ? 'disabled' : ''}>← Back</button>
          ${i < qs.length - 1 ? `<button class="btn ${opts.instant && !done ? '' : 'primary'}" id="next">${opts.instant && !done ? 'Skip →' : 'Next →'}</button>` : `<button class="btn primary" id="fin">Finish &amp; see score</button>`}
        </div>
        ${opts.seconds ? `<div class="card"><div class="small muted" style="margin-bottom:8px">Jump to a question (blue = answered)</div><div class="seg">${qs.map((_, k) => `<button type="button" data-jump="${k}" class="${resp[k] !== undefined && resp[k] !== '' ? 'on' : ''}" style="min-width:42px;${k === i ? 'outline:2px solid var(--accent)' : ''}">${k + 1}</button>`).join('')}</div>
          <div class="btn-row"><button class="btn bad" id="fin2">Submit exam now</button></div></div>` : ''}`;
      const commit = (val) => {
        resp[i] = val;
        if (opts.instant) { checked[i] = true; record(q, isRight(q, val)); }
        draw();
      };
      $$('.opt', main).forEach((b) => { b.onclick = () => commit(+b.dataset.k); });
      const typed = $('#typed');
      if (typed) {
        if (opts.instant) { $('#submitTyped') && ($('#submitTyped').onclick = () => commit(typed.value.trim())); typed.onkeydown = (e) => { if (e.key === 'Enter' && !done) commit(typed.value.trim()); }; }
        else typed.oninput = () => { resp[i] = typed.value.trim(); };
        if (!done) typed.focus({ preventScroll: true });
      }
      $('#prev').onclick = () => { i--; draw(); };
      if ($('#next')) $('#next').onclick = () => { i++; draw(); window.scrollTo(0, 0); };
      if ($('#fin')) $('#fin').onclick = () => { if (opts.seconds && resp.some((r) => r === undefined || r === '') && !confirm('Some questions are unanswered. Submit anyway?')) return; finish(); };
      if ($('#fin2')) $('#fin2').onclick = () => { if (confirm('Submit the exam now?')) finish(); };
      $$('[data-jump]', main).forEach((b) => { b.onclick = () => { i = +b.dataset.jump; draw(); }; });
      if (opts.seconds) tick();
      document.onkeydown = (e) => {
        if (!/^#\/(quiz|mock|mistakes)/.test(location.hash) || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
        if (q.kind === 'mc' && !(opts.instant && done)) { const k = 'abcd'.indexOf(e.key.toLowerCase()); if (k >= 0 && k < q.o.length) commit(k); }
        if (e.key === 'ArrowRight' && i < qs.length - 1) { i++; draw(); }
        if (e.key === 'ArrowLeft' && i > 0) { i--; draw(); }
      };
    };
    const tick = () => { const el = $('#timer'); if (el) el.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; };
    if (opts.seconds) {
      timer = setInterval(() => { left--; tick(); if (left <= 0) { clearInterval(timer); alert('Time is up! Your exam will be submitted.'); finish(); } }, 1000);
      const stop = () => { clearInterval(timer); window.removeEventListener('hashchange', stop); };
      window.addEventListener('hashchange', stop);
    }
    draw();
  };

  const pageMock = () => {
    main.innerHTML = `<div class="eyebrow">Practice</div><h1>Mock exam</h1>
      <p class="lead">50 items from all six modules: 40 theory questions and 10 computation problems. You get no feedback until you submit, like the real exam.</p>
      <div class="card"><ul>
        <li><b>Time limit:</b> 60 minutes (it submits automatically when time runs out).</li>
        <li>You can move between questions and change answers before submitting.</li>
        <li>Have scratch paper ready for the computation problems.</li>
        <li>At the end you get your score per module, and missed items go to "My mistakes".</li></ul>
        <div class="btn-row"><button class="btn primary" id="startMock">Start the mock exam</button></div></div>`;
    $('#startMock').onclick = () => {
      const bank = fromBank(); const cards = fromCards();
      let qs = [];
      MODS.forEach((m) => {
        qs = qs.concat(shuffle(bank.filter((q) => q.m === m.id)).slice(0, 5));
        qs = qs.concat(shuffle(cards.filter((q) => q.m === m.id)).slice(0, 2));
      });
      qs = shuffle(qs).slice(0, 40);
      const probs = ['cpu', 'cpu', 'cpu', 'fixed', 'paging', 'page', 'page', 'disk', 'disk', 'disk'].map(makeProblem);
      runQuiz(qs.concat(probs), { title: 'Mock exam', instant: false, seconds: 60 * 60 });
    };
  };

  const pageMistakes = () => {
    const list = S.mistakes;
    main.innerHTML = `<div class="eyebrow">Practice</div><h1>My mistakes</h1>
      <p class="lead">${list.length ? `${list.length} question(s) you got wrong. Answer them correctly to clear them.` : 'Nothing here. Questions you get wrong in quizzes and the mock exam will appear here.'}</p>
      ${list.length ? `<div class="btn-row"><button class="btn primary" id="retry">Retry all ${list.length}</button><button class="btn ghost" id="clear">Clear list</button></div>
      ${MODS.map((m) => { const n = list.filter((q) => q.m === m.id).length; return n ? `<span class="tag" style="margin:0 6px 6px 0">M${m.id}: ${n}</span>` : ''; }).join('')}
      <div style="margin-top:12px">${list.map((q, k) => `<details class="expl"><summary>M${q.m} · ${q.html ? 'Problem / term question' : esc(q.q.slice(0, 90))}${!q.html && q.q.length > 90 ? '…' : ''}</summary><div class="q-text">${q.html ? q.q : esc(q.q)}</div><p>Correct answer: <b>${correctText(q)}</b></p><div class="explain">${q.html || q.kind === 'num' ? q.why : esc(q.why)}</div></details>`).join('')}</div>` : '<a class="btn primary" href="#/quiz">Take a quiz</a>'}`;
    if (list.length) {
      $('#retry').onclick = () => runQuiz(shuffle(list.slice()), { title: 'Mistakes retry', instant: true });
      $('#clear').onclick = () => { if (confirm('Clear all mistakes?')) { S.mistakes = []; store.save(); pageMistakes(); } };
    }
  };

  /* ---------------- router ---------------- */
  const route = () => {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    const params = new URLSearchParams(qs || '');
    const parts = path.split('/').filter(Boolean);
    document.onkeydown = null;
    setNavOpen(false);
    let navKey = parts.join('/') || 'home';
    if (parts[0] === 'm') pageModule(+parts[1]);
    else if (parts[0] === 'learn') pageLearn();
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
    const tab = navKey === 'home' ? 'home' : parts[0] === 'm' || parts[0] === 'learn' ? 'learn' : parts[0] === 'solve' ? 'solve' : 'practice';
    $$('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === tab));
    const t = { home: 'Home', learn: 'Learn' }[tab];
    document.title = (parts[0] === 'm' && MODS[+parts[1] - 1] ? `M${parts[1]} ${MODS[+parts[1] - 1].short}` : t || (parts[1] ? SOLVERS.find((s) => s[0] === parts[1])?.[1] || parts[0] : parts[0] || 'Home')) + ' · OS Reviewer';
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  };
  window.addEventListener('hashchange', route);
  route();
})();
