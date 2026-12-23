// Candlebook for PC: screens. The same look, pages and words as the iPhone app.
'use strict';

// ---------- icons ----------
const P = {
  home: 'M4 10.8 12 4l8 6.8V19a1.5 1.5 0 0 1-1.5 1.5H15V15H9v5.5H5.5A1.5 1.5 0 0 1 4 19z',
  list: 'M9.500 6.500H20M9.500 12H20M9.500 17.500H20M4.400 6.500h.8M4.400 12h.8M4.400 17.500h.8',
  cal: 'M5.500 5.500h13A1.500 1.500 0 0 1 20 7v11.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500V7a1.500 1.500 0 0 1 1.500-1.500zM4 10h16M8.500 3.500v4M15.500 3.500v4',
  bars: 'M4.500 13.500H8V20H4.500zM10.250 9h3.500v11h-3.500zM16 4h3.500v16H16z',
  photo: 'M5.500 5h13A1.500 1.500 0 0 1 20 6.500v11a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500v-11A1.500 1.500 0 0 1 5.500 5zM4.500 17l4.700-4.900 3.700 3.700 2.300-2.200 4.300 4M15.400 9.200h.1',
  pm: 'M4.500 7.500h6M7.500 4.500v6M13.500 16.500h6M18 5 6 19',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 7.800V12l2.800 1.800',
  pie: 'M11 5.200a7.800 7.800 0 1 0 7.800 7.800H11zM14.500 3.500a7 7 0 0 1 6 6h-6z',
  plan: 'M4 7h7.500M16.500 7H20M4 12h2.500M11.500 12H20M4 17h8.500M17.500 17H20M14 4.600a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 0 0 0-4.800zM9 9.600a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 0 0 0-4.800zM15 14.600a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 0 0 0-4.800z',
  rows: 'M5.500 5h13A1.500 1.500 0 0 1 20 6.500v11a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500v-11A1.500 1.500 0 0 1 5.500 5zM11 9.300h5.500M11 12h5.500M11 14.700h5.500M7.500 9.300h.2M7.500 12h.2M7.500 14.700h.2',
  acct: 'M4 8.500h16v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500zM8.500 8.500v-2A1.500 1.500 0 0 1 10 5h4a1.500 1.500 0 0 1 1.500 1.500v2M4 13h16',
  cloud: 'M7.500 18.500a4.500 4.500 0 0 1-.6-8.960A5.500 5.500 0 0 1 17.500 10.600a4 4 0 0 1-.5 7.900zM9.500 14l2 2 3.500-3.800',
  gear: 'M4 7.500h8.500M17.500 7.500H20M4 16.500h2.500M11.500 16.500H20M15 5a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM9 14a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M6.500 6.500l11 11M17.500 6.500l-11 11', check: 'M5 12.500l4.500 4.500L19 7.500',
  cdown: 'M6.500 9.500l5.500 5.500 5.500-5.500', cright: 'M9.500 6.500l5.500 5.500-5.500 5.500', cleft: 'M14.500 6.500L9 12l5.500 5.500',
  upr: 'M7 17L17 7M8.500 7H17v8.500', dnr: 'M7 7l10 10M17 8.500V17H8.500',
  search: 'M11 4.500a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM16 16l4 4',
  phone: 'M8 3.500h8A1.500 1.500 0 0 1 17.500 5v14a1.500 1.500 0 0 1-1.500 1.500H8A1.500 1.500 0 0 1 6.500 19V5A1.500 1.500 0 0 1 8 3.500zM11 17.500h2',
  folder: 'M4 7.500A1.500 1.500 0 0 1 5.500 6h4l2 2h7A1.500 1.500 0 0 1 20 9.500v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500z',
  save: 'M12 4.500V15M8 11l4 4 4-4M5.500 14v4A1.500 1.500 0 0 0 7 19.500h10a1.500 1.500 0 0 0 1.500-1.500v-4',
  drop: 'M12 3.500c3.500 4.500 5.500 7.200 5.500 10a5.500 5.500 0 0 1-11 0c0-2.800 2-5.500 5.500-10z',
  note: 'M3.500 7.500h17v9h-17zM12 9.800a2.200 2.200 0 1 0 0 4.400 2.200 2.200 0 0 0 0-4.400zM6.300 12h.01M17.700 12h.01',
  food: 'M7 4v6a2.500 2.500 0 0 0 5 0V4M9.500 4v16M16.500 20v-7M16.500 4c-2 1-2.500 3.500-2.500 6s1 3 2.500 3z',
  fuel: 'M5 20V6a1.500 1.500 0 0 1 1.500-1.500h6A1.500 1.500 0 0 1 14 6v14M4 20h11M7.500 8.500h4M14 11.500h1.500A1.500 1.500 0 0 1 17 13v3a1.500 1.500 0 0 0 3 0V9l-3-3',
  bolt: 'M13 3.500L5.500 13.500H12L11 20.500l7.500-10H12z',
  fun: 'M4 8.500A1.500 1.500 0 0 1 5.500 7h13A1.500 1.500 0 0 1 20 8.500v2a1.800 1.800 0 0 0 0 3.500v2a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 16v-2a1.800 1.800 0 0 0 0-3.500zM14 7v10.500',
  family: 'M9 11.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.500 19c.3-3 2.500-5 5.500-5s5.200 2 5.500 5M15.500 5.800a3 3 0 0 1 0 5.500M17 14.300c2 .6 3.300 2.300 3.500 4.700',
  other: 'M5.500 12h.01M12 12h.01M18.500 12h.01',
  trend: 'M4 17l5-5 3.500 3.500L20 8M14.500 8H20v5.500',
  wifi: 'M4 10a12 12 0 0 1 16 0M7 13.200a7.500 7.500 0 0 1 10 0M9.800 16.300a3.300 3.300 0 0 1 4.400 0M12 19h.01',
  bike: 'M6.500 18.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600zM17.500 18.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600zM6.500 15.200L9.500 9h5.500l2.500 6.200M9.500 9l3 6.200h-6M14 6h2',
  car: 'M5 16.500V12l1.800-4.500A1.500 1.500 0 0 1 8.200 6.500h7.600a1.500 1.500 0 0 1 1.400 1L19 12v4.500zM5 12h14M7 16.500v2M17 16.500v2M7.800 14.300h.01M16.200 14.300h.01',
  health: 'M9.500 4.500h5v5h5v5h-5v5h-5v-5h-5v-5h5z',
  bag: 'M6 8.500h12l1 11H5zM9 8.500V7a3 3 0 0 1 6 0v1.500',
  book: 'M12 7c-2-1.600-5-2.100-8-1.600V18c3-.5 6 0 8 1.600 2-1.600 5-2.100 8-1.600V5.400c-3-.5-6 0-8 1.600zM12 7v12.600',
  shield: 'M12 3.500l7 2.500v5.500c0 4.500-3 7.600-7 9-4-1.400-7-4.500-7-9V6z',
  bank: 'M4 9.500L12 5l8 4.500zM6.500 9.500V16M10.200 9.500V16M13.800 9.500V16M17.500 9.500V16M4.500 19h15',
  card: 'M4 6.500h16v11H4zM4 10.500h16M7 14.300h3',
  repeat: 'M5 11V9.500A2.500 2.500 0 0 1 7.500 7H18M15.500 4.500L18 7l-2.500 2.500M19 13v1.500a2.500 2.500 0 0 1-2.500 2.500H6M8.500 19.500L6 17l2.500-2.500',
  plane: 'M12 3.500c.9 0 1.500 1.200 1.500 2.500v4l6.500 4v2l-6.500-2v4l2 1.500V21L12 20l-3.500 1v-1.500l2-1.500v-4L4 16v-2l6.500-4V6c0-1.300.6-2.500 1.500-2.500z',
  gift: 'M4.500 9.500h15V13h-15zM6 13v6.500h12V13M12 9.500v10M12 9.500C9 9.500 7.500 8.500 7.500 7S9 4.800 10 5.800s2 3.700 2 3.700zM12 9.500c3 0 4.500-1 4.500-2.500S15 4.800 14 5.800s-2 3.700-2 3.700z',
  wallet: 'M4 7.200A2.200 2.200 0 0 1 6.200 5H16v3M4 7.200A1.800 1.800 0 0 0 5.800 8.800H18A2 2 0 0 1 20 10.800V17.500a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM15.800 14h.2',
  swap: 'M5 8.500h13M14.500 5L18 8.500 14.500 12M19 15.500H6M9.500 12L6 15.500 9.500 19'
};
const ico = (n, s = 22, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;

// A round icon: your own picture when there is one, otherwise letters on a colour.
function icon(s, bg, fg, label, pid) {
  const u = pid && S.pics[pid], n = label.startsWith('<') ? 1 : label.length, f = n >= 3 ? .27 : n === 2 ? .34 : .46;
  return `<span class="ic" style="--s:${s}px;${u ? `background:center/cover url(${u})` : `background:${bg};color:${fg};font-size:${(s * f).toFixed(1)}px`}"${pid && !u ? ` data-ic="${esc(pid)}"` : ''} aria-hidden="true">${u ? '' : label}</span>`;
}
const SYM = {
  BTC: ['#F7931A', '#fff', '₿'], ETH: ['#627EEA', '#fff', 'Ξ'], BNB: ['#F3BA2F', '#1a1a1a', 'BNB'], SOL: ['#14151a', '#14F195', 'SOL'], XRP: ['#23292F', '#fff', 'XRP'], BCH: ['#0AC18E', '#fff', 'BCH'],
  XAU: ['#D4AF37', '#3a2a00', 'Au'], XAG: ['#B8BCC4', '#1f2328', 'Ag'], EUR: ['#003399', '#FFCC00', '€'], GBP: ['#C8102E', '#fff', '£'], USDJPY: ['#BC002D', '#fff', '¥'], JPY: ['#BC002D', '#fff', '¥'],
  NAS100: ['#0E7C86', '#fff', 'NQ'], US500: ['#1f3a68', '#fff', '500'], BRENT: ['#1d1d1f', '#f5c242', 'oil'], UKOIL: ['#1d1d1f', '#f5c242', 'oil'], USOIL: ['#1d1d1f', '#f5c242', 'oil'], WTI: ['#1d1d1f', '#f5c242', 'oil']
};
const SYM_PRE = ['BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'BCH', 'XAU', 'XAG', 'EUR', 'GBP', 'NAS100', 'US500', 'BRENT', 'UKOIL', 'USOIL', 'WTI'];
function symBase(s) {
  const c = cleanSym(s); if (SYM[c]) return c;
  for (const p of SYM_PRE) if (c.startsWith(p)) return p;
  let b = c; for (const x of ['USDT', 'USDC', 'BUSD', 'USD', 'PERP']) if (b.endsWith(x) && b.length > x.length) { b = b.slice(0, -x.length); break; }
  return b.split('.')[0];
}
function symIcon(sym, s = 38) {
  const b = symBase(sym), k = SYM[b], pid = (S.D.icons || {})[b];
  if (k) return icon(s, k[0], k[1], k[2] === 'oil' ? ico('drop', Math.round(s * .5), 2.2) : k[2], pid);
  let h = 0; for (const ch of b) h = (h * 31 + ch.codePointAt(0)) % 360;
  return icon(s, `hsl(${h} 29% 42.6%)`, '#fff', esc(b.slice(0, 3)) || '•', pid);
}
const PLAT = { Binance: ['#F0B90B', '#1a1a1a', 'B'], MEXC: ['#1972F5', '#fff', 'M'], Bybit: ['#17181E', '#F7A600', 'By'], 'Prop firm': ['#7a3fd1', '#fff', 'P'], cTrader: ['#b3261e', '#fff', 'cT'], 'MT4/MT5': ['#3d4451', '#fff', 'MT'], 'CSE broker': ['#0b7a43', '#fff', 'C'] };
// Accounts from before version 2 have no firm. Risk levels only ever came from FundedHive.
const firmOf = a => isFunded(a) ? a.firm || (a.lvl || /hive/i.test(a.name) ? 'FundedHive' : '') : '';
function firmLook(name) {
  if (name === 'FundedHive') return ['#b45309', '#fff', 'FH'];
  const w = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean), all = ['#0b6bcb', '#5b3fd6', '#0f766e', '#9f1239', '#334155', '#15803d', '#7c2d12', '#0e7490'];
  let h = 7; for (const ch of name.toLowerCase()) h = (Math.imul(h, 31) + ch.codePointAt(0)) >>> 0;
  return [all[h % 8], '#fff', (w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '').slice(0, 2)).toUpperCase()];
}
function acctIcon(a, s = 38) {
  const f = firmOf(a), l = f ? firmLook(f) : PLAT[a.plat] || [isFunded(a) ? '#7a3fd1' : '#4b5563', '#fff', (String(a.name || '').trim()[0] || '•').toUpperCase()];
  return icon(s, l[0], l[1], esc(l[2]), a.icon);
}
const realIcon = (s = 38) => icon(s, '#127535', '#fff', ico('note', Math.round(s * .58), 2));
// Icons for spending, picked by the words in the name.
const MLOOK = [['food grocer eat meal lunch dinner restaurant coffee', 'food', '#c2410c'], ['fuel petrol diesel gas', 'fuel', '#7c3aed'], ['bill electric water power utilit', 'bolt', '#b45309'], ['fun movie game entertain outing', 'fun', '#0f766e'], ['family parent home kids amma thaththa', 'family', '#be185d'],
  ['salary income wage cash', 'note', '#127535'], ['trading', 'trend', '#0a5fe0'], ['phone mobile internet wifi dialog data', 'wifi', '#0369a1'], ['rent house land', 'home', '#4d7c0f'], ['bike motorbike bicycle', 'bike', '#6d28d9'], ['car vehicle transport bus taxi uber pickme', 'car', '#1d4ed8'],
  ['health medic doctor hospital pharmacy', 'health', '#b91c1c'], ['shop clothes dress', 'bag', '#a21caf'], ['study studies msc school course uni university education book', 'book', '#1e40af'], ['insurance', 'shield', '#0f766e'], ['invest stock cse crypto', 'pie', '#15803d'], ['fd deposit saving emergency bank', 'bank', '#475569'],
  ['loan credit card lease leasing', 'card', '#9f1239'], ['subscription netflix spotify youtube icloud', 'repeat', '#334155'], ['travel trip flight holiday', 'plane', '#0369a1'], ['gift birthday', 'gift', '#be185d'], ['wallet genie', 'wallet', '#7c3aed'], ['transfer moved', 'swap', '#475569'], ['other', 'other', '#475569']].map(([w, i, c]) => [w.split(' '), i, c]);
