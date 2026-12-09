/* Shared components. Every screen is built from these, so sizes, gaps and shadows stay the same everywhere. */
(function () {
  const V = (window.V = window.V || {});

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const attrs = (o) => Object.entries(o || {}).filter(([, v]) => v != null && v !== false).map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`)).join('');
  V.esc = esc;
  V.attrs = attrs;

  /* icons: 18px, stroke 1.6, currentColor */
  const P = {
    bell: '<path d="M6 16V10.5a6 6 0 0 1 12 0V16l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    share: '<path d="M12 4v11"/><path d="M8 8l4-4 4 4"/><path d="M6 12v7h12v-7"/>',
    back: '<path d="M14.5 5l-7 7 7 7"/>',
    down: '<path d="M7 10l5 5 5-5"/>',
    play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5.5v13M16 5.5v13" stroke-width="3"/>',
    skip: '<path d="M6 5.5v13l9.5-6.5z" fill="currentColor" stroke="none"/><path d="M18 5.5v13" stroke-width="2.2"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    micoff: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M4 4l16 16"/>',
    hang: '<path d="M3.5 13.5c4.7-4 12.3-4 17 0l-1.8 2.6-3.4-1.3v-2.4a10 10 0 0 0-6.6 0v2.4l-3.4 1.3z"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    dl: '<path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    wave: '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    fwd: '<path d="M9.5 5l7 7-7 7"/>'
  };
  V.icon = (n, s = 18, sw = 1.6) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  /* chips */
  const SEV = { High: 'high', Medium: 'med', Low: 'low' };
  V.sev = (s) => `<span class="chip ${SEV[s] || 'low'}">${esc(s)}</span>`;
  V.chip = (text, cls = '', dot) => `<span class="chip ${cls}">${dot ? `<i class="dot ${dot}"></i>` : ''}${esc(text)}</span>`;
  V.vtag = (v) => `<span class="vtag${v === 'v15' ? ' canary' : ''}">${esc(v)}</span>`;

  /* buttons. act = data-act, go = route, modal = modal id */
  const hook = (o) => attrs({ 'data-act': o.act, 'data-go': o.go, 'data-modal': o.modal, 'data-arg': o.arg, 'aria-label': o.aria, 'aria-pressed': o.pressed, disabled: o.disabled, title: o.title });
  V.btn = (label, o = {}) => `<button class="btn${o.pri ? ' pri' : ''}${o.xs ? ' xs' : ''}${o.on ? ' on' : ''}${o.wide ? ' wide' : ''}${o.icon && !label ? ' ico' : ''}${o.cls ? ' ' + o.cls : ''}"${hook(o)}>${o.icon ? V.icon(o.icon, o.xs ? 14 : 16) : ''}${esc(label || '')}${o.caret ? V.icon('down', 14) : ''}</button>`;
  V.pill = (label, o = {}) => `<button class="pill${o.on ? ' on' : ''}${o.icon && !label ? ' ico' : ''}"${hook(o)}>${o.led ? '<i class="led"></i>' : ''}${o.icon ? V.icon(o.icon, 18) : ''}${esc(label || '')}${o.caret ? V.icon('down', 14) : ''}</button>`;
  /* a bar: one cell per pill. Urgent cells are pink, everything else plain */
  V.bar = (items, cls = '') => `<div class="bar ${cls}">${items.filter(Boolean).map((b) => `<div class="cell${b.urgent ? ' urgent' : ''}${b.icon && !b.label ? ' icon' : ''}">${V.pill(b.label, b)}</div>`).join('')}</div>`;
  /* sub navigation: plain text tabs with a sliding red rule (positioned after render) */
  V.tabs = (items, cur, sm) => `<nav class="subnav${sm ? ' sm' : ''}" aria-label="Section">${items.map((b) => `<button class="sn${b.k === cur ? ' on' : ''}"${hook(b)}${b.k === cur ? ' aria-current="page"' : ''}>${esc(b.label)}</button>`).join('')}<i class="sn-ink" aria-hidden="true"></i></nav>`;

  /* titles */
  V.ptitle = (title, o = {}) => `<div class="ptitle">${o.back ? `<button class="back" data-go="${esc(o.back)}" aria-label="Back">${V.icon('back', 16, 1.8)}</button>` : ''}<${o.tag || 'h2'}>${esc(title)}</${o.tag || 'h2'}>${o.after || ''}${o.end ? `<div class="end">${o.end}</div>` : ''}</div>`;

  /* page head */
  V.head = (title, o = {}) => `<div class="ph">${o.back ? `<button class="back" data-go="${esc(o.back)}" aria-label="Back">${V.icon('back', 20, 1.8)}</button>` : ''}<h1>${esc(title)}</h1>${o.after || ''}<div class="right">${o.right || ''}</div></div>`;

  /* tables. rows: {cells:[html...], go, act, arg, sel, cls} */
  V.tbl = (o) => {
    const head = o.head ? `<div class="th">${o.head.map((h) => (typeof h === 'string' ? `<span>${esc(h)}</span>` : `<span class="${h.c || ''}">${esc(h.t)}</span>`)).join('')}</div>` : '';
    const rows = o.rows.map((r) => {
      const tag = r.go || r.act || r.modal ? 'button' : 'div';
      return `<${tag} class="tr${r.sel ? ' sel' : ''}${o.short ? ' short' : ''}${r.cls ? ' ' + r.cls : ''}"${hook(r)}${r.sel ? ' aria-current="true"' : ''}>${r.cells.join('')}</${tag}>`;
    }).join('');
    return `<div class="tbl${o.fill ? ' fill' : ''}" style="--cols:${o.cols};${o.fill ? 'flex:1;min-height:0' : ''}">${head}${o.fill ? `<div class="scroll">${rows}</div>` : rows}</div>`;
  };
  V.two = (a, b, cls = '') => `<span class="tc ${cls}"><span class="t1">${a}</span>${b != null ? `<span class="t2">${b}</span>` : ''}</span>`;
  V.td = (t, cls = '') => `<span class="tc ${cls}">${t}</span>`;

  /* stat tiles: title, big number with unit, one chip under it (left aligned) */
  V.tile = (t) => `<div class="tile"><h4>${esc(t.title)}</h4><div class="big${t.md ? ' md' : ''}">${esc(t.num)}${t.unit ? `<small>${esc(t.unit)}</small>` : ''}</div>${t.chip ? V.chip(t.chip, t.cls || 'plain', t.dot) : ''}</div>`;
  V.tiles = (list, four) => `<div class="tiles${four ? ' four' : ''}">${list.map(V.tile).join('')}</div>`;

  /* empty state */
  V.empty = (text, icon = 'list') => `<div class="empty">${icon === 'wave' ? V.idle() : V.icon(icon, 34, 1.2)}<p>${esc(text)}</p></div>`;

  /* form bits, used in modals and settings pages */
  V.seg = (opts, sel = 0, name) => `<div class="seg" role="radiogroup">${opts.map((o, i) => `<button class="opt${i === sel ? ' on' : ''}" role="radio" aria-checked="${i === sel}" data-act="seg">${esc(o)}</button>`).join('')}</div>`;
  V.ck = (label, on, radio) => `<button class="ck${on ? ' on' : ''}${radio ? ' radio' : ''}" role="${radio ? 'radio' : 'checkbox'}" aria-checked="${!!on}" data-act="${radio ? 'radio' : 'check'}"><i></i><span>${label}</span></button>`;
  V.sw = (on, label) => `<button class="sw${on ? ' on' : ''}" role="switch" aria-checked="${!!on}" aria-label="${esc(label || '')}" data-act="switch"></button>`;
  V.field = (label, inner) => `<div>${label ? `<span class="fl">${esc(label)}</span>` : ''}${inner}</div>`;
  V.input = (val, ph) => `<input class="input" value="${esc(val || '')}" placeholder="${esc(ph || '')}">`;
  V.ta = (val, ph, rows) => `<textarea class="ta" placeholder="${esc(ph || '')}"${rows ? ` style="min-height:${rows * 21 + 20}px"` : ''}>${esc(val || '')}</textarea>`;

  /* ── dot-matrix waveform. Agent above the line (pink, red when flagged), caller below (grey, black when flagged) */
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  V.wave = (o) => {
    const W = o.w || 660, cols = o.cols || 70, rows = o.rows || 8, dur = o.dur, step = W / cols, r = step * 0.26, gapY = step * 0.86, mid = rows * gapY + 6, H = mid * 2;
    const rand = rng(o.seed || 7);
    const amp = (who, t) => {
      let a = 0;
      for (const s of o.segs) if (s.who === who && t >= s.a && t <= s.b) { const m = Math.min(t - s.a, s.b - t); a = Math.max(a, Math.min(1, 0.45 + m / 2.2)); }
      return a;
    };
    const hot = (list, t) => (list || []).some(([a, b]) => t >= a && t <= b);
    let dots = '';
    for (let c = 0; c < cols; c++) {
      const t = (c + 0.5) / cols * dur, x = (c + 0.5) * step;
      const fut = o.live && t > o.now ? ' fut' : '';
      const aa = amp('a', t), ca = amp('c', t);
      const wob = 0.6 + 0.4 * Math.abs(Math.sin(c * 1.7 + (o.seed || 7)));
      const n1 = aa ? Math.max(2, Math.round(rows * aa * wob * (0.7 + rand() * 0.3))) : 1 + (rand() < 0.35 ? 1 : 0);
      const n2 = ca ? Math.max(2, Math.round(rows * ca * wob * (0.7 + rand() * 0.3))) : 1 + (rand() < 0.2 ? 1 : 0);
      const ha = hot(o.hotA, t) ? ' hot' : '', hc = hot(o.hotC, t) ? ' hot' : '';
      const cs = (dy) => (o.collapse ? ` style="--dy:${dy.toFixed(1)}px;--x:${c}"` : '');
      for (let k = 0; k < n1; k++) dots += `<circle class="ag${ha}${fut}" cx="${x.toFixed(1)}" cy="${(mid - 5 - k * gapY).toFixed(1)}" r="${r.toFixed(2)}"${cs(5 + k * gapY)}/>`;
      for (let k = 0; k < n2; k++) dots += `<circle class="cl${hc}${fut}" cx="${x.toFixed(1)}" cy="${(mid + 5 + k * gapY).toFixed(1)}" r="${r.toFixed(2)}"${cs(-5 - k * gapY)}/>`;
    }
    const px = (o.now / dur) * W;
    return `<svg class="wave${o.collapse ? ' collapse' : ''}" viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="${esc(o.label || 'Call audio: agent above the line, caller below')}">
      <line class="ax" x1="0" x2="${W}" y1="${mid}" y2="${mid}"/>${dots}
      <rect class="phd" data-ph x="${(px - step * 0.55).toFixed(1)}" y="2" width="${(step * 1.1).toFixed(1)}" height="${H - 4}" rx="${(step * 0.3).toFixed(1)}"/>
    </svg>`;
  };

  /* ── smooth curve through points: monotone cubic (Fritsch–Carlson), so it never overshoots a flat run or dips below the floor */
  const smooth = (pts) => {
    const n = pts.length;
    if (n < 2) return n ? `M${pts[0][0]},${pts[0][1]}` : '';
    const dx = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = (pts[i + 1][1] - pts[i][1]) / (dx[i] || 1); }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
      const a = t[i] / m[i], b = t[i + 1] / m[i], h = a * a + b * b;
      if (h > 9) { const k = 3 / Math.sqrt(h); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
    }
    const f = (v) => v.toFixed(1);
    let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let i = 0; i < n - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = dx[i] / 3;
      d += ` C${f(x0 + h)},${f(y0 + t[i] * h)} ${f(x1 - h)},${f(y1 - t[i + 1] * h)} ${f(x1)},${f(y1)}`;
    }
    return d;
  };
  V.smooth = smooth;

  let gid = 0;
  /* gradients in user space: a stroke's own box collapses on flat data and the line vanishes */
  const grad = (id, x1, x2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="0" x2="${x2}" y2="0"><stop offset="0" stop-color="#ff9b71"/><stop offset=".55" stop-color="#fd4a2a"/><stop offset="1" stop-color="#fe0000"/></linearGradient>`;
  const fillg = (id, y1, y2) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}"><stop offset="0" stop-color="#fd4a2a" stop-opacity=".2"/><stop offset=".7" stop-color="#fd653f" stop-opacity=".05"/><stop offset="1" stop-color="#fd653f" stop-opacity="0"/></linearGradient>`;
  const endDot = (p) => `<g class="end" transform="translate(${p[0].toFixed(1)},${p[1].toFixed(1)})"><circle class="pulse" r="5"/><circle class="endpt" r="3.6"/></g>`;

  /* area chart for the Queue: gradient line, soft wash, live end point. Works in fractions of the max so it can morph between measures */
  const AG = { L: 4, R: 10, T: 14, B: 30 };
  const areaPts = (fr, W, H) => fr.map((v, i) => [AG.L + (i / (fr.length - 1)) * (W - AG.L - AG.R), AG.T + (1 - v) * (H - AG.T - AG.B)]);
  const niceMax = (data) => { const mx = Math.max(...data); return mx > 0 ? mx * 1.15 : 1; };
  V.area = (o) => {
    const W = o.W || 700, H = o.H || 250, { L, R, T, B } = AG, max = niceMax(o.data);
    const fr = o.data.map((v) => v / max), pts = areaPts(fr, W, H), line = smooth(pts), k = ++gid;
    const ticks = o.labels.map((l, i) => `<text class="lbl" x="${(L + (i / (o.labels.length - 1)) * (W - L - R)).toFixed(1)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === o.labels.length - 1 ? 'end' : 'middle'}">${l}</text>`).join('');
    const meta = { W, unit: o.unit || '', vals: o.data, tips: o.tips || null, fr: fr.map((v) => +v.toFixed(4)), pts: pts.map((p) => [+p[0].toFixed(1), +p[1].toFixed(1)]) };
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" data-chart='${JSON.stringify(meta).replace(/'/g, '&#39;')}'>
      <defs>${grad('lg' + k, L, W - R)}${fillg('fg' + k, T, H - B)}</defs>
      ${[0, 0.33, 0.66].map((f) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${T + f * (H - T - B)}" y2="${T + f * (H - T - B)}"/>`).join('')}
      <line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>
      <path class="fill fadein" d="${line} L${pts[pts.length - 1][0].toFixed(1)},${H - B} L${pts[0][0].toFixed(1)},${H - B} Z" fill="url(#fg${k})"/>
      <path class="shade draw" pathLength="1" d="${line}"/>
      <path class="line draw" pathLength="1" style="stroke:url(#lg${k})" d="${line}"/>
      ${endDot(pts[pts.length - 1])}
      <g class="ticks">${ticks}</g>
      <g class="hover" style="opacity:0;transition:opacity 120ms"><line x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="rgba(0,0,0,.25)" stroke-dasharray="2 3"/><circle r="5" fill="#fff" stroke="#fd3a1f" stroke-width="2.2"/></g>
    </svg>`;
  };
  /* morph an area chart from the previous shape (fractions, any length) to its own */
  V.morphArea = (svg, from, dur = 620) => {
    const meta = JSON.parse(svg.getAttribute('data-chart')), to = meta.fr, vb = svg.viewBox.baseVal, W = vb.width, H = vb.height;
    const n = to.length, src = to.map((_, i) => { const x = (i / (n - 1)) * (from.length - 1), a = Math.floor(x), b = Math.min(from.length - 1, a + 1); return from[a] + (from[b] - from[a]) * (x - a); });
    const ln = svg.querySelector('.line'), sh = svg.querySelector('.shade'), fl = svg.querySelector('.fill'), end = svg.querySelector('.end');
    svg.classList.add('morph');
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    const t0 = performance.now();
    const step = (now) => {
      const p = ease(Math.min(1, (now - t0) / dur));
      const pts = areaPts(src.map((v, i) => v + (to[i] - v) * p), W, H), d = smooth(pts), last = pts[pts.length - 1];
      ln.setAttribute('d', d); sh.setAttribute('d', d);
      fl.setAttribute('d', `${d} L${last[0].toFixed(1)},${H - AG.B} L${pts[0][0].toFixed(1)},${H - AG.B} Z`);
      end.setAttribute('transform', `translate(${last[0].toFixed(1)},${last[1].toFixed(1)})`);
      if (p < 1 && svg.isConnected) requestAnimationFrame(step); else svg.classList.remove('morph');
    };
    requestAnimationFrame(step);
  };

  /* line chart: grey dashed baseline series, gradient focus series with a wash, limit line with a label tag */
  V.lines = (o) => {
    const W = o.W || 600, H = o.H || 200, L = 34, R = 12, T = 12, B = 26, max = o.max, k = ++gid;
    const sx = (i, n) => L + (i / (n - 1)) * (W - L - R), sy = (v) => T + (1 - v / max) * (H - T - B);
    let last;
    const s = o.series.map((ser) => {
      const pts = ser.data.map((v, i) => [sx(i, ser.data.length), sy(v)]), d = smooth(pts);
      if (ser.cls === 'alt') return `<path class="line alt" d="${d}"/>`;
      last = pts[pts.length - 1];
      return `<path d="${d} L${pts[pts.length - 1][0]},${H - B} L${pts[0][0]},${H - B} Z" fill="url(#fg${k})" class="fadein"/><path class="shade draw" pathLength="1" d="${d}"/><path class="line draw" pathLength="1" style="stroke:url(#lg${k})" d="${d}"/>`;
    }).join('');
    const yt = o.yt.map((v) => `<text class="lbl s" x="${L - 10}" y="${sy(v) + 4}" text-anchor="end">${v}${o.unit || ''}</text>${v ? `<line class="grid" x1="${L}" x2="${W - R}" y1="${sy(v)}" y2="${sy(v)}"/>` : ''}`).join('');
    const xt = o.xt.map((l, i) => `<text class="lbl s" x="${sx(i, o.xt.length)}" y="${H - 6}" text-anchor="${i === 0 ? 'start' : i === o.xt.length - 1 ? 'end' : 'middle'}">${l}</text>`).join('');
    const ly = o.limit != null ? sy(o.limit) : 0;
    const lim = o.limit != null ? `<line class="limit" x1="${L}" x2="${W - R}" y1="${ly}" y2="${ly}"/><rect class="tag" x="${W - R - 62}" y="${ly - 10}" width="62" height="20" rx="10"/><text class="lbl s" x="${W - R - 31}" y="${ly + 4}" text-anchor="middle" style="fill:#2a2a2c">Limit ${o.limit}${o.unit || ''}</text>` : '';
    return `<svg class="chart" viewBox="0 0 ${W} ${H}"><defs>${grad('lg' + k, L, W - R)}${fillg('fg' + k, T, H - B)}</defs>${yt}<line class="axis" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>${s}${last ? endDot(last) : ''}${lim}${xt}</svg>`;
  };

  /* bars as stacked segments, like a level meter. The day to look at is red */
  V.bars = (o) => {
    const W = o.W || 600, H = o.H || 200, L = 8, R = 8, T = 22, B = 26, n = o.data.length, colW = (W - L - R) / n, bw = Math.min(46, colW * 0.5);
    const segH = 6, gap = 2.5, rows = Math.floor((H - T - B) / (segH + gap)), max = o.max;
    const bars = o.data.map((v, i) => {
      const x = L + (i + 0.5) * colW - bw / 2, on = Math.max(1, Math.round((v / max) * rows));
      let segs = '';
      for (let r = 0; r < on; r++) segs += `<rect class="sg${r === on - 1 ? ' top' : ''}" x="${x.toFixed(1)}" y="${(H - B - (r + 1) * (segH + gap) + gap).toFixed(1)}" width="${bw.toFixed(1)}" height="${segH}" rx="1.6"/>`;
      const ghost = Array.from({ length: rows - on }, (_, r) => `<rect x="${x.toFixed(1)}" y="${(H - B - (on + r + 1) * (segH + gap) + gap).toFixed(1)}" width="${bw.toFixed(1)}" height="${segH}" rx="1.6" fill="rgba(0,0,0,.035)"/>`).join('');
      const topY = H - B - on * (segH + gap);
      return `${ghost}<g class="grow${i === o.hot ? ' hot' : ''}" style="--i:${i}">${segs}</g><text class="lbl s" x="${(x + bw / 2).toFixed(1)}" y="${(topY - 6).toFixed(1)}" text-anchor="middle" style="${i === o.hot ? 'fill:#e00a00;font-weight:500' : ''}">${v}</text><text class="lbl s" x="${(x + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${o.labels[i]}</text>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}">${bars}</svg>`;
  };

  /* charts are drawn at their real size after layout, so text and dots never stretch */
  V._m = {}; let mid = 0;
  V.mount = (fn, style = '') => { const id = 'm' + (++mid); V._m[id] = fn; return `<div class="chartbox" data-mount="${id}" style="position:relative;${style}"></div>`; };
  V.runMounts = (root) => {
    root.querySelectorAll('[data-mount]').forEach((el) => {
      const fn = V._m[el.dataset.mount]; if (!fn) return;
      el.innerHTML = fn(el.clientWidth, el.clientHeight);
    });
    V._m = {};
  };

  /* agent suggestion: spark, the instruction, and a replay meter of how many failing calls it fixes */
  const SPARK = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5c.6 5.6 2.9 7.9 8.5 8.5-5.6.6-7.9 2.9-8.5 8.5-.6-5.6-2.9-7.9-8.5-8.5 5.6-.6 7.9-2.9 8.5-8.5z"/><circle fill="currentColor" cx="19.5" cy="19.5" r="1.6"/></svg>';
  V.spark = SPARK;
  V.sugBody = (g, anim) => {
    let k = 0;
    const words = g.text.split(' ').map((w) => `<span class="w" style="--k:${k++}">${esc(w)}</span>`).join(' ');
    return `<div class="sughead">${SPARK}<span class="cap" style="color:var(--ink2)">${esc(g.kind)}</span><span class="spacer"></span>${V.chip(g.conf + ' confidence', 'plain')}</div>
      <p class="sugq${anim ? ' anim' : ''}">“${words}”</p>
      <div class="meter"><div class="segs" role="img" aria-label="${g.fixed} of ${g.of} calls pass in replay">${Array.from({ length: g.of }, (_, i) => `<i class="${i < g.fixed ? 'on' : ''}" style="--k:${i}"></i>`).join('')}</div><span class="meta"><b style="color:var(--ink);font-weight:500">${g.fixed} of ${g.of}</b> ${esc(g.label)} calls fixed in replay</span></div>`;
  };
  V.suggest = (list, i, o = {}) => {
    const g = list[i % list.length], n = list.length;
    const nav = n > 1 ? `<div class="sugnav"><span class="meta">${(i % n) + 1} of ${n}</span>${V.btn('', { icon: 'back', xs: true, act: 'sug', arg: '-1', aria: 'Previous suggestion' })}${V.btn('', { icon: 'fwd', xs: true, act: 'sug', arg: '1', aria: 'Next suggestion' })}</div>` : '';
    return `<section class="panel sug${o.fill ? ' fill' : ''}">${V.ptitle('Suggested Agent Fix', { end: nav })}
      <div class="sugcard">${V.sugBody(g, o.anim)}</div>
      <div class="row" style="margin-top:12px">${V.btn(g.cta || 'Edit and Test', { pri: true, modal: 'addInstr' })}${V.btn('Dismiss', { act: n > 1 ? 'sugdismiss' : 'toast', arg: 'Suggestion dismissed' })}<span class="spacer"></span>${g.go ? V.btn('See the ' + g.of + ' Calls', { xs: true, go: g.go }) : ''}</div>
    </section>`;
  };

  /* ── dot-matrix glyphs for transient states. '#' ink, 'r' red. Dots light in a sweep; .loop keeps them breathing */
  const G = {
    check: ['...........', '...........', '.........#.', '........##.', '.......##..', '.##...##...', '..##.##....', '...###.....', '....#......'],
    send: ['...........', '......#....', '......##...', '.########..', '.#########.', '.########..', '......##...', '......#....', '...........'],
    back: ['...........', '...#.......', '..##.......', '.#######...', '..##....#..', '...#.....#.', '.........#.', '........#..', '..######...'],
    hang: ['...........', '...........', '...........', '...#####...', '.#########.', '###.....###', '###.....###', '.#.......#.', '...........'],
    ring: ['.rrrrrrrrr.', 'r.........r', '..rrrrrrr..', '.r.......r.', '...rrrrr...', '...........', '..#######..', '###.....###', '###.....###'],
    agent: ['...........', '.#########.', '.#.......#.', '.#.rr.rr.#.', '.#.......#.', '.#..###..#.', '.#.......#.', '.#########.', '....###....'],
    play: ['...........', '...#.......', '...###.....', '...#####...', '...#######.', '...#####...', '...###.....', '...#.......', '...........'],
    flat: ['...........', '...........', '...........', '...........', 'rr#r#r#r#rr', '...........', '...........', '...........', '...........']
  };
  V.glyph = (name, o = {}) => {
    const rows = G[name] || G.check, p = o.pitch || 9, r = o.r || 3.1, W = rows[0].length * p, H = rows.length * p;
    let dots = '';
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      const cx = (x * p + p / 2).toFixed(1), cy = (y * p + p / 2).toFixed(1);
      if (ch === '.') dots += `<circle class="gh" cx="${cx}" cy="${cy}" r="${r}"/>`;
      else dots += `<circle class="${ch === 'r' ? 'on red' : 'on'}" cx="${cx}" cy="${cy}" r="${r}" style="--d:${x + y * 0.6}"/>`;
    }));
    return `<svg class="dm${o.loop ? ' loop' : ''}${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${W} ${H}" width="${o.size || W}" aria-hidden="true">${dots}</svg>`;
  };
  /* three dot loader for busy buttons */
  V.loader = '<span class="ld" aria-hidden="true"><i></i><i></i><i></i></span>';
  /* idle level-meter illustration for empty states */
  V.idle = (cols = 13) => `<div class="idle" aria-hidden="true">${Array.from({ length: cols }, (_, c) => `<span style="--c:${c}">${'<i></i>'.repeat(5)}</span>`).join('')}</div>`;

  V.fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  V.ts = (s) => { const [m, x] = s.split(':'); return +m * 60 + +x; };
})();
