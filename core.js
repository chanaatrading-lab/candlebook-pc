// Candlebook for PC: data, trade maths (same as the iPhone app) and Google Drive.
'use strict';

// ---------- small helpers ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const today = () => ymd(new Date());
const nowHM = () => { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
const parseDay = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return ymd(d); };
const daysAgo = n => addDays(today(), -n);
const shortDay = s => s ? parseDay(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
const longDay = s => parseDay(s).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
const monthName = ym => parseDay(ym + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
const addMonths = (ym, n) => { const d = parseDay(ym + '-01'); d.setMonth(d.getMonth() + n); return ymd(d).slice(0, 7); };
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); })).toUpperCase();
const num = v => { if (v === null || v === undefined) return NaN; const s = String(v).replace(/,/g, '').trim(); return s === '' ? NaN : Number(s); };
const rq = v => Math.round(v * 1e8) / 1e8;
const nowSec = () => Date.now() / 1000;
const clone = o => JSON.parse(JSON.stringify(o));

const CUR_SYM = { USD: '$', USDT: '₮', LKR: 'Rs ', EUR: '€' };
function money(v, cur = 'USD', sign = true) {
  const sym = CUR_SYM[cur] ?? '$', a = Math.abs(v || 0);
  const dec = a >= 1000 || (cur === 'LKR' && a >= 100) ? 0 : 2;
  const n = a.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return (v < 0 ? '-' : (sign && v > 0 ? '+' : '')) + sym + n;
}
// "+$50", "-$12.50", "Rs 850": no cents when there are none, like the phone
function cash(v, cur = 'USD', sign = true) {
  const a = Math.round(Math.abs(v || 0) * 100) / 100, whole = Math.abs(a - Math.round(a)) < 0.005 || a >= 10000;
  const n = a.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 });
  return (a === 0 ? '' : v < 0 ? '-' : (sign ? '+' : '')) + (CUR_SYM[cur] ?? '$') + n;
}
const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const lkr = (v, sign = false) => (v < 0 ? '-' : (sign && v > 0 ? '+' : '')) + 'Rs ' + Math.round(Math.abs(v || 0)).toLocaleString('en-US');
const fnum = (v, d = 2) => (v ?? 0).toLocaleString('en-US', { maximumFractionDigits: d });
const flot = v => { const s = (v || 0).toFixed(2); return Math.abs(+s - v) < 1e-9 ? s : fnum(v, 4); };
const fR = v => (v >= 0 ? '+' : '') + v.toFixed(2) + 'R';
const plain = v => (!v ? '' : String(+Number(v).toPrecision(10)));
const cls = v => v > 0 ? 'win' : v < 0 ? 'loss' : '';

// ---------- fixed lists (same as the app) ----------
const L = {
  timeframes: ['1m', '5m', '15m', '1H', '4H', '1D'],
  emotions: ['Calm', 'Confident', 'FOMO', 'Fearful', 'Revenge', 'Bored'],
  mistakes: ['Moved stop', 'Early exit', 'Oversized', 'No plan', 'Chased entry', 'Ignored checklist'],
  markets: ['Forex', 'Indices', 'Commodities', 'Crypto', 'CSE', 'Stocks'],
  lotMarkets: new Set(['Forex', 'Indices', 'Commodities']),
  sessions: ['Asia', 'London', 'London–NY overlap', 'New York'],
  defaultSyms: [['XAUUSD', 'Forex', 100], ['XAGUSD', 'Forex', 5000], ['EURUSD', 'Forex', 100000], ['GBPUSD', 'Forex', 100000], ['USDJPY', 'Forex', 100000], ['NAS100', 'Indices', 1], ['US500', 'Indices', 1], ['BRENT', 'Commodities', 100], ['BTCUSDT', 'Crypto', 1], ['ETHUSDT', 'Crypto', 1], ['SOLUSDT', 'Crypto', 1]].map(([sym, mkt, cs]) => ({ sym, mkt, cs, step: 0.01 })),
  defaultSetups: [{ name: 'Breakout', detail: '' }, { name: 'Pullback', detail: '' }, { name: 'CRT', detail: '' }, { name: 'Reversal', detail: '' }, { name: 'Trendline', detail: '' }],
  defaultTags: ['HTF trend agrees', 'Liquidity sweep', 'Key level', 'Fair value gap', 'Order block', 'News event']
};

