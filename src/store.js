// Données locales (IndexedDB), file d'attente hors ligne et synchronisation.
import { call, demo } from './api.js';

export const S = { session: null, plots: new Map(), obs: new Map(), events: new Map(), photos: new Map(), queue: [], state: 'idle', error: null, expired: false };
export const uid = () => crypto.randomUUID();
const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());

let db, base = new Map(), rev = 0, listeners = [];
export const onChange = f => listeners.push(f);
const emit = () => listeners.forEach(f => f());
const req = r => new Promise((ok, ko) => { r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const tx = (stores, f) => new Promise((ok, ko) => { const x = db.transaction(stores, 'readwrite'); f(...stores.map(s => x.objectStore(s))); x.oncomplete = () => ok(); x.onerror = x.onabort = () => ko(x.error); });
const dbName = s => `phytovigie-${s.demo ? 'demo-' : ''}${s.user.id}`;

function readSession() { try { return JSON.parse(localStorage.pv_session || 'null'); } catch { return null; } }
function writeSession(s) { try { s ? localStorage.pv_session = JSON.stringify(s) : delete localStorage.pv_session; } catch {} }

export async function open(session) {
  S.session = session; S.expired = false; writeSession(session);
  if (session.user.role === 'admin') { S.queue = []; return; }
  const r = indexedDB.open(dbName(session), 1);
  r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('items'); d.createObjectStore('queue', { keyPath: 'n', autoIncrement: true }); d.createObjectStore('blobs'); d.createObjectStore('kv'); };
  db = await req(r);
  const x = db.transaction(['items', 'queue', 'kv']);
  const [items, queue, v] = await Promise.all([req(x.objectStore('items').getAll()), req(x.objectStore('queue').getAll()), req(x.objectStore('kv').get('rev'))]);
  base = new Map(items.map(i => [i.t + ':' + i.d.id, i])); S.queue = queue; rev = v || 0;
  rebuild();
}
export async function resume() {
  const s = readSession();
  if (!s || Boolean(s.demo) !== demo) return false;
  await open(s); return true;
}
export async function login(code, name, password) {
  const r = await call('login', { code, name, password });
  if (r.error) throw new Error(r.error);
  await open({ ...r, demo });
}
export async function logout() {
  const s = S.session, keep = S.queue.length > 0;
  if (!S.expired) call('logout', { token: s.token }).catch(() => {});
  writeSession(null); S.session = null; S.expired = false;
  for (const k of ['plots', 'obs', 'events', 'photos']) S[k] = new Map();
  S.queue = []; base = new Map(); rev = 0;
  db?.close(); db = null;
  // Téléphone partagé : rien ne reste si tout a été envoyé.
  if (!keep && s.user.role !== 'admin') indexedDB.deleteDatabase(dbName(s));
}
export const token = () => S.session.token;

// État affiché = dernier état du serveur + modifications en attente.
function rebuild() {
  S.plots = new Map(); S.obs = new Map(); S.events = new Map(); S.photos = new Map();
  for (const { t, d } of base.values()) put(t, { ...d });
  for (const q of S.queue) if (!q.error) applyLocal(q);
}
function put(t, d) {
  if (t === 'plot') d.deleted ? S.plots.delete(d.id) : S.plots.set(d.id, d);
  else if (t === 'obs') S.obs.set(d.id, d);
  else { const m = t === 'event' ? S.events : S.photos; m.has(d.obs_id) || m.set(d.obs_id, []); m.get(d.obs_id).push(d); }
}
function applyLocal({ op, op_id, d, at }) {
  const me = { author_name: S.session.user.name, created_at: at, pending: true };
  if (op === 'plot.save') return put('plot', { ...d, pending: true });
  if (op === 'plot.delete') return S.plots.delete(d.id);
  if (op === 'photo.add') return put('photo', { ...d, ...me });
  if (op === 'obs.create') return put('obs', { ...d, ...me, author_id: S.session.user.id, status: 'actif', cur_severity: d.severity, last_seen: d.date, deleted: false });
  const o = S.obs.get(d.obs_id); if (!o) return;
  o.pending = true;
  if (op === 'obs.followup') {
    put('event', { ...d, ...me, kind: 'suivi' });
    if (d.date >= o.last_seen) Object.assign(o, { cur_severity: d.severity, status: d.status, last_seen: d.date });
  } else if (op === 'obs.update') {
    const changes = {};
    for (const k in d.set) if (JSON.stringify(o[k] ?? null) !== JSON.stringify(d.set[k] ?? null)) changes[k] = { old: o[k] ?? null, new: d.set[k] };
    Object.assign(o, d.set);
    if (!(S.events.get(o.id) || []).some(e => e.kind === 'suivi')) { o.cur_severity = o.severity; o.last_seen = o.date; }
    put('event', { id: op_id, obs_id: o.id, kind: 'correction', date: today(), note: d.reason, changes, ...me });
  } else if (op === 'obs.delete') o.deleted = true;
}

export async function push(ops) {
  const rows = ops.map(({ op, d, blob }) => ({ op_id: uid(), op, d, at: new Date().toISOString(), blob }));
  await tx(['queue', 'blobs'], (q, b) => {
    for (const r of rows) { const { blob, ...row } = r; delete r.blob; if (blob) b.put(blob, row.d.id); q.add(row).onsuccess = e => { r.n = e.target.result; }; }
  });
  S.queue.push(...rows); rebuild(); emit(); sync();
}
export async function retry() { await tx(['queue'], q => S.queue.forEach(r => { delete r.error; q.put(r); })); rebuild(); emit(); sync(); }
export async function discard() {
  const bad = S.queue.filter(r => r.error);
  await tx(['queue', 'blobs'], (q, b) => bad.forEach(r => { q.delete(r.n); if (r.op === 'photo.add') b.delete(r.d.id); }));
  S.queue = S.queue.filter(r => !r.error); rebuild(); emit();
}
const b64 = blob => new Promise((ok, ko) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = ko; r.readAsDataURL(blob); });
export async function photoBlob(id) {
  const local = await req(db.transaction('blobs').objectStore('blobs').get(id));
  if (local) return local;
  const r = await call('photo_get', { token: token(), id });
  const blob = new Blob([Uint8Array.from(atob(r.data), c => c.charCodeAt(0))], { type: r.mime });
  tx(['blobs'], b => b.put(blob, id)).catch(() => {});
  return blob;
}

