/* Pure algorithm code for every computational topic in Modules 2 to 5.
   No DOM access here, so the same file can be tested with Node. */
(function (root) {
  'use strict';
  const S = {};
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const round2 = (x) => Math.round(x * 100) / 100;
  S.round2 = round2;

  /* ------------------------------------------------------------------
     CPU SCHEDULING (Module 2)
     procs: [{id, at, bt, pr}]  (pr: lower number = higher priority)
     algo: fcfs | sjf | prio | srtf | pprio | rr
  ------------------------------------------------------------------ */
  S.CPU_ALGOS = {
    fcfs: { name: 'FCFS', full: 'First-Come, First-Served', pre: false },
    sjf: { name: 'SJF', full: 'Shortest Job First (non-preemptive)', pre: false },
    prio: { name: 'Priority (NP)', full: 'Priority, non-preemptive', pre: false, usesPr: true },
    srtf: { name: 'SRTF', full: 'Shortest Remaining Time First (preemptive SJF)', pre: true },
    pprio: { name: 'Priority (P)', full: 'Priority, preemptive', pre: true, usesPr: true },
    rr: { name: 'Round Robin', full: 'Round Robin (time quantum)', pre: true, usesQ: true }
  };

  S.cpu = function (procs, algo, quantum) {
    const P = procs.map((p, i) => ({ id: p.id, at: +p.at, bt: +p.bt, pr: +(p.pr || 0), idx: i, rem: +p.bt, ct: null, first: null }));
    const n = P.length;
    const segs = [];
    const log = [];
    const push = (id, s, e) => {
      if (e <= s) return;
      const last = segs[segs.length - 1];
      if (last && last.id === id && last.end === s) last.end = e;
      else segs.push({ id, start: s, end: e });
    };
    const cmp = {
      fcfs: (a, b) => a.at - b.at || a.idx - b.idx,
      sjf: (a, b) => a.bt - b.bt || a.at - b.at || a.idx - b.idx,
      prio: (a, b) => a.pr - b.pr || a.at - b.at || a.idx - b.idx,
      srtf: (a, b) => a.rem - b.rem || a.at - b.at || a.idx - b.idx,
      pprio: (a, b) => a.pr - b.pr || a.at - b.at || a.idx - b.idx
    };
    let t = 0;
    let done = 0;
    const ready = () => P.filter((p) => p.at <= t && p.rem > 0);
    const nextArrival = () => Math.min(...P.filter((p) => p.rem > 0).map((p) => p.at));
    const names = (arr) => arr.map((p) => p.id).join(', ');
    const steps = []; // one entry per decision, used by the guided walkthrough
    const snap = (arr) => arr.map((p) => ({ id: p.id, at: p.at, bt: p.bt, pr: p.pr, rem: p.rem }));
    const waitingLater = () => P.filter((p) => p.at > t && p.rem > 0).map((p) => ({ id: p.id, at: p.at }));

    if (algo === 'fcfs' || algo === 'sjf' || algo === 'prio') {
      while (done < n) {
        const r = ready();
        if (!r.length) {
          const nt = nextArrival();
          log.push(`t=${t}: no process has arrived yet, so the CPU sits idle until t=${nt}.`);
          steps.push({ kind: 'idle', start: t, end: nt });
          push(null, t, nt); t = nt; continue;
        }
        r.sort(cmp[algo]);
        const p = r[0];
        let why;
        if (r.length === 1) why = `${p.id} is the only process waiting`;
        else if (algo === 'fcfs') why = `${p.id} arrived first (at t=${p.at}) among ${names(r)}`;
        else if (algo === 'sjf') why = `${p.id} has the shortest burst (${p.bt}) among ${names(r)}` + (r[1] && r[1].bt === p.bt ? ' (tie, so the one that arrived first wins)' : '');
        else why = `${p.id} has the highest priority (lowest number, ${p.pr}) among ${names(r)}` + (r[1] && r[1].pr === p.pr ? ' (tie, so the one that arrived first wins)' : '');
        log.push(`t=${t}: ${why}. It runs to completion from ${t} to ${t + p.bt} (non-preemptive: nobody can interrupt it).`);
        steps.push({ kind: 'run', start: t, end: t + p.bt, pick: p.id, ready: snap(r), later: waitingLater(), why: 'finish', remBefore: p.rem });
        p.first = t; push(p.id, t, t + p.bt); t += p.bt; p.rem = 0; p.ct = t; done++;
      }
    } else if (algo === 'rr') {
      const q = Math.max(1, +quantum || 1);
      const queue = [];
      const admitted = new Set();
      const admit = () => {
        P.filter((p) => p.at <= t && !admitted.has(p.idx)).sort(cmp.fcfs).forEach((p) => { admitted.add(p.idx); queue.push(p); });
      };
      admit();
      while (done < n) {
        if (!queue.length) {
          const nt = Math.min(...P.filter((p) => !admitted.has(p.idx)).map((p) => p.at));
          log.push(`t=${t}: the ready queue is empty, CPU idle until t=${nt}.`);
          steps.push({ kind: 'idle', start: t, end: nt });
          push(null, t, nt); t = nt; admit(); continue;
        }
        const line = snap(queue); const later = waitingLater();
        const p = queue.shift();
        const run = Math.min(q, p.rem);
        const st = { kind: 'run', start: t, end: t + run, pick: p.id, ready: line, later, remBefore: p.rem, q };
        steps.push(st);
        if (p.first === null) p.first = t;
        push(p.id, t, t + run);
        const start = t;
        t += run; p.rem -= run;
        admit();
        let msg = `t=${start}–${t}: ${p.id} runs for ${run}`;
        st.newcomers = P.filter((x) => x.at > st.start && x.at <= t).map((x) => x.id);
        if (p.rem > 0) {
          st.why = 'quantum'; st.left = p.rem;
          queue.push(p);
          msg += ` (a full quantum). It still needs ${p.rem}, so it goes to the BACK of the queue.`;
        } else {
          st.why = 'finish';
          p.ct = t; done++;
          msg += run < q ? ` and finishes early (it only needed ${run}).` : ' and finishes.';
        }
        st.queueAfter = queue.map((x) => x.id);
        msg += queue.length ? ` Queue now: ${names(queue)}.` : '';
        log.push(msg);
      }
    } else {
      // srtf / pprio: step one time unit at a time
      const key = algo === 'srtf' ? (p) => p.rem : (p) => p.pr;
      let cur = null;
      while (done < n) {
        const r = ready();
        if (!r.length) {
          const nt = nextArrival();
          log.push(`t=${t}: no process is ready, CPU idle until t=${nt}.`);
          steps.push({ kind: 'idle', start: t, end: nt });
          push(null, t, nt); t = nt; cur = null; continue;
        }
        r.sort(cmp[algo]);
        let best = r[0];
        if (cur && cur.rem > 0 && key(best) >= key(cur)) best = cur;
        if (best !== cur) {
          const label = algo === 'srtf' ? `remaining time ${best.rem}` : `priority ${best.pr}`;
          if (cur && cur.rem > 0) {
            const curLabel = algo === 'srtf' ? `${cur.rem} left` : `priority ${cur.pr}`;
            log.push(`t=${t}: ${best.id} (${label}) beats the running ${cur.id} (${curLabel}), so ${cur.id} is PREEMPTED and goes back to the ready queue.`);
          } else {
            log.push(`t=${t}: ready = ${names(r)}. ${best.id} has the ${algo === 'srtf' ? 'shortest remaining time' : 'highest priority'} (${label}), so it gets the CPU.`);
          }
        }
        const lastStep = steps[steps.length - 1];
        if (best !== cur || !lastStep || lastStep.kind !== 'run' || lastStep.pick !== best.id) {
          if (cur && cur.rem > 0 && lastStep && lastStep.kind === 'run' && lastStep.pick === cur.id) { lastStep.why = 'preempt'; lastStep.by = best.id; lastStep.left = cur.rem; }
          steps.push({ kind: 'run', start: t, end: t + 1, pick: best.id, ready: snap(r), later: waitingLater(), remBefore: best.rem, why: null });
        } else lastStep.end = t + 1;
        cur = best;
        if (cur.first === null) cur.first = t;
        push(cur.id, t, t + 1); t += 1; cur.rem -= 1;
        if (cur.rem === 0) { steps[steps.length - 1].why = 'finish'; cur.ct = t; done++; log.push(`t=${t}: ${cur.id} finishes.`); }
      }
    }

    const rows = P.map((p) => {
      const mine = segs.filter((s) => s.id === p.id);
      const parts = [];
      let prevEnd = p.at;
      mine.forEach((s) => { parts.push(`(${s.start}−${prevEnd})`); prevEnd = s.end; });
      const tat = p.ct - p.at;
      const wt = tat - p.bt;
      return {
        id: p.id, at: p.at, bt: p.bt, pr: p.pr, start: p.first, ct: p.ct, tat, wt, rt: p.first - p.at,
        wtExpr: mine.length > 1 ? parts.join(' + ') + ` = ${wt}` : `${p.first} − ${p.at} = ${wt}`,
        tatExpr: `${p.ct} − ${p.at} = ${tat}`
      };
    });
    const totWT = sum(rows.map((r) => r.wt));
    const totTAT = sum(rows.map((r) => r.tat));
    return { segs, steps, rows, log, totWT, totTAT, avgWT: round2(totWT / n), avgTAT: round2(totTAT / n), n };
  };

  /* ------------------------------------------------------------------
     FIXED PARTITIONS / MFT (Module 3)
     Strict FCFS: once the job at the head cannot fit, it and every job
     behind it must wait (the module's rule).
  ------------------------------------------------------------------ */
  S.fixed = function (partitions, jobs, strategy) {
    const parts = partitions.map((size, i) => ({ i, size: +size, job: null }));
    const log = [];
    const placed = [];
    let blocked = null;
    jobs.forEach((size, j) => {
      size = +size;
      const label = `Job ${j + 1} (${size}K)`;
      if (blocked !== null) {
        log.push(`${label} must wait: Job ${blocked + 1} is ahead of it in the queue and FCFS does not allow skipping ahead.`);
        return;
      }
      const free = parts.filter((p) => p.job === null && p.size >= size);
      if (!free.length) {
        blocked = j;
        log.push(`${label} does not fit in any free partition, so it waits.`);
        return;
      }
      let pick;
      if (strategy === 'first') pick = free[0];
      else if (strategy === 'best') pick = free.slice().sort((a, b) => a.size - b.size || a.i - b.i)[0];
      else pick = free.slice().sort((a, b) => b.size - a.size || a.i - b.i)[0];
      pick.job = { j, size };
      placed.push({ j, part: pick.i });
      const why = strategy === 'first' ? 'the FIRST free partition big enough'
        : strategy === 'best' ? 'the SMALLEST free partition big enough (closest fit)'
          : 'the LARGEST free partition';
      log.push(`${label} → Partition ${pick.i + 1} (${pick.size}K): ${why}. Leftover inside = ${pick.size - size}K.`);
    });
    const IF = sum(parts.filter((p) => p.job).map((p) => p.size - p.job.size));
    const waiting = blocked !== null;
    const EF = waiting ? sum(parts.filter((p) => !p.job).map((p) => p.size)) : 0;
    const total = sum(parts.map((p) => p.size));
    const used = sum(parts.filter((p) => p.job).map((p) => p.job.size));
    return {
      parts, log, IF, EF, total, used, waiting,
      util: round2((used / total) * 100),
      ifExpr: parts.filter((p) => p.job).map((p) => `(${p.size}K − ${p.job.size}K)`).join(' + ') || '0',
      efExpr: waiting ? (parts.filter((p) => !p.job).map((p) => `${p.size}K`).join(' + ') || '0') : '0 (no job is waiting)'
    };
  };

  /* ------------------------------------------------------------------
     VARIABLE PARTITIONS / MVT, optional compaction (MRVT)
     jobs: [{mem, run, at}]
  ------------------------------------------------------------------ */
  S.mvt = function (total, osSize, jobs, strategy, compaction) {
    total = +total; osSize = +osSize;
    const J = jobs.map((j, i) => ({ i, mem: +j.mem, run: +j.run, at: +(j.at || 0), start: null, end: null, addr: null, avail: null }));
    let blocks = []; // allocated {i, start, size, end}
    const log = [];
    const snaps = [];
    const queue = J.slice();
    let t = 0;
    const holes = () => {
      const res = [];
      let cur = osSize;
      blocks.slice().sort((a, b) => a.start - b.start).forEach((b) => {
        if (b.start > cur) res.push({ start: cur, size: b.start - cur });
        cur = b.start + b.size;
      });
      if (cur < total) res.push({ start: cur, size: total - cur });
      return res;
    };
    const freeTotal = () => sum(holes().map((h) => h.size));
    const snapshot = (title) => {
      const items = [{ type: 'os', start: 0, size: osSize, label: 'OS' }];
      const hs = holes();
      blocks.forEach((b) => items.push({ type: 'job', start: b.start, size: b.size, label: `Job ${b.i + 1}`, i: b.i }));
      hs.forEach((h) => items.push({ type: 'free', start: h.start, size: h.size, label: `free ${h.size}K` }));
      items.sort((a, b) => a.start - b.start);
      snaps.push({ t, title, items });
    };
    let guard = 0;
    while ((queue.length || blocks.length) && guard++ < 1000) {
      // 1. release finished jobs
      const fin = blocks.filter((b) => b.end <= t);
      if (fin.length) {
        blocks = blocks.filter((b) => b.end > t);
        fin.forEach((b) => log.push(`t=${t}: Job ${b.i + 1} finishes and frees its ${b.size}K. Neighbouring holes merge (coalescing).`));
      }
      // 2. allocate in strict FCFS order
      let changed = fin.length > 0;
      while (queue.length && queue[0].at <= t) {
        const job = queue[0];
        let hs = holes().filter((h) => h.size >= job.mem);
        if (!hs.length && compaction && freeTotal() >= job.mem) {
          let cur = osSize;
          blocks.sort((a, b) => a.start - b.start).forEach((b) => { b.start = cur; cur += b.size; });
          log.push(`t=${t}: Job ${job.i + 1} needs ${job.mem}K. No single hole is big enough, but the free space adds up to ${freeTotal()}K, so the OS COMPACTS memory (slides all jobs together) to make one big hole.`);
          snapshot('after compaction');
          hs = holes().filter((h) => h.size >= job.mem);
        }
        if (!hs.length) {
          const hsAll = holes();
          log.push(`t=${t}: Job ${job.i + 1} needs ${job.mem}K but the holes are only ${hsAll.map((h) => h.size + 'K').join(', ') || 'none'}. It waits, and so does everyone behind it (FCFS).`);
          break;
        }
        let h;
        if (strategy === 'first') h = hs.sort((a, b) => a.start - b.start)[0];
        else if (strategy === 'best') h = hs.sort((a, b) => a.size - b.size || a.start - b.start)[0];
        else h = hs.sort((a, b) => b.size - a.size || a.start - b.start)[0];
        job.start = t; job.end = t + job.run; job.addr = h.start;
        blocks.push({ i: job.i, start: h.start, size: job.mem, end: job.end });
        job.avail = freeTotal();
        log.push(`t=${t}: Job ${job.i + 1} (${job.mem}K) goes into the hole at ${h.start}K (size ${h.size}K) and will run until t=${job.end}. Free memory left: ${job.avail}K.`);
        queue.shift();
        changed = true;
      }
      if (changed) snapshot(`t = ${t}`);
      // 3. next event
      const nexts = blocks.map((b) => b.end);
      if (queue.length && queue[0].at > t) nexts.push(queue[0].at);
      if (!nexts.length) break;
      t = Math.min(...nexts);
    }
    const rows = J.map((j) => ({ job: j.i + 1, mem: j.mem, run: j.run, at: j.at, start: j.start, end: j.end, wait: j.start === null ? null : j.start - j.at, avail: j.avail }));
    const last = Math.max(...J.map((j) => j.end || 0));
    return { rows, log, snaps, last };
  };

  /* ------------------------------------------------------------------
     PAGING & SEGMENTATION (Module 3)
  ------------------------------------------------------------------ */
  const log2 = (x) => Math.log2(x);
  const bits = (x) => Math.max(1, Math.ceil(log2(Math.max(2, x))));
  S.toBin = (v, w) => v.toString(2).padStart(w, '0');

  S.paging = function (pageSize, table, logical, memSize) {
    pageSize = +pageSize; logical = +logical;
    const numPages = table.length;
    const p = Math.floor(logical / pageSize);
    const d = logical % pageSize;
    const res = { p, d, numPages, pageSize, logical, valid: p < numPages };
    if (!res.valid) return res;
    const f = +table[p];
    res.f = f;
    res.physical = f * pageSize + d;
    res.isPow2 = Number.isInteger(log2(pageSize));
    if (res.isPow2) {
      res.dBits = log2(pageSize);
      res.pBits = Math.ceil(log2(Math.max(2, numPages)));
      const frames = memSize ? Math.ceil(memSize / pageSize) : Math.max(...table) + 1;
      res.fBits = bits(frames);
      res.numFrames = frames;
    }
    return res;
  };

  S.pagesNeeded = function (processSize, pageSize) {
    processSize = +processSize; pageSize = +pageSize;
    const full = Math.floor(processSize / pageSize);
    const rest = processSize % pageSize;
    const pages = full + (rest ? 1 : 0);
    return { full, rest, pages, IF: rest ? pageSize - rest : 0 };
  };

  S.segment = function (table, s, d) {
    s = +s; d = +d;
    if (s < 0 || s >= table.length) return { error: `Segment ${s} does not exist in the table.` };
    const { limit, base } = table[s];
    if (d >= limit) return { trap: true, limit, base };
    return { trap: false, limit, base, physical: +base + d };
  };

  /* ------------------------------------------------------------------
     PAGE REPLACEMENT (Module 4): fifo | opt | lru
  ------------------------------------------------------------------ */
  S.pageReplace = function (refs, nFrames, algo) {
    const frames = new Array(nFrames).fill(null);
    const loadedAt = new Array(nFrames).fill(-1);
    const lastUsed = new Array(nFrames).fill(-1);
    const steps = [];
    const log = [];
    let faults = 0;
    refs.forEach((page, k) => {
      const slot = frames.indexOf(page);
      if (slot !== -1) {
        lastUsed[slot] = k;
        steps.push({ ref: page, frames: frames.slice(), fault: false, slot });
        log.push(`#${k + 1} ref ${page}: already in a frame → HIT (no fault).`);
        return;
      }
      faults++;
      let target = frames.indexOf(null);
      let msg = `#${k + 1} ref ${page}: not in memory → PAGE FAULT. `;
      if (target !== -1) {
        msg += 'There is still an empty frame, so it just goes in.';
      } else {
        if (algo === 'fifo') {
          target = loadedAt.indexOf(Math.min(...loadedAt));
          msg += `Frames are full. FIFO removes the OLDEST page: ${frames[target]} (brought in at #${loadedAt[target] + 1}).`;
        } else if (algo === 'lru') {
          target = lastUsed.indexOf(Math.min(...lastUsed));
          msg += `Frames are full. LRU removes the page unused for the LONGEST time: ${frames[target]} (last used at #${lastUsed[target] + 1}).`;
        } else {
          const nextUse = frames.map((pg) => {
            const n = refs.indexOf(pg, k + 1);
            return n === -1 ? Infinity : n;
          });
          const far = Math.max(...nextUse);
          const cands = frames.map((_, i) => i).filter((i) => nextUse[i] === far);
          target = cands.sort((a, b) => loadedAt[a] - loadedAt[b])[0];
          msg += far === Infinity
            ? `Frames are full. OPTIMAL looks ahead: ${frames[target]} is never used again, so it is removed.`
            : `Frames are full. OPTIMAL looks ahead: ${frames[target]} is needed again the LATEST (next at #${far + 1}), so it is removed.`;
        }
      }
      frames[target] = page;
      loadedAt[target] = k;
      lastUsed[target] = k;
      steps.push({ ref: page, frames: frames.slice(), fault: true, slot: target });
      log.push(msg);
    });
    return { steps, faults, hits: refs.length - faults, log, rate: round2((faults / refs.length) * 100) };
  };

  S.belady = function (refs, maxFrames) {
    const out = [];
    for (let f = 1; f <= maxFrames; f++) out.push({ frames: f, faults: S.pageReplace(refs, f, 'fifo').faults });
    return out;
  };

  /* ------------------------------------------------------------------
     DISK SCHEDULING (Module 5)
     algo: fcfs | sstf | scan | cscan | look | clook ; dir: up | down
  ------------------------------------------------------------------ */
  S.DISK_ALGOS = {
    fcfs: 'FCFS', sstf: 'SSTF', scan: 'SCAN', cscan: 'C-SCAN', look: 'LOOK', clook: 'C-LOOK'
  };

  S.disk = function (head, reqs, maxTrack, algo, dir) {
    head = +head; maxTrack = +maxTrack;
    reqs = reqs.map(Number);
    const order = []; // {to, kind: 'req'|'end'|'jump'}
    const up = dir !== 'down';
    const hi = reqs.filter((r) => (up ? r >= head : r > head)).sort((a, b) => a - b);
    const lo = reqs.filter((r) => (up ? r < head : r <= head)).sort((a, b) => b - a);
    const add = (arr, kind = 'req') => arr.forEach((to) => order.push({ to, kind }));
    if (algo === 'fcfs') add(reqs);
    else if (algo === 'sstf') {
      const left = reqs.slice();
      let cur = head;
      while (left.length) {
        let bi = 0;
        left.forEach((r, i) => { if (Math.abs(r - cur) < Math.abs(left[bi] - cur)) bi = i; });
        cur = left[bi]; order.push({ to: cur, kind: 'req' }); left.splice(bi, 1);
      }
    } else if (algo === 'scan') {
      if (up) { add(hi); if (lo.length) { order.push({ to: maxTrack, kind: 'end' }); add(lo); } }
      else { add(lo); if (hi.length) { order.push({ to: 0, kind: 'end' }); add(hi); } }
    } else if (algo === 'look') {
      if (up) { add(hi); add(lo); } else { add(lo); add(hi); }
    } else if (algo === 'cscan') {
      if (up) {
        add(hi);
        if (lo.length) { order.push({ to: maxTrack, kind: 'end' }); order.push({ to: 0, kind: 'jump' }); add(lo.slice().reverse()); }
      } else {
        add(lo);
        if (hi.length) { order.push({ to: 0, kind: 'end' }); order.push({ to: maxTrack, kind: 'jump' }); add(hi.slice().reverse()); }
      }
    } else if (algo === 'clook') {
      if (up) { add(hi); if (lo.length) { const l = lo.slice().reverse(); order.push({ to: l[0], kind: 'jumpreq' }); add(l.slice(1)); } }
      else { add(lo); if (hi.length) { const h = hi.slice().reverse(); order.push({ to: h[0], kind: 'jumpreq' }); add(h.slice(1)); } }
    }
    let cur = head;
    const moves = order.map((o) => {
      const m = { from: cur, to: o.to, dist: Math.abs(o.to - cur), kind: o.kind };
      cur = o.to;
      return m;
    });
    const total = sum(moves.map((m) => m.dist));
    return { moves, total, path: [head].concat(order.map((o) => o.to)) };
  };

  /* Bit vector, using the module's convention: free = 0, allocated = 1 */
  S.bitVector = function (freeBlocks, n) {
    const set = new Set(freeBlocks.map(Number));
    let s = '';
    for (let i = 0; i < n; i++) s += set.has(i) ? '0' : '1';
    return s;
  };

  /* ------------------------------------------------------------------
     Random problem generators (for practice mode)
  ------------------------------------------------------------------ */
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  S.ri = ri;
  S.randomProcs = function (n) {
    n = n || ri(3, 5);
    let at = 0;
    const out = [];
    const prs = [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
    for (let i = 0; i < n; i++) {
      out.push({ id: 'P' + (i + 1), at, bt: ri(1, 9), pr: prs[i % 5] });
      at += ri(0, 3);
    }
    return out;
  };
  S.randomRefs = function (len, maxPage) {
    len = len || ri(12, 16); maxPage = maxPage || ri(4, 6);
    const out = [];
    for (let i = 0; i < len; i++) {
      let p = ri(0, maxPage);
      if (i > 0 && Math.random() < 0.3) p = out[ri(Math.max(0, i - 3), i - 1)];
      out.push(p);
    }
    return out;
  };
  S.randomDisk = function () {
    const max = 199;
    const head = ri(20, 180);
    const n = ri(6, 8);
    const set = new Set();
    while (set.size < n) { const r = ri(0, max); if (r !== head) set.add(r); }
    return { head, reqs: Array.from(set), max };
  };

  root.OS = S;
  if (typeof module !== 'undefined') module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