// ---------- state ----------
const S = {
  D: null,               // the journal, exactly as stored in Drive
  demo: false,
  fileId: null, folderId: null,
  token: null, tokenExp: 0,
  pics: {},              // picture id -> blob URL
  busy: false,
  lastSync: 0,
  prefs: loadPrefs()
};
function loadPrefs() {
  try { return Object.assign({ acct: 0, range: 30, view: 'home' }, JSON.parse(localStorage.getItem('cb.prefs') || '{}')); }
  catch { return { acct: 0, range: 30, view: 'home' }; }
}
function savePrefs() { try { localStorage.setItem('cb.prefs', JSON.stringify(S.prefs)); } catch { } }

// ---------- trade maths (mirrors Engine.swift) ----------
const accts = () => S.D.accts || [];
const tradesAll = () => S.D.trades || [];
const account = id => accts().find(a => a.id === id);
const syms = () => (S.D.syms && S.D.syms.length ? S.D.syms : L.defaultSyms);
const cleanSym = s => String(s || '').toUpperCase().replace(/[\s/_-]/g, '');
const symInfo = s => syms().find(x => x.sym === cleanSym(s));
const isOpen = t => t.ex === undefined || t.ex === null;
const sg = t => t.dir === 'Short' ? -1 : 1;
const cdate = t => t.xdate ? t.xdate : t.date;
const partials = t => t.partials || [];
const partQ = t => rq(partials(t).reduce((a, p) => a + p.q, 0));
const remQ = t => Math.max(0, rq((t.qty || 0) - partQ(t)));
const lastPx = t => !isOpen(t) ? t.ex : (partials(t).length ? partials(t)[partials(t).length - 1].px : t.en);
const isLot = t => L.lotMarkets.has(t.mkt);
// A quick trade has a size, a stop in pips and an amount, but no prices.
const noPrices = t => !(t.en > 0);
const isBuy = t => t.dir !== 'Short';
const side = t => isBuy(t) ? 'Buy' : 'Sell';
function csz(t) {
  if (!isLot(t)) return 1;
  if (t.cs > 0) return t.cs;
  const si = symInfo(t.sym); if (si && si.cs > 0) return si.cs;
  const u = String(t.sym).toUpperCase();
  if (u.includes('XAU')) return 100;
  if (u.includes('XAG')) return 5000;
  return t.mkt === 'Forex' ? 100000 : 1;
}
function conv(t) {
  const u = String(t.sym).toUpperCase();
  if (isLot(t) && u.startsWith('USD') && !u.endsWith('USD')) { const p = lastPx(t); return 1 / (p === 0 ? 1 : p); }
  return 1;
}
const partPnl = (t, p) => p.amt !== undefined && p.amt !== null ? p.amt : noPrices(t) ? 0 : sg(t) * p.q * (p.px - t.en) * csz(t) * conv(t);
const partialPnl = t => partials(t).reduce((a, p) => a + partPnl(t, p), 0);
function gross(t) {
  let m = partialPnl(t);
  if (!isOpen(t) && !noPrices(t)) m += sg(t) * remQ(t) * (t.ex - t.en) * csz(t) * conv(t);
  return m;
}
const pnlRaw = t => (t.ovr !== undefined && t.ovr !== null && !isOpen(t)) ? t.ovr : gross(t) - (t.fee || 0) - (t.fund || 0);
const riskRaw = t => noPrices(t) || !t.sl ? (t.rk || 0) : Math.abs(t.en - t.sl) * (t.qty || 0) * csz(t) * conv(t);
const rmul = t => { const r = riskRaw(t); return r > 0 && !isOpen(t) ? pnlRaw(t) / r : null; };
const stopPips = t => noPrices(t) || !t.sl ? (t.sp ?? null) : Math.abs(t.en - t.sl) / spec(t.sym, t.mkt).pip;
const paidBefore = (a, date) => (a.payouts || []).filter(p => !date || p.date <= date).reduce((s, p) => s + p.amt, 0);
const rate = c => (S.D.rates || {})[c] ?? 1;
const viewCur = () => { const a = account(S.prefs.acct); return a ? a.cur : (S.D.cur || 'USD'); };
const toView = (v, c) => S.prefs.acct ? v : v * rate(S.D.cur || 'USD') / rate(c || 'USD');
const pnl = t => toView(pnlRaw(t), account(t.acct)?.cur);
const isFunded = a => a.type === 'Funded';
const realAccts = () => accts().filter(a => !isFunded(a));
const scopeName = () => account(S.prefs.acct)?.name || 'All real money';
const scoped = () => { if (S.prefs.acct) return tradesAll().filter(t => t.acct === S.prefs.acct); const ids = new Set(realAccts().map(a => a.id)); return tradesAll().filter(t => ids.has(t.acct)); };
// "All real money" needs an account of your own. Without one, the first account is shown.
function fixAcct() {
  if (S.prefs.acct && !account(S.prefs.acct)) S.prefs.acct = 0;
  if (!S.prefs.acct && !realAccts().length && accts().length) S.prefs.acct = accts()[0].id;
}
const closedScoped = () => scoped().filter(t => !isOpen(t));
const openScoped = () => scoped().filter(isOpen);
const byDate = (a, b) => cdate(a) !== cdate(b) ? (cdate(a) < cdate(b) ? -1 : 1) : a.id - b.id;
const inRange = ts => S.prefs.range > 0 ? ts.filter(t => cdate(t) >= daysAgo(S.prefs.range)) : ts;
const holdMin = t => { if (!t.time || !t.xtime || !t.xdate) return null; const a = new Date(t.date + 'T' + t.time), b = new Date(t.xdate + 'T' + t.xtime); return isNaN(a) || isNaN(b) ? null : Math.max(0, (b - a) / 60000); };
function session(t) {
  if (!t.time) return '';
  const d = new Date(t.date + 'T' + t.time); if (isNaN(d)) return '';
  const u = d.getUTCHours();
  return u < 7 ? 'Asia' : u < 12 ? 'London' : u < 16 ? 'London–NY overlap' : u < 21 ? 'New York' : 'Asia';
}

