// Démonstration : le vrai schema.sql tourne dans un PostgreSQL embarqué dans le navigateur.
import schema from '../supabase/schema.sql';
import { leaf } from './leaf.js';
import { iso, uid } from './store.js';

const PW = 'demo-1234';
export async function start() {
  const { PGlite } = await import(new URL('pglite/index.js', document.baseURI).href);
  let db;
  try { db = await PGlite.create('idb://phytovigie-demo-2'); } catch { db = await PGlite.create(); }
  const ready = (await db.query(`select to_regprocedure('phyto.demo_ready()') is not null r`)).rows[0].r;
  if (!ready) await seed(db);
  await db.exec('set role anon');
  return db;
}

async function seed(db) {
  // pgcrypto n'est pas chargé ici : les mots de passe de démonstration sont publics.
  const shim = `create or replace function extensions.gen_salt(text,int) returns text language sql as $$ select 'demo' $$;
    create or replace function extensions.crypt(text,text) returns text language sql as $$ select 'demo$' || encode(sha256(convert_to($1,'UTF8')),'hex') $$;`;
  await db.exec(schema.replace(/create extension if not exists pgcrypto[^;]*;/, () => shim));
  const call = async (fn, a) => (await db.query(`select public.phyto_${fn}(${Object.keys(a).map((k, i) => `p_${k} => $${i + 1}`)}) r`, Object.values(a))).rows[0].r;
  await db.query(`select phyto.install_admin('Admin', '${PW}')`);
  const adm = (await call('login', { code: 'iainas', name: 'Admin', password: PW })).token;
  const co = async (code, name) => (await call('company_save', { token: adm, id: null, code, name, active: true })).id;
  const c = await co('demo', 'Domaine Démo'); const c2 = await co('demo-nord', 'Démo Nord');
  const user = (company, name, role) => call('user_save', { token: adm, company, id: null, name, role, password: PW, active: true });
  await user(c, 'Ali', 'principal'); await user(c, 'Sara', 'agent'); await user(c2, 'Omar', 'principal');
  const tk = {}; for (const n of ['Ali', 'Sara']) tk[n] = (await call('login', { code: 'demo', name: n, password: PW })).token;

  const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
  const plots = [
    ['Serre 1', 'serre', 'tomate', 'Ronde', 1.2, 48, 95, 30.182, -9.482, 4], ['Serre 2', 'serre', 'tomate', 'Cerise', 1.0, 40, 80, 30.1838, -9.4795, 2],
    ['Serre 3', 'serre', 'poivron', 'Carré rouge', 0.8, 32, 110, 30.1805, -9.4781], ['Tunnel fraise', 'serre', 'fraise', '', 0.5, 24, 70, 30.1789, -9.4836],
    ['Champ Est', 'champ', 'courgette', '', 2.4, 30, 40, 30.185, -9.474], ['Verger agrumes', 'champ', 'agrumes', 'Clémentine', 4.5, 22, 2000, 30.1772, -9.4752, 3],
  ].map(([name, kind, crop, variety, area_ha, rows, age, lat, lng, sectors = 1]) => ({ id: uid(), name, kind, crop, variety, area_ha, rows, sectors, planted: day(age), lat, lng }));
  const send = async (who, ops) => { const r = await call('sync', { token: tk[who], since: 0, changes: JSON.stringify(ops.map(([op, d]) => ({ op_id: uid(), op, d }))) }); if (r.rejected.length) throw new Error('seed ' + JSON.stringify(r.rejected)); };
  await send('Ali', plots.map(p => ['plot.save', p]));

  // [parcelle, jours, catégorie, problème, gravité, atteintes, contrôlées, organes, x, y, note, schéma, suivis[jours, gravité, état, note]]
  const rows = [
    [0, 16, 'ravageur', 'tuta', 3, 9, 60, ['feuille_agee'], .22, .3, 'Galeries sur les feuilles du milieu.', 'mines', [[9, 4, 'actif', 'Nouvelles galeries sur les rangs voisins.'], [2, 4, 'traite', 'Feuilles atteintes retirées, pièges changés.']]],
    [1, 4, 'virus', 'tobrfv', 5, 6, 80, ['feuille_jeune', 'fruit'], .7, .62, 'Mosaïque et fruits tachés. Échantillon envoyé au laboratoire.', 'mosaic', []],
    [1, 12, 'ravageur', 'tuta', 2, 3, 60, ['feuille_agee'], .35, .75, '', 'mines', [[5, 2, 'actif', 'Stable.']]],
    [2, 21, 'carence', 'k_mg', 2, 14, 50, ['feuille_agee'], .5, .4, 'Vieilles feuilles jaunes entre les nervures.', 'interveinal', [[10, 2, 'traite', 'Apport ajusté après analyse.'], [3, 1, 'resolu', 'Nouvelles feuilles normales.']]],
    [2, 11, 'ravageur', 'thrips', 3, 11, 50, ['fleur'], .82, .22, 'Présence dans les fleurs, côté ouvrants.', 'web', []],
    [3, 6, 'maladie', 'botrytis', 4, 7, 40, ['fruit', 'fleur'], .4, .55, 'Fruits gris après trois jours humides.', 'mold', [[1, 3, 'traite', 'Aération augmentée, fruits touchés sortis.']]],
    [4, 9, 'maladie', 'oidium', 3, 20, 60, ['feuille_agee'], .28, .48, '', 'powder', [[3, 2, 'traite', 'Moins de taches nouvelles.']]],
    [4, 33, 'virus', 'zymv', 3, 5, 60, ['feuille_jeune'], .66, .7, '', 'mosaic', [[25, 2, 'resolu', 'Plants arrachés.']]],
    [5, 27, 'exces', 'x_sel', 3, 8, 30, ['feuille_agee'], .55, .3, 'EC du sol à contrôler en bout de ligne.', 'margin', [[4, 2, 'traite', 'Irrigation de lessivage effectuée.']]],
    [0, 40, 'anomalie', 'a_seche', 2, 4, 60, ['plante'], .9, .9, 'Goutteurs bouchés en bout de rang.', 'wilt', [[39, 1, 'resolu', 'Goutteurs remplacés.']]],
    [0, 48, 'carence', 'k_ca', 3, 10, 60, ['fruit'], .6, .5, 'Nécrose apicale sur le 3e bouquet.', 'fruit', [[30, 1, 'resolu', 'Irrigation régularisée.']]],
  ];
  for (const [i, r] of rows.entries()) {
    const [p, d, category, problem, severity, affected, checked, organs, x, y, notes, pat, ev] = r, id = uid(), who = i % 3 ? 'Sara' : 'Ali', pl = plots[p];
    await send(who, [['obs.create', { id, plot_id: pl.id, date: day(d), category, problem, severity, affected, checked, organs, x, y, notes, ...(pl.kind === 'champ' ? { lat: pl.lat + (y - .5) / 500, lng: pl.lng + (x - .5) / 400 } : {}) }],
      ...ev.map(([n, s, status, note]) => ['obs.followup', { id: uid(), obs_id: id, date: day(n), severity: s, status, note }])]);
    const ph = await picture(pat).catch(() => null);
    if (ph) await call('photo_put', { token: tk[who], id: uid(), obs: id, event: null, ...ph });
  }
  await db.exec('create function phyto.demo_ready() returns int language sql as $$ select 1 $$;');
}

// Dessin marqué « Exemple », pour ne pas être pris pour une vraie photo.
async function picture(pat) {
  const svg = leaf(pat).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" ').replaceAll('var(--card)', '#cfdcc4');
  const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(svg); await img.decode();
  const draw = (s, q) => {
    const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d');
    g.fillStyle = '#cfdcc4'; g.fillRect(0, 0, s, s); g.drawImage(img, s * .06, s * .02, s * .88, s * .88);
    g.fillStyle = '#0b2e23'; g.font = `700 ${s * .07}px sans-serif`; g.textAlign = 'center'; g.fillText('Exemple', s / 2, s * .965);
    return c.toDataURL('image/jpeg', q);
  };
  return { thumb: draw(200, .6), mime: 'image/jpeg', data: draw(800, .8).split(',')[1] };
}