function moneyLook(name) {
  const words = String(name || '').toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  for (const [keys, i, c] of MLOOK) if (keys.some(k => words.some(w => w === k || (k.length >= 4 && w.startsWith(k))))) return [i, c];
  return null;
}
const initials = s => String(s).split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
function mColor(s) {
  if (!s || s === 'Other') return '#9aa0ad';
  const pal = ['#2453ff', '#0b7a43', '#e5484d', '#b06cff', '#f59e0b', '#0ea5a4', '#ec4899', '#64748b'];
  let h = 7; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0; return pal[h % pal.length];
}
function moneyIcon(name, s = 38) { const l = moneyLook(name); return l ? icon(s, l[1], '#fff', ico(l[0], Math.round(s * .56), 2)) : icon(s, mColor(name), '#fff', esc(initials(name))); }
// Your own pictures come from Drive after the page is drawn.
function loadIcons() {
  const by = {}; for (const el of document.querySelectorAll('[data-ic]')) (by[el.dataset.ic] = by[el.dataset.ic] || []).push(el);
  for (const pid of Object.keys(by)) picURL(pid).then(u => { if (u) for (const el of by[pid]) { el.textContent = ''; el.style.background = `center/cover url(${u})`; el.removeAttribute('data-ic'); } });
}

// ---------- pages and small parts ----------
const SPACES = [
  { name: 'Journal', c: '#3b6cff', items: [['home', 'Home', 'home'], ['trades', 'Trades', 'list'], ['calendar', 'Calendar', 'cal'], ['stats', 'Stats', 'bars'], ['gallery', 'Gallery', 'photo']] },
  { name: 'Money', c: '#14a35a', items: [['money', 'Overview', 'pie'], ['moneyEntries', 'Entries', 'rows'], ['moneyPlan', 'Plan', 'plan']] },
  { name: 'Lot size', c: '#8a5cf6', items: [['calc', 'Calculator', 'pm'], ['calcHist', 'History', 'clock']] },
  { name: 'More', c: '', items: [['accounts', 'Accounts', 'acct'], ['backup', 'Google Drive backup', 'cloud'], ['settings', 'Settings', 'gear']] }
];
const near = s => !s ? '' : s === today() ? 'Today' : s === daysAgo(1) ? 'Yesterday' : parseDay(s).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
const rs = v => Math.abs(v) < 0.05 ? 'Even' : fnum(v, 1) + 'R';
const sum = (l, f) => l.reduce((s, x) => s + f(x), 0);
const sec = (t, right = '', c = '') => `<div class="sec"><span>${t}</span>${right ? `<span class="num ${c}">${right}</span>` : ''}</div>`;
const listOf = rows => `<div class="list">${rows}</div>`;
const pb = (pct, color = 'var(--acc)', thin) => `<div class="pb ${thin ? 's' : ''}"><i style="width:${Math.max(0, Math.min(100, pct || 0)).toFixed(1)}%;background:${color}"></i></div>`;
const meter = (l, v, pct, color) => `<div class="meter"><div><span>${l}</span><b class="num">${v}</b></div>${pb(pct, color)}</div>`;
const ml = (l, v, c = '') => `<div class="ml"><span>${l}</span><b class="num ${c}">${v}</b></div>`;
const empty = (title, text) => `<div class="empty"><b>${esc(title)}</b>${esc(text)}</div>`;
const addTradeBtn = () => `<button class="btn" data-act="addTrade">${ico('plus', 20, 2.6)}New trade</button>`;
const head = (title, left = '', right = '') => `<header class="hd"><h1>${title}</h1>${left}<span class="grow"></span>${right}</header>`;
const chipBtn = (attr, v, n, on, inner = '') => `<button type="button" class="chip ${on ? 'on' : ''}" ${attr}="${esc(v)}" aria-pressed="${!!on}">${inner}${esc(n)}</button>`;
const dd = (id, first, list, cur, name = x => x) => `<select id="${id}" class="dd" aria-label="${first}"><option value="">${first}</option>${list.map(x => `<option value="${esc(x)}" ${x === cur ? 'selected' : ''}>${esc(name(x))}</option>`).join('')}</select>`;
const curOf = t => account(t.acct)?.cur || 'USD';

// Real money first. "All real money" adds up your own accounts, prop firm accounts are always shown one by one.
function acctOptions(sel, withAll = true) {
  const opt = a => `<option value="${a.id}" ${a.id === +sel ? 'selected' : ''}>${esc(a.name)}</option>`;
  const real = realAccts(), prop = accts().filter(isFunded);
  return (real.length ? `<optgroup label="Real money">${withAll ? `<option value="0" ${+sel === 0 ? 'selected' : ''}>All real money</option>` : ''}${real.map(opt).join('')}</optgroup>` : '')
    + (prop.length ? `<optgroup label="Prop firm accounts">${prop.map(opt).join('')}</optgroup>` : '');
}
// The account a page is about. Click it to pick another.
const acctPill = () => { const a = account(S.prefs.acct); return `<button class="pill" data-act="pickAcct" aria-label="Account: ${esc(scopeName())}. Choose another">${a ? acctIcon(a, 27) : realIcon(27)}<span>${esc(scopeName())}</span>${ico('cdown', 16, 2.6)}</button>`; };
const inMain = (v, c) => v * rate(S.D.cur || 'USD') / rate(c || 'USD');
function acctRow(a) {
  const n = netNow(a);
  return `${acctIcon(a)}<span class="tx"><b>${esc(a.name)}</b><small>${esc(subtitle(a))}</small></span><span class="vv num"><b>${cash(equity(a), a.cur, false)}</b><small class="${cls(n)}">${cash(n, a.cur)}</small></span>`;
}
function allRealRow() {
  const l = realAccts(), c = S.D.cur || 'USD', n = sum(l, a => inMain(netNow(a), a.cur));
  return `${realIcon()}<span class="tx"><b>All real money</b><small>${plural(l.length, 'account')} in ${esc(c)}</small></span><span class="vv num"><b>${cash(sum(l, a => inMain(equity(a), a.cur)), c, false)}</b><small class="${cls(n)}">${cash(n, c)}</small></span>`;
}
function acctLists() {
  const real = realAccts(), prop = accts().filter(isFunded), li = (id, inner) => `<button class="li ${S.prefs.acct === id ? 'on' : ''}" data-scope="${id}">${inner}</button>`;
  return (real.length ? sec('Real money') + listOf((real.length > 1 ? li(0, allRealRow()) : '') + real.map(a => li(a.id, acctRow(a))).join('')) : '')
    + (prop.length ? sec('Prop firm accounts') + listOf(prop.map(a => li(a.id, acctRow(a))).join('')) : '');
}
function pickAcct() { openDialog(`<div class="dt"><h2>Accounts</h2></div><div class="flat">${acctLists()}</div><div class="foot"><button class="btn soft" data-act="toAccounts">All accounts and rules</button></div>`); loadIcons(); }

