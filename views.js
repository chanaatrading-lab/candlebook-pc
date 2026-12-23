// Candlebook for PC: screens.
'use strict';

const ICON = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  stats: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  acct: '<rect x="2" y="6" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h8"/>',
  hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h13v4M3 5v14a2 2 0 0 0 2 2h15V7"/><path d="M16 14h.01"/>',
  entries: '<path d="M12 3v18M17 7H9.5a3 3 0 0 0 0 6h5a3 3 0 0 1 0 6H6"/>',
  plan: '<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
const SPACES = [
  { name: 'Journal', c: '#2f6bff', items: [['home', 'Home', 'home'], ['trades', 'Trades', 'list'], ['calendar', 'Calendar', 'cal'], ['stats', 'Stats', 'stats'], ['accounts', 'Accounts', 'acct']] },
  { name: 'Lot size', c: '#8a4dff', items: [['calc', 'Calculator', 'calc'], ['calcHist', 'History', 'hist']] },
  { name: 'Money', c: '#14965a', items: [['money', 'Overview', 'wallet'], ['moneyEntries', 'Entries', 'entries'], ['moneyPlan', 'Plan', 'plan']] }
];
const dirTag = t => `<span class="dir ${t.dir === 'Short' ? 's' : 'l'}" title="${t.dir === 'Short' ? 'Short' : 'Long'}">${t.dir === 'Short' ? '↘' : '↗'}</span>`;
const bar = (pct, color) => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, pct)).toFixed(1)}%;background:${color}"></i></div>`;
const kpi = (label, value, c = '', sub = '') => `<div class="card kpi"><small>${esc(label)}</small><div class="num ${c}">${value}</div>${sub ? `<em>${sub}</em>` : ''}</div>`;
const empty = (title, text) => `<div class="card empty"><h3>${esc(title)}</h3><p class="mute">${esc(text)}</p></div>`;

