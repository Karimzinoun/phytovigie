// Exécute le vrai schema.sql dans un PostgreSQL embarqué, avec les droits du rôle public « anon ».
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID as id } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

const db = await PGlite.create({ extensions: { pgcrypto } });
const sql = readFileSync(new URL('../supabase/schema.sql', import.meta.url), 'utf8');
await db.exec(sql);
await db.exec(sql); // relancer ne casse rien
await db.query(`select phyto.install_admin('Karim','motdepasse-admin')`);
await db.exec('set role anon');

const call = async (fn, a) => (await db.query(
  `select public.phyto_${fn}(${Object.keys(a).map((k, i) => `p_${k} => $${i + 1}`)}) r`, Object.values(a))).rows[0].r;
const login = async (code, name, password) => call('login', { code, name, password });
const sync = (token, changes = [], since = 0) => call('sync', { token, since, changes: JSON.stringify(changes) });
const op = (o, d) => ({ op_id: id(), op: o, d });
const company = (token, code, name) => call('company_save', { token, id: null, code, name, active: true });
const user = (token, company, name, role, o = {}) => call('user_save', { token, company, id: o.id ?? null, name, role, password: o.password ?? 'secret-123', active: o.active ?? true });

const admin = (await login('IAINAS', ' karim ', 'motdepasse-admin')).token;
const A = (await company(admin, 'serres-sud', 'Serres du Sud')).id, B = (await company(admin, 'agronord', 'Agro Nord')).id;
await user(admin, A, 'Ali', 'principal'); await user(admin, B, 'Omar', 'principal');
const ali = (await login('serres-sud', 'Ali', 'secret-123')).token, omar = (await login('agronord', 'Omar', 'secret-123')).token;
await user(ali, null, 'Sara', 'agent'); await user(ali, null, 'Nadia', 'agent');
const sara = (await login('serres-sud', 'sara', 'secret-123')).token, nadia = (await login('serres-sud', 'Nadia', 'secret-123')).token;

const plot = { id: id(), name: 'Serre 1', kind: 'serre', crop: 'tomate', rows: 40 };
const obs = { id: id(), plot_id: plot.id, date: '2026-12-10', category: 'ravageur', problem: 'tuta', severity: 3, affected: 4, checked: 50, organs: ['feuille'], x: .3, y: .6 };
await sync(ali, [op('plot.save', plot)]);
assert.deepEqual((await sync(sara, [op('obs.create', obs)])).rejected, []);
const find = async (tok, t, i) => (await sync(tok)).items.find(x => x.t === t && x.d.id === i)?.d;

