// Candlebook for PC: shell, forms and start-up.
'use strict';

// ---------- shell ----------
function render() {
  const v = VIEWS[S.prefs.view] ? S.prefs.view : 'home';
  const sp = SPACES.find(s => s.items.some(i => i[0] === v));
  document.documentElement.style.setProperty('--acc', sp ? sp.c : '#2f6bff');
  $('nav').innerHTML = SPACES.map(s => `<div class="space"><b><i style="background:${s.c}"></i>${s.name}</b>${s.items.map(([k, n, i]) => `<button class="nav ${k === v ? 'on' : ''}" style="--c:${s.c}" data-go="${k}"><svg viewBox="0 0 24 24">${ICON[i]}</svg><span>${n}</span></button>`).join('')}</div>`).join('')
    + `<div class="space"><button class="nav ${v === 'settings' ? 'on' : ''}" style="--c:#8b93a5" data-go="settings"><svg viewBox="0 0 24 24">${ICON.gear}</svg><span>Settings</span></button></div>`;
  $('who').textContent = S.D.name || 'Candlebook';
  const scroll = window.scrollY;
  $('main').innerHTML = VIEWS[v]();
  after(v);
  window.scrollTo(0, scroll);
  document.title = (sp ? (sp.items.find(i => i[0] === v)?.[1] + ' · ') : '') + 'Candlebook';
}
let eqObs = null;
function after(v) {
  if (eqObs) { eqObs.disconnect(); eqObs = null; }
  if ($('eq')) { drawEquity(); eqObs = new ResizeObserver(drawEquity); eqObs.observe($('eq')); }
  if (v === 'trades') {
    fillTrades();
    $('tq').oninput = e => { TF.q = e.target.value; fillTrades(); };
    for (const [id, k] of [['tsym', 'sym'], ['tset', 'setup'], ['tres', 'res']]) $(id).onchange = e => { TF[k] = e.target.value; fillTrades(); };
  }
  if (v === 'calc') {
    const bind = (id, k, f) => { const el = $(id); if (el) el.oninput = () => { CALC[k] = el.value; f && f(); showCalc(); }; };
    bind('c_bal', 'bal', syncRisk); bind('c_rp', 'rp', () => { CALC.last = 'rp'; syncRisk(); }); bind('c_ra', 'ra', () => { CALC.last = 'ra'; syncRisk(); });
    bind('c_cs', 'cs'); bind('c_dist', 'dist'); bind('c_en', 'en'); bind('c_sl', 'sl');
    $('c_sym').onchange = e => { setCalcSym(e.target.value); $('c_sym').value = CALC.sym; $('c_cs').value = CALC.cs; showCalc(); };
    $('c_acct').onchange = e => { setCalcAcct(e.target.value); $('c_bal').value = CALC.bal; showCalc(); };
    showCalc();
  }
  if (v === 'moneyEntries') {
    $('mq').oninput = e => { MF.q = e.target.value; const p = e.target.selectionStart; render(); $('mq').focus(); $('mq').setSelectionRange(p, p); };
    $('mtype').onchange = e => { MF.type = e.target.value; render(); };
  }
  const sa = $('scopeAcct'); if (sa) sa.onchange = e => { S.prefs.acct = +e.target.value; savePrefs(); render(); };
}
function go(v) { S.prefs.view = v; savePrefs(); window.scrollTo(0, 0); if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); render(); }