function acctOptions(sel, withAll = true) {
  return (withAll ? `<option value="0">All accounts</option>` : '') + accts().map(a => `<option value="${a.id}" ${a.id === +sel ? 'selected' : ''}>${esc(a.name)}</option>`).join('');
}
function scopeBar(withRange = true) {
  return `<div class="filters top-filters">
    <select id="scopeAcct" aria-label="Account">${acctOptions(S.prefs.acct)}</select>
    ${withRange ? `<div class="seg" id="scopeRange">${[[7, '7 days'], [30, '30 days'], [90, '90 days'], [0, 'All']].map(([v, n]) => `<button data-range="${v}" class="${S.prefs.range === v ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''}
  </div>`;
}

// ---------- Journal: Home ----------
function viewHome() {
  const cur = viewCur(), cl = inRange(closedScoped()), st = stats(cl);
  const partRange = openScoped().flatMap(t => partials(t).filter(p => S.prefs.range <= 0 || (p.date || t.date) >= daysAgo(S.prefs.range)).map(p => toView(partPnl(t, p), account(t.acct)?.cur))).reduce((a, b) => a + b, 0);
  const net = st.net + partRange;
  const bal = baseBal() - paidView() + closedScoped().reduce((s, t) => s + pnl(t), 0) + bookedView();
  const open = openScoped(), g = guards();
  const funded = (account(S.prefs.acct) ? [account(S.prefs.acct)] : accts()).filter(isFunded);
  const hr = new Date().getHours(), hi = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  return `<div class="top"><h1>${hi}, ${esc(S.D.name || 'trader')}</h1><button class="btn" data-act="addTrade">+ Add trade</button></div>
  ${scopeBar()}
  ${g.map(x => `<div class="guard ${x.red ? 'red' : ''}">${esc(x.text)}</div>`).join('')}
  <div class="grid kpis">
    ${kpi('Net P&L', money(net, cur), cls(net), S.prefs.range ? 'last ' + S.prefs.range + ' days' : 'all time')}
    ${kpi('Balance', money(bal, cur, false), '', accts().length ? (account(S.prefs.acct)?.name || 'all accounts') : 'add accounts on the phone')}
    ${kpi('Win rate', st.n ? Math.round(st.wr) + '%' : '—', '', st.n + ' closed trades')}
    ${kpi('Avg R', st.n ? fR(st.avgR) : '—', cls(st.avgR), 'profit factor ' + (isFinite(st.pf) ? st.pf.toFixed(2) : '∞'))}
  </div>
  <div class="grid two mt">
    <div class="card"><h3>Equity <span class="mute small">${esc(cur)}</span></h3><svg id="eq" class="chart" height="240"></svg></div>
    <div class="col">${funded.length ? funded.map(fundCard).join('') : `<div class="card"><h3>Discipline</h3>${disciplineHTML(cl)}</div>`}</div>
  </div>
  <div class="grid two mt">
    <div class="card"><h3>Open positions <span class="pill">${open.length}</span></h3>
      ${open.length ? open.map(t => {
        const c = account(t.acct)?.cur || 'USD';
        return `<div class="row click" data-trade="${t.id}">${dirTag(t)}<div class="grow"><b>${esc(t.sym)}</b> <span class="mute">${t.dir} · ${fnum(remQ(t), 4)}${isLot(t) ? ' lot' : ''} · ${esc(account(t.acct)?.name || '')}</span>
        <div class="mute small num">Entry ${plain(t.en)} · Stop ${plain(t.sl) || '—'} · Target ${plain(t.tp) || '—'} · Risk ${riskRaw(t) > 0 ? money(riskRaw(t), c, false) : 'no stop'}</div>
        ${partials(t).length ? `<div class="small ${cls(partialPnl(t))}">Partly closed ${fnum(partQ(t), 4)} of ${fnum(t.qty, 4)} · booked ${money(partialPnl(t), c)}</div>` : ''}</div>
        <button class="btn soft" data-act="close" data-id="${t.id}">Close</button></div>`;
      }).join('') : '<p class="mute">No open trades.</p>'}
    </div>
    <div class="card"><h3>Recent trades <button class="link" data-go="trades">See all</button></h3>
      ${[...closedScoped()].sort(byDate).reverse().slice(0, 6).map(tradeRow).join('') || '<p class="mute">No closed trades yet.</p>'}
    </div>
  </div>`;
}
function tradeRow(t) {
  const v = pnl(t), r = rmul(t);
  return `<div class="row click" data-trade="${t.id}">${dirTag(t)}<div class="grow"><b>${esc(t.sym)}</b> <span class="mute small">${esc(t.setup || '')}</span><div class="mute small">${shortDay(cdate(t))} · ${esc(account(t.acct)?.name || '')}</div></div><div class="r"><b class="num ${cls(v)}">${money(v, viewCur())}</b>${r !== null ? `<div class="small mute num">${fR(r)}</div>` : ''}</div></div>`;
}
function disciplineHTML(cl) {
  const last = [...cl].sort(byDate).slice(-20);
  if (!last.length) return '<p class="mute">Close a few trades to see how well you stick to your plan.</p>';
  const ok = last.filter(t => !(t.mis || []).length && t.ck !== false).length;
  return `<div class="big num">${Math.round(ok / last.length * 100)}%</div><p class="mute">of your last ${last.length} trades followed the plan (no mistakes, checklist done).</p>`;
}
function fundCard(a) {
  const f = fundState(a), pl = phaseList(a), pi = pl.indexOf(a.phase || 'Step 1');
  const tgtPct = f.tgt > 0 ? f.net / f.tgt * 100 : 0;
  const dayRoom = f.dayL > 0 ? Math.max(0, f.dayL + Math.min(0, f.tdy)) : null;
  const cons = a.consist > 0 && f.net > 0 ? f.best / f.net * 100 : null;
  return `<div class="card"><h3>${esc(a.name)} <span class="pill" style="color:var(--purple)">${esc(stepLabel(a))}</span></h3>
    <div class="steps">${pl.map((p, i) => `<span class="${i < pi ? 'd' : i === pi ? 'c' : ''}" title="${esc(p)}"></span>`).join('')}</div>
    ${f.tgt > 0 ? `<div class="meter"><div><span class="mute">Profit target ${money(f.tgt, a.cur, false)}</span><b class="num ${cls(f.net)}">${money(f.net, a.cur)}</b></div>${bar(tgtPct, 'var(--blue)')}</div>` : `<div class="meter"><div><span class="mute">Profit this stage</span><b class="num ${cls(f.net)}">${money(f.net, a.cur)}</b></div></div>`}
    ${f.room !== null ? `<div class="meter"><div><span class="mute">Room to max loss ${money(f.maxL, a.cur, false)}</span><b class="num">${money(f.room, a.cur, false)}</b></div>${bar(f.room / f.maxL * 100, f.room / f.maxL < .3 ? 'var(--loss)' : 'var(--win)')}</div>` : ''}
    ${dayRoom !== null ? `<div class="meter"><div><span class="mute">Daily room ${money(f.dayL, a.cur, false)}</span><b class="num">${money(dayRoom, a.cur, false)}</b></div>${bar(dayRoom / f.dayL * 100, 'var(--purple)')}</div>` : ''}
    <div class="mute small">${a.profDays > 0 ? `Profitable days ${f.profDays} of ${a.profDays}` : `${f.days} trading days`}${cons !== null ? ` · best day is ${Math.round(cons)}% of profit (limit ${fnum(a.consist)}%)` : ''}${a.phase === 'Funded' ? ` · your share ${fnum(a.split ?? 80)}%` : ''}</div>
  </div>`;
}
function drawEquity() {
  const svg = $('eq'); if (!svg) return;
  const cl = [...inRange(closedScoped())].sort(byDate);
  let e = 0; const pts = [0, ...cl.map(t => (e += pnl(t)))];
  const W = svg.clientWidth || 600, H = 240, p = 12, mn = Math.min(...pts), mx = Math.max(...pts);
  if (pts.length < 2) { svg.innerHTML = `<text x="${p}" y="40" fill="var(--mute)" font-size="13">No closed trades in this range yet.</text>`; return; }
  const x = i => p + i * (W - 2 * p) / (pts.length - 1), y = v => H - 26 - (v - mn) / ((mx - mn) || 1) * (H - 46);
  const d = pts.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  const last = pts[pts.length - 1], col = last >= 0 ? 'var(--win)' : 'var(--loss)';
  svg.innerHTML = `<defs><linearGradient id="gf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--blue)" stop-opacity=".3"/><stop offset="1" stop-color="var(--blue)" stop-opacity="0"/></linearGradient></defs>
  <line x1="${p}" x2="${W - p}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)" stroke-dasharray="4 4"/>
  <path d="${d} L${x(pts.length - 1)} ${H - 26} L${x(0)} ${H - 26}Z" fill="url(#gf)"/><path d="${d}" fill="none" stroke="var(--blue)" stroke-width="2.2"/>
  <circle cx="${x(pts.length - 1)}" cy="${y(last)}" r="4" fill="${col}"/>
  <text x="${p}" y="${H - 6}" fill="var(--mute)" font-size="12">${cl.length} trades</text><text x="${W - p}" y="${H - 6}" fill="var(--mute)" font-size="12" text-anchor="end">${esc(money(last, viewCur()))}</text>`;
}

// ---------- Journal: Trades ----------
const TF = { q: '', sym: '', res: '', setup: '', stage: '' };
function viewTrades() {
  const ss = [...new Set(scoped().map(t => t.sym))].sort(), st = [...new Set(scoped().map(t => t.setup).filter(Boolean))].sort();
  return `<div class="top"><h1>Trades</h1><button class="btn" data-act="addTrade">+ Add trade</button></div>
  ${scopeBar()}
  <div class="card"><div class="filters">
    <input id="tq" placeholder="Search symbol, setup, tag or note" value="${esc(TF.q)}" aria-label="Search">
    <select id="tsym" aria-label="Symbol"><option value="">All symbols</option>${ss.map(s => `<option ${s === TF.sym ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
    <select id="tset" aria-label="Setup"><option value="">All setups</option>${st.map(s => `<option ${s === TF.setup ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>
    <select id="tres" aria-label="Result"><option value="">Wins and losses</option><option value="w" ${TF.res === 'w' ? 'selected' : ''}>Wins</option><option value="l" ${TF.res === 'l' ? 'selected' : ''}>Losses</option><option value="o" ${TF.res === 'o' ? 'selected' : ''}>Open</option></select>
  </div>
  <div class="scroll"><table class="stack"><thead><tr><th>Date</th><th>Symbol</th><th>Side</th><th>Setup</th><th>Account</th><th class="r">Size</th><th class="r">Entry</th><th class="r">Exit</th><th class="r">R</th><th class="r">P&amp;L</th></tr></thead><tbody id="tb"></tbody></table></div>
  <p class="mute small" id="tcount"></p></div>`;
}
function fillTrades() {
  const tb = $('tb'); if (!tb) return;
  const q = TF.q.toLowerCase();
  const ts = inRange(scoped()).filter(t => (!q || [t.sym, t.setup, t.notes, ...(t.tags || []), ...(t.mis || [])].join(' ').toLowerCase().includes(q))
    && (!TF.sym || t.sym === TF.sym) && (!TF.setup || t.setup === TF.setup)
    && (!TF.res || (TF.res === 'o' ? isOpen(t) : !isOpen(t) && (TF.res === 'w' ? pnlRaw(t) > 0 : pnlRaw(t) <= 0))))
    .sort(byDate).reverse();
  tb.innerHTML = ts.map(t => {
    const v = pnl(t), r = rmul(t);
    return `<tr data-trade="${t.id}"><td>${shortDay(cdate(t))}${t.time ? ` <span class="mute small">${esc(t.time)}</span>` : ''}</td><td><b>${esc(t.sym)}</b></td><td>${dirTag(t)}</td><td>${esc(t.setup)}</td><td class="mute">${esc(account(t.acct)?.name || '')}</td>
    <td class="r num">${fnum(t.qty, 4)}</td><td class="r num">${plain(t.en)}</td><td class="r num">${isOpen(t) ? '<span class="pill">Open</span>' : plain(t.ex)}</td>
    <td class="r num ${r !== null ? cls(r) : ''}">${r !== null ? fR(r) : '—'}</td><td class="r num ${isOpen(t) ? '' : cls(v)}"><b>${isOpen(t) ? '—' : money(v, viewCur())}</b></td></tr>`;
  }).join('') || `<tr><td colspan="10" class="mute">No trades match.</td></tr>`;
  const net = ts.filter(t => !isOpen(t)).reduce((s, t) => s + pnl(t), 0);
  $('tcount').innerHTML = `${ts.length} trades · net <b class="${cls(net)}">${money(net, viewCur())}</b>`;
}

// ---------- Trade details ----------
function tradeDetail(id) {
  const t = tradesAll().find(x => x.id === id); if (!t) return;
  const a = account(t.acct), c = a?.cur || 'USD', r = rmul(t), rp = riskPct(t), hm = holdMin(t);
  const rows = [['Account', esc(a?.name || '—') + (a && isFunded(a) ? ` <span class="mute">· ${esc(stageAt(a, t.date))}</span>` : '')], ['Opened', `${longDay(t.date)} ${esc(t.time)}`],
    ['Closed', isOpen(t) ? 'Still open' : `${longDay(cdate(t))} ${esc(t.xtime)}`], ['Market', esc(t.mkt) + (t.prod ? ' · ' + esc(t.prod) : '') + (t.lev > 1 ? ` · ${fnum(t.lev)}x` : '')],
    ['Size', fnum(t.qty, 6) + (isLot(t) ? ' lot' : '')], ['Entry', plain(t.en)], ['Exit', isOpen(t) ? '—' : plain(t.ex)], ['Stop', plain(t.sl) || '—'], ['Target', plain(t.tp) || '—'],
    ['Risk', riskRaw(t) > 0 ? money(riskRaw(t), c, false) + (rp ? ` · ${rp.toFixed(2)}%` : '') : 'No stop'], ['Fees', money(-(t.fee || 0) - (t.fund || 0), c)],
    ['Session', esc(session(t) || '—')], ['Held', hm === null ? '—' : hm < 60 ? Math.round(hm) + ' min' : hm < 1440 ? (hm / 60).toFixed(1) + ' h' : (hm / 1440).toFixed(1) + ' days'],
    ['Timeframe', esc(t.tf || '—')], ['Emotion', esc(t.emo || '—')], ['Rating', '★'.repeat(t.rate || 0) + '☆'.repeat(5 - (t.rate || 0))], ['Checklist', t.ck === false ? 'Not done' : 'Done']];
  const v = pnlRaw(t);
  openDialog(`<div class="dhead">${dirTag(t)}<div class="grow"><h2>${esc(t.sym)} ${t.dir}</h2><div class="mute">${esc(t.setup || 'No setup')}</div></div>
    <div class="r"><div class="big2 num ${isOpen(t) ? '' : cls(v)}">${isOpen(t) ? 'Open' : money(v, c)}</div>${r !== null ? `<div class="mute num">${fR(r)}</div>` : ''}</div></div>
    <div class="dl">${rows.map(([k, x]) => `<div><span>${k}</span><b>${x}</b></div>`).join('')}</div>
    ${partials(t).length ? `<h4>Partial closes</h4>${partials(t).map(p => `<div class="row"><span class="grow">${shortDay(p.date)} · ${fnum(p.q, 4)} at ${plain(p.px)}</span><b class="num ${cls(partPnl(t, p))}">${money(partPnl(t, p), c)}</b></div>`).join('')}` : ''}
    ${(t.tags || []).length ? `<h4>Tags</h4><div class="chips">${t.tags.map(x => `<span class="chip on">${esc(x)}</span>`).join('')}</div>` : ''}
    ${(t.mis || []).length ? `<h4>Mistakes</h4><div class="chips">${t.mis.map(x => `<span class="chip bad">${esc(x)}</span>`).join('')}</div>` : ''}
    ${t.notes ? `<h4>Notes</h4><p class="notes">${esc(t.notes)}</p>` : ''}
    ${(t.shots || []).length || (t.shotsAfter || []).length ? `<h4>Screenshots</h4><div class="shots">${[...(t.shots || []).map(s => [s.id, 'Before']), ...(t.shotsAfter || []).map(s => [s.id, 'After'])].map(([pid, l]) => `<figure><div class="ph" data-pic="${esc(pid)}">Loading…</div><figcaption>${l}</figcaption></figure>`).join('')}</div>` : ''}
    <div class="actions">
      <button class="btn soft danger" data-act="delTrade" data-id="${t.id}">Delete</button><span class="grow"></span>
      ${isOpen(t) ? `<button class="btn soft" data-act="close" data-id="${t.id}">Close trade</button>` : ''}
      <button class="btn soft" data-act="dupTrade" data-id="${t.id}">Duplicate</button>
      <button class="btn" data-act="editTrade" data-id="${t.id}">Edit</button>
    </div>`, 'wide');
  loadPics();
}
async function loadPics() {
  for (const el of document.querySelectorAll('[data-pic]')) {
    const u = await picURL(el.dataset.pic);
    if (u) { el.outerHTML = `<a href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="Trade screenshot"></a>`; }
    else el.textContent = S.demo ? 'Screenshots load from your Drive' : 'Not in Drive yet (sync the phone)';
  }
}

// ---------- Journal: Calendar ----------
let calYM = today().slice(0, 7);
function viewCalendar() {
  const ev = bookedEvents(scoped()).filter(e => e.day.startsWith(calYM));
  const by = {}; for (const e of ev) by[e.day] = (by[e.day] || 0) + e.v;
  const n = {}; for (const e of ev) if (!e.partial) n[e.day] = (n[e.day] || 0) + 1;
  const first = parseDay(calYM + '-01'), padN = (first.getDay() + 6) % 7, days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const tot = Object.values(by).reduce((a, b) => a + b, 0), wins = Object.values(by).filter(v => v > 0).length;
  const cells = [];
  for (let i = 0; i < padN; i++) cells.push('<div class="day x"></div>');
  for (let d = 1; d <= days; d++) {
    const k = calYM + '-' + pad2(d), v = by[k];
    cells.push(`<button class="day ${v > 0 ? 'g' : v < 0 ? 'r' : ''} ${k === today() ? 'now' : ''}" data-day="${k}"><span class="mute">${d}</span>${v !== undefined ? `<strong class="num ${cls(v)}">${money(v, viewCur())}</strong><span class="mute small">${n[k] ? n[k] + ' trade' + (n[k] === 1 ? '' : 's') : 'partial close'}</span>` : ''}</button>`);
  }
  return `<div class="top"><h1>${monthName(calYM)}</h1><button class="btn soft" data-cal="-1" aria-label="Previous month">‹</button><button class="btn soft" data-cal="0">Today</button><button class="btn soft" data-cal="1" aria-label="Next month">›</button></div>
  ${scopeBar(false)}
  <div class="grid kpis">${kpi('Month P&L', money(tot, viewCur()), cls(tot))}${kpi('Green days', wins + ' of ' + Object.keys(by).length)}${kpi('Best day', Object.keys(by).length ? money(Math.max(...Object.values(by)), viewCur()) : '—', 'win')}${kpi('Worst day', Object.keys(by).length ? money(Math.min(...Object.values(by)), viewCur()) : '—', 'loss')}</div>
  <div class="card mt"><div class="cal">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<b>${d}</b>`).join('')}${cells.join('')}</div></div>`;
}
function dayDialog(day) {
  const ev = bookedEvents(scoped()).filter(e => e.day === day), note = (S.D.days || {})[day];
  const tot = ev.reduce((s, e) => s + e.v, 0);
  openDialog(`<h2>${longDay(day)}</h2><p class="${cls(tot)} big2 num">${money(tot, viewCur())}</p>
    ${ev.map(e => `<div class="row click" data-trade="${e.t.id}">${dirTag(e.t)}<span class="grow"><b>${esc(e.t.sym)}</b> <span class="mute small">${e.partial ? 'partial close' : esc(e.t.setup || '')}</span></span><b class="num ${cls(e.v)}">${money(e.v, viewCur())}</b></div>`).join('') || '<p class="mute">No trades this day.</p>'}
    ${note && (note.pre || note.post) ? `<h4>Day notes</h4>${note.pre ? `<p class="notes"><b>Before:</b> ${esc(note.pre)}</p>` : ''}${note.post ? `<p class="notes"><b>After:</b> ${esc(note.post)}</p>` : ''}` : ''}
    <div class="actions"><span class="grow"></span><button class="btn" data-act="addTrade" data-day="${day}">+ Add trade on this day</button></div>`);
}

// ---------- Journal: Stats ----------
function groupBars(title, groups, cur) {
  const rows = Object.entries(groups).map(([k, ts]) => ({ k, n: ts.length, w: ts.filter(t => pnl(t) > 0).length, p: ts.reduce((s, t) => s + pnl(t), 0) })).sort((a, b) => b.p - a.p);
  if (!rows.length) return '';
  const mx = Math.max(...rows.map(r => Math.abs(r.p)), 1);
  return `<div class="card"><h3>${title}</h3>${rows.map(r => `<div class="meter"><div><span>${esc(r.k)} <span class="mute small">· ${r.n} · ${Math.round(r.w / r.n * 100)}% win</span></span><b class="num ${cls(r.p)}">${money(r.p, cur)}</b></div>${bar(Math.abs(r.p) / mx * 100, r.p >= 0 ? 'var(--win)' : 'var(--loss)')}</div>`).join('')}</div>`;
}
function group(ts, key) { const g = {}; for (const t of ts) for (const k of [].concat(key(t))) if (k) (g[k] = g[k] || []).push(t); return g; }
function viewStats() {
  const cl = inRange(closedScoped()), s = stats(cl), cur = viewCur();
  if (!cl.length) return `<div class="top"><h1>Stats</h1></div>${scopeBar()}${empty('No closed trades in this range', 'Pick a longer range or another account.')}`;
  const rs = cl.map(rmul).filter(v => v !== null), buckets = [[-Infinity, -1, '< -1R'], [-1, -0.5, '-1 to -0.5R'], [-0.5, 0, '-0.5 to 0R'], [0, 1, '0 to 1R'], [1, 2, '1 to 2R'], [2, 3, '2 to 3R'], [3, Infinity, '3R +']];
  const bc = buckets.map(([a, b, l]) => [l, rs.filter(v => v >= a && v < b).length, a < 0]), bmx = Math.max(1, ...bc.map(b => b[1]));
  const mis = {}; for (const t of cl) for (const m of t.mis || []) mis[m] = (mis[m] || 0) + Math.min(0, pnl(t));
  const misRows = Object.entries(mis).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]);
  const wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return `<div class="top"><h1>Stats</h1></div>${scopeBar()}
  <div class="grid kpis">${kpi('Net P&L', money(s.net, cur), cls(s.net), s.n + ' trades')}${kpi('Win rate', Math.round(s.wr) + '%', '', `avg win ${money(s.aw, cur, false)} · avg loss ${money(s.al, cur, false)}`)}${kpi('Profit factor', isFinite(s.pf) ? s.pf.toFixed(2) : '∞', s.pf >= 1 ? 'win' : 'loss', 'expectancy ' + money(s.exp, cur))}${kpi('Max drawdown', money(-s.dd, cur), 'loss', `best run ${s.bw} wins · worst ${s.bl} losses`)}</div>
  <div class="grid three mt">
    ${groupBars('By setup', group(cl, t => t.setup || 'No setup'), cur)}
    ${groupBars('By symbol', group(cl, t => t.sym), cur)}
    ${groupBars('By session', group(cl, t => session(t) || 'No time'), cur)}
    ${groupBars('By weekday', group(cl, t => wd[(parseDay(t.date).getDay() + 6) % 7]), cur)}
    ${groupBars('By emotion', group(cl, t => t.emo || 'Calm'), cur)}
    ${groupBars('By tag', group(cl, t => t.tags || []), cur)}
    <div class="card"><h3>R distribution</h3>${rs.length ? bc.map(([l, n, neg]) => `<div class="hrow"><span class="mute small">${l}</span>${bar(n / bmx * 100, neg ? 'var(--loss)' : 'var(--win)')}<b class="num small">${n}</b></div>`).join('') : '<p class="mute">Add stops to your trades to see R.</p>'}</div>
    <div class="card"><h3>Mistake cost</h3>${misRows.length ? misRows.map(([m, v]) => `<div class="row"><span class="grow">${esc(m)}</span><b class="num loss">${money(v, cur)}</b></div>`).join('') : '<p class="mute">No losing trades with mistakes marked.</p>'}</div>
  </div>`;
}

// ---------- Journal: Accounts ----------
function viewAccounts() {
  if (!accts().length) return `<div class="top"><h1>Accounts</h1></div>${empty('No accounts yet', 'Add accounts in the iPhone app. They show here after it syncs.')}`;
  return `<div class="top"><h1>Accounts</h1></div>
  <div class="grid cards">${accts().map(a => {
    const eq = equity(a), f = isFunded(a) ? fundState(a) : null, paid = paidBefore(a);
    return `<div class="card"><h3>${esc(a.name)} <span class="pill">${isFunded(a) ? esc(stepLabel(a)) : esc(a.type || 'Real')}</span></h3>
      <div class="mute small">${esc(a.plat || '')} · ${esc(a.cur || 'USD')} · started ${money(a.bal, a.cur, false)}</div>
      <div class="big num">${money(eq, a.cur, false)}</div>
      <div class="mute small">${money(eq - a.bal + paid, a.cur)} all time${paid ? ` · ${money(paid, a.cur, false)} paid out` : ''}</div>
      ${f && f.tgt > 0 ? `<div class="meter mt"><div><span class="mute">Target</span><b class="num">${Math.round(f.net / f.tgt * 100)}%</b></div>${bar(f.net / f.tgt * 100, 'var(--blue)')}</div>` : ''}
      ${isFunded(a) ? `<div class="actions"><button class="btn soft" data-act="payout" data-id="${a.id}">Log payout</button></div>` : ''}
      ${(a.payouts || []).length ? `<details><summary class="mute small">${a.payouts.length} payout${a.payouts.length > 1 ? 's' : ''}</summary>${[...a.payouts].sort((x, y) => y.date < x.date ? -1 : 1).map(p => `<div class="row"><span class="grow mute">${shortDay(p.date)}</span><b class="num">${money(p.amt, a.cur, false)}</b><button class="icon-btn" data-act="delPayout" data-id="${a.id}" data-p="${p.id}" aria-label="Remove payout">✕</button></div>`).join('')}</details>` : ''}
    </div>`;
  }).join('')}</div>
  <p class="mute small mt">Account rules, risk levels and steps are edited in the iPhone app.</p>`;
}

// ---------- Lot size ----------
const CALC = { acct: 0, bal: '', rp: '0.5', ra: '', last: 'rp', sym: 'XAUUSD', mode: 'dist', dist: '', en: '', sl: '', cs: '', step: '0.01' };
function viewCalc() {
  if (!CALC.acct && accts().length) { const c = S.D.calc || {}; CALC.acct = c.acct || accts()[0].id; CALC.rp = plain(c.rp) || '0.5'; CALC.sym = c.sym || 'XAUUSD'; CALC.mode = c.mode || 'dist'; setCalcAcct(CALC.acct); setCalcSym(CALC.sym); }
  if (!CALC.cs) setCalcSym(CALC.sym);
  return `<div class="top"><h1>Lot size</h1></div>
  <div class="grid two">
    <div class="card"><form class="form" id="calcForm" onsubmit="return false">
      <label>Account<select id="c_acct">${accts().length ? acctOptions(CALC.acct, false) : '<option value="0">No accounts</option>'}</select></label>
      <label>Balance<input id="c_bal" inputmode="decimal" value="${esc(CALC.bal)}"></label>
      <label>Risk %<input id="c_rp" inputmode="decimal" value="${esc(CALC.rp)}"></label>
      <label>Risk amount<input id="c_ra" inputmode="decimal" value="${esc(CALC.ra)}"></label>
      <label>Symbol<input id="c_sym" list="symList" value="${esc(CALC.sym)}"></label>
      <label>Contract size<input id="c_cs" inputmode="decimal" value="${esc(CALC.cs)}"></label>
      <div class="full seg" id="c_mode"><button type="button" data-mode="dist" class="${CALC.mode === 'dist' ? 'on' : ''}">Stop distance</button><button type="button" data-mode="prices" class="${CALC.mode === 'prices' ? 'on' : ''}">Entry and stop</button></div>
      ${CALC.mode === 'dist' ? `<label class="full">Stop distance (in price)<input id="c_dist" inputmode="decimal" value="${esc(CALC.dist)}" placeholder="e.g. 2.5 for gold"></label>`
      : `<label>Entry<input id="c_en" inputmode="decimal" value="${esc(CALC.en)}"></label><label>Stop<input id="c_sl" inputmode="decimal" value="${esc(CALC.sl)}"></label>`}
    </form></div>
    <div class="card result"><span class="mute">Lot size</span><div class="huge num" id="c_out">—</div><div class="mute num" id="c_sub"></div>
      <button class="btn mt" style="background:var(--purple)" data-act="saveCalc">Save to history</button></div>
  </div>
  <datalist id="symList">${syms().map(s => `<option value="${esc(s.sym)}">`).join('')}</datalist>`;
}
function setCalcAcct(id) { const a = account(+id); CALC.acct = +id; if (a) CALC.bal = plain(Math.round(equity(a) * 100) / 100); syncRisk(); }
function setCalcSym(s) { CALC.sym = cleanSym(s); const si = symInfo(CALC.sym); CALC.cs = si ? plain(si.cs) : (CALC.cs || '1'); CALC.step = si?.step ? plain(si.step) : '0.01'; }
function syncRisk() {
  const b = num(CALC.bal);
  if (CALC.last === 'rp') { const p = num(CALC.rp); CALC.ra = b > 0 && p > 0 ? plain(Math.round(b * p) / 100) : ''; }
  else { const r = num(CALC.ra); CALC.rp = b > 0 && r > 0 ? plain(Math.round(r / b * 1e4) / 100) : ''; }
}
function calcResult() {
  const risk = num(CALC.ra), c = num(CALC.cs), stp = num(CALC.step) || 0.01;
  if (!(risk > 0) || !(c > 0)) return null;
  const e = num(CALC.en), s = num(CALC.sl);
  const dd = CALC.mode === 'dist' ? num(CALC.dist) : (e > 0 && s > 0 ? Math.abs(e - s) : 0);
  if (!(dd > 0)) return null;
  const u = CALC.sym; let cv = 1;
  if (u.startsWith('USD') && !u.endsWith('USD') && u.length === 6) { if (CALC.mode === 'prices' && e > 0) cv = 1 / e; else return { needPrices: true }; }
  const perLot = dd * c * cv, exact = risk / perLot, rounded = Math.floor(exact / stp + 1e-9) * stp;
  return { exact, rounded, dec: Math.max(0, -Math.floor(Math.log10(stp))), dist: dd, perLot, risk };
}
function showCalc() {
  const r = calcResult(), cur = account(CALC.acct)?.cur || 'USD';
  if (!$('c_out')) return;
  if (r && r.needPrices) { $('c_out').textContent = '—'; $('c_sub').textContent = 'For USD-first pairs like USDJPY, use Entry and stop.'; return; }
  $('c_out').textContent = r ? r.rounded.toFixed(r.dec) : '—';
  $('c_sub').textContent = r ? `Risking ${money(r.risk, cur, false)} · ${money(r.perLot, cur, false)} per lot on this stop · exact ${r.exact.toFixed(4)}` : 'Fill in balance, risk and stop.';
  for (const k of ['c_rp', 'c_ra']) { const el = $(k); if (el && document.activeElement !== el) el.value = CALC[k === 'c_rp' ? 'rp' : 'ra']; }
}
function viewCalcHist() {
  const h = S.D.calcHist || [];
  return `<div class="top"><h1>Lot size history</h1>${h.length ? '<button class="btn soft danger" data-act="clearCalc">Clear all</button>' : ''}</div>
  ${h.length ? `<div class="card"><table class="stack"><thead><tr><th>When</th><th>Symbol</th><th>Account</th><th class="r">Risk</th><th class="r">Stop</th><th class="r">Lot</th><th></th></tr></thead><tbody>
  ${h.map(e => `<tr><td>${shortDay(e.date)} <span class="mute small">${esc(e.time || '')}</span></td><td><b>${esc(e.sym)}</b></td><td class="mute">${esc(e.acct || '')}</td><td class="r num">${money(e.risk, e.cur || 'USD', false)} <span class="mute small">${fnum(e.rp)}%</span></td><td class="r num">${plain(e.dist)}</td><td class="r num"><b style="color:var(--purple)">${fnum(e.lot, 4)}</b></td><td class="r"><button class="icon-btn" data-act="delCalc" data-id="${esc(e.id)}" aria-label="Delete">✕</button></td></tr>`).join('')}
  </tbody></table></div>` : empty('No saved lot sizes', 'Use Save to history on the calculator.')}`;
}

// ---------- Money ----------
let mYM = today().slice(0, 7);
function viewMoney() {
  const m = M();
  if (!(m.accts || []).length) return `<div class="top"><h1>Money</h1></div>${empty('Money is not set up yet', 'Set up your accounts and budgets in the iPhone app first. Then you can add entries here too.')}`;
  const st = mStats(mYM), isNow = mYM === today().slice(0, 7);
  const first = parseDay(mYM + '-01'), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), dayN = isNow ? new Date().getDate() : days, pace = dayN / days;
  const nw = (m.accts || []).reduce((s, a) => s + acctBal(a.id), 0);
  return `<div class="top"><h1>Money</h1><button class="btn soft" data-mon="-1" aria-label="Previous month">‹</button><span class="pill">${monthName(mYM)}</span><button class="btn soft" data-mon="1" aria-label="Next month">›</button><button class="btn money" data-act="addMoney">+ Add entry</button></div>
  <div class="grid kpis">
    ${kpi('Left to spend', lkr(st.left), st.left < 0 ? 'loss' : 'money-c', isNow ? (st.income > 0 ? `${days - dayN} days left · about ${lkr(Math.max(0, st.left) / Math.max(1, days - dayN + 1))} a day` : 'add this month\'s income') : 'month closed')}
    ${kpi('Income', lkr(st.income), 'win')}${kpi('Spent', lkr(st.spent), 'loss')}${kpi('Net worth', lkr(nw), '', 'all money accounts')}
  </div>
  <div class="grid two mt">
    <div class="col">
      ${(m.budgets || []).length ? `<div class="card"><h3>Budgets <span class="mute small">${isNow ? Math.round(pace * 100) + '% of the month gone' : ''}</span></h3>${m.budgets.map(b => {
        const sp = st.byCat[b.cat] || 0, p = b.amt > 0 ? sp / b.amt : 0;
        return `<div class="meter"><div><span>${esc(b.cat)}</span><span class="num ${p > 1 ? 'loss' : 'mute'}">${lkr(sp)} of ${lkr(b.amt)}</span></div>${bar(p * 100, p > 1 ? 'var(--loss)' : p > pace + 0.1 ? '#f59e0b' : 'var(--money)')}</div>`;
      }).join('')}</div>` : ''}
      ${(m.funds || []).length ? `<div class="card"><h3>Set-asides</h3>${m.funds.map(f => {
        const b = fundBal(f.name);
        return `<div class="meter"><div><span>${esc(f.name)} <span class="mute small">${f.monthly ? lkr(f.monthly) + '/month' : ''}${f.due ? ' · due ' + shortDay(f.due) : ''}</span></span><span class="num">${lkr(b)}${f.target ? ' <span class="mute">of ' + lkr(f.target) + '</span>' : ''}</span></div>${f.target ? bar(b / f.target * 100, 'var(--blue)') : ''}</div>`;
      }).join('')}</div>` : ''}
    </div>
    <div class="col">
      <div class="card"><h3>Accounts</h3>${m.accts.map(a => `<div class="row"><span class="badge" style="background:${mColor(a.name)}">${esc(initials(a.name))}</span><span class="grow">${esc(a.name)}${a.note ? ` <span class="mute small">${esc(a.note)}</span>` : ''}</span><b class="num">${lkr(acctBal(a.id))}</b></div>`).join('')}</div>
      <div class="card"><h3>This month <button class="link" data-go="moneyEntries">All entries</button></h3>${[...st.ts].sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 8).map(moneyRow).join('') || '<p class="mute">No entries this month.</p>'}</div>
      ${Object.keys(st.byCat).length ? `<div class="card"><h3>Where it went</h3>${Object.entries(st.byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="hrow"><span class="small">${esc(k)}</span>${bar(v / st.spent * 100, mColor(k))}<b class="num small">${lkr(v)}</b></div>`).join('')}</div>` : ''}
    </div>
  </div>
  <p class="mute small mt">All amounts in LKR.</p>`;
}
const initials = s => String(s).split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase() || '?';
function mColor(s) {
  if (s === 'Salary') return '#0b7a43'; if (s === 'Trading') return '#2453ff'; if (!s || s === 'Other') return '#9aa0ad';
  const pal = ['#2453ff', '#0b7a43', '#e5484d', '#b06cff', '#f59e0b', '#0ea5a4', '#ec4899', '#64748b'];
  let h = 7; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0; return pal[h % pal.length];
}
const TYPE_NAME = { income: 'Income', expense: 'Spent', transfer: 'Moved', save: 'Set aside', use: 'Paid from set-aside' };
function moneyRow(t) {
  const plus = t.type === 'income', minus = t.type === 'expense' || t.type === 'use';
  const where = t.type === 'transfer' ? `${esc(mAcct(t.from)?.name || '?')} → ${esc(mAcct(t.to)?.name || '?')}` : t.type === 'save' || t.type === 'use' ? esc(t.fund) : esc(mAcct(t.acct)?.name || '');
  return `<div class="row click" data-money="${esc(t.id)}"><span class="badge" style="background:${mColor(t.cat || t.fund || t.type)}">${esc(initials(t.cat || t.fund || TYPE_NAME[t.type]))}</span><div class="grow"><b>${esc(t.note || t.cat || TYPE_NAME[t.type])}</b><div class="mute small">${shortDay(t.date)} · ${TYPE_NAME[t.type] || t.type}${where ? ' · ' + where : ''}</div></div><b class="num ${plus ? 'win' : ''}">${plus ? '+' : minus ? '-' : ''}${lkr(t.amt)}</b></div>`;
}
const MF = { q: '', type: '' };
function viewMoneyEntries() {
  const q = MF.q.toLowerCase();
  const ts = [...(M().tx || [])].filter(t => (!MF.type || t.type === MF.type) && (!q || [t.note, t.cat, t.fund].join(' ').toLowerCase().includes(q))).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
  const months = {}; for (const t of ts) (months[t.date.slice(0, 7)] = months[t.date.slice(0, 7)] || []).push(t);
  return `<div class="top"><h1>Entries</h1><button class="btn money" data-act="addMoney">+ Add entry</button></div>
  <div class="filters"><input id="mq" placeholder="Search notes and categories" value="${esc(MF.q)}" aria-label="Search entries"><select id="mtype" aria-label="Type"><option value="">All types</option>${Object.entries(TYPE_NAME).map(([k, v]) => `<option value="${k}" ${MF.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
  ${Object.entries(months).map(([ym, list]) => `<div class="card mb"><h3>${monthName(ym)} <span class="mute small">${list.length} entries</span></h3>${list.map(moneyRow).join('')}</div>`).join('') || empty('No entries', 'Nothing matches, or nothing logged yet.')}`;
}
function viewMoneyPlan() {
  const m = M(), sal = mAcct(m.salaryAcct);
  const plan = (m.accts || []).filter(a => a.id !== m.salaryAcct).map(a => {
    const b = (m.budgets || []).filter(x => x.acct === a.id).reduce((s, x) => s + x.amt, 0), f = (m.funds || []).filter(x => x.acct === a.id).reduce((s, x) => s + x.monthly, 0);
    return { a, amt: b + f };
  }).filter(p => p.amt > 0);
  return `<div class="top"><h1>Plan</h1></div>
  <div class="grid two">
    <div class="card"><h3>Payday</h3><div class="big num">${lkr(m.income || 0)}</div><div class="mute small">Monthly income${sal ? ' · lands in ' + esc(sal.name) : ''}</div>
      ${plan.length ? `<h4>Move on payday</h4>${plan.map(p => `<div class="row"><span class="grow">${esc(p.a.name)}</span><b class="num">${lkr(p.amt)}</b></div>`).join('')}` : ''}</div>
    <div class="card"><h3>Budgets</h3>${(m.budgets || []).map(b => `<div class="row"><span class="grow">${esc(b.cat)}</span><span class="mute small">${esc(mAcct(b.acct)?.name || '')}</span><b class="num">${lkr(b.amt)}</b></div>`).join('') || '<p class="mute">None</p>'}</div>
    <div class="card"><h3>Set-asides</h3>${(m.funds || []).map(f => `<div class="row"><span class="grow">${esc(f.name)}</span><span class="mute small">${f.target ? 'goal ' + lkr(f.target) : ''}</span><b class="num">${lkr(f.monthly)}/mo</b></div>`).join('') || '<p class="mute">None</p>'}</div>
    <div class="card"><h3>Bills and subscriptions</h3>${(m.subs || []).map(s => `<div class="row"><span class="grow">${esc(s.name)}</span><span class="mute small">day ${s.day}</span><b class="num">${lkr(s.amt)}</b></div>`).join('') || '<p class="mute">None</p>'}</div>
  </div>
  <p class="mute small mt">Change your plan in the iPhone app. Bills log themselves on the phone on their day.</p>`;
}

// ---------- Settings ----------
function viewSettings() {
  return `<div class="top"><h1>Settings</h1></div>
  <div class="grid two">
    <div class="card"><h3>Google Drive</h3>
      ${S.demo ? `<p>You're looking at <b>sample data</b>. Nothing is saved.</p><p class="mute">To use your real journal, put your Google web client ID in <code>config.js</code> and open this page from your own site.</p>`
      : `<p>Connected. Reading and saving <code>Candlebook/candlebook.json</code> in your Drive, the same file as your iPhone.</p><p class="mute small">Last synced ${S.lastSync ? new Date(S.lastSync).toLocaleTimeString() : '—'}</p>
      <div class="actions"><button class="btn soft" data-act="refresh">Sync now</button><button class="btn soft danger" data-act="signOut">Sign out</button></div>`}
    </div>
    ${backupCard()}
    <div class="card"><h3>How it works with your phone</h3>
      <ul class="mute"><li>Every change here reads the newest file from Drive first, then saves, so the phone's trades are never overwritten.</li><li>Your phone picks up PC changes on its next sync. Open the app or pull to sync.</li><li>If you edit the same trade on both, the newest edit wins.</li><li>Money, payouts and lot size history are saved as a whole: sync the phone before editing them here.</li></ul></div>
    <div class="card"><h3>Install on Windows</h3><p class="mute">In Chrome or Edge, click the install icon at the right of the address bar (or menu → <b>Install Candlebook</b>). It opens in its own window with its own Start menu icon.</p></div>
    <div class="card"><h3>Shortcuts</h3><div class="dl"><div><span>N</span><b>New trade</b></div><div><span>M</span><b>New money entry</b></div><div><span>R</span><b>Sync with Drive</b></div><div><span>1–5</span><b>Journal pages</b></div><div><span>/</span><b>Search trades</b></div></div></div>
  </div>`;
}

const VIEWS = { home: viewHome, trades: viewTrades, calendar: viewCalendar, stats: viewStats, accounts: viewAccounts, calc: viewCalc, calcHist: viewCalcHist, money: viewMoney, moneyEntries: viewMoneyEntries, moneyPlan: viewMoneyPlan, settings: viewSettings };
