// Candlebook for PC: shell, forms and start-up.
'use strict';

// ---------- shell ----------
function render() {
  fixAcct();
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
    const bind = (id, k) => { const el = $(id); if (el) el.oninput = () => { CALC[k] = el.value; showCalc(); }; };
    bind('c_bal', 'bal'); bind('c_rp', 'rp'); bind('c_pips', 'pips'); bind('c_en', 'en'); bind('c_sl', 'sl');
    $('c_sym').onchange = e => { setCalcSym(e.target.value); render(); };
    $('c_acct').onchange = e => { CALC.acct = +e.target.value; render(); };
    $('c_pairs').onclick = e => { const b = e.target.closest('[data-pair]'); if (b) { setCalcSym(b.dataset.pair); render(); } };
    $('calcForm').onclick = e => { const b = e.target.closest('[data-risk]'); if (b) { CALC.rp = b.dataset.risk; render(); } };
    showCalc();
  }
  if (v === 'gallery') {
    loadPics();
    for (const [id, k] of [['gres', 'res'], ['gset', 'setup'], ['gsym', 'sym'], ['gmon', 'month']]) $(id).onchange = e => { GF[k] = e.target.value; render(); };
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
// Pair, Buy or Sell, how it ended. Size, stop and risk are filled in. Prices and the rest are behind one click.
let TFORM = null;   // { t, pending: {shots:[], shotsAfter:[]}, removed: [], auto: size follows your usual risk }
function tradeForm(id, opts = {}) {
  if (!accts().length) { toast('Add an account in the iPhone app first.', true); return; }
  const base = id ? clone(tradesAll().find(x => x.id === id)) : null;
  const last = S.D.last || {};
  const acct0 = opts.acct || S.prefs.acct || (account(last.acct) ? last.acct : 0) || realAccts()[0]?.id || accts()[0].id;
  const sym0 = opts.sym || [...tradesAll()].reverse().find(x => x.acct === acct0)?.sym || last.sym || pairsByUse()[0] || 'XAUUSD';
  const t = base || { id: 0, acct: acct0, date: opts.day || today(), time: opts.day ? '' : nowHM(), xdate: '', xtime: '', sym: cleanSym(sym0), mkt: spec(sym0).mkt, prod: '', lev: 1, dir: 'Long', en: 0, qty: 0, sl: 0, tp: 0, fee: 0, fund: 0, partials: [], setup: '', tf: '', tags: [], emo: 'Calm', mis: [], rate: 3, ck: true, notes: '', shots: [], shotsAfter: [], review: false };
  if (opts.dup) { t.id = 0; t.date = today(); t.time = nowHM(); delete t.ex; t.xdate = ''; t.xtime = ''; t.partials = []; t.shots = []; t.shotsAfter = []; delete t.ovr; delete t.mae; delete t.mfe; t.notes = ''; t.mis = []; }
  TFORM = { t, pending: { shots: [], shotsAfter: [] }, removed: [], auto: !base && !opts.size };
  const pips0 = opts.size ? opts.size.pips : stopPips(t) ?? (base ? 0 : spec(t.sym).stop);
  if (opts.size) t.qty = opts.size.lot;
  const priced = !noPrices(t), made = isOpen(t) ? '' : plain(Math.round(pnlRaw(t) * 100) / 100) || '0';
  if (priced && !isOpen(t) && (t.ovr === undefined || t.ovr === null)) TFORM.made = made;   // worked out from the prices, not typed
  const setups = (S.D.setups && S.D.setups.length ? S.D.setups : L.defaultSetups).map(s => s.name);
  const tags = S.D.tags && S.D.tags.length ? S.D.tags : L.defaultTags;
  const chips = (name, list, on) => `<div class="chips" data-chips="${name}">${list.map(x => `<button type="button" class="chip ${on.includes(x) ? 'on' : ''} ${name === 'mis' ? 'badable' : ''}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;
  openDialog(`<h2>${base && !opts.dup ? 'Edit trade' : 'New trade'}</h2>
  <form id="tradeForm" novalidate>
    <div class="form f3">
    ${field('Account', `<select id="f_acct">${acctOptions(t.acct, false)}</select>`)}
    ${field('Pair', inp('f_sym', t.sym, 'list="symList2" autocomplete="off" required'))}
    <div><span class="lbl">Side</span><div class="seg full" id="f_dir">${['Long', 'Short'].map(d => `<button type="button" data-dir="${d}" class="${t.dir === d ? 'on' : ''} ${d === 'Long' ? 'l' : 's'}">${d === 'Long' ? '↗ Buy' : '↘ Sell'}</button>`).join('')}</div></div>
    ${field(`<span>Stop loss in <span id="f_unit">${pipUnit(t.mkt)}</span></span>`, inp('f_pips', plain(Math.round((pips0 || 0) * 10) / 10), 'inputmode="decimal"'))}
    ${field('Size', inp('f_qty', plain(t.qty), 'inputmode="decimal"'))}
    <div><span class="lbl">Money at risk</span><div class="num" id="f_risk" style="font-weight:600;padding-top:9px"></div></div>
    <div class="full"><span class="lbl">How did it end?</span><div class="res" id="f_res"></div></div>
    ${field('Or type what it made' + (partials(t).length ? ', with the parts you closed' : ''), inp('f_ovr', made, 'inputmode="decimal" placeholder="empty = still open"'))}
    ${field('Date', inp('f_date', t.date, 'type="date"'))}${field('Time', inp('f_time', t.time, 'type="time"'))}
    <p class="full mute small num" id="f_calc" style="margin:0"></p>
    </div>
    <details class="more" ${priced ? 'open' : ''}><summary>Prices, fees and when it closed</summary><div class="form f3">
      ${field('Entry price', inp('f_en', plain(t.en), 'inputmode="decimal"'))}${field('Stop loss price', inp('f_sl', plain(t.sl), 'inputmode="decimal"'))}${field('Target price', inp('f_tp', plain(t.tp), 'inputmode="decimal"'))}
      ${field('Exit price', inp('f_ex', isOpen(t) || !(t.ex > 0) ? '' : plain(t.ex), 'inputmode="decimal"'))}${field('Closed on', inp('f_xdate', t.xdate, 'type="date"'))}${field('Closed at', inp('f_xtime', t.xtime, 'type="time"'))}
      ${field('Fees', inp('f_fee', plain(t.fee), 'inputmode="decimal"'))}${field('Funding or swap', inp('f_fund', plain(t.fund), 'inputmode="decimal"'))}${field('Market', sel('f_mkt', L.markets, t.mkt))}
    </div></details>
    <details class="more" ${base ? 'open' : ''}><summary>Setup, notes and pictures</summary><div class="form f3">
      ${field('Setup', sel('f_setup', [['', 'No setup'], ...[...new Set([...setups, t.setup].filter(Boolean))]], t.setup))}${field('Timeframe', sel('f_tf', [['', '—'], ...L.timeframes], t.tf))}${field('Feeling', sel('f_emo', L.emotions, t.emo))}
      <div class="full"><span class="lbl">Mistakes</span>${chips('mis', [...new Set([...L.mistakes, ...(t.mis || [])])], t.mis || [])}</div>
      <div class="full"><span class="lbl">Tags</span>${chips('tags', [...new Set([...tags, ...(t.tags || [])])], t.tags || [])}</div>
      ${field('Rating', `<div class="stars" id="f_rate">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}" class="${i <= t.rate ? 'on' : ''}" aria-label="${i} stars">★</button>`).join('')}</div>`)}
      <label class="check"><input type="checkbox" id="f_ck" ${t.ck !== false ? 'checked' : ''}> Checklist done before entry</label>
      <label class="check"><input type="checkbox" id="f_rev" ${t.review ? 'checked' : ''}> Look at it again later</label>
      ${field('Note', `<textarea id="f_notes" rows="3">${esc(t.notes)}</textarea>`, true)}
      <div class="full shotsEdit">${['shots', 'shotsAfter'].map(k => `<div><span class="lbl">${k === 'shots' ? 'Pictures before' : 'Pictures after'}</span><div class="thumbs" id="th_${k}"></div>
        <label class="drop" data-drop="${k}"><input type="file" accept="image/*" multiple data-file="${k}" hidden>Drop, paste (Ctrl+V) or click to add</label></div>`).join('')}</div>
    </div></details>
  </form>
  <datalist id="symList2">${syms().map(s => `<option value="${esc(s.sym)}">`).join('')}</datalist>
  <div class="actions"><button class="btn soft" data-act="cancel">Cancel</button><span class="grow"></span><button class="btn" data-act="saveTrade">${base && !opts.dup ? 'Save changes' : 'Save trade'}</button></div>`, 'wide');
  drawThumbs(); formCalc();
  const f = $('tradeForm');
  f.addEventListener('submit', e => e.preventDefault());
  f.addEventListener('input', e => { if (e.target.id === 'f_qty') TFORM.auto = false; formCalc(e.target.id); });
  $('f_sym').addEventListener('change', () => {
    const p = spec(fv('f_sym'));
    $('f_sym').value = p.sym; $('f_mkt').value = p.mkt; $('f_unit').textContent = p.unit;
    if (!(fn('f_en') > 0)) { $('f_pips').value = plain(p.stop); TFORM.auto = true; }
    delete TFORM.t.cs; formCalc();
  });
  $('f_mkt').addEventListener('change', () => { $('f_unit').textContent = pipUnit(fv('f_mkt')); });
  $('f_dir').onclick = e => { const b = e.target.closest('[data-dir]'); if (!b) return; TFORM.t.dir = b.dataset.dir; [...$('f_dir').children].forEach(x => x.classList.toggle('on', x === b)); formCalc(); };
  $('f_res').onclick = e => { const b = e.target.closest('[data-res]'); if (!b) return; $('f_ovr').value = b.dataset.res; if (b.dataset.res === '') $('f_ex').value = ''; formCalc(); };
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
  const t = TFORM.t, sym = cleanSym(fv('f_sym')), was = TFORM.made;
  const n = (id, d = 0) => { const v = fn(id); return isNaN(v) ? d : v; };
  Object.assign(t, { acct: +fv('f_acct'), sym, mkt: fv('f_mkt'), date: fv('f_date') || today(), time: fv('f_time'), qty: n('f_qty'), en: n('f_en'), sl: n('f_sl'), tp: n('f_tp'), fee: n('f_fee'), fund: n('f_fund'),
    setup: fv('f_setup'), tf: fv('f_tf'), emo: fv('f_emo'), ck: $('f_ck').checked, review: $('f_rev').checked, notes: fv('f_notes'),
    tags: [...document.querySelectorAll('[data-chips=tags] .chip.on')].map(b => b.dataset.v), mis: [...document.querySelectorAll('[data-chips=mis] .chip.on')].map(b => b.dataset.v) });
  if (isLot(t)) { if (!(t.cs > 0)) t.cs = spec(sym, t.mkt).cs; } else delete t.cs;
  // Without a stop price, the stop in pips and the money at risk are kept with the trade.
  if (noPrices(t) || !t.sl) { t.sp = n('f_pips'); t.rk = riskFor(sym, account(t.acct), t.qty, t.sp); if (noPrices(t)) { t.sl = 0; t.tp = 0; } }
  else { delete t.sp; delete t.rk; }
  const made = fn('f_ovr'), px = noPrices(t) ? NaN : fn('f_ex');
  delete t.ovr; delete t.ex;
  if (isNaN(made) && isNaN(px)) { t.xdate = ''; t.xtime = ''; return t; }
  t.xdate = fv('f_xdate') || t.date; t.xtime = fv('f_xtime') || (t.xdate === t.date ? t.time : '');
  t.ex = !isNaN(px) ? px : priceFor(t, made - partialPnl(t), remQ(t));
  // A typed amount wins over the prices. The one filled in from the prices doesn't count as typed.
  if (!isNaN(made) && (isNaN(px) || fv('f_ovr') !== was)) t.ovr = made;
  return t;
}
// The exit price that gives this amount, 0 for trades without prices.
function priceFor(t, amount, q) {
  const one = q * csz(t) * conv(Object.assign({}, t, { ex: undefined }));
  return noPrices(t) || !(one > 0) ? 0 : +(t.en + sg(t) * amount / one).toPrecision(7);
}
function formCalc(from) {
  if (!$('f_calc')) return;
  const a = account(+fv('f_acct')), c = a?.cur || 'USD', sym = cleanSym(fv('f_sym')), priced = fn('f_en') > 0 && fn('f_sl') > 0;
  if (priced) $('f_pips').value = plain(Math.round(Math.abs(fn('f_en') - fn('f_sl')) / spec(sym, fv('f_mkt')).pip * 10) / 10);
  $('f_pips').disabled = priced;
  if (TFORM.auto && sym) $('f_qty').value = plain(sizeUp(sym, a, fn('f_pips') > 0 ? fn('f_pips') : undefined).lot);
  // An exit price fills in what the trade made, until you type the amount yourself.
  if (from === 'f_ovr') TFORM.made = undefined;
  let t = readTradeForm();
  if (from !== 'f_ovr' && !noPrices(t) && !isNaN(fn('f_ex')) && (t.ovr === undefined || from === 'f_ex' || from === 'f_en')) {
    delete t.ovr; const v = plain(Math.round(pnlRaw(t) * 100) / 100) || '0';
    TFORM.made = v; $('f_ovr').value = v; t = readTradeForm();
  }
  const r = riskRaw(t), made = fn('f_ovr'), open = isOpen(t);
  $('f_risk').textContent = r > 0 ? cash(r, c, false) + (a && riskBase(a) > 0 ? `, ${fnum(r / riskBase(a) * 100)}%` : '') : '—';
  const cents = v => Math.round(v * 100) / 100;
  $('f_res').innerHTML = [['Hit stop', -r], ['Even', 0], ['1R', r], ['2R', r * 2], ['3R', r * 3]].map(([n, v]) => `<button type="button" data-res="${cents(v)}" class="${!open && !isNaN(made) && Math.abs(made - v) < 0.005 && (r > 0 || v === 0) ? 'on' : ''}" ${r > 0 || v === 0 ? '' : 'disabled'}>${n}<span class="num ${cls(v)}">${cash(cents(v), c)}</span></button>`).join('') + `<button type="button" data-res="" class="${open ? 'on' : ''}">Still open</button>`;
  const bits = [];
  if (t.sl && t.tp && t.en !== t.sl) bits.push('Planned ' + (Math.abs(t.tp - t.en) / Math.abs(t.en - t.sl)).toFixed(2) + 'R');
  if (!open && t.qty > 0) { const v = pnlRaw(t); bits.push(`<b class="${cls(v)}">${cash(v, c)}</b>` + (rmul(t) !== null ? `, ${fR(rmul(t))}` : '')); }
  for (const g of a ? guards(a) : []) bits.push(`<span class="${g.red ? 'loss' : ''}">${esc(g.text)}</span>`);
  $('f_calc').innerHTML = bits.join(' · ');
}
async function saveTrade() {
  const t = readTradeForm();
  if (!t.sym) return toast('Type a pair.', true);
  if (!(t.qty > 0)) return toast('Type the size.', true);
  if (!isOpen(t) && t.xdate < t.date) return toast('It closed before it opened. Check the dates.', true);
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
  TFORM = { close: id, part: 1 };
  openDialog(`<h2>How did ${esc(t.sym)} end?</h2><p class="mute">${side(t)}, ${esc(tradeSize(t, true))} open${noPrices(t) ? '' : ', entry ' + plain(t.en)}</p>
  <form class="form" id="closeForm" onsubmit="return false">
    <div class="full seg" id="x_part">${[[1, 'All of it'], [0.75, '75%'], [0.5, 'Half'], [0.25, '25%']].map(([v, n]) => `<button type="button" data-part="${v}" class="${v === 1 ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="full res r5" id="x_res"></div>
    ${field('What it made', inp('x_amt', '', 'inputmode="decimal" autofocus placeholder="for example 50 or -25"'), noPrices(t))}${noPrices(t) ? '' : field('Or the exit price', inp('x_px', '', 'inputmode="decimal"'))}
    ${field('Date', inp('x_date', today(), 'type="date"'))}${field('Time', inp('x_time', nowHM(), 'type="time"'))}
    <p class="full num" id="x_out" style="margin:0"></p>
  </form>
  <div class="actions"><button class="btn soft" data-act="cancel">Cancel</button><span class="grow"></span><button class="btn" data-act="doClose" data-id="${id}">Close trade</button></div>`);
  const upd = () => {
    const part = TFORM.part, r = t.qty > 0 ? riskRaw(t) * remQ(t) / t.qty * part : 0, cents = v => Math.round(v * 100) / 100;
    const v = closeAmount(t, part);
    $('x_res').innerHTML = r > 0 ? [['Hit stop', -r], ['Even', 0], ['1R', r], ['2R', r * 2], ['3R', r * 3]].map(([n, x]) => `<button type="button" data-res="${cents(x)}" class="${v !== null && Math.abs(v - x) < 0.005 ? 'on' : ''}">${n}<span class="num ${cls(x)}">${cash(cents(x), c)}</span></button>`).join('') : '';
    $('x_out').innerHTML = v === null ? '' : `${part >= 1 ? 'Closed with' : 'This part made'} <b class="${cls(v)}">${cash(v, c)}</b>`;
  };
  $('closeForm').oninput = e => { if (e.target.id === 'x_px') $('x_amt').value = ''; if (e.target.id === 'x_amt' && $('x_px')) $('x_px').value = ''; upd(); };
  $('x_part').onclick = e => { const b = e.target.closest('[data-part]'); if (!b) return; TFORM.part = +b.dataset.part; [...$('x_part').children].forEach(x => x.classList.toggle('on', x === b)); upd(); };
  $('x_res').onclick = e => { const b = e.target.closest('[data-res]'); if (!b) return; $('x_amt').value = b.dataset.res; if ($('x_px')) $('x_px').value = ''; upd(); };
  upd();
}
// What the closed part made: typed, or worked out from the exit price. null = nothing filled in yet.
function closeAmount(t, part) {
  const amt = fn('x_amt'), px = fn('x_px');
  if (!isNaN(amt)) return amt;
  return px > 0 ? partPnl(t, { q: remQ(t) * part, px }) : null;
}
async function doClose(id) {
  const t0 = tradesAll().find(x => x.id === id), part = TFORM?.part || 1; if (!t0) return;
  const amt = fn('x_amt'), px = fn('x_px'), date = fv('x_date') || today(), time = fv('x_time');
  if (isNaN(amt) && !(px > 0)) return toast('Pick how it ended, or type what it made.', true);
  const ok = await commit(part < 1 ? 'Part closed' : 'Trade closed', R => {
    const t = R.trades.find(x => x.id === id); if (!t) throw new Error('This trade was deleted on another device.');
    if (!isOpen(t)) throw new Error('This trade was already closed on another device.');
    const q = part >= 1 ? remQ(t) : rq(remQ(t) * part);
    if (part >= 1) {
      if (isNaN(amt)) t.ex = px; else { const all = partialPnl(t) + amt; t.ex = priceFor(t, amt, q); t.ovr = all; }
      t.xdate = date; t.xtime = time;
    } else t.partials = [...(t.partials || []), isNaN(amt) ? { q, px, date, time } : { q, px: priceFor(t, amt, q), date, amt, time }];
    t.upd = nowSec();
  });
  if (ok) closeDialog();
}
function delTrade(id) {
  const t = tradesAll().find(x => x.id === id); if (!t) return;
  openDialog(`<h2>Delete this trade?</h2><p>${side(t)} ${esc(t.sym)} from ${longDay(t.date)}. It's also removed from your iPhone on its next sync, with its pictures. This can't be undone.</p>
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
  openDialog(`<h2>Log a payout from ${esc(a.name)}</h2><p class="mute">It's taken off this account only. Money doesn't change, add it there yourself if you want to.</p>
  <form class="form" id="payForm" onsubmit="return false">${field('Amount (' + esc(a.cur) + ')', inp('p_amt', '', 'inputmode="decimal" autofocus'))}${field('Date', inp('p_date', today(), 'type="date"'))}<p class="full mute small" id="p_out"></p></form>
  ${profit > 0 ? `<button class="link" data-act="payAll" data-v="${Math.round(profit * 100) / 100}">Use all profit: ${cash(profit, a.cur, false)}</button>` : ''}
  <div class="actions"><button class="btn soft" data-act="cancel">Cancel</button><span class="grow"></span><button class="btn" data-act="doPayout" data-id="${aid}">Add payout</button></div>`);
  $('payForm').oninput = () => { const v = fn('p_amt'); $('p_out').innerHTML = v > 0 ? `You receive ${fnum(a.split ?? 80)}%: <b class="win">${cash(v * (a.split ?? 80) / 100, a.cur, false)}</b> · firm keeps ${cash(v * (100 - (a.split ?? 80)) / 100, a.cur, false)}` : ''; };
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
  const r = calcResult(); if (!r) return toast('Fill in the risk and the stop first.', true);
  const e = { id: uuid(), date: today(), time: nowHM(), sym: r.p.sym, lot: r.lot, risk: r.risk, rp: r.rp, dist: rq(r.pips * r.p.pip), pips: r.pips, cur: r.a?.cur || 'USD', acct: r.a?.name || '' };
  await commit('Saved to history', R => { R.calcHist = [e, ...(R.calcHist || [])].slice(0, 60); R.settingsUpd = nowSec(); });
}
function logCalc() {
  const r = calcResult(); if (!r) return toast('Fill in the risk and the stop first.', true);
  tradeForm(0, { sym: r.p.sym, acct: r.a?.id, size: r });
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
  const gc = e.target.closest('[data-gal]'); if (gc) { galleryOpen(+gc.dataset.gal); return; }
  const gs = e.target.closest('[data-gside]'); if (gs) { GF.side = gs.dataset.gside; render(); return; }
  const mm = e.target.closest('[data-mon]'); if (mm) { mYM = addMonths(mYM, +mm.dataset.mon); render(); return; }
  const md = e.target.closest('[data-mode]'); if (md) { CALC.mode = md.dataset.mode; render(); return; }
  const a = e.target.closest('[data-act]'); if (!a) return;
  const id = a.dataset.id !== undefined ? (isNaN(+a.dataset.id) ? a.dataset.id : +a.dataset.id) : null;
  ({
    addTrade: () => tradeForm(0, { day: a.dataset.day }), editTrade: () => tradeForm(id), dupTrade: () => tradeForm(id, { dup: true }), saveTrade,
    close: () => closeForm(id), doClose: () => doClose(id), delTrade: () => delTrade(id), doDel: () => doDel(id),
    payout: () => payoutForm(id), payAll: () => { $('p_amt').value = a.dataset.v; $('payForm').oninput(); }, doPayout: () => doPayout(id), delPayout: () => delPayout(id, +a.dataset.p),
    saveCalc, logCalc, delCalc: () => commit('Removed', R => { R.calcHist = (R.calcHist || []).filter(x => x.id !== id); R.settingsUpd = nowSec(); }),
    clearCalc: () => commit('History cleared', R => { R.calcHist = []; R.settingsUpd = nowSec(); }),
    addMoney: () => moneyForm(), saveMoney, delMoney: () => delMoney(id),
    galPrev: () => { galIdx--; drawLightbox(); }, galNext: () => { galIdx++; drawLightbox(); }, galTrade: () => tradeDetail(id),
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
  if ($('dlg').open && $('dlg').classList.contains('lbdlg') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const n = galIdx + (e.key === 'ArrowRight' ? 1 : -1);
    if (n >= 0 && n < galList.length) { galIdx = n; drawLightbox(); }
    e.preventDefault(); return;
  }
  if ($('dlg').open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 'n') { e.preventDefault(); tradeForm(0); }
  else if (k === 'm') { e.preventDefault(); moneyForm(); }
  else if (k === 'r') { e.preventDefault(); refresh(); }
  else if (k === '/') { e.preventDefault(); go('trades'); setTimeout(() => $('tq')?.focus(), 0); }
  else if (k === 'g') go('gallery');
  else if ('123456'.includes(k)) go(['home', 'trades', 'calendar', 'stats', 'gallery', 'accounts'][+k - 1]);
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