let toastT = 0;
function toast(msg, bad) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast show' + (bad ? ' bad' : '');
  clearTimeout(toastT); toastT = setTimeout(() => t.className = 'toast', bad ? 6000 : 2600);
}
function setSync(state) {
  const d = $('syncDot'), l = $('syncText');
  if (!d) return;
  d.className = 'dot' + (state === 'error' ? ' bad' : state ? ' busy' : '');
  l.textContent = S.demo ? 'Sample data · not connected' : state === 'error' ? 'Could not reach Drive' : state || ('Synced ' + (S.lastSync ? new Date(S.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''));
}

// ---------- dialogs ----------
function openDialog(html, size) {
  const d = $('dlg'); d.className = size || ''; $('dlgBody').innerHTML = html;
  if (!d.open) d.showModal();
  const f = d.querySelector('input:not([type=hidden]),select,textarea'); if (f && !d.querySelector('.dhead')) f.focus();
}
function closeDialog() { const d = $('dlg'); if (d.open) d.close(); }
const field = (label, input, full) => `<label class="${full ? 'full' : ''}">${label}${input}</label>`;
const inp = (id, val, attrs = '') => `<input id="${id}" value="${esc(val ?? '')}" ${attrs}>`;
const sel = (id, opts, val) => `<select id="${id}">${opts.map(o => { const [v, n] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(n)}</option>`; }).join('')}</select>`;
const fv = id => $(id)?.value ?? '';
const fn = id => num(fv(id));

// ---------- trade form ----------
let TFORM = null;   // { t, pending: {before:[], after:[]} }
function tradeForm(id, opts = {}) {
  if (!accts().length && !S.demo) { toast('Add an account in the iPhone app first.', true); return; }
  const base = id ? clone(tradesAll().find(x => x.id === id)) : null;
  const last = S.D.last || {};
  const t = base || { id: 0, acct: S.prefs.acct || last.acct || accts()[0]?.id || 0, date: opts.day || today(), time: opts.day ? '' : nowHM(), xdate: '', xtime: '', sym: last.sym || 'XAUUSD', mkt: last.mkt || 'Forex', prod: '', lev: 1, dir: 'Long', en: 0, qty: 0, sl: 0, tp: 0, fee: 0, fund: 0, partials: [], setup: '', tf: '', tags: [], emo: 'Calm', mis: [], rate: 3, ck: true, notes: '', shots: [], shotsAfter: [], review: false };
  if (opts.dup) { t.id = 0; t.date = today(); t.time = nowHM(); delete t.ex; t.xdate = ''; t.xtime = ''; t.partials = []; t.shots = []; t.shotsAfter = []; delete t.ovr; delete t.mae; delete t.mfe; t.notes = ''; t.mis = []; }
  TFORM = { t, pending: { shots: [], shotsAfter: [] }, removed: [] };
  const setups = (S.D.setups && S.D.setups.length ? S.D.setups : L.defaultSetups).map(s => s.name);
  const tags = S.D.tags && S.D.tags.length ? S.D.tags : L.defaultTags;
  const chips = (name, list, on) => `<div class="chips" data-chips="${name}">${list.map(x => `<button type="button" class="chip ${on.includes(x) ? 'on' : ''} ${name === 'mis' ? 'badable' : ''}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
  openDialog(`<h2>${base && !opts.dup ? 'Edit trade' : 'Add trade'}</h2>
  <form id="tradeForm" class="form f3" novalidate>
    ${field('Account', sel('f_acct', accts().map(a => [a.id, a.name]), t.acct))}
    ${field('Symbol', inp('f_sym', t.sym, 'list="symList2" autocomplete="off" required'))}
    ${field('Market', sel('f_mkt', L.markets, t.mkt))}
    <div class="full seg" id="f_dir">${['Long', 'Short'].map(d => `<button type="button" data-dir="${d}" class="${t.dir === d ? 'on' : ''} ${d === 'Long' ? 'l' : 's'}">${d === 'Long' ? '↗ Long' : '↘ Short'}</button>`).join('')}</div>
    ${field('Entry date', inp('f_date', t.date, 'type="date"'))}${field('Entry time', inp('f_time', t.time, 'type="time"'))}${field('Size (lots or units)', inp('f_qty', plain(t.qty), 'inputmode="decimal"'))}
    ${field('Entry price', inp('f_en', plain(t.en), 'inputmode="decimal"'))}${field('Stop', inp('f_sl', plain(t.sl), 'inputmode="decimal"'))}${field('Target', inp('f_tp', plain(t.tp), 'inputmode="decimal"'))}
    ${field('Exit price <span class="mute small">(empty = still open)</span>', inp('f_ex', isOpen(t) ? '' : plain(t.ex), 'inputmode="decimal"'))}${field('Exit date', inp('f_xdate', t.xdate, 'type="date"'))}${field('Exit time', inp('f_xtime', t.xtime, 'type="time"'))}
    ${field('Fees', inp('f_fee', plain(t.fee), 'inputmode="decimal"'))}${field('Funding / swap', inp('f_fund', plain(t.fund), 'inputmode="decimal"'))}${field('P&amp;L typed by hand <span class="mute small">(optional)</span>', inp('f_ovr', t.ovr ?? '', 'inputmode="decimal"'))}
    <p class="full mute small num" id="f_calc"></p>
    ${field('Setup', sel('f_setup', [['', 'No setup'], ...[...new Set([...setups, t.setup].filter(Boolean))]], t.setup))}${field('Timeframe', sel('f_tf', [['', '—'], ...L.timeframes], t.tf))}${field('Emotion', sel('f_emo', L.emotions, t.emo))}
    <div class="full"><span class="lbl">Tags</span>${chips('tags', [...new Set([...tags, ...(t.tags || [])])], t.tags || [])}</div>
    <div class="full"><span class="lbl">Mistakes</span>${chips('mis', [...new Set([...L.mistakes, ...(t.mis || [])])], t.mis || [])}</div>
    ${field('Rating', `<div class="stars" id="f_rate">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}" class="${i <= t.rate ? 'on' : ''}" aria-label="${i} stars">★</button>`).join('')}</div>`)}
    <label class="check"><input type="checkbox" id="f_ck" ${t.ck !== false ? 'checked' : ''}> Checklist done before entry</label>
    <label class="check"><input type="checkbox" id="f_rev" ${t.review ? 'checked' : ''}> Mark for review</label>
    ${field('Notes', `<textarea id="f_notes" rows="3">${esc(t.notes)}</textarea>`, true)}
    <div class="full shotsEdit">${['shots', 'shotsAfter'].map(k => `<div><span class="lbl">${k === 'shots' ? 'Before screenshots' : 'After screenshots'}</span><div class="thumbs" id="th_${k}"></div>
      <label class="drop" data-drop="${k}"><input type="file" accept="image/*" multiple data-file="${k}" hidden>Drop, paste (Ctrl+V) or click to add</label></div>`).join('')}</div>
  </form>
  <datalist id="symList2">${syms().map(s => `<option value="${esc(s.sym)}">`).join('')}</datalist>
  <div class="actions"><button class="btn soft" data-act="cancel">Cancel</button><span class="grow"></span><button class="btn" data-act="saveTrade">${base && !opts.dup ? 'Save changes' : 'Add trade'}</button></div>`, 'wide');
  drawThumbs(); formCalc();
  const f = $('tradeForm');
  f.addEventListener('input', formCalc);
  $('f_sym').addEventListener('change', () => { const s = cleanSym(fv('f_sym')); $('f_sym').value = s; $('f_mkt').value = guessMkt(s); formCalc(); });
  $('f_dir').onclick = e => { const b = e.target.closest('[data-dir]'); if (!b) return; TFORM.t.dir = b.dataset.dir; [...$('f_dir').children].forEach(x => x.classList.toggle('on', x === b)); formCalc(); };
  $('f_rate').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; TFORM.t.rate = +b.dataset.r; [...$('f_rate').children].forEach(x => x.classList.toggle('on', +x.dataset.r <= TFORM.t.rate)); };
  f.querySelectorAll('[data-chips]').forEach(box => box.onclick = e => { const b = e.target.closest('.chip'); if (b) b.classList.toggle('on'); });
  f.querySelectorAll('[data-file]').forEach(i => i.onchange = () => { addPending(i.dataset.file, i.files); i.value = ''; });
  f.querySelectorAll('[data-drop]').forEach(z => {
    z.ondragover = e => { e.preventDefault(); z.classList.add('over'); };
    z.ondragleave = () => z.classList.remove('over');
    z.ondrop = e => { e.preventDefault(); z.classList.remove('over'); addPending(z.dataset.drop, e.dataTransfer.files); };
  });
}
function addPending(k, files) {
  for (const f of files || []) if (f.type.startsWith('image/')) TFORM.pending[k].push({ file: f, url: URL.createObjectURL(f) });
  drawThumbs();
}
function drawThumbs() {
  for (const k of ['shots', 'shotsAfter']) {
    const box = $('th_' + k); if (!box) continue;
    const saved = (TFORM.t[k] || []).map(s => `<div class="thumb"><div class="ph" data-pic="${esc(s.id)}">…</div><button type="button" data-rm="${k}|s|${esc(s.id)}" aria-label="Remove">✕</button></div>`);
    const pend = TFORM.pending[k].map((p, i) => `<div class="thumb"><img src="${p.url}" alt="New screenshot"><button type="button" data-rm="${k}|p|${i}" aria-label="Remove">✕</button></div>`);
    box.innerHTML = saved.concat(pend).join('');
  }
  document.querySelectorAll('#tradeForm [data-pic]').forEach(async el => { const u = await picURL(el.dataset.pic); el.outerHTML = u ? `<img src="${u}" alt="Screenshot">` : '<div class="ph">In Drive</div>'; });
  document.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => {
    const [k, kind, x] = b.dataset.rm.split('|');
    if (kind === 'p') TFORM.pending[k].splice(+x, 1);
    else { TFORM.t[k] = TFORM.t[k].filter(s => s.id !== x); TFORM.removed.push(x); }
    drawThumbs();
  });
}
function readTradeForm() {
  const t = TFORM.t, sym = cleanSym(fv('f_sym'));
  const n = (id, d = 0) => { const v = fn(id); return isNaN(v) ? d : v; };
  Object.assign(t, { acct: +fv('f_acct'), sym, mkt: fv('f_mkt'), date: fv('f_date') || today(), time: fv('f_time'), qty: n('f_qty'), en: n('f_en'), sl: n('f_sl'), tp: n('f_tp'), fee: n('f_fee'), fund: n('f_fund'),
    setup: fv('f_setup'), tf: fv('f_tf'), emo: fv('f_emo'), ck: $('f_ck').checked, review: $('f_rev').checked, notes: fv('f_notes'),
    tags: [...document.querySelectorAll('[data-chips=tags] .chip.on')].map(b => b.dataset.v), mis: [...document.querySelectorAll('[data-chips=mis] .chip.on')].map(b => b.dataset.v) });
  const ex = fn('f_ex');
  if (isNaN(ex)) { delete t.ex; t.xdate = ''; t.xtime = ''; } else { t.ex = ex; t.xdate = fv('f_xdate') || t.date; t.xtime = fv('f_xtime'); }
  const ov = fn('f_ovr'); if (isNaN(ov)) delete t.ovr; else t.ovr = ov;
  if (isLot(t)) { const si = symInfo(sym); if (si && si.cs > 0 && !(t.cs > 0)) t.cs = si.cs; } else delete t.cs;
  return t;
}
function formCalc() {
  if (!$('f_calc')) return;
  const t = readTradeForm(), a = account(t.acct), c = a?.cur || 'USD';
  const bits = [];
  if (riskRaw(t) > 0) { const rp = a ? riskRaw(t) / Math.max(1, equity(a)) * 100 : null; bits.push('Risk ' + money(riskRaw(t), c, false) + (rp ? ` (${rp.toFixed(2)}% of balance)` : '')); }
  if (t.sl && t.tp && t.en !== t.sl) bits.push('Plan ' + (Math.abs(t.tp - t.en) / Math.abs(t.en - t.sl)).toFixed(2) + 'R');
  if (!isOpen(t) && t.qty > 0) { const v = pnlRaw(t); bits.push(`<b class="${cls(v)}">P&L ${money(v, c)}</b>` + (rmul(t) !== null ? ` · ${fR(rmul(t))}` : '')); }
  if (isLot(t)) bits.push(`Contract size ${fnum(csz(t), 0)}`);
  $('f_calc').innerHTML = bits.join(' · ');
}
async function saveTrade() {
  const t = readTradeForm();
  if (!t.sym) return toast('Type a symbol.', true);
  if (!(t.en > 0)) return toast('Type the entry price.', true);
  if (!(t.qty > 0)) return toast('Type the size.', true);
  if (!isOpen(t) && t.xdate < t.date) return toast('The exit date is before the entry date.', true);
  const btn = document.querySelector('[data-act=saveTrade]'); if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
  try {
    const added = { map: {} };
    for (const k of ['shots', 'shotsAfter']) for (const p of TFORM.pending[k]) { const [pid, fid] = await addPicture(p.file); t[k] = [...(t[k] || []), { id: pid }]; if (fid) added.map[pid] = fid; }
    const isNew = !t.id;
    const ok = await commit(isNew ? 'Trade added' : 'Trade saved', R => {
      const tr = clone(t); tr.upd = nowSec();
      if (isNew) { const ids = R.trades.map(x => x.id).concat(R.deleted || []); tr.id = Math.max(Math.floor(nowSec()), ...ids, 0) + 1; }
      const i = R.trades.findIndex(x => x.id === tr.id);
      if (i >= 0) R.trades[i] = tr; else R.trades.push(tr);
      R.driveMap = Object.assign(R.driveMap || {}, added.map);
      R.last = Object.assign(R.last || {}, { acct: tr.acct, sym: tr.sym, mkt: tr.mkt, prod: tr.prod, lev: tr.lev });
    });
    if (ok) { closeDialog(); removeDrivePics(TFORM.removed); }
  } finally { if (btn) { btn.disabled = false; btn.textContent = 'Save'; } }
}
async function removeDrivePics(pids) {
  if (!pids.length || S.demo) return;
  const ids = pids.map(p => (S.D.driveMap || {})[p]).filter(Boolean);
  for (const id of ids) { try { await api('DELETE', 'drive/v3/files/' + id, { as: 'none' }); } catch { } }
  if (ids.length) await commit('Old screenshots removed', R => { for (const p of pids) delete (R.driveMap || {})[p]; });
}

