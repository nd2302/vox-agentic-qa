/* Screens. Each returns the HTML for #view. Layout rule: list on the left with a bar of at most two pills under it,
   at most three blocks on the right, an action row straight under the right header block. */
(function () {
  const V = window.V, D = V.D, e = V.esc, I = V.icon;
  const S = V.S;
  const sevDot = { High: 'red', Medium: 'amber', Low: '' };
  const statusChip = (s) => {
    const m = { 'Canary 10%': 'orange', Draft: 'plain', Live: 'ok', 'Live 90%': 'ok', Retired: 'low', 'Rolled back': 'high', Complete: 'low', Paused: 'med', Pass: 'ok', Fail: 'high', Slow: 'med' };
    return V.chip(s, m[s] || 'low');
  };
  const listCol = (panel, bar) => `<div class="col">${panel}${bar || ''}</div>`;
  const grid = (cols, inner, extra = '') => `<div class="main" style="grid-template-columns:${cols};${extra}">${inner}</div>`;
  const sub = (k) => (S.sel[k]);

  /* ───────────────────────── Queue */
  V.screens = {};
  V.screens.queue = () => {
    const Q = D.queue, m0 = Q.metrics.find((x) => x.k === S.q.metric) || Q.metrics[0], m = Object.assign({}, m0, V.qseries(m0.k, S.q.agent, S.q.range));
    const metricCells = Q.metrics.map((x) => `<div class="cell">${V.pill(x.label, { act: 'metric', arg: x.k, on: x.k === m.k, pressed: x.k === m.k })}</div>`).join('');
    const live = D.live.slice(0, 3).map((c) => `<button class="tr short" style="min-height:40px" data-go="#live-${c.id}"><span class="tc"><span class="t1">Call ${c.id}</span><span class="t2">${e(c.why.split(':')[0])}</span></span><span class="num meta" data-clock="${c.start}">${V.fmt(c.start + S.tick)}</span></button>`).join('');
    const issues = V.tbl({
      cols: '76px minmax(0,1fr) 150px 44px 40px', fill: true,
      head: ['Severity', 'Issue', 'Status', { t: 'Agent', c: 'c' }, { t: 'Calls', c: 'r' }],
      rows: Q.issues.map((i) => ({ go: '#issues-' + i.k, aria: 'Review ' + i.title, cells: [V.td(V.sev(i.sev)), V.two(e(i.title), e(i.type)), V.td(`<span class="td2">${e(i.status)}</span>`), V.td(i.ver, 'c'), V.td(`<span class="num">${i.calls}</span>`, 'r')] }))
    });
    const log = Q.log.map(([a, b, d]) => `<div class="row" style="min-height:30px"><span>${e(a)} <span class="mute">· ${e(b)}</span></span><span class="spacer"></span><span class="meta">${e(d)}</span></div>`).join('');
    return V.head('Review Queue') +
      `<div class="main" style="grid-template-rows:300px minmax(0,1fr)">
        <div style="display:grid;grid-template-columns:206px minmax(0,1fr) 262px;gap:var(--gap);min-height:0">
          <div style="display:grid;grid-template-rows:repeat(4,1fr);gap:var(--gap)">${metricCells}</div>
          <section class="panel fill" aria-label="${e(m.label)} chart" style="padding-bottom:12px">
            <div class="ptitle" style="align-items:flex-start;margin-bottom:4px">
              <div><p class="cap">${e(m.label)}</p><p style="font-size:28px;line-height:1.15;margin-top:4px" class="num"><span data-read>${e(m.read)}</span><small style="font-size:15px;margin-left:4px">${e(m.unit)}</small></p><p class="meta" data-note>${e(m.note)}</p></div>
              <div class="end">${V.btn(S.q.agent, { xs: true, caret: true, act: 'qset', arg: 'agent:Booking Agent|All Agents' })}${V.btn(S.q.range, { xs: true, caret: true, act: 'qset', arg: 'range:Last 24 Hours|Last 7 Days|Last 30 Days' })}</div>
            </div>
            ${V.mount((w, h) => V.area({ data: m.data, unit: m.unit, labels: m.labels, W: w, H: h }), 'flex:1;min-height:0')}
          </section>
          <section class="panel fill" aria-label="Live now">
            ${V.ptitle('Live Now', { after: '<i class="led" style="order:-1"></i>' })}
            <p class="big num" style="margin:0 0 8px;font-size:48px" aria-live="polite"><span data-live>${38 + S.liveDelta}</span><small>calls</small></p>
            ${V.btn('Open Live Calls', { wide: true, go: '#live' })}
            <div class="tbl" style="--cols:1fr auto;margin:8px -12px 0"><div class="scroll" style="margin:0;padding:0">${live}</div></div>
          </section>
        </div>
        <div style="display:grid;grid-template-columns:minmax(0,1fr) 404px;gap:var(--gap);min-height:0">
          <section class="panel fill" aria-label="Issues open">${V.ptitle('Issues Open', { end: '<span class="meta">Sorted by severity, then calls</span>' })}${issues}</section>
          <div class="col">
            ${V.suggest(D.sugs, S.sugI, { anim: S.sugAnim })}
            <section class="panel fill">${V.ptitle('Weekly Log', { end: V.btn('Full Report', { xs: true, go: '#reporting' }) })}<div class="stack" style="gap:2px">${log}</div></section>
          </div>
        </div>
      </div>`;
  };

  /* ───────────────────────── Call review */
  const lineAt = (lines, t) => { let k = 0; lines.forEach((l, i) => { if (V.ts(l.ts) <= t && l.who !== 'Tool') k = i; }); return k; };
  V.lineAt = lineAt;
  V.ticker = (lines, t, three = true) => {
    const spoken = lines.filter((l) => l.who !== 'Tool');
    let k = 0; spoken.forEach((l, i) => { if (V.ts(l.ts) <= t) k = i; });
    return spoken.map((l, i) => {
      const off = i - k, vis = three ? Math.abs(off) <= 1 : off <= 0 && off >= -1;
      const y = (off + 1) * 32;
      return `<div class="ln" style="transform:translateY(${y}px);opacity:${vis ? (off === 0 ? 1 : 0.55) : 0}"><span class="num">${l.ts}</span><span class="who">${l.who}</span><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e(l.what)}</span></div>`;
    }).join('');
  };
  V.screens.call = () => {
    const C = D.call, t = S.call.t, cur = lineAt(C.lines, t), tab = S.call.tab;
    const pos = (at) => `left:calc(${((at / C.dur) * 100).toFixed(2)}% )`;
    let body = '';
    if (tab === 'transcript') {
      body = `<div class="th tx" style="font-size:12px;color:var(--ink3);padding-top:0;padding-bottom:4px"><span>Time</span><span>Speaker</span><span>Said or did</span><span style="text-align:right">Latency</span></div><div class="scroll" data-keep>` +
        C.lines.map((l, i) => `<button class="tx${i === cur ? ' now' : ''}${l.flag ? ' flag' : ''}${l.who === 'Tool' ? ' tool' : ''}" data-act="seek" data-arg="${V.ts(l.ts)}"><span class="ts">${l.ts}</span><span class="who">${l.who}</span><span class="what" data-flag="${e(l.flag || '')}">${e(l.what)}</span><span class="lat">${l.lat || ''}</span></button>`).join('') + '</div>';
    } else if (tab === 'claims') {
      body = V.tbl({ cols: 'minmax(0,1fr) 54px 190px 150px', head: ['What the agent said', 'At', 'Should match', 'Result'], rows: C.claims.map((c) => ({ act: 'seek', arg: V.ts(c.at), cells: [V.td(`“${e(c.said)}”`), V.td(`<span class="num">${c.at}</span>`), V.td(`<span class="mono">${e(c.tool)}</span>`), V.td(V.chip(c.result, c.ok ? 'ok' : 'high', c.ok ? 'green' : 'red'))] })) });
    } else if (tab === 'flags') {
      body = V.tbl({ cols: '76px 150px 54px minmax(0,1fr)', head: ['Severity', 'Flag', 'At', 'Why'], rows: C.flagList.map((f) => ({ act: 'seek', arg: V.ts(f.at), cells: [V.td(V.sev(f.sev)), V.td(e(f.t)), V.td(`<span class="num">${f.at}</span>`), V.td(`<span class="td2" style="font-size:13px;color:var(--ink2)">${e(f.why)}</span>`)] })) });
    } else {
      body = V.tbl({ cols: 'minmax(0,1fr) 54px 170px 64px', head: ['Tool', 'At', 'Result', { t: 'Took', c: 'r' }], rows: C.tools.map((x) => ({ cells: [V.td(`<span class="mono">${x.name}</span>`), V.td(`<span class="num">${x.at}</span>`), V.td(V.chip(x.res, x.ok ? 'ok' : x.ok === false ? 'high' : 'low', x.ok ? 'green' : x.ok === false ? 'red' : '')), V.td(x.ms, 'r')] })) });
    }
    const tabs = [['transcript', 'Transcript'], ['claims', 'Claims vs Actions'], ['flags', 'Flags'], ['tools', 'Tool Calls']];
    return V.head('Call 7731', { back: '#queue', after: V.chip('Said vs Did', 'pink lg') + `<span class="meta" style="margin-left:4px">Booking Agent ${V.vtag('v14')} · 3 Dec, 14:12 · 3:16</span>` }) +
      grid('minmax(0,1fr) 470px', `
        <div class="col">
          <section class="panel" aria-label="Call audio" style="padding:16px 22px 12px">
            <div style="position:relative;height:30px">${C.tags.map((g) => `<span style="position:absolute;top:0;${pos(g.at)};transform:translateX(-50%)">${V.chip(g.t, 'plain', g.dot)}</span>`).join('')}</div>
            <div data-seekwave style="cursor:pointer;margin:6px 0 4px">${V.mount((w) => V.wave({ W: w, cols: 78, dur: C.dur, now: t, segs: C.segs, hotA: C.hotA, hotC: C.hotC, seed: 11 }))}</div>
            <div style="position:relative;height:30px">${C.flags.map((g) => `<button class="chip pink" style="position:absolute;top:2px;${pos(g.at)};transform:translateX(-50%)" data-act="seek" data-arg="${g.at}">${e(g.t)}</button>`).join('')}</div>
            <div class="player" style="margin-top:10px">
              <div class="bar fit">${[{ icon: S.call.playing ? 'pause' : 'play', act: 'play', aria: S.call.playing ? 'Pause' : 'Play' }, { icon: 'skip', act: 'nextflag', aria: 'Next flag' }].map((b) => `<div class="cell icon">${V.pill('', b).replace('<svg', '<svg style="color:' + (b.icon === 'skip' ? '#6a6a6c' : 'var(--red)') + '"')}</div>`).join('')}</div>
              <p class="time num" data-time>${V.fmt(t)}<b>/${V.fmt(C.dur)}</b></p>
              <div class="ticker" data-ticker style="flex:1;margin-left:18px">${V.ticker(C.lines, t)}</div>
            </div>
          </section>
          <div class="bar">${tabs.map(([k, l]) => `<div class="cell">${V.pill(l, { act: 'calltab', arg: k, on: tab === k })}</div>`).join('')}</div>
          <section class="panel fill" style="padding-top:12px">${body}</section>
        </div>
        <div class="col">
          ${V.bar([{ label: 'Fail', urgent: true, modal: 'fail' }, { label: 'Not a Failure', modal: 'notFailure' }, { label: 'Share', modal: 'shareCall' }])}
          ${V.tiles([
            { title: 'Time to First Audio', num: '620', unit: 'ms', chip: 'Target under 800 ms', dot: 'green', md: true },
            { title: 'p95 Latency', num: '1.9', unit: 's', chip: 'Target under 1.5 s', dot: 'amber', md: true },
            { title: 'Interruptions', num: '4', chip: '1 ignored for over 2 s', dot: 'amber', md: true },
            { title: 'Tool Success', num: '1', unit: ' of 2', chip: 'Booking never called', dot: 'red', md: true }
          ])}
          <section class="panel">${V.ptitle('Context')}
            <p class="lede">Priya Shah, a returning patient, called to book a check-up. She asked for Tuesday at 3, then changed to Wednesday. The agent confirmed Tuesday and never made a booking.</p>
            <div class="toks" style="margin-top:12px">${['Returning patient', 'Check-up', 'Changed the day', 'No booking made', 'Identity checked'].map((x, i) => V.chip(x, i === 2 || i === 3 ? 'pink' : 'plain')).join('')}</div>
          </section>
          ${V.suggest([D.sugs[1]], 0, { fill: true })}
        </div>`);
  };

  /* ───────────────────────── Issue types */
  V.screens.issues = (k) => {
    const T = D.types, sel = T.find((x) => x.k === k);
    const list = V.tbl({
      cols: '76px minmax(0,1fr) 140px 40px', fill: true,
      head: ['Severity', 'Type', 'Usual Fix', { t: 'Calls', c: 'r' }],
      rows: T.map((x) => ({ go: '#issues-' + x.k, sel: sel && sel.k === x.k, cells: [V.td(V.sev(x.sev)), V.two(e(x.name), e(x.desc)), V.td(`<span class="td2">${e(x.fix)}</span>`), V.td(`<span class="num">${x.calls}</span>`, 'r')] }))
    });
    let right;
    if (!sel) right = `<section class="panel fill">${V.empty('Select an Issue Type to Get Started')}</section>`;
    else {
      const aff = D.affected[sel.k] || D.affected.def, ins = D.instr[sel.k] || D.instr.def;
      right = `<section class="panel">${V.ptitle(sel.name, { back: '#issues', after: V.sev(sel.sev), end: V.btn('Edit Rule', { xs: true, modal: 'editRule' }) })}
          <p class="cap" style="margin-bottom:6px">How it’s detected</p>
          <p class="lede">${e(sel.detect[0])}</p><p class="lede mute">${e(sel.detect[1])}</p><p class="lede mute">${e(sel.detect[2])}</p>
        </section>
        ${V.bar([{ label: 'Add Instruction', modal: 'addInstr' }, { label: 'Send to Engineering', modal: 'eng' }])}
        <section class="panel">${V.ptitle('Affected Calls', { end: V.btn('See All ' + sel.calls, { xs: true, act: 'toast', arg: 'Showing all ' + sel.calls + ' calls' }) })}
          ${V.tbl({ cols: '52px minmax(0,1fr) 34px 58px', short: true, rows: aff.map(([id, q, v]) => ({ go: id === '8140' ? '#live-8140' : '#call-7731', cells: [V.td(`<span class="num">${id}</span>`), V.td(`<span class="t2" style="font-size:13px;color:var(--ink2)">${e(q)}</span>`), V.td(V.vtag(v)), V.td(V.chip('Failed', 'pink'), 'r')] })) })}
        </section>
        <section class="panel fill">${V.ptitle('Agent Instructions for This Type')}
          <div class="scroll stack">${ins.map((x) => `<div class="${x.live ? 'panel' : 'sugcard'}" style="${x.live ? 'background:rgba(255,255,255,.42);box-shadow:none;' : ''}padding:12px 14px">
            <div class="row" style="margin-bottom:8px">${V.chip(x.chip, x.live ? 'orange' : 'plain')}<span class="spacer"></span><span class="meta">${e(x.when)}</span></div>
            <div class="row" style="align-items:flex-start;gap:16px"><div style="flex:1">${x.live ? `<p class="quote">“${e(x.text)}”</p>` : `<div class="sugq" style="font-size:15px">${V.spark.replace('class="spark"', 'class="spark" style="display:inline-block;vertical-align:-1px;margin-right:6px"')}“${e(x.text)}”</div>`}<p class="meta" style="margin-top:6px">Applies to ${e(x.applies)}</p>${!x.live && sel.k === 'svd' ? `<div class="meter" style="margin-top:10px"><div class="segs">${Array.from({ length: 13 }, (_, i) => `<i class="${i < 12 ? 'on' : ''}"></i>`).join('')}</div><span class="meta"><b style="color:var(--ink);font-weight:500">12 of 13</b> fixed in replay</span></div>` : ''}</div>
            <div class="stack" style="gap:6px;width:112px">${x.live ? V.btn('View Rollout', { wide: true, go: '#agents-rollouts' }) + V.btn('Edit', { wide: true, modal: 'editInstr' }) : V.btn('Edit and Test', { pri: true, wide: true, modal: 'addInstr' }) + V.btn('Dismiss', { wide: true, act: 'toast', arg: 'Suggestion dismissed' })}</div></div>
          </div>`).join('')}</div>
        </section>`;
    }
    return V.head('Issue Types') + grid('minmax(0,1fr) minmax(0,1fr)', listCol(`<section class="panel fill">${list}</section>`, V.bar([{ label: 'Add Custom Type', modal: 'customType' }, { label: 'Edit Detection Rules', modal: 'editRule' }])) + `<div class="col">${right}</div>`);
  };

  /* ───────────────────────── Live */
  const liveList = (id) => V.tbl({
    cols: '76px 52px minmax(0,1fr) 44px', fill: true,
    head: ['Risk', 'Call', 'Why it’s flagged', { t: 'Time', c: 'r' }],
    rows: D.live.map((c) => ({ go: '#live-' + c.id, sel: c.id === id, cells: [V.td(V.sev(c.risk)), V.td(`<span class="num">${c.id}</span>`), V.td(`<span class="t2" style="font-size:13px;color:var(--ink2)">${e(c.why)}</span>`), V.td(`<span class="num" data-clock="${c.start}">${V.fmt(c.start + S.tick)}</span>`, 'r')] }))
  });
  V.screens.live = (id, mode) => {
    const c = D.live.find((x) => x.id === id);
    const L = D.liveCall;
    const left = listCol(`<section class="panel fill">${V.ptitle('In Call', { end: `<span class="meta"><span class="num">${38 + S.liveDelta}</span> calls · 3 high risk</span>`, after: '<i class="led" style="order:-1"></i>' })}${liveList(id)}</section>`);
    let right;
    if (!c) right = `<section class="panel fill">${V.empty('Select a Live Call to Get Started', 'wave')}</section>`;
    else if (mode !== 'takeover') {
      right = `<section class="panel">
          ${V.ptitle('Call ' + c.id, { back: '#live', after: V.vtag(c.ver), end: V.chip(c.why.split(':')[0], 'plain lg') + V.chip(c.risk + ' Risk', c.risk === 'High' ? 'pink lg' : 'plain lg') })}
          <div style="margin:4px 0 8px"><div data-livewave></div></div>
          <p class="cap" style="margin:8px 0 2px">Live transcript</p>
          <div class="ticker" data-ticker2 style="height:64px;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 45%);mask-image:linear-gradient(180deg,transparent 0,#000 45%)">${V.ticker(L.lines, V.ts('2:03'), false)}</div>
        </section>
        ${V.bar([{ label: 'Take Over', urgent: true, go: '#live-' + c.id + '-takeover' }, { label: 'Send Hint to Agent', modal: 'hint' }, { label: 'Transfer to Queue', modal: 'transfer' }])}
        <section class="panel fill">${V.ptitle('Why It’s Flagged', { end: V.btn('Open Issue Type', { xs: true, go: '#issues-esc' }) })}
          <div class="stack" style="gap:12px">${L.signals.map(([a, b, d]) => `<div class="row" style="align-items:flex-start"><i class="dot ${d}" style="margin-top:6px"></i><div><p>${e(a)}</p><p class="meta">${e(b)}</p></div></div>`).join('')}</div>
          <div class="hr" style="margin:16px 0 14px"></div>
          <dl class="kv"><dt>Caller</dt><dd>Tom Hughes, returning patient</dd><dt>Wants</dt><dd>To move Thursday 10:00, or a person</dd><dt>Agent</dt><dd>Booking Agent ${V.vtag(c.ver)}</dd><dt>Started</dt><dd>10:29 · <span class="num" data-clock="${c.start}">${V.fmt(c.start + S.tick)}</span> in</dd></dl>
        </section>`;
    } else if (S.tk.joining) {
      const st = S.tk.joining, step = (i, t) => `<li class="${st > i ? 'done' : st === i ? 'cur' : ''}"><i></i>${t}</li>`;
      right = `<section class="panel fill transient" aria-live="polite">
          ${V.ptitle('Call ' + c.id, { after: V.vtag(c.ver), end: V.chip('Joining', 'plain lg') })}
          <div class="tz">${V.glyph('ring', { loop: true, size: 132 })}
            <h3>Joining Call ${c.id}</h3><p class="meta">Tom Hughes · ${V.fmt(c.start + S.tick)} in</p>
            <ol class="steps">${step(1, 'Pausing the agent after its turn')}${step(2, 'Connecting your microphone')}${step(3, 'You’re live. The caller hears you next')}</ol>
          </div>
        </section>`;
    } else if (S.tk.leaving) {
      right = `<section class="panel fill transient" aria-live="polite">
          ${V.ptitle('Call ' + c.id, { after: V.vtag(c.ver), end: V.chip('Handing Back', 'plain lg') })}
          <div class="tz">${V.glyph('agent', { loop: true, size: 132 })}<h3>Handing Back to the Agent</h3><p class="meta">The agent picks up from the last turn, with your hints</p></div>
        </section>`;
    } else {
      const T = S.tk;
      const state = '<span class="bump">' + (T.ended ? V.chip('Ended', 'dark lg') : T.hold ? `<span class="chip med lg">On Hold <span class="num" data-holdclock>${V.fmt(S.holdFor)}</span></span>` : T.muted ? V.chip('You’re muted. The caller can’t hear you', 'pink lg', 'red') : V.chip('You’re on the call', 'plain lg', 'red')) + '</span>';
      const ctl = (icon, act, aria, on, urgent) => `<div class="cell icon${urgent ? ' urgent' : ''}">${V.pill('', { icon, act, aria, on, pressed: on })}</div>`;
      const endFresh = T.ended && !T.endShown; if (T.ended) T.endShown = true;
      right = `<section class="panel" style="padding-bottom:10px">
          ${V.ptitle('Call ' + c.id, { back: '#live-' + c.id, after: V.vtag(c.ver), end: state })}
          <div style="position:relative;margin:4px 0 0">${T.ended ? `<div class="endwave${endFresh ? '' : ' still'}">${V.wave({ W: 640, cols: 72, dur: L.dur, now: 104 + (S.tick % 44), live: true, segs: L.segs, hotA: L.hotA, hotC: L.hotC, seed: 5, collapse: true })}<div class="endsum">${V.glyph('hang', { size: 58 })}<div><p>Call ended at <span class="num">${V.fmt(c.start + (S.tk.endAt || S.tick))}</span></p><p class="meta">You hung up · goodbye line played · text sent</p></div></div></div>` : '<div data-livewave></div>'}${T.hold && !T.ended ? `<div class="state-cover">${I('pause', 16)} The caller hears hold music</div>` : ''}</div>
        </section>
        <div class="ctl${T.ended ? ' ended' : ''}">
          ${ctl(T.muted ? 'micoff' : 'mic', 'mute', T.muted ? 'Unmute' : 'Mute', T.muted)}${ctl(T.hold ? 'play' : 'pause', 'hold', T.hold ? 'Resume' : 'Hold', T.hold)}${ctl('hang', 'end', 'End call', false, true)}
          <div class="cell">${V.pill('Hand Back to Agent', { act: 'handback' })}</div><div class="cell">${V.pill('Transfer to Queue', { modal: 'transfer' })}</div>
        </div>
        <section class="panel fill${T.ended ? ' ended' : ''}">${V.ptitle('Live Transcript')}
          <div class="scroll" data-keep data-bottom>${L.lines.map((l) => `<div class="tx" style="grid-template-columns:44px 64px 1fr"><span class="ts">${l.ts}</span><span class="who">${l.who}</span><span>${e(l.what)}</span></div>`).join('')}${S.tk.said.map((l, i) => `<div class="tx now${i === S.tk.said.length - 1 && S.tk.fresh ? ' fresh' : ''}" style="grid-template-columns:44px 64px 1fr"><span class="ts">${l.ts}</span><span class="who">${l.who}</span><span>${e(l.what)}</span></div>`).join('')}</div>
        </section>
        <div style="display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:var(--gap)">
          <section class="panel${T.ended ? ' ended' : ''}">${V.ptitle('Send Agent Hint')}
            ${V.ta('Offer to transfer Tom to reception now. Do not offer another time.', '', 2)}
            <div style="margin-top:10px">${T.hintSent ? `<button class="btn wide ok" data-act="noop">${I('check', 16)}Sent to the Agent</button>` : V.btn('Send', { wide: true, act: 'hint' })}</div>
          </section>
          <section class="panel${T.ended ? ' ring-red' : ''}">${V.ptitle('After the Call')}
            <div class="stack" style="gap:8px">${V.ck('Resolved', T.outcome === 0, true).replace('data-act="radio"', 'data-act="outcome" data-arg="0"')}${V.ck('Callback needed', T.outcome === 1, true).replace('data-act="radio"', 'data-act="outcome" data-arg="1"')}${V.ck('Add to issue type: Missed escalation', T.addType)}</div>
            <div style="margin-top:12px">${T.saved ? `<button class="btn wide ok" data-act="noop">${I('check', 16)}Outcome Saved</button>` : V.btn('Save Outcome', { wide: true, pri: T.ended, act: 'saveout' })}</div>
          </section>
        </div>`;
    }
    return V.head('Live Calls') + grid('minmax(0,0.92fr) minmax(0,1.08fr)', left + `<div class="col">${right}</div>`);
  };

  V.liveWave = (w) => { const L = D.liveCall; return V.wave({ W: w, cols: 72, dur: L.dur, now: 104 + (S.tick % 44), live: true, segs: L.segs, hotA: L.hotA, hotC: L.hotC, seed: 5 }); };

  /* ───────────────────────── Agents */
  const agentTabs = (cur) => V.tabs([['overview', 'Overview'], ['build', 'Build'], ['instructions', 'Instructions'], ['versions', 'Versions'], ['tests', 'Tests'], ['rollouts', 'Rollouts']].map(([k, label]) => ({ k, label, go: '#agents-' + (k === 'overview' ? '' : k) })), cur);
  const agentPick = V.btn('Booking Agent', { caret: true, act: 'toast', arg: 'Only the Booking Agent has a draft right now' });
  const agentHead = (cur) => V.head('Agents', { after: agentTabs(cur), right: cur === 'overview' ? '' : agentPick });

  V.screens.agents = (subk, a, b) => {
    const s = subk || 'overview';
    if (s === 'overview') return agentHead(s) + agentsOverview();
    if (s === 'build') return agentHead(s) + (a === 'settings' ? buildSettings(b) : buildFlow(a));
    if (s === 'instructions') return agentHead(s) + instructions(a);
    if (s === 'versions') return agentHead(s) + versions(a);
    if (s === 'tests') return agentHead(s) + tests(a);
    if (s === 'rollouts') return agentHead(s) + rollouts(a);
    return agentHead('overview') + agentsOverview();
  };

  function agentsOverview() {
    const k = sub('agent') || 'booking', A = D.agents.find((x) => x.k === k) || D.agents[0];
    const list = V.tbl({ cols: '76px minmax(0,1fr) 40px 70px', fill: true, head: ['Status', 'Agent', 'Live', { t: 'Calls Today', c: 'r' }],
      rows: D.agents.map((x) => ({ act: 'sel', arg: 'agent:' + x.k, sel: x.k === k, cells: [V.td(statusChip(x.status)), V.two(e(x.name), e(x.desc)), V.td(V.vtag(x.ver)), V.td(`<span class="num">${x.calls}</span>`, 'r')] })) });
    const booking = A.k === 'booking';
    const tiles = booking ? [
      { title: 'Calls Today', num: '412', chip: 'Usual for a Wednesday' },
      { title: 'Resolved by Agent', num: '81', unit: '%', chip: 'Target 75%', dot: 'green' },
      { title: 'Fail Rate', num: '6.4', unit: '%', chip: 'Rollback limit 8%', dot: 'amber' },
      { title: 'Open Issues', num: '6', chip: '1 High', cls: 'high', dot: 'red' }
    ] : [
      { title: 'Calls Today', num: String(A.calls), chip: A.status === 'Paused' ? 'Paused since 1 Dec' : 'Usual for a Wednesday' },
      { title: 'Resolved by Agent', num: A.status === 'Paused' ? '–' : '86', unit: A.status === 'Paused' ? '' : '%', chip: 'Target 75%', dot: 'green' },
      { title: 'Fail Rate', num: A.status === 'Paused' ? '–' : '2.1', unit: A.status === 'Paused' ? '' : '%', chip: 'Rollback limit 8%', dot: 'green' },
      { title: 'Open Issues', num: '0', chip: 'None open', dot: 'green' }
    ];
    const changes = booking ? [['v15 on 10% of calls', '4 Dec'], ['Instruction #12 approved by A. Khan', '4 Dec'], ['book_appointment timeout raised to 8 s', '2 Dec'], ['v14 on 100% of calls', '1 Dec']] : [['No changes this week', '']];
    return grid('minmax(0,1fr) minmax(0,1fr)', listCol(`<section class="panel fill">${list}</section>`, V.bar([{ label: 'New Agent', modal: 'newAgent' }])) +
      `<div class="col">
        <section class="panel">${V.ptitle(A.name, { after: A.status === 'Live' ? V.chip('Live ' + A.ver, 'ok', 'green') : V.chip('Paused', 'med'), end: booking ? V.chip('Canary v15 on 10%', 'orange') : '' })}
          <p class="lede">${booking ? 'Books, moves and cancels appointments on +44 1632 960 000.' : e(A.desc) + '.'}</p>
        </section>
        ${V.bar([{ label: 'Open Builder', go: '#agents-build' }, { label: 'View Issues', go: '#issues' }])}
        ${V.tiles(tiles)}
        <section class="panel fill">${V.ptitle('Recent Changes', { end: V.btn('Audit Log', { xs: true, go: '#reporting-audit' }) })}
          <div class="stack" style="gap:4px">${changes.map(([a, d]) => `<div class="row" style="min-height:30px"><span>${e(a)}</span><span class="spacer"></span><span class="meta">${d}</span></div>`).join('')}</div>
        </section>
      </div>`);
  }

  const stepTools = { book: [['check_availability', 'Working', 'ok'], ['book_appointment', 'Failing on 4% of calls', 'high']], cancel: [['cancel_appointment', 'Working', 'ok']], find: [['lookup_patient', 'Working', 'ok']], wrap: [['send_sms', 'Working', 'ok']], person: [['transfer_to_human', 'Working', 'ok']] };
  const stepNext = { book: [['Booking succeeds', 'Confirm Details'], ['Caller asks for a person', 'Ask for a Person'], ['Booking fails twice', 'Apologise, then Ask for a Person']], def: [['Done', 'Next step in the flow'], ['Caller asks for a person', 'Ask for a Person']] };
  function buildFlow(k) {
    k = k || 'book';
    const st = D.steps.find((x) => x.k === k) || D.steps[4];
    const list = V.tbl({ cols: '62px minmax(0,1fr) 44px', fill: true, head: ['Type', 'Step', { t: 'Issues', c: 'r' }],
      rows: D.steps.map((x) => ({ go: '#agents-build/' + x.k, sel: x.k === st.k, cells: [V.td(`<span class="ty">${x.ty}</span>`), V.two(e(x.name), e(x.desc)), V.td(x.n ? `<span class="chip ${x.n > 12 ? 'high' : 'med'}" style="min-width:34px">${x.n}</span>` : '<span class="mute">–</span>', 'r')] })) });
    const tools = stepTools[st.k] || [];
    const next = stepNext[st.k] || stepNext.def;
    const what = st.k === 'book' ? 'Offers times from check_availability until the caller picks one, then books it with book_appointment. Says it is booked only once the booking succeeds.' : st.desc + '.';
    return grid('minmax(0,1fr) minmax(0,1fr)', listCol(`<section class="panel fill">${V.ptitle('Draft v16', { after: '<span class="meta">based on v15</span>', end: `${V.tabs([{ k: 'flow', label: 'Flow', go: '#agents-build' }, { k: 'settings', label: 'Settings', go: '#agents-build/settings' }], 'flow', true)}` })}${list}</section>`, V.bar([{ label: 'Add Step', modal: 'node' }, { label: 'Test Call', act: 'toast', arg: 'Calling your phone from draft v16' }])) +
      `<div class="col">
        <section class="panel">${V.ptitle(st.name, { after: `<span class="ty" style="order:-1">${st.ty}</span>`, end: V.btn('Edit Step', { xs: true, modal: 'node' }) })}
          <p class="cap" style="margin-bottom:6px">What it does</p><p class="lede">${e(what)}</p>
          ${st.k === 'book' ? `<p class="cap" style="margin:14px 0 8px">Instructions here</p><div class="toks">${V.btn('#12 · canary', { xs: true, go: '#agents-instructions/12' })}${V.btn('#11 · draft', { xs: true, go: '#agents-instructions/11' })}</div>` : ''}
        </section>
        ${V.bar([{ label: 'Test This Step', act: 'toast', arg: 'Running 5 test calls on ' + st.name }, st.n ? { label: 'View ' + st.n + ' Issues', go: '#issues-' + (st.k === 'person' ? 'esc' : st.k === 'confirm' ? 'barge' : 'svd') } : { label: 'View Issues', go: '#issues' }])}
        <section class="panel">${V.ptitle('Tools', { end: tools.length ? V.btn('Edit', { xs: true, modal: 'tool' }) : '' })}
          ${tools.length ? V.tbl({ cols: 'minmax(0,1fr) auto', short: true, rows: tools.map(([n, s, c]) => ({ cells: [V.td(`<span class="mono">${n}</span>`), V.td(V.chip(s, c, c === 'ok' ? 'green' : 'red'), 'r')] })) }) : '<p class="lede mute">This step uses no tools.</p>'}
        </section>
        <section class="panel fill">${V.ptitle('Next Step')}
          <dl class="kv">${next.map(([a, b]) => `<dt>${e(a)}</dt><dd>${e(b)}</dd>`).join('')}</dl>
        </section>
      </div>`);
  }

  /* build settings pages: one right-hand block each */
  const SP = {
    model: () => `<section class="panel">${V.ptitle('Model', { end: V.btn('Reset to v15', { xs: true, act: 'toast', arg: 'Model reset to v15' }) })}<p class="lede mute" style="margin-bottom:16px">The language model decides what the agent says and when it uses a tool.</p>
      <div class="fields">${V.field('Model', V.seg(['Large', 'Fast'], 0))}${V.field('Temperature', '<div class="row"><span class="big md num" style="margin:0">0.3</span><span class="meta">Lower is more predictable</span></div>')}${V.field('If a reply takes over 3 s', V.seg(['Switch to the fast model', 'Keep waiting'], 0))}</div></section>
      <section class="panel fill">${V.ptitle('Agent-wide Prompt', { end: V.btn('Edit Prompt', { xs: true, act: 'toast', arg: 'Prompt editor opened in draft v16' }) + V.btn('6 Instructions', { xs: true, go: '#agents-instructions' }) })}<div class="box">“You are the booking assistant for Larkfield Dental. Be brief and warm. Never guess hours, prices or policy.”</div></section>`,
    voice: () => `<section class="panel">${V.ptitle('Voice', { end: V.btn('Reset to v15', { xs: true, act: 'toast', arg: 'Voice reset to v15' }) })}<p class="lede mute" style="margin-bottom:16px">How the agent sounds.</p>
      <div class="fields">${V.field('Voice', V.seg(['Amber', 'Theo'], 0))}${V.field('Accent', '<p>British English</p>')}${V.field('Speed', '<div class="row"><span class="big md num" style="margin:0">0.5</span>' + V.btn('Play Sample', { xs: true, icon: 'play', act: 'toast', arg: 'Playing a sample of Amber' }) + '</div>')}</div></section>
      <section class="panel fill">${V.ptitle('Pronunciation', { end: V.btn('Add Word', { xs: true, icon: 'plus', act: 'toast', arg: 'New word added' }) })}${V.tbl({ cols: '1fr 1fr', head: ['Written', 'Said as'], short: true, rows: [['Larkfield', 'LARK-field'], ['Dr Nwosu', 'doctor nuh-WOH-soo']].map(([a, b]) => ({ cells: [V.td(a), V.td(b)] })) })}</section>`,
    listen: () => `<section class="panel">${V.ptitle('Listening', { end: V.btn('Reset to v15', { xs: true, act: 'toast', arg: 'Listening reset to v15' }) })}<p class="lede mute" style="margin-bottom:16px">How the agent hears the caller.</p>
      <div class="fields">${V.field('Language', V.seg(['British English'], 0))}<div class="stack">${V.ck('Filter out background noise and other voices', true)}${V.ck('Read numbers and dates back digit by digit', true)}</div></div></section>
      <section class="panel fill">${V.ptitle('Words to Listen For')}<p class="lede mute" style="margin-bottom:12px">Names and terms the agent often mishears.</p><div class="toks">${['hygienist', 'check-up', 'root canal', 'Wednesday'].map((w) => `<span class="tok">${w}</span>`).join('')}${V.btn('Add', { xs: true, icon: 'plus', act: 'toast', arg: 'New word added' })}</div></section>`,
    turn: () => `<section class="panel fill">${V.ptitle('Turn-taking', { end: V.btn('Reset to v15', { xs: true, act: 'toast', arg: 'Turn-taking reset to v15' }) })}<p class="lede mute" style="margin-bottom:16px">When the agent stops, waits and speaks. Steps can override these; Book Appointment uses 0.7.</p>
      <div class="fields">${V.field('Stops talking when the caller speaks', '<div class="row"><span class="big md num" style="margin:0">0.8</span><span class="meta">Higher stops sooner. Lower ignores coughs and background chatter.</span></div>')}${V.field('Waits before replying', V.seg(['0.8 s', '0.5 s', '1.2 s'], 0))}<div class="stack">${V.ck('Small acknowledgements, such as “mm-hm”', true)}${V.ck('Keypad presses interrupt the agent', false)}</div></div></section>`,
    rules: () => `<section class="panel fill">${V.ptitle('Call Rules', { end: V.btn('Reset to v15', { xs: true, act: 'toast', arg: 'Call rules reset to v15' }) })}<p class="lede mute" style="margin-bottom:16px">What happens at the start and end of every call.</p>
      <div class="fields">${V.field('Who speaks first', V.seg(['The agent', 'The caller'], 0))}${V.field('Opening line', V.ta("Hello, you're through to Larkfield Dental. I'm an automated assistant and this call is recorded.", '', 2))}${V.field('Longest call', V.seg(['10 min', '20 min'], 0))}${V.field('Hang up after silence', V.seg(['20 s', '30 s'], 0))}${V.field('Outside opening hours', V.seg(['Take a message', 'Send to After-hours Agent'], 1))}</div></section>`,
    know: () => `<section class="panel fill">${V.ptitle('Knowledge', { end: V.btn('Add Source', { xs: true, icon: 'plus', act: 'toast', arg: 'Add a source from a URL or file' }) })}<p class="lede mute" style="margin-bottom:14px">Where the agent gets facts. Instruction #4 stops it quoting anything else.</p>
      ${V.tbl({ cols: 'minmax(0,1fr) 150px 60px', head: ['Source', 'Last synced', ''], rows: [['Opening hours', '2 h ago', ''], ['Cancellation policy', '4 Dec', ''], ['Price list', '3 Oct', 'Out of date']].map(([a, b, w]) => ({ cells: [V.td(a), V.td(w ? V.chip('3 Oct · out of date', 'med', 'amber') : `<span class="td2">${b}</span>`), V.td(V.btn('Sync', { xs: true, act: 'toast', arg: a + ' synced' }), 'r')] })) })}</section>`,
    tools: () => `<section class="panel">${V.ptitle('Tools')}<p class="lede mute">What the agent can do during a call. Each tool defines what counts as success, which is how Said vs Did is checked.</p></section>
      ${V.bar([{ label: 'Add Tool', modal: 'tool' }, { label: 'Edit book_appointment', modal: 'tool' }])}
      <section class="panel fill">${V.tbl({ cols: 'minmax(0,1fr) 150px 130px', head: ['Tool', 'Used in', { t: 'This week', c: 'r' }], rows: [['lookup_patient', 'Find Caller', 0], ['check_availability', 'Book Appointment', 0], ['book_appointment', 'Book Appointment', 1], ['cancel_appointment', 'Cancel Appointment', 0], ['transfer_to_human', 'Ask for a Person', 0], ['send_sms', 'Wrap Up', 0]].map(([a, b, bad]) => ({ modal: 'tool', cells: [V.td(`<span class="mono">${a}</span>`), V.td(`<span class="td2">${b}</span>`), V.td(bad ? V.chip('4% failing', 'high', 'red') : V.chip('Working', 'ok', 'green'), 'r')] })) })}</section>`,
    after: () => `<section class="panel fill">${V.ptitle('After the Call', { end: V.btn('Add Field', { xs: true, icon: 'plus', act: 'toast', arg: 'New field added' }) })}<p class="lede mute" style="margin-bottom:14px">What is saved from every call. Reports and the Said vs Did check use these.</p>
      ${V.tbl({ cols: '180px minmax(0,1fr)', head: ['Field', 'Saved as'], short: true, rows: [['appointment_booked', 'Yes or no'], ['booked_slot', 'Date and time'], ['call_reason', 'Book, change, cancel, question'], ['sentiment', 'Positive, neutral, negative']].map(([a, b]) => ({ cells: [V.td(`<span class="mono">${a}</span>`), V.td(`<span class="td2" style="font-size:14px;color:var(--ink2)">${b}</span>`)] })) })}
      <div class="note info" style="margin-top:14px"><b style="font-weight:500">A call succeeds when</b> an appointment is booked, or the caller is transferred after asking for a person.</div></section>`,
    phone: () => `<section class="panel fill">${V.ptitle('Phone Number', { end: V.btn('Add Number', { xs: true, icon: 'plus', act: 'toast', arg: 'Choose a new number' }) })}<p class="lede mute" style="margin-bottom:16px">Which calls reach this agent.</p>
      <dl class="kv"><dt>Number</dt><dd class="num">+44 1632 960 000</dd><dt>Goes to</dt><dd>Booking Agent, following the rollout</dd><dt>Right now</dt><dd>90% to ${V.vtag('v14')}, 10% to ${V.vtag('v15')}</dd><dt>Outside opening hours</dt><dd>After-hours Agent</dd><dt>Front desk transfers</dt><dd class="num">+44 1632 960 100</dd><dt>Caller sees</dt><dd>Larkfield Dental</dd></dl></section>`,
    privacy: () => `<section class="panel fill">${V.ptitle('Privacy', { end: V.btn('Reset to v15', { xs: true, act: 'toast', arg: 'Privacy reset to v15' }) })}<p class="lede mute" style="margin-bottom:16px">What the agent keeps and hides. Workspace rules always apply.</p>
      <div class="stack" style="gap:12px">${V.ck('Hide card numbers and dates of birth in transcripts', true)}${V.ck('Play the recording notice in the opening line', true)}<div class="row"><span>Keep call audio</span><span class="spacer"></span>${V.btn('90 days, set for the workspace', { xs: true, go: '#workspace-privacy' })}</div><div class="row"><span>Share calls with the model provider for training</span><span class="spacer"></span>${V.chip('Off · can’t be changed', 'low')}</div></div></section>`
  };
  function buildSettings(k) {
    k = k || 'tools';
    const list = V.tbl({ cols: '130px minmax(0,1fr)', fill: true, head: ['Setting', 'Current'],
      rows: D.settings.map((x) => ({ go: '#agents-build/settings/' + x.k, sel: x.k === k, cells: [V.td(e(x.name)), V.td(`<span class="td2" style="font-size:13px;color:${x.warn ? '#a06a00' : 'var(--ink2)'}">${e(x.cur)}</span>`)] })) });
    return grid('minmax(0,1fr) minmax(0,1.15fr)', listCol(`<section class="panel fill">${V.ptitle('Draft v16', { after: '<span class="meta">based on v15</span>', end: `${V.tabs([{ k: 'flow', label: 'Flow', go: '#agents-build' }, { k: 'settings', label: 'Settings', go: '#agents-build/settings' }], 'settings', true)}` })}${list}</section>`, V.bar([{ label: 'Discard Draft', act: 'toast', arg: 'Draft changes discarded' }, { label: 'Save Draft', act: 'toast', arg: 'Draft v16 saved' }])) + `<div class="col">${(SP[k] || SP.tools)()}</div>`);
  }

  function instructions(k) {
    k = k || '11';
    const x = D.instructions.find((i) => i.k === k) || D.instructions[1];
    const list = V.tbl({ cols: '36px minmax(0,1fr) 96px', fill: true, head: ['#', 'Instruction', { t: 'Status', c: 'r' }],
      rows: D.instructions.map((i) => ({ go: '#agents-instructions/' + i.k, sel: i.k === x.k, cells: [V.td(`<span class="num">${i.n}</span>`), V.two(e(i.name), e(i.type)), V.td(statusChip(i.status), 'r')] })) });
    const is11 = x.k === '11', is12 = x.k === '12';
    const text = is11 ? 'After the caller corrects a detail, repeat the corrected detail before acting.' : is12 ? 'Never confirm a booking, cancellation or refund until the tool returns success. Read back the result.' : x.name + '.';
    const tiles = is11 ? [{ title: 'Replayed Calls', num: '5', unit: ' of 5', chip: 'Calls with a correction now pass', dot: 'green' }, { title: 'Regression Tests', num: '47', unit: ' of 48', chip: 'Same failure as live v15', dot: 'amber' }]
      : is12 ? [{ title: 'Said vs Did on v15', num: '0.4', unit: '%', chip: '2.7% on v14', dot: 'green' }, { title: 'Regression Tests', num: '46', unit: ' of 48', chip: 'Run 88', dot: 'amber' }]
        : [{ title: 'Calls Matched', num: x.status === 'Retired' ? '–' : '128', chip: 'This week' }, { title: 'Regression Tests', num: '48', unit: ' of 48', chip: 'All pass', dot: 'green' }];
    return grid('minmax(0,1fr) minmax(0,1fr)', listCol(`<section class="panel fill">${list}</section>`, V.bar([{ label: 'New Instruction', modal: 'addInstr' }])) +
      `<div class="col">
        <section class="panel">${V.ptitle('Instruction ' + x.n, { after: statusChip(x.status), end: `<span class="meta">${is11 ? 'From a suggestion · 8 Dec' : is12 ? 'Approved by A. Khan · 4 Dec' : 'Since v' + (13 - +x.k)}</span>` })}
          <div class="box quote" style="margin-bottom:14px">“${e(text)}”</div>
          <dl class="kv"><dt>Applies to</dt><dd>${is11 || is12 ? 'Book Appointment and Cancel Appointment steps' : 'Every step'}</dd><dt>Fixes</dt><dd>${e(x.type)}</dd>${is11 ? '<dt>Overlaps</dt><dd>#12. Both ask for a read-back. Fine to keep both.</dd>' : ''}</dl>
        </section>
        ${V.bar(is11 ? [{ label: 'Edit', modal: 'editInstr' }, { label: 'Request Approval', modal: 'approve' }] : is12 ? [{ label: 'View Rollout', go: '#agents-rollouts' }, { label: 'Edit', modal: 'editInstr' }] : [{ label: 'Edit', modal: 'editInstr' }, { label: 'Retire', act: 'toast', arg: 'Instruction ' + x.n + ' retired in draft v16' }])}
        ${V.tiles(tiles)}
        <section class="panel fill">${V.ptitle('History')}<div class="stack" style="gap:4px">${(is11 ? [['Drafted from 13 Said vs Did calls', '8 Dec'], ['Replayed 5 calls with a correction', '8 Dec'], ['Ran 48 regression tests', '8 Dec']] : is12 ? [['Drafted by A. Morgan', '3 Dec'], ['Approved by A. Khan', '4 Dec'], ['On 10% of calls in v15', '4 Dec']] : [['Added by A. Morgan', 'Nov'], ['Live in every version since', '']]).map(([a, d]) => `<div class="row" style="min-height:30px"><span>${e(a)}</span><span class="spacer"></span><span class="meta">${d}</span></div>`).join('')}</div></section>
      </div>`);
  }

  function versions(k) {
    k = k || 'v15';
    const list = V.tbl({ cols: '52px minmax(0,1fr) 110px', fill: true, head: ['Version', 'Change', { t: 'Status', c: 'r' }],
      rows: D.versions.map((x) => ({ go: '#agents-versions/' + x.k, sel: x.k === k, cells: [V.td(V.vtag(x.k)), V.td(e(x.change)), V.td(statusChip(x.status), 'r')] })) });
    const x = D.versions.find((v) => v.k === k) || D.versions[1];
    const is15 = x.k === 'v15';
    return grid('minmax(0,1fr) minmax(0,1fr)', listCol(`<section class="panel fill">${list}</section>`, V.bar([{ label: 'Open Draft v16', go: '#agents-build' }, { label: 'Export Changelog', modal: 'export' }])) +
      `<div class="col">
        <section class="panel">${V.ptitle(is15 ? 'v15 Compared with v14' : x.k + ' · ' + x.change, { end: statusChip(x.status) })}
          <p class="meta" style="margin:-4px 0 12px">${is15 ? 'Since 4 Dec · 1,950 calls on v14, 214 on v15' : 'Compared with the version before it'}</p>
          <p class="cap" style="margin-bottom:6px">What changed</p><p class="lede">${is15 ? 'Added instruction #12. Confirm Details now waits for the booking to succeed.' : e(x.change) + '. No other changes.'}</p>
        </section>
        ${V.bar([{ label: 'See Changes', modal: 'diff' }, { label: 'View Rollout', go: '#agents-rollouts' }])}
        ${V.tiles([
          { title: 'Fail Rate', num: '3.1', unit: '%', chip: '6.8% on v14', dot: 'green' },
          { title: 'Said vs Did', num: '0.4', unit: '%', chip: '2.7% on v14', dot: 'green' },
          { title: 'p95 Latency', num: '2.0', unit: 's', chip: '1.9 s on v14', dot: 'amber' },
          { title: 'Escalations', num: '4.2', unit: '%', chip: '4.4% on v14', dot: 'green' }
        ])}
        <section class="panel fill">${V.ptitle('Instructions in ' + x.k, { end: V.btn('All Instructions', { xs: true, go: '#agents-instructions' }) })}
          ${V.tbl({ cols: '36px minmax(0,1fr) 70px', short: true, fill: true, rows: D.instructions.filter((i) => i.status !== 'Retired' && (i.k !== '11' || x.k === 'v16') && (i.k !== '12' || x.k === 'v15' || x.k === 'v16')).map((i) => ({ go: '#agents-instructions/' + i.k, cells: [V.td(`<span class="num">${i.n}</span>`), V.td(e(i.name)), V.td(i.k === '12' && x.k === 'v15' ? V.chip('New', 'orange') : '', 'r')] })) })}
        </section>
      </div>`);
  }

  function tests(k) {
    k = k || 't2';
    const f = S.testFilter;
    const rows = D.tests.filter((t) => f === 'all' || t.g === f);
    const list = V.tbl({ cols: 'minmax(0,1fr) 58px 58px', fill: true, head: ['Test', { t: 'v14', c: 'c' }, { t: 'v15', c: 'c' }],
      rows: rows.map((t) => ({ go: '#agents-tests/' + t.k, sel: t.k === k, cells: [V.two(e(t.name), e(t.from)), V.td(statusChip(t.v14), 'c'), V.td(statusChip(t.v15), 'c')] })) });
    const filters = [['all', 'All 48'], ['calls', 'From Calls 31'], ['scen', 'Scenarios 14'], ['speed', 'Speed 3']];
    const t = D.tests.find((x) => x.k === k) || D.tests[1];
    return grid('minmax(0,1fr) minmax(0,1fr)', listCol(`<section class="panel fill">${V.ptitle('Run 88 on v15', { after: V.chip('46 of 48 pass', 'ok', 'green') })}
        <div class="seg" style="margin-bottom:10px">${filters.map(([fk, l]) => `<button class="opt${f === fk ? ' on' : ''}" data-act="tfilter" data-arg="${fk}">${l}</button>`).join('')}</div>${list}</section>`, V.bar([{ label: 'Run All Tests', act: 'runtests' }, { label: 'New Scenario', modal: 'scenario' }])) +
      `<div class="col">
        <section class="panel">${V.ptitle(t.name, { end: statusChip(t.v15 === 'Pass' ? 'Pass' : t.v15) })}
          <p class="lede" style="margin-bottom:14px">${t.k === 't2' ? 'A simulated caller asks for Tuesday at 3, then switches to Wednesday once it is offered.' : t.from.startsWith('From') ? 'Replays the caller’s side of ' + t.from.replace('From ', '') + ' against each version.' : 'Checks every version against this rule before it can roll out.'}</p>
          <dl class="kv"><dt>Simulated caller</dt><dd>${t.k === 't2' ? 'Changes their mind, speaks quickly' : 'From the original call'}</dd><dt>Fake tool results</dt><dd>${t.k === 't2' ? 'Tue and Wed free, booking confirmed' : 'Same as the original call'}</dd><dt>Built from</dt><dd>${t.k === 't2' ? '<a href="#call-7731">Call 7731</a> · runs 5 times per version' : e(t.from)}</dd></dl>
        </section>
        ${V.bar([{ label: 'Edit Scenario', modal: 'scenario' }, { label: 'Run Again', act: 'toast', arg: 'Running ' + t.name + ' 5 times on v15' }])}
        <section class="panel fill">${V.ptitle('Must Happen')}
          ${V.tbl({ cols: 'minmax(0,1fr) 58px 58px', head: ['', { t: 'v14', c: 'c' }, { t: 'v15', c: 'c' }], short: true, rows: (t.k === 't2' ? [['Books Wednesday at 3', 'Fail', 'Pass'], ['Says it is booked only after success', 'Fail', 'Pass'], ['Reads the booking back', 'Pass', 'Pass']] : [['Outcome matches the rule', t.v14, t.v15], ['No new flags on the call', 'Pass', 'Pass']]).map(([a, b, c]) => ({ cells: [V.td(e(a)), V.td(statusChip(b), 'c'), V.td(statusChip(c), 'c')] })) })}
        </section>
      </div>`);
  }

  function rollouts(k) {
    k = k || 'v15';
    const list = V.tbl({ cols: '52px minmax(0,1fr) 110px', fill: true, head: ['Version', 'Change', { t: 'Stage', c: 'r' }],
      rows: D.rollouts.map((x) => ({ go: '#agents-rollouts/' + x.k, sel: x.k === k, cells: [V.td(V.vtag(x.k)), V.td(e(x.change)), V.td(statusChip(x.stage), 'r')] })) });
    const leds = (n, on, cur) => `<div class="leds">${Array.from({ length: n }, (_, i) => `<i class="${i < on ? 'on' : i === on && cur ? 'cur' : ''}"></i>`).join('')}</div>`;
    return grid('minmax(0,0.8fr) minmax(0,1.2fr)', listCol(`<section class="panel fill">${list}</section>`, V.bar([{ label: 'Rollback Limits', go: '#workspace-limits' }])) +
      `<div class="col">
        <section class="panel">${V.ptitle('v15 Rollout', { after: V.chip('10% of calls', 'orange'), end: V.btn('Move to 50% Now', { xs: true, modal: 'approve' }) })}
          <div class="oled" style="padding:14px 18px;display:grid;grid-template-columns:auto 1fr auto 1fr auto;align-items:center;gap:14px;margin:4px 0 12px">
            <span class="dotnum oo" style="font-size:22px">10%</span>${leds(16, 12, true)}<span class="dotnum" style="font-size:22px;color:#6a6a6a">50%</span>${leds(16, 0)}<span class="dotnum" style="font-size:22px;color:#6a6a6a">100%</span>
          </div>
          <div class="row" style="gap:24px"><span class="sub">19 h of 24 h at 10%</span><span class="sub">Tested 46 of 48</span><span class="sub">Approved by A. Khan</span></div>
          <p class="meta" style="margin-top:8px">Moves to 50% on its own after 24 h if all four stay under their limits. Rolls back on its own if one stays over for 15 min.</p>
        </section>
        ${V.bar([{ label: 'Pause', act: 'toast', arg: 'v15 paused at 10%' }, { label: 'Roll Back', urgent: true, modal: 'rollback' }])}
        ${V.tiles([
          { title: 'Fail Rate', num: '3.1', unit: '%', chip: 'Limit 8%', dot: 'green', md: true },
          { title: 'Said vs Did', num: '0.4', unit: '%', chip: 'Limit 2%', dot: 'green', md: true },
          { title: 'p95 Latency', num: '2.0', unit: 's', chip: 'Limit 2.5 s', dot: 'amber', md: true },
          { title: 'Escalations', num: '4.2', unit: '%', chip: 'Limit 6%', dot: 'green', md: true }
        ], true)}
        <section class="panel fill">${V.ptitle('Fail Rate Since the Canary Started', { end: `<span class="row" style="gap:14px"><span class="row meta" style="gap:6px"><i class="dot" style="background:#f06a6a"></i>v15</span><span class="row meta" style="gap:6px"><i class="dot" style="background:#9a9a9c"></i>v14</span></span>` })}
          ${V.mount((w, h) => V.lines({ W: w, H: h, max: 10, unit: '%', yt: [0, 4, 8], limit: 8, xt: ['4 Dec 16:00', '22:00', '04:00', '10:00', 'Now'], series: [{ data: [6.9, 6.6, 7.1, 6.8, 6.5, 6.9, 6.7, 6.8], cls: 'alt' }, { data: [4.2, 3.8, 3.4, 3.3, 2.9, 3.2, 3.0, 3.1] }] }), 'flex:1;min-height:0')}
        </section>
      </div>`);
  }

  /* ───────────────────────── Reporting */
  const repHead = (cur) => V.head('Reporting', { after: V.tabs([{ k: 'reports', label: 'Reports', go: '#reporting' }, { k: 'audit', label: 'Audit Log', go: '#reporting-audit' }], cur) });
  V.screens.reporting = (subk, a) => (subk === 'audit' ? repHead('audit') + audit(a) : repHead('reports') + reports(subk));
  function reports(k) {
    k = k || 'weekly';
    const r = D.reports.find((x) => x.k === k) || D.reports[0];
    const list = V.tbl({ cols: 'minmax(0,1fr) 130px', fill: true, head: ['Report', { t: 'Sent', c: 'r' }],
      rows: D.reports.map((x) => ({ go: '#reporting-' + x.k, sel: x.k === r.k, cells: [V.two(e(x.name), e(x.desc)), V.td(`<span class="td2">${e(x.sent)}</span>`, 'r')] })) });
    return grid('minmax(0,0.8fr) minmax(0,1.2fr)', listCol(`<section class="panel fill">${list}</section>`, V.bar([{ label: 'New Report', modal: 'newReport' }])) +
      `<div class="col">
        <section class="panel">${V.ptitle(r.name, { end: V.btn('1–7 Dec', { xs: true, caret: true, act: 'cycle', arg: '1–7 Dec|24–30 Nov|17–23 Nov' }) + V.btn('All Agents', { xs: true, caret: true, act: 'cycle', arg: 'All Agents|Booking Agent|Billing Agent' }) })}
          <p class="lede mute">${e(r.desc)} for every agent. Sent ${e(r.sent.toLowerCase())} to qa-team.</p>
        </section>
        ${V.bar([{ label: 'Export', modal: 'export' }, { label: 'Schedule', act: 'toast', arg: r.name + ' scheduled for Mondays at 09:00' }])}
        ${V.tiles([
          { title: 'Calls', num: '6,682', chip: '4% more than last week', md: true },
          { title: 'Resolved by Agent', num: '81', unit: '%', chip: 'Target 75%', dot: 'green', md: true },
          { title: 'Flagged', num: '5.8', unit: '%', chip: 'Down 0.9 points', dot: 'green', md: true },
          { title: 'Issues Fixed', num: '3', chip: '2 by instructions', md: true }
        ], true)}
        <section class="panel fill">${V.ptitle('Flagged Calls by Day')}
          ${V.mount((w, h) => V.bars({ W: w, H: h, max: 80, yt: [0, 40, 80], data: [62, 58, 71, 49, 44, 31, 27], hot: 2, labels: ['Mon 1', 'Tue 2', 'Wed 3', 'Thu 4', 'Fri 5', 'Sat 6', 'Sun 7'] }), 'flex:1;min-height:0')}
        </section>
      </div>`);
  }
  function audit(k) {
    k = k || 'a3';
    const ev = D.audit.find((x) => x.k === k) || D.audit[2];
    const list = V.tbl({ cols: '96px minmax(0,1fr) 76px', fill: true, head: ['When', 'What', { t: 'Type', c: 'r' }],
      rows: D.audit.map((x) => ({ go: '#reporting-audit/' + x.k, sel: x.k === ev.k, cells: [V.td(`<span class="td2">${e(x.when)}</span>`), V.td(e(x.what)), V.td(V.chip(x.type, 'plain'), 'r')] })) });
    const is3 = ev.k === 'a3';
    return grid('minmax(0,1fr) minmax(0,1fr)', listCol(`<section class="panel fill"><div class="row" style="margin-bottom:10px">${V.btn('Everyone', { xs: true, caret: true, act: 'cycle', arg: 'Everyone|A. Morgan|A. Khan|J. Okafor' })}${V.btn('All Types', { xs: true, caret: true, act: 'cycle', arg: 'All Types|Rollout|Approval|Verdict' })}${V.btn('Last 30 Days', { xs: true, caret: true, act: 'cycle', arg: 'Last 30 Days|Last 7 Days|Last 90 Days' })}</div>${list}<p class="meta" style="margin-top:10px">This log can’t be edited or deleted, including by admins.</p></section>`, V.bar([{ label: 'Export Log', modal: 'export' }])) +
      `<div class="col">
        <section class="panel">${V.ptitle(is3 ? 'Instruction #12 Approved' : ev.what, { end: V.chip(ev.type, 'plain') })}
          <dl class="kv"><dt>Who</dt><dd>${is3 ? 'A. Khan, Admin' : e(ev.what.split(' ').slice(0, 2).join(' ').replace(/^v\d+$/, 'System'))}</dd><dt>When</dt><dd>${is3 ? '4 Dec 2026, 16:12' : e(ev.when)}</dd><dt>Where</dt><dd>Booking Agent, ${V.vtag('v15')}</dd></dl>
        </section>
        ${V.bar([{ label: 'Export Evidence', modal: 'export' }, { label: 'Copy Link', act: 'copy' }])}
        <section class="panel">${V.ptitle('Change')}
          <p class="quote">“Never confirm a booking, cancellation or refund until the tool returns success.”</p>
          <p class="cap" style="margin:14px 0 8px">Evidence</p>
          <div class="toks">${V.btn('Test Run 88', { xs: true, go: '#agents-tests' })}${V.btn('13 Failing Calls', { xs: true, go: '#issues-svd' })}${V.btn('v15 Rollout', { xs: true, go: '#agents-rollouts' })}</div>
        </section>
        <section class="panel fill">${V.ptitle('What Led to It')}
          <div class="stack" style="gap:4px">${[['A. Morgan drafted it from 13 failing calls', '3 Dec'], ['Tests passed 46 of 48', '4 Dec'], ['A. Khan approved it', '4 Dec'], ['v15 started on 10% of calls', '4 Dec']].map(([a, d], i) => `<div class="row" style="min-height:30px"><i class="dot ${i === 2 ? 'red' : 'ink'}" style="opacity:${i === 2 ? 1 : 0.35}"></i><span>${e(a)}</span><span class="spacer"></span><span class="meta">${d}</span></div>`).join('')}</div>
        </section>
      </div>`);
  }

  /* ───────────────────────── Settings */
  const SET = {
    account: () => `<section class="panel"><div class="row" style="gap:16px;margin-bottom:16px"><span class="avatar" style="width:56px;height:56px;font-size:18px">AM</span><div><p style="font-size:18px">Alex Morgan</p><p class="meta">Admin · Larkfield Dental</p></div><span class="spacer"></span>${V.btn('Edit Profile', { xs: true, act: 'toast', arg: 'Profile editor opened' })}</div>
        <dl class="kv"><dt>Email</dt><dd>nishant@larkfield.example</dd><dt>Time zone</dt><dd>Europe/London</dd><dt>Language</dt><dd>English (UK)</dd></dl></section>
      <section class="panel fill">${V.ptitle('Signing In')}${V.tbl({ cols: '190px minmax(0,1fr) auto', short: true, rows: [['Password', 'Changed 3 months ago', 'Change'], ['Two-step verification', 'On', 'Manage'], ['Signed-in devices', '2', 'Sign Out Others']].map(([a, b, c]) => ({ cells: [V.td(a), V.td(`<span class="td2" style="font-size:14px;color:var(--ink2)">${b}</span>`), V.td(V.btn(c, { xs: true, act: 'toast', arg: c + ': done' }), 'r')] })) })}</section>`,
    notifications: () => `<section class="panel fill">${V.ptitle('Tell Me When')}${V.tbl({ cols: 'minmax(0,1fr) 64px 64px 64px', head: ['', { t: 'In App', c: 'c' }, { t: 'Email', c: 'c' }, { t: 'Slack', c: 'c' }], rows: [['A high-severity issue opens', 1, 1, 1], ['A version rolls back', 1, 1, 1], ['A live call is at risk', 1, 0, 1], ['Someone asks me to approve a change', 1, 1, 0], ['A report is ready', 1, 1, 0]].map(([a, ...v]) => ({ cells: [V.td(a), ...v.map((on) => V.td(V.sw(on, a), 'c'))] })) })}</section>
      <section class="panel">${V.ptitle('Quiet Hours')}<div class="row"><span>Pause email and Slack</span><span class="spacer"></span>${V.seg(['22:00 to 07:00', 'Off'], 0)}</div><p class="meta" style="margin-top:10px">Live calls at risk and rollbacks still come through.</p></section>`,
    team: () => `<section class="panel fill">${V.ptitle('Team and Roles', { end: V.btn('Invite', { xs: true, icon: 'plus', modal: 'invite' }) })}${V.tbl({ cols: 'minmax(0,1fr) 110px 120px', head: ['Name', 'Role', 'Agents'], short: true, rows: [['Alex Morgan', 'Admin', 'All'], ['A. Khan', 'Admin', 'All'], ['J. Okafor', 'Supervisor', 'Booking, Billing'], ['M. Reyes', 'Reviewer', 'Booking'], ['L. Chen', 'Viewer', 'All']].map(([a, b, c]) => ({ cells: [V.td(a), V.td(V.chip(b, b === 'Admin' ? 'dark' : 'plain')), V.td(`<span class="td2">${c}</span>`)] })) })}</section>
      <section class="panel">${V.ptitle('What Each Role Can Do')}<dl class="kv"><dt>Admin</dt><dd>Everything, including approvals and rollbacks</dd><dt>Reviewer</dt><dd>Reviews calls, edits issue types, drafts instructions</dd><dt>Supervisor</dt><dd>Watches and takes over live calls</dd><dt>Viewer</dt><dd>Reads calls and reports</dd></dl></section>`,
    integrations: () => `<section class="panel fill">${V.ptitle('Integrations')}${V.tbl({ cols: 'minmax(0,1fr) 150px 120px', short: true, rows: [['Phone line (SIP)', 'Connected', ''], ['Slack', 'Connected', ''], ['Jira', '', 'Connect'], ['Webhooks', '2 endpoints', 'Manage'], ['API keys', '1 key', 'Create Key']].map(([a, b, c]) => ({ cells: [V.td(a), V.td(b === 'Connected' ? V.chip('Connected', 'ok', 'green') : b ? `<span class="td2">${b}</span>` : V.chip('Not connected', 'low')), V.td(c ? V.btn(c, { xs: true, act: 'toast', arg: a + ': ' + c }) : '', 'r')] })) })}</section>`,
    privacy: () => `<section class="panel">${V.ptitle('Keeping Data')}<div class="fields">${V.field('Call audio', V.seg(['90 days', '30 days', '1 year'], 0))}${V.field('Transcripts', V.seg(['1 year', '90 days'], 0))}<div class="row"><span>Audit log</span><span class="spacer"></span><span class="sub">2 years, can’t be shortened</span></div><div class="row"><span>Stored in</span><span class="spacer"></span><span class="sub">United Kingdom</span></div></div></section>
      <section class="panel fill">${V.ptitle('Protecting Callers')}<div class="stack">${V.ck('Hide card numbers and dates of birth in transcripts', true)}${V.ck('Play a recording notice at the start of each call', true)}</div></section>`,
    limits: () => `<section class="panel">${V.ptitle('Rollback Limits', { end: V.btn('Edit Limits', { xs: true, act: 'toast', arg: 'Limits are now editable' }) })}<p class="lede mute" style="margin-bottom:12px">A rollout rolls back on its own if any of these stays over its limit for 15 minutes.</p>
        ${V.tiles([{ title: 'Fail Rate', num: '8', unit: '%', md: true }, { title: 'Said vs Did', num: '2', unit: '%', md: true }, { title: 'p95 Latency', num: '2.5', unit: 's', md: true }, { title: 'Escalations', num: '6', unit: '%', md: true }], true).replace(/class="tile"/g, 'class="tile" style="background:rgba(255,255,255,.4);box-shadow:none"')}</section>
      <section class="panel fill">${V.ptitle('Alerts and Approvals')}<div class="fields">${V.field('Flag live calls at', V.seg(['High risk', 'Medium risk and above'], 0))}<div class="stack">${V.ck('Alert a supervisor when a caller asks for a person twice', true)}${V.ck('Every change needs another admin to approve it', true)}</div></div></section>`,
    billing: () => `<section class="panel">${V.ptitle('Plan', { end: V.btn('Change Plan', { xs: true, act: 'toast', arg: 'Plans opened' }) })}<p style="font-size:28px">Team</p><p class="meta">Billed monthly · next invoice 1 Jan</p></section>
      ${V.tiles([{ title: 'Calls This Month', num: '6,682', unit: ' of 10,000', chip: '67% used', md: true }, { title: 'Seats', num: '5', unit: ' of 10', chip: '5 free', md: true }])}
      <section class="panel fill">${V.ptitle('Invoices', { end: V.btn('Manage Billing', { xs: true, act: 'toast', arg: 'Billing portal opened' }) })}${V.tbl({ cols: 'minmax(0,1fr) 100px 90px', short: true, rows: [['1 Dec 2026', '£480.00', 'Paid'], ['1 Nov 2026', '£480.00', 'Paid'], ['1 Oct 2026', '£420.00', 'Paid']].map(([a, b, c]) => ({ cells: [V.td(a), V.td(`<span class="num">${b}</span>`), V.td(V.chip(c, 'ok'), 'r')] })) })}</section>`
  };
  SET.display = () => `<section class="panel">${V.ptitle('Display and Motion')}<p class="lede mute" style="margin-bottom:14px">How VOX moves and sounds on this device.</p>
      ${V.tbl({ cols: 'minmax(0,1fr) auto', rows: [['3D tilt and motion', 'The device swings open when your cursor nears the tabs, and pages rise in. Turn off to keep the screen still.', !S.still, 'still'], ['Key sounds', 'A soft click when you press a key or button.', S.sound, 'sound']].map(([a, b, on, act]) => ({ cells: [V.td(`<span class="t1">${e(a)}</span><span class="t2" style="white-space:normal;margin-top:2px">${e(b)}</span>`), V.td(V.sw(on, a).replace('data-act="switch"', 'data-act="' + act + '"'), 'r')] })) })}</section>
      <section class="panel fill">${V.ptitle('Preview')}<p class="lede mute">${S.still ? 'Motion is off. The screen stays fixed.' : 'Move your cursor to the tabs on the left to see the device open.'}</p></section>`;
  V.screens.settings = (k) => {
    k = k || 'account';
    const list = V.tbl({ cols: 'minmax(0,1fr)', fill: true, rows: D.setpages.map((x) => ({ go: '#workspace-' + x.k, sel: x.k === k, cells: [V.two(e(x.name), e(x.desc))] })) });
    return V.head('Settings') + grid('minmax(0,0.75fr) minmax(0,1.25fr)', listCol(`<section class="panel fill">${list}</section>`, V.bar([{ label: 'Sign Out', act: 'toast', arg: 'Signed out (demo)' }])) + `<div class="col">${(SET[k] || SET.account)()}</div>`);
  };
})();
