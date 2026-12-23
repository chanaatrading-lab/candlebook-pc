// Candlebook for PC: buttons, forms and start-up.
'use strict';

// ---------- the page ----------
function render() {
  fixAcct();
  const v = VIEWS[S.prefs.view] ? S.prefs.view : 'home', main = $('main'), y = window.scrollY, on = document.activeElement;
  const back = on && main.contains(on) ? (on.id ? '#' + CSS.escape(on.id) : [...on.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('')) : '';
  $('nav').innerHTML = SPACES.map(s => `<div class="space"><span>${s.c ? `<i style="background:${s.c}"></i>` : ''}${s.name}</span>${s.items.map(([k, n, i]) => `<button class="nav ${k === v ? 'on' : ''}" data-go="${k}" ${k === v ? 'aria-current="page"' : ''}>${ico(i, 21)}<b>${n}</b></button>`).join('')}</div>`).join('');
  main.innerHTML = VIEWS[v]();
  after(v);
  if (back) main.querySelector(back)?.focus({ preventScroll: true });
  window.scrollTo(0, y);
  document.title = (SPACES.flatMap(s => s.items).find(i => i[0] === v)?.[1] || 'Home') + ' · Candlebook';
}
let eqObs = null;
function after(v) {
  if (eqObs) { eqObs.disconnect(); eqObs = null; }
  if ($('eq')) { drawEquity(); eqObs = new ResizeObserver(drawEquity); eqObs.observe($('eq')); }
  if (v === 'trades') {
    fillTrades();
    $('tq').oninput = e => { TF.q = e.target.value; TF.n = 80; fillTrades(); };
    $('tres').onclick = e => { const b = e.target.closest('[data-res]'); if (!b) return; TF.res = b.dataset.res; TF.n = 80; [...$('tres').children].forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); fillTrades(); };
    for (const [id, k] of [['tsym', 'sym'], ['tset', 'setup'], ['tstg', 'stage']]) if ($(id)) $(id).onchange = e => { TF[k] = e.target.value; TF.n = 80; fillTrades(); };
  }
  if (v === 'calc') {
    const bind = (id, k) => { const el = $(id); if (el) el.oninput = () => { CALC[k] = k === 'pips' ? num(el.value) || 0 : el.value; showCalc(); }; };
    bind('c_bal', 'bal'); bind('c_pips', 'pips'); bind('c_en', 'en'); bind('c_sl', 'sl');
    $('c_acct').onchange = e => { CALC.acct = +e.target.value; render(); };
    showCalc();
  }
  if (v === 'moneyEntries' && $('mlist')) { fillMoney(); $('mq').oninput = e => { MF.q = e.target.value; MF.n = 80; fillMoney(); }; }
  loadPics(); loadIcons();
}
function go(v) { S.prefs.view = v; savePrefs(); if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); render(); window.scrollTo(0, 0); }
function look(id) { S.prefs.acct = id; savePrefs(); }