// ---------- trades in a list ----------
function rowText(t) {
  const out = [side(t), tradeSize(t, isOpen(t))], a = account(t.acct);
  if (!S.prefs.acct && a && realAccts().length > 1) out.push(a.name);
  else if (a && isFunded(a) && (a.hist || []).length) out.push(stageAt(a, t.date, t.time || ''));
  return out.join(' · ');
}
// Prices when the trade has them, otherwise its stop in pips.
const priceText = t => noPrices(t) ? (stopPips(t) ? `${fnum(stopPips(t), 1)} ${pipUnit(t.mkt)} stop` : '') : plain(t.en) + (isOpen(t) || !(t.ex > 0) ? '' : ' → ' + plain(t.ex));
function tradeRow(t, wide) {
  const v = pnl(t), booked = isOpen(t) && partials(t).length > 0, r = rmul(t), c = viewCur();
  const right = isOpen(t) ? (booked ? 'Rest open' : t.time || near(t.date)) : r !== null ? rs(r) : t.xtime || '';
  return `<button class="li" data-trade="${t.id}">${symIcon(t.sym)}<span class="tx" ${wide ? 'style="flex:1.35"' : ''}><b>${esc(t.sym)}</b><small>${esc(rowText(t))}</small></span>
    ${wide ? `<span class="mid">${esc(t.setup || '')}</span><span class="mid num x">${priceText(t)}</span><span class="mid x">${(t.mis || []).length ? `<span class="loss">${esc(t.mis.join(', '))}</span>` : ''}</span>` : ''}
    <span class="vv num" ${wide ? 'style="min-width:104px"' : ''}><b class="${isOpen(t) && !booked ? 'blue' : cls(v)}">${isOpen(t) && !booked ? 'Open' : cash(v, c)}</b><small>${right}</small></span></button>`;
}
function openRow(t) {
  const pp = partialPnl(t);
  return `<div class="li"><button class="nm" data-trade="${t.id}">${symIcon(t.sym)}<span class="tx"><b>${esc(t.sym)}</b><small>${esc(rowText(t))}${partials(t).length ? ` · <span class="num ${cls(pp)}">${cash(pp, curOf(t))} so far</span>` : ''}</small></span></button><button class="btn soft rd blue" data-act="close" data-id="${t.id}" aria-label="Close ${esc(t.sym)}">Close</button></div>`;
}
const todayNet = a => sum(events(a.id).filter(e => e.day === today() && (!isFunded(a) || inPhase(a, e.day, e.time))), e => e.v);