test('accès direct aux tables refusé', async () => {
  for (const q of ['select * from phyto.users', `select phyto.install_admin('x','12345678')`, `select phyto.next_rev('${A}')`])
    await assert.rejects(db.query(q), /permission denied/);
});
test('une entreprise ne voit ni ne modifie les données d’une autre', async () => {
  assert.equal((await sync(omar)).items.length, 0);
  const r = await sync(omar, [
    op('plot.save', { ...plot, name: 'Volée' }),
    op('obs.create', { ...obs, id: id() }),
    op('obs.followup', { id: id(), obs_id: obs.id, date: '2026-12-11', severity: 1, status: 'resolu' }),
    op('obs.delete', { obs_id: obs.id, reason: 'intrusion' })]);
  assert.equal(r.rejected.length, 4);
  assert.equal((await find(ali, 'plot', plot.id)).name, 'Serre 1');
  assert.equal((await find(ali, 'obs', obs.id)).status, 'actif');
  await assert.rejects(call('users', { token: omar, company: A }), /FORBIDDEN/);
  await assert.rejects(user(omar, A, 'Pirate', 'agent'), /FORBIDDEN/);
});
test('rôles : limites du collègue et du compte principal', async () => {
  await assert.rejects(call('users', { token: sara, company: null }), /FORBIDDEN/);
  await assert.rejects(call('companies', { token: ali }), /FORBIDDEN/);
  await assert.rejects(user(ali, null, 'Chef', 'principal'), /FORBIDDEN/);
  const me = (await call('users', { token: ali, company: null })).find(x => x.name === 'Ali');
  await assert.rejects(user(ali, null, 'Ali', 'agent', { id: me.id }), /FORBIDDEN/);
  assert.equal((await sync(sara, [op('plot.save', { ...plot, name: 'X' })])).rejected[0].error, 'FORBIDDEN');
  assert.equal((await sync(nadia, [op('obs.update', { obs_id: obs.id, reason: 'erreur', set: { severity: 1 } })])).rejected[0].error, 'FORBIDDEN');
  await assert.rejects(sync(admin), /FORBIDDEN/);
});
test('correction : motif obligatoire, ancienne valeur gardée', async () => {
  assert.equal((await sync(sara, [op('obs.update', { obs_id: obs.id, set: { severity: 4 } })])).rejected[0].error, 'REASON');
  const u = op('obs.update', { obs_id: obs.id, reason: 'mauvaise saisie', set: { severity: 4, author_name: 'Faux', deleted: true } });
  await sync(sara, [u]);
  const o = await find(ali, 'obs', obs.id), e = await find(ali, 'event', u.op_id);
  assert.equal(o.severity, 4); assert.equal(o.cur_severity, 4); assert.equal(o.author_name, 'Sara'); assert.equal(o.deleted, false);
  assert.deepEqual(e.changes, { severity: { old: 3, new: 4 } });
});
test('suivi : renvoi sans doublon, et suivi en retard sans effet sur l’état', async () => {
  const f = op('obs.followup', { id: id(), obs_id: obs.id, date: '2026-12-15', severity: 2, status: 'traite', note: 'ok' });
  await sync(nadia, [f]); assert.deepEqual((await sync(nadia, [f])).rejected, []);
  await sync(nadia, [op('obs.followup', { id: id(), obs_id: obs.id, date: '2026-12-12', severity: 5, status: 'actif' })]);
  const o = await find(ali, 'obs', obs.id);
  assert.deepEqual([o.cur_severity, o.status, o.last_seen], [2, 'traite', '2026-12-15']);
  assert.equal((await sync(ali)).items.filter(x => x.t === 'event' && x.d.kind === 'suivi').length, 2);
});
test('une ligne invalide n’empêche pas les autres', async () => {
  const good = { ...obs, id: id() };
  const r = await sync(sara, [op('obs.create', { ...obs, id: id(), severity: 9 }), op('obs.create', { ...obs, id: id(), affected: 90, checked: 5 }), op('obs.create', good)]);
  assert.equal(r.rejected.length, 2); assert.ok(await find(ali, 'obs', good.id));
});
test('photos : relues à l’identique, cloisonnées, vignette vérifiée', async () => {
  const b = Buffer.from(Array.from({ length: 5000 }, (_, i) => i % 256)).toString('base64');
  const p = { token: sara, id: id(), obs: obs.id, event: null, thumb: 'data:image/jpeg;base64,AAAA', mime: 'image/jpeg', data: b };
  await call('photo_put', p); await call('photo_put', p);
  assert.equal((await call('photo_get', { token: ali, id: p.id })).data, b);
  await assert.rejects(call('photo_get', { token: omar, id: p.id }), /GONE/);
  await assert.rejects(call('photo_put', { ...p, token: omar, id: id() }), /GONE/);
  await assert.rejects(call('photo_put', { ...p, id: id(), thumb: 'data:image/jpeg;base64,A" onerror="x' }), /INVALID/);
});
test('secteurs : enregistrés, bornés, gardés par une ancienne version', async () => {
  const p = { ...plot, id: id(), name: 'Serre 9', sectors: 4 };
  await sync(ali, [op('plot.save', p)]);
  assert.equal((await find(sara, 'plot', p.id)).sectors, 4);
  const { sectors, ...old } = p;
  await sync(ali, [op('plot.save', { ...old, name: 'Serre 9 bis' })]);
  const q = await find(ali, 'plot', p.id); assert.deepEqual([q.name, q.sectors], ['Serre 9 bis', 4]);
  assert.equal((await sync(ali, [op('plot.save', { ...p, sectors: 0 })])).rejected[0].error, 'INVALID');
  assert.equal((await find(ali, 'plot', plot.id)).sectors, 1);
});
test('suppression d’une parcelle : compte principal seulement, dans son entreprise, définitive', async () => {
  const p = { ...plot, id: id(), name: 'À supprimer' }, o = { ...obs, id: id(), plot_id: p.id }, del = () => op('plot.delete', { id: p.id });
  await sync(ali, [op('plot.save', p), op('obs.create', o)]);
  assert.equal((await sync(sara, [del()])).rejected[0].error, 'FORBIDDEN');
  assert.equal((await sync(omar, [del()])).rejected[0].error, 'GONE');
  assert.equal((await find(ali, 'plot', p.id)).deleted, false);
  const before = (await call('companies', { token: admin })).find(c => c.id === A).observations;
  assert.deepEqual((await sync(ali, [del(), del()])).rejected, []);
  const q = await find(sara, 'plot', p.id); assert.deepEqual([q.deleted, q.deleted_by], [true, 'Ali']);
  assert.equal((await call('companies', { token: admin })).find(c => c.id === A).observations, before - 1);
  const r = await sync(ali, [op('plot.save', p), op('obs.create', { ...o, id: id() }), op('obs.followup', { id: id(), obs_id: o.id, date: '2026-12-20', severity: 1, status: 'resolu' })]);
  assert.deepEqual(r.rejected.map(x => x.error), ['GONE', 'GONE', 'GONE']);
  assert.equal((await find(ali, 'obs', obs.id)).deleted, false);
});
test('synchronisation par pages, sans perte', async () => {
  const big = Array.from({ length: 4 }, () => Array.from({ length: 90 }, () => op('obs.create', { ...obs, id: id() })));
  for (const c of big) await sync(sara, c);
  let since = 0, seen = new Set(), r;
  do { r = await sync(ali, [], since); r.items.forEach(x => seen.add(x.d.id)); since = r.rev; } while (r.more);
  for (const c of big.flat()) assert.ok(seen.has(c.d.id));
});
test('mot de passe : trop court refusé, changement, blocage après 8 échecs', async () => {
  await assert.rejects(user(ali, null, 'Court', 'agent', { password: '123' }), /WEAK_PASSWORD/);
  await assert.rejects(call('password', { token: nadia, old: 'faux', new: 'nouveau-123' }), /BAD_PASSWORD/);
  await call('password', { token: nadia, old: 'secret-123', new: 'nouveau-123' });
  assert.ok((await login('serres-sud', 'Nadia', 'nouveau-123')).token);
  for (let i = 0; i < 8; i++) assert.equal((await login('serres-sud', 'Nadia', 'x')).error, 'LOGIN');
  assert.equal((await login('serres-sud', 'Nadia', 'nouveau-123')).error, 'LOCKED');
  assert.equal((await login('inconnu', 'x', 'y')).error, 'LOGIN');
});
test('désactiver un compte ou une entreprise coupe la session', async () => {
  const s = (await call('users', { token: ali, company: null })).find(x => x.name === 'Sara');
  await user(ali, null, 'Sara', 'agent', { id: s.id, active: false, password: '' });
  await assert.rejects(sync(sara), /SESSION/);
  assert.equal((await login('serres-sud', 'Sara', 'secret-123')).error, 'DISABLED');
  await call('company_save', { token: admin, id: B, code: null, name: 'Agro Nord', active: false });
  await assert.rejects(sync(omar), /SESSION/);
  await assert.rejects(company(admin, 'serres-sud', 'Doublon'), /DUPLICATE/);
});