let toastT = 0, undoFn = null;
function toast(msg, bad, undo) {
  const t = $('toast'); clearTimeout(toastT); undoFn = undo || null;
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button" data-act="undo">Undo</button>' : ''}`;
  t.className = 'toast' + (bad ? ' bad' : '');
  try { if (t.matches(':popover-open')) t.hidePopover(); t.showPopover(); } catch { }      // above an open window
  requestAnimationFrame(() => t.classList.add('show'));
  toastT = setTimeout(() => { t.classList.remove('show'); undoFn = null; }, undo ? 8000 : bad ? 6000 : 2600);
}
function setSync(state) {
  const d = $('syncDot'), l = $('syncText'); if (!d) return;
  d.className = 'dot' + (state === 'error' ? ' bad' : state ? ' busy' : '');
  l.textContent = S.demo ? 'Sample trades' : state === 'error' ? 'Could not reach Drive' : state || ('Synced ' + (S.lastSync ? new Date(S.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''));
}

// ---------- windows ----------
function openDialog(html, size) {
  flushDetail();
  const d = $('dlg'); d.className = size || ''; $('dlgBody').innerHTML = html;
  if (!d.open) d.showModal();
  $('dlgBody').scrollTop = 0; (d.querySelector('[data-focus]') || d).focus();
}
function closeDialog() { const d = $('dlg'); if (d.open) d.close(); }
$('dlg').addEventListener('close', () => { flushDetail(); if (!$('dlg').open) { $('dlgBody').innerHTML = ''; TFORM = null; } });
$('dlg').addEventListener('mousedown', e => { if (e.target === $('dlg') && !$('tradeForm') && !$('moneyForm')) { const b = $('dlg').getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) closeDialog(); } });
const field = (label, input, full) => `<label class="f" ${full ? 'style="grid-column:1/-1"' : ''}>${label}${input}</label>`;
const inp = (id, val, attrs = '') => `<input id="${id}" value="${esc(val ?? '')}" ${attrs}>`;
const sel = (id, opts, val) => `<select id="${id}">${opts.map(o => { const [v, n] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(n)}</option>`; }).join('')}</select>`;
const fv = id => $(id)?.value ?? '';
const fn = id => num(fv(id));
const cents = v => Math.round(v * 100) / 100;
const free = async () => { for (let i = 0; S.busy && i < 150; i++) await new Promise(r => setTimeout(r, 120)); };
const whenText = (d, t, now) => d === today() && (!t || Math.abs(num(t.slice(0, 2)) * 60 + num(t.slice(3)) - (new Date().getHours() * 60 + new Date().getMinutes())) < 3) ? now : `${near(d)}${t ? ' ' + t : ''}`;
const stepRow = (title, id, val, unit) => `<div class="stepr"><span class="grow">${title}</span><button type="button" data-step="${id}" data-d="-1" aria-label="Less">${ico('minus', 20, 2.4)}</button><label><input id="${id}" class="num" inputmode="decimal" value="${esc(val)}" aria-label="${title}"><span id="${id}_u">${unit}</span></label><button type="button" data-step="${id}" data-d="1" aria-label="More">${ico('plus', 20, 2.4)}</button></div>`;
const tile = (v, title, sub, c, on, off) => `<button type="button" class="tile ${on ? 'on' : ''}" data-res="${v}" ${off ? 'disabled' : ''}>${title}${sub ? `<span class="num ${c}">${sub}</span>` : ''}</button>`;

// Setup, mistakes and the note of the open trade are saved when you leave it.
function flushDetail() { const x = DETAIL; DETAIL = null; return x ? saveDetail(x) : Promise.resolve(true); }
async function saveDetail(x) {
  const t = tradesAll().find(v => v.id === x.id);
  if (!t || (x.setup === (t.setup || '') && x.notes === (t.notes || '') && x.mis.join('|') === (t.mis || []).join('|'))) return true;
  await free();
  return commit('Trade saved', R => { const r = R.trades.find(v => v.id === x.id); if (!r) throw new Error('This trade was deleted on another device.'); r.setup = x.setup; r.mis = x.mis; r.notes = x.notes; r.upd = nowSec(); });
}
async function addDetailPics(files) {
  const l = [...files || []].filter(f => f.type.startsWith('image/')), id = DETAIL?.id; if (!l.length || !id) return;
  toast('Adding the picture…'); await flushDetail(); await free();
  try {
    const added = []; for (const f of l) added.push(await addPicture(f));
    if (await commit(l.length > 1 ? 'Pictures added' : 'Picture added', R => {
      const t = R.trades.find(v => v.id === id); if (!t) throw new Error('This trade was deleted on another device.');
      for (const [pid, fid] of added) { const k = isOpen(t) || !(t.shots || []).length ? 'shots' : 'shotsAfter'; t[k] = [...(t[k] || []), { id: pid }]; if (fid) (R.driveMap = R.driveMap || {})[pid] = fid; }
      t.upd = nowSec();
    }) && $('dlg').open) tradeDetail(id);
  } catch (e) { toast(e.message || 'The picture could not be added.', true); }
}

// ---------- New trade ----------
// Pair, Buy or Sell, how it ended. Size, stop and risk are filled in. Prices and the rest are behind one click.
let TFORM = null;   // { t, pending: {shots:[], shotsAfter:[]}, removed: [], auto: the size follows your usual risk }
function tradeForm(id, opts = {}) {
  if (!accts().length) { toast('Add an account in the iPhone app first.', true); return; }
  const found = id ? tradesAll().find(x => x.id === id) : null; if (id && !found) return;
  const base = found ? clone(found) : null, edit = !!base && !opts.dup, last = S.D.last || {};
  const acct0 = opts.acct || S.prefs.acct || (account(last.acct) && !isFunded(account(last.acct)) ? last.acct : 0) || realAccts()[0]?.id || accts()[0].id;
  const sym0 = opts.sym || [...tradesAll()].reverse().find(x => x.acct === acct0)?.sym || last.sym || pairsByUse()[0] || 'XAUUSD';
  const t = base || { id: 0, acct: acct0, date: opts.day || today(), time: opts.day && opts.day !== today() ? '' : nowHM(), xdate: '', xtime: '', sym: cleanSym(sym0), mkt: spec(sym0).mkt, prod: '', lev: 1, dir: 'Long', en: 0, qty: 0, sl: 0, tp: 0, fee: 0, fund: 0, partials: [], setup: '', tf: '', tags: [], emo: 'Calm', mis: [], rate: 3, ck: true, notes: '', shots: [], shotsAfter: [], review: false };
  if (opts.dup) { t.id = 0; t.date = today(); t.time = nowHM(); delete t.ex; t.xdate = ''; t.xtime = ''; t.partials = []; t.shots = []; t.shotsAfter = []; delete t.ovr; delete t.mae; delete t.mfe; t.notes = ''; t.mis = []; }
  const pips0 = opts.size ? opts.size.pips : stopPips(t) ?? (base ? 0 : spec(t.sym).stop);
  if (opts.size) t.qty = opts.size.lot;
  const priced = !noPrices(t), made = isOpen(t) ? '' : plain(cents(pnlRaw(t))) || '0';
  const setups = [...new Set([...(S.D.setups?.length ? S.D.setups : L.defaultSetups).map(s => s.name), t.setup].filter(Boolean))], tags = [...new Set([...(S.D.tags?.length ? S.D.tags : L.defaultTags), ...(t.tags || [])])];
  const chips = (name, list, on) => `<div class="chips" data-chips="${name}">${list.map(x => chipBtn('data-v', x, x, on.includes(x))).join('')}</div>`;
  openDialog(`<div class="dt"><h2>${edit ? 'Change trade' : 'New trade'}</h2></div>
  <form id="tradeForm" novalidate><div>
    <div class="tl"><select id="f_acct" class="dd txt" aria-label="Account">${acctOptions(t.acct, false)}</select><button type="button" class="link" id="f_when" aria-expanded="false"></button></div>
    <div class="g2" id="whenBox" style="margin-bottom:12px" hidden>${field('Date', inp('f_date', t.date, 'type="date"'))}${field('Time', inp('f_time', t.time, 'type="time"'))}</div>
    <div id="f_guard"></div><div class="chips" id="f_pairs"></div>
    <input id="f_sym" class="box" style="margin-top:8px" value="${esc(t.sym)}" list="symList2" autocomplete="off" placeholder="Pair, like XAUUSD" aria-label="Pair" hidden>
    <div class="seg" id="f_dir" style="margin-top:12px">${['Long', 'Short'].map(d => `<button type="button" data-dir="${d}" class="${t.dir === d ? 'on' : ''}" style="min-height:48px">${ico(d === 'Long' ? 'upr' : 'dnr', 19, 2.4)}${d === 'Long' ? 'Buy' : 'Sell'}</button>`).join('')}</div>
    <button type="button" class="szr" id="f_size" aria-expanded="false"><span class="mute grow">Size</span><b class="num" id="z_lot"></b><span class="mute num" id="z_pips"></span><span class="mute num" id="z_risk"></span>${ico('cdown', 18, 2.6)}</button>
    <div id="sizeBox" hidden>${stepRow('Stop loss', 'f_pips', plain(Math.round((pips0 || 0) * 10) / 10), pipUnit(t.mkt))}${stepRow('Size', 'f_qty', plain(t.qty), 'lot')}<p class="mute small num r" id="z_text" style="padding-bottom:8px"></p></div>
    <div class="lab" style="margin-top:8px">How did it end?</div><div class="g3" id="f_res"></div>
    <button type="button" class="link w" id="f_exact">Type the exact amount</button>
    <div class="amt" id="amtBox" hidden><span id="f_cur"></span><input id="f_ovr" class="num" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(made)}" aria-label="What it made, minus for a loss"></div>
    <p class="num small mute" id="f_calc" style="text-align:center"></p></div>
  <div id="moreBox" hidden>
    <div class="lab">Prices</div><div class="g2">${field('Entry', inp('f_en', plain(t.en), 'inputmode="decimal"'))}${field('Exit', inp('f_ex', isOpen(t) || !(t.ex > 0) ? '' : plain(t.ex), 'inputmode="decimal"'))}${field('Stop loss', inp('f_sl', plain(t.sl), 'inputmode="decimal"'))}${field('Target', inp('f_tp', plain(t.tp), 'inputmode="decimal"'))}</div>
    <div class="g2" style="margin-top:10px">${field('Closed on', inp('f_xdate', t.xdate, 'type="date"'))}${field('Closed at', inp('f_xtime', t.xtime, 'type="time"'))}${field('Fees', inp('f_fee', plain(t.fee), 'inputmode="decimal"'))}${field('Funding or swap', inp('f_fund', plain(t.fund), 'inputmode="decimal"'))}</div>
    <div class="lab">Setup</div>${`<input type="hidden" id="f_setup" value="${esc(t.setup)}"><div class="chips" id="f_setups">${setups.map(x => chipBtn('data-v', x, x, t.setup === x)).join('')}</div>`}
    <div class="lab">Any mistake?</div>${chips('mis', [...new Set([...L.mistakes, ...(t.mis || [])])], t.mis || [])}
    <textarea id="f_notes" class="box" rows="2" style="margin-top:16px" placeholder="Write a note" aria-label="Note">${esc(t.notes)}</textarea>
    <div class="g2" style="margin-top:8px">${[['shots', 'Picture before'], ['shotsAfter', 'Picture after']].map(([k, n]) => `<div><div class="thumbs" id="th_${k}"></div><label class="drop" data-drop="${k}"><input type="file" accept="image/*" multiple data-file="${k}" hidden>${ico('photo', 20)}${n}</label></div>`).join('')}</div>
    <p class="hint">You can also drop a picture on them, or paste with Ctrl + V.</p>
    <details class="fold"><summary>Tags, feeling and more</summary><div>${chips('tags', tags, t.tags || [])}
      <div class="g2" style="margin-top:12px">${field('Feeling', sel('f_emo', L.emotions, t.emo))}${field('Timeframe', sel('f_tf', [['', '—'], ...L.timeframes], t.tf))}${field('Market', sel('f_mkt', L.markets, t.mkt))}<div class="f">Rating<div class="stars" id="f_rate">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-r="${i}" class="${i <= t.rate ? 'on' : ''}" aria-label="${i} stars">★</button>`).join('')}</div></div></div>
      <label class="sw"><input type="checkbox" id="f_ck" ${t.ck !== false ? 'checked' : ''}><i></i><span class="tx"><b>Checklist done before entry</b></span></label><label class="sw"><input type="checkbox" id="f_rev" ${t.review ? 'checked' : ''}><i></i><span class="tx"><b>Look at it again later</b></span></label></div></details>
  </div></form>
  <datalist id="symList2">${syms().map(s => `<option value="${esc(s.sym)}">`).join('')}</datalist>
  <div class="stick"><button class="btn w" data-act="saveTrade">${edit ? 'Save changes' : 'Save trade'}</button><button type="button" class="link w q" id="f_more"></button></div>`);
  TFORM = { t, pending: { shots: [], shotsAfter: [] }, removed: [], auto: !base && !opts.size, edit, isNew: !edit, tags: t.tags || [], mis: t.mis || [] };
  if (priced && !isOpen(t) && (t.ovr === undefined || t.ovr === null)) TFORM.made = made;   // worked out from the prices, not typed
  const f = $('tradeForm'), more = on => { $('moreBox').hidden = !on; f.className = on ? 'two' : ''; $('dlg').className = on ? 'wide' : ''; $('f_more').textContent = on ? 'Hide prices and details' : 'Add prices and details'; $('dlgBody').scrollTop = 0; };
  more(edit); drawThumbs(); drawPairs(); formCalc();
  if (!isOpen(t) && !$('f_res').querySelector('.on')) $('amtBox').hidden = false;
  $('f_more').onclick = () => more($('moreBox').hidden);
  const fold = (btn, box) => { $(btn).onclick = () => { const h = $(box).hidden = !$(box).hidden; $(btn).setAttribute('aria-expanded', !h); }; };
  fold('f_when', 'whenBox'); fold('f_size', 'sizeBox');
  $('f_exact').onclick = () => { $('amtBox').hidden = false; $('f_ovr').focus(); $('f_ovr').select(); };
  f.addEventListener('submit', e => { e.preventDefault(); saveTrade(); });
  f.addEventListener('input', e => { if (e.target.id === 'f_qty') TFORM.auto = false; if (e.target.id === 'f_acct' || e.target.id === 'f_pips') TFORM.auto = !!TFORM.isNew && !opts.dup; formCalc(e.target.id); });
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'f_sym') { e.preventDefault(); e.target.blur(); } });
  $('f_sym').addEventListener('change', newPair);
  $('f_pairs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.pair) { $('f_sym').value = b.dataset.pair; $('f_sym').hidden = true; newPair(); } else { $('f_sym').hidden = false; $('f_sym').value = ''; $('f_sym').focus(); } };
  $('f_mkt').addEventListener('change', () => formCalc());
  f.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) stepForm(b.dataset.step, +b.dataset.d); });
  $('f_dir').onclick = e => { const b = e.target.closest('[data-dir]'); if (!b) return; TFORM.t.dir = b.dataset.dir; [...$('f_dir').children].forEach(x => x.classList.toggle('on', x === b)); formCalc(); };
  $('f_res').onclick = e => { const b = e.target.closest('[data-res]'); if (!b) return; $('f_ovr').value = b.dataset.res; if (b.dataset.res === '') $('f_ex').value = ''; formCalc(); };
  $('f_setups').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const on = !b.classList.contains('on'); [...$('f_setups').children].forEach(x => x.classList.toggle('on', on && x === b)); $('f_setup').value = on ? b.dataset.v : ''; };
  $('f_rate').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; TFORM.t.rate = +b.dataset.r; [...$('f_rate').children].forEach(x => x.classList.toggle('on', +x.dataset.r <= TFORM.t.rate)); };
  f.querySelectorAll('[data-chips]').forEach(box => box.onclick = e => { const b = e.target.closest('.chip'); if (b) b.classList.toggle('on'); });
  f.querySelectorAll('[data-file]').forEach(i => i.onchange = () => { addPending(i.dataset.file, i.files); i.value = ''; });
  f.querySelectorAll('[data-drop]').forEach(z => {
    z.ondragover = e => { e.preventDefault(); z.classList.add('over'); };
    z.ondragleave = () => z.classList.remove('over');
    z.ondrop = e => { e.preventDefault(); z.classList.remove('over'); addPending(z.dataset.drop, e.dataTransfer.files); };
  });
}
function drawPairs() { $('f_pairs').innerHTML = pairChips(cleanSym(fv('f_sym')), 4) + `<button type="button" class="chip" aria-label="Another pair">${ico('plus', 18, 2.4)}Other</button>`; loadIcons(); }
function newPair() {
  if (!cleanSym(fv('f_sym'))) $('f_sym').value = TFORM.t.sym;
  const p = spec(fv('f_sym')); $('f_sym').value = p.sym; $('f_mkt').value = p.mkt;
  if (!(fn('f_en') > 0) && !TFORM.edit) { $('f_pips').value = plain(p.stop); TFORM.auto = true; }
  delete TFORM.t.cs; drawPairs(); formCalc();
}
function stepForm(id, d) {
  const a = account(+fv('f_acct')), p = spec(fv('f_sym'), fv('f_mkt')), v = fn(id) || 0;
  if (id === 'f_pips') { const s = p.stop >= 100 ? 10 : p.stop >= 20 ? 5 : 1; $(id).value = plain(Math.max(s, v + d * s)); if (TFORM.isNew) TFORM.auto = true; }
  else { const lots = usesLots(p.mkt, a), s = lots ? (v >= 1 ? 0.1 : 0.01) : Math.max(v * 0.1, 0.000001); $(id).value = plain(Math.max(lots ? 0.01 : s, rq(v + d * s))); TFORM.auto = false; }
  formCalc(id);
}
function addPending(k, files) {
  for (const f of files || []) if (f.type.startsWith('image/')) TFORM.pending[k].push({ file: f, url: URL.createObjectURL(f) });
  drawThumbs();
}
function drawThumbs() {
  for (const k of ['shots', 'shotsAfter']) {
    const box = $('th_' + k); if (!box) continue;
    const saved = (TFORM.t[k] || []).map(s => `<div class="thumb"><div class="ph" data-tpic="${esc(s.id)}">…</div><button type="button" data-rm="${k}|s|${esc(s.id)}" aria-label="Remove this picture">${ico('x', 13, 3)}</button></div>`);
    const pend = TFORM.pending[k].map((p, i) => `<div class="thumb"><img src="${p.url}" alt="New picture"><button type="button" data-rm="${k}|p|${i}" aria-label="Remove this picture">${ico('x', 13, 3)}</button></div>`);
    box.innerHTML = saved.concat(pend).join('');
  }
  document.querySelectorAll('[data-tpic]').forEach(async el => { const u = await picURL(el.dataset.tpic); if (el.isConnected) el.outerHTML = u ? `<img src="${u}" alt="Chart picture">` : '<div class="ph">In Drive</div>'; });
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
  const picked = k => { const now = [...document.querySelectorAll(`[data-chips=${k}] .chip.on`)].map(b => b.dataset.v); return [...TFORM[k].filter(x => now.includes(x)), ...now.filter(x => !TFORM[k].includes(x))]; };   // in the order they were saved
  Object.assign(t, { acct: +fv('f_acct'), sym, mkt: fv('f_mkt'), date: fv('f_date') || today(), time: fv('f_time'), qty: n('f_qty'), en: n('f_en'), sl: n('f_sl'), tp: n('f_tp'), fee: n('f_fee'), fund: n('f_fund'),
    setup: fv('f_setup'), tf: fv('f_tf'), emo: fv('f_emo'), ck: $('f_ck').checked, review: $('f_rev').checked, notes: fv('f_notes'),
    tags: picked('tags'), mis: picked('mis') });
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
  if (!$('f_ovr')) return;
  const a = account(+fv('f_acct')), c = a?.cur || 'USD', sym = cleanSym(fv('f_sym')), p = spec(sym, fv('f_mkt')), priced = fn('f_en') > 0 && fn('f_sl') > 0;
  if (priced) $('f_pips').value = plain(Math.round(Math.abs(fn('f_en') - fn('f_sl')) / p.pip * 10) / 10);
  $('f_pips').disabled = priced; document.querySelectorAll('[data-step=f_pips]').forEach(b => { b.disabled = priced; });
  if (TFORM.auto && sym) $('f_qty').value = plain(sizeUp(sym, a, fn('f_pips') > 0 ? fn('f_pips') : undefined).lot);
  // An exit price fills in what the trade made, until you type the amount yourself.
  if (from === 'f_ovr') TFORM.made = undefined;
  let t = readTradeForm();
  if (from !== 'f_ovr' && !noPrices(t) && !isNaN(fn('f_ex')) && (t.ovr === undefined || from === 'f_ex' || from === 'f_en')) {
    delete t.ovr; const v = plain(cents(pnlRaw(t))) || '0';
    TFORM.made = v; $('f_ovr').value = v; t = readTradeForm();
  }
  const r = riskRaw(t), made = fn('f_ovr'), open = isOpen(t), pips = fn('f_pips');
  $('f_when').innerHTML = esc(whenText(t.date, t.time, 'Now')) + ico('cdown', 15, 2.8);
  $('f_cur').textContent = (CUR_SYM[c] ?? '$').trim(); $('f_pips_u').textContent = p.unit; $('f_qty_u').textContent = p.mkt === 'CSE' || p.mkt === 'Stocks' ? 'shares' : usesLots(p.mkt, a) ? 'lot' : coin(sym);
  $('z_lot').textContent = t.qty > 0 ? sizeText(t.qty, sym, p.mkt, a) : '—'; $('z_pips').textContent = pips > 0 ? `${fnum(pips, 1)} ${p.unit}` : ''; $('z_risk').textContent = r > 0 ? cash(r, c, false) : '';
  $('z_text').textContent = r > 0 && a && riskBase(a) > 0 ? `${cash(r, c, false)} at risk, ${fnum(r / riskBase(a) * 100)}% of ${a.name}` : 'Add a stop to see your risk.';
  $('f_res').innerHTML = [['Hit stop', -r], ['Even', 0], ['1R', r], ['2R', r * 2], ['3R', r * 3]].map(([n, v]) => tile(cents(v), n, cash(cents(v), c), cls(v), !open && !isNaN(made) && Math.abs(made - v) < 0.005 && (r > 0 || v === 0), !(r > 0) && v !== 0)).join('') + tile('', 'Still open', '', '', open);
  const g = a ? guards(a)[0] : null; $('f_guard').innerHTML = g ? `<div class="guard ${g.red ? 'red' : ''}">${esc(g.text)}</div>` : '';
  const bits = [];
  if (t.sl && t.tp && t.en !== t.sl) bits.push('Planned ' + rs(Math.abs(t.tp - t.en) / Math.abs(t.en - t.sl)));
  if (!open && t.qty > 0 && (!$('amtBox').hidden || !$('moreBox').hidden)) { const v = pnlRaw(t); bits.push(`<b class="${cls(v)}">${cash(v, c)}</b>` + (rmul(t) !== null ? `, ${rs(rmul(t))}` : '')); }
  if (partials(t).length) bits.push('the parts you closed are in this amount');
  $('f_calc').innerHTML = bits.join(' · ');
}
async function saveTrade() {
  const btn = document.querySelector('[data-act=saveTrade]'); if (btn?.disabled) return;
  const t = readTradeForm(), F = TFORM;
  if (!t.sym) return toast('Pick a pair first.', true);
  if (!(t.qty > 0)) return toast('Type the size first.', true);
  if (!isOpen(t) && t.xdate < t.date) return toast('It closed before it opened. Check the dates.', true);
  if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
  let id = t.id;
  try {
    const map = {};
    for (const k of ['shots', 'shotsAfter']) for (const p of F.pending[k].splice(0)) { const [pid, fid] = await addPicture(p.file); t[k] = [...(t[k] || []), { id: pid }]; if (fid) map[pid] = fid; }
    const ok = await commit(F.edit ? 'Trade changed' : 'Trade added', R => {
      const tr = clone(t); tr.upd = nowSec();
      if (!t.id) { const ids = R.trades.map(x => x.id).concat(R.deleted || []); id = tr.id = Math.max(Math.floor(nowSec()), ...ids, 0) + 1; }
      const i = R.trades.findIndex(x => x.id === tr.id);
      if (i >= 0) R.trades[i] = tr; else R.trades.push(tr);
      R.driveMap = Object.assign(R.driveMap || {}, map);
      R.last = Object.assign(R.last || {}, { acct: tr.acct, sym: tr.sym, mkt: tr.mkt, prod: tr.prod, lev: tr.lev });
    });
    if (!ok) return;
    closeDialog(); removeDrivePics(F.removed);
    if (F.edit) return;
    const a = account(t.acct); if (a && S.prefs.acct !== a.id && (S.prefs.acct || isFunded(a))) { look(a.id); render(); }     // show the account it went to
    toast(isOpen(t) ? `${side(t)} ${t.sym} is open` : `Saved ${t.sym}  ${cash(pnlRaw(t), curOf(t))}`, false, () => commit('Trade removed', R => { R.trades = R.trades.filter(x => x.id !== id); R.deleted = [...new Set([...(R.deleted || []), id])]; }));
  } catch (e) { toast(e.message || 'The trade could not be saved.', true); }
  finally { if (btn) { btn.disabled = false; btn.textContent = F.edit ? 'Save changes' : 'Save trade'; } }
}
async function removeDrivePics(pids) {
  if (!pids.length || S.demo) return;
  await free();
  const ids = pids.map(p => (S.D.driveMap || {})[p]).filter(Boolean);
  for (const id of ids) { try { await api('DELETE', 'drive/v3/files/' + id, { as: 'none' }); } catch { } }
  if (ids.length) await commit('Old pictures removed', R => { for (const p of pids) delete (R.driveMap || {})[p]; });
}

