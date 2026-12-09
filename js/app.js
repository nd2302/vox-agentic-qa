/* Shell: fit to window, 3D hinge, nav keys, sounds, router, events, live clocks and playback. */
(function () {
  const V = window.V, S = V.S, D = V.D, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => Array.from(r.querySelectorAll(q));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────────────────────── fit */
  const fit = () => { const s = Math.min(innerWidth / 1440, innerHeight / 900); document.documentElement.style.setProperty('--s', s.toFixed(4)); V.scale = s; };
  addEventListener('resize', fit); fit();

  /* ───────────────────────── nav keys */
  const TABS = [['queue', 'Queue', 12], ['issues', 'Issues', 124], ['agents', 'Agents', 236], ['reporting', 'Reporting', 348], ['live', 'Live', 460], ['settings', 'Settings', 572]];
  const routeTab = (r) => ({ call: 'queue', workspace: 'settings' }[r] || r);
  let down = null;
  const keyGeo = (k) => {
    const on = routeTab(S.route[0]) === k, z = down === k ? 1 : on ? 2.5 : 7;
    return { on, z };
  };
  const pos = (y) => (y < 0 ? `bottom:${-y}px` : `top:${y}px`);
  function buildNav() {
    $('#nav').insertAdjacentHTML('beforeend', TABS.map(([k, name, y]) => `<div class="kw" data-tab="${k}" style="${pos(y)};height:104px"><i class="ke t"></i><i class="ke b"></i><i class="ke r"></i><button class="tab" data-key="tab" data-go="#${k === 'settings' ? 'workspace' : k}" aria-label="${name}"><span>${k === 'live' ? '<i class="led" aria-hidden="true"></i>' : ''}${name}</span></button></div>`).join(''));
    $('#side').insertAdjacentHTML('afterbegin', '<div class="rail" style="left:0;right:0;border-radius:8px 0 0 8px;box-shadow:inset -1px 1px 4px rgba(0,0,0,.28),inset 0 0 0 1px rgba(0,0,0,.08)"></div>' +
      TABS.map(([k, , y]) => `<div class="kw" data-side="${k}" style="${pos(y)};height:104px"><i class="ke t"></i><i class="ke b"></i><i class="ke l"></i><button class="sk" tabindex="-1" aria-hidden="true" data-key="tab" data-go="#${k === 'settings' ? 'workspace' : k}"></button></div>`).join(''));
  }
  function paintNav() {
    TABS.forEach(([k]) => {
      const { on, z } = keyGeo(k), f = $(`[data-tab="${k}"]`), s = $(`[data-side="${k}"]`);
      f.classList.toggle('on', on); s.classList.toggle('on', on);
      f.style.left = -z + 'px'; f.style.width = 40 + z + 'px'; f.style.transform = `translateZ(${z}px)`;
      s.style.left = '6px'; s.style.right = -z + 'px'; s.style.transform = `translateZ(${z}px)`;
      $('button', f).setAttribute('aria-current', on ? 'page' : 'false');
    });
  }

  /* ───────────────────────── sound: short filtered-noise ticks, like a TE key */
  let ac, nb, out;
  function audio() {
    if (!S.sound) return null;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC(); const n = Math.floor(ac.sampleRate * 0.25); nb = ac.createBuffer(1, n, ac.sampleRate); const d = nb.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tick(at, hz, q, g, dur, thump) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    src.buffer = nb; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q;
    v.gain.setValueAtTime(g, at); v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f); f.connect(v); v.connect(out); src.start(at, Math.random() * 0.15); src.stop(at + dur + 0.02);
    if (thump) {
      const o = ac.createOscillator(), og = ac.createGain();
      o.frequency.setValueAtTime(thump * 1.6, at); o.frequency.exponentialRampToValueAtTime(thump, at + 0.04);
      og.gain.setValueAtTime(g * 0.9, at); og.gain.exponentialRampToValueAtTime(0.0001, at + dur * 1.6);
      o.connect(og); og.connect(out); o.start(at); o.stop(at + dur * 1.6 + 0.02);
    }
  }
  V.sound = (kind) => {
    const a = audio(); if (!a) return; const t = a.currentTime + 0.002;
    if (kind === 'down') { tick(t, 3300, 1.3, 0.16, 0.016); tick(t + 0.003, 1300, 1.8, 0.08, 0.028); }
    if (kind === 'up') tick(t, 4300, 1.6, 0.06, 0.012);
    if (kind === 'ka') tick(t, 2500, 1.1, 0.22, 0.02);
    if (kind === 'chunk') { tick(t, 620, 0.8, 0.3, 0.075, 92); tick(t + 0.006, 2100, 1.5, 0.08, 0.02); }
  };

  /* ───────────────────────── hinge physics: the device swings open on its left edge */
  const P = { a: 0, av: 0, at: 0, z: -40, zv: 0 };
  let raf = null;
  function loop() {
    if (raf) return;
    let last = performance.now();
    const stage = $('#stage'), root = $('#root');
    const step = (t) => {
      const dt = Math.min(0.032, (t - last) / 1000); last = t;
      P.av += ((P.at - P.a) * 150 - P.av * 19) * dt; P.a += P.av * dt;
      P.zv += ((0 - P.z) * 520 - P.zv * 24) * dt; P.z += P.zv * dt;
      const done = Math.abs(P.at - P.a) < 0.01 && Math.abs(P.av) < 0.01 && Math.abs(P.z) < 0.05 && Math.abs(P.zv) < 0.05;
      if (done) { P.a = P.at; P.av = 0; P.z = 0; P.zv = 0; }
      /* at rest the stage has no transform at all, so the browser repaints it sharp instead of reusing a scaled texture */
      stage.style.transform = done && P.a === 0 ? '' : `translate3d(${(P.a * 3.6).toFixed(2)}px,0,${P.z.toFixed(2)}px) rotateY(${P.a.toFixed(3)}deg)`;
      root.style.setProperty('--tilt', (P.a / 20).toFixed(3));
      raf = done ? null : requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  const L = { x: 0.3, y: 0.14, tx: 0.3, ty: 0.14 }; let lraf = null;
  function light(x, y) {
    L.tx = x; L.ty = y; if (lraf) return;
    const root = $('#root');
    const step = () => {
      L.x += (L.tx - L.x) * 0.12; L.y += (L.ty - L.y) * 0.12;
      root.style.setProperty('--lx', (L.x * 100).toFixed(2) + '%'); root.style.setProperty('--ly', (L.y * 100).toFixed(2) + '%');
      root.style.setProperty('--sx', ((0.5 - L.x) * 2.4).toFixed(3)); root.style.setProperty('--sy', (0.4 + (0.5 - L.y) * 1.6).toFixed(3));
      lraf = Math.abs(L.tx - L.x) + Math.abs(L.ty - L.y) > 0.002 ? requestAnimationFrame(step) : null;
    };
    lraf = requestAnimationFrame(step);
  }

  /* ───────────────────────── router */
  const parse = () => (location.hash.replace(/^#\/?/, '') || 'queue').split('-').filter(Boolean);
  function screenHTML() {
    const [r, a, b, c] = S.route;
    switch (r) {
      case 'call': return V.screens.call(a);
      case 'issues': return V.screens.issues(a);
      case 'live': return V.screens.live(a, b);
      case 'agents': return V.screens.agents(a, b, c);
      case 'reporting': return V.screens.reporting(a, b);
      case 'workspace': return V.screens.settings(a);
      default: return V.screens.queue();
    }
  }
  const TITLES = { queue: 'Review Queue', call: 'Call 7731', issues: 'Issue Types', live: 'Live Calls', agents: 'Agents', reporting: 'Reporting', workspace: 'Settings' };

  /* radii like the 3D UI kit: blocks are 2px, except the corners on the very outside of the layout, which are 10px.
     A pill inside an outer cell follows its cell. Measured in layout pixels, so the 3D tilt never skews it. */
  function shape(view) {
    const main = $('.main', view);
    if (main) {
      const W = main.offsetWidth, H = main.offsetHeight, t = 1.5;
      $$('.panel, .cell, .tile', main).filter((el) => !el.parentElement.closest('.panel, .cell, .tile')).forEach((el) => {
        let x = 0, y = 0, e = el;
        while (e && e !== main) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
        const r = x + el.offsetWidth, b = y + el.offsetHeight;
        const c = [x < t && y < t, r > W - t && y < t, r > W - t && b > H - t, x < t && b > H - t];
        el.style.borderRadius = c.map((o) => (o ? 'var(--r-out)' : 'var(--r-panel)')).join(' ');
      });
    }
    /* sliding rule under the active sub tab */
    $$('.subnav', view).forEach((nav) => {
      const on = $('.sn.on', nav), ink = $('.sn-ink', nav); if (!on || !ink) return;
      const key = nav.textContent, last = (V.ink || {})[key];
      if (last) { ink.style.transition = 'none'; ink.style.left = last[0] + 'px'; ink.style.width = last[1] + 'px'; void ink.offsetWidth; ink.style.transition = ''; }
      ink.style.left = on.offsetLeft + 'px'; ink.style.width = on.offsetWidth + 'px';
      (V.ink = V.ink || {})[key] = [on.offsetLeft, on.offsetWidth];
    });
  }

  function render(anim) {
    const view = $('#view');
    const keep = $$('[data-keep], .scroll', view).map((el) => el.scrollTop);
    view.classList.remove('rise');
    view.innerHTML = screenHTML();
    V.runMounts(view);
    $$('[data-livewave]', view).forEach((el) => (el.innerHTML = V.liveWave(el.clientWidth)));
    if (!anim) $$('[data-keep], .scroll', view).forEach((el, i) => { if (keep[i] != null) el.scrollTop = keep[i]; });
    $$('[data-bottom]', view).forEach((el) => (el.scrollTop = el.scrollHeight));
    if (anim && !reduce) {
      let i = 0;
      $$('.ph, .main .panel, .main .bar, .main .tile, .main .ctl', view).forEach((el) => { if (!el.parentElement.closest('.panel')) el.style.setProperty('--i', i++); });
      void view.offsetWidth; view.classList.add('rise');
      clearTimeout(render.t); render.t = setTimeout(() => view.classList.remove('rise'), 1500);
    }
    shape(view);
    hookCharts(view);
    paintTop();
    document.title = 'VOX · ' + (TITLES[S.route[0]] || 'Review Queue');
  }
  V.render = render;

  function go() {
    const prev = S.route.join('-');
    S.route = parse();
    const tabChanged = routeTab((prev.split('-')[0]) || '') !== routeTab(S.route[0]);
    if (S.route[0] !== 'call') S.call.playing = false;
    const tk = S.route[0] === 'live' && S.route[2] === 'takeover';
    if (!tk) { S.tk.muted = false; S.tk.hold = false; }
    if (tk && prev !== S.route.join('-')) startJoin();
    S.pop = null; S.modal = null; S.mdone = null; paintLayer();
    paintNav();
    if (tabChanged && prev) { V.sound('chunk'); P.zv -= 520; if (P.a > 1) P.av -= 26; loop(); }
    render(true);
  }
  addEventListener('hashchange', go);

  /* ───────────────────────── top bar, overlays */
  const unread = () => D.notes.filter((n) => n.unread && !S.read[n.id]).length;
  function paintTop() {
    const n = unread(), b = $('#bell .badge');
    if (b) { b.textContent = n; b.style.display = n ? '' : 'none'; }
    $('#bell').classList.toggle('on', S.pop === 'notes');
    $('#acct').classList.toggle('on', S.pop === 'account');
    $('#share').style.display = S.route[0] === 'queue' ? '' : 'none';
  }
  function notesPop() {
    const un = D.notes.filter((n) => n.unread && !S.read[n.id]), early = D.notes.filter((n) => !(n.unread && !S.read[n.id]));
    const item = (n, u) => `<button class="ni${u ? ' unread' : ''}" data-act="note" data-arg="${n.id}"><span class="t1">${V.esc(n.title)}</span><span class="meta">${n.when}</span><span class="t2">${V.esc(n.body)}</span></button>`;
    return `<div class="pop nt" role="dialog" aria-label="Notifications" style="right:26px;top:66px">
      <div class="nh"><h3>Notifications</h3><span class="spacer"></span>${un.length ? '<button class="link" data-act="markall">Mark All Read</button>' : ''}${V.btn('', { icon: 'gear', xs: true, go: '#workspace-notifications', aria: 'Notification settings' })}</div>
      ${un.length ? `<div class="grp"><i class="dot red"></i><span class="cap" style="color:var(--red-deep)">${un.length} Unread</span></div>${un.map((n) => item(n, true)).join('')}` : `<div class="grp"><span class="cap">You’re all caught up</span></div>`}
      <div class="grp" style="margin-top:6px"><span class="cap">Earlier</span></div>${early.map((n) => item(n, false)).join('')}
      <div style="height:8px"></div></div>`;
  }
  function accountPop() {
    return `<div class="pop" role="menu" aria-label="Account" style="right:26px;top:66px;width:260px;padding:6px 0">
      <div style="padding:10px 16px 12px" class="row"><span class="avatar">AM</span><div><p>Alex Morgan</p><p class="meta">Admin · Larkfield Dental</p></div></div>
      <div class="hr" style="margin:0 0 6px"></div>
      <button class="ni" data-act="sound" style="grid-template-columns:1fr auto;align-items:center"><span>Key sounds</span>${V.sw(S.sound, 'Key sounds').replace('data-act="switch"', '')}</button>
      <button class="ni" data-act="still" style="grid-template-columns:1fr auto;align-items:center"><span>3D tilt and motion</span>${V.sw(!S.still, '3D tilt and motion').replace('data-act="switch"', '')}</button>
      <button class="ni" data-go="#workspace-account" style="grid-template-columns:1fr"><span>Settings</span></button>
      <button class="ni" data-go="#agents" style="grid-template-columns:1fr"><span>Switch Agent</span></button>
      <button class="ni" data-act="toast" data-arg="Signed out (demo)" style="grid-template-columns:1fr"><span>Sign Out</span></button>
    </div>`;
  }
  function menuPop() {
    const M = S.pop;
    return `<div class="pop menu" role="menu" style="left:${M.x}px;top:${M.y}px;min-width:${M.w}px">${M.opts.map((o, i) => `<button class="mi${o === M.cur ? ' on' : ''}" role="menuitemradio" aria-checked="${o === M.cur}" data-act="mpick" data-arg="${i}"><span>${V.esc(o)}</span>${o === M.cur ? V.icon('check', 14) : ''}</button>`).join('')}</div>`;
  }
  function toastHTML() {
    const T = typeof S.toast === 'string' ? { msg: S.toast } : S.toast;
    if (T.prog) return `<div class="toast prog" role="status">${V.glyph('play', { loop: true, size: 26, pitch: 9, r: 3.2 })}<span>${V.esc(T.msg)}</span><span class="tp num"><b>${T.prog[0]}</b> / ${T.prog[1]}</span><span class="tmeter"><i style="width:${(T.prog[0] / T.prog[1]) * 100}%"></i></span></div>`;
    return `<div class="toast" role="status"><i class="dot${T.tone ? ' ' + T.tone : ''}"></i><span>${V.esc(T.msg)}</span>${V.btn('', { icon: 'x', xs: true, cls: 'x', aria: 'Dismiss' }).replace('<button', '<button data-act="untoast"')}<i class="tbar"></i></div>`;
  }
  /* only freshly opened layers animate in, so repainting a layer never replays its entrance */
  const seen = { pop: null, modal: null, toast: null, ask: false };
  function paintLayer(o = {}) {
    const layer = $('#layer');
    const popKey = S.pop && (S.pop.key != null ? 'menu' + S.pop.key + S.pop.x : S.pop), toastKey = S.toast && (S.toast.id || S.toast);
    const en = { pop: popKey && popKey !== seen.pop, modal: S.modal && S.modal !== seen.modal, toast: toastKey && toastKey !== seen.toast, ask: S.ask && !seen.ask };
    const swap = o.swap && en.modal;
    let html = '';
    if (S.pop) html += `<div class="scrim clear" data-close></div>` + (S.pop === 'notes' ? notesPop() : S.pop === 'account' ? accountPop() : menuPop());
    if (S.modal) html += V.renderModal(S.modal, { done: S.mdone === S.modal, h: S.mH, w: S.mW, enter: en.modal && !swap, swap, scrimStill: !en.modal || swap });
    if (S.ask && !S.modal) html += `<div class="ask${en.ask ? ' enter' : ''}" role="dialog" aria-label="Motion"><p>Prefer a steadier screen?<small>Turn off the 3D tilt and keep the device fixed. You can change this in your account menu.</small></p>${V.btn('Keep 3D', { act: 'motion', arg: '1' })}${V.btn('Reduce Motion', { pri: true, act: 'motion', arg: '0' })}</div>`;
    if (S.toast && !S.ask) html += toastHTML();
    layer.innerHTML = html;
    const dn = $('.modal.done', layer);
    if (dn && S.mH && !dn.dataset.fit) { dn.dataset.fit = 1; const c = $('.mdone', dn); requestAnimationFrame(() => { dn.style.width = '420px'; dn.style.height = Math.min(S.mH, c.scrollHeight) + 'px'; }); }
    if (en.pop) { const p = $('.pop', layer); if (p) p.classList.add('enter'); }
    if (en.toast) { const t = $('.toast', layer); if (t) t.classList.add('enter'); }
    const tb = $('.toast .tbar', layer); if (tb && S.toast && S.toast.until) { const left = Math.max(0, S.toast.until - Date.now()); tb.style.transitionDuration = '0ms'; tb.style.transform = `scaleX(${left / 2800})`; requestAnimationFrame(() => requestAnimationFrame(() => { tb.style.transitionDuration = left + 'ms'; tb.style.transform = 'scaleX(0)'; })); }
    seen.pop = popKey || null; seen.modal = S.modal || null; seen.toast = toastKey || null; seen.ask = !!S.ask;
    paintTop();
    if (S.modal && en.modal && !S.mdone) { const f = $('.modal .mb input, .modal .mb textarea, .modal .mf .pri', layer); if (f) setTimeout(() => f.focus({ preventScroll: true }), 60); }
  }
  V.paintLayer = paintLayer;
  /* close whatever is open with a short exit, then run the next step */
  function closeLayer(after) {
    const layer = $('#layer'), parts = $$('.modal, .pop, .scrim', layer);
    const done = () => { S.modal = null; S.pop = null; S.mdone = null; paintLayer(); if (after) after(); };
    if (!parts.length || reduce) return done();
    parts.forEach((el) => el.classList.add('out'));
    setTimeout(done, 170);
  }
  V.toast = (msg, o = {}) => {
    S.toast = Object.assign({ msg, id: Date.now() + Math.random(), until: Date.now() + 2800 }, o); paintLayer();
    clearTimeout(V.toast.t); V.toast.t = setTimeout(hideToast, 2800);
  };
  function hideToast() {
    const t = $('#layer .toast');
    if (!t || reduce) { S.toast = null; paintLayer(); return; }
    t.classList.add('out'); setTimeout(() => { S.toast = null; paintLayer(); }, 200);
  }

  /* busy button: keeps its width, swaps its label for a dot loader */
  function busy(el, label) {
    if (!el) return;
    el.style.minWidth = el.offsetWidth + 'px'; el.classList.add('busy'); el.disabled = true;
    el.innerHTML = V.loader + `<span>${V.esc(label)}</span>`;
    const f = el.closest('.mf'); if (f) $$('button', f).forEach((b) => (b.disabled = true));
  }
  const VERB = { Send: 'Sending', Save: 'Saving', Create: 'Creating', Fail: 'Saving', Clear: 'Clearing', Transfer: 'Transferring', End: 'Ending Call', Roll: 'Rolling Back', Export: 'Preparing', Request: 'Sending', Invite: 'Sending' };
  const verb = (pri) => VERB[pri.split(' ')[0]] || 'Working';

  /* the Queue chart: swap data under a morph, count the readout to its new value */
  function tweenNum(el, a, b) {
    const pa = parseFloat(a.replace(/,/g, '')), pb = parseFloat(b.replace(/,/g, '')), dec = (b.split('.')[1] || '').length;
    if (isNaN(pa) || isNaN(pb) || pa === pb) return;
    const t0 = performance.now(), f = (v) => v.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    const step = (now) => { const p = Math.min(1, (now - t0) / 560), e = 1 - Math.pow(1 - p, 4); el.textContent = f(pa + (pb - pa) * e); if (p < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = b; };
    requestAnimationFrame(step);
  }
  function chartSwap(mut) {
    const old = $('#view svg[data-chart]'), prev = old && JSON.parse(old.getAttribute('data-chart')).fr;
    const rd = $('#view [data-read]'), oldTxt = rd && rd.textContent;
    mut(); render();
    if (reduce) return;
    const svg = $('#view svg[data-chart]'); if (svg && prev) V.morphArea(svg, prev);
    const nr = $('#view [data-read]'); if (nr && oldTxt) tweenNum(nr, oldTxt, nr.textContent);
    const nt = $('#view [data-note]'); if (nt) nt.classList.add('flash');
  }

  /* taking over a live call: a short joining sequence before the controls appear */
  let joinT = [];
  function startJoin() {
    joinT.forEach(clearTimeout); joinT = [];
    S.tk = { muted: false, hold: false, ended: false, outcome: 0, addType: true, said: [], joining: 1 };
    const here = S.route.join('-'), step = reduce ? 260 : 620;
    [2, 3, 4].forEach((n, i) => joinT.push(setTimeout(() => {
      if (S.route.join('-') !== here) return;
      if (n < 4) { S.tk.joining = n; $$('#view .steps li').forEach((li, k) => (li.className = n > k + 1 ? 'done' : n === k + 1 ? 'cur' : '')); if (n === 3) V.sound('ka'); return; }
      S.tk.joining = 0; render(); enter($('#view .main > .col:last-child'));
    }, step * (i + 1) + 120)));
  }
  function enter(col) {
    if (!col || reduce) return;
    [...col.children].forEach((c, i) => c.style.setProperty('--i', i));
    col.classList.add('enter'); setTimeout(() => col.classList.remove('enter'), 1000);
  }

  /* ───────────────────────── call playback */
  let praf = null;
  function playLoop() {
    if (praf) return;
    let last = performance.now();
    const step = (t) => {
      const dt = (t - last) / 1000; last = t;
      if (!S.call.playing || S.route[0] !== 'call') { praf = null; return; }
      S.call.t = Math.min(D.call.dur, S.call.t + dt);
      if (S.call.t >= D.call.dur) { S.call.playing = false; render(); praf = null; return; }
      paintPlayback(false);
      praf = requestAnimationFrame(step);
    };
    praf = requestAnimationFrame(step);
  }
  function paintPlayback(jump) {
    const C = D.call, t = S.call.t, view = $('#view');
    const ph = $('[data-ph]', view);
    if (ph) { const vb = ph.ownerSVGElement.viewBox.baseVal, w = +ph.getAttribute('width'); ph.setAttribute('x', ((t / C.dur) * vb.width - w / 2).toFixed(1)); }
    const tm = $('[data-time]', view); if (tm) tm.firstChild.nodeValue = V.fmt(t);
    const tk = $('[data-ticker]', view);
    if (tk) {
      const spoken = C.lines.filter((l) => l.who !== 'Tool'); let k = 0; spoken.forEach((l, i) => { if (V.ts(l.ts) <= t) k = i; });
      $$('.ln', tk).forEach((el, i) => { const off = i - k; el.style.transform = `translateY(${(off + 1) * 32}px)`; el.style.opacity = Math.abs(off) <= 1 ? (off === 0 ? 1 : 0.55) : 0; });
    }
    const cur = V.lineAt(C.lines, t);
    $$('.tx[data-act="seek"]', view).forEach((el, i) => {
      const now = i === cur;
      if (now && !el.classList.contains('now')) { el.classList.add('now'); const sc = el.closest('.scroll'); if (sc && (S.call.playing || jump)) { const top = el.offsetTop - sc.clientHeight / 2 + el.clientHeight / 2; sc.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' }); } }
      else if (!now) el.classList.remove('now');
    });
  }

  /* ───────────────────────── chart hover readout */
  function hookCharts(view) {
    $$('svg[data-chart]', view).forEach((svg) => {
      const d = JSON.parse(svg.getAttribute('data-chart')), g = $('.hover', svg), ln = $('line', g), dot = $('circle', g);
      const box = svg.parentElement; let tip = null;
      svg.addEventListener('mousemove', (ev) => {
        const r = svg.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * d.W;
        let k = 0; d.pts.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(d.pts[k][0] - x)) k = i; });
        const [px, py] = d.pts[k];
        g.style.opacity = 1; ln.setAttribute('x1', px); ln.setAttribute('x2', px); dot.setAttribute('cx', px); dot.setAttribute('cy', py);
        if (!tip) { tip = document.createElement('div'); tip.className = 'chip plain'; tip.style.cssText = 'position:absolute;pointer-events:none;transform:translate(-50%,-150%);z-index:2'; box.appendChild(tip); }
        tip.style.left = (px / d.W) * 100 + '%'; tip.style.top = (py / svg.viewBox.baseVal.height) * 100 + '%';
        tip.textContent = `${d.vals[k]} ${d.unit}`;
      });
      svg.addEventListener('mouseleave', () => { g.style.opacity = 0; if (tip) { tip.remove(); tip = null; } });
    });
  }

  /* dropdown menus for the small caret buttons */
  let menuEl = null;
  function openMenu(el, opts, cur, key) {
    if (S.pop && S.pop.key === key && menuEl === el) return closeLayer();
    const lr = $('#layer').getBoundingClientRect(), r = el.getBoundingClientRect(), s = V.scale || 1;
    menuEl = el;
    S.pop = { key, opts, cur, x: Math.round((r.left - lr.left) / s), y: Math.round((r.bottom - lr.top) / s + 6), w: Math.max(150, Math.round(r.width / s)) };
    paintLayer();
  }

  /* ───────────────────────── actions */
  const A = {
    metric: (k) => { if (S.q.metric !== k) chartSwap(() => (S.q.metric = k)); },
    qset: (arg, el) => { const [key, opts] = arg.split(':'); openMenu(el, opts.split('|'), S.q[key], key); },
    cycle: (arg, el) => openMenu(el, arg.split('|'), el.textContent.trim(), ''),
    mpick: (i) => {
      const M = S.pop, val = M.opts[+i]; closeLayer();
      if (M.key) { if (S.q[M.key] !== val) chartSwap(() => (S.q[M.key] = val)); return; }
      const el = menuEl, tn = el && Array.from(el.childNodes).find((x) => x.nodeType === 3 && x.nodeValue.trim()); if (tn) tn.nodeValue = val;
    },
    copy: (a, el) => {
      try { navigator.clipboard && navigator.clipboard.writeText(location.href).catch(() => {}); } catch (e) {}
      if (el.classList.contains('ok')) return;
      const html = el.innerHTML; el.classList.add('ok'); el.innerHTML = V.icon('check', 16) + 'Link Copied';
      setTimeout(() => { el.classList.remove('ok'); el.innerHTML = html; }, 1700);
    },
    toast: (m) => { S.pop = null; V.toast(m); },
    untoast: () => { clearTimeout(V.toast.t); hideToast(); },
    seek: (t) => { S.call.t = +t; paintPlayback(true); },
    play: () => { if (S.call.t >= D.call.dur - 0.5) S.call.t = 0; S.call.playing = !S.call.playing; render(); if (S.call.playing) playLoop(); },
    nextflag: () => { const f = D.call.flags.find((x) => x.at > S.call.t + 0.5) || D.call.flags[0]; S.call.t = f.at; paintPlayback(true); },
    calltab: (k) => { S.call.tab = k; render(); if (k === 'transcript') paintPlayback(true); },
    sel: (arg) => { const [k, v] = arg.split(':'); S.sel[k] = v; render(); },
    tfilter: (k) => { S.testFilter = k; render(); },
    runtests: (a, el) => {
      if (S.running) return; S.running = true;
      const total = 48, html = el && el.innerHTML; let n = 0;
      if (el) { el.classList.add('busy'); el.innerHTML = V.loader + 'Running'; }
      clearTimeout(V.toast.t); S.toast = { msg: 'Running 48 tests on v15', prog: [0, total], id: 'run' }; paintLayer();
      const iv = setInterval(() => {
        n = Math.min(total, n + 1 + (n % 4 === 0 ? 1 : 0)); S.toast.prog[0] = n;
        const b = $('#layer .toast .tp b'), m = $('#layer .toast .tmeter i'); if (b) b.textContent = n; if (m) m.style.width = (n / total) * 100 + '%';
        if (n < total) return;
        clearInterval(iv); S.running = false;
        if (el && el.isConnected) { el.classList.remove('busy'); el.innerHTML = html; }
        setTimeout(() => V.toast('Run 89 on v15: 46 of 48 pass. 2 need a look', { tone: 'amber' }), 250);
      }, reduce ? 20 : 62);
    },
    mute: () => { S.tk.muted = !S.tk.muted; render(); },
    hold: () => { S.tk.hold = !S.tk.hold; if (S.tk.hold) S.holdFor = 0; render(); },
    end: () => { S.modal = 'endCall'; paintLayer(); },
    handback: () => {
      const id = S.route[1]; S.tk.leaving = true; render();
      setTimeout(() => { S.tk = { muted: false, hold: false, ended: false, outcome: 0, addType: true, said: [] }; location.hash = '#live-' + id; V.toast('Handed back to the agent'); }, reduce ? 300 : 1400);
    },
    hint: (a, el) => {
      const ta = el.closest('.panel').querySelector('textarea'); const txt = (ta && ta.value.trim()) || '';
      if (!txt) { if (ta) { ta.classList.remove('shake'); void ta.offsetWidth; ta.classList.add('shake'); ta.focus(); } return; }
      busy(el, 'Sending');
      setTimeout(() => {
        S.tk.said.push({ ts: V.fmt(126 + S.tick % 30), who: 'Hint', what: txt }); S.tk.fresh = true; S.tk.hintSent = true; render(); S.tk.fresh = false;
        setTimeout(() => { S.tk.hintSent = false; if (S.route[2] === 'takeover') render(); }, 1800);
      }, reduce ? 200 : 650);
    },
    saveout: (a, el) => { busy(el, 'Saving'); setTimeout(() => { S.tk.saved = true; render(); }, reduce ? 200 : 650); },
    outcome: (i) => { S.tk.outcome = +i; S.tk.saved = false; render(); },
    seg: (a, el) => { $$('.opt', el.parentElement).forEach((o) => { o.classList.toggle('on', o === el); o.setAttribute('aria-checked', o === el); }); },
    check: (a, el) => { el.classList.toggle('on'); el.setAttribute('aria-checked', el.classList.contains('on')); },
    radio: (a, el) => { $$('.ck.radio', el.parentElement).forEach((o) => { o.classList.toggle('on', o === el); o.setAttribute('aria-checked', o === el); }); },
    switch: (a, el) => { el.classList.toggle('on'); el.setAttribute('aria-checked', el.classList.contains('on')); },
    confirm: (id, el) => {
      const m = V.M[id];
      const finish = () => {
        if (m.act === 'endcall') { S.tk.ended = true; S.tk.endAt = S.tick; S.tk.hold = false; S.tk.muted = false; render(); V.sound('chunk'); }
        if (m.go || m.next) { location.hash = m.go || m.next; if (m.done) setTimeout(() => V.toast(m.done), 120); }
      };
      if (!m.done) return closeLayer(finish);
      busy(el, verb(m.pri));
      setTimeout(() => {
        if (S.modal !== id) return;
        const md = $('#layer .modal'); S.mH = md ? md.offsetHeight : 0; S.mW = md ? md.offsetWidth : 0; S.mdone = id; paintLayer(); V.sound('up');
        setTimeout(() => { if (S.modal === id) closeLayer(finish); }, reduce ? 700 : 1350);
      }, reduce ? 250 : 700);
    },
    notes: () => { S.pop = S.pop === 'notes' ? null : 'notes'; paintLayer(); },
    account: () => { S.pop = S.pop === 'account' ? null : 'account'; paintLayer(); },
    markall: () => { D.notes.forEach((n) => (S.read[n.id] = true)); paintLayer(); },
    note: (id) => { const n = D.notes.find((x) => x.id === id); S.read[id] = true; S.pop = null; paintLayer(); if (location.hash === n.go) render(); else location.hash = n.go; },
    sound: () => { S.sound = !S.sound; paintLayer(); if (S.route[0] === 'workspace') render(); },
    sug: (d) => { S.sugI = (S.sugI + +d + D.sugs.length) % D.sugs.length; S.sugAnim = true; render(); S.sugAnim = false; },
    sugdismiss: () => { V.toast('Suggestion dismissed'); A.sug('1'); },
    motion: (keep) => { S.ask = false; store.set('vox-asked2', '1'); setStill(keep !== '1'); paintLayer(); if (keep !== '1') V.toast('3D tilt off. The screen stays still'); },
    still: () => { setStill(!S.still); paintLayer(); if (S.route[0] === 'workspace') render(); },
    noop: () => {}
  };

  document.addEventListener('click', (ev) => {
    const t = ev.target;
    const close = t.closest('[data-close]');
    if (close) { closeLayer(); return; }
    const wave = t.closest('[data-seekwave]');
    if (wave) { const r = wave.getBoundingClientRect(); A.seek(((ev.clientX - r.left) / r.width) * D.call.dur); return; }
    const el = t.closest('[data-act],[data-modal],[data-go]');
    if (!el) return;
    if (el.tagName === 'A') return;
    if (el.dataset.modal) { const swap = !!S.modal && !!el.closest('.modal'); S.pop = null; S.mdone = null; S.modal = el.dataset.modal; paintLayer({ swap }); return; }
    if (el.dataset.act && A[el.dataset.act]) A[el.dataset.act](el.dataset.arg, el);
    if (el.dataset.go) { S.pop = null; if (location.hash === el.dataset.go) { paintLayer(); render(); } else location.hash = el.dataset.go; }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && (S.modal || S.pop)) closeLayer();
    if (ev.key === ' ' && S.route[0] === 'call' && !/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { ev.preventDefault(); A.play(); }
  });

  /* the rail swings out when the cursor nears it, so its keys move under the pointer. Any press on the swung-out
     rail (front key or side key) goes to the tab in that row, measured on the resting layout */
  let bands = null;
  const measureBands = () => {
    const root = $('#root').getBoundingClientRect(), s = V.scale || 1;
    bands = $$('.tab').map((t) => { const r = t.getBoundingClientRect(); return { go: t.dataset.go, a: (r.top - root.top) / s, b: (r.bottom - root.top) / s }; });
  };
  const railHit = (ev) => {
    if (S.modal || S.pop) return null;
    const root = $('#root').getBoundingClientRect(), s = V.scale || 1, x = (ev.clientX - root.left) / s, y = (ev.clientY - root.top) / s;
    if (x > 60 + Math.max(0, P.a) * 3.6 || x < -40) return null;
    if (!bands) measureBands();
    return bands.find((b) => y >= b.a - 2 && y <= b.b + 2) || null;
  };
  document.addEventListener('click', (ev) => {
    const b = railHit(ev); if (!b) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    S.pop = null; if (location.hash !== b.go) location.hash = b.go;
    if (V.tabPressed) V.tabPressed();
  }, true);
  addEventListener('resize', () => (bands = null));

  /* key sounds and pressed state */
  document.addEventListener('pointerdown', (ev) => {
    const k = ev.target.closest('[data-key], .pill, .btn, .key, .opt, .ck, .sw, .tr, .tx');
    if (!k) return;
    V.sound(k.dataset.key === 'tab' ? 'ka' : 'down');
    const tw = k.closest('[data-tab],[data-side]');
    if (tw) { down = tw.dataset.tab || tw.dataset.side; paintNav(); }
  });
  document.addEventListener('pointerup', (ev) => {
    const k = ev.target.closest('.pill, .btn, .key');
    if (k) V.sound('up');
    if (down) { down = null; paintNav(); }
  });

  /* hinge and light follow the cursor */
  function onMove(ev) {
    const root = $('#root'), r = root.getBoundingClientRect(), s = V.scale || 1;
    const x = (ev.clientX - r.left) / s, y = (ev.clientY - r.top) / s;
    const Z = 150, q = Math.max(0, Math.min(1, (Z - x) / Z));
    P.at = reduce || S.still ? 0 : 20 * q * q * (3 - 2 * q); loop();
    light(Math.max(0, Math.min(1, x / 1440)), Math.max(0, Math.min(1, y / 900)));
  }
  document.addEventListener('mousemove', onMove);
  addEventListener('mouseout', (ev) => { if (!ev.relatedTarget) { P.at = 0; loop(); light(0.3, 0.14); } });

  /* ───────────────────────── live clocks */
  setInterval(() => {
    S.tick++;
    if (S.tick % 3 === 0) S.liveDelta = [0, 1, 0, -1, 1, 2, 1][(S.tick / 3) % 7];
    $$('[data-clock]').forEach((el) => (el.textContent = V.fmt(+el.dataset.clock + S.tick)));
    $$('[data-live]').forEach((el) => (el.textContent = 38 + S.liveDelta));
    if (S.tk.hold) { S.holdFor++; $$('[data-holdclock]').forEach((el) => (el.textContent = V.fmt(S.holdFor))); }
    if (!S.tk.ended) $$('[data-livewave]').forEach((el) => (el.innerHTML = V.liveWave(el.clientWidth)));
  }, 1000);

  /* ───────────────────────── reduce motion: asked once, after the first tab press */
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  function setStill(on) { S.still = on; store.set('vox-still', on ? '1' : '0'); document.body.classList.toggle('still', on); if (on) { P.at = 0; loop(); } }
  if (store.get('vox-still') === '1') setStill(true);
  let asked = store.get('vox-asked2') === '1';
  V.tabPressed = () => { if (asked) return; asked = true; setTimeout(() => { S.ask = true; paintLayer(); }, 900); };
  document.addEventListener('click', (ev) => { if (ev.target.closest('[data-key="tab"],[data-tab],[data-side]')) V.tabPressed(); });

  /* ───────────────────────── splash */
  const splash = $('#splash');
  const hideSplash = () => { if (!splash || splash.classList.contains('out')) return; splash.classList.add('out'); setTimeout(() => splash.remove(), 950); };
  if (splash) { splash.addEventListener('click', hideSplash); setTimeout(hideSplash, reduce ? 600 : 2300); }

  /* ───────────────────────── boot */
  buildNav();
  S.route = parse();
  paintNav();
  loop();
  let booted = false;
  const boot = () => { if (booted) return; booted = true; render(true); };
  if (document.fonts) { document.fonts.ready.then(boot); setTimeout(boot, 1500); } else boot();
})();