function events(id) {
  const out = [];
  for (const t of tradesAll()) {
    if (t.acct !== id) continue;
    let booked = 0;
    for (const p of partials(t)) { const v = partPnl(t, p); booked += v; out.push({ day: p.date || t.date, v, id: t.id, time: p.time || '' }); }
    if (!isOpen(t)) out.push({ day: cdate(t), v: pnlRaw(t) - booked, id: t.id, time: t.xtime || t.time || '' });
  }
  return out.sort((a, b) => a.day !== b.day ? (a.day < b.day ? -1 : 1) : a.id - b.id);
}
function bookedEvents(ts) {
  const out = [];
  for (const t of ts) {
    const c = account(t.acct)?.cur; let booked = 0;
    for (const p of partials(t)) { const v = partPnl(t, p); booked += v; out.push({ day: p.date || t.date, v: toView(v, c), t, partial: true }); }
    if (!isOpen(t)) out.push({ day: cdate(t), v: toView(pnlRaw(t) - booked, c), t, partial: false });
  }
  return out;
}
const bookedOpen = id => tradesAll().filter(t => t.acct === id && isOpen(t)).reduce((s, t) => s + partialPnl(t), 0);
const bookedView = () => openScoped().reduce((s, t) => s + toView(partialPnl(t), account(t.acct)?.cur), 0);
// A prop account starts again from its starting balance in each phase.
const equity = a => isFunded(a) ? fundState(a).eq : a.bal - paidBefore(a) + tradesAll().filter(t => t.acct === a.id && !isOpen(t)).reduce((s, t) => s + pnlRaw(t), 0) + bookedOpen(a.id);
const netNow = a => isFunded(a) ? fundState(a).net : tradesAll().filter(t => t.acct === a.id && !isOpen(t)).reduce((s, t) => s + pnlRaw(t), 0) + bookedOpen(a.id);
function eqBefore(t) {
  const a = account(t.acct); if (!a) return 0;
  const k = isFunded(a) ? stageIndex(a, t.date, t.time || '') : 0;
  const prior = events(t.acct).filter(x => x.id !== t.id && (x.day < t.date || (x.day === t.date && (t.id <= 0 || x.id < t.id))) && (!isFunded(a) || stageIndex(a, x.day, x.time) === k));
  const sum = prior.reduce((s, x) => s + x.v, 0);
  if (!isFunded(a)) return a.bal - paidBefore(a, t.date) + sum;
  const paid = (a.payouts || []).filter(p => p.date <= t.date && stageIndex(a, p.date, '') === k).reduce((s, p) => s + p.amt, 0);
  return a.bal + (k === stages(a).length - 1 ? (a.carry || 0) : 0) - paid + sum;
}
const riskPct = t => { const r = riskRaw(t), e = eqBefore(t); return r > 0 && e > 0 ? r / e * 100 : null; };
const baseBal = () => { const a = account(S.prefs.acct); return a ? a.bal : realAccts().reduce((s, x) => s + toView(x.bal, x.cur), 0); };
const paidView = () => { const a = account(S.prefs.acct); return a ? paidBefore(a) : realAccts().reduce((s, x) => s + toView(paidBefore(x), x.cur), 0); };
const viewBal = () => { const a = account(S.prefs.acct); return a ? equity(a) : realAccts().reduce((s, x) => s + toView(equity(x), x.cur), 0); };