// ---------- close or delete a trade ----------
function closeForm(id) {
  const t = tradesAll().find(x => x.id === id); if (!t) return;
  const c = curOf(t), px = !noPrices(t);
  openDialog(`<div class="dt">${symIcon(t.sym, 42)}<div><h2>How did it end?</h2><small>${side(t)} ${esc(t.sym)} · ${esc(tradeSize(t, true))}</small></div></div>
  <form id="closeForm"><div class="seg" id="x_part">${[[1, 'All of it'], [0.75, '75%'], [0.5, 'Half'], [0.25, '25%']].map(([v, n]) => `<button type="button" data-part="${v}" class="${v === 1 ? 'on' : ''}">${n}</button>`).join('')}</div>
    <div class="g3" id="x_res" style="margin-top:10px"></div>
    <div class="amt" id="x_amtBox" style="padding-top:12px" hidden><span>${esc((CUR_SYM[c] ?? '$').trim())}</span><input id="x_amt" class="num" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="What it made, minus for a loss"></div>
    <input id="x_px" class="box num" style="margin-top:10px" inputmode="decimal" autocomplete="off" placeholder="Exit price, entry was ${plain(t.en)}" aria-label="Exit price" hidden>
    <p class="num" id="x_out" style="text-align:center;font-weight:600;padding:8px 0"></p><button class="btn w" id="x_save" type="submit" hidden>Save</button>
    ${px ? '<button type="button" class="link w" id="x_usepx">Use the exit price</button>' : ''}<button type="button" class="link w q" id="x_when"></button>
    <div class="g2" id="x_whenBox" hidden>${field('Date', inp('x_date', today(), 'type="date"'))}${field('Time', inp('x_time', nowHM(), 'type="time"'))}</div></form>`);
  TFORM = { close: id, part: 1 };
  const show = m => { $('x_amtBox').hidden = m !== 'amt'; $('x_px').hidden = m !== 'px'; $('x_save').hidden = !m; if (m === 'amt') $('x_px').value = ''; if (m === 'px') $('x_amt').value = ''; if (m) $(m === 'amt' ? 'x_amt' : 'x_px').focus(); upd(); };
  const upd = () => {
    const part = TFORM.part, r = t.qty > 0 ? riskRaw(t) * remQ(t) / t.qty * part : 0, v = closeAmount(t, part);
    $('x_res').innerHTML = r > 0 ? [['Hit stop', -r], ['Even', 0], ['1R', r], ['2R', r * 2], ['3R', r * 3]].map(([n, x]) => `<button type="button" class="tile" style="min-height:76px" data-res="${cents(x)}"><b class="num ${cls(x)}" style="font-size:17px">${cash(cents(x), c)}</b><span class="mute">${n}</span></button>`).join('') + '<button type="button" class="tile" style="min-height:76px" data-res="other"><b style="font-size:17px">Other</b><span class="mute">Type it</span></button>' : '';
    $('x_out').innerHTML = v === null ? '' : `${part >= 1 ? 'Closed with' : 'This part made'} <span class="${cls(v)}">${cash(v, c)}</span>`; $('x_out').hidden = v === null;
    $('x_when').innerHTML = 'Closed ' + esc(whenText(fv('x_date'), fv('x_time'), 'now')) + ico('cdown', 15, 2.8);
    if (!(r > 0) && $('x_amtBox').hidden && $('x_px').hidden) { $('x_amtBox').hidden = false; $('x_save').hidden = false; $('x_amt').focus(); }
  };
  $('closeForm').oninput = upd;
  $('closeForm').onsubmit = e => { e.preventDefault(); doClose(id); };
  $('x_part').onclick = e => { const b = e.target.closest('[data-part]'); if (!b) return; TFORM.part = +b.dataset.part; [...$('x_part').children].forEach(x => x.classList.toggle('on', x === b)); upd(); };
  $('x_res').onclick = e => { const b = e.target.closest('[data-res]'); if (!b) return; if (b.dataset.res === 'other') return show('amt'); $('x_px').value = ''; $('x_amt').value = b.dataset.res; doClose(id); };
  if (px) $('x_usepx').onclick = () => show('px');
  $('x_when').onclick = () => { $('x_whenBox').hidden = !$('x_whenBox').hidden; };
  upd(); loadIcons();
}
// What the closed part made: typed, or worked out from the exit price. null = nothing filled in yet.
function closeAmount(t, part) {
  const amt = fn('x_amt'), px = fn('x_px');
  if (!isNaN(amt)) return amt;
  return px > 0 ? partPnl(t, { q: remQ(t) * part, px }) : null;
}
async function doClose(id) {
  const t0 = tradesAll().find(x => x.id === id), part = TFORM?.part || 1; if (!t0) return;
  const old = clone(t0), amt = fn('x_amt'), px = fn('x_px'), date = fv('x_date') || today(), time = fv('x_time'), v = closeAmount(t0, part);
  if (v === null) return toast('Type what it made first.', true);
  if (date < t0.date) return toast('It closed before it opened. Check the date.', true);
  $('closeForm').style.pointerEvents = 'none';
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
  if ($('closeForm')) $('closeForm').style.pointerEvents = '';
  if (!ok) return;
  closeDialog();
  toast(`${part < 1 ? 'Closed a part of' : 'Closed'} ${old.sym}  ${cash(v, curOf(old))}`, false, () => commit('Trade is open again', R => { const i = R.trades.findIndex(x => x.id === id); if (i >= 0) R.trades[i] = Object.assign(clone(old), { upd: nowSec() }); }));
}
const ask = (title, text, btn, act, id) => openDialog(`<div class="dt"><h2>${title}</h2></div><p class="mute">${text}</p><div class="foot"><button class="btn soft w" data-act="cancel">Keep it</button><button class="btn red w" data-act="${act}" data-id="${esc(id)}">${btn}</button></div>`);
function delTrade(id) {
  const t = tradesAll().find(x => x.id === id); if (!t) return; DETAIL = null;
  ask('Delete this trade?', `${side(t)} ${esc(t.sym)} from ${near(t.date).toLowerCase() === 'today' ? 'today' : longDay(t.date)}, with its pictures. It's removed from your iPhone too on its next sync, and it can't be undone.`, 'Delete trade', 'doDel', id);
}
async function doDel(id) {
  const t = tradesAll().find(x => x.id === id), pids = t ? [...(t.shots || []), ...(t.shotsAfter || [])].map(s => s.id) : [];
  if (await commit('Trade deleted', R => { R.trades = R.trades.filter(x => x.id !== id); R.deleted = [...new Set([...(R.deleted || []), id])]; })) { closeDialog(); removeDrivePics(pids); }
}

