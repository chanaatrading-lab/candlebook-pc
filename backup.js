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

function backupCard() {
  const lastPC = BK.last('pc'), lastDr = BK.last('drive');
  return `<div class="card"><h3>Backups</h3>
    <label class="switch"><input type="checkbox" id="bk_drive" ${BK.drive ? 'checked' : ''} ${S.demo ? 'disabled' : ''}><span></span><div><b>Daily copy in Google Drive</b><div class="mute small">A dated copy in the Candlebook folder once a day. The phone makes the same copies, so there are no doubles. Last 7 kept.${lastDr ? ' Last: ' + shortDay(lastDr) + '.' : ''}</div></div></label>
    <label class="switch"><input type="checkbox" id="bk_pc" ${BK.pc ? 'checked' : ''} ${!BK.supported || S.demo ? 'disabled' : ''}><span></span><div><b>Daily backup to a folder on this PC</b><div class="mute small">${!BK.supported ? 'Needs Chrome or Edge.' : BK.pc ? `Saves <code>candlebook-date.json</code> into <b>${esc(BK.folderName || 'your folder')}</b> once a day while the app is open. Last 30 kept.${lastPC ? ' Last: ' + shortDay(lastPC) + '.' : ''}` : 'Pick a folder once, for example Documents\\Candlebook backups or a OneDrive folder.'}</div></div></label>
    ${BK.pc && BK.needsOK ? `<div class="guard">Windows needs your OK to write to the backup folder again. <button class="link" data-act="bkAllow">Allow</button></div>` : ''}
    <div class="actions">${BK.supported && !S.demo ? `<button class="btn soft" data-act="bkFolder">${BK.pc ? 'Change folder' : 'Choose folder'}</button>${BK.pc ? '<button class="btn soft" data-act="bkNow">Back up now</button>' : ''}` : ''}<span class="grow"></span><button class="btn soft" data-act="bkDownload">Download backup</button></div>
    <p class="mute small">Backups include trades, accounts, payouts, lot size history and Money. Screenshots stay in your Drive folder.</p>
  </div>`;
}
document.addEventListener('change', e => {
  if (e.target.id === 'bk_drive') { BK.drive = e.target.checked; if (BK.drive) autoBackup(); toast(BK.drive ? 'Daily Drive copy on' : 'Daily Drive copy off'); }
  if (e.target.id === 'bk_pc') { if (e.target.checked) { e.target.checked = false; pickFolder(); } else { BK.pc = false; toast('PC backup off'); render(); } }
});
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a) return;
  if (a.dataset.act === 'bkFolder') pickFolder();
  if (a.dataset.act === 'bkNow' || a.dataset.act === 'bkAllow') backupToPC(true).then(render);
  if (a.dataset.act === 'bkDownload') downloadBackup();
});