function stats(ts) {
  const s = { n: ts.length, net: 0, wr: 0, pf: 0, avgR: 0, aw: 0, al: 0, dd: 0, bw: 0, bl: 0, exp: 0 };
  const p = ts.map(pnl), w = p.filter(v => v > 0), l = p.filter(v => v <= 0);
  const gw = w.reduce((a, b) => a + b, 0), gl = -l.reduce((a, b) => a + b, 0);
  const rs = ts.map(rmul).filter(v => v !== null);
  s.net = gw - gl; s.wr = ts.length ? w.length / ts.length * 100 : 0;
  s.pf = gl > 0 ? gw / gl : (gw > 0 ? Infinity : 0);
  s.avgR = rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : 0;
  s.aw = w.length ? gw / w.length : 0; s.al = l.length ? gl / l.length : 0;
  s.exp = ts.length ? s.net / ts.length : 0;
  let eq = 0, pk = 0, c = 0;
  for (const t of [...ts].sort(byDate)) {
    const v = pnl(t); eq += v; pk = Math.max(pk, eq); s.dd = Math.max(s.dd, pk - eq);
    if (v > 0) { c = c > 0 ? c + 1 : 1; s.bw = Math.max(s.bw, c); } else { c = c < 0 ? c - 1 : -1; s.bl = Math.max(s.bl, -c); }
  }
  return s;
}

// Account helpers
const OLD_PHASE = { Challenge: 'Step 1', Verification: 'Step 2' };
const phaseKey = p => OLD_PHASE[p] || p || 'Step 1';
const phaseText = p => String(p || '').replace('Step ', 'Phase ');
const phaseList = a => [...Array(Math.max(0, a.steps ?? 2)).keys()].map(i => 'Step ' + (i + 1)).concat(['Funded']);
function stepTarget(a) {
  const pl = phaseList(a), i = pl.indexOf(phaseKey(a.phase)), steps = a.steps ?? 2;
  if (i < 0 || i >= steps) return 0;
  const tg = a.stepTargets ?? (steps === 2 ? [a.target > 0 ? a.target : 8, 5] : ({ 0: [], 1: [10], 2: [8, 5], 3: [6, 6, 6] })[steps] || []);
  return tg[i] ?? 0;
}
const phaseName = a => phaseText(phaseKey(a.phase));
function subtitle(a) {
  if (!isFunded(a)) return !a.plat || a.plat === 'Other' || a.plat === a.name ? 'Real money' : a.plat + ' · real money';
  const steps = a.steps ?? 2;
  return (a.plan || (steps > 0 ? steps + '-Step' : 'Instant')) + ' · ' + (phaseKey(a.phase) === 'Funded' && a.lvl ? `Funded, ${a.lvl} risk` : phaseName(a));
}
// Every phase this account has been in, oldest first, the one it is in now last.
function stages(a) {
  const hist = a.hist || [], out = hist.map(h => ({ phase: phaseKey(h.phase), result: h.result, start: h.start || '0000', startT: h.startT || '' }));
  out.push({ phase: phaseKey(a.phase), result: '', start: a.phaseStart || (hist.length ? hist[hist.length - 1].end : '0000'), startT: a.phaseStartT || '' });
  return out;
}
function stageIndex(a, day, time) {
  let k = 0;
  stages(a).forEach((x, i) => { if (x.start < day || (x.start === day && (!x.startT || time >= x.startT))) k = i; });
  return k;
}
function inPhase(a, day, time = '') {
  const hist = a.hist || [];
  if (!a.phaseStart && !hist.length) return true;
  const from = a.phaseStart || hist[hist.length - 1].end || '0000';
  return from < day || (from === day && (!a.phaseStartT || time >= a.phaseStartT));
}
function stageAt(a, day, time = '') {
  if (!a || !isFunded(a)) return '';
  const x = stages(a)[stageIndex(a, day, time)];
  return phaseText(x.phase) + (x.result === 'Failed' ? ' · failed try' : '');
}
// Where a prop account stands in the phase it is in now. Payouts lower the balance but aren't losses.
function fundState(a) {
  const f = { B: a.bal }, carry = a.carry || 0;
  const ev = events(a.id).filter(e => inPhase(a, e.day, e.time));
  f.net = carry + ev.reduce((s, e) => s + e.v, 0);
  f.maxL = a.bal * (a.maxdd || 0) / 100; f.dayL = a.bal * (a.daily || 0) / 100; f.tgt = a.bal * stepTarget(a) / 100;
  const line = ev.map(e => [e.day, e.v]).concat((a.payouts || []).filter(p => inPhase(a, p.date, '99')).map(p => [p.date, -p.amt])).sort((x, y) => x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0);
  let eq = a.bal + carry, peak = Math.max(a.bal, eq);
  for (const [, v] of line) { eq += v; peak = Math.max(peak, eq); }
  f.eq = eq; f.peak = peak;
  f.floor = a.ddType === 'trailing' ? Math.min(peak - f.maxL, a.bal) : a.bal - f.maxL;
  f.room = f.maxL > 0 ? eq - f.floor : null;
  const td = today();
  f.tdy = ev.filter(e => e.day === td).reduce((s, e) => s + e.v, 0);
  f.days = new Set(ev.map(e => e.day)).size;
  f.byDay = {}; for (const e of ev) f.byDay[e.day] = (f.byDay[e.day] || 0) + e.v;
  f.best = Math.max(0, ...Object.values(f.byDay), 0);
  const need = a.profDayPct > 0 ? a.bal * a.profDayPct / 100 : 0.005;
  f.profDays = Object.values(f.byDay).filter(v => v >= need).length;
  return f;
}
// What a prop account can still lose before it breaks a rule: today's limit or the overall one, whichever is closer.
function canLose(a, f = fundState(a)) {
  const day = f.dayL > 0 ? f.dayL + f.tdy : null;
  if (day !== null && day <= (f.room ?? Infinity)) return { left: Math.max(0, day), cap: f.dayL, today: true };
  if (f.room !== null) return { left: Math.max(0, f.room), cap: f.maxL, today: day !== null };
  return null;
}
function guards(one) {
  const out = [], td = today();
  const list = one ? [one] : account(S.prefs.acct) ? [account(S.prefs.acct)] : realAccts();
  const dailyStop = S.D.rules?.dailyStop ?? 2;
  for (const a of list) {
    const lim = isFunded(a) && a.daily > 0 ? a.daily : dailyStop;
    if (lim <= 0) continue;
    const loss = -events(a.id).filter(e => e.day === td && (!isFunded(a) || inPhase(a, e.day, e.time))).reduce((s, e) => s + e.v, 0), cap = a.bal * lim / 100;
    if (cap <= 0) continue;
    if (loss >= cap) out.push({ red: true, text: `Daily loss limit hit on ${a.name} (${cash(-loss, a.cur)}, limit ${fnum(lim)}%). Stop trading this account today.` });
    else if (loss >= cap * 0.8) out.push({ red: false, text: `${a.name} is close to its daily loss limit: ${cash(cap - loss, a.cur, false)} left today.` });
  }
  return out;
}