// ---------- payouts ----------
function payoutForm(aid) {
  const a = account(aid); if (!a) return;
  const f = fundState(a), profit = Math.max(0, f.eq - a.bal), split = a.split ?? 80;
  openDialog(`<div class="dt">${acctIcon(a, 42)}<div><h2>Add a payout</h2><small>${esc(a.name)}</small></div></div>
  <form id="payForm"><div class="amt"><span>${esc((CUR_SYM[a.cur] ?? '$').trim())}</span><input id="p_amt" class="num" inputmode="decimal" autocomplete="off" placeholder="0" data-focus aria-label="Payout amount"></div>
  <p class="mute small num" id="p_out" style="text-align:center;min-height:20px"></p>${profit > 0 ? `<button type="button" class="link w" data-act="payAll" data-v="${cents(profit)}">Use all profit, ${cash(profit, a.cur, false)}</button>` : ''}
  <div style="margin-top:8px">${field('Date', inp('p_date', today(), 'type="date"'))}</div><p class="hint">It's taken off this account only. Money doesn't change.</p>
  <button class="btn w" style="margin-top:14px" type="submit">Add payout</button></form>`);
  $('payForm').oninput = () => { const v = fn('p_amt'); $('p_out').innerHTML = v > 0 ? `You get <b class="win">${cash(v * split / 100, a.cur, false)}</b> (${fnum(split)}%), the firm keeps ${cash(v * (100 - split) / 100, a.cur, false)}` : ''; };
  $('payForm').onsubmit = e => { e.preventDefault(); doPayout(aid); };
}
async function doPayout(aid) {
  const v = fn('p_amt'), date = fv('p_date') || today();
  if (!(v > 0)) return toast('Type the payout amount first.', true);
  if (await commit('Payout added', R => {
    const a = R.accts.find(x => x.id === aid); if (!a) throw new Error('This account was deleted on another device.');
    a.payouts = a.payouts || []; a.payouts.push({ id: Math.max(0, ...a.payouts.map(p => p.id)) + 1, date, amt: v });
    R.settingsUpd = nowSec();
  })) closeDialog();
}
async function delPayout(aid, pid) {
  const old = (account(aid)?.payouts || []).find(p => p.id === pid); if (!old) return;
  if (await commit('Payout removed', R => { const a = R.accts.find(x => x.id === aid); if (a) a.payouts = (a.payouts || []).filter(p => p.id !== pid); R.settingsUpd = nowSec(); }))
    toast('Payout removed', false, () => commit('Payout is back', R => { const a = R.accts.find(x => x.id === aid); if (a) a.payouts = [...(a.payouts || []), old]; R.settingsUpd = nowSec(); }));
}

