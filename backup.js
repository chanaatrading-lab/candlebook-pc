// Candlebook for PC: automatic backups.
// 1) A dated copy in the Drive folder once a day (same names as the phone's, so no doubles; last 7 kept).
// 2) A dated file in a folder on this PC once a day (Chrome or Edge; last 30 kept).
'use strict';

const BK = {
  get drive() { return localStorage.getItem('cb.bkDrive') !== '0'; },
  set drive(v) { localStorage.setItem('cb.bkDrive', v ? '1' : '0'); },
  get pc() { return localStorage.getItem('cb.bkPC') === '1'; },
  set pc(v) { localStorage.setItem('cb.bkPC', v ? '1' : '0'); },
  last: k => localStorage.getItem('cb.bkLast.' + k) || '',
  mark: k => localStorage.setItem('cb.bkLast.' + k, today()),
  folderName: '',
  supported: 'showDirectoryPicker' in window
};

// Keep the chosen folder between visits (browsers allow storing the handle in IndexedDB).
function idb(mode, fn) {
  return new Promise((res, rej) => {
    const r = indexedDB.open('candlebook', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => rej(r.error);
    r.onsuccess = () => { const tx = r.result.transaction('kv', mode), st = tx.objectStore('kv'), q = fn(st); tx.oncomplete = () => res(q?.result); tx.onerror = () => rej(tx.error); };
  });
}
const getDir = () => idb('readonly', s => s.get('dir')).catch(() => null);
const setDir = h => idb('readwrite', s => s.put(h, 'dir'));

async function pickFolder() {
  try {
    const h = await window.showDirectoryPicker({ id: 'candlebook', mode: 'readwrite', startIn: 'documents' });
    await setDir(h); BK.folderName = h.name; BK.pc = true;
    await backupToPC(true);
    render();
  } catch (e) { if (e.name !== 'AbortError') toast('Could not use that folder: ' + e.message, true); }
}
async function dirReady(ask) {
  const h = await getDir(); if (!h) return null;
  BK.folderName = h.name;
  let p = await h.queryPermission({ mode: 'readwrite' });
  if (p !== 'granted' && ask) p = await h.requestPermission({ mode: 'readwrite' });
  return p === 'granted' ? h : null;
}
async function backupToPC(force) {
  if (!BK.supported || !S.D || S.demo) return false;
  if (!force && BK.last('pc') === today()) return false;
  const h = await dirReady(force);
  if (!h) { if (force) toast('Allow Candlebook to use the backup folder.', true); else { BK.needsOK = true; } return false; }
  const name = `candlebook-${today()}.json`;
  const f = await h.getFileHandle(name, { create: true });
  const w = await f.createWritable(); await w.write(JSON.stringify(S.D)); await w.close();
  BK.mark('pc'); BK.needsOK = false;
  // Keep the newest 30 dated files.
  const old = [];
  for await (const [n, e] of h.entries()) if (e.kind === 'file' && /^candlebook-\d{4}-\d{2}-\d{2}\.json$/.test(n)) old.push(n);
  old.sort().reverse().slice(30).forEach(n => h.removeEntry(n).catch(() => { }));
  if (force) toast('Backup saved to ' + h.name + '/' + name);
  return true;
}
async function backupToDrive() {
  if (!BK.drive || S.demo || !S.D || BK.last('drive') === today()) return;
  try {
    if (!S.folderId) await locate();
    const name = `candlebook-${today()}.json`;
    const exists = await findFile(`name='${name}' and '${S.folderId}' in parents and trashed=false`);
    if (!exists) await upload({ name, parents: [S.folderId], mimeType: 'application/json' }, new Blob([JSON.stringify(S.D)], { type: 'application/json' }), 'application/json');
    BK.mark('drive');
    const r = await api('GET', 'drive/v3/files', { query: { q: `name contains 'candlebook-' and '${S.folderId}' in parents and trashed=false`, fields: 'files(id,name)', spaces: 'drive', pageSize: '100' } });
    const list = (r.files || []).filter(f => /^candlebook-\d{4}-\d{2}-\d{2}\.json$/.test(f.name)).sort((a, b) => a.name < b.name ? 1 : -1);
    for (const f of list.slice(7)) api('DELETE', 'drive/v3/files/' + f.id, { as: 'none' }).catch(() => { });
  } catch { }
}
function downloadBackup() {
  const blob = new Blob([JSON.stringify(S.D, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `Candlebook backup ${today()}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
// Runs after Drive is read and after every save; each kind runs at most once a day.
async function autoBackup() {
  if (S.demo) return;
  await backupToDrive();
  if (BK.pc) { try { await backupToPC(false); } catch { } }
}

function viewBackup() {
  const lastPC = BK.last('pc'), lastDr = BK.last('drive'), sw = (id, on, off, t, sub) => `<label class="sw"><span class="ic plain" style="--s:40px">${ico(id === 'bk_drive' ? 'cloud' : 'folder', 22)}</span><span class="tx"><b>${t}</b><small>${sub}</small></span><input type="checkbox" id="${id}" ${on ? 'checked' : ''} ${off ? 'disabled' : ''}><i></i></label>`;
  return head('Google Drive backup') + `<div class="cols"><div><div class="card"><div style="display:flex;align-items:center;gap:13px"><span class="ic" style="--s:48px;background:var(--tint);color:var(--blue)">${ico('cloud', 27, 2)}</span><span class="tx"><b style="font-size:19px;font-weight:700">Google Drive</b><small>${S.demo ? 'Sample trades, not connected' : `Synced ${S.lastSync ? new Date(S.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'just now'}`}</small></span></div>
      <button class="btn w" style="margin-top:14px" data-act="refresh">Sync now</button></div><p class="hint">Everything you change here is saved to Google Drive right away, in the same file as your iPhone.</p>
      ${sec('Runs by itself')}<div class="list">${sw('bk_drive', BK.drive, S.demo, 'A copy each day in Google Drive', `Keeps the last 7. The same copies as your iPhone.${lastDr ? ' Last one ' + near(lastDr).toLowerCase() + '.' : ''}`)}${sw('bk_pc', BK.pc, !BK.supported || S.demo, 'A copy each day on this PC', !BK.supported ? 'Works in Chrome and Edge.' : BK.pc ? `Goes into the folder "${esc(BK.folderName || 'you picked')}", keeps the last 30.${lastPC ? ' Last one ' + near(lastPC).toLowerCase() + '.' : ''}` : 'Pick a folder once. A OneDrive folder works too.')}</div>
      ${BK.pc && BK.needsOK ? `<div class="guard mt"><span class="grow">Windows wants your OK to write to the backup folder again.</span><button class="btn" data-act="bkAllow">Allow</button></div>` : ''}
      ${BK.supported && !S.demo && BK.pc ? '<div class="rowb mt"><button class="btn soft w" data-act="bkFolder">Change folder</button><button class="btn soft w" data-act="bkNow">Copy now</button></div>' : ''}</div>
    <div>${sec('As a file')}<div class="list"><button class="li" data-act="bkDownload"><span class="ic plain">${ico('save', 21)}</span><span class="tx"><b>Save a backup file</b><small>Trades, accounts, saved sizes and money</small></span>${ico('cright', 18, 2.4)}</button></div>
      <p class="hint">Chart pictures stay in your Candlebook folder in Drive. To go back to an older day, use Google Drive backup in the iPhone app.</p></div></div>`;
}
document.addEventListener('change', e => {
  if (e.target.id === 'bk_drive') { BK.drive = e.target.checked; if (BK.drive) autoBackup(); toast(BK.drive ? 'Daily copy in Drive is on' : 'Daily copy in Drive is off'); }
  if (e.target.id === 'bk_pc') { if (e.target.checked) { e.target.checked = false; pickFolder(); } else { BK.pc = false; toast('Daily copy on this PC is off'); render(); } }
});
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'bkFolder') pickFolder();
  if (a.dataset.act === 'bkNow' || a.dataset.act === 'bkAllow') backupToPC(true).then(render);
  if (a.dataset.act === 'bkDownload') downloadBackup();
});