// ---------- pairs and sizes (mirrors Engine.swift) ----------
const CRYPTO = new Set(['BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'BCH', 'ADA', 'DOGE', 'LTC', 'AVAX', 'DOT', 'LINK', 'TRX', 'TON', 'SUI', 'PEPE', 'SHIB']);
const CPIP = { BTC: 1, ETH: 1, BNB: 1, BCH: 1, SOL: 0.01, XRP: 0.0001 }, CSTOP = { BTC: 250, ETH: 15, BNB: 5, BCH: 5, SOL: 100, XRP: 200 };
function coin(sym) {
  let b = cleanSym(sym);
  for (const p of ['BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'BCH']) if (b.startsWith(p)) return p;
  for (const x of ['USDT', 'USDC', 'BUSD', 'USD', 'PERP']) if (b.endsWith(x) && b.length > x.length) { b = b.slice(0, -x.length); break; }
  return b.split('.')[0];
}
function usualPip(sym, mkt) {
  const s = cleanSym(sym);
  if (mkt === 'Crypto') return CPIP[coin(s)] ?? 0.01;
  if (mkt === 'CSE' || mkt === 'Stocks') return 0.1;
  if (mkt === 'Indices') return 1;
  if (s.includes('JPY')) return 0.01;
  if (s.includes('XAU') || s.startsWith('GOLD')) return 0.1;
  if (s.includes('XAG') || mkt === 'Commodities') return 0.01;
  return 0.0001;
}
function usualStop(sym, mkt) {
  const s = cleanSym(sym);
  if (mkt === 'Crypto') return CSTOP[coin(s)] ?? 100;
  if (mkt === 'CSE' || mkt === 'Stocks') return 10;
  if (mkt === 'Commodities') return 30;
  if (mkt === 'Indices') return s.includes('500') ? 10 : s.includes('30') ? 100 : 50;
  return 25;
}
const pipUnit = mkt => ['Crypto', 'Indices', 'CSE', 'Stocks'].includes(mkt) ? 'points' : 'pips';
// Everything about a pair: your own list first, sensible defaults otherwise.
function spec(sym, market) {
  const s = cleanSym(sym), si = symInfo(s), mkt = market || si?.mkt || guessMkt(s);
  const cs = L.lotMarkets.has(mkt) ? (si?.cs || (s.includes('XAU') ? 100 : s.includes('XAG') ? 5000 : mkt === 'Forex' ? 100000 : 1)) : 1;
  return { sym: s, mkt, cs, pip: si?.pip ?? usualPip(s, mkt), stop: si?.stop ?? usualStop(s, mkt), unit: pipUnit(mkt) };
}
const perUSD = c => { const r = (S.D.rates || {})[c]; return r > 0 ? r : ({ JPY: 150, GBP: 0.77, CAD: 1.37, CHF: 0.88, AUD: 1.52, NZD: 1.66, EUR: 0.92, LKR: 300 })[c] ?? 1; };
// Money for 1 pip with a size of 1, in the account's own currency.
function pipMoney(p, a) {
  if (p.mkt === 'CSE' || p.mkt === 'Stocks') return p.pip;
  let quote = 'USD';
  if (p.mkt === 'Forex' && p.sym.length >= 6) { const q = p.sym.slice(3, 6); if (['JPY', 'GBP', 'CAD', 'CHF', 'AUD', 'NZD', 'EUR'].includes(q)) quote = q; }
  return p.pip * p.cs / perUSD(quote) * perUSD(a?.cur || 'USD');
}
const riskBase = a => { if (isFunded(a)) return a.bal; const e = equity(a); return e > 0 ? e : a.bal; };
const usesLots = (mkt, a) => L.lotMarkets.has(mkt) || (a ? isFunded(a) : false);
function roundSize(q, p, a) {
  if (!isFinite(q) || q <= 0) return 0;
  if (p.mkt === 'CSE' || p.mkt === 'Stocks') return Math.max(1, Math.floor(q + 1e-9));
  if (usesLots(p.mkt, a)) { const step = symInfo(p.sym)?.step > 0 ? symInfo(p.sym).step : 0.01; return Math.max(step, rq(Math.floor(q / step + 1e-6) * step)); }
  const k = Math.pow(10, 3 - Math.floor(Math.log10(q)));
  return rq(Math.floor(q * k + 1e-6) / k);
}
const usualRisk = () => S.D.risk ?? 0.5;
// The size for your usual risk, or for the stop and risk you give.
function sizeUp(sym, a, stop, riskPct, base) {
  const p = spec(sym), pips = stop ?? p.stop, one = pips * pipMoney(p, a);
  if (!(one > 0)) return { lot: 0, pips, risk: 0 };
  const lot = roundSize((base ?? riskBase(a)) * (riskPct ?? usualRisk()) / 100 / one, p, a);
  return { lot, pips, risk: Math.round(lot * one * 100) / 100 };
}
const riskFor = (sym, a, lot, stop) => Math.round(lot * stop * pipMoney(spec(sym), a) * 100) / 100;
function sizeText(q, sym, mkt, a) {
  if (mkt === 'CSE' || mkt === 'Stocks') return fnum(q, 0) + ' share' + (q === 1 ? '' : 's');
  return usesLots(mkt, a) ? flot(q) + ' lot' : fnum(q, 6) + ' ' + coin(sym);
}
const tradeSize = (t, left) => sizeText(left ? remQ(t) : (t.qty || 0), t.sym, t.mkt, account(t.acct));
// Your pairs, the ones you trade most first.
function pairsByUse() {
  const n = {}; for (const t of tradesAll().slice(-150)) { const k = cleanSym(t.sym); n[k] = (n[k] || 0) + 1; }
  return syms().map((x, i) => [x.sym, n[x.sym] || 0, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
}
function nextTradeId() {
  const ids = tradesAll().map(t => t.id).concat(S.D.deleted || []);
  return Math.max(Math.floor(nowSec()), ...ids, 0) + 1;
}
function guessMkt(sym) {
  const si = symInfo(sym); if (si) return si.mkt;
  const u = cleanSym(sym);
  if (/^(XAU|XAG|GOLD)/.test(u)) return 'Forex';
  if (/(USDT|USDC)$/.test(u) || CRYPTO.has(coin(u))) return 'Crypto';
  if (/OIL|BRENT|WTI|GAS/.test(u)) return 'Commodities';
  if (/\.[NX]/.test(u)) return 'CSE';
  if (/\d/.test(u)) return 'Indices';
  return u.length === 6 ? 'Forex' : 'Crypto';
}

// ---------- money maths (mirrors Money.swift) ----------
const M = () => S.D.money || (S.D.money = { v: 2, income: 0, salaryAcct: '', accts: [], budgets: [], funds: [], subs: [], tx: [] });
function mStats(ym) {
  const s = { ts: (M().tx || []).filter(t => String(t.date).startsWith(ym)), income: 0, spent: 0, saved: 0, byCat: {} };
  for (const t of s.ts) {
    if (t.type === 'income') s.income += t.amt;
    else if (t.type === 'expense') { s.spent += t.amt; s.byCat[t.cat] = (s.byCat[t.cat] || 0) + t.amt; }
    else if (t.type === 'save') s.saved += t.amt;
  }
  s.left = s.income - s.spent - s.saved;
  return s;
}
const fundBal = name => (M().tx || []).filter(t => t.fund === name).reduce((s, t) => s + (t.type === 'save' ? t.amt : -t.amt), 0);
function acctBal(id, upto) {
  let b = (M().accts || []).find(a => a.id === id)?.bal || 0;
  for (const t of M().tx || []) {
    if (upto && t.date > upto) continue;
    if (t.type === 'income' && t.acct === id) b += t.amt;
    else if ((t.type === 'expense' || t.type === 'use') && t.acct === id) b -= t.amt;
    else if (t.type === 'transfer') { if (t.from === id) b -= t.amt; if (t.to === id) b += t.amt; }
  }
  return b;
}
const mAcct = id => (M().accts || []).find(a => a.id === id);

// ---------- Google Drive ----------
const DRIVE = 'https://www.googleapis.com/';
let tokenClient = null, tokenWaiters = [];

function initGoogle() {
  const id = (window.CANDLEBOOK || {}).clientId || '';
  if (!id || id.includes('PASTE') || !window.google?.accounts?.oauth2) return false;
  tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: id,
    scope: 'https://www.googleapis.com/auth/drive.file',
    callback: r => {
      const w = tokenWaiters; tokenWaiters = [];
      if (r.error) { w.forEach(x => x.reject(new Error(r.error === 'access_denied' ? 'Google sign-in was cancelled.' : 'Google sign-in failed: ' + r.error))); return; }
      S.token = r.access_token; S.tokenExp = Date.now() + (r.expires_in - 60) * 1000;
      try { localStorage.setItem('cb.tok', JSON.stringify([S.token, S.tokenExp])); localStorage.setItem('cb.signed', '1'); } catch { }
      w.forEach(x => x.resolve(S.token));
    },
    error_callback: e => { const w = tokenWaiters; tokenWaiters = []; w.forEach(x => x.reject(new Error(e.type === 'popup_closed' ? 'The Google window was closed.' : 'Google sign-in could not open. Allow pop-ups for this page.'))); }
  });
  try { const [t, e] = JSON.parse(localStorage.getItem('cb.tok') || '[]'); if (t && e > Date.now()) { S.token = t; S.tokenExp = e; } } catch { }
  return true;
}
const tokenOK = () => !!S.token && S.tokenExp > Date.now();
// Google sign-in windows can only open from a click, so outside a click we ask for one with a small banner.
function getToken(interactive) {
  if (tokenOK()) return Promise.resolve(S.token);
  if (!interactive) { showReconnect(true); const e = new Error('Your Google session ended. Click Reconnect (one click, no password).'); e.code = 'auth'; return Promise.reject(e); }
  return new Promise((resolve, reject) => {
    tokenWaiters.push({ resolve, reject });
    if (tokenWaiters.length === 1) tokenClient.requestAccessToken({ prompt: interactive && !localStorage.getItem('cb.signed') ? 'consent' : '' });
  });
}
async function api(method, path, { query, body, headers, as = 'json', retry = true } = {}) {
  const t = await getToken(false);
  const url = DRIVE + path + (query ? '?' + new URLSearchParams(query) : '');
  const r = await fetch(url, { method, body, headers: Object.assign({ Authorization: 'Bearer ' + t }, headers || {}) });
  if (r.status === 401) { S.token = null; S.tokenExp = 0; if (retry) return api(method, path, { query, body, headers, as, retry: false }); }
  if (!r.ok) {
    let msg = ''; try { msg = (await r.json()).error?.message || ''; } catch { }
    const e = new Error('Google Drive error ' + r.status + (msg ? ': ' + msg : '')); e.code = r.status; throw e;
  }
  if (as === 'none' || r.status === 204) return null;
  return as === 'blob' ? r.blob() : as === 'text' ? r.text() : r.json();
}
async function findFile(q) {
  const r = await api('GET', 'drive/v3/files', { query: { q, fields: 'files(id,name,modifiedTime)', spaces: 'drive', pageSize: '10' } });
  return r.files?.[0] || null;
}
async function upload(meta, blob, mime, fileId) {
  const b = 'cb' + Math.random().toString(36).slice(2);
  const body = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`, JSON.stringify(meta), `\r\n--${b}\r\nContent-Type: ${mime}\r\n\r\n`, blob, `\r\n--${b}--\r\n`]);
  const r = await api(fileId ? 'PATCH' : 'POST', 'upload/drive/v3/files' + (fileId ? '/' + fileId : ''), { query: { uploadType: 'multipart', fields: 'id' }, body, headers: { 'Content-Type': 'multipart/related; boundary=' + b } });
  return r.id;
}
async function locate() {
  const f = await findFile("name='Candlebook' and mimeType='application/vnd.google-apps.folder' and trashed=false");
  if (!f) throw new Error("No Candlebook folder found in this Google Drive. Sync once from the iPhone app first, and sign in here with the same Google account.");
  S.folderId = f.id;
  const j = await findFile(`name='candlebook.json' and '${f.id}' in parents and trashed=false`);
  if (!j) throw new Error('The Candlebook folder has no candlebook.json yet. Sync once from the iPhone app first.');
  S.fileId = j.id;
}
async function fetchRemote() {
  if (!S.fileId) await locate();
  const txt = await api('GET', 'drive/v3/files/' + S.fileId, { query: { alt: 'media' }, as: 'text' });
  const d = JSON.parse(txt);
  if (!d || typeof d !== 'object' || !Array.isArray(d.trades)) throw new Error('candlebook.json looks damaged, so nothing was changed.');
  return d;
}

// Every change: read the newest copy from Drive, apply the change to it, write it back.
// So nothing your phone saved in the meantime is overwritten.
async function commit(label, change) {
  if (S.busy) { toast('Still saving the last change…'); return false; }
  S.busy = true; setSync('Saving…');
  try {
    const R = S.demo ? clone(S.D) : await fetchRemote();
    const res = await change(R);
    if (res === false) { setSync(); return false; }
    if (!S.demo) await upload({}, new Blob([JSON.stringify(R)], { type: 'application/json' }), 'application/json', S.fileId);
    S.D = R; S.lastSync = Date.now(); if (typeof autoBackup === 'function') autoBackup();
    setSync(); render(); toast(label + (S.demo ? ' (sample data, not saved)' : ' · saved to Drive'));
    return true;
  } catch (e) {
    setSync('error'); toast(e.message, true); return false;
  } finally { S.busy = false; }
}
async function refresh(quiet) {
  if (S.demo) { if (!quiet) toast('Sample data. Add your client ID in config.js to connect.'); return; }
  if (S.busy) return;
  S.busy = true; setSync('Syncing…');
  try { S.D = await fetchRemote(); S.lastSync = Date.now(); setSync(); render(); if (!quiet) toast('Up to date with Drive'); }
  catch (e) { setSync('error'); if (!(quiet && e.code === 'auth')) toast(e.message, true); }
  finally { S.busy = false; }
}

// Pictures: load from Drive by the phone's picture id.
const picJobs = {};
async function picURL(pid) {
  if (S.pics[pid]) return S.pics[pid];
  if (S.demo) return String(pid).startsWith('DEMO') ? (S.pics[pid] = demoPic(pid)) : null;
  const fid = (S.D.driveMap || {})[pid];
  if (!fid || !tokenOK()) return null;
  return picJobs[pid] = picJobs[pid] || api('GET', 'drive/v3/files/' + fid, { query: { alt: 'media' }, as: 'blob' })
    .then(b => (S.pics[pid] = URL.createObjectURL(b))).catch(() => null).finally(() => { delete picJobs[pid]; });
}
// Shrink like the phone does (longest side 1600, JPEG 80%), then upload. Returns [pictureId, driveFileId].
async function addPicture(file, maxSide = 1600) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, maxSide / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
  const pid = uuid();
  S.pics[pid] = URL.createObjectURL(blob);
  if (S.demo) return [pid, null];
  if (!S.folderId) await locate();
  const fid = await upload({ name: pid + '.jpg', parents: [S.folderId] }, blob, 'image/jpeg');
  return [pid, fid];
}

function showReconnect(on) {
  const b = document.getElementById('reconnect'); if (b) b.hidden = !on;
}
async function reconnect() {
  try { await getToken(true); showReconnect(false); await refresh(true); toast('Reconnected'); }
  catch (e) { toast(e.message, true); }
}