let running = false, again = false;
export async function sync() {
  if (!S.session || S.expired || S.session.user.role === 'admin') return;
  if (running) { again = true; return; }
  running = true; S.state = 'syncing'; S.error = null; emit();
  const ses = S.session, mine = () => S.session === ses;
  try {
    for (;;) {
      const q = S.queue.filter(r => !r.error);
      if (q[0]?.op === 'photo.add') {
        const r = q[0], blob = await req(db.transaction('blobs').objectStore('blobs').get(r.d.id));
        let error = blob ? null : 'INVALID';
        try { if (blob) await call('photo_put', { token: ses.token, id: r.d.id, obs: r.d.obs_id, event: r.d.event_id, thumb: r.d.thumb, mime: r.d.mime, data: await b64(blob) }); }
        catch (e) { if (['INVALID', 'GONE', 'FORBIDDEN'].includes(e.message)) error = e.message; else throw e; }
        if (!mine()) return;
        await settle([r], error ? [{ op_id: r.op_id, error }] : [], !error);
        continue;
      }
      let k = q.findIndex(r => r.op === 'photo.add'); if (k < 0) k = q.length;
      const batch = q.slice(0, Math.min(k, 50));
      const res = await call('sync', { token: ses.token, since: rev, changes: batch.map(({ op_id, op, d }) => ({ op_id, op, d })) });
      if (!mine()) return;
      if (res.items.length) {
        await tx(['items', 'kv'], (s, kv) => { for (const i of res.items) s.put(i, i.t + ':' + i.d.id); kv.put(res.rev, 'rev'); });
        res.items.forEach(i => base.set(i.t + ':' + i.d.id, i)); rev = res.rev;
      }
      if (res.user.role !== ses.user.role || res.user.name !== ses.user.name || res.company.name !== ses.company.name) { ses.user = res.user; ses.company = res.company; writeSession(ses); }
      await settle(batch, res.rejected);
      if (!res.more && !S.queue.some(r => !r.error)) break;
    }
    S.state = 'ok';
  } catch (e) {
    if (!mine()) return;
    if (e.message === 'SESSION') S.expired = true;
    S.state = 'error'; S.error = e.message;
  } finally {
    running = false;
    if (S.session) { rebuild(); emit(); }
    if (again) { again = false; sync(); }
  }
}
async function settle(batch, rejected, keepPhoto) {
  const bad = new Map(rejected.map(r => [r.op_id, r.error])), sent = new Set();
  await tx(['queue', 'items'], (q, s) => {
    for (const r of batch) {
      if (bad.has(r.op_id)) { r.error = bad.get(r.op_id); q.put(r); continue; }
      q.delete(r.n); sent.add(r);
      if (keepPhoto) { const { mime, ...d } = r.d, i = { t: 'photo', d: { ...d, author_name: S.session.user.name, created_at: r.at } }; s.put(i, 'photo:' + d.id); base.set('photo:' + d.id, i); }
    }
  });
  S.queue = S.queue.filter(r => !sent.has(r));
  rebuild(); emit();
}