// ---------- close / delete ----------
function closeForm(id) {
  const t = tradesAll().find(x => x.id === id); if (!t) return;
  const c = account(t.acct)?.cur || 'USD';
  openDialog(`<h2>Close ${esc(t.sym)} ${t.dir}</h2><p class="mute">Open ${fnum(remQ(t), 4)}${isLot(t) ? ' lot' : ''} · entry ${plain(t.en)}</p>
  <form class="form" id="closeForm" onsubmit="return false">
    ${field('Exit price', inp('x_px', '', 'inputmode="decimal" autofocus'))}${field('Size to close', inp('x_q', plain(remQ(t)), 'inputmode="decimal"'))}
    ${field('Date', inp('x_date', today(), 'type="date"'))}${field('Time', inp('x_time', nowHM(), 'type="time"'))}
    <p class="full num" id="x_out"></p>
  </form><p class="mute small">Close less than the full size to take a partial close. It books to the account straight away, like on the phone.</p>
  <div class="actions"><button class="btn soft" data-act="cancel">Cancel</button><span class="grow"></span><button class="btn" data-act="doClose" data-id="${id}">Close</button></div>`);
  const upd = () => {
    const px = fn('x_px'), q = Math.min(fn('x_q'), remQ(t));
    if (!(px > 0) || !(q > 0)) { $('x_out').textContent = ''; return; }
    const v = partPnl(t, { q, px }), full = q >= remQ(t) - 1e-9;
    $('x_out').innerHTML = `${full ? 'Full close' : 'Partial close'} · <b class="${cls(v)}">${money(v, c)}</b>${full ? ' before fees' : ''}`;
  };
  $('closeForm').oninput = upd;
}
async function doClose(id) {
  const px = fn('x_px'), q0 = fn('x_q'), date = fv('x_date') || today(), time = fv('x_time');
  if (!(px > 0)) return toast('Type the exit price.', true);
  if (!(q0 > 0)) return toast('Type the size to close.', true);
  const ok = await commit('Trade closed', R => {
    const t = R.trades.find(x => x.id === id); if (!t) throw new Error('This trade was deleted on another device.');
    if (!isOpen(t)) throw new Error('This trade was already closed on another device.');
    const q = Math.min(q0, remQ(t));
    if (q >= remQ(t) - 1e-9) { t.ex = px; t.xdate = date; t.xtime = time; }
    else { t.partials = [...(t.partials || []), { q, px, date }]; }
    t.upd = nowSec();
  });
  if (ok) closeDialog();
}
function delTrade(id) {
  const t = tradesAll().find(x => x.id === id); if (!t) return;
  openDialog(`<h2>Delete this trade?</h2><p>${esc(t.sym)} ${t.dir} from ${longDay(t.date)}. It's also removed from your iPhone on its next sync, with its screenshots. This can't be undone.</p>
  <div class="actions"><button class="btn soft" data-act="cancel">Keep it</button><span class="grow"></span><button class="btn danger-solid" data-act="doDel" data-id="${id}">Delete trade</button></div>`);
}
async function doDel(id) {
  const t = tradesAll().find(x => x.id === id);
  const pids = t ? [...(t.shots || []), ...(t.shotsAfter || [])].map(s => s.id) : [];
  const ok = await commit('Trade deleted', R => {
    R.trades = R.trades.filter(x => x.id !== id);
    R.deleted = [...new Set([...(R.deleted || []), id])];
  });
  if (ok) { closeDialog(); removeDrivePics(pids); }
}

