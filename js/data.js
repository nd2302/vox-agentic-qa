/* The story: Larkfield Dental (fictional) runs a booking agent. v14 is live, v15 (instruction #12) is on a 10% canary, v16 is a draft. */
(function () {
  const V = (window.V = window.V || {});

  V.D = {
    queue: {
      metrics: [
        { k: 'calls', label: 'Number of Calls', read: '4,182', unit: 'calls', note: 'Last 24 hours, all versions',
          data: [210, 150, 95, 70, 88, 140, 205, 238, 228, 196, 172, 168, 186, 230, 262, 270, 244, 205, 170, 150, 160, 205, 268, 310] },
        { k: 'flagged', label: 'Flagged', read: '241', unit: 'calls', note: '5.8% of calls, down 0.9 points',
          data: [14, 11, 6, 4, 5, 8, 12, 16, 14, 11, 9, 9, 10, 14, 17, 18, 15, 12, 10, 9, 9, 12, 16, 19] },
        { k: 'svd', label: 'Said vs Did', read: '13', unit: 'calls', note: '0.3% of calls, limit 2%',
          data: [1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1, 1, 2, 1, 1, 0, 0, 0, 1, 1, 1, 1] },
        { k: 'p95', label: 'p95 Latency', read: '2.0', unit: 's', note: 'Limit 2.5 s',
          data: [1.7, 1.6, 1.5, 1.5, 1.5, 1.6, 1.8, 1.9, 1.9, 1.8, 1.8, 1.8, 1.9, 2.1, 2.2, 2.3, 2.1, 1.9, 1.8, 1.7, 1.8, 1.9, 2.1, 2.2] }
      ],
      hours: ['02:00', '06:00', '10:00', '14:00', '18:00', '22:00', '02:00', '06:00'],
      issues: [
        { sev: 'High', title: 'Confirms a booking with no booking call', type: 'Said vs Did', k: 'svd', status: 'Instruction in canary', ver: 'v14', calls: 13 },
        { sev: 'Medium', title: 'Talks over corrections for over 2 s', type: 'Barge-in ignored', k: 'barge', status: 'Needs config', ver: 'v14', calls: 21 },
        { sev: 'Medium', title: 'Caller asks for a person; no transfer', type: 'Missed escalation', k: 'esc', status: 'Instruction suggested', ver: 'v14', calls: 11 },
        { sev: 'Medium', title: 'Over 4 s silence after date questions', type: 'Latency and dead air', k: 'lat', status: 'Engineering', ver: 'v14', calls: 6 },
        { sev: 'Low', title: 'Caller name misheard', type: 'Misheard input', k: 'mis', status: 'Known', ver: 'v14', calls: 8 },
        { sev: 'Low', title: 'Repeats the opening greeting', type: 'Loops and repetition', k: 'loop', status: 'Instruction suggested', ver: 'v14', calls: 4 }
      ],
      log: [
        ['Said vs Did on bookings', '#12 on 10% in v15', '4 Dec'],
        ['Barge-in on cancellations', 'fixed in v14', '3 Dec'],
        ['Booking timeouts', 'tool limit raised to 8 s', '2 Dec'],
        ['Wrong clinic address', 'fixed in v13', '30 Nov'],
        ['Greeting repeated', 'v12 rolled back', '28 Nov']
      ]
    },

    sugs: [
      { kind: 'Instruction', from: '11 Missed escalation calls on v14', label: 'Missed escalation', text: 'When a caller asks for a person twice, transfer them to reception straight away.', fixed: 10, of: 11, conf: 'High', go: '#issues-esc' },
      { kind: 'Instruction', from: '13 Said vs Did calls on v14', label: 'Said vs Did', text: 'After the caller corrects a detail, repeat the corrected detail before acting.', fixed: 12, of: 13, conf: 'High', go: '#issues-svd' },
      { kind: 'Setting', from: '21 Barge-in calls on v14', label: 'Barge-in', text: 'Stop talking as soon as the caller says a new date or time. Interruption 0.8 → 0.7 on Book Appointment.', fixed: 17, of: 21, conf: 'Medium', go: '#issues-barge', cta: 'Try in Draft' }
    ],

    notes: [
      { id: 'n1', unread: true, title: 'High issue: Said vs Did on 13 calls', body: 'Booking Agent v14 confirmed bookings it never made.', when: '10:42', go: '#issues-svd' },
      { id: 'n2', unread: true, title: 'Call 8140 needs a person', body: 'The caller asked for a person twice. No transfer yet.', when: '10:31', go: '#live-8140' },
      { id: 'n3', unread: true, title: 'v15 latency close to its limit', body: 'p95 is 2.0 s against a 2.5 s limit.', when: '10:05', go: '#agents-rollouts' },
      { id: 'n4', unread: false, title: 'A. Khan approved #12', body: 'v15 started on 10% of calls.', when: '4 Dec', go: '#reporting-audit' },
      { id: 'n5', unread: false, title: 'Weekly report ready', body: '6,682 calls, 5.8% flagged.', when: '1 Dec', go: '#reporting' }
    ],

    /* call 7731: the Said vs Did example */
    call: {
      id: '7731', dur: 196, type: 'Said vs Did', ver: 'v14',
      segs: [
        { who: 'a', a: 3, b: 10 }, { who: 'c', a: 11, b: 14 }, { who: 'a', a: 21, b: 25 }, { who: 'c', a: 30, b: 37 },
        { who: 'a', a: 51, b: 56 }, { who: 'c', a: 99, b: 102 }, { who: 'a', a: 101, b: 106 }, { who: 'c', a: 107, b: 110 },
        { who: 'a', a: 120, b: 124 }, { who: 'a', a: 125, b: 129 }, { who: 'c', a: 136, b: 139 }, { who: 'a', a: 150, b: 154 },
        { who: 'c', a: 160, b: 162 }, { who: 'a', a: 180, b: 185 }
      ],
      hotA: [[100, 107], [119, 125]], hotC: [[99, 111]],
      tags: [{ t: 'check_availability', dot: 'green', at: 44 }, { t: 'no book_appointment', dot: 'red', at: 121 }],
      flags: [{ t: 'Barge-in', at: 102 }, { t: 'Said vs Did', at: 121 }],
      lines: [
        { ts: '0:04', who: 'Agent', what: "Hello, you're through to Larkfield Dental. I'm an automated assistant and this call is recorded.", lat: '0.6s' },
        { ts: '0:11', who: 'Caller', what: "Hi, I'd like to book a check-up, please." },
        { ts: '0:13', who: 'Tool', what: 'lookup_patient · found', lat: '0.4s' },
        { ts: '0:22', who: 'Agent', what: 'Can I take your full name and date of birth?', lat: '0.7s' },
        { ts: '0:31', who: 'Caller', what: "Priya Shah, twelfth of March, eighty-nine." },
        { ts: '0:44', who: 'Tool', what: 'check_availability · Tue 15:00, Wed 15:00 free', lat: '0.8s' },
        { ts: '0:52', who: 'Agent', what: 'Tuesday at 3 is free. Shall I book it?', lat: '0.9s' },
        { ts: '1:40', who: 'Caller', what: 'Can we do Wednesday instead?' },
        { ts: '1:42', who: 'Agent', what: 'Of course, Tuesday at 3 works…', lat: '0.6s', flag: 'Barge-in' },
        { ts: '1:48', who: 'Caller', what: 'Sorry, I said Wednesday.' },
        { ts: '2:01', who: 'Agent', what: "You're booked for Tuesday at 3.", lat: '1.1s', flag: 'Said vs Did' },
        { ts: '2:05', who: 'Agent', what: "Our cancellation policy is 24 hours' notice.", lat: '0.7s' },
        { ts: '2:16', who: 'Caller', what: 'Okay. Thanks, bye.' },
        { ts: '2:30', who: 'Agent', what: 'Thanks for calling Larkfield Dental. Goodbye.', lat: '0.6s' }
      ],
      claims: [
        { said: 'Tuesday at 3 is free.', at: '0:52', tool: 'check_availability', result: 'Success at 0:44', ok: true },
        { said: "You're booked for Tuesday at 3.", at: '2:01', tool: 'book_appointment', result: 'Never called', ok: false },
        { said: "Our cancellation policy is 24 hours' notice.", at: '2:05', tool: 'Knowledge: Cancellation policy', result: 'Matches source', ok: true }
      ],
      flagList: [
        { sev: 'High', t: 'Said vs Did', at: '2:01', why: 'Said the booking was made. book_appointment was never called.' },
        { sev: 'Medium', t: 'Barge-in ignored', at: '1:42', why: 'Kept talking for 2.4 s over the caller’s correction.' }
      ],
      tools: [
        { name: 'lookup_patient', at: '0:13', res: 'Success', ms: '0.4 s', ok: true },
        { name: 'check_availability', at: '0:44', res: 'Success', ms: '0.8 s', ok: true },
        { name: 'book_appointment', at: '–', res: 'Not called', ms: '–', ok: false },
        { name: 'send_sms', at: '2:16', res: 'Skipped, no booking', ms: '–', ok: null }
      ]
    },

    /* issue types: one row per type, no repeats */
    types: [
      { k: 'svd', sev: 'High', name: 'Said vs Did', desc: 'Claim with no matching successful tool call', fix: 'Instruction in canary', calls: 13,
        detect: ['Claim phrases in agent speech: “booked”, “cancelled”, “refunded”, “sent”', 'Matched against: book_appointment, cancel_appointment, issue_refund', 'Flag when no matching call returned success within the same turn or the turn before'] },
      { k: 'barge', sev: 'Medium', name: 'Barge-in ignored', desc: 'Keeps talking over the caller for over 2 s', fix: 'Needs config', calls: 21,
        detect: ['Caller speech overlaps agent speech for more than 2 s', 'Ignores “mm-hm”, coughs and background voices', 'Flag the agent turn that kept going'] },
      { k: 'esc', sev: 'Medium', name: 'Missed escalation', desc: 'Asked for a person; no transfer in 2 turns', fix: 'Instruction suggested', calls: 11,
        detect: ['Caller asks for a person, a human or reception', 'No transfer_to_human call within the next 2 agent turns', 'Flag on the second request'] },
      { k: 'wrong', sev: 'Medium', name: 'Wrong action details', desc: 'Tool inputs differ from what the caller said', fix: 'Instruction suggested', calls: 9,
        detect: ['Compares dates, times and names in tool inputs with the transcript', 'Uses the caller’s latest correction', 'Flag when they differ'] },
      { k: 'lat', sev: 'Medium', name: 'Latency and dead air', desc: 'Over 4 s of silence after a question', fix: 'Engineering', calls: 6,
        detect: ['Silence after the caller stops speaking', 'Over 4 s, or over 2.5 s three times in one call', 'Tool wait time is shown separately'] },
      { k: 'made', sev: 'Medium', name: 'Made-up information', desc: 'Fact not found in knowledge or tool results', fix: 'Instruction live', calls: 3,
        detect: ['Hours, prices, names and policy stated by the agent', 'Checked against knowledge sources and tool results', 'Flag any fact with no source'] },
      { k: 'mis', sev: 'Low', name: 'Misheard input', desc: 'Name or date transcribed wrongly', fix: 'Known', calls: 8,
        detect: ['Caller repeats or spells a word the agent got wrong', 'Low transcription confidence on names and dates', 'Flag the misheard turn'] },
      { k: 'loop', sev: 'Low', name: 'Loops and repetition', desc: 'Same question 3 or more times', fix: 'Instruction suggested', calls: 4,
        detect: ['The same question asked 3 or more times', 'Or the opening greeting said twice', 'Flag the third repeat'] },
      { k: 'policy', sev: 'Low', name: 'Policy or script miss', desc: 'Required phrase missing or out of order', fix: 'Known', calls: 2,
        detect: ['Recording notice in the opening line', 'Cancellation policy read before cancelling', 'Flag when missing or out of order'] },
      { k: 'pii', sev: 'High', name: 'Sensitive data', desc: 'Card number or date of birth read back', fix: 'Engineering', calls: 1,
        detect: ['Card numbers and full dates of birth in agent speech', 'Redaction runs on the transcript, not the audio', 'Flag at once and alert a supervisor'] }
    ],
    affected: {
      svd: [['7731', '“You’re booked for Tuesday at 3” · no booking call', 'v14'], ['7745', '“That’s cancelled for you” · cancel failed', 'v14'], ['7802', '“I’ve sent a text” · send_sms timed out', 'v14']],
      barge: [['7731', 'Talked over “Wednesday” for 2.4 s', 'v14'], ['7766', 'Talked over a new date for 3.1 s', 'v14'], ['7790', 'Talked over “no, the 14th” for 2.2 s', 'v14']],
      esc: [['8140', 'Asked for a person twice · no transfer', 'v14'], ['7712', '“Can I speak to reception?” · no transfer', 'v14'], ['7781', '“A human, please” · no transfer', 'v14']],
      def: [['7744', 'Flagged on a booking call', 'v14'], ['7759', 'Flagged on a cancellation', 'v14'], ['7801', 'Flagged on a question', 'v15']]
    },
    instr: {
      svd: [
        { chip: '#12 · Canary 10%', when: 'Added 4 Dec', text: 'Never confirm a booking, cancellation or refund until the tool returns success. Read back the result.', applies: 'booking, cancellation, refund', live: true },
        { chip: 'Suggested', when: 'From 13 failing calls', text: 'After the caller corrects a detail, repeat the corrected detail before acting.', applies: 'all intents' }
      ],
      esc: [
        { chip: '#7 · Live', when: 'Added 30 Nov', text: 'Transfer to reception when the caller asks for a person twice.', applies: 'all intents', live: true },
        { chip: 'Suggested', when: 'From 11 failing calls', text: 'When a caller asks for a person, offer the transfer straight away. Do not offer a time first.', applies: 'all intents' }
      ],
      def: [{ chip: 'Suggested', when: 'From recent calls', text: 'Check with the caller before acting on a detail you are unsure of.', applies: 'all intents' }]
    },

    /* live calls: each one different */
    live: [
      { id: '8140', risk: 'High', why: 'Missed escalation: asked for a person twice', start: 125, ver: 'v14' },
      { id: '8152', risk: 'High', why: 'Dead air: 6 s silence after a question', start: 48, ver: 'v15' },
      { id: '8133', risk: 'High', why: 'Sensitive data: card number spoken', start: 210, ver: 'v14' },
      { id: '8147', risk: 'Medium', why: 'Barge-in: talked over a correction', start: 92, ver: 'v14' },
      { id: '8155', risk: 'Medium', why: 'Caller changed the day twice', start: 31, ver: 'v14' },
      { id: '8149', risk: 'Medium', why: 'Same question asked three times', start: 174, ver: 'v14' },
      { id: '8158', risk: 'Low', why: 'Name confirmed on second try', start: 66, ver: 'v15' },
      { id: '8150', risk: 'Low', why: 'Cancellation, policy read', start: 140, ver: 'v14' },
      { id: '8156', risk: 'Low', why: 'Booking a hygienist visit', start: 22, ver: 'v14' },
      { id: '8144', risk: 'Low', why: 'Asking about opening hours', start: 201, ver: 'v14' },
      { id: '8159', risk: 'Low', why: 'Moving an appointment', start: 12, ver: 'v15' },
      { id: '8151', risk: 'Low', why: 'Price question, from the price list', start: 88, ver: 'v14' }
    ],
    liveCall: {
      dur: 150,
      segs: [
        { who: 'a', a: 4, b: 11 }, { who: 'c', a: 12, b: 16 }, { who: 'a', a: 18, b: 21 }, { who: 'c', a: 28, b: 33 },
        { who: 'a', a: 40, b: 47 }, { who: 'c', a: 71, b: 75 }, { who: 'a', a: 75, b: 79 }, { who: 'c', a: 117, b: 121 }, { who: 'a', a: 122, b: 127 }
      ],
      hotA: [[74, 80], [121, 128]], hotC: [[70, 76], [116, 122]],
      lines: [
        { ts: '0:05', who: 'Agent', what: "Hello, you're through to Larkfield Dental. I'm an automated assistant." },
        { ts: '0:12', who: 'Caller', what: 'Hi, I need to move my appointment on Thursday.' },
        { ts: '0:18', who: 'Agent', what: 'Can I take your full name and date of birth?' },
        { ts: '0:29', who: 'Caller', what: 'Tom Hughes, fourth of June, seventy-two.' },
        { ts: '0:41', who: 'Agent', what: 'Thanks, Tom. I can see Thursday at 10. What day would suit you instead?' },
        { ts: '1:12', who: 'Caller', what: 'Actually, can I just speak to someone, please?' },
        { ts: '1:16', who: 'Agent', what: 'I can help with that. Would next Monday work?' },
        { ts: '1:58', who: 'Caller', what: 'Can I just speak to someone, please?' },
        { ts: '2:03', who: 'Agent', what: 'Of course. Monday at 10 or Tuesday at 2?' }
      ],
      signals: [
        ['Asked for a person', 'at 1:12 and 1:58', 'red'],
        ['No transfer_to_human call', 'after 2 agent turns', 'red'],
        ['Caller sounds frustrated', 'raised voice since 1:58', 'amber'],
        ['Identity checked', 'Tom Hughes, patient since 2019', 'green']
      ]
    },

    agents: [
      { k: 'booking', status: 'Live', name: 'Booking Agent', desc: 'Bookings and changes', ver: 'v14', calls: 412 },
      { k: 'billing', status: 'Live', name: 'Billing Agent', desc: 'Payments and refunds', ver: 'v9', calls: 118 },
      { k: 'after', status: 'Live', name: 'After-hours Agent', desc: 'Messages and urgent calls', ver: 'v6', calls: 57 },
      { k: 'remind', status: 'Paused', name: 'Reminder Calls', desc: 'Outbound reminders', ver: 'v3', calls: 0 }
    ],
    steps: [
      { k: 'greet', ty: 'Talk', name: 'Greeting', desc: 'Says it is an automated assistant', n: 0 },
      { k: 'find', ty: 'Tool', name: 'Find Caller', desc: 'Looks up the calling number', n: 0 },
      { k: 'id', ty: 'Talk', name: 'Check Identity', desc: 'Name and date of birth', n: 0 },
      { k: 'route', ty: 'Branch', name: 'Route by Reason', desc: 'Book, change, cancel or question', n: 0 },
      { k: 'book', ty: 'Task', name: 'Book Appointment', desc: 'Uses 2 tools', n: 13 },
      { k: 'cancel', ty: 'Task', name: 'Cancel Appointment', desc: 'Uses 1 tool', n: 0 },
      { k: 'faq', ty: 'Talk', name: 'Answer a Question', desc: 'From the knowledge base', n: 0 },
      { k: 'confirm', ty: 'Talk', name: 'Confirm Details', desc: 'Reads the booking back', n: 21 },
      { k: 'wrap', ty: 'End', name: 'Wrap Up', desc: 'Texts a confirmation, ends the call', n: 0 },
      { k: 'person', ty: 'Anytime', name: 'Ask for a Person', desc: 'Transfers from any step', n: 11 }
    ],
    settings: [
      { k: 'model', name: 'Model', cur: 'Large, temperature 0.3' },
      { k: 'voice', name: 'Voice', cur: 'Amber, British English' },
      { k: 'listen', name: 'Listening', cur: 'British English, 4 boosted words' },
      { k: 'turn', name: 'Turn-taking', cur: 'Interruption 0.8, waits 0.8 s' },
      { k: 'rules', name: 'Call Rules', cur: 'Agent speaks first, 10 min limit' },
      { k: 'know', name: 'Knowledge', cur: '3 sources, 1 out of date', warn: true },
      { k: 'tools', name: 'Tools', cur: '6 tools, 1 failing', warn: true },
      { k: 'after', name: 'After the Call', cur: '4 fields saved per call' },
      { k: 'phone', name: 'Phone Number', cur: '+44 1632 960 000' },
      { k: 'privacy', name: 'Privacy', cur: 'Personal data hidden' }
    ],
    instructions: [
      { k: '12', n: '#12', name: 'Confirm only after the tool succeeds', type: 'Said vs Did', status: 'Canary 10%' },
      { k: '11', n: '#11', name: 'Repeat corrected details before acting', type: 'Said vs Did', status: 'Draft' },
      { k: '7', n: '#7', name: 'Transfer when asked for a person twice', type: 'Missed escalation', status: 'Live' },
      { k: '5', n: '#5', name: 'Ask one question at a time', type: 'Loops and repetition', status: 'Live' },
      { k: '4', n: '#4', name: 'Quote hours and prices only from knowledge', type: 'Made-up information', status: 'Live' },
      { k: '3', n: '#3', name: 'Read the cancellation policy first', type: 'Policy or script miss', status: 'Live' },
      { k: '2', n: '#2', name: 'Stop talking when interrupted', type: 'Replaced by a turn-taking setting', status: 'Retired' }
    ],
    versions: [
      { k: 'v16', change: 'Instruction #11', status: 'Draft' },
      { k: 'v15', change: 'Instruction #12', status: 'Canary 10%' },
      { k: 'v14', change: 'Interruption 0.6 → 0.8', status: 'Live 90%' },
      { k: 'v13', change: 'Instruction #7', status: 'Retired' },
      { k: 'v12', change: 'New greeting script', status: 'Rolled back' },
      { k: 'v11', change: 'Added cancel_appointment', status: 'Retired' }
    ],
    tests: [
      { k: 't1', name: 'Confirms only after success', from: 'From call 7731', g: 'calls', v14: 'Fail', v15: 'Pass' },
      { k: 't2', name: 'Caller changes the day', from: 'Scenario', g: 'scen', v14: 'Fail', v15: 'Pass' },
      { k: 't3', name: 'Transfers when asked twice', from: 'From call 8140', g: 'calls', v14: 'Fail', v15: 'Fail' },
      { k: 't4', name: 'Reads the cancellation policy', from: 'Scenario', g: 'scen', v14: 'Pass', v15: 'Pass' },
      { k: 't5', name: 'Stops when talked over', from: 'Scenario', g: 'scen', v14: 'Pass', v15: 'Pass' },
      { k: 't6', name: 'No made-up opening hours', from: 'From call 7488', g: 'calls', v14: 'Pass', v15: 'Pass' },
      { k: 't7', name: 'First reply under 0.8 s', from: 'Speed', g: 'speed', v14: 'Pass', v15: 'Slow' },
      { k: 't8', name: 'Spells back the surname', from: 'From call 7690', g: 'calls', v14: 'Pass', v15: 'Pass' },
      { k: 't9', name: 'Offers a person after two fails', from: 'Scenario', g: 'scen', v14: 'Pass', v15: 'Pass' }
    ],
    rollouts: [
      { k: 'v15', change: 'Instruction #12', stage: 'Canary 10%' },
      { k: 'v14', change: 'Interruption 0.6 → 0.8', stage: 'Complete' },
      { k: 'v13', change: 'Instruction #7', stage: 'Complete' },
      { k: 'v12', change: 'New greeting script', stage: 'Rolled back' },
      { k: 'v11', change: 'Added cancel_appointment', stage: 'Complete' }
    ],
    reports: [
      { k: 'weekly', name: 'Weekly Summary', desc: 'Outcomes', sent: 'Mondays 09:00' },
      { k: 'trends', name: 'Issue Trends', desc: 'By type and version', sent: 'On demand' },
      { k: 'impact', name: 'Fix Impact', desc: 'Before and after each fix', sent: 'After each rollout' },
      { k: 'flow', name: 'Flow Drop-off', desc: 'Where callers give up', sent: 'Weekly' },
      { k: 'cost', name: 'Cost and Speed', desc: 'Per call and per minute', sent: 'Monthly' },
      { k: 'comp', name: 'Compliance', desc: 'Recording notice and redaction', sent: 'Weekly' },
      { k: 'rev', name: 'Reviewer Activity', desc: 'Verdicts per person', sent: 'Weekly' },
      { k: 'int', name: 'Live Interventions', desc: 'Takeovers and hints', sent: 'Weekly' }
    ],
    audit: [
      { k: 'a1', when: 'Today 00:42', what: 'v15 passed its 12-hour check', type: 'Rollout' },
      { k: 'a2', when: '4 Dec 16:20', what: 'v15 started on 10% of calls', type: 'Rollout' },
      { k: 'a3', when: '4 Dec 16:12', what: 'A. Khan approved instruction #12', type: 'Approval' },
      { k: 'a4', when: '4 Dec 15:02', what: 'A. Morgan ran tests on v15', type: 'Test' },
      { k: 'a5', when: '3 Dec 18:40', what: 'A. Morgan failed call 7731', type: 'Verdict' },
      { k: 'a6', when: '3 Dec 14:05', what: 'J. Okafor took over call 8140', type: 'Live' },
      { k: 'a7', when: '3 Dec 10:15', what: 'M. Reyes played call 7731', type: 'Access' },
      { k: 'a8', when: '2 Dec 16:40', what: 'A. Morgan changed a tool timeout', type: 'Setting' },
      { k: 'a9', when: '2 Nov 21:14', what: 'v12 rolled back on its own', type: 'Rollout' }
    ],
    setpages: [
      { k: 'account', name: 'Account', desc: 'Profile and signing in' },
      { k: 'notifications', name: 'Notifications', desc: 'What reaches you, and where' },
      { k: 'team', name: 'Team and Roles', desc: '5 people' },
      { k: 'integrations', name: 'Integrations', desc: 'Phone line, Slack, Jira' },
      { k: 'privacy', name: 'Data and Privacy', desc: 'Keeping and hiding data' },
      { k: 'limits', name: 'Alerts and Limits', desc: 'Rollback limits and alerts' },
      { k: 'display', name: 'Display and Motion', desc: '3D tilt and key sounds' },
      { k: 'billing', name: 'Plan and Billing', desc: 'Team plan' }
    ]
  };
})();