// ---------- saved lot sizes ----------
async function saveCalc() {
  const r = calcResult(); if (!r) return toast('Fill in the stop first.', true);
  const e = { id: uuid(), date: today(), time: nowHM(), sym: r.p.sym, lot: r.lot, risk: r.risk, rp: r.rp, dist: rq(r.pips * r.p.pip), pips: r.pips, cur: r.a?.cur || 'USD', acct: r.a?.name || '' };
  await commit('Saved to History', R => { R.calcHist = [e, ...(R.calcHist || [])].slice(0, 60); R.settingsUpd = nowSec(); });
}
function logCalc() {
  const r = calcResult(); if (!r) return toast('Fill in the stop first.', true);
  tradeForm(0, { sym: r.p.sym, acct: r.a?.id, size: r });
}
function otherPair() {
  openDialog(`<div class="dt"><h2>Pick a pair</h2></div><form id="pairForm"><input id="o_sym" class="box" list="symList3" autocomplete="off" placeholder="Pair, like USDJPY" data-focus aria-label="Pair"><datalist id="symList3">${syms().map(s => `<option value="${esc(s.sym)}">`).join('')}</datalist><div class="chips" style="margin-top:12px">${syms().map(s => chipBtn('data-pair', s.sym, s.sym, s.sym === CALC.sym, symIcon(s.sym, 28))).join('')}</div><button class="btn w" style="margin-top:16px">Use this pair</button></form>`);
  $('pairForm').onsubmit = e => { e.preventDefault(); if (cleanSym(fv('o_sym'))) { setCalcSym(fv('o_sym')); closeDialog(); render(); } };
  loadIcons();
}