// ---------- payouts ----------
function payoutForm(aid) {
  const a = account(aid); if (!a) return;
  const f = fundState(a), profit = Math.max(0, f.eq - a.bal);
  openDialog(`<h2>Log a payout from ${esc(a.name)}</h2><p class="mute">The amount is taken off the account. Payouts aren't losses, so your stats stay correct.</p>
  <form class="form" id="payForm" onsubmit="return false">${field('Amount (' + esc(a.cur) + ')', inp('p_amt', '', 'inputmode="decimal" autofocus'))}${field('Date', inp('p_date', today(), 'type="date"'))}<p class="full mute small" id="p_out"></p></form>
  ${profit > 0 ? `<button class="link" data-act="payAll" data-v="${Math.round(profit * 100) / 100}">Use all profit: ${money(profit, a.cur, false)}</button>` : ''}
  <div class="actions"><button class="btn soft" data-act="cancel">Cancel</button><span class="grow"></span><button class="btn" data-act="doPayout" data-id="${aid}">Add payout</button></div>`);
  $('payForm').oninput = () => { const v = fn('p_amt'); $('p_out').innerHTML = v > 0 ? `You receive ${fnum(a.split ?? 80)}%: <b class="win">${money(v * (a.split ?? 80) / 100, a.cur, false)}</b> · firm keeps ${money(v * (100 - (a.split ?? 80)) / 100, a.cur, false)}` : ''; };
}
async function doPayout(aid) {
  const v = fn('p_amt'), date = fv('p_date') || today();
  if (!(v > 0)) return toast('Type the payout amount.', true);
  if (await commit('Payout logged', R => {
    const a = R.accts.find(x => x.id === aid); if (!a) throw new Error('This account is gone from Drive.');
    a.payouts = a.payouts || []; a.payouts.push({ id: Math.max(0, ...a.payouts.map(p => p.id)) + 1, date, amt: v });
    R.settingsUpd = nowSec();
  })) closeDialog();
}
const delPayout = (aid, pid) => commit('Payout removed', R => { const a = R.accts.find(x => x.id === aid); if (a) a.payouts = (a.payouts || []).filter(p => p.id !== pid); R.settingsUpd = nowSec(); });