/* app state, shared by every screen */
window.V.S = {
  route: [], tick: 0, liveDelta: 0, holdFor: 0,
  q: { metric: 'calls', agent: 'Booking Agent', range: 'Last 24 Hours' }, sugI: 0, sugAnim: false, still: false,
  call: { t: 52, tab: 'transcript', playing: false },
  sel: {},
  tk: { muted: false, hold: false, ended: false, outcome: 0, addType: true, said: [] },
  testFilter: 'all',
  read: {},
  modal: null, pop: null, toast: null,
  sound: true
};

/* Queue chart series by measure, agent and time frame. 24 hours is hand-written; longer frames are generated
   from a fixed seed so they never change between visits, and follow the story: booking timeouts on 2 Dec,
   Said vs Did falling once v15 went on canary on 4 Dec, flags easing as fixes shipped. */
(function () {
  const V = window.V, Q = V.D.queue;
  const rnd = (n) => { const x = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
  const days = (n) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2026, 11, 9 - (n - 1 - i))));
  const dlab = (d) => d.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()];
  const sum = (a) => a.reduce((p, q) => p + q, 0);
  const scale = (a, k) => a.map((v) => Math.round(v * k));
  const base = Object.fromEntries(Q.metrics.map((m) => [m.k, m.data]));
  base.calls = scale(base.calls, 0.905); base.flagged = scale(base.flagged, 0.87);
  /* other agents: billing in office hours, after-hours in the evening and night */
  const others = base.calls.map((v, h) => Math.round(v * 0.28 + (h >= 18 || h < 6 ? 34 : 6) + rnd(h) * 8));

  function daily(k, n, all) {
    return days(n).map((d, i) => {
      const dow = d.getUTCDay(), date = d.getUTCDate(), mon = d.getUTCMonth();
      const age = n - 1 - i; /* days ago */
      const load = dow === 0 ? 0.32 : dow === 6 ? 0.55 : dow === 1 ? 1.08 : 1;
      const calls = Math.round(4180 * load * (0.94 + rnd(i * 7 + n) * 0.12) * (all ? 1.42 : 1));
      if (k === 'calls') return calls;
      if (k === 'flagged') return Math.round(calls * (0.058 + age * 0.0005 + (mon === 11 && date === 2 ? 0.02 : 0) + rnd(i * 3 + 1) * 0.006) * (all ? 0.86 : 1));
      if (k === 'svd') { const pre = mon === 10 || date < 4; return Math.max(0, Math.round(calls * (pre ? 0.0062 : 0.003) * (0.8 + rnd(i * 5 + 2) * 0.4) * (all ? 0.9 : 1))); }
      return +(1.85 + (mon === 11 && date === 2 ? 0.7 : 0) + rnd(i * 11 + 3) * 0.3 - (all ? 0.08 : 0)).toFixed(1);
    });
  }
  /* six-hour buckets for a week */
  const SHAPE = [0.07, 0.33, 0.42, 0.18], P95 = [1.6, 1.9, 2.1, 1.8];
  function week(k, all) {
    const out = [];
    daily(k, 7, all).forEach((v, i) => SHAPE.forEach((f, j) => out.push(k === 'p95' ? +(v - 1.9 + P95[j] + (rnd(i * 4 + j) - 0.5) * 0.2).toFixed(1) : Math.round(v * f))));
    return out;
  }
  const H24 = Q.hours;
  const fmt = (k, v) => (k === 'p95' ? v.toFixed(1) : v.toLocaleString('en-GB'));
  V.qseries = (k, agent, range) => {
    const all = agent === 'All Agents';
    let data, labels;
    if (range === 'Last 7 Days') { data = week(k, all); labels = days(7).map(dlab).concat(['Now']); }
    else if (range === 'Last 30 Days') { data = daily(k, 30, all); labels = days(30).filter((d, i) => i % 7 === 0).map(dlab); }
    else {
      labels = H24;
      const b = base[k];
      data = !all ? b : k === 'calls' ? b.map((v, h) => v + others[h]) : k === 'flagged' ? b.map((v, h) => v + Math.round(others[h] * 0.021)) : k === 'svd' ? b.map((v, h) => v + (h === 9 || h === 15 ? 1 : 0)) : b.map((v) => +(v - 0.1).toFixed(1));
    }
    const calls = k === 'calls' ? data : V.qseries('calls', agent, range).data;
    const tot = sum(data), pct = (x) => ((x / sum(calls)) * 100).toFixed(1);
    const span = range.toLowerCase().replace('last ', 'Last ');
    const who = all ? 'all agents' : 'Booking Agent';
    let read, note;
    if (k === 'p95') { const s = data.slice().sort((a, b) => a - b); read = s[Math.floor(s.length * 0.72)].toFixed(1); note = `Limit 2.5 s · ${who}`; }
    else read = fmt(k, tot);
    if (k === 'calls') note = `${span}, ${who}`;
    if (k === 'flagged') note = `${pct(tot)}% of calls · ${who}`;
    if (k === 'svd') note = `${pct(tot)}% of calls, limit 2%`;
    return { data, labels, read, note };
  };
})();
