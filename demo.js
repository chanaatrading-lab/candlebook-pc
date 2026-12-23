// Sample journal, used only when no Google client ID is set (preview mode). Made up.
'use strict';
function demoData() {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const prop = (id, name, plan, bal, x) => Object.assign({ id, name, type: 'Funded', plat: 'Prop firm', firm: 'FundedHive', plan, cur: 'USD', bal, maxrisk: 3, target: 8, maxdd: 10, daily: 5, ddType: 'static', ptl: 3, profDays: 3, split: 80, payouts: [], hist: [], carry: 0 }, x);
  const accts = [
    prop(1, 'FundedHive 5K', '2-Step', 5000, { phase: 'Step 2', steps: 2, stepTargets: [8, 6], phaseStart: daysAgo(18), hist: [{ phase: 'Step 1', start: daysAgo(60), end: daysAgo(19), result: 'Passed' }] }),
    prop(2, 'FundedHive 10K', '1-Step', 10000, { phase: 'Funded', steps: 1, stepTargets: [10], lvl: 'Moderate', maxdd: 6, daily: 3, ptl: 1.5, phaseStart: daysAgo(70), payEvery: 14, payouts: [{ id: 1, date: daysAgo(30), amt: 420 }] }),
    { id: 3, name: 'Binance', type: 'Real', plat: 'Binance', cur: 'USD', bal: 1500, maxrisk: 1, steps: 0, payouts: [], hist: [] },
    { id: 4, name: 'MEXC', type: 'Real', plat: 'MEXC', cur: 'USDT', bal: 600, maxrisk: 1, steps: 0, payouts: [], hist: [] }
  ];
  const plan = [['XAUUSD', 'Forex', 100, 3650, 2.2, 0.05], ['XAUUSD', 'Forex', 100, 3650, 2.6, 0.08], ['EURUSD', 'Forex', 100000, 1.084, 0.0013, 0.3], ['GBPUSD', 'Forex', 100000, 1.27, 0.0015, 0.25], ['NAS100', 'Indices', 1, 21000, 30, 1], ['BTCUSDT', 'Crypto', 1, 98000, 900, 0.01]];
  const setups = ['Breakout', 'Pullback', 'CRT', 'Reversal', 'Trendline'], tags = ['HTF trend agrees', 'Liquidity sweep', 'Key level', 'Fair value gap', 'Order block'];
  const trades = []; let id = 100;
  for (let i = 75; i >= 1; i--) {
    const day = daysAgo(i), wd = parseDay(day).getDay(); if (wd === 0 || wd === 6 || rnd() < 0.25) continue;
    const n = rnd() < 0.3 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const [sym, mkt, cs, px, dist, qty] = pick(plan), long = rnd() > 0.45, s = long ? 1 : -1, en = +(px * (0.98 + rnd() * 0.04)).toFixed(mkt === 'Forex' && px < 10 ? 5 : 2);
      const win = rnd() < 0.55, r = win ? 0.8 + rnd() * 1.9 : -(0.5 + rnd() * 0.55);
      const acct = sym === 'BTCUSDT' ? (rnd() < 0.7 ? 3 : 4) : (rnd() < 0.55 ? 1 : 2);
      const t = { id: ++id, acct, date: day, time: pick(['08:40', '09:15', '13:35', '14:05', '15:20', '19:10']), xdate: day, xtime: pick(['10:05', '14:50', '16:30', '21:10']), sym, mkt, prod: '', lev: 1, dir: long ? 'Long' : 'Short', en, ex: +(en + s * r * dist).toFixed(5), qty, sl: +(en - s * dist).toFixed(5), tp: +(en + s * dist * 2).toFixed(5), fee: 0, fund: 0, cs: mkt === 'Crypto' ? undefined : cs, partials: [], setup: pick(setups), tf: pick(['5m', '15m', '1H']), tags: [pick(tags)], emo: win ? pick(['Calm', 'Confident', 'Calm']) : pick(['Calm', 'FOMO', 'Revenge', 'Bored']), mis: !win && rnd() < 0.45 ? [pick(['Moved stop', 'Chased entry', 'Oversized', 'Early exit'])] : [], rate: win ? 4 : 2, ck: rnd() > 0.15, notes: win ? 'Waited for the retest, clean entry.' : '', shots: [], shotsAfter: [], review: false, upd: 0 };
      if (t.cs === undefined) delete t.cs;
      trades.push(t);
    }
  }
  // Sample chart screenshots on most closed trades (drawn, not real charts).
  trades.forEach((t, i) => { if (i % 4 !== 3) { t.shots = [{ id: 'DEMO-B-' + t.id }]; if (i % 5) t.shotsAfter = [{ id: 'DEMO-A-' + t.id }]; } });
  // Quick trades, the way the phone saves them: a size, a stop in pips and an amount, no prices.
  const quick = (x) => trades.push(Object.assign({ id: ++id, acct: 1, date: today(), time: '09:20', xdate: '', xtime: '', sym: 'XAUUSD', mkt: 'Forex', prod: '', lev: 1, dir: 'Long', en: 0, qty: 0.1, sl: 0, tp: 0, fee: 0, fund: 0, cs: 100, sp: 25, rk: 25, partials: [], setup: 'CRT', tf: '', tags: [], emo: 'Calm', mis: [], rate: 3, ck: true, notes: '', shots: [], shotsAfter: [], review: false, upd: 1 }, x));
  quick({ date: daysAgo(1), xdate: daysAgo(1), xtime: '11:05', ex: 0, ovr: 50 });
  quick({ date: daysAgo(1), time: '15:10', xdate: daysAgo(1), xtime: '15:40', sym: 'EURUSD', cs: 100000, dir: 'Short', ex: 0, ovr: -25, mis: ['Moved stop'] });
  quick({ partials: [{ q: 0.05, px: 0, date: today(), amt: 12.5, time: '10:02' }] });
  trades.push({ id: ++id, acct: 1, date: today(), time: '13:40', xdate: '', xtime: '', sym: 'XAUUSD', mkt: 'Forex', prod: '', lev: 1, dir: 'Short', en: 3670.7, qty: 0.05, sl: 3673.2, tp: 3655, fee: 0, fund: 0, cs: 100, partials: [{ q: 0.02, px: 3664.1, date: today() }], setup: 'CRT', tf: '15m', tags: ['Liquidity sweep'], emo: 'Calm', mis: [], rate: 3, ck: true, notes: 'Took 0.02 off at the first target.', shots: [], shotsAfter: [], review: false, upd: 0 });
  trades.push({ id: ++id, acct: 2, date: today(), time: '14:15', xdate: '', xtime: '', sym: 'EURUSD', mkt: 'Forex', prod: '', lev: 1, dir: 'Long', en: 1.0842, qty: 0.3, sl: 1.0828, tp: 1.088, fee: 0, fund: 0, cs: 100000, partials: [], setup: 'Pullback', tf: '1H', tags: ['HTF trend agrees'], emo: 'Confident', mis: [], rate: 3, ck: true, notes: '', shots: [], shotsAfter: [], review: false, upd: 0 });
  const ym = today().slice(0, 7), pm = addMonths(ym, -1);
  const tx = [];
  const add = (date, type, amt, cat, acct, extra = {}) => tx.push(Object.assign({ id: uuid(), date, type, amt, cat, acct, from: '', to: '', fund: '', note: '', sub: '', plan: false }, extra));
  for (const m of [pm, ym]) {
    add(m + '-01', 'income', 165000, 'Salary', 'sal', { note: 'Salary' });
    add(m + '-02', 'transfer', 45000, '', '', { from: 'sal', to: 'genie', note: 'Payday plan' });
    add(m + '-02', 'save', 12000, '', '', { fund: 'Insurance' }); add(m + '-02', 'save', 8000, '', '', { fund: 'Investing' });
    for (let d = 3; d <= (m === ym ? Math.min(28, new Date().getDate()) : 28); d += 2) add(m + '-' + pad2(d), 'expense', Math.round(800 + rnd() * 2600), pick(['Food', 'Food', 'Fuel', 'Fun', 'Bills']), pick(['sal', 'genie', 'cash']), { note: pick(['Lunch at site', 'Vezel fuel', 'Groceries', 'Movie', 'Dialog bill', 'Tea and snacks', '']) });
  }
  add(daysAgo(6), 'income', 33600, 'Trading', 'sal', { note: 'Payout added by hand' });
  return {
    v: 1, name: 'Vindula', theme: 'system', range: 30, acct: 0, cur: 'USD', rates: { USD: 1, USDT: 1, LKR: 300, EUR: 0.92 },
    syms: L.defaultSyms, icons: {}, calc: { acct: 1, rp: 0.5, mode: 'dist', sym: 'XAUUSD', dist: '', en: '', sl: '' },
    calcHist: [{ id: uuid(), date: daysAgo(1), time: '13:38', sym: 'XAUUSD', lot: 0.1, risk: 25, rp: 0.5, dist: 2.5, cur: 'USD', acct: 'FundedHive 5K' }, { id: uuid(), date: daysAgo(2), time: '14:02', sym: 'EURUSD', lot: 0.35, risk: 50, rp: 0.5, dist: 0.0014, cur: 'USD', acct: 'FundedHive 10K' }],
    setups: setups.map(name => ({ name, detail: '' })), tags, accts,
    money: { v: 2, income: 165000, salaryAcct: 'sal', accts: [{ id: 'sal', name: 'Salary account', note: 'BOC', bal: 120000 }, { id: 'genie', name: 'Genie', note: 'Dialog Pay', bal: 15000 }, { id: 'cash', name: 'Cash', note: '', bal: 8000 }],
      budgets: [{ cat: 'Food', amt: 30000, acct: 'genie' }, { cat: 'Fuel', amt: 15000, acct: 'genie' }, { cat: 'Bills', amt: 12000, acct: 'sal' }, { cat: 'Fun', amt: 10000, acct: 'cash' }],
      funds: [{ name: 'Insurance', monthly: 12000, target: 60000, due: '2027-03-01', acct: 'sal' }, { name: 'Investing', monthly: 8000, target: 0, due: '', acct: 'sal' }],
      subs: [{ name: 'Dialog postpaid', amt: 2890, day: 18, cat: 'Bills', acct: 'sal', since: pm }], tx },
    trades, days: {}, weeks: {}, templates: [], last: { acct: 1, sym: 'XAUUSD', mkt: 'Forex' }, rules: { dailyStop: 2, maxTrades: 3, tiltLosses: 2, tiltMin: 10 },
    driveMap: {}, driveDel: [], deleted: [], settingsUpd: 0, lastSync: 0
  };
}