// ---------- money ----------
function moneyForm(id, o = {}) {
  const m = M(), have = m.accts || [], places = have.length ? have : [{ id: 'new:Bank', name: 'Bank' }, { id: 'new:Cash', name: 'Cash' }];
  const found = id ? (m.tx || []).find(x => x.id === id) : null; if (id && !found) return;
  const t = found ? clone(found) : { id: uuid(), date: today(), type: o.type || 'expense', amt: 0, cat: '', acct: '', from: '', to: '', fund: o.fund || '', note: '', sub: '', plan: false }, edit = !!found;
  const sal = mAcct(m.salaryAcct)?.id || places[0].id, F = { money: t, edit, type: t.type, cat: edit ? t.cat || 'Other' : '', acct: t.acct || t.from, to: t.to, fund: t.fund || (m.funds || [])[0]?.name || '' };
  const byPlan = () => F.type === 'expense' && !edit && have.length > 1 && (m.budgets || []).some(b => b.acct);
  const usual = () => {
    if (edit && mAcct(F.acct)) return;
    if (F.type === 'transfer') { F.acct = sal; F.to = places.find(a => a.id !== sal)?.id || ''; }
    else if (F.type === 'save' || F.type === 'use') F.acct = mAcct((m.funds || []).find(f => f.name === F.fund)?.acct)?.id || sal;
    else if (F.type === 'income') F.acct = sal;
    else F.acct = byPlan() ? 'plan' : mAcct([...(m.tx || [])].reverse().find(x => x.type === 'expense' && !x.sub)?.acct)?.id || sal;
  };
  usual();
  const note0 = edit && ![t.cat, t.fund, 'Transfer'].includes(t.note) ? t.note : '';
  openDialog(`<div class="dt"><h2 id="m_title"></h2></div><form id="moneyForm"><div class="seg" id="m_type" ${edit ? 'hidden' : ''}>${[['expense', 'Spending'], ['income', 'Income'], ['transfer', 'Move'], ...((m.funds || []).length ? [['save', 'Set aside']] : [])].map(([v, n]) => `<button type="button" data-mt="${v}">${n}</button>`).join('')}</div>
    <div class="amt" style="padding-top:12px"><span>Rs</span><input id="m_amt" class="num" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(plain(t.amt))}" data-focus aria-label="Amount in rupees"></div><p class="mute small num" id="m_info" style="text-align:center"></p>
    <div id="m_where"></div><div class="g2" style="margin-top:12px">${field('Date', inp('m_date', t.date, 'type="date"'))}${field('Note', inp('m_note', note0, 'autocomplete="off"'))}</div>
    <div id="m_cats"></div><div class="foot" id="m_foot">${edit ? `<button type="button" class="btn soft danger w" data-act="delMoney" data-id="${esc(t.id)}">Delete</button>` : ''}<button class="btn w">Save</button></div></form>`);
  TFORM = F;
  const chips = (k, on, list) => `<div class="chips" data-mk="${k}">${list.map(([v, n]) => chipBtn('data-v', v, n, v === on)).join('')}</div>`, al = places.map(a => [a.id, a.name]);
  const draw = () => {
    const ty = F.type, isF = ty === 'save' || ty === 'use', b = (m.budgets || []).find(x => x.cat === (o.cat || F.cat));
    $('m_title').textContent = edit ? 'Change entry' : { income: 'Add income', transfer: 'Move money', save: 'Set aside', use: 'Pay from ' + F.fund }[ty] || 'Add spending';
    [...$('m_type').children].forEach(x => x.classList.toggle('on', x.dataset.mt === (ty === 'use' ? 'save' : ty)));
    const left = b ? b.amt - (mStats(today().slice(0, 7)).byCat[b.cat] || 0) : 0;
    $('m_info').textContent = isF ? `${F.fund} has ${lkr(fundBal(F.fund))}` : ty === 'expense' && b ? (left >= 0 ? `${b.cat} has ${lkr(left)} left this month` : `${b.cat} is ${lkr(-left)} over this month`) : '';
    $('m_where').innerHTML = ty === 'transfer' ? `<div class="lab">From</div>${chips('acct', F.acct, al)}<div class="lab">To</div>${chips('to', F.to, al)}`
      : isF ? `<div class="lab">For</div>${chips('fund', F.fund, m.funds.map(f => [f.name, f.name]))}<div class="seg" style="margin-top:12px">${[['save', 'Put in'], ['use', 'Pay from it']].map(([v, n]) => `<button type="button" data-mt="${v}" class="${v === ty ? 'on' : ''}">${n}</button>`).join('')}</div>${ty === 'use' && places.length > 1 ? `<div class="lab">Paid with</div>${chips('acct', F.acct, al)}` : ''}`
      : places.length > 1 ? `<div class="lab">${ty === 'income' ? 'Into' : 'From'}</div>${chips('acct', F.acct, (byPlan() ? [['plan', 'As in Plan']] : []).concat(al))}` : '';
    let cats = ty === 'income' ? ['Salary', 'Trading'] : ty === 'expense' ? ((m.budgets || []).length ? m.budgets.map(x => x.cat) : ['Food', 'Fuel', 'Bills', 'Fun', 'Family']) : null;
    if (cats) {
      if (ty === 'expense') for (const x of [...(m.tx || [])].reverse()) if (x.type === 'expense' && x.cat && !x.sub && x.cat !== 'Other' && !cats.includes(x.cat) && cats.length < 11) cats.push(x.cat);
      if (F.cat && F.cat !== 'Other' && !cats.includes(F.cat)) cats.push(F.cat);
      cats.push('Other');
    }
    $('m_cats').innerHTML = cats ? `<p class="mute small" style="text-align:center;margin:16px 0 10px">${edit ? 'What was it for?' : 'Click what it was for. That saves it.'}</p><div class="${cats.length > 5 ? 'g4' : 'g3'}">${cats.map(x => { const l = moneyLook(x); return `<button type="button" class="tile ${F.cat === x || (o.cat === x && !edit) ? 'on' : ''}" data-mc="${esc(x)}">${l ? ico(l[0], 24, 2) : moneyIcon(x, 26)}<span style="font-weight:600;color:var(--ink)">${esc(x)}</span></button>`; }).join('')}</div>` : '';
    $('m_foot').hidden = !!cats && !edit;
  };
  draw();
  $('moneyForm').onsubmit = e => { e.preventDefault(); if ($('m_foot').hidden && !o.cat) return toast('Click what it was for.'); if (o.cat && !F.cat) F.cat = o.cat; saveMoney(); };
  $('moneyForm').onclick = e => {
    const ty = e.target.closest('[data-mt]'), ch = e.target.closest('[data-mk] .chip'), ca = e.target.closest('[data-mc]');
    if (ty) { F.type = ty.dataset.mt; F.cat = ''; usual(); draw(); $('m_amt').focus(); }
    else if (ch) { F[ch.parentElement.dataset.mk] = ch.dataset.v; if (ch.parentElement.dataset.mk === 'fund') usual(); draw(); }
    else if (ca) { F.cat = ca.dataset.mc; if (edit) draw(); else saveMoney(); }
  };
}
async function saveMoney() {
  const F = TFORM, t = clone(F.money), amt = fn('m_amt'), n = fv('m_note').trim(), ty = F.type, m = M();
  if (!(amt > 0)) { $('m_amt').focus(); return toast('Type the amount first.', true); }
  if (ty === 'transfer' && (F.acct === F.to || !F.to)) return toast('Pick two different accounts.', true);
  const acct = F.acct === 'plan' ? mAcct((m.budgets || []).find(b => b.cat === F.cat)?.acct)?.id || mAcct(m.salaryAcct)?.id || (m.accts || [])[0]?.id || '' : F.acct;
  Object.assign(t, { type: ty, amt, date: fv('m_date') || today(), cat: '', acct: '', from: '', to: '', fund: '' });
  let done;
  if (ty === 'transfer') { t.from = F.acct; t.to = F.to; t.note = n || 'Transfer'; done = `${lkr(amt)} moved to ${mAcct(t.to)?.name || t.to.replace('new:', '')}`; }
  else if (ty === 'save' || ty === 'use') { t.fund = F.fund; t.acct = acct; t.note = n || F.fund; done = ty === 'save' ? `${lkr(amt)} added to ${F.fund}` : `${lkr(amt)} paid from ${F.fund}`; }
  else { t.cat = F.cat || 'Other'; t.acct = acct; t.note = n || t.cat; done = ty === 'income' ? `${lkr(amt)} income added` : `${lkr(amt)} for ${t.cat}`; }
  $('moneyForm').style.pointerEvents = 'none';
  const ok = await commit(F.edit ? 'Entry changed' : 'Entry added', R => {
    R.money = R.money || {}; R.money.tx = R.money.tx || []; R.money.accts = R.money.accts || [];
    for (const k of ['acct', 'from', 'to']) if (String(t[k]).startsWith('new:')) {      // the first Bank or Cash is made here
      const name = t[k].slice(4); let a = R.money.accts.find(x => x.name === name);
      if (!a) { a = { id: uuid(), name, note: '', bal: 0 }; R.money.accts.push(a); if (name === 'Bank' && !R.money.salaryAcct) R.money.salaryAcct = a.id; }
      t[k] = a.id;
    }
    const i = R.money.tx.findIndex(x => x.id === t.id); if (i >= 0) R.money.tx[i] = t; else R.money.tx.push(t);
    R.settingsUpd = nowSec();
  });
  if ($('moneyForm')) $('moneyForm').style.pointerEvents = '';
  if (!ok) return;
  mYM = t.date.slice(0, 7); closeDialog(); render();
  if (!F.edit) toast(done, false, () => commit('Entry removed', R => { R.money.tx = (R.money.tx || []).filter(x => x.id !== t.id); R.settingsUpd = nowSec(); }));
}
async function delMoney(id) {
  const old = (M().tx || []).find(x => x.id === id); if (!old) return;
  if (!await commit('Entry deleted', R => { R.money.tx = (R.money.tx || []).filter(x => x.id !== id); R.settingsUpd = nowSec(); })) return;
  closeDialog(); toast('Entry deleted', false, () => commit('Entry is back', R => { R.money.tx = [...(R.money.tx || []), old]; R.settingsUpd = nowSec(); }));
}

