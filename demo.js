// Sample journal, used only when no Google client ID is set (preview mode). Made up.
'use strict';
function demoData() {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const accts = [
    { id: 1, name: 'Funded 5K', type: 'Funded', plat: 'Prop firm', cur: 'USD', bal: 5000, maxrisk: 1, target: 8, maxdd: 6, daily: 3, ddType: 'static', phase: 'Step 2', steps: 2, stepTargets: [8, 5], lvl: 'Moderate', phaseStart: daysAgo(18), consist: 40, profDays: 3, split: 80, payouts: [], hist: [{ phase: 'Step 1', start: daysAgo(60), end: daysAgo(19), result: 'Passed' }] },
    { id: 2, name: 'Funded 10K', type: 'Funded', plat: 'Prop firm', cur: 'USD', bal: 10000, maxrisk: 1, target: 0, maxdd: 6, daily: 3, ddType: 'static', phase: 'Funded', steps: 2, stepTargets: [8, 5], phaseStart: daysAgo(70), split: 80, payEvery: 14, payouts: [{ id: 1, date: daysAgo(30), amt: 420 }] },
    { id: 3, name: 'Binance', type: 'Real', plat: 'Binance', cur: 'USD', bal: 1500, maxrisk: 1, steps: 0, payouts: [] }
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
      const acct = sym === 'BTCUSDT' ? 3 : (rnd() < 0.55 ? 1 : 2);
      const t = { id: ++id, acct, date: day, time: pick(['08:40', '09:15', '13:35', '14:05', '15:20', '19:10']), xdate: day, xtime: pick(['10:05', '14:50', '16:30', '21:10']), sym, mkt, prod: '', lev: 1, dir: long ? 'Long' : 'Short', en, ex: +(en + s * r * dist).toFixed(5), qty, sl: +(en - s * dist).toFixed(5), tp: +(en + s * dist * 2).toFixed(5), fee: 0, fund: 0, cs: mkt === 'Crypto' ? undefined : cs, partials: [], setup: pick(setups), tf: pick(['5m', '15m', '1H']), tags: [pick(tags)], emo: win ? pick(['Calm', 'Confident', 'Calm']) : pick(['Calm', 'FOMO', 'Revenge', 'Bored']), mis: !win && rnd() < 0.45 ? [pick(['Moved stop', 'Chased entry', 'Oversized', 'Early exit'])] : [], rate: win ? 4 : 2, ck: rnd() > 0.15, notes: win ? 'Waited for the retest, clean entry.' : '', shots: [], shotsAfter: [], review: false, upd: 0 };
      if (t.cs === undefined) delete t.cs;
      trades.push(t);
    }
  }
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
    calcHist: [{ id: uuid(), date: daysAgo(1), time: '13:38', sym: 'XAUUSD', lot: 0.1, risk: 25, rp: 0.5, dist: 2.5, cur: 'USD', acct: 'Funded 5K' }, { id: uuid(), date: daysAgo(2), time: '14:02', sym: 'EURUSD', lot: 0.35, risk: 50, rp: 0.5, dist: 0.0014, cur: 'USD', acct: 'Funded 10K' }],
    setups: setups.map(name => ({ name, detail: '' })), tags, accts,
    money: { v: 2, income: 165000, salaryAcct: 'sal', accts: [{ id: 'sal', name: 'Salary account', note: 'BOC', bal: 120000 }, { id: 'genie', name: 'Genie', note: 'Dialog Pay', bal: 15000 }, { id: 'cash', name: 'Cash', note: '', bal: 8000 }],
      budgets: [{ cat: 'Food', amt: 30000, acct: 'genie' }, { cat: 'Fuel', amt: 15000, acct: 'genie' }, { cat: 'Bills', amt: 12000, acct: 'sal' }, { cat: 'Fun', amt: 10000, acct: 'cash' }],
      funds: [{ name: 'Insurance', monthly: 12000, target: 60000, due: '2027-03-01', acct: 'sal' }, { name: 'Investing', monthly: 8000, target: 0, due: '', acct: 'sal' }],
      subs: [{ name: 'Dialog postpaid', amt: 2890, day: 18, cat: 'Bills', acct: 'sal', since: pm }], tx },
    trades, days: {}, weeks: {}, templates: [], last: { acct: 1, sym: 'XAUUSD', mkt: 'Forex' }, rules: { dailyStop: 2, maxTrades: 3, tiltLosses: 2, tiltMin: 10 },
    driveMap: {}, driveDel: [], deleted: [], settingsUpd: 0, lastSync: 0
  };
}
