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
const lkr = (v, sign = false) => (v < 0 ? '-' : (sign && v > 0 ? '+' : '')) + 'Rs ' + Math.round(Math.abs(v || 0)).toLocaleString('en-US');
const fnum = (v, d = 2) => (v ?? 0).toLocaleString('en-US', { maximumFractionDigits: d });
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
function gross(t) {
  let m = partials(t).reduce((a, p) => a + p.q * (p.px - t.en), 0);
  if (!isOpen(t)) m += remQ(t) * (t.ex - t.en);
  return sg(t) * m * csz(t) * conv(t);
}
const pnlRaw = t => (t.ovr !== undefined && t.ovr !== null && !isOpen(t)) ? t.ovr : gross(t) - (t.fee || 0) - (t.fund || 0);
const partPnl = (t, p) => sg(t) * p.q * (p.px - t.en) * csz(t) * conv(t);
const partialPnl = t => partials(t).reduce((a, p) => a + partPnl(t, p), 0);
const riskRaw = t => t.sl ? Math.abs(t.en - t.sl) * (t.qty || 0) * csz(t) * conv(t) : 0;
const rmul = t => { const r = riskRaw(t); return r > 0 && !isOpen(t) ? pnlRaw(t) / r : null; };
const paidBefore = (a, date) => (a.payouts || []).filter(p => !date || p.date <= date).reduce((s, p) => s + p.amt, 0);
const rate = c => (S.D.rates || {})[c] ?? 1;
const viewCur = () => { const a = account(S.prefs.acct); return a ? a.cur : (S.D.cur || 'USD'); };
const toView = (v, c) => S.prefs.acct ? v : v * rate(S.D.cur || 'USD') / rate(c || 'USD');
const pnl = t => toView(pnlRaw(t), account(t.acct)?.cur);
const scoped = () => S.prefs.acct ? tradesAll().filter(t => t.acct === S.prefs.acct) : tradesAll();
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
    for (const p of partials(t)) { const v = partPnl(t, p); booked += v; out.push({ day: p.date || t.date, v, id: t.id }); }
    if (!isOpen(t)) out.push({ day: cdate(t), v: pnlRaw(t) - booked, id: t.id });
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
const equity = a => a.bal - paidBefore(a) + tradesAll().filter(t => t.acct === a.id && !isOpen(t)).reduce((s, t) => s + pnlRaw(t), 0) + bookedOpen(a.id);
function eqBefore(t) {
  const a = account(t.acct); if (!a) return 0;
  const prior = events(t.acct).filter(x => x.id !== t.id && (x.day < t.date || (x.day === t.date && (t.id <= 0 || x.id < t.id))));
  return a.bal - paidBefore(a, t.date) + prior.reduce((s, x) => s + x.v, 0);
}
const riskPct = t => { const r = riskRaw(t), e = eqBefore(t); return r > 0 && e > 0 ? r / e * 100 : null; };
const baseBal = () => { const a = account(S.prefs.acct); return a ? a.bal : accts().reduce((s, x) => s + toView(x.bal, x.cur), 0); };
const paidView = () => { const a = account(S.prefs.acct); return a ? paidBefore(a) : accts().reduce((s, x) => s + toView(paidBefore(x), x.cur), 0); };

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
const phaseList = a => [...Array(Math.max(0, a.steps ?? 2)).keys()].map(i => 'Step ' + (i + 1)).concat(['Funded']);
function stepTarget(a) {
  const pl = phaseList(a), i = pl.indexOf(a.phase || 'Step 1'), steps = a.steps ?? 2;
  if (i < 0 || i >= steps) return 0;
  const tg = a.stepTargets ?? (steps === 2 ? [a.target > 0 ? a.target : 8, 5] : ({ 0: [], 1: [10], 2: [8, 5], 3: [6, 6, 6] })[steps] || []);
  return tg[i] ?? 0;
}
const stepLabel = a => a.phase === 'Funded' ? 'Funded' : (a.phase || 'Step 1') + ' of ' + (a.steps ?? 2);
const isFunded = a => a.type === 'Funded';
function stageAt(a, day) {
  if (!isFunded(a)) return '';
  const hist = a.hist || [], ps = a.phaseStart || (hist.length ? hist[hist.length - 1].end : '0000');
  let cur = hist.length ? [hist[0].phase, hist[0].result] : [a.phase, ''];
  for (const h of hist) if ((h.start || '0000') <= day) cur = [h.phase, h.result];
  if (!hist.length || ps <= day) cur = [a.phase, ''];
  return cur[1] === 'Failed' ? cur[0] + ' · failed try' : cur[0];
}
function fundState(a) {
  const f = { B: a.bal };
  const since = a.phaseStart || '0000';
  const ev = events(a.id).filter(e => e.day >= since);
  f.net = ev.reduce((s, e) => s + e.v, 0);
  f.maxL = a.bal * (a.maxdd || 0) / 100; f.dayL = a.bal * (a.daily || 0) / 100; f.tgt = a.bal * stepTarget(a) / 100;
  let eq = a.bal, peak = a.bal;
  for (const e of ev) { eq += e.v; peak = Math.max(peak, eq); }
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
function guards() {
  const out = [], td = today();
  const list = account(S.prefs.acct) ? [account(S.prefs.acct)] : accts();
  const dailyStop = S.D.rules?.dailyStop ?? 2;
  for (const a of list) {
    const lim = isFunded(a) && a.daily > 0 ? a.daily : dailyStop;
    if (lim <= 0) continue;
    const loss = -events(a.id).filter(e => e.day === td).reduce((s, e) => s + e.v, 0), cap = a.bal * lim / 100;
    if (cap <= 0) continue;
    if (loss >= cap) out.push({ red: true, text: `Daily loss limit hit on ${a.name} (${money(-loss, a.cur)}, limit ${fnum(lim)}%). Stop trading this account today.` });
    else if (loss >= cap * 0.8) out.push({ red: false, text: `${a.name} is close to its daily loss limit: ${money(cap - loss, a.cur, false)} left today.` });
  }
  return out;
}
function nextTradeId() {
  const ids = tradesAll().map(t => t.id).concat(S.D.deleted || []);
  return Math.max(Math.floor(nowSec()), ...ids, 0) + 1;
}
function guessMkt(sym) {
  const si = symInfo(sym); if (si) return si.mkt;
  const u = cleanSym(sym);
  if (/(USDT|USDC|BTC|ETH)$/.test(u)) return 'Crypto';
  if (/^(XAU|XAG)/.test(u)) return 'Forex';
  if (/^[A-Z]{6}$/.test(u)) return 'Forex';
  if (/(100|500|30|40|225)$/.test(u)) return 'Indices';
  return 'Crypto';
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
async function picURL(pid) {
  if (S.pics[pid]) return S.pics[pid];
  if (S.demo) return null;
  const fid = (S.D.driveMap || {})[pid];
  if (!fid) return null;
  try { const b = await api('GET', 'drive/v3/files/' + fid, { query: { alt: 'media' }, as: 'blob' }); return (S.pics[pid] = URL.createObjectURL(b)); }
  catch { return null; }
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
