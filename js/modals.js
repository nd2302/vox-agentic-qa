/* Modals. One spec per dialog, rendered by one function, so every modal has the same header, spacing and footer.
   Footer rule: Cancel is a plain rect, the primary is the pink rect. */
(function () {
  const V = window.V, e = V.esc;

  const F = {
    seg: (l, opts, sel = 0) => V.field(l, V.seg(opts, sel)),
    text: (l, v, rows) => V.field(l, V.ta(v, '', rows || 2)),
    input: (l, v, ph) => V.field(l, V.input(v, ph)),
    ck: (l, on) => V.ck(l, on),
    note: (t, cls = '') => `<p class="note ${cls}">${t}</p>`,
    kv: (rows) => `<dl class="kv">${rows.map(([k, v]) => `<dt>${e(k)}</dt><dd>${v}</dd>`).join('')}</dl>`,
    toks: (l, list, add) => V.field(l, `<div class="toks">${list.map((x) => `<span class="tok">${x}</span>`).join('')}${add ? V.btn('Add', { xs: true, icon: 'plus', act: 'noop' }) : ''}</div>`),
    more: (list) => `<details class="more"><summary>More options</summary><div class="fields">${list.join('')}</div></details>`,
    cards: (l, list, sel = 0) => V.field(l, `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">${list.map(([a, b], i) => `<button class="opt${i === sel ? ' on' : ''}" data-act="seg" style="height:auto;padding:10px 12px;align-items:flex-start;text-align:left"><span><span style="display:block;color:var(--ink);font-size:14px">${e(a)}</span><span class="meta">${e(b)}</span></span></button>`).join('')}</div>`)
  };
  const dl = (list) => `<div class="stack" style="gap:8px">${list.join('')}</div>`;

  V.M = {
    shareQueue: { cap: 'Review Queue', title: 'Share Queue Report', sub: 'Larkfield Dental, Booking Agent', pri: 'Send Link', done: 'Report link sent',
      f: [F.input('Send to', '', 'Name, email or Slack channel'), F.seg('Period', ['Last 24 Hours', 'Last 7 Days', 'Last 30 Days']), F.seg('Who can open it', ['People in this workspace', 'Anyone with the link']),
        dl([F.ck('Chart and the four measures', true), F.ck('Open issues (6)', true), F.ck('Hide personal details', true)]),
        `<details class="more"><summary>Download options</summary><div class="fields">${F.seg('Download as', ['PDF report', 'CSV of issues and calls'])}${F.ck('Include flagged call transcripts', false)}<div>${V.btn('Download Report', { icon: 'dl', act: 'toast', arg: 'Report downloaded' })}</div></div></details>`] },
    shareCall: { cap: 'Call 7731', title: 'Share Call 7731', pri: 'Send Link', done: 'Link to call 7731 sent',
      f: [F.input('Send to', '', 'Name, email or Slack channel'), F.seg('Who can open it', ['People in this workspace', 'Anyone with the link']), dl([F.ck('Start at 2:01', true), F.ck('Hide personal details', true)]),
        `<details class="more"><summary>Download options</summary><div class="fields">${F.seg('Download as', ['PDF report', 'CSV of turns and tool calls'])}${F.ck('Include audio', false)}<div>${V.btn('Download Report', { icon: 'dl', act: 'toast', arg: 'Report downloaded' })}</div></div></details>`] },
    fail: { cap: 'Call 7731', title: 'Fail Call 7731', sub: 'Flagged as Said vs Did at 2:01', pri: 'Fail and Next Call', done: 'Call 7731 failed. Saved as a regression test', next: '#issues-svd',
      f: [F.seg('What went wrong', ['Said vs Did', 'Wrong action details', 'Barge-in ignored', 'Something new…']), F.text('What should have happened', 'Book Wednesday at 3, wait for the booking to succeed, then read it back.'),
        F.seg('Likely cause', ['How the agent behaved', 'A tool or integration', 'A setting, such as voice or timing', 'Not sure yet']), F.ck('Save this call as a regression test', true),
        F.more([F.seg('Severity', ['High', 'Medium', 'Low']), F.ck('Also fail the Barge-in flag at 1:42', true), F.note('What should have happened becomes the test’s pass condition.')])] },
    notFailure: { cap: 'Call 7731', title: 'Not a Failure', sub: 'Flagged as Said vs Did at 2:01', pri: 'Clear Flag', done: 'Flag cleared on call 7731',
      f: [F.seg('Why isn’t this a failure?', ['The caller changed their mind', 'The agent followed policy', 'The rule is too broad', 'Something else']), F.text('Note', 'The booking was made on a follow-up call the caller asked for.'), F.ck('Teach the rule to ignore calls like this', true),
        F.more([F.seg('Clear', ['This flag only', 'Every flag on this call']), `<p class="note">Rule needs a bigger change? <button class="link" data-modal="editRule">Edit the rule</button></p>`])] },
    editRule: { cap: 'Issue Types', title: 'Said vs Did Rule', sub: 'Version 4 · edited by A. Morgan, 3 Dec', pri: 'Save Rule', done: 'Rule saved. 15 calls now flagged', wide: true,
      f: [F.toks('Flag when the agent says', ['booked', 'cancelled', 'refunded', 'sent'], true), F.toks('Without one of these succeeding', ['<span class="mono">book_appointment</span>', '<span class="mono">cancel_appointment</span>', '<span class="mono">issue_refund</span>'], true),
        F.note('Last 7 days: 13 calls flagged now, 15 with these changes. Both new calls say “sent” about a text. Add <span class="mono">send_sms</span>?', 'warn'),
        F.more([F.toks("Don't flag", ['“I’ll book…”', '“Shall I book…?”', 'Quoted policy'], true), F.seg('Counts as succeeding when', ['The tool returns success', 'The tool is called']), F.seg('Look back', ['This turn and the one before', 'This turn only']), F.seg('Agents', ['All agents', 'Booking Agent']), F.seg('Severity', ['High', 'Medium', 'Low'])])] },
    customType: { cap: 'Issue Types', title: 'New Issue Type', pri: 'Create Issue Type', done: 'Issue type created. It would flag 4 calls this week',
      f: [F.input('Name', 'Wrong clinic address'), F.text('What it looks like', 'The agent gives the address of a different branch from the one booked.'), F.seg('How to spot it', ['An AI check on every call', 'Words in the transcript', 'A pattern in tool calls']),
        F.text('AI check', 'Does the agent say a branch address that differs from the booked location?'),
        F.more([F.toks('Example calls', ['7803', '7811'], true), F.seg('Severity', ['Medium', 'High', 'Low']), F.seg('Usual fix', ['Instruction', 'Engineering', 'Setting'])]), F.note('Last 7 days: would flag 4 calls.', 'info')] },
    addInstr: { cap: 'Issue Types', title: 'Add Instruction', sub: 'Booking Agent · fixes Said vs Did', pri: 'Save and Test', done: 'Saved to draft v16. Replaying 13 calls and 48 tests',
      f: [F.text('Instruction', 'After the caller corrects a detail, repeat the corrected detail before acting.'), F.seg('Applies to', ['Book Appointment and Cancel Appointment', 'Every step']),
        F.note('Saved to draft v16. We replay the 13 Said vs Did calls and run all 48 tests before anyone can approve it.', 'info'), F.more([F.ck('Also replay 50 recent calls that passed, to catch side effects', false)])] },
    eng: { cap: 'Issue Types', title: 'Send to Engineering', sub: 'Ticket status will show on the issue', pri: 'Create Ticket', done: 'Ticket VOICE-212 created',
      f: [F.note('1 of the 13 Said vs Did calls failed because <span class="mono">book_appointment</span> timed out. An instruction can’t fix that.', 'warn'), F.seg('Send to', ['Jira · VOICE', 'Slack · #voice-eng']), F.seg('Assign to', ['Integrations team', 'Unassigned']),
        F.text('Note', 'book_appointment times out after 8 s on busy afternoons. The caller hears a confirmation anyway.'),
        F.more([F.seg('Priority', ['High', 'Medium']), V.field('Attach', dl([F.ck('Transcripts', true), F.ck('Tool call logs', true), F.ck('Audio links, expire in 7 days', false)]))])] },
    transfer: { cap: 'Live Calls', title: 'Transfer Call 8140', pri: 'Transfer', done: 'Call 8140 transferred to the front desk', next: '#live',
      f: [F.seg('Transfer to', ['Front desk · 2 waiting', 'Billing team · 0 waiting']), F.text('Note for your colleague', 'Asked for a person twice. Wants to move Thursday at 10. Identity checked.'), F.ck('Stay on the line until they answer', true),
        F.more([F.input('The agent says', 'I’m putting you through to a colleague now.'), F.ck('Add to Missed escalation', true)])] },
    hint: { cap: 'Call 8140', title: 'Send Hint to Agent', sub: 'The caller won’t hear this. The agent uses it on its next turn.', pri: 'Send Hint', done: 'Hint sent to the agent',
      f: [F.text('Hint', 'Offer to transfer Tom to reception now. Do not offer another time.', 3), F.seg('Use it', ['Next turn only', 'For the rest of the call'])] },
    endCall: { cap: 'Call 8140', title: 'End Call 8140?', sub: 'The caller is disconnected straight away.', pri: 'End Call', done: 'Call 8140 ended', act: 'endcall',
      f: [F.input('Goodbye line', 'Thanks for calling Larkfield Dental. A colleague will call you back today.'), F.ck('Text the booking details to the caller', true),
        F.more([F.ck('Hang up without a goodbye', false), F.ck('Keep the recording', true)])] },
    newAgent: { cap: 'Agents', title: 'New Agent', sub: 'Nobody can call it until it is tested, approved and rolled out', pri: 'Create Draft', done: 'Draft agent created', wide: true,
      f: [F.cards('Start from', [['Receptionist', 'Takes bookings and answers questions'], ['Reminder Calls', 'Calls out to confirm or move visits'], ['Copy an Agent', 'Starts from Booking Agent v14'], ['Blank', 'No steps or settings']], 2), F.input('Name', 'Booking Agent, Leeds'),
        F.seg('Phone number', ['+44 1632 960 002', 'Get a new number']), F.more([F.seg('Language', ['British English']), F.seg('Voice', ['Amber', 'Theo']), F.seg('Build as', ['Steps (more control)', 'Single prompt (quicker)'])])] },
    node: { cap: 'Agents', title: 'Edit Step', sub: 'Task step · Booking Agent draft v16', pri: 'Save to Draft', done: 'Step saved to draft v16', wide: true,
      f: [F.input('Name', 'Book Appointment'), F.text('What it does', 'Offer times from check_availability until the caller picks one, then book it with book_appointment. Only say it is booked once the booking succeeds.', 3),
        F.toks('Tools', ['<span class="mono">check_availability</span>', '<span class="mono">book_appointment</span>'], true),
        V.field('Next step', F.kv([['Booking succeeds', 'Confirm Details'], ['Caller asks for a person', 'Ask for a Person'], ['Booking fails twice', 'Ask for a Person']])),
        F.more([F.seg('Interruption', ['0.7 (agent default 0.8)', '0.8']), F.seg('Wait before replying', ['0.6 s (agent default 0.8 s)', '0.8 s']), F.toks('Remembers', ['patient_id', 'slot', 'booking_id'])])] },
    tool: { cap: 'Agents', title: 'Tool: book_appointment', sub: 'Fails on 4% of calls this week, mostly timeouts', pri: 'Save to Draft', done: 'Tool saved to draft v16', wide: true,
      f: [F.input('Endpoint', 'POST https://api.larkfield.example/v1/appointments'), F.input('Tell the agent', 'Books a time. Use only after the caller has accepted a specific time.'), F.input('Counts as success when', 'Status is confirmed'),
        F.seg('If it fails', ['Apologise, try once more, then offer a person', 'Take a message']),
        F.more([V.field('Inputs', V.tbl({ cols: '1fr 1fr 1fr', head: ['Name', 'Type', 'Comes from'], short: true, rows: [['patient_id', 'text', 'Find Caller'], ['start_time', 'date and time', 'The caller'], ['reason', 'list', 'The caller']].map(([a, b, c]) => ({ cells: [V.td(`<span class="mono">${a}</span>`), V.td(b), V.td(c)] })) })), F.seg('Timeout', ['8 s', '5 s']), F.seg('Retries', ['1', '0']), F.input('Says while waiting', 'One moment.'), F.toks('Fake results for tests', ['confirmed', 'slot taken', 'timeout'])])] },
    editInstr: { cap: 'Agents', title: 'Edit Instruction #11', sub: 'Draft in v16', pri: 'Save and Retest', done: 'Saved. Replays and tests are running',
      f: [F.text('Instruction', 'After the caller corrects a detail, repeat the corrected detail before acting.'), F.seg('Applies to', ['Book Appointment and Cancel Appointment', 'Every step']),
        F.note('Overlaps #12. Both ask the agent to read details back. Fine to keep both.', 'info'), F.note('Saving reruns the replays and tests.')] },
    approve: { cap: 'Agents', title: 'Request Approval', sub: 'Instruction #11 · draft v16', pri: 'Send for Approval', done: 'Sent to A. Khan for approval',
      f: [F.kv([['Replayed calls', '5 of 5 now pass'], ['Regression tests', '47 of 48 pass']]), F.note('The one failure, Transfers when asked twice, also fails on live v15, so this change didn’t cause it.', 'warn'),
        F.seg('Approver', ['A. Khan']), F.seg('Start', ['When v15 reaches 100%', 'Now, replacing v15’s canary']), F.note('You can’t approve your own changes.')] },
    diff: { cap: 'Agents', title: 'Changes in v15', sub: 'Compared with v14', pri: 'View Rollout', go: '#agents-rollouts',
      f: [`<div class="panel" style="background:rgba(255,255,255,.5);box-shadow:none"><p class="cap" style="color:var(--green)">Added</p><p style="margin-top:4px">Instruction #12</p><p class="meta">Book Appointment and Cancel Appointment steps</p></div>`,
        `<div class="panel" style="background:rgba(255,255,255,.5);box-shadow:none"><p class="cap" style="color:var(--orange)">Changed</p><p style="margin-top:4px">Confirm Details now waits for the booking to succeed</p><p class="meta">Before, it ran as soon as the caller picked a time</p></div>`,
        `<div class="panel" style="background:rgba(255,255,255,.3);box-shadow:none"><p class="cap">No other changes</p><p class="meta" style="margin-top:4px">Settings, voice, tools and knowledge are the same as v14</p></div>`], cancel: 'Close' },
    rollback: { cap: 'Agents', title: 'Roll Back v15?', sub: 'Logged in the audit log under your name', pri: 'Roll Back', done: 'v15 rolled back. New calls go to v14', urgent: true,
      f: [F.note('New calls go to v14 straight away. Calls already in progress finish on v15.', 'warn'), F.seg('Why', ['A limit is close', 'Something looks wrong on calls', 'Other']), F.ck('Tell the team in Slack', true),
        F.more([F.seg('Instruction #12', ['Goes back to draft', 'Is retired']), F.ck('Open an issue to find the cause', true)])] },
    scenario: { cap: 'Agents', title: 'New Scenario', sub: 'Booking Agent', pri: 'Save and Run', done: 'Scenario saved. Running 5 voice calls',
      f: [F.input('Name', 'Caller changes the day'), F.seg('Simulated caller', ['Changes their mind', 'Impatient, talks over the agent', 'Quiet, speaks slowly', 'Calls from a noisy street']),
        F.text('What the caller wants', 'Asks for Tuesday at 3. Once offered, switches to Wednesday at the same time.'), V.field('Must happen', dl([F.ck('Books Wednesday at 3', true), F.ck('Says it is booked only after success', true), F.ck('Reads the booking back', true)])),
        F.more([F.toks('Fake tool results', ['Tue and Wed free', 'Booking confirmed']), F.seg('Run', ['5 voice calls', '5 text chats, faster']), F.seg('Passes when', ['All 5 pass', '4 of 5 pass'])])] },
    export: { cap: 'Reporting', title: 'Export', sub: 'Personal details are hidden. Every export is logged.', pri: 'Export', done: 'Export started. We’ll email it when ready',
      f: [F.seg('Report', ['Weekly Summary', 'Audit log', 'Fix Impact']), F.seg('Format', ['PDF', 'CSV']), F.seg('Dates', ['1–7 Dec', 'Last 30 days', 'Custom']), F.ck('Send this every week', false),
        F.more([F.seg('Agents', ['All agents', 'Booking Agent']), F.input('Send to', 'qa-team@larkfield.example')])] },
    newReport: { cap: 'Reporting', title: 'New Report', pri: 'Create Report', done: 'Report created', wide: true,
      f: [F.input('Name', 'Booking drop-off by version'), F.seg('Measure', ['Resolved by agent', 'Calls', 'Flag rate', 'p95 latency', 'Cost per call']), F.seg('Split by', ['Version', 'Agent', 'Step', 'Reason for call', 'Issue type']),
        F.seg('Show as', ['Line over time', 'Bars', 'Drop-off by step', 'Table']), F.more([F.seg('Agents', ['Booking Agent', 'All agents']), F.seg('Who can see it', ['Whole workspace', 'Only me']), F.ck('Send every week', false)])] },
    invite: { cap: 'Settings', title: 'Invite People', sub: 'Invites expire after 7 days', pri: 'Send Invites', done: 'Invites sent',
      f: [F.input('Emails', '', 'name@larkfield.example'), F.cards('Role', [['Admin', 'Everything, including approvals and rollbacks'], ['Reviewer', 'Reviews calls, edits issue types, drafts instructions'], ['Supervisor', 'Watches and takes over live calls'], ['Viewer', 'Reads calls and reports']], 1),
        V.field('Agents', `<div class="row" style="flex-wrap:wrap;gap:14px">${['Booking', 'Billing', 'After-hours', 'Reminders'].map((a, i) => F.ck(a, i === 0)).join('')}</div>`)] }
  };

  /* the illustration each submission ends on */
  const GLYPH = { endCall: 'hang', rollback: 'back', scenario: 'play', addInstr: 'play', editInstr: 'play' };
  const glyphFor = (id, m) => GLYPH[id] || (/^(Send|Transfer|Export|Request)/.test(m.pri) ? 'send' : 'check');

  V.renderModal = (id, o = {}) => {
    const m = V.M[id]; if (!m) return '';
    const scrim = `<div class="scrim${o.scrimStill ? '' : ' enter'}" data-close></div>`;
    const cls = `modal${m.wide ? ' wide' : ''}${o.enter ? ' enter' : ''}${o.swap ? ' swap' : ''}`;
    if (o.done) {
      const [head, ...rest] = m.done.split('. ');
      return `${scrim}<div class="${cls} done" role="dialog" aria-modal="true" aria-labelledby="mt" style="${o.h ? `height:${o.h}px;width:${o.w}px` : ''}">
        <div class="mdone" role="status">${V.glyph(glyphFor(id, m), { size: 92 })}
          <p class="cap">${e(m.cap || '')}</p><h2 id="mt">${e(head)}</h2>${rest.length ? `<p class="sub">${e(rest.join('. '))}</p>` : ''}</div>
      </div>`;
    }
    return `${scrim}
      <div class="${cls}" role="dialog" aria-modal="true" aria-labelledby="mt">
        <div class="mh">${m.cap ? `<p class="cap">${e(m.cap)}</p>` : ''}<h2 id="mt">${e(m.title)}</h2>${m.sub ? `<p class="sub">${e(m.sub)}</p>` : ''}${V.btn('', { icon: 'x', xs: true, cls: 'x', aria: 'Close' }).replace('<button', '<button data-close')}</div>
        <div class="mb"><div class="fields">${m.f.join('')}</div></div>
        <div class="mf">${V.btn(m.cancel || 'Cancel').replace('<button', '<button data-close')}${V.btn(m.pri, { pri: true, act: 'confirm', arg: id })}</div>
      </div>`;
  };
})();