// ---------- lot size history ----------
async function saveCalc() {
  const r = calcResult(); if (!r || r.needPrices) return toast('Fill in balance, risk and stop first.', true);
  const a = account(CALC.acct);
  const e = { id: uuid(), date: today(), time: nowHM(), sym: CALC.sym, lot: +r.rounded.toFixed(r.dec), risk: Math.round(r.risk * 100) / 100, rp: num(CALC.rp) || 0, dist: r.dist, cur: a?.cur || 'USD', acct: a?.name || '' };
  await commit('Saved to history', R => { R.calcHist = [e, ...(R.calcHist || [])].slice(0, 60); R.settingsUpd = nowSec(); });
}

// ---------- money entries ----------
function moneyForm(id) {
  const m = M(); if (!(m.accts || []).length) return toast('Set up Money in the iPhone app first.', true);
  const base = id ? clone((m.tx || []).find(x => x.id === id)) : null;
  const t = base || { id: uuid(), date: today(), type: 'expense', amt: 0, cat: (m.budgets || [])[0]?.cat || 'Other', acct: m.salaryAcct || m.accts[0].id, from: '', to: '', fund: '', note: '', sub: '', plan: false };
  const accOpts = m.accts.map(a => [a.id, a.name]);
  const draw = () => {
    const ty = $('m_type') ? fv('m_type') : t.type;
    const cats = ty === 'income' ? ['Salary', 'Trading', 'Other'] : [...new Set([...(m.budgets || []).map(b => b.cat), 'Other', t.cat].filter(Boolean))];
    $('m_more').innerHTML = ty === 'transfer' ? field('From', sel('m_from', accOpts, t.from || m.salaryAcct)) + field('To', sel('m_to', accOpts, t.to || m.accts[1]?.id || ''))
      : (ty === 'save' || ty === 'use') ? field('Set-aside', sel('m_fund', (m.funds || []).map(f => f.name), t.fund)) + (ty === 'use' ? field('Paid from', sel('m_acct', accOpts, t.acct)) : '')
      : field('Category', sel('m_cat', cats, t.cat)) + field(ty === 'income' ? 'Into' : 'From', sel('m_acct', accOpts, t.acct));
  };
  openDialog(`<h2>${base ? 'Edit entry' : 'Add entry'}</h2>
  <form class="form" id="moneyForm" onsubmit="return false">
    ${field('Type', sel('m_type', Object.entries(TYPE_NAME), t.type))}${field('Amount (Rs)', inp('m_amt', plain(t.amt), 'inputmode="decimal" autofocus'))}
    ${field('Date', inp('m_date', t.date, 'type="date"'))}<div class="full form" id="m_more" style="padding:0"></div>
    ${field('Note', inp('m_note', t.note), true)}
  </form>
  <div class="actions">${base ? `<button class="btn soft danger" data-act="delMoney" data-id="${esc(t.id)}">Delete</button>` : '<button class="btn soft" data-act="cancel">Cancel</button>'}<span class="grow"></span><button class="btn money" data-act="saveMoney">${base ? 'Save' : 'Add entry'}</button></div>`);
  draw(); $('m_type').onchange = draw;
  TFORM = { money: t, isNew: !base };
}
async function saveMoney() {
  const t = clone(TFORM.money), ty = fv('m_type'), amt = fn('m_amt');
  if (!(amt > 0)) return toast('Type the amount.', true);
  Object.assign(t, { type: ty, amt, date: fv('m_date') || today(), note: fv('m_note').trim(), cat: '', acct: '', from: '', to: '', fund: '' });
  if (ty === 'transfer') { t.from = fv('m_from'); t.to = fv('m_to'); if (t.from === t.to) return toast('Pick two different accounts.', true); }
  else if (ty === 'save') t.fund = fv('m_fund');
  else if (ty === 'use') { t.fund = fv('m_fund'); t.acct = fv('m_acct'); }
  else { t.cat = fv('m_cat'); t.acct = fv('m_acct'); }
  if ((ty === 'save' || ty === 'use') && !t.fund) return toast('Add a set-aside in the iPhone app first.', true);
  if (await commit(TFORM.isNew ? 'Entry added' : 'Entry saved', R => {
    R.money = R.money || {}; R.money.tx = R.money.tx || [];
    const i = R.money.tx.findIndex(x => x.id === t.id); if (i >= 0) R.money.tx[i] = t; else R.money.tx.push(t);
    R.settingsUpd = nowSec();
  })) { mYM = t.date.slice(0, 7); closeDialog(); }
}
async function delMoney(id) { if (await commit('Entry deleted', R => { R.money.tx = (R.money.tx || []).filter(x => x.id !== id); R.settingsUpd = nowSec(); })) closeDialog(); }

