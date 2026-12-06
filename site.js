// FLAME project page: ember background, domains board, modality grid, charts drawn from the paper's tables,
// teaser loops that play only while visible, section highlighting in the nav, BibTeX copy.
// Every number below is copied from the camera-ready paper; the table or figure is named next to it.
(function () {
  'use strict';
  const SVGNS = 'http://www.w3.org/2000/svg';
  const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, attrs = {}, parent, html) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (html !== undefined) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  const sv = (tag, attrs = {}, parent, text) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  const clear = (svg) => { while (svg.firstChild) svg.removeChild(svg.firstChild); };
  const widthOf = (svg) => Math.max(280, Math.round(svg.parentNode.getBoundingClientRect().width));
  const fmt = (v, d) => v.toFixed(d);
  const minus = (s) => s.replace('-', '−');

  // ---- palette (same as the teaser)
  const MODC = { ts: '#4c9bff', txt: '#ffc23d', img: '#2fd29a', img3: '#36c2c9', tab: '#a78bfa', gen: '#f472b6' };
  const FLAME = '#ff6a2b', EMBER = '#ffad4a';
  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16), f = (c) => Math.round(Math.max(0, Math.min(255, c + (amt < 0 ? c * amt : (255 - c) * amt))));
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
  };

  // ---- line-art icons (the teaser's shots/icons.js)
  const S = 'fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"';
  const ICON = {
    heart: `<path d="M50 82 C20 62 14 46 18 34 C22 22 40 18 50 32 C60 18 78 22 82 34 C86 46 80 62 50 82 Z" ${S}/><path d="M26 50 H40 L45 40 L52 60 L57 50 H74" ${S}/>`,
    bed: `<path d="M14 72 V34 M14 58 H86 V72 M14 48 H36 C42 48 44 52 44 58" ${S}/><circle cx="68" cy="34" r="14" ${S}/><path d="M68 26 V34 L74 38" ${S}/>`,
    pheno: `<rect x="22" y="16" width="56" height="70" rx="6" ${S}/><path d="M38 16 V10 H62 V16 M34 38 H66 M34 52 H66 M34 66 H52" ${S}/>`,
    redo: `<path d="M74 40 A26 26 0 1 0 76 58" ${S}/><path d="M76 24 V42 H58" ${S}/>`,
    ribbon: `<path d="M50 50 C38 36 36 24 42 18 C46 14 54 14 58 18 C64 24 62 36 50 50 L32 84 M50 50 L68 84" ${S}/>`,
    brain: `<path d="M50 22 C42 14 28 18 28 30 C18 32 16 46 24 52 C18 60 24 72 34 72 C36 82 48 84 50 76 C52 84 64 82 66 72 C76 72 82 60 76 52 C84 46 82 32 72 30 C72 18 58 14 50 22 Z M50 22 V76" ${S}/>`,
    chat: `<path d="M14 20 H60 V50 H34 L24 60 V50 H14 Z" ${S}/><path d="M68 34 H86 V64 H78 V74 L68 64 H46 V58" ${S}/>`,
    news: `<rect x="14" y="20" width="60" height="62" rx="5" ${S}/><path d="M74 34 H86 V76 C86 80 82 82 76 82" ${S}/><path d="M24 32 H64 M24 46 H40 M24 58 H40 M24 70 H64" ${S}/><rect x="48" y="44" width="16" height="16" ${S}/>`,
    math: `<path d="M68 18 H28 L52 50 L28 82 H70" ${S}/>`,
    code: `<path d="M34 28 L12 50 L34 72 M66 28 L88 50 L66 72 M57 20 L43 80" ${S}/>`,
    bulb: `<path d="M36 62 C24 52 24 34 34 24 C44 14 60 16 68 26 C76 36 74 52 64 62 V70 H36 Z" ${S}/><path d="M40 80 H60 M45 88 H55" ${S}/>`,
    film: `<rect x="10" y="20" width="54" height="42" rx="6" ${S}/><path d="M31 32 L45 41 L31 50 Z" ${S}/><path d="M72 56 V78 M81 46 V88 M90 60 V74" ${S}/>`,
  };

  // =============== domains board (the teaser's run-up: six healthcare tasks, six beyond, "..." on each row)
  const board = document.getElementById('board');
  if (board) {
    const HEALTH = [
      { k: 'heart', n: 'Mortality', m: ['ts', 'txt', 'img'] },          // MIMIC-IV 48-IHM, eICU MOR
      { k: 'bed', n: 'Length of stay', m: ['ts', 'txt', 'img'] },       // MIMIC-IV LOS
      { k: 'pheno', n: 'Phenotyping', m: ['ts', 'txt', 'img'] },        // MIMIC-IV 25-PHENO
      { k: 'redo', n: 'Readmission', m: ['ts', 'txt'] },                // eICU RAD
      { k: 'ribbon', n: 'Breast cancer', m: ['img', 'tab'] },           // EMBED BIRADS, RISK, DENSITY
      { k: 'brain', n: 'Alzheimer’s', m: ['img3', 'tab', 'gen'] },      // ADNI DIAG
    ];
    const BEYOND = [{ k: 'chat', n: 'Dialogue' }, { k: 'news', n: 'News' }, { k: 'math', n: 'Math' }, { k: 'code', n: 'Code' }, { k: 'bulb', n: 'Commonsense' }, { k: 'film', n: 'Video + audio' }];
    let i = 0;
    const tileEl = (row, d, c) => {
      const t = el('div', { class: 'dt', style: `--i:${i++}` }, row);
      el('div', { class: 'ti', style: `background:linear-gradient(160deg, ${c} 0%, ${shade(c, -0.35)} 100%);box-shadow:0 0 34px ${c}55, inset 0 1px 0 rgba(255,255,255,.35)` }, t, `<svg viewBox="0 0 100 100" aria-hidden="true">${ICON[d.k]}</svg>`);
      el('div', { class: 'nm' }, t, d.n);
      if (d.m) { const md = el('div', { class: 'md', 'aria-hidden': 'true' }, t); d.m.forEach((k) => el('i', { style: `background:${MODC[k]}` }, md)); }
    };
    const dots = (row, c, label) => {
      const d = el('div', { class: 'dots', role: 'img', 'aria-label': label }, row);
      for (let j = 0; j < 3; j++) el('i', { style: `background:${c};box-shadow:0 0 14px ${c};--i:${i++}` }, d);
    };
    el('div', { class: 'dhead h', style: `--i:${i++}` }, board, 'Healthcare');
    const r1 = el('div', { class: 'drow' }, board);
    HEALTH.forEach((d) => tileEl(r1, d, '#e8566a'));
    dots(r1, '#ff8f9c', 'and more healthcare tasks');
    el('div', { class: 'dhead b', style: `--i:${i++}` }, board, 'Beyond healthcare');
    const r2 = el('div', { class: 'drow' }, board);
    BEYOND.forEach((d) => tileEl(r2, d, '#ff8a3d'));
    dots(r2, '#ffae6e', 'and more domains');
    el('div', { class: 'vat', style: `--i:${i - 4}` }, r2, 'video · audio · text');
    el('div', { class: 'olmo', style: `--i:${i++}` }, r2);
    el('div', { class: 'olmo-l', style: `--i:${i}` }, r2, 'OLMoE-1B-7B · a mixture-of-experts LLM');
    const show = () => board.classList.remove('pre');
    if (REDUCED || !('IntersectionObserver' in window)) show();
    else new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { show(); o.disconnect(); } }, { threshold: 0.3 }).observe(board);
  }

  // =============== modality x task grid (Sec. 3.1)
  const MODS = [
    { k: 'ts', name: 'Vitals & labs over time', c: MODC.ts },
    { k: 'txt', name: 'Clinical notes', c: MODC.txt },
    { k: 'img2', name: '2-D imaging', c: MODC.img },
    { k: 'img3', name: '3-D imaging', c: MODC.img3 },
    { k: 'tab', name: 'Tabular', c: MODC.tab },
    { k: 'gen', name: 'Genomics & biomarkers', c: MODC.gen },
  ];
  const TASKS = [
    { k: 'IHM', ds: 'MIMIC-IV', t: 'In-hospital mortality (48 h)', m: ['ts', 'txt', 'img2'] },
    { k: 'LOS', ds: 'MIMIC-IV', t: 'Length of stay', m: ['ts', 'txt', 'img2'] },
    { k: 'PHENO', ds: 'MIMIC-IV', t: '25 acute-care phenotypes', m: ['ts', 'txt', 'img2'] },
    { k: 'MOR', ds: 'eICU', t: 'ICU mortality', m: ['ts', 'txt'] },
    { k: 'RAD', ds: 'eICU', t: '30-day readmission', m: ['ts', 'txt'] },
    { k: 'BIRADS', ds: 'EMBED', t: 'BI-RADS assessment', m: ['img2', 'tab'] },
    { k: 'RISK', ds: 'EMBED', t: 'Short-term breast cancer risk', m: ['img2', 'tab'] },
    { k: 'DENSITY', ds: 'EMBED', t: 'Breast density', m: ['img2', 'tab'] },
    { k: 'DIAG', ds: 'ADNI', t: 'Alzheimer’s diagnosis (3 classes)', m: ['img3', 'tab', 'gen'] },
  ];
  const grid = document.getElementById('mgrid');
  if (grid) {
    el('div', { style: 'grid-row:1;grid-column:1' }, grid);
    let col = 2;
    for (const ds of ['MIMIC-IV', 'eICU', 'EMBED', 'ADNI']) {
      const n = TASKS.filter((t) => t.ds === ds).length;
      el('div', { class: 'ds', style: `grid-row:1;grid-column:${col} / span ${n}` }, grid, ds);
      col += n;
    }
    el('div', { style: 'grid-row:2;grid-column:1' }, grid);
    const taskEls = TASKS.map((t, j) => el('div', { class: 'task', title: t.t, 'data-t': t.k, tabindex: 0, style: `grid-row:2;grid-column:${j + 2}`, role: 'columnheader' }, grid, t.k));
    const cells = [];
    const modEls = MODS.map((m, i) => {
      const r = i + 3;
      const me = el('div', { class: 'mod', 'data-m': m.k, tabindex: 0, style: `grid-row:${r};grid-column:1`, role: 'rowheader' }, grid);
      el('i', { style: `background:${m.c}` }, me);
      el('span', {}, me, m.name);
      TASKS.forEach((t, j) => {
        const on = t.m.includes(m.k);
        const c = el('div', { class: 'cell' + (on ? ' on' : ''), style: `grid-row:${r};grid-column:${j + 2};--c:${m.c}`, role: 'cell', 'aria-label': `${t.k} ${on ? 'uses' : 'does not use'} ${m.name}` }, grid);
        cells.push({ c, m: m.k, t: t.k, on });
      });
      return me;
    });
    const reset = () => { grid.classList.remove('hl'); grid.querySelectorAll('.lit').forEach((e) => e.classList.remove('lit')); };
    const litMod = (mk) => {
      reset(); grid.classList.add('hl');
      modEls.find((e) => e.dataset.m === mk).classList.add('lit');
      const ts = new Set(TASKS.filter((t) => t.m.includes(mk)).map((t) => t.k));
      taskEls.forEach((e) => ts.has(e.dataset.t) && e.classList.add('lit'));
      cells.forEach((x) => (x.m === mk && x.on) && x.c.classList.add('lit'));
    };
    const litTask = (tk) => {
      reset(); grid.classList.add('hl');
      taskEls.find((e) => e.dataset.t === tk).classList.add('lit');
      const ms = new Set(TASKS.find((t) => t.k === tk).m);
      modEls.forEach((e) => ms.has(e.dataset.m) && e.classList.add('lit'));
      cells.forEach((x) => (x.t === tk && x.on) && x.c.classList.add('lit'));
    };
    modEls.forEach((e) => { e.addEventListener('mouseenter', () => litMod(e.dataset.m)); e.addEventListener('focus', () => litMod(e.dataset.m)); });
    taskEls.forEach((e) => { e.addEventListener('mouseenter', () => litTask(e.dataset.t)); e.addEventListener('focus', () => litTask(e.dataset.t)); });
    cells.forEach((x) => x.c.addEventListener('mouseenter', () => (x.on ? litTask(x.t) : reset())));
    grid.addEventListener('mouseleave', reset);
    grid.addEventListener('focusout', (ev) => { if (!grid.contains(ev.relatedTarget)) reset(); });
  }

  // =============== charts
  const charts = [];
  const addChart = (id, draw) => { const svg = document.getElementById(id); if (svg) charts.push({ svg, draw, w: 0 }); };
  const drawAll = (force) => charts.forEach((c) => { const w = widthOf(c.svg); if (force || w !== c.w) { c.w = w; clear(c.svg); c.draw(c.svg, w); } });

  // ---- 1. AUROC gap to the best single-task baseline (HighMMT, FuseMoE, FlexMoE), Table 2
  const GAP = [
    ['IHM', 'MIMIC-IV', 0.006, 0.008], ['LOS', 'MIMIC-IV', -0.009, -0.009], ['PHENO', 'MIMIC-IV', -0.005, -0.005],
    ['MOR', 'eICU', -0.015, -0.007], ['RAD', 'eICU', -0.010, -0.010],
    ['BIRADS', 'EMBED', -0.022, -0.002], ['RISK', 'EMBED', -0.024, 0.000], ['DENSITY', 'EMBED', -0.012, 0.000],
    ['DIAG', 'ADNI', 0.001, null],
  ];
  addChart('gapchart', (svg, W) => {
    const narrow = W < 560, x0 = narrow ? 70 : 190, x1 = W - 10, lo = -0.03, hi = 0.03;
    const X = (v) => x0 + (v - lo) / (hi - lo) * (x1 - x0);
    const top = 40, rowH = narrow ? 30 : 32, gapDs = 10;
    let y = top; const rows = []; let prev = null;
    GAP.forEach((g) => { if (prev && prev !== g[1]) y += gapDs; rows.push({ g, y }); y += rowH; prev = g[1]; });
    const bottom = y - rowH / 2 + 12, H = bottom + 40;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    sv('text', { x: X(-0.015), y: 16, 'text-anchor': 'middle', class: 'lab' }, svg, '← behind');
    sv('text', { x: X(0.015), y: 16, 'text-anchor': 'middle', class: 'lab' }, svg, 'ahead →');
    for (let v = lo; v <= hi + 1e-9; v += 0.01) {
      const x = X(v), z = Math.abs(v) < 1e-9;
      sv('line', { x1: x, x2: x, y1: top - 14, y2: bottom, class: z ? 'zero' : 'grid' }, svg);
      sv('text', { x, y: bottom + 18, 'text-anchor': 'middle', class: 't-muted' }, svg, (v > 1e-9 ? '+' : v < -1e-9 ? '−' : '') + Math.abs(v).toFixed(2));
    }
    sv('text', { x: (x0 + x1) / 2, y: bottom + 36, 'text-anchor': 'middle', class: 't-muted' }, svg, 'AUROC difference to the best baseline trained for that task');
    let lastDs = null;
    rows.forEach(({ g: [t, ds, a, d], y }) => {
      if (!narrow && ds !== lastDs) sv('text', { x: 0, y: y + 4, class: 'lab' }, svg, ds);
      lastDs = ds;
      sv('text', { x: x0 - 14, y: y + 4.5, 'text-anchor': 'end', class: 't-ink2' }, svg, t);
      sv('line', { x1: x0, x2: x1, y1: y, y2: y, stroke: 'rgba(255,255,255,.035)' }, svg);
      if (d !== null) sv('line', { x1: X(a), x2: X(d), y1: y, y2: y, stroke: 'rgba(255,173,74,.35)', 'stroke-width': 2 }, svg);
      if (d !== null) { const c = sv('circle', { cx: X(d), cy: y, r: 6, fill: '#0b1020', stroke: EMBER, 'stroke-width': 2 }, svg); sv('title', {}, c, `${t}, one model per dataset: ${minus((d >= 0 ? '+' : '') + d.toFixed(3))}`); }
      sv('circle', { cx: X(a), cy: y, r: 11, fill: 'rgba(255,106,43,.18)' }, svg);
      if (d !== null && Math.abs(a - d) < 0.0015) sv('circle', { cx: X(a), cy: y, r: 10.5, fill: 'none', stroke: EMBER, 'stroke-width': 2 }, svg);
      const f = sv('circle', { cx: X(a), cy: y, r: 6.5, fill: FLAME }, svg); sv('title', {}, f, `${t}, one model for all nine tasks: ${minus((a >= 0 ? '+' : '') + a.toFixed(3))}`);
      if (t === 'DIAG') sv('text', { x: X(a) + 16, y: y + 4.5, fill: '#ffb27a', 'font-size': 13 }, svg, narrow ? 'all nine tasks' : 'one model for all nine tasks');
      if (t === 'RISK') sv('text', { x: X(d) + 14, y: y + 4.5, fill: EMBER, 'font-size': 13 }, svg, narrow ? 'per dataset' : 'one model per dataset');
    });
  });

  // ---- 2. retention on the four streams. Setups 1-3: Table 17 (seed 42; FLAME-CL's first value is before its rank-32
  // truncation, after which it never changes, so its post-truncation value equals its final value). Setup 4: Tables 15-16
  // (three seeds; FLAME-CL's values are after truncation) and Fig. 6a (parameters at inference).
  const METHODS = ['FLAME-CL', 'TRGE', 'SAME', 'LwF', 'EWC'];
  const MCOL = { 'FLAME-CL': FLAME, TRGE: '#7fb2e5', SAME: '#b49cf0', LwF: '#e59ac0', EWC: '#a3adbf' };
  const SETUPS = {
    s1: { tab: 'Setup 1', stream: 'PHENO → LOS → IHM', ds: 'MIMIC-IV', dec: 3, pre: true, last: 'IHM',
      tasks: { PHENO: [[0.714, 0.703], [0.714, 0.713], [0.712, 0.701], [0.716, 0.713], [0.716, 0.668]],
               LOS: [[0.822, 0.821], [0.782, 0.782], [0.790, 0.782], [0.786, 0.780], [0.825, 0.805]] },
      AA: [0.777, 0.757, 0.747, 0.751, 0.762], F: [0.000, 0.001, 0.009, 0.004, 0.034] },
    s2: { tab: 'Setup 2', stream: 'MOR → RAD', ds: 'eICU', dec: 3, pre: true, last: 'RAD',
      tasks: { MOR: [[0.830, 0.826], [0.830, 0.829], [0.828, 0.832], [0.831, 0.830], [0.830, 0.793]] },
      AA: [0.782, 0.747, 0.763, 0.754, 0.771], F: [0.000, 0.000, 0.000, 0.001, 0.037] },
    s3: { tab: 'Setup 3', stream: 'DENSITY → BIRADS → RISK', ds: 'EMBED', dec: 3, pre: true, last: 'RISK',
      tasks: { DENSITY: [[0.926, 0.902], [0.922, 0.915], [0.906, 0.911], [0.923, 0.921], [0.923, 0.761]],
               BIRADS: [[0.813, 0.809], [0.756, 0.759], [0.708, 0.712], [0.753, 0.748], [0.813, 0.809]] },
      AA: [0.820, 0.799, 0.762, 0.798, 0.772], F: [0.000, 0.003, 0.000, 0.003, 0.083] },
    s4: { tab: 'Setup 4', hard: true, stream: '{PHENO, DENSITY} → {LOS, BIRADS, MOR} → {IHM, RISK, RAD}', ds: 'MIMIC-IV, EMBED and eICU', dec: 2, pre: false, last: 'IHM, RISK and RAD',
      tasks: { PHENO: [[0.71, 0.71], [0.71, 0.67], [0.71, 0.65], [0.71, 0.69], [0.71, 0.67]],
               DENSITY: [[0.91, 0.91], [0.92, 0.75], [0.91, 0.85], [0.92, 0.65], [0.92, 0.78]],
               LOS: [[0.82, 0.82], [0.82, 0.82], [0.82, 0.81], [0.81, 0.81], [0.82, 0.80]],
               BIRADS: [[0.81, 0.81], [0.79, 0.79], [0.77, 0.76], [0.78, 0.77], [0.80, 0.79]],
               MOR: [[0.82, 0.82], [0.82, 0.82], [0.82, 0.82], [0.83, 0.83], [0.82, 0.78]] },
      AA: [0.793, 0.757, 0.764, 0.743, 0.767], AAsd: [0.002, 0.007, 0.006, 0.013, 0.006],
      F: [0.000, 0.046, 0.026, 0.061, 0.051], Fsd: [0.000, 0.010, 0.007, 0.022, 0.009],
      P: ['74.6M', '160.9M', '160.0M', '160.1M', '160.0M'] },
  };
  const state = { s: 's4', t: 'DENSITY' };
  const tabs = document.getElementById('setupTabs'), chips = document.getElementById('taskChips');
  const segBtn = (parent, html, on, fn) => { const b = el('button', { class: 'seg' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on ? 'true' : 'false' }, parent, html); b.addEventListener('click', fn); return b; };
  const renderControls = () => {
    if (!tabs) return;
    tabs.querySelectorAll('.seg').forEach((b) => b.remove()); chips.querySelectorAll('.seg').forEach((b) => b.remove());
    Object.entries(SETUPS).forEach(([k, s]) => segBtn(tabs, s.tab + (s.hard ? '<small>hardest</small>' : ''), k === state.s, () => { state.s = k; state.t = Object.keys(s.tasks)[k === 's4' ? 1 : 0]; update(); }));
    Object.keys(SETUPS[state.s].tasks).forEach((t) => segBtn(chips, t, t === state.t, () => { state.t = t; update(); }));
  };
  const renderTable = () => {
    const s = SETUPS[state.s], tb = document.getElementById('rettable'); if (!tb) return;
    const sd = (a, i, d) => (a ? ` <small style="color:var(--muted)">±${a[i].toFixed(d)}</small>` : '');
    tb.innerHTML = `<thead><tr><th>Method</th><th class="n">Avg AUROC ↑</th><th class="n">Forgetting ↓</th>${s.P ? '<th class="n">Params</th>' : ''}</tr></thead><tbody>` +
      METHODS.map((m, i) => `<tr${i === 0 ? ' class="ours"' : ''}><td><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${MCOL[m]};margin-right:8px"></i>${m}</td><td class="n">${s.AA[i].toFixed(3)}${sd(s.AAsd, i, 3)}</td><td class="n">${s.F[i].toFixed(3)}${sd(s.Fsd, i, 3)}</td>${s.P ? `<td class="n">${s.P[i]}</td>` : ''}</tr>`).join('') + '</tbody>';
    document.getElementById('retnote').innerHTML = s.pre
      ? `Seed 42 (Table 17 of the paper). The hollow marker is FLAME-CL’s AUROC before its one-time rank-32 truncation; after that it never changes. The average includes the task learned last (${s.last}).`
      : `Mean over three seeds (Tables 15 and 16 of the paper; parameters at inference from Figure 6a). FLAME-CL’s values are after truncation. The average includes the tasks learned last (${s.last}).`;
    document.getElementById('streamLine').innerHTML = `${s.stream} <span>· ${s.ds}</span>`;
  };
  addChart('retchart', (svg, W) => {
    const s = SETUPS[state.s], rows = s.tasks[state.t], d = s.dec, narrow = W < 480;
    const H = narrow ? 300 : 330, top = 16, bot = H - 44, padL = 40, xA = padL + 34, xB = W - (narrow ? 150 : 168), fs = narrow ? 12.5 : 13.5;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    // FLAME-CL in setups 1-3: drawn from its post-truncation value (= final), with the pre-truncation value as a hollow marker
    const pts = rows.map((r, i) => (i === 0 && s.pre ? [r[1], r[1]] : r));
    const all = rows.flat();
    let lo = Math.min(...all), hi = Math.max(...all);
    const span0 = Math.max(0.05, hi - lo + 0.02), mid = (lo + hi) / 2; lo = mid - span0 / 2; hi = mid + span0 / 2;
    const step = span0 > 0.16 ? 0.05 : span0 > 0.07 ? 0.02 : 0.01;
    const Y = (v) => bot - (v - lo) / (hi - lo) * (bot - top);
    for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + 1e-9; v += step) {
      sv('line', { x1: padL, x2: xB, y1: Y(v), y2: Y(v), class: 'grid' }, svg);
      sv('text', { x: padL - 6, y: Y(v) + 4, 'text-anchor': 'end', class: 't-muted' }, svg, v.toFixed(2));
    }
    [xA, xB].forEach((x) => sv('line', { x1: x, x2: x, y1: top - 4, y2: bot + 4, stroke: 'rgba(255,255,255,.14)' }, svg));
    sv('text', { x: xA, y: bot + 26, 'text-anchor': 'middle', class: 'lab' }, svg, narrow ? 'learned' : 'when learned');
    sv('text', { x: xB, y: bot + 26, 'text-anchor': 'middle', class: 'lab' }, svg, narrow ? 'at the end' : 'after last stage');
    sv('text', { x: 0, y: top - 4, class: 'lab' }, svg, 'AUROC');
    const order = [4, 3, 2, 1, 0];                        // baselines first, FLAME-CL on top
    order.forEach((i) => {
      const [a, b] = pts[i], c = MCOL[METHODS[i]], me = i === 0;
      sv('line', { x1: xA, y1: Y(a), x2: xB, y2: Y(b), stroke: c, 'stroke-width': me ? 3.5 : 2, 'stroke-linecap': 'round', opacity: me ? 1 : 0.85 }, svg);
      sv('circle', { cx: xA, cy: Y(a), r: me ? 5.5 : 4, fill: c }, svg);
      const e = sv('circle', { cx: xB, cy: Y(b), r: me ? 6 : 4.5, fill: c }, svg);
      sv('title', {}, e, `${METHODS[i]}: ${fmt(rows[i][0], d)} → ${fmt(rows[i][1], d)}`);
    });
    if (s.pre) {
      const [p, f] = rows[0];
      sv('line', { x1: xA, x2: xA, y1: Y(p), y2: Y(f), stroke: FLAME, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, svg);
      sv('circle', { cx: xA, cy: Y(p), r: 5.5, fill: '#0b1020', stroke: FLAME, 'stroke-width': 2 }, svg);
      if (Math.abs(p - f) >= 0.005) sv('text', { x: xA - 10, y: Y(p) + 4, 'text-anchor': 'end', fill: '#ffb27a', 'font-size': 11.5 }, svg, narrow ? 'pre-trunc.' : 'before truncation');
    }
    // labels at the right end, next to their lines, spread so they do not overlap
    const labs = METHODS.map((m, i) => ({ m, i, want: Y(pts[i][1]) })).sort((u, v) => u.want - v.want);
    const gapY = 17; labs.forEach((l, k) => { l.y = k === 0 ? l.want : Math.max(l.want, labs[k - 1].y + gapY); });
    const over = labs[labs.length - 1].y - (bot + 6); if (over > 0) labs.forEach((l) => (l.y -= over));
    for (let k = labs.length - 2; k >= 0; k--) labs[k].y = Math.min(labs[k].y, labs[k + 1].y - gapY);
    labs.forEach((l) => {
      const [a, b] = rows[l.i], dl = l.i === 0 && s.pre ? 0 : b - a, me = l.i === 0;
      if (Math.abs(l.y - l.want) > 2) sv('path', { d: `M${xB + 7},${l.want} L${xB + 12},${l.y}`, stroke: 'rgba(255,255,255,.25)', fill: 'none' }, svg);
      const t = sv('text', { x: xB + (narrow ? 11 : 15), y: l.y + 4.5, 'font-size': fs }, svg);
      sv('tspan', { fill: MCOL[l.m], 'font-weight': me ? 700 : 600 }, t, l.m);
      sv('tspan', { fill: '#cfd6e2', dx: narrow ? 4 : 6 }, t, fmt(b, d));
      const drop = Math.abs(dl) < 0.0005 ? '±0' : minus((dl > 0 ? '+' : '') + dl.toFixed(d));
      sv('tspan', { fill: dl <= -0.02 + 1e-9 ? '#ff6b6b' : '#7c8597', dx: narrow ? 4 : 6, 'font-size': fs - 1 }, t, drop);
    });
  });
  const update = () => { renderControls(); renderTable(); drawAll(true); };
  if (tabs) { renderControls(); renderTable(); }

  // ---- 3. rank sweep heatmap (Table 19: Setup 4, seed 42)
  const RANKS = ['0', '2', '4', '8', '16', '32', '64', 'full'];
  const RT = [['PHENO', 1, [0.50, 0.58, 0.61, 0.65, 0.69, 0.70, 0.71, 0.71]], ['DENSITY', 1, [0.50, 0.72, 0.85, 0.88, 0.91, 0.91, 0.92, 0.92]],
    ['LOS', 2, [0.72, 0.81, 0.82, 0.82, 0.82, 0.82, 0.82, 0.82]], ['BIRADS', 2, [0.60, 0.77, 0.78, 0.80, 0.80, 0.80, 0.80, 0.80]], ['MOR', 2, [0.60, 0.80, 0.81, 0.82, 0.83, 0.83, 0.83, 0.83]],
    ['IHM', 3, [0.77, 0.82, 0.81, 0.81, 0.81, 0.81, 0.82, 0.82]], ['RISK', 3, [0.74, 0.74, 0.74, 0.75, 0.74, 0.75, 0.75, 0.75]], ['RAD', 3, [0.59, 0.71, 0.73, 0.73, 0.73, 0.73, 0.73, 0.73]]];
  addChart('rankchart', (svg, W) => {
    const narrow = W < 560, left = narrow ? 40 : 70, gg = narrow ? 6 : 12, top = narrow ? 52 : 50, ch = narrow ? 30 : 34;
    const cw = (W - left - 2 * gg) / RT.length, H = top + RANKS.length * ch + 8;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    const cx = (j) => left + j * cw + (RT[j][1] - 1) * gg;
    const lerp = (a, b, u) => Math.round(a + (b - a) * u);
    const hot = [255, 122, 50], cold = [22, 28, 44];
    [1, 2, 3].forEach((st) => {
      const js = RT.map((r, j) => (r[1] === st ? j : -1)).filter((j) => j >= 0);
      const xa = cx(js[0]) + 2, xb = cx(js[js.length - 1]) + cw - 2;
      sv('text', { x: (xa + xb) / 2, y: 12, 'text-anchor': 'middle', class: 'lab' }, svg, `Stage ${st}`);
      sv('line', { x1: xa, x2: xb, y1: 19, y2: 19, stroke: 'rgba(255,255,255,.16)' }, svg);
    });
    sv('text', { x: 0, y: narrow ? 42 : 38, class: 'lab' }, svg, narrow ? 'r' : 'rank r');
    RT.forEach(([t], j) => sv('text', { x: cx(j) + cw / 2, y: narrow ? (j % 2 ? 42 : 31) : 38, 'text-anchor': 'middle', class: 't-ink2', 'font-size': narrow ? 10 : 13 }, svg, t));
    RANKS.forEach((r, i) => {
      const y = top + i * ch, def = r === '32';
      sv('text', { x: left - 12, y: y + ch / 2 + 4.5, 'text-anchor': 'end', fill: def ? EMBER : '#8590a3', 'font-size': 13, 'font-weight': def ? 700 : 400 }, svg, r);
      RT.forEach(([t, , v], j) => {
        const val = v[i], drop = v[7] - val, u = Math.pow(Math.min(1, Math.max(0, drop / 0.12)), 0.55);
        const fill = `rgb(${lerp(hot[0], cold[0], u)},${lerp(hot[1], cold[1], u)},${lerp(hot[2], cold[2], u)})`;
        const rc = sv('rect', { x: cx(j) + 1.5, y: y + 1.5, width: cw - 3, height: ch - 3, rx: 5, fill }, svg);
        sv('title', {}, rc, `${t}, rank ${r}: AUROC ${val.toFixed(2)} (full rank ${v[7].toFixed(2)})`);
        sv('text', { x: cx(j) + cw / 2, y: y + ch / 2 + 4.5, 'text-anchor': 'middle', 'font-size': narrow ? 10.5 : 13, fill: u < 0.45 ? '#1c0b02' : '#cfd6e2', 'font-weight': u < 0.45 ? 600 : 400 }, svg, val.toFixed(2));
      });
      if (def) sv('rect', { x: left - 4, y: y, width: W - left + 4, height: ch, rx: 7, fill: 'none', stroke: '#ffd3ae', 'stroke-width': 1.6 }, svg);
    });
  });

  // ---- 4. robustness: relative AUROC drop when each task's dominant modality is corrupted (Table 21)
  const ROB = [['48-IHM', 0.1, 28.3], ['LOS', 0.7, 31.4], ['25-PHENO', 2.5, 18.3], ['MOR', 3.6, 12.0], ['DENSITY', 6.0, 10.9], ['RAD', 18.3, 21.0], ['BIRADS', 9.3, 6.8], ['RISK', 17.1, 9.4]];
  addChart('robchart', (svg, W) => {
    const narrow = W < 480, x0 = narrow ? 76 : 96, x1 = W - (narrow ? 56 : 70), top = 8, rowH = 32, bh = 10, max = 35;
    const X = (v) => x0 + v / max * (x1 - x0), H = top + ROB.length * rowH + 40;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    const bottom = top + ROB.length * rowH;
    for (let v = 0; v <= 30; v += 10) {
      sv('line', { x1: X(v), x2: X(v), y1: top, y2: bottom, class: v === 0 ? 'zero' : 'grid' }, svg);
      sv('text', { x: X(v), y: bottom + 16, 'text-anchor': 'middle', class: 't-muted' }, svg, v === 0 ? '0' : `−${v}%`);
    }
    sv('text', { x: (x0 + x1) / 2, y: bottom + 34, 'text-anchor': 'middle', class: 't-muted' }, svg, 'relative AUROC drop');
    ROB.forEach(([t, n, s], i) => {
      const y = top + i * rowH + 5;
      sv('text', { x: x0 - 12, y: y + bh + 3, 'text-anchor': 'end', class: 't-ink2' }, svg, t);
      [[n, '#8fd3ff', '4× noise', i === 0], [s, FLAME, 'shuffled', i === 6]].forEach(([v, c, name, lab], k) => {
        const yy = y + k * (bh + 3);
        const r = sv('rect', { x: x0, y: yy, width: Math.max(2, X(v) - x0), height: bh, rx: 3, fill: c, opacity: k ? 0.95 : 0.85 }, svg);
        sv('title', {}, r, `${t}, ${name}: −${v.toFixed(1)}%`);
        const tx = sv('text', { x: X(v) + 6, y: yy + bh - 1, 'font-size': 11.5, fill: '#aab3c3' }, svg, `−${v.toFixed(1)}%`);
        if (lab) { tx.textContent = ''; sv('tspan', {}, tx, `−${v.toFixed(1)}%`); sv('tspan', { dx: 7, fill: c, 'font-weight': 600 }, tx, name); }
      });
    });
  });

  // ---- 5. OLMoE: share of each stage's LoRA update energy kept at rank 2 (Table 24)
  const OLM = [['SAMSum', 74, 98], ['GSM8K', 80, 99], ['MBPP', 75, 96], ['CNN/DailyMail', 78, 99], ['CommonGen', 82, 99]];
  addChart('olmoechart', (svg, W) => {
    const narrow = W < 480, x0 = narrow ? 100 : 124, x1 = W - 46, top = 6, rowH = 40, bh = 14;
    const X = (v) => x0 + v / 100 * (x1 - x0), H = top + OLM.length * rowH + 30, bottom = top + OLM.length * rowH;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H);
    for (let v = 0; v <= 100; v += 25) {
      sv('line', { x1: X(v), x2: X(v), y1: top, y2: bottom, class: v === 0 ? 'zero' : 'grid' }, svg);
      sv('text', { x: X(v), y: bottom + 16, 'text-anchor': 'middle', class: 't-muted' }, svg, `${v}%`);
    }
    OLM.forEach(([t, w, d], i) => {
      const y = top + i * rowH + 4;
      sv('text', { x: x0 - 12, y: y + bh + 5, 'text-anchor': 'end', class: 't-ink2' }, svg, t);
      [[w, '#6f7f99', 'weight-only'], [d, FLAME, 'data-aware']].forEach(([v, c, name], k) => {
        const yy = y + k * (bh + 3);
        sv('rect', { x: x0, y: yy, width: X(v) - x0, height: bh, rx: 3, fill: c }, svg);
        sv('text', { x: X(v) + 6, y: yy + bh - 2.5, 'font-size': 12, fill: '#cfd6e2' }, svg, `${v}%`);
        if (i === 0) sv('text', { x: X(v) - 8, y: yy + bh - 3, 'text-anchor': 'end', fill: k ? '#1c0b02' : '#eef2f8', style: "font:700 10.5px 'Cond';letter-spacing:.14em;text-transform:uppercase" }, svg, name);
      });
    });
  });

  let rt = 0;
  const go = () => drawAll(false);
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(go, 120); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => drawAll(true));
  drawAll(true);

  // =============== teaser: big play button; paper figures open full size
  const tv = document.getElementById('teaserVideo');
  if (tv) {
    const pl = tv.parentNode, pb = pl.querySelector('.playbig');
    if (pb) pb.addEventListener('click', () => { tv.play().catch(() => {}); });
    tv.addEventListener('play', () => { pl.classList.add('playing'); document.querySelectorAll('video.loop').forEach((v) => v.pause()); });
    let sent = false;
    tv.addEventListener('play', () => { if (!sent) { sent = true; (window.flameEvent && window.flameEvent('play-teaser')); } });
    tv.addEventListener('ended', () => (window.flameEvent && window.flameEvent('teaser-watched-to-end')));
  }
  document.querySelectorAll('figure.paper .sheet img').forEach((img) => {
    const a = el('a', { href: img.getAttribute('src'), target: '_blank', rel: 'noopener', 'aria-label': 'Open the figure at full size' });
    img.parentNode.insertBefore(a, img); a.appendChild(img);
  });

  // =============== teaser loops: play while visible, pause button, no autoplay for reduced motion
  document.querySelectorAll('video.loop').forEach((v) => {
    const frame = v.parentNode;
    if (REDUCED) { v.setAttribute('controls', ''); return; }
    const b = el('button', { class: 'pp', type: 'button', 'aria-label': 'Pause animation' }, frame, '<svg viewBox="0 0 16 16"><rect x="3" y="2" width="3.5" height="12"/><rect x="9.5" y="2" width="3.5" height="12"/></svg>');
    const icon = () => { b.innerHTML = v.paused ? '<svg viewBox="0 0 16 16"><path d="M4 2 L14 8 L4 14 Z"/></svg>' : '<svg viewBox="0 0 16 16"><rect x="3" y="2" width="3.5" height="12"/><rect x="9.5" y="2" width="3.5" height="12"/></svg>'; b.setAttribute('aria-label', v.paused ? 'Play animation' : 'Pause animation'); };
    b.addEventListener('click', () => { if (v.paused) { v.dataset.user = ''; v.play().catch(() => {}); } else { v.dataset.user = 'paused'; v.pause(); } });
    v.addEventListener('play', icon); v.addEventListener('pause', icon);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting && v.dataset.user !== 'paused') v.play().catch(() => {});
        else if (!e.isIntersecting) v.pause();
      }), { threshold: 0.35 }).observe(v);
    }
  });

  // =============== embers behind the title (the title card's particles)
  const cv = document.getElementById('embers');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, ps = [], on = true, raf = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = (p, anywhere) => { p.x = rnd(0, W); p.y = anywhere ? rnd(0, H) : H + rnd(0, 40); p.vy = rnd(0.12, 0.5); p.vx = rnd(-0.12, 0.12); p.r = rnd(0.6, 2.2); p.ph = rnd(0, 6.28); p.a = rnd(0.25, 0.9); return p; };
    const size = () => {
      const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, W * H / 14000)); ps = Array.from({ length: n }, () => spawn({}, true));
    };
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        const f = 0.6 + 0.4 * Math.sin(t / 380 + p.ph), a = p.a * f * Math.min(1, (H - p.y) / 120 + 0.2) * Math.min(1, p.y / 140);
        ctx.fillStyle = `rgba(255,150,70,${(a * 0.18).toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
        ctx.fillStyle = `rgba(255,${190 + Math.round(40 * f)},120,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        if (!REDUCED) { p.y -= p.vy; p.x += p.vx + 0.15 * Math.sin(t / 900 + p.ph); if (p.y < -10) spawn(p, false); }
      }
    };
    const loop = (t) => { draw(t); if (on && !REDUCED) raf = requestAnimationFrame(loop); };
    size(); draw(0);
    if (!REDUCED) {
      raf = requestAnimationFrame(loop);
      if ('IntersectionObserver' in window) new IntersectionObserver((es) => { const vis = es[0].isIntersecting; if (vis && !on) { on = true; raf = requestAnimationFrame(loop); } else if (!vis) { on = false; cancelAnimationFrame(raf); } }).observe(cv);
    }
    window.addEventListener('resize', () => { size(); draw(0); });
  }

  // =============== nav: highlight the section in view
  const links = [...document.querySelectorAll('.nav-links a')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    const vis = new Map();
    secs.forEach((s) => new IntersectionObserver((es) => es.forEach((e) => {
      vis.set(e.target.id, e.isIntersecting ? 1 : 0);
      let best = null; for (const s2 of secs) if (vis.get(s2.id)) { best = s2.id; break; }
      links.forEach((a) => a.classList.toggle('on', best !== null && a.getAttribute('href') === '#' + best));
    }), { rootMargin: '-40% 0px -55% 0px' }).observe(s));
  }

  // =============== BibTeX copy
  const copy = document.getElementById('copyBib');
  if (copy) copy.addEventListener('click', () => {
    const txt = document.getElementById('bib').textContent;
    const done = () => { copy.textContent = 'Copied'; setTimeout(() => (copy.textContent = 'Copy'), 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done);
    else { const r = document.createRange(); r.selectNodeContents(document.getElementById('bib')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); done(); }
  });
})();