// Draws a made-up chart screenshot for the sample trades: candles, entry, stop and target, and the exit on the "after" picture.
function demoPic(pid) {
  const [, kind, idStr] = pid.split('-'), t = (S.D.trades || []).find(x => x.id === +idStr);
  const W = 800, H = 480, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  let s = +idStr * 9301 + (kind === 'A' ? 7 : 3); const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#131722'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#1f2533'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  if (!t) return c.toDataURL('image/jpeg', 0.8);
  const long = t.dir !== 'Short', d = Math.abs(t.en - t.sl) || 1, n = 46, cw = 13, ei = kind === 'A' ? 24 : 38;
  const exitP = isOpen(t) ? t.en : t.ex;
  const pts = []; let p = t.en + (long ? 1 : -1) * d * (0.6 + r() * 0.8);
  for (let i = 0; i < n; i++) {
    let target = i < ei ? t.en : exitP;
    if (i === ei) p = t.en;
    p += (target - p) * (i > ei ? 0.18 : 0.08) + (r() - 0.5) * d * 0.55;
    pts.push(p);
  }
  const lo = Math.min(t.sl, t.tp || t.sl, exitP, ...pts) - d * 0.5, hi = Math.max(t.sl, t.tp || t.sl, exitP, ...pts) + d * 0.5;
  const y = v => 30 + (hi - v) / (hi - lo) * (H - 60);
  const last = kind === 'A' ? n : ei + 1;
  for (let i = 1; i < last; i++) {
    const o = pts[i - 1], cl = pts[i], up = cl >= o, x = 30 + i * (cw + 3);
    const wick = d * (0.1 + r() * 0.35);
    g.strokeStyle = g.fillStyle = up ? '#26a69a' : '#ef5350';
    g.beginPath(); g.moveTo(x + cw / 2, y(Math.max(o, cl) + wick)); g.lineTo(x + cw / 2, y(Math.min(o, cl) - wick)); g.stroke();
    g.fillRect(x, y(Math.max(o, cl)), cw, Math.max(2, Math.abs(y(o) - y(cl))));
  }
  const line = (v, col, label, dash) => { g.setLineDash(dash ? [6, 5] : []); g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y(v)); g.lineTo(W, y(v)); g.stroke(); g.setLineDash([]);
    g.fillStyle = col; g.fillRect(W - 128, y(v) - 11, 128, 22); g.fillStyle = '#fff'; g.font = '600 13px Inter, sans-serif'; g.fillText(label + ' ' + plain(v), W - 122, y(v) + 5); };
  const ex = 30 + ei * (cw + 3);
  g.fillStyle = long ? 'rgba(38,166,154,.12)' : 'rgba(239,83,80,.12)';
  if (t.tp) g.fillRect(ex, Math.min(y(t.en), y(t.tp)), W - ex - 130, Math.abs(y(t.tp) - y(t.en)));
  g.fillStyle = 'rgba(239,83,80,.10)'; g.fillRect(ex, Math.min(y(t.en), y(t.sl)), W - ex - 130, Math.abs(y(t.sl) - y(t.en)));
  if (t.tp) line(t.tp, '#26a69a', 'TP', true);
  line(t.sl, '#ef5350', 'SL', true);
  line(t.en, '#2f6bff', 'Entry', false);
  if (kind === 'A' && !isOpen(t)) { const xx = 30 + (n - 1) * (cw + 3); g.fillStyle = '#f5b301'; g.beginPath(); g.arc(xx + cw / 2, y(exitP), 7, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '600 13px Inter'; g.fillText('Exit ' + plain(exitP), Math.max(8, xx - 70), y(exitP) - 14); }
  g.fillStyle = '#e8ecf3'; g.font = '700 18px Inter, sans-serif'; g.fillText(t.sym + ' · ' + (t.tf || '15m'), 16, 28);
  g.fillStyle = '#8b93a5'; g.font = '500 13px Inter, sans-serif'; g.fillText((kind === 'A' ? 'After · ' : 'Before · ') + t.date + '  (sample picture)', 16, 48);
  return c.toDataURL('image/jpeg', 0.82);
}