// ---------- Journal: Home ----------
function viewHome() {
  if (!accts().length) return head('Home') + empty('No accounts yet', 'Add your first account in the iPhone app. It shows up here after a sync.');
  const open = openScoped().sort(byDate).reverse(), closed = closedScoped().sort(byDate).reverse();
  return head('Home', '', addTradeBtn()) + guards().map(g => `<div class="guard ${g.red ? 'red' : ''}">${esc(g.text)}</div>`).join('') + `<div class="cols">
    <div>${accountCard()}${open.length ? sec('Open now') + listOf(open.map(openRow).join('')) : ''}${closed.length ? `<div class="mt">${resultCard(130)}</div>` : ''}</div>
    <div>${closed.length ? `<div class="sec" style="margin-top:-6px"><span>Latest</span><button class="link" data-go="trades">See all</button></div>` + listOf(closed.slice(0, open.length ? 11 : 9).map(t => tradeRow(t)).join('')) : open.length ? '' : empty('No trades yet', 'Click New trade to add your first one.')}</div>
  </div>`;
}
// Balance, today, how far to the target and how much can still be lost.
function accountCard() {
  const a = account(S.prefs.acct), real = realAccts(), f = a && isFunded(a) ? fundState(a) : null, c = viewCur();
  const bal = f ? f.eq : viewBal(), tdy = a ? todayNet(a) : sum(real, x => toView(todayNet(x), x.cur)), net = f ? f.net : a ? netNow(a) : sum(real, x => toView(netNow(x), x.cur));
  return `<div class="card"><button class="who" data-act="pickAcct" aria-label="Choose another account">${a ? acctIcon(a, 40) : realIcon(40)}<span class="tx"><b>${esc(scopeName())}</b><small>${a ? esc(subtitle(a)) : `${plural(real.length, 'account')} in ${esc(c)}`}</small></span>${ico('cdown', 20, 2.3)}</button>
    <div class="bal num">${cash(bal, c, false)}</div><div class="subs"><span>Today <b class="num ${cls(tdy)}">${cash(tdy, c)}</b></span><span>${f ? 'This phase' : 'In all'} <b class="num ${cls(net)}">${cash(net, c)}</b></span></div>
    ${f ? fundBars(a, f) + `<button class="link" style="margin:8px 0 -8px -4px" data-go="accounts">All rules and phases ${ico('cright', 16, 2.6)}</button>` : ''}</div>`;
}
function fundBars(a, f) {
  const c = a.cur, l = canLose(a, f), left = Math.max(0, f.tgt - f.net);
  let out = f.tgt > 0 ? meter('Profit target', left > 0.004 ? cash(left, c, false) + ' to go' : 'Reached', Math.max(0, f.net / f.tgt * 100)) : '';
  if (l) out += meter(l.today ? 'You can still lose today' : 'You can still lose', cash(l.left, c, false), l.cap > 0 ? l.left / l.cap * 100 : 0, l.left < l.cap * .3 ? 'var(--loss)' : 'var(--good)');
  if (f.tgt > 0 && left <= 0.004) {
    const prof = Math.max(0, (a.profDays || 0) - f.profDays), days = Math.max(0, (a.minDays || 0) - f.days);
    out += `<p class="win" style="margin-top:12px;font-weight:600;font-size:15px">Target reached. ${prof ? plural(prof, 'more profitable day') + ' needed.' : days ? plural(days, 'more trading day') + ' needed.' : `Tap "${esc(phaseName(a))} passed" on your iPhone.`}</p>`;
  }
  return out;
}
const RANGES = [[7, 'Week', 'Last 7 days'], [30, 'Month', 'Last 30 days'], [90, '3 months', 'Last 3 months'], [0, 'All', 'All time']];
function resultCard(h) {
  const cl = inRange(closedScoped()), net = stats(cl).net;
  return `<div class="card"><div class="mute small">${(RANGES.find(r => r[0] === S.prefs.range) || RANGES[3])[2]}</div><div class="bal m num ${cls(net)}" style="margin-top:0">${cash(net, viewCur())}</div>
    ${cl.length > 1 ? `<svg id="eq" class="chart" height="${h}" role="img" aria-label="Profit over this time"></svg>` : '<p class="mute" style="padding:22px 0">No trades in this time.</p>'}
    <div class="seg">${RANGES.map(([v, n]) => `<button data-range="${v}" class="${S.prefs.range === v ? 'on' : ''}">${n}</button>`).join('')}</div></div>`;
}
function drawEquity() {
  const svg = $('eq'); if (!svg) return;
  let e = 0; const pts = [0, ...inRange(closedScoped()).sort(byDate).map(t => (e += pnl(t)))];
  const W = svg.clientWidth || 500, H = +svg.getAttribute('height'), mn = Math.min(...pts), mx = Math.max(...pts);
  const x = i => 3 + i * (W - 6) / (pts.length - 1), y = v => H - 7 - (v - mn) / ((mx - mn) || 1) * (H - 14);
  const d = pts.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<path d="${d} L${x(pts.length - 1)} ${H} L3 ${H}Z" fill="var(--tint)"/><path d="${d}" fill="none" stroke="var(--blue)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// ---------- Journal: Trades ----------
const TF = { q: '', sym: '', res: '', setup: '', stage: '', n: 80 };
function viewTrades() {
  const all = scoped(), ss = [...new Set(all.map(t => t.sym))].sort(), st = [...new Set(all.map(t => t.setup).filter(Boolean))].sort(), a = account(S.prefs.acct);
  const ph = a && isFunded(a) && (a.hist || []).length ? [...new Set(stages(a).map(x => phaseText(x.phase)))] : [];
  if (!ss.includes(TF.sym)) TF.sym = ''; if (!st.includes(TF.setup)) TF.setup = ''; if (!ph.includes(TF.stage)) TF.stage = '';
  return head('Trades', acctPill(), addTradeBtn()) + `<div class="bar onbg"><div class="chips" id="tres">${[['', 'All'], ['o', 'Open'], ['w', 'Wins'], ['l', 'Losses']].map(([v, n]) => chipBtn('data-res', v, n, TF.res === v)).join('')}</div>
    <label class="search">${ico('search', 20, 2.2)}<input id="tq" placeholder="Pair, setup, note, account" value="${esc(TF.q)}" aria-label="Search trades"></label>
    ${ph.length > 1 ? dd('tstg', 'All phases', ph, TF.stage) : ''}${dd('tsym', 'All pairs', ss, TF.sym)}${st.length ? dd('tset', 'All setups', st, TF.setup) : ''}</div><div id="tlist"></div>`;
}
function fillTrades() {
  const box = $('tlist'); if (!box) return;
  const q = TF.q.trim().toLowerCase();
  const ts = scoped().filter(t => (!q || [t.sym, side(t), t.setup, t.notes, t.mkt, t.prod, t.tf, account(t.acct)?.name, ...(t.tags || []), ...(t.mis || [])].join(' ').toLowerCase().includes(q))
    && (!TF.sym || t.sym === TF.sym) && (!TF.setup || t.setup === TF.setup) && (!TF.stage || stageAt(account(t.acct), t.date, t.time || '').startsWith(TF.stage))
    && (!TF.res || (TF.res === 'o' ? isOpen(t) : !isOpen(t) && (TF.res === 'w' ? pnlRaw(t) > 0 : pnlRaw(t) < 0)))).sort(byDate).reverse();
  const days = [];
  for (const t of ts.slice(0, TF.n)) {
    const k = cdate(t); if (!days.length || days[days.length - 1].k !== k) days.push({ k, l: [], v: 0, any: false });
    const g = days[days.length - 1]; g.l.push(t); if (!isOpen(t)) { g.v += pnl(t); g.any = true; }
  }
  const net = sum(ts.filter(t => !isOpen(t)), pnl), c = viewCur();
  box.innerHTML = days.map(g => sec(near(g.k), g.any ? cash(g.v, c) : '', cls(g.v)) + listOf(g.l.map(t => tradeRow(t, true)).join(''))).join('')
    + (ts.length > TF.n ? `<button class="link w" data-act="moreTrades">Show more (${ts.length - TF.n} left)</button>` : '')
    + (ts.length ? `<p class="hint">${plural(ts.length, 'trade')}, <b class="num ${cls(net)}">${cash(net, c)}</b> in all.</p>` : `<div class="mt">${scoped().length ? empty('Nothing found', 'Try another filter.') : empty('No trades yet', 'Click New trade to add your first one.')}</div>`);
  loadIcons();
}

// ---------- one trade ----------
let DETAIL = null;     // what you change on the open trade: setup, mistakes, note. Saved when you close it.
function tradeDetail(id) {
  const t = tradesAll().find(x => x.id === id); if (!t) return;
  const a = account(t.acct), c = curOf(t), v = pnlRaw(t), booked = isOpen(t) && partials(t).length > 0, r = rmul(t), p = stopPips(t), rp = riskPct(t), hm = holdMin(t);
  const under = [near(t.date) + (t.time ? ' ' + t.time : ''), a?.name, a && isFunded(a) ? stageAt(a, t.date, t.time || '') : ''].filter(Boolean).join(' · ');
  const line = [side(t), tradeSize(t), p ? `${fnum(p, 1)} ${pipUnit(t.mkt)} stop` : '', r !== null ? rs(r) : ''].filter(Boolean).join(' · ');
  const pics = [...(t.shots || []).map(s => [s.id, 'Before']), ...(t.shotsAfter || []).map(s => [s.id, 'After'])];
  const setups = [...new Set([...(S.D.setups?.length ? S.D.setups : L.defaultSetups).map(s => s.name), t.setup].filter(Boolean))], mis = [...new Set([...L.mistakes, ...(t.mis || [])])];
  const n = [...(noPrices(t) ? [] : [['Entry', plain(t.en)], ...(isOpen(t) ? [] : [['Exit', plain(t.ex) || '—']]), ...(t.sl ? [['Stop loss', plain(t.sl)]] : []), ...(t.tp ? [['Target', plain(t.tp)]] : [])]),
    ['Risk', riskRaw(t) > 0 ? cash(riskRaw(t), c, false) + (rp ? `, ${fnum(rp)}%` : '') : 'No stop'], ...partials(t).map(x => [`Closed ${fnum(x.q, 4)}${x.px > 0 ? ' at ' + plain(x.px) : ''} on ${shortDay(x.date)}`, cash(partPnl(t, x), c), cls(partPnl(t, x))]),
    ...(isOpen(t) ? [] : [['Closed', near(cdate(t)) + (t.xtime ? ' ' + esc(t.xtime) : '')]]), ...(t.fee ? [['Fees', cash(-t.fee, c)]] : []), ...(t.fund ? [['Funding', cash(-t.fund, c)]] : []), ...(t.prod === 'Futures' ? [['Leverage', fnum(t.lev) + 'x']] : []),
    ...(session(t) ? [['Session', esc(session(t))]] : []), ...(hm ? [['Held', hm < 60 ? Math.round(hm) + ' min' : hm < 1440 ? (hm / 60).toFixed(1) + ' h' : (hm / 1440).toFixed(1) + ' days']] : []), ...(t.tf ? [['Timeframe', esc(t.tf)]] : []),
    ...(t.emo ? [['Feeling', esc(t.emo)]] : []), ...((t.tags || []).length ? [['Tags', esc(t.tags.join(', '))]] : [])];
  const add = `<label class="drop" data-ddrop><input type="file" accept="image/*" multiple data-dfile hidden>${ico('photo', 21)}${pics.length ? 'Add another' : 'Add chart picture'}, or paste it</label>`;
  const info = `<div style="display:flex;align-items:center;gap:12px"><div class="grow"><div class="big num ${isOpen(t) && !booked ? 'blue' : cls(v)}">${isOpen(t) && !booked ? 'Open' : cash(v, c)}</div><div class="mute small num">${esc(line)}</div>${booked ? `<div class="mute small num">${fnum(partQ(t), 4)} closed, ${fnum(remQ(t), 4)} still open</div>` : ''}</div>
      ${isOpen(t) ? `<button class="btn" data-act="close" data-id="${id}">Close it</button>` : ''}</div>
    <div class="lab">Setup</div><div class="chips" data-pickone>${setups.map(x => chipBtn('data-v', x, x, t.setup === x)).join('')}</div>
    <div class="lab">Any mistake?</div><div class="chips" data-pickmany>${mis.map(x => chipBtn('data-v', x, x, (t.mis || []).includes(x))).join('')}</div>
    <textarea class="box" id="d_note" rows="2" style="margin-top:16px" placeholder="Write a note" aria-label="Note">${esc(t.notes)}</textarea>
    <details class="fold"><summary>All numbers</summary><div>${n.map(x => ml(x[0], x[1], x[2])).join('')}</div></details>
    <div class="foot"><button class="btn soft danger" data-act="delTrade" data-id="${id}">Delete</button><button class="btn soft" data-act="dupTrade" data-id="${id}">Copy</button><button class="btn soft" data-act="editTrade" data-id="${id}">More details</button></div><button class="btn w" style="margin-top:8px" data-act="cancel">Done</button>`;
  openDialog(`<div class="dt">${symIcon(t.sym, 42)}<div><h2>${esc(t.sym)}</h2><small>${esc(under)}</small></div></div>
    ${pics.length ? `<div class="two"><div><div class="shots">${pics.map(([pid, l]) => `<figure><div class="ph" data-pic="${esc(pid)}">Loading…</div>${pics.length > 1 ? `<figcaption>${l}</figcaption>` : ''}</figure>`).join('')}</div><div class="mt">${add}</div></div><div>${info}</div></div>` : add + `<div style="height:16px"></div>` + info}`, pics.length ? 'wide' : 'mid');
  DETAIL = { id, setup: t.setup || '', mis: [...(t.mis || [])], notes: t.notes || '' };
  loadPics(); loadIcons();
}
async function loadPics() {
  for (const el of document.querySelectorAll('[data-pic]')) picURL(el.dataset.pic).then(u => {
    if (!el.isConnected) return;
    if (u) el.outerHTML = el.closest('.gcard') ? `<img src="${u}" alt="Chart picture" loading="lazy">` : `<a href="${u}" target="_blank" rel="noopener" title="Open it full size"><img src="${u}" alt="Chart picture"></a>`;
    else { el.textContent = S.demo ? 'Pictures load from your Drive' : 'Not in Drive yet. Sync the iPhone.'; el.removeAttribute('data-pic'); }
  });
}

// ---------- Journal: Calendar ----------
let calYM = today().slice(0, 7), calDay = today();
function viewCalendar() {
  const ev = bookedEvents(scoped()).filter(e => e.day.startsWith(calYM)), c = viewCur(), by = {};
  for (const e of ev) by[e.day] = (by[e.day] || 0) + e.v;
  const first = parseDay(calYM + '-01'), padN = (first.getDay() + 6) % 7, days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), vals = Object.values(by), tot = sum(vals, v => v);
  let cells = '<div></div>'.repeat(padN);
  for (let d = 1; d <= days; d++) {
    const k = calYM + '-' + pad2(d), v = by[k], n = (S.D.days || {})[k], has = n && (n.pre || n.post);
    cells += `<button class="cel ${v === undefined ? (k > today() ? 'f' : '') : 'v ' + (v > .004 ? 'g' : v < -.004 ? 'l' : '')} ${k === calDay ? 'on' : ''}" data-day="${k}" aria-label="${longDay(k)}${v === undefined ? ', no trades' : ', ' + cash(v, c)}"><b>${d}</b>${v !== undefined ? `<span class="num ${cls(v)}">${cash(v, c)}</span>` : ''}${has ? '<i></i>' : ''}</button>`;
  }
  return head('Calendar', acctPill(), addTradeBtn()) + `<div class="cols wide"><div>
    <div class="hd" style="margin:0 0 6px;gap:2px"><button class="rnd" style="margin-left:-8px" data-cal="-1" aria-label="Month before">${ico('cleft', 23, 2.4)}</button><b style="font-size:20px;font-weight:700">${monthName(calYM)}</b><button class="rnd" data-cal="1" aria-label="Month after">${ico('cright', 23, 2.4)}</button>${calYM !== today().slice(0, 7) ? '<button class="link" data-cal="0">Today</button>' : ''}<span class="grow"></span>${ev.length ? `<b class="num ${cls(tot)}" style="font-size:20px;font-weight:700">${cash(tot, c)}</b>` : ''}</div>
    <div class="cal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span>${d}</span>`).join('')}${cells}</div></div>
    <div>${dayList(calDay)}${vals.length ? sec('This month') + listOf(ml('Green days', `${vals.filter(v => v > .004).length} of ${vals.length}`) + ml('Best day', cash(Math.max(...vals), c), cls(Math.max(...vals))) + ml('Worst day', cash(Math.min(...vals), c), cls(Math.min(...vals)))) : ''}</div></div>`;
}
function dayList(k) {
  const ev = bookedEvents(scoped()).filter(e => e.day === k), c = viewCur(), net = sum(ev, e => e.v), note = (S.D.days || {})[k];
  const closed = ev.filter(e => !e.partial).map(e => e.t), ids = new Set(closed.map(t => t.id)), parts = ev.filter(e => e.partial && !ids.has(e.t.id)), opened = openScoped().filter(t => t.date === k && !parts.some(e => e.t.id === t.id));
  const rows = [...opened, ...closed].map(t => tradeRow(t)).join('') + parts.map(e => `<button class="li" data-trade="${e.t.id}">${symIcon(e.t.sym)}<span class="tx"><b>${esc(e.t.sym)}</b><small>${isOpen(e.t) ? 'Part closed, rest still open' : 'Part closed'}</small></span><b class="num ${cls(e.v)}">${cash(e.v, c)}</b></button>`).join('');
  return sec(longDay(k), ev.length ? cash(net, c) : '', cls(net)) + listOf(rows || '<div class="mute" style="padding:22px 0;text-align:center">No trades this day</div>')
    + (k <= today() ? `<button class="link w" data-act="addTrade" data-day="${k}">Add a trade on this day</button>` : '')
    + (note && (note.pre || note.post) ? sec('Notes') + `<div class="card" style="white-space:pre-wrap">${note.pre ? `<div class="mute small">Before</div>${esc(note.pre)}` : ''}${note.pre && note.post ? '<div style="height:10px"></div>' : ''}${note.post ? `<div class="mute small">After</div>${esc(note.post)}` : ''}</div>` : '');
}

// ---------- Journal: Stats ----------
let moreStats = false;
function group(ts, key) { const g = {}; for (const t of ts) for (const k of [].concat(key(t))) if (k) (g[k] = g[k] || []).push(t); return g; }
function barRows(g, { ic, order, attr } = {}) {
  const c = viewCur(), rows = Object.entries(g).map(([k, ts]) => ({ k, n: ts.length, w: ts.filter(t => pnlRaw(t) > 0).length, v: sum(ts, pnl) }));
  if (order) rows.sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k)); else rows.sort((a, b) => b.v - a.v || (a.k < b.k ? -1 : 1));
  const mx = Math.max(1, ...rows.map(r => Math.abs(r.v)));
  return rows.map(r => `<${attr ? `button ${attr(r.k)}` : 'div'} class="li" style="min-height:${ic ? 66 : 58}px">${ic ? ic(r.k) : ''}<span class="grow2"><span><b>${esc(r.k)}${ic ? '' : ` <small class="mute num" style="font-weight:400">${r.n} · ${Math.round(r.w / r.n * 100)}%</small>`}</b><b class="num ${cls(r.v)}">${cash(r.v, c)}</b></span>${pb(Math.abs(r.v) / mx * 100, r.v >= 0 ? 'var(--win)' : 'var(--loss)', true)}</span></${attr ? 'button' : 'div'}>`).join('');
}
function viewStats() {
  const all = closedScoped(), cl = inRange(all), s = stats(cl), c = viewCur(), kpi = l => `<div class="kpis">${l.map(([n, v, k]) => `<div>${n}<b class="num ${k || ''}">${v}</b></div>`).join('')}</div>`;
  if (!all.length) return head('Stats', acctPill()) + empty('No results yet', 'Close a trade and its numbers show up here.');
  const mis = Object.entries(group(cl, t => t.mis || [])).map(([k, l]) => ({ k, n: l.length, v: sum(l, pnl) })).sort((a, b) => a.v - b.v);
  const byId = Object.fromEntries(realAccts().map(a => [a.name, a])), grp = (t, g, o) => { const r = barRows(g, o); return r ? `<div>${sec(t)}${listOf(r)}</div>` : ''; };
  const rr = all.map(rmul).filter(v => v !== null), bk = [[-1e9, -1.05, 'Below -1R'], [-1.05, -.05, '-1R to 0'], [-.05, .05, 'Even'], [.05, 1, '0 to 1R'], [1, 2, '1R to 2R'], [2, 3, '2R to 3R'], [3, 1e9, '3R and up']].map(([a, b, n]) => [n, rr.filter(v => v >= a && v < b).length, b <= 0]), bm = Math.max(1, ...bk.map(b => b[1]));
  const m = stats(all), wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return head('Stats', acctPill()) + `<div class="cols"><div>${resultCard(170)}
      ${kpi([['Win rate', s.n ? Math.round(s.wr) + '%' : '—'], ['Average', s.n ? (s.avgR > 0 ? '+' : '') + fnum(s.avgR) + 'R' : '—', cls(s.avgR)], ['Profit factor', s.n ? (isFinite(s.pf) ? s.pf.toFixed(2) : '∞') : '—']])}
      ${mis.length ? sec('What mistakes cost you') + listOf(mis.map(x => `<div class="li" style="min-height:52px"><b class="grow">${esc(x.k)}</b><span class="mute small">${plural(x.n, 'trade')}</span><b class="num ${cls(x.v)}" style="min-width:74px;text-align:right">${cash(x.v, c)}</b></div>`).join('')) : ''}</div>
    <div>${!S.prefs.acct && realAccts().length > 1 && cl.length ? sec('By account') + listOf(barRows(group(cl, t => account(t.acct)?.name), { ic: k => byId[k] ? acctIcon(byId[k]) : '', attr: k => `data-scope="${byId[k]?.id || 0}"` })) : ''}
      ${cl.length ? sec('By pair') + listOf(barRows(group(cl, t => t.sym), { ic: k => symIcon(k), attr: k => `data-pairgo="${esc(k)}"` })) : ''}</div></div>
    <button class="link w" style="margin-top:10px" data-act="moreStats">${moreStats ? 'Hide the extra numbers' : 'Show all numbers'}</button>
    ${moreStats ? `${kpi([['Per trade', cash(m.exp, c), cls(m.exp)], ['Biggest dip', cash(-m.dd, c), m.dd > 0 ? 'loss' : ''], ['Best and worst run', `${m.bw} / ${m.bl}`]])}
    <p class="hint" style="margin-top:14px">All your closed trades. After each name: how many trades, and how many of them won.</p>
    <div class="three"><div>${sec('Results in R')}<div class="card">${rr.length ? bk.map(([n, k, neg]) => `<div class="hrow"><span class="mute">${n}</span>${pb(k / bm * 100, neg ? 'var(--loss)' : 'var(--win)')}<b class="num">${k}</b></div>`).join('') : '<p class="mute">Trades with a stop show up here.</p>'}</div></div>
      ${grp('By setup', group(all, t => t.setup || 'No setup'))}${grp('By session', group(all, t => session(t)), { order: L.sessions })}${grp('By weekday', group(all, t => wd[(parseDay(t.date).getDay() + 6) % 7]), { order: wd })}
      ${grp('By feeling', group(all, t => t.emo))}${grp('Buy or sell', group(all, side))}${grp('By timeframe', group(all, t => t.tf), { order: L.timeframes })}${grp('By tag', group(all, t => t.tags || []))}</div>` : ''}
    ${!S.prefs.acct ? `<p class="hint">Your own money only, in ${esc(c)}. Prop firm accounts have their own stats, pick one at the top.</p>` : ''}`;
}

// ---------- Journal: Gallery ----------
const GF = { f: 'All', after: true, n: 60 };
let galList = [];
function viewGallery() {
  const all = scoped().filter(t => (t.shots || []).length || (t.shotsAfter || []).length).sort(byDate).reverse(), c = viewCur();
  if (!all.length) { galList = []; return head('Gallery', acctPill()) + empty('No chart pictures yet', 'Open a trade and click Add chart picture. They all show up here.'); }
  const names = ['All', 'Wins', 'Losses', ...(all.some(t => (t.mis || []).length) ? ['Mistakes'] : []), ...[...new Set(all.map(t => t.setup).filter(Boolean))].sort()];
  if (!names.includes(GF.f)) GF.f = 'All';
  galList = all.filter(t => GF.f === 'All' ? true : GF.f === 'Wins' ? !isOpen(t) && pnlRaw(t) > 0 : GF.f === 'Losses' ? !isOpen(t) && pnlRaw(t) < 0 : GF.f === 'Mistakes' ? (t.mis || []).length : t.setup === GF.f);
  const net = sum(galList.filter(t => !isOpen(t)), pnl);
  const card = t => {
    const b = (t.shots || [])[0], a = (t.shotsAfter || [])[0], p = GF.after ? a || b : b || a, miss = GF.after ? !a : !b, v = pnl(t);
    return `<button class="gcard" data-gal="${t.id}"><span class="gpic"><span class="ph" data-pic="${esc(p.id)}"></span>${miss ? `<em>${GF.after ? 'Before' : 'After'}</em>` : ''}</span><span class="ginfo"><span><b>${esc(t.sym)}</b><small>${near(t.date)}${t.setup ? ' · ' + esc(t.setup) : ''}</small></span><b class="num ${isOpen(t) ? 'blue' : cls(v)}">${isOpen(t) ? 'Open' : cash(v, c)}</b></span></button>`;
  };
  return head('Gallery', acctPill(), `<div class="seg onbg">${[[0, 'Before'], [1, 'After']].map(([k, n]) => `<button data-gside="${k}" class="${GF.after === !!k ? 'on' : ''}">${n}</button>`).join('')}</div>`)
    + `<div class="chips onbg">${names.map(n => chipBtn('data-gf', n, n, GF.f === n)).join('')}</div>${sec(plural(galList.length, 'trade'), galList.length ? cash(net, c) : '', cls(net))}
    ${galList.length ? `<div class="gallery">${galList.slice(0, GF.n).map(card).join('')}</div>${galList.length > GF.n ? `<button class="link w" data-act="moreGal">Show more (${galList.length - GF.n} left)</button>` : ''}` : empty('Nothing here', 'Try another filter.')}`;
}
let galIdx = 0;
function galleryOpen(id) { galIdx = Math.max(0, galList.findIndex(t => t.id === id)); drawLightbox(); }
function drawLightbox() {
  const t = galList[galIdx]; if (!t) return;
  const v = pnl(t), r = rmul(t), shots = [...(t.shots || []).map(s => [s.id, 'Before']), ...(t.shotsAfter || []).map(s => [s.id, 'After'])], a = account(t.acct);
  openDialog(`<div class="dt">${symIcon(t.sym, 42)}<div class="grow"><h2>${side(t)} ${esc(t.sym)}</h2><small>${[near(cdate(t)), a?.name, t.setup].filter(Boolean).map(esc).join(' · ')}</small></div><div class="r"><div class="num ${isOpen(t) ? 'blue' : cls(v)}" style="font-size:24px;font-weight:700">${isOpen(t) ? 'Open' : cash(v, viewCur())}</div>${r !== null ? `<div class="mute small num">${rs(r)}</div>` : ''}</div></div>
    <div class="lbpics n${Math.min(2, shots.length)}">${shots.map(([pid, l]) => `<figure><div class="ph" data-pic="${esc(pid)}">Loading…</div><figcaption>${l}</figcaption></figure>`).join('')}</div>
    ${(t.mis || []).length || (t.tags || []).length ? `<p class="mute small" style="margin-top:10px">${(t.mis || []).map(x => `<b class="loss">${esc(x)}</b>`).concat((t.tags || []).map(esc)).join(' · ')}</p>` : ''}${t.notes ? `<p style="margin-top:10px;white-space:pre-wrap">${esc(t.notes)}</p>` : ''}
    <div class="foot" style="align-items:center"><button class="btn soft" data-act="galPrev" ${galIdx === 0 ? 'disabled' : ''}>${ico('cleft', 18, 2.6)}Newer</button><span class="mute small" style="text-align:center">${galIdx + 1} of ${galList.length}, or use the arrow keys</span><button class="btn soft" data-act="galNext" ${galIdx >= galList.length - 1 ? 'disabled' : ''}>Older${ico('cright', 18, 2.6)}</button><button class="btn" data-act="galTrade" data-id="${t.id}">Open trade</button></div>`, 'wide lbdlg');
  loadPics(); loadIcons();
}

// ---------- More: Accounts ----------
function viewAccounts() {
  if (!accts().length) return head('Accounts') + empty('No accounts yet', 'Add accounts in the iPhone app. They show here after it syncs.');
  const a = account(S.prefs.acct);
  return head('Accounts') + `<div class="cols"><div>${acctLists()}<p class="hint">Prop firm money belongs to the firm, so it's never added to All real money. Add, rename or delete accounts and change their icon in the iPhone app.</p></div>
    <div>${sec(esc(scopeName()))}${a ? (isFunded(a) ? fundDetail(a) : ownDetail(a)) : allDetail()}</div></div>`;
}
function allDetail() {
  const l = realAccts(), c = S.D.cur || 'USD', bal = sum(l, a => inMain(equity(a), a.cur)), n = sum(l, a => inMain(netNow(a), a.cur));
  return listOf(ml('Balance', cash(bal, c, false)) + ml('In all', cash(n, c), cls(n)) + ml('Accounts', l.length)) + `<p class="hint">Added up in ${esc(c)} with the exchange rates from your iPhone. Click an account to see it alone.</p>`;
}
const payList = a => (a.payouts || []).length ? sec('Payouts', cash(paidBefore(a), a.cur, false)) + listOf([...a.payouts].sort((x, y) => y.date < x.date ? -1 : 1).map(p => `<div class="li" style="min-height:54px"><span class="grow">${near(p.date)}</span><b class="num">${cash(p.amt, a.cur, false)}</b><button class="rnd" data-act="delPayout" data-id="${a.id}" data-p="${p.id}" aria-label="Remove this payout">${ico('x', 17, 2.4)}</button></div>`).join('')) : '';
function ownDetail(a) {
  const n = netNow(a), s = stats(tradesAll().filter(t => t.acct === a.id && !isOpen(t)));
  return listOf(ml('Balance', cash(equity(a), a.cur, false)) + ml('In all', cash(n, a.cur), cls(n)) + ml('Started with', cash(a.bal, a.cur, false)) + ml('Closed trades', s.n) + (s.n ? ml('Win rate', Math.round(s.wr) + '%') : '')) + payList(a);
}
function nextPayout(a) {
  if (!isFunded(a) || phaseKey(a.phase) !== 'Funded' || !(a.payEvery > 0)) return '';
  const first = tradesAll().filter(t => t.acct === a.id).map(t => t.date).sort()[0] || today(), last = (a.payouts || []).map(p => p.date).sort().pop();
  return addDays(last || a.phaseStart || first, a.payEvery);
}
function fundDetail(a) {
  const f = fundState(a), c = a.cur, pl = phaseList(a), pi = pl.indexOf(phaseKey(a.phase)), funded = phaseKey(a.phase) === 'Funded', days = (n, of) => [`${n} of ${of}${n >= of ? ' ✓' : ''}`, n >= of ? 'win' : ''];
  const row = (l, v, pct, col) => `<div class="meter" style="margin:12px 0"><div><span class="mute" style="font-size:15px">${l}</span><b class="num" style="font-size:15px">${v}</b></div>${pb(pct, col)}</div>`;
  const share = Math.max(0, f.eq - a.bal) * (a.split ?? 80) / 100, np = nextPayout(a), best = a.consist > 0 && f.net > 0 ? f.best / f.net * 100 : null, m = p => cash(a.bal * p / 100, c, false);
  const st = stages(a), cl = tradesAll().filter(t => t.acct === a.id && !isOpen(t));
  return `${pl.length > 1 ? `<div class="steps">${pl.map((p, i) => `<span class="${i < pi ? 'd' : i === pi ? 'c' : ''}">${i < pi ? '✓ ' : ''}${esc(phaseText(p))}</span>`).join('')}</div>` : ''}
    <div class="card" style="padding:6px 16px">${ml('Balance', cash(f.eq, c, false))}${ml('This phase', cash(f.net, c), cls(f.net))}
      ${f.tgt > 0 ? row('Profit target', `${cash(Math.max(0, f.net), c, false)} of ${cash(f.tgt, c, false)}`, f.net / f.tgt * 100) : ''}
      ${f.dayL > 0 ? row('Can still lose today', cash(Math.max(0, f.dayL + f.tdy), c, false), (f.dayL + f.tdy) / f.dayL * 100, 'var(--good)') : ''}
      ${f.room !== null ? row('Can still lose overall', cash(Math.max(0, f.room), c, false), f.room / f.maxL * 100, 'var(--good)') + `<p class="hint" style="margin:-4px 0 10px">Stay above ${cash(f.floor, c, false)}${a.ddType === 'trailing' ? '. It moves up with your best balance until it reaches the start.' : '.'}</p>` : ''}
      ${!funded && a.profDays > 0 ? ml('Profitable days', ...days(f.profDays, a.profDays)) : ''}${!funded && a.minDays > 0 ? ml('Trading days', ...days(f.days, a.minDays)) : ''}${best !== null ? ml('Best day', `${Math.round(best)}% of the profit${best <= a.consist ? ' ✓' : ''}`, best <= a.consist ? 'win' : 'loss') : ''}</div>
    ${funded ? `<div class="card mt" style="padding:6px 16px 16px">${ml(`Your share now (${fnum(a.split ?? 80)}%)`, cash(share, c, false), share > 0 ? 'win' : '')}${ml('Paid out so far', `${cash(paidBefore(a), c, false)} in ${plural((a.payouts || []).length, 'payout')}`)}${np ? ml('Next payout', np <= today() ? 'You can ask now' : near(np)) : ''}<button class="btn w" style="margin-top:10px" data-act="payout" data-id="${a.id}">Add a payout</button></div>` : ''}
    ${sec('Rules now')}${listOf((funded ? '' : ml('Profit target', `${fnum(stepTarget(a))}% · ${m(stepTarget(a))}`)) + ml('Daily loss', a.daily > 0 ? `${fnum(a.daily)}% · ${m(a.daily)}` : 'No rule') + ml('Overall loss', a.maxdd > 0 ? `${fnum(a.maxdd)}% · ${m(a.maxdd)}${a.ddType === 'trailing' ? ', moves up' : ''}` : 'No rule')
      + (a.ptl > 0 ? ml('Loss per trade', `${fnum(a.ptl)}% · ${m(a.ptl)}`) : '') + (a.slr && a.slr !== 'none' ? ml('Stop loss', a.slr === 'both' ? 'Needed to open and close' : 'Needed to close') : '') + (a.lev > 0 ? ml('Leverage', '1:' + fnum(a.lev)) : '') + ml('Your share', fnum(a.split ?? 80) + '%') + (a.payEvery > 0 ? ml('Payout', `Every ${a.payEvery} days`) : ''))}
    ${st.length > 1 ? sec('Phases') + listOf(st.map((x, i) => { const ts = cl.filter(t => stageIndex(a, t.date, t.time || '') === i), v = sum(ts, pnlRaw) + (i === st.length - 1 ? a.carry || 0 : 0); return `<button class="li" style="min-height:58px" data-stage="${esc(phaseText(x.phase))}"><span class="tx"><b>${esc(phaseText(x.phase))}</b><small>${x.result || 'Now'} · ${plural(ts.length, 'trade')}</small></span><b class="num ${cls(v)}">${cash(v, c)}</b></button>`; }).join('')) : ''}${payList(a)}`;
}

// ---------- Lot size ----------
const CALC = { acct: 0, bal: '', rp: 0.5, sym: '', prices: false, pips: 25, en: '', sl: '', ready: false };
function calcReady() {
  if (CALC.ready && (!CALC.acct || account(CALC.acct))) return;
  const c = S.D.calc || {}; CALC.ready = true;
  CALC.acct = account(c.acct) ? c.acct : (account(S.prefs.acct) || accts()[0])?.id || 0;
  CALC.rp = usualRisk(); setCalcSym(CALC.sym || c.sym || pairsByUse()[0] || 'XAUUSD');
}
function setCalcSym(s) { CALC.sym = cleanSym(s) || 'XAUUSD'; CALC.pips = spec(CALC.sym).stop; CALC.en = ''; CALC.sl = ''; }
const pairChips = (sel, n = 7) => [...new Set([...pairsByUse().slice(0, n), sel])].filter(Boolean).map(s => chipBtn('data-pair', s, s, s === sel, symIcon(s, 28))).join('');
function risks() { const r = [0.25, 0.5, 1, 2], me = usualRisk(); if (!r.includes(me)) { r.push(me); r.sort((a, b) => a - b); if (r.length > 5) r.pop(); } return r; }
function viewCalc() {
  calcReady();
  const p = spec(CALC.sym), a = account(CALC.acct), h = (S.D.calcHist || []).slice(0, 5), quick = [...new Set([.4, .6, 1, 2].map(k => Math.max(1, Math.round(p.stop * k))))];
  return head('Lot size') + `<div class="chips onbg" id="c_pairs">${pairChips(CALC.sym)}<button class="chip" data-act="calcOther" aria-label="Another pair">${ico('plus', 18, 2.4)}Other</button></div>
  <div class="cols mt"><div><div class="card answer"><div class="mute">${usesLots(p.mkt, a) ? 'Trade this lot' : 'Trade this much'}</div><div class="huge num" id="c_out">—</div>${usesLots(p.mkt, a) ? '' : `<div class="mute" style="font-weight:600">${p.mkt === 'CSE' || p.mkt === 'Stocks' ? 'shares' : esc(coin(p.sym))}</div>`}
      <div class="mute num" id="c_sub" style="margin:4px 0 2px"></div><select id="c_acct" class="dd txt" aria-label="Account">${acctOptions(CALC.acct, false)}<option value="0" ${CALC.acct ? '' : 'selected'}>Type a balance</option></select>
      ${CALC.acct ? '' : `<input id="c_bal" class="box num" style="margin-top:8px" inputmode="decimal" placeholder="Balance in $" value="${esc(CALC.bal)}" aria-label="Balance">`}</div>
      <div class="rowb mt"><button class="btn soft w onbg2" data-act="saveCalc">Save</button><button class="btn w" data-act="logCalc">Log this trade</button></div></div>
    <div><div class="sec" style="margin-top:-6px"><span>Stop loss</span><button class="link" data-act="calcPrices">${CALC.prices ? 'Use ' + p.unit : 'Use prices'}</button></div>
      <div class="card" style="padding:12px">${CALC.prices ? `<div class="g2"><input id="c_en" class="box num" inputmode="decimal" placeholder="Entry" aria-label="Entry price" value="${esc(CALC.en)}"><input id="c_sl" class="box num" inputmode="decimal" placeholder="Stop loss" aria-label="Stop loss price" value="${esc(CALC.sl)}"></div><div class="mute small num" id="c_stop" style="padding:10px 4px 2px"></div>`
      : `<div class="stepr lg"><button data-cstep="-1" aria-label="Less">${ico('minus', 22, 2.4)}</button><label><input id="c_pips" class="num" inputmode="decimal" aria-label="Stop in ${p.unit}" value="${fnum(CALC.pips, 1).replace(/,/g, '')}">${p.unit}</label><button data-cstep="1" aria-label="More">${ico('plus', 22, 2.4)}</button></div><div class="g4" style="margin-top:8px">${quick.map(q => `<button class="chip num" style="justify-content:center;padding:0" data-cpips="${q}">${fnum(q)}</button>`).join('')}</div>`}</div>
      ${sec('Risk')}<div class="seg onbg" id="c_risk">${risks().map(x => `<button class="num ${CALC.rp === x ? 'on' : ''}" data-risk="${x}">${fnum(x)}%</button>`).join('')}</div>
      ${h.length ? `<div class="sec"><span>Saved sizes</span><button class="link" data-go="calcHist">See all</button></div>` + listOf(h.map(histRow).join('')) : ''}</div></div>`;
}
function calcResult() {
  const p = spec(CALC.sym), a = account(CALC.acct), e = num(CALC.en), sl = num(CALC.sl);
  const pips = !CALC.prices ? num(CALC.pips) : (e > 0 && sl > 0 ? Math.abs(e - sl) / p.pip : 0);
  if (!(CALC.rp > 0) || !(pips > 0) || (!a && !(num(CALC.bal) > 0))) return null;
  const z = sizeUp(CALC.sym, a, pips, CALC.rp, a ? undefined : num(CALC.bal));
  return z.lot > 0 ? { ...z, p, a, rp: CALC.rp } : null;
}
function showCalc() {
  if (!$('c_out')) return;
  const r = calcResult(), a = account(CALC.acct), p = spec(CALC.sym);
  $('c_out').textContent = r ? (usesLots(p.mkt, a) ? flot(r.lot) : fnum(r.lot, 6)) : '—';
  $('c_sub').textContent = r ? `Risking ${cash(r.risk, a?.cur || 'USD', false)}, ${fnum(r.rp)}% of` : a ? `${fnum(CALC.rp)}% of` : 'Type your balance to get the size.';
  if ($('c_stop')) $('c_stop').textContent = r ? `Stop: ${fnum(r.pips, 1)} ${p.unit}` : 'Type both prices.';
  document.querySelectorAll('[data-cpips]').forEach(b => b.classList.toggle('on', +b.dataset.cpips === num(CALC.pips)));
}
// Older saved sizes only have the stop as a price distance.
function histRow(e, full) {
  const p = spec(e.sym), a = accts().find(x => x.name === e.acct), n = e.pips ?? (p.pip > 0 ? e.dist / p.pip : 0);
  return `<div class="li">${symIcon(e.sym)}<span class="tx"><b>${esc(e.sym)}</b><small class="num">${fnum(n, 1)} ${p.unit}, ${cash(e.risk, e.cur || 'USD', false)} risk</small></span>${full === true ? `<span class="mid">${esc(e.acct || '')}</span>` : ''}<span class="vv num" ${full === true ? 'style="min-width:150px"' : ''}><b>${esc(sizeText(e.lot, e.sym, p.mkt, a))}</b><small>${near(e.date)} ${esc(e.time || '')}</small></span>${full === true ? `<button class="rnd" data-act="useCalc" data-sym="${esc(e.sym)}" aria-label="Open in the calculator">${ico('pm', 19, 2.2)}</button><button class="rnd" data-act="delCalc" data-id="${esc(e.id)}" aria-label="Delete">${ico('x', 17, 2.4)}</button>` : ''}</div>`;
}
function viewCalcHist() {
  const h = S.D.calcHist || [];
  return head('History', '', h.length ? '<button class="btn soft danger" data-act="clearCalc">Clear history</button>' : '') + `<div class="one">${h.length ? listOf(h.map(e => histRow(e, true)).join('')) : empty('No saved sizes yet', 'Click Save in the calculator and the size shows up here.')}</div>`;
}

// ---------- Money ----------
let mYM = today().slice(0, 7);
const mRow = (name, sub, value, { badge = name, c = '', attr = '' } = {}) => `<${attr ? 'button ' + attr : 'div'} class="li">${moneyIcon(badge)}<span class="tx"><b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><b class="num ${c}">${value}</b></${attr ? 'button' : 'div'}>`;
const addMoneyBtn = () => `<button class="btn" data-act="addMoney">${ico('plus', 20, 2.6)}Add</button>`;
function viewMoney() {
  const m = M();
  const st = mStats(mYM), now = mYM === today().slice(0, 7), first = parseDay(mYM + '-01'), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), dayN = now ? new Date().getDate() : days, pace = dayN / days * 100, got = st.income > 0, rest = Math.max(1, days - dayN + 1);
  const part = (t, v) => `<div style="flex:1"><div class="mute" style="font-size:13px">${t}</div><b class="num" style="font-size:15px">${lkr(v)}</b></div>`;
  const budget = b => { const u = st.byCat[b.cat] || 0, p = b.amt > 0 ? u / b.amt * 100 : 0, over = u > b.amt; return `<button class="li" style="min-height:68px" data-act="addMoney" data-cat="${esc(b.cat)}" title="Add spending to ${esc(b.cat)}">${moneyIcon(b.cat)}<span class="grow2"><span><b>${esc(b.cat)}</b><b class="num ${over ? 'loss' : ''}" style="font-size:15px">${over ? lkr(u - b.amt) + ' over' : lkr(b.amt - u) + ' left'}</b></span>${pb(p, over ? 'var(--loss)' : p > Math.max(80, pace + 10) ? 'var(--warn)' : 'var(--acc)')}</span></button>`; };
  const fund = f => { const b = fundBal(f.name), due = f.due ? ', due ' + shortDay(f.due) : ''; return `<button class="li" data-act="addMoney" data-type="save" data-fund="${esc(f.name)}">${moneyIcon(f.name)}<span class="grow2" style="padding:4px 0"><span><b>${esc(f.name)}</b><b class="num ${b < 0 ? 'loss' : ''}" style="font-size:15px">${lkr(b)}</b></span>${f.target > 0 ? pb(b / f.target * 100, 'var(--good)') : ''}<small class="mute">${f.target > 0 ? (b >= f.target ? 'Ready to pay' : lkr(f.target - Math.max(0, b)) + ' to go') : lkr(f.monthly) + ' a month'}${due}</small></span></button>`; };
  const sub = s => { if ((m.tx || []).some(t => t.sub === s.name && t.date.startsWith(today().slice(0, 7)))) return 'Paid this month'; const d = today().slice(0, 7) + '-' + pad2(s.day); return 'Next on ' + shortDay(new Date().getDate() > s.day ? addMonths(today().slice(0, 7), 1) + '-' + pad2(s.day) : d); };
  const cats = Object.entries(st.byCat).sort((a, b) => b[1] - a[1]);
  return head('Money', '', addMoneyBtn()) + `<div class="hd" style="margin:-10px 0 4px;gap:2px"><button class="rnd" style="margin-left:-8px" data-mon="-1" aria-label="Previous month">${ico('cleft', 22, 2.3)}</button><b style="font-size:17px">${monthName(mYM)}</b>${now ? '' : `<button class="rnd" data-mon="1" aria-label="Next month">${ico('cright', 22, 2.3)}</button>`}</div>
  <div class="cols"><div><div class="card"><div class="mute small">${got ? (now ? 'Left to spend' : 'Left at the end') : 'Spent'}</div><div class="bal m num ${got && st.left < 0 ? 'loss' : ''}" style="margin-top:0">${lkr(got ? st.left : st.spent)}</div>
      ${now ? `<div class="mute" style="font-size:15px">${!got ? "Add your income to see what's left to spend." : st.left > 0 ? `${lkr(st.left / rest)} a day for ${plural(rest, 'day')}` : 'Nothing left for this month'}</div>` : ''}<div style="display:flex;gap:8px;margin-top:14px">${part('Income', st.income)}${part('Spent', st.spent)}${part('Set aside', st.saved)}</div>
      ${now && !got ? `<button class="btn soft w" style="margin-top:14px" data-act="addMoney" data-type="income">Add income${m.income > 0 ? ', usually ' + lkr(m.income) : ''}</button>` : ''}</div>
      ${(m.budgets || []).length ? sec('Budgets') + listOf(m.budgets.map(budget).join('')) : ''}
      ${cats.length ? sec('Where it went') + `<div class="card">${cats.map(([k, v]) => `<div class="hrow" style="grid-template-columns:104px minmax(0,1fr) 88px"><span>${esc(k)}</span>${pb(v / st.spent * 100, moneyLook(k)?.[1] || mColor(k))}<b class="num">${lkr(v)}</b></div>`).join('')}</div>` : ''}</div>
    <div>${!(m.accts || []).length ? sec('Accounts') + `<div class="card mute" style="font-size:15px">Add your bank, wallet or cash with what's in it now, and the balance follows what you write down. You do this once, in the iPhone app under Money, Plan. Budgets too.</div>` : ''}${(m.accts || []).length ? sec('Accounts', m.accts.length > 1 ? lkr(sum(m.accts, a => acctBal(a.id))) : '') + listOf(m.accts.map(a => mRow(a.name, a.id === m.salaryAcct ? 'Salary goes here' : a.note, lkr(acctBal(a.id)))).join('')) : ''}
      ${(m.funds || []).length ? sec('Set aside', lkr(sum(m.funds, f => fundBal(f.name)))) + listOf(m.funds.map(fund).join('')) : ''}
      ${(m.subs || []).length ? sec('Subscriptions', lkr(sum(m.subs, s => s.amt)) + ' a month') + listOf(m.subs.map(s => mRow(s.name, sub(s), lkr(s.amt))).join('')) : ''}</div></div>`;
}
function moneyRow(t) {
  const c = t.cat || 'Other', inc = t.type === 'income', from = mAcct(t.acct)?.name || '';
  const name = t.type === 'transfer' ? (!t.note || t.note === 'Transfer' ? 'Moved' : t.note) : t.note || t.fund || c;
  const sub = t.type === 'transfer' ? `${mAcct(t.from)?.name || '?'} to ${mAcct(t.to)?.name || '?'}` : t.type === 'save' ? 'Set aside for ' + t.fund : t.type === 'use' ? 'Paid from ' + t.fund : name === c ? from : from ? `${c}, ${from}` : c;
  return mRow(name, sub, (inc ? '+' : t.type === 'expense' || t.type === 'use' ? '-' : '') + lkr(t.amt), { badge: t.type === 'transfer' ? 'Transfer' : t.fund || c, c: inc ? 'win' : '', attr: `data-money="${esc(t.id)}"` });
}
const MF = { q: '', f: 'all', n: 80 };
function viewMoneyEntries() {
  return head('Entries', '', addMoneyBtn()) + ((M().tx || []).length ? `<div class="one"><div class="bar"><div class="seg onbg" id="mseg">${[['all', 'All'], ['expense', 'Spending'], ['income', 'Income'], ['move', 'Moves']].map(([v, n]) => `<button data-mf="${v}" class="${MF.f === v ? 'on' : ''}">${n}</button>`).join('')}</div><label class="search">${ico('search', 20, 2.2)}<input id="mq" placeholder="Search" value="${esc(MF.q)}" aria-label="Search entries"></label></div><div id="mlist"></div></div>` : empty('Nothing here yet', 'Click Add to write down what you spent.'));
}
function fillMoney() {
  const box = $('mlist'); if (!box) return;
  const q = MF.q.trim().toLowerCase(), all = (M().tx || []).map((t, i) => [t, i]).filter(([t]) => (MF.f === 'all' || (MF.f === 'move' ? ['transfer', 'save', 'use'].includes(t.type) : t.type === MF.f)) && (!q || [t.note, t.cat, t.fund, mAcct(t.acct)?.name].join(' ').toLowerCase().includes(q)))
    .sort((a, b) => a[0].date !== b[0].date ? (a[0].date < b[0].date ? 1 : -1) : b[1] - a[1]).map(x => x[0]);
  const by = {}; for (const t of all.slice(0, MF.n)) (by[t.date] = by[t.date] || []).push(t);
  box.innerHTML = Object.keys(by).sort().reverse().map(d => { const sp = sum(by[d].filter(t => t.type === 'expense'), t => t.amt); return sec(near(d), sp > 0 ? '-' + lkr(sp) : '') + listOf(by[d].map(moneyRow).join('')); }).join('')
    + (all.length > MF.n ? '<button class="link w" data-act="moreMoney">Show older entries</button>' : '') || `<div class="mt">${empty('Nothing here', 'No entries of this kind yet.')}</div>`;
}
function viewMoneyPlan() {
  const m = M(), b = m.budgets || [], f = m.funds || [], used = sum(b, x => x.amt) + sum(f, x => x.monthly), sal = mAcct(m.salaryAcct), inc = m.income || 0;
  const move = (m.accts || []).filter(a => a.id !== m.salaryAcct).map(a => [a, sum(b.filter(x => x.acct === a.id), x => x.amt) + sum(f.filter(x => x.acct === a.id), x => x.monthly)]).filter(x => x[1] > 0);
  const none = t => `<div class="mute" style="padding:18px 0">${t}</div>`;
  return head('Plan') + `<div class="cols"><div><div class="list">${mRow('Monthly income', sal ? 'Into ' + sal.name : '', inc > 0 ? lkr(inc) : '—', { badge: 'Salary' })}${inc > 0 && used > 0 ? ml(inc >= used ? 'Not planned yet' : 'Planned more than your income', lkr(Math.abs(inc - used)), inc >= used ? '' : 'loss') : ''}</div>
      ${sec('Budget for each month', b.length ? lkr(sum(b, x => x.amt)) : '')}${listOf(b.map(x => mRow(x.cat, mAcct(x.acct)?.name ? 'From ' + mAcct(x.acct).name : '', lkr(x.amt))).join('') || none('No budgets yet'))}
      ${move.length ? sec('Move on payday') + listOf(move.map(([a, v]) => mRow(a.name, '', lkr(v))).join('')) : ''}</div>
    <div>${sec('Set aside each month', f.length ? lkr(sum(f, x => x.monthly)) : '')}${listOf(f.map(x => mRow(x.name, x.target > 0 ? 'Goal ' + lkr(x.target) + (x.due ? ', due ' + shortDay(x.due) : '') : '', lkr(x.monthly))).join('') || none('Nothing yet'))}
      ${sec('Subscriptions', (m.subs || []).length ? lkr(sum(m.subs, x => x.amt)) : '')}${listOf((m.subs || []).map(s => mRow(s.name, `Day ${s.day} of each month`, lkr(s.amt))).join('') || none('None'))}<p class="hint">Change your plan in the iPhone app. Subscriptions add themselves on their day.</p></div></div>`;
}

// ---------- More: Settings ----------
const LOOKS = [['', 'Same as Windows'], ['light', 'Light'], ['dark', 'Dark']];
function viewSettings() {
  const a = account(S.prefs.acct) || accts().find(isFunded) || accts()[0], sym = pairsByUse()[0] || 'XAUUSD', z = a ? sizeUp(sym, a) : null;
  const key = (k, t) => `<div class="ml"><span>${t}</span><b><code>${k}</code></b></div>`;
  return head('Settings') + `<div class="cols"><div>${sec('Look')}<div class="seg onbg">${LOOKS.map(([v, n]) => `<button data-look="${v}" class="${(S.prefs.look || '') === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${sec('Filled in when you add a trade')}${listOf(ml('Risk per trade', fnum(usualRisk()) + '%') + (z && z.lot > 0 ? ml(`Usual size, ${esc(sym)} on ${esc(a.name)}`, `${esc(sizeText(z.lot, sym, spec(sym).mkt, a))}, ${cash(z.risk, a.cur, false)}`) : ''))}<p class="hint">Change these in the iPhone app.</p>
      ${sec('Install on Windows')}<div class="card" style="font-size:15px">In Chrome or Edge, click the install icon at the right of the address bar. Candlebook then opens in its own window, with an icon in the Start menu.</div>
      ${S.demo ? '' : `<div class="mt"><button class="btn soft danger w onbg2" data-act="signOut">Sign out of Google</button></div>`}</div>
    <div>${sec('Keys')}${listOf(key('N', 'New trade') + key('M', 'Add money entry') + key('R', 'Sync with Google Drive') + key('/', 'Search trades') + key('G', 'Gallery') + key('1 to 5', 'Home to Gallery'))}
      ${sec('With your iPhone')}${listOf(['Every change here reads the newest file from Google Drive first, so trades from your iPhone are never lost.', 'Your iPhone gets PC changes the next time it syncs. Open the app to do it now.', 'If you change the same trade on both, the newest change wins.', 'Sync the iPhone before you change money, payouts or saved sizes here. Those are saved as a whole.'].map(t => `<div class="ml" style="padding:11px 0;display:block;line-height:1.4">${t}</div>`).join(''))}</div></div>`;
}

const VIEWS = { home: viewHome, trades: viewTrades, calendar: viewCalendar, stats: viewStats, gallery: viewGallery, accounts: viewAccounts, calc: viewCalc, calcHist: viewCalcHist, money: viewMoney, moneyEntries: viewMoneyEntries, moneyPlan: viewMoneyPlan, backup: () => viewBackup(), settings: viewSettings };