// ---------- clicks and keys ----------
document.addEventListener('click', e => {
  const near = s => e.target.closest(s), a = near('[data-act]');
  if (a) {
    const id = a.dataset.id !== undefined ? (isNaN(+a.dataset.id) || a.dataset.id === '' ? a.dataset.id : +a.dataset.id) : null;
    ({
      addTrade: () => tradeForm(0, { day: a.dataset.day }), editTrade: async () => { if (await flushDetail()) tradeForm(id); }, dupTrade: async () => { if (await flushDetail()) tradeForm(id, { dup: true }); }, saveTrade,
      close: async () => { if (await flushDetail()) closeForm(id); }, delTrade: () => delTrade(id), doDel: () => doDel(id), moreTrades: () => { TF.n += 80; fillTrades(); },
      pickAcct, toAccounts: () => { closeDialog(); go('accounts'); }, moreStats: () => { moreStats = !moreStats; render(); }, moreGal: () => { GF.n += 60; render(); },
      payout: () => payoutForm(id), payAll: () => { $('p_amt').value = a.dataset.v; $('payForm').oninput(); }, delPayout: () => delPayout(id, +a.dataset.p),
      saveCalc, logCalc, calcOther: otherPair, calcPrices: () => { CALC.prices = !CALC.prices; render(); }, useCalc: () => { calcReady(); setCalcSym(a.dataset.sym); go('calc'); },
      delCalc: () => commit('Removed from History', R => { R.calcHist = (R.calcHist || []).filter(x => x.id !== a.dataset.id); R.settingsUpd = nowSec(); }),
      clearCalc: () => ask('Clear all saved sizes?', "The whole list is removed here and on your iPhone. It can't be undone.", 'Clear history', 'doClear', ''),
      doClear: async () => { if (await commit('History cleared', R => { R.calcHist = []; R.settingsUpd = nowSec(); })) closeDialog(); },
      addMoney: () => moneyForm(0, { cat: a.dataset.cat, type: a.dataset.type, fund: a.dataset.fund }), delMoney: () => delMoney(a.dataset.id), moreMoney: () => { MF.n += 80; fillMoney(); },
      galPrev: () => { galIdx--; drawLightbox(); }, galNext: () => { galIdx++; drawLightbox(); }, galTrade: () => tradeDetail(id),
      refresh: () => tokenOK() || S.demo ? refresh() : reconnect(), signOut, cancel: closeDialog, undo: () => { const f = undoFn; undoFn = null; $('toast').classList.remove('show'); f?.(); }
    }[a.dataset.act] || (() => { }))();
    return;
  }
  let b;
  if (b = near('[data-go]')) go(b.dataset.go);
  else if (b = near('[data-scope]')) { look(+b.dataset.scope); if ($('dlg').open) closeDialog(); render(); }
  else if (b = near('[data-trade]')) tradeDetail(+b.dataset.trade);
  else if (b = near('[data-money]')) moneyForm(b.dataset.money);
  else if (b = near('[data-day]')) { calDay = b.dataset.day; render(); }
  else if (b = near('[data-range]')) { S.prefs.range = +b.dataset.range; savePrefs(); render(); }
  else if (b = near('[data-cal]')) { calYM = +b.dataset.cal ? addMonths(calYM, +b.dataset.cal) : today().slice(0, 7); calDay = calYM === today().slice(0, 7) ? today() : calYM + '-01'; render(); }
  else if (b = near('[data-pairgo]')) { Object.assign(TF, { q: '', res: '', setup: '', stage: '', sym: b.dataset.pairgo }); go('trades'); }
  else if (b = near('[data-stage]')) { Object.assign(TF, { q: '', res: '', setup: '', sym: '', stage: b.dataset.stage }); go('trades'); }
  else if (b = near('[data-gal]')) galleryOpen(+b.dataset.gal);
  else if (b = near('[data-gside]')) { GF.after = b.dataset.gside === '1'; render(); }
  else if (b = near('[data-gf]')) { GF.f = b.dataset.gf; GF.n = 60; render(); }
  else if (b = near('[data-mon]')) { mYM = addMonths(mYM, +b.dataset.mon); render(); }
  else if (b = near('[data-mf]')) { MF.f = b.dataset.mf; MF.n = 80; render(); }
  else if (b = near('[data-look]')) { S.prefs.look = b.dataset.look; savePrefs(); applyLook(); render(); }
  else if ((b = near('#c_pairs [data-pair]')) || (b = near('#pairForm [data-pair]'))) { setCalcSym(b.dataset.pair); closeDialog(); render(); }
  else if (b = near('[data-cpips]')) { CALC.pips = +b.dataset.cpips; $('c_pips').value = b.dataset.cpips; showCalc(); }
  else if (b = near('[data-cstep]')) { const st = spec(CALC.sym).stop, s = st >= 100 ? 10 : st >= 20 ? 5 : 1; CALC.pips = Math.max(1, (num(CALC.pips) || 0) + b.dataset.cstep * s); $('c_pips').value = plain(CALC.pips); showCalc(); }
  else if (b = near('[data-risk]')) { CALC.rp = +b.dataset.risk; [...$('c_risk').children].forEach(x => x.classList.toggle('on', x === b)); showCalc(); }
  else if (DETAIL && (b = near('[data-pickone] .chip'))) { DETAIL.setup = DETAIL.setup === b.dataset.v ? '' : b.dataset.v; [...b.parentElement.children].forEach(x => x.classList.toggle('on', x.dataset.v === DETAIL.setup)); }
  else if (DETAIL && (b = near('[data-pickmany] .chip'))) { const v = b.dataset.v, i = DETAIL.mis.indexOf(v); if (i >= 0) DETAIL.mis.splice(i, 1); else DETAIL.mis.push(v); b.classList.toggle('on', i < 0); }
});
document.addEventListener('input', e => { if (e.target.id === 'd_note' && DETAIL) DETAIL.notes = e.target.value; });
document.addEventListener('change', e => { if (e.target.matches('[data-dfile]')) { addDetailPics(e.target.files); } });
document.addEventListener('dragover', e => { const z = e.target.closest?.('[data-ddrop]'); if (z) { e.preventDefault(); z.classList.add('over'); } });
document.addEventListener('drop', e => { const z = e.target.closest?.('[data-ddrop]'); if (z) { e.preventDefault(); addDetailPics(e.dataTransfer.files); } });
$('dlgClose').onclick = closeDialog;
$('syncBtn').onclick = () => tokenOK() || S.demo ? refresh() : reconnect();
$('reconBtn').onclick = reconnect;
document.addEventListener('paste', e => {
  const files = [...(e.clipboardData?.files || [])].filter(f => f.type.startsWith('image/')); if (!files.length) return;
  if (DETAIL) { e.preventDefault(); addDetailPics(files); }
  else if ($('tradeForm') && TFORM?.pending) { e.preventDefault(); addPending(TFORM.pending.shotsAfter.length || isOpen(readTradeForm()) ? 'shots' : 'shotsAfter', files); toast('Picture added'); }
});
document.addEventListener('keydown', e => {
  if ($('dlg').open && $('dlg').classList.contains('lbdlg') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
    const n = galIdx + (e.key === 'ArrowRight' ? 1 : -1);
    if (n >= 0 && n < galList.length) { galIdx = n; drawLightbox(); }
    e.preventDefault(); return;
  }
  if (!S.D || $('dlg').open || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  const k = e.key.toLowerCase();
  if (k === 'n') { e.preventDefault(); tradeForm(0); }
  else if (k === 'm') { e.preventDefault(); moneyForm(); }
  else if (k === 'r') { e.preventDefault(); refresh(); }
  else if (k === '/') { e.preventDefault(); go('trades'); $('tq')?.focus(); }
  else if (k === 'g') go('gallery');
  else if (k && '12345'.includes(k)) go(['home', 'trades', 'calendar', 'stats', 'gallery'][+k - 1]);
});
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS[v] && v !== S.prefs.view && S.D) go(v); });
// Stay fresh: read Drive again when you come back to the window, and every 2 minutes while it's open.
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.D && !S.demo && Date.now() - S.lastSync > 30000 && !$('dlg').open) { if (tokenOK()) refresh(true); else showReconnect(true); } });
setInterval(() => { if (!document.hidden && S.D && !S.demo && !$('dlg').open && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && tokenOK()) refresh(true); }, 120000);