// ---------- events ----------
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const tr = e.target.closest('[data-trade]'); if (tr && !e.target.closest('[data-act]')) { tradeDetail(+tr.dataset.trade); return; }
  const mo = e.target.closest('[data-money]'); if (mo) { moneyForm(mo.dataset.money); return; }
  const dy = e.target.closest('[data-day]'); if (dy && !dy.dataset.act) { dayDialog(dy.dataset.day); return; }
  const rg = e.target.closest('[data-range]'); if (rg) { S.prefs.range = +rg.dataset.range; savePrefs(); render(); return; }
  const cm = e.target.closest('[data-cal]'); if (cm) { calYM = +cm.dataset.cal ? addMonths(calYM, +cm.dataset.cal) : today().slice(0, 7); render(); return; }
  const mm = e.target.closest('[data-mon]'); if (mm) { mYM = addMonths(mYM, +mm.dataset.mon); render(); return; }
  const md = e.target.closest('[data-mode]'); if (md) { CALC.mode = md.dataset.mode; render(); return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const id = a.dataset.id !== undefined ? (isNaN(+a.dataset.id) ? a.dataset.id : +a.dataset.id) : null;
  ({
    addTrade: () => tradeForm(0, { day: a.dataset.day }), editTrade: () => tradeForm(id), dupTrade: () => tradeForm(id, { dup: true }), saveTrade,
    close: () => closeForm(id), doClose: () => doClose(id), delTrade: () => delTrade(id), doDel: () => doDel(id),
    payout: () => payoutForm(id), payAll: () => { $('p_amt').value = a.dataset.v; $('payForm').oninput(); }, doPayout: () => doPayout(id), delPayout: () => delPayout(id, +a.dataset.p),
    saveCalc, delCalc: () => commit('Removed', R => { R.calcHist = (R.calcHist || []).filter(x => x.id !== id); R.settingsUpd = nowSec(); }),
    clearCalc: () => commit('History cleared', R => { R.calcHist = []; R.settingsUpd = nowSec(); }),
    addMoney: () => moneyForm(), saveMoney, delMoney: () => delMoney(id),
    refresh: () => refresh(), signOut, cancel: closeDialog
  }[a.dataset.act] || (() => { }))();
});
$('dlgClose').onclick = closeDialog;
$('syncBtn').onclick = () => tokenOK() || S.demo ? refresh() : reconnect();
$('reconBtn').onclick = reconnect;
document.addEventListener('paste', e => {
  if (!TFORM?.pending || !$('tradeForm')) return;
  const files = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/'));
  if (files.length) { e.preventDefault(); addPending(TFORM.pending.shotsAfter.length || isOpen(readTradeForm()) ? 'shots' : 'shotsAfter', files); toast('Screenshot added'); }
});
document.addEventListener('keydown', e => {
  if ($('dlg').open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 'n') { e.preventDefault(); tradeForm(0); }
  else if (k === 'm') { e.preventDefault(); moneyForm(); }
  else if (k === 'r') { e.preventDefault(); refresh(); }
  else if (k === '/') { e.preventDefault(); go('trades'); setTimeout(() => $('tq')?.focus(), 0); }
  else if ('12345'.includes(k)) go(['home', 'trades', 'calendar', 'stats', 'accounts'][+k - 1]);
});
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS[v] && v !== S.prefs.view && S.D) go(v); });
// Stay fresh: pull from Drive when you come back to the window, and every 2 minutes while it's open.
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.D && !S.demo && Date.now() - S.lastSync > 30000 && !$('dlg').open) { if (tokenOK()) refresh(true); else showReconnect(true); } });
setInterval(() => { if (!document.hidden && S.D && !S.demo && !$('dlg').open && tokenOK()) refresh(true); }, 120000);