function applyLook() {
  const l = S.prefs.look; if (l) document.documentElement.dataset.theme = l; else delete document.documentElement.dataset.theme;
  document.querySelectorAll('meta[name=theme-color]').forEach((m, i) => { m.content = (l ? l === 'light' : i === 0) ? '#f2f2f7' : '#000000'; });     // the title bar of the installed app
}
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
  applyLook(); setSync(); render();
  if (!S.demo) { getDir().then(h => { if (h) BK.folderName = h.name; }); autoBackup(); }
}
function boot() {
  if (!initGoogle()) {
    S.demo = true; S.D = demoData(); S.lastSync = Date.now();
    start(); $('demoBar').hidden = false;
    return;
  }
  $('gate').hidden = false;
  $('gateBtn').onclick = connect;
  if (tokenOK()) connect();   // still signed in from earlier today: opens straight away
  else if (localStorage.getItem('cb.signed')) { $('gateBtn').lastElementChild.textContent = 'Continue with Google'; $('gateMsg').textContent = 'Welcome back. One click to open your journal.'; }
}
function waitForGoogle(n = 0) {
  const id = (window.CANDLEBOOK || {}).clientId || '';
  if (!id || id.includes('PASTE') || window.google?.accounts?.oauth2 || n > 40) boot();
  else setTimeout(() => waitForGoogle(n + 1), 100);
}
waitForGoogle();