function signOut() {
  try { if (S.token) google.accounts.oauth2.revoke(S.token); localStorage.removeItem('cb.tok'); localStorage.removeItem('cb.signed'); } catch { }
  S.token = null; S.D = null; location.reload();
}

// ---------- start ----------
async function connect() {
  $('gateMsg').textContent = 'Opening Google sign-in…'; $('gateBtn').disabled = true;
  try {
    await getToken(true);
    $('gateMsg').textContent = 'Reading your journal from Drive…';
    S.D = await fetchRemote(); S.lastSync = Date.now();
    start();
  } catch (e) { $('gateMsg').textContent = e.message; $('gateBtn').disabled = false; }
}
function start() {
  $('gate').hidden = true; $('app').hidden = false;
  const h = location.hash.slice(1); if (VIEWS[h]) S.prefs.view = h;
  setSync(); render();
  if (!S.demo) { getDir().then(h => { if (h) BK.folderName = h.name; }); autoBackup(); }
}
function boot() {
  const ok = initGoogle();
  if (!ok) {
    S.demo = true; S.D = demoData(); S.lastSync = Date.now();
    start(); $('demoBar').hidden = false;
    return;
  }
  $('gate').hidden = false;
  $('gateBtn').onclick = connect;
  if (tokenOK()) connect();   // still signed in from earlier today: opens straight away
  else if (localStorage.getItem('cb.signed')) { $('gateBtn').lastChild.textContent = 'Continue with Google'; $('gateMsg').textContent = 'Welcome back. One click to open your journal.'; }
}
function waitForGoogle(n = 0) {
  const id = (window.CANDLEBOOK || {}).clientId || '';
  if (!id || id.includes('PASTE') || window.google?.accounts?.oauth2 || n > 40) boot();
  else setTimeout(() => waitForGoogle(n + 1), 100);
}
waitForGoogle();
