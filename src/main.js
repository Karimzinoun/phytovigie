import { t, lang, setLang, applyLang, LANGS, organ, fmtDate, num } from './i18n.js';
import { CATALOG, byKey, CATS, CROPS, ORGANS, PATTERNS } from './catalog.js';
import { leaf } from './leaf.js';
import { call, configured, preview, demo, setDemo, loadConfig } from './api.js';
import { native, printPage, saveText } from './native.js';
import * as store from './store.js';
import { SEV, nSectors, sectorOf, sectorRows, sName, rowOf, indexedPlan, indexedMap, legend, columns, bars } from './report.js';
const { S, uid, today, iso } = store;

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ls = { get: k => { try { return localStorage[k]; } catch {} }, set: (k, v) => { try { localStorage[k] = v; } catch {} } };
const theme = v => { document.documentElement.dataset.theme = v; };
theme(ls.get('pv_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
applyLang();

const I = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', foyers: 'M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.500C5 14.700 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', report: 'M12 5v14M5 12h14', guide: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13', more: 'M4 7h16M4 12h16M4 17h16',
  plots: 'M3 20V10l9-6 9 6v10zM8 20v-9M12 20V9M16 20v-9', team: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.600 3.500 5.500', summary: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M14 3v5h5', companies: 'M4 21V4h9v17M13 9h7v12M7 8h3M7 12h3M7 16h3M16 13h1M16 17h1M2 21h20',
  map: 'M9 4 3 6.500v13.500l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20', sync: 'M20 11a8 8 0 0 0-14.500-4L3 9.500M3 4v5.500h5.500M4 13a8 8 0 0 0 14.500 4l2.500-2.500M21 20v-5.500h-5.500', gallery: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9v.01', camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', gps: 'M12 3v3M12 18v3M3 12h3M18 12h3M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z', back: 'M15 5l-7 7 7 7', x: 'M6 6l12 12M18 6 6 18', warn: 'M12 4 2.500 20h19zM12 10v4M12 17v.5',
  maladie: 'M12 3v4M12 17v4M3 12h4M17 12h4M5.600 5.600l2.800 2.800M15.600 15.600l2.800 2.800M5.600 18.400l2.800-2.800M15.600 8.400l2.800-2.800M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', ravageur: 'M12 8c3 0 4.500 2.500 4.500 6S14.500 20 12 20s-4.500-2.500-4.500-6S9 8 12 8zM9 5.500 10.500 8M15 5.500 13.500 8M7.500 12 4 10M7.500 15H3.500M8.500 18 5 20.500M16.500 12 20 10M16.500 15h4M15.500 18l3.500 2.500M12 8v12', virus: 'M12 3l7.500 4.500v9L12 21l-7.500-4.500v-9zM12 3v18M4.500 7.500l15 9M19.500 7.500l-15 9', carence: 'M12 20V8M12 12C8 12 5 10 5 5c5 0 7 3 7 7zM12 15c3 0 6-1 7-5-4-1-7 1-7 5M8 21h8', exces: 'M12 20V5M6 11l6-6 6 6M5 21h14', anomalie: 'M12 21a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17zM12 8v5M12 16.200v.3',
};
const icon = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const sev = (n, label = true) => `<span class="sev s${n}"><b>${n}</b>${label ? t('s' + n) : ''}</span>`;
const stat = s => `<span class="st ${s}">${t(s)}</span>`;
const opt = (v, l, cur) => `<option value="${esc(v)}" ${String(v) === String(cur ?? '') ? 'selected' : ''}>${esc(l)}</option>`;
const field = (label, input, hint = '') => `<label class="f"><span>${label}</span>${input}${hint ? `<small>${hint}</small>` : ''}</label>`;
const tt = (k, v) => esc(t(k, v));

const role = () => S.session?.user.role;
const chief = () => role() === 'principal';
const alive = () => [...S.obs.values()].filter(o => !o.deleted && S.plots.has(o.plot_id));
const open = () => alive().filter(o => o.status !== 'resolu');
const plotsOn = () => [...S.plots.values()].filter(p => !p.archived).sort((a, b) => a.name.localeCompare(b.name, lang, { numeric: true }));
const title = o => byKey[o.problem]?.name[lang] || o.problem_text || t('unknown');
const pname = o => S.plots.get(o.plot_id)?.name || '';
const daysAgo = d => { const [y, m, j] = d.split('-').map(Number); return Math.round((new Date(new Date().setHours(0, 0, 0, 0)) - new Date(y, m - 1, j)) / 864e5); };
const photosOf = id => (S.photos.get(id) || []).slice().sort((a, b) => a.created_at < b.created_at ? -1 : 1);
const canEdit = o => chief() || o.author_id === S.session.user.id;

function alerts() {
  const os = open(), spread = {};
  for (const o of os) if (o.problem) (spread[o.problem] ??= new Set()).add(o.plot_id);
  return os.map(o => {
    const why = [], n = daysAgo(o.last_seen);
    if (byKey[o.problem]?.regulated) why.push([4, t('a_reg')]);
    if (o.cur_severity >= 4) why.push([o.cur_severity, t('a_severe', { s: t('s' + o.cur_severity).toLowerCase() })]);
    if (n >= 7) why.push([2, t('a_stale', { n })]);
    if (spread[o.problem]?.size > 1) why.push([1, t('a_spread', { n: spread[o.problem].size })]);
    return { o, why: why.map(w => w[1]), w: why.reduce((s, x) => s + x[0], 0) };
  }).filter(a => a.w > 1).sort((a, b) => b.w - a.w);
}

// ───────────── Plan d'une parcelle ─────────────
function plan(p, foyers, { pick, mini } = {}) {
  const W = 300, H = mini ? 120 : 190, n = Math.min(p.rows || 20, mini ? 14 : 60), g = W / n;
  let rows = '';
  for (let i = 0; i < n; i++) rows += `<rect x="${(i * g + g * .22).toFixed(1)}" y="8" width="${(g * .56).toFixed(1)}" height="${H - 16}" rx="${Math.min(g * .28, 4).toFixed(1)}"/>`;
  // Traits de longueur nulle à bouts ronds : ils restent circulaires quand le plan s'étire.
  const dot = o => { if (o.x == null) return ''; const d = `M${(o.x * W).toFixed(1)} ${(o.y * H).toFixed(1)}h.01`; return `<g class="dot s${o.cur_severity || o.severity || 3}" ${mini || pick ? '' : `data-go="foyer-${o.id}" tabindex="0" role="link" aria-label="${esc(title(o))}"`}><path class="hit" d="${d}"/><path class="ring" d="${d}"/><path class="core" d="${d}"/></g>`; };
  const S = nSectors(p); let cut = '', names = '';
  for (let s = 0; s < S && S > 1; s++) { const [a, b] = sectorRows(p, s); if (s) cut += `<path class="cut" d="M${(a / p.rows * W).toFixed(1)} 0V${H}"/>`; if (!mini && (S <= 10 || s % 2 === 0)) names += `<span style="left:${((a + b) / 2 / p.rows * 100).toFixed(1)}%">${sName(s)}</span>`; }
  const svg = `<svg class="plan ${p.kind} ${pick ? 'pick' : ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" ${pick ? 'id="pick"' : ''} role="img" aria-label="${esc(p.name)}"><rect class="ground" width="${W}" height="${H}" rx="${p.kind === 'serre' ? 10 : 0}"/><g class="rows">${rows}</g>${p.kind === 'serre' ? `<path class="aisle" d="M0 ${H / 2}H${W}"/>` : ''}${cut}${foyers.map(dot).join('')}</svg>`;
  return names ? `<div class="pl" dir="ltr">${svg}<div class="sn" aria-hidden="true">${names}</div></div>` : svg;
}
const where = (o, p) => [o.x != null && p ? `${nSectors(p) > 1 ? sName(sectorOf(o, p)) + ' · ' : ''}${t('row')} ${rowOf(o, p) + 1} · ${t('ofLength', { n: Math.round(o.y * 100) })}` : '', o.place].filter(Boolean).join(' · ');

const thumb = (o, cls = '') => { const ph = photosOf(o.id).at(-1); return ph ? `<img class="th ${cls}" src="${esc(ph.thumb)}" alt="">` : `<span class="th ${cls}">${icon(o.category)}</span>`; };
const card = (o, extra = '') => `<a class="row" href="#foyer-${o.id}">${thumb(o)}<span class="rb"><b>${esc(title(o))}</b><span>${esc(pname(o))} · ${esc(where(o, S.plots.get(o.plot_id)) || fmtDate(o.date, { day: 'numeric', month: 'short' }))}</span>${extra || `<span class="tags">${sev(o.cur_severity)}${stat(o.status)}${o.pending ? `<span class="st wait">${t('pending')}</span>` : ''}</span>`}</span></a>`;

// ───────────── Écrans ─────────────
const V = {};
const head = (h, back, extra = '') => `<header class="vh">${back ? `<a class="ib" href="#${back}" aria-label="${t('back')}">${icon('back')}</a>` : ''}<h1>${h}</h1>${extra}</header>`;
const emptyPlots = () => `<section class="empty"><div class="big">${leaf('')}</div><h2>${t('noPlots')}</h2><p>${t(chief() ? 'noPlotsHelp' : 'noPlotsAgent')}</p>${chief() ? `<button class="btn" data-act="plot-edit">${t('newPlot')}</button>` : ''}</section>`;

V.home = () => {
  const ps = plotsOn(); if (!ps.length) return emptyPlots();
  const os = open(), hit = new Set(os.map(o => o.plot_id)), al = alerts();
  const worst = p => Math.max(0, ...os.filter(o => o.plot_id === p.id).map(o => o.cur_severity));
  const weeks = [], mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - (mon.getDay() + 6) % 7);
  for (let i = 7; i >= 0; i--) { const a = new Date(mon), b = new Date(mon); a.setDate(a.getDate() - 7 * i); b.setDate(b.getDate() - 7 * i + 7); weeks.push({ d: iso(a), n: alive().filter(o => o.date >= iso(a) && o.date < iso(b)).length }); }
  const mx = Math.max(1, ...weeks.map(w => w.n)), cats = CATS.map(c => [c, os.filter(o => o.category === c).length]), cm = Math.max(1, ...cats.map(c => c[1]));
  return `<section class="hero"><div class="ht"><h1>${os.length ? os.length === 1 ? t('heroOne') : t('heroN', { n: os.length }) : t('heroNone')}</h1><p>${t('heroSub', { a: hit.size, b: ps.length })}</p><a class="btn sun" href="#report">${icon('report')}${t('newFoyer')}</a></div>
    <div class="farm">${ps.sort((a, b) => worst(b) - worst(a)).map(p => { const f = os.filter(o => o.plot_id === p.id); return `<a href="#plot-${p.id}">${plan(p, f, { mini: true })}<b>${esc(p.name)}</b><span>${f.length ? f.length === 1 ? t('oneFoyer') : tt('nFoyers', { n: f.length }) : t('healthy')}</span></a>`; }).join('')}</div></section>
  <div class="cols"><section><h2>${t('priorities')}</h2>${al.length ? al.slice(0, 6).map(a => card(a.o, `<span class="why">${sev(a.o.cur_severity, false)}${esc(a.why.join(' · '))}</span>`)).join('') : `<p class="mut">${t('noPriority')}</p>`}</section>
  <div><section><h2>${t('weekly')}</h2><div class="bars" role="img" aria-label="${esc(weeks.map(w => fmtDate(w.d) + ' : ' + w.n).join(', '))}">${weeks.map(w => `<div title="${esc(t('weekOf', { d: fmtDate(w.d) }) + ' : ' + w.n)}"><b>${w.n || ''}</b><i style="height:${w.n / mx * 100}%"></i><span>${fmtDate(w.d, { day: 'numeric', month: 'numeric' })}</span></div>`).join('')}</div></section>
  <section><h2>${t('byCat')}</h2>${cats.map(([c, n]) => `<a class="hb" href="#foyers" data-cat="${c}">${icon(c)}<span>${t(c)}</span><i><u style="width:${n / cm * 100}%"></u></i><b>${n}</b></a>`).join('')}</section></div></div>`;
};

const F = { q: '', cat: '', plot: '', st: 'open', view: 'list' };
const filtered = () => alive().filter(o => (!F.cat || o.category === F.cat) && (!F.plot || o.plot_id === F.plot) && (!F.st || (F.st === 'open' ? o.status !== 'resolu' : o.status === F.st)) && (!F.q || (title(o) + ' ' + pname(o) + ' ' + (o.notes || '') + ' ' + o.author_name).toLowerCase().includes(F.q.toLowerCase()))).sort((a, b) => b.date < a.date ? -1 : b.date > a.date ? 1 : b.created_at < a.created_at ? -1 : 1);
function foyerBody() {
  const os = filtered();
  if (F.view === 'map') return `<div id="map"></div>`;
  if (!os.length) return `<p class="mut pad">${t('noResult')}</p>`;
  if (F.view === 'plan') return `<div class="plans">${plotsOn().filter(p => os.some(o => o.plot_id === p.id)).map(p => `<section><h2><a href="#plot-${p.id}">${esc(p.name)}</a></h2>${plan(p, os.filter(o => o.plot_id === p.id))}</section>`).join('')}</div>`;
  return `<div class="grid">${os.map(o => card(o)).join('')}</div>`;
}
V.foyers = () => { if (!S.plots.has(F.plot)) F.plot = ''; return `${head(t('foyers'), '', `<div class="seg" role="group">${['list', 'plan', 'map'].map(v => `<button data-act="view" data-v="${v}" aria-pressed="${F.view === v}">${t(v)}</button>`).join('')}</div>`)}
  <div class="filters"><input id="q" type="search" placeholder="${t('search')}" aria-label="${t('search')}" value="${esc(F.q)}"><select id="fst" aria-label="${t('status')}">${opt('open', t('open'), F.st)}${opt('', t('allM'), F.st)}${['actif', 'traite', 'resolu'].map(s => opt(s, t(s), F.st)).join('')}</select><select id="fcat" aria-label="${t('type')}">${opt('', `${t('type')} : ${t('allM')}`, F.cat)}${CATS.map(c => opt(c, t(c), F.cat)).join('')}</select><select id="fplot" aria-label="${t('plot')}">${opt('', `${t('plots')} : ${t('all')}`, F.plot)}${plotsOn().map(p => opt(p.id, p.name, F.plot)).join('')}</select></div><div id="list">${foyerBody()}</div>`; };

let mapObj;
async function drawMap() {
  const el = $('#map'); if (!el) return;
  const pts = [...filtered().filter(o => o.lat != null).map(o => ({ o, ll: [o.lat, o.lng] })), ...plotsOn().filter(p => p.lat != null && (!F.plot || p.id === F.plot)).map(p => ({ p, ll: [p.lat, p.lng] }))];
  if (!pts.length) { el.outerHTML = `<p class="mut pad">${t('noGps')}</p>`; return; }
  const L = (await import('leaflet')).default; if (!el.isConnected) return;
  mapObj?.remove(); mapObj = L.map(el); mapObj.attributionControl.setPrefix('Leaflet');
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(mapObj);
  // Cadrer avant de dessiner ; les foyers sont ajoutés en dernier pour rester au-dessus des parcelles.
  mapObj.fitBounds(L.latLngBounds(pts.map(x => x.ll)).pad(.25), { maxZoom: 17 });
  for (const { o, p, ll } of pts.sort((x, y) => !!x.o - !!y.o)) {
    const a = document.createElement('a'); a.href = o ? '#foyer-' + o.id : '#plot-' + p.id; a.textContent = o ? `${title(o)} — ${pname(o)}` : p.name;
    L.circleMarker(ll, o ? { radius: 6 + o.cur_severity, weight: 2, color: '#fff', fillColor: SEV[o.cur_severity], fillOpacity: 1 } : { radius: 16, weight: 2, color: '#13707a', fillOpacity: .12 }).bindPopup(a).addTo(mapObj);
  }
}

const FIELD = { plot_id: 'plot', date: 'date', category: 'type', problem: 'problem', problem_text: 'describe', severity: 'severity', affected: 'affected', checked: 'checked', organs: 'organs', notes: 'notes', place: 'place', x: 'location', y: 'location', lat: 'gps', lng: 'gps' };
const val = (k, v) => v == null || v === '' || v.length === 0 ? '—' : k === 'plot_id' ? S.plots.get(v)?.name || '—' : k === 'category' ? t(v) : k === 'problem' ? byKey[v]?.name[lang] || v : k === 'severity' ? t('s' + v) : k === 'date' ? fmtDate(v) : k === 'organs' ? v.map(organ).join(', ') : (k === 'x' || k === 'y') ? Math.round(v * 100) + ' %' : v;
V.foyer = id => {
  const o = S.obs.get(id), p = o && S.plots.get(o.plot_id); if (!o || o.deleted || !p) return head(t('foyers'), 'foyers') + `<p class="mut pad">${t('e_GONE')}</p>`;
  const ph = photosOf(id), c = byKey[o.problem], ev = (S.events.get(id) || []).slice().sort((a, b) => a.created_at < b.created_at ? 1 : -1);
  const facts = [[t('plot'), `<a href="#plot-${p.id}">${esc(p.name)}</a>`], [t('crop'), t(p.crop)], [t('date'), fmtDate(o.date)], [t('author'), esc(o.author_name)], o.checked ? [t('incidence'), `${num((o.affected || 0) / o.checked * 100)} % (${o.affected || 0}/${o.checked})`] : o.affected != null && [t('affected'), o.affected], o.organs?.length && [t('organs'), o.organs.map(organ).join(', ')]].filter(Boolean);
  return `${head(esc(title(o)), 'foyers')}<div class="tags lead">${sev(o.cur_severity)}${stat(o.status)}<span class="st">${t(o.category)}</span>${o.pending ? `<span class="st wait">${t('pending')}</span>` : ''}</div>
  ${c?.regulated ? `<p class="alert">${icon('warn')}<span>${t('regNote')}</span></p>` : ''}
  <div class="cols"><div>${ph.length ? `<div class="gal">${ph.map(x => `<button data-act="photo" data-id="${x.id}"><img src="${esc(x.thumb)}" alt="${esc(title(o))}, ${fmtDate(iso(new Date(x.created_at)))}"></button>`).join('')}</div>` : ''}
    ${o.notes ? `<p class="note">${esc(o.notes)}</p>` : ''}<dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${c ? `<a class="link" href="#guide-${c.key}">${t('signs')}</a>` : ''}
    ${o.x != null || o.lat != null || o.place ? `<section><h2>${t('location')}</h2>${o.x != null ? plan(p, [o]) : ''}<p class="mut">${esc(where(o, p))}</p>${o.lat != null ? `<a class="link" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${+o.lat}&mlon=${+o.lng}#map=18/${+o.lat}/${+o.lng}">${t('openMap')}</a>` : ''}</section>` : ''}</div>
  <div><div class="acts"><button class="btn" data-act="follow" data-id="${id}">${t('followup')}</button>${canEdit(o) ? `<a class="btn sec" href="#edit-${id}">${t('correct')}</a><button class="btn sec bad" data-act="obs-del" data-id="${id}">${t('del')}</button>` : ''}</div>
  <section><h2>${t('history')}</h2><ol class="tl">${ev.map(e => `<li><b>${t(e.kind)}</b> <span class="mut">${fmtDate(e.date)} · ${esc(e.author_name)}</span>${e.severity ? `<span class="tags">${sev(e.severity)}${stat(e.status)}</span>` : ''}${e.note ? `<p>${esc(e.note)}</p>` : ''}${e.changes ? `<ul>${Object.entries(e.changes).map(([k, v]) => `<li>${t(FIELD[k] || k)} : <s>${esc(val(k, v.old))}</s> → ${esc(val(k, v.new))}</li>`).join('')}</ul>` : ''}</li>`).join('')}<li><b>${t('created')}</b> <span class="mut">${fmtDate(o.date)} · ${esc(o.author_name)}</span></li></ol></section></div></div>`;
};

// ───────────── Saisie d'un foyer ─────────────
let N = null; // saisie en cours, gardée si l'on consulte le guide
const blank = () => ({ plot_id: plotsOn().length === 1 ? plotsOn()[0].id : '', date: today(), category: '', problem: '', problem_text: '', severity: 0, affected: '', checked: '', organs: [], notes: '', x: null, y: null, lat: null, lng: null, place: '', photos: [] });
V.report = () => { if (!plotsOn().length) return emptyPlots(); if (!N || N.edit) N = blank(); return form(); };
V.edit = id => { const o = S.obs.get(id); if (!o || o.deleted || !S.plots.has(o.plot_id) || !canEdit(o)) return V.foyer(id); if (N?.edit !== id) N = { ...blank(), ...o, problem: o.problem || (o.problem_text ? 'other' : ''), edit: id, photos: [], reason: '' }; return form(); };
const problemOptions = () => { const crop = S.plots.get(N.plot_id)?.crop, l = CATALOG.filter(c => (!N.category || c.cat === N.category) && (!crop || crop === 'autre' || c.crops.includes('*') || c.crops.includes(crop) || c.key === N.problem)); return opt('', t('unknown'), N.problem) + l.map(c => opt(c.key, c.name[lang], N.problem)).join('') + opt('other', t('otherProblem'), N.problem); };
// Deux boutons : dans l'APK, seul « capture » ouvre l'appareil photo.
const photoPick = id => `<label class="addph">${icon('camera')}${t('takePhoto')}<input data-ph="${id}" type="file" accept="image/*" capture="environment"></label><label class="addph">${icon('gallery')}${t('fromGallery')}<input id="${id}" data-ph="${id}" type="file" accept="image/*" multiple></label>`;
const picks = () => N.photos.map((p, i) => `<span class="ph"><img src="${p.thumb}" alt=""><button type="button" data-act="ph-x" data-i="${i}" aria-label="${t('remove')}">${icon('x')}</button></span>`).join('');
const llText = (p, clear) => p.lat != null ? `<span class="mut">${t('gpsOk')} (<bdi dir="ltr">${(+p.lat).toFixed(5)}, ${(+p.lng).toFixed(5)}</bdi>)</span> <button type="button" class="link" ${clear}>${t('gpsClear')}</button>` : '';
const gpsLine = () => llText(N, 'data-act="gps-x"');
const locBox = () => { const p = S.plots.get(N.plot_id); return p ? `<p class="mut">${t('tapPlan')}</p>${plan(p, [{ ...N, cur_severity: N.severity || 3 }], { pick: true })}<p id="wh">${esc(where({ x: N.x, y: N.y }, p))}</p>` : `<p class="mut">${t('e_PLACE')}</p>`; };
const form = () => `${head(t(N.edit ? 'correct' : 'newFoyer'), N.edit ? 'foyer-' + N.edit : 'home')}<form id="fo" class="form" novalidate>
  ${field(t('plot'), `<select id="n-plot_id">${opt('', '—', N.plot_id)}${[...S.plots.values()].filter(p => !p.archived || p.id === N.plot_id).sort((a, b) => a.name.localeCompare(b.name)).map(p => opt(p.id, `${p.name} · ${t(p.crop)}`, N.plot_id)).join('')}</select>`)}
  <fieldset><legend>${t('type')}</legend><div class="chips six">${CATS.map(c => `<button type="button" data-act="n-cat" data-v="${c}" aria-pressed="${N.category === c}">${icon(c)}${t(c)}</button>`).join('')}</div></fieldset>
  <div>${field(t('problem'), `<select id="n-problem">${problemOptions()}</select>`)}<div id="otherbox" ${N.problem === 'other' ? '' : 'hidden'}>${field(t('describe'), `<input id="n-problem_text" maxlength="120" value="${esc(N.problem_text)}">`)}</div><a class="link" href="#guide">${t('helpId')}</a></div>
  <fieldset><legend>${t('severity')}</legend><div class="chips sevs">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="s${n}" data-act="n-sev" data-v="${n}" aria-pressed="${N.severity === n}"><b>${n}</b>${t('s' + n)}</button>`).join('')}</div></fieldset>
  ${N.edit ? '' : `<fieldset><legend>${t('photos')}</legend><div class="phs"><span id="picks">${picks()}</span>${photoPick('n-file')}</div></fieldset>`}
  <fieldset><legend>${t('location')}</legend><div id="loc">${locBox()}</div>${preview ? '' : `<div class="acts"><button type="button" class="btn sec" data-act="gps-map">${icon('map')}${t('pickMap')}</button><button type="button" class="btn sec" data-act="gps">${icon('gps')}${t('gps')}</button></div>`}<div id="gpsl">${gpsLine()}</div>${field(t('place'), `<input id="n-place" maxlength="120" placeholder="${t('placeHint')}" value="${esc(N.place)}">`)}</fieldset>
  <details ${N.edit ? 'open' : ''}><summary>${t('details')}</summary><fieldset><legend>${t('organs')}</legend><div class="chips">${ORGANS.map(o => `<button type="button" data-act="n-org" data-v="${o}" aria-pressed="${N.organs.includes(o)}">${organ(o)}</button>`).join('')}</div></fieldset>
  <div class="two">${field(t('affected'), `<input id="n-affected" type="number" inputmode="numeric" min="0" value="${esc(N.affected)}">`)}${field(t('checked'), `<input id="n-checked" type="number" inputmode="numeric" min="0" value="${esc(N.checked)}">`)}</div>${field(t('date'), `<input id="n-date" type="date" max="${today()}" value="${N.date}">`)}</details>
  ${field(t('notes'), `<textarea id="n-notes" rows="3" maxlength="4000">${esc(N.notes)}</textarea>`)}
  ${N.edit ? field(t('reason'), `<input id="n-reason" maxlength="500" value="${esc(N.reason)}">`) : ''}
  <p class="err" role="alert"></p><button class="btn wide">${t('save')}</button></form>`;

async function saveObs() {
  const int = v => v === '' || v == null ? null : Math.max(0, Math.round(+v)), err = k => { $('.err').textContent = t(k); };
  if (!S.plots.has(N.plot_id)) return err('e_PLACE');
  if (!N.category || !N.severity) return err('e_NOTE');
  const d = { plot_id: N.plot_id, date: N.date || today(), category: N.category, problem: N.problem && N.problem !== 'other' ? N.problem : null, problem_text: N.problem === 'other' ? N.problem_text.trim() || null : null, severity: N.severity, affected: int(N.affected), checked: int(N.checked), organs: N.organs, notes: N.notes?.trim() || null, x: N.x, y: N.y, lat: N.lat, lng: N.lng, place: N.place?.trim() || null };
  if (d.affected != null && d.checked != null && d.affected > d.checked) return err('e_COUNT');
  if (N.edit) {
    if ((N.reason || '').trim().length < 3) return err('e_REASON');
    const o = S.obs.get(N.edit), set = Object.fromEntries(Object.entries(d).filter(([k, v]) => JSON.stringify(v ?? null) !== JSON.stringify(o[k] ?? null)));
    const id = N.edit; if (Object.keys(set).length) await store.push([{ op: 'obs.update', d: { obs_id: id, reason: N.reason.trim(), set } }]);
    N = null; toast(t('done')); return go('foyer-' + id);
  }
  const id = uid(), ph = N.photos;
  await store.push([{ op: 'obs.create', d: { id, ...d } }, ...photoOps(id, null, ph)]);
  N = null; toast(t(navigator.onLine ? 'saved' : 'savedOff')); go('foyer-' + id);
}
const photoOps = (obs_id, event_id, l) => l.map(p => ({ op: 'photo.add', d: { id: uid(), obs_id, event_id, thumb: p.thumb, mime: 'image/jpeg' }, blob: p.blob }));
// Réduction sur le téléphone : envoi léger, et les données GPS cachées dans la photo sont retirées.
async function shrink(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const draw = m => { const k = Math.min(1, m / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height); return c; };
  let blob; for (const [m, q] of [[1280, .75], [1280, .55], [960, .5], [640, .5]]) { blob = await new Promise(r => draw(m).toBlob(r, 'image/jpeg', q)); if (blob && blob.size < 450000) break; }
  if (!blob) throw new Error('PHOTO');
  return { blob, thumb: draw(200).toDataURL('image/jpeg', .6) };
}
async function addPhotos(files, into, done) { for (const f of files) { if (into.length >= 6) break; try { into.push(await shrink(f)); } catch { toast(t('e_PHOTO')); } } done(); }

// ───────────── Guide ─────────────
const Gd = { pat: '', crop: '', cat: '' };
const guideList = () => { const l = CATALOG.filter(c => (!Gd.pat || c.pat.includes(Gd.pat)) && (!Gd.cat || c.cat === Gd.cat) && (!Gd.crop || c.crops.includes('*') || c.crops.includes(Gd.crop))); return `<h2>${t('possible', { n: l.length })}</h2><div class="grid">${l.map(c => `<a class="row" href="#guide-${c.key}"><span class="th">${leaf(c.pat[0])}</span><span class="rb"><b>${esc(c.name[lang])}</b><span>${esc(c.signs[lang])}</span><span class="tags"><span class="st">${t(c.cat)}</span></span></span></a>`).join('')}</div>`; };
V.guide = key => {
  const c = byKey[key];
  if (c) {
    const ph = alive().filter(o => o.problem === key).flatMap(o => photosOf(o.id).map(p => ({ p, o })));
    return `${head(esc(c.name[lang]), 'guide')}${c.regulated ? `<p class="alert">${icon('warn')}<span>${t('regNote')}</span></p>` : ''}<div class="draws">${c.pat.map(p => `<figure>${leaf(p)}<figcaption>${t('p_' + p)}</figcaption></figure>`).join('')}</div>
    <div class="cols"><section><h2>${t('signs')}</h2><p>${esc(c.signs[lang])}</p><dl><div><dt>${t('organs')}</dt><dd>${c.organs.map(organ).join(', ')}</dd></div><div><dt>${t('crops')}</dt><dd>${c.crops[0] === '*' ? t('allCrops') : c.crops.map(x => t(x)).join(', ')}</dd></div></dl>${role() === 'admin' ? '' : `<button class="btn" data-act="use" data-v="${key}">${t('reportThis')}</button>`}</section>
    <section><h2>${t('ourPhotos')}</h2>${ph.length ? `<div class="gal sm">${ph.slice(-12).map(({ p, o }) => `<a href="#foyer-${o.id}"><img src="${esc(p.thumb)}" alt="${esc(pname(o))}"></a>`).join('')}</div>` : `<p class="mut">${t('noPhotosYet')}</p>`}</section></div><p class="mut">${t('schemaNote')}</p>`;
  }
  return `${head(t('whatSee'))}<div class="pats">${PATTERNS.map(p => `<button data-act="pat" data-v="${p}" aria-pressed="${Gd.pat === p}">${leaf(p)}<span>${t('p_' + p)}</span></button>`).join('')}</div>
  <div class="filters"><select id="gcrop" aria-label="${t('crop')}">${opt('', `${t('crop')} : ${t('all')}`, Gd.crop)}${CROPS.slice(0, -1).map(c => opt(c, t(c), Gd.crop)).join('')}</select><select id="gcat" aria-label="${t('type')}">${opt('', `${t('type')} : ${t('allM')}`, Gd.cat)}${CATS.map(c => opt(c, t(c), Gd.cat)).join('')}</select></div><div id="glist">${guideList()}</div><p class="mut">${t('schemaNote')}</p>`;
};

// ───────────── Parcelles, équipe, entreprises ─────────────
V.plots = () => { const l = [...S.plots.values()].sort((a, b) => a.archived - b.archived || a.name.localeCompare(b.name, lang, { numeric: true })); return l.length ? `${head(t('plots'), 'more', chief() ? `<button class="btn" data-act="plot-edit">${t('add')}</button>` : '')}<div class="plans">${l.map(p => { const f = open().filter(o => o.plot_id === p.id); return `<section class="${p.archived ? 'off' : ''}"><a href="#plot-${p.id}">${plan(p, f, { mini: true })}<h2>${esc(p.name)}</h2></a><p class="mut">${[t(p.kind), t(p.crop), p.variety && esc(p.variety), p.area_ha && num(p.area_ha) + ' ha', nSectors(p) > 1 && t('nSectors', { n: nSectors(p) }), p.archived && t('archived')].filter(Boolean).join(' · ')}</p>${chief() ? `<div class="acts"><button class="btn sec" data-act="plot-edit" data-id="${p.id}">${t('edit')}</button><button class="btn sec bad" data-act="plot-del" data-id="${p.id}">${t('del')}</button></div>` : ''}</section>`; }).join('')}</div>` : emptyPlots(); };
V.plot = id => { const p = S.plots.get(id); if (!p) return V.plots(); const f = alive().filter(o => o.plot_id === id).sort((a, b) => b.date < a.date ? -1 : 1), act = f.filter(o => o.status !== 'resolu');
  return `${head(esc(p.name), 'plots')}<p class="mut">${[t(p.kind), t(p.crop), p.variety && esc(p.variety), p.area_ha && num(p.area_ha) + ' ha', `${t('rows')} : ${p.rows}`, nSectors(p) > 1 && t('nSectors', { n: nSectors(p) }), p.planted && `${t('planted')} : ${fmtDate(p.planted)}`].filter(Boolean).join(' · ')}</p><div class="planbox">${plan(p, act)}</div>${chief() ? `<div class="acts pa"><button class="btn sec" data-act="plot-edit" data-id="${id}">${t('edit')}</button><button class="btn sec bad" data-act="plot-del" data-id="${id}">${t('del')}</button></div>` : ''}<section><h2>${t('foyers')}</h2><div class="grid">${f.map(o => card(o)).join('') || `<p class="mut">${t('healthy')}</p>`}</div></section>`; };

const remote = { users: {}, companies: null };
async function load(k, id) { try { if (k === 'companies') remote.companies = await call('companies', { token: store.token() }); else remote.users[id || ''] = await call('users', { token: store.token(), company: id || null }); if (['team', 'companies', 'company'].includes(route()[0])) render(true); } catch (e) { fail(e); } }
const userRows = (l, co) => l ? l.map(u => { const can = role() === 'admin' || u.role === 'agent'; return `<div class="ur ${u.active ? '' : 'off'}"><span class="av">${esc(u.name.slice(0, 1).toUpperCase())}</span><span class="rb"><b>${esc(u.name)}</b><span>${t('r_' + u.role)}${u.active ? '' : ' · ' + t('disabled')}</span></span>${can ? `<button class="btn sec" data-act="user-edit" data-id="${u.id}" data-co="${co || ''}">${t('edit')}</button>` : ''}</div>`; }).join('') : `<p class="mut">…</p>`;
V.team = () => { if (!chief()) return V.home(); if (!remote.users['']) load('users'); return `${head(t('team'), 'more', `<button class="btn" data-act="user-edit" data-co="">${t('add')}</button>`)}<p class="mut">${t('code')} : <b>${esc(S.session.company.code)}</b></p>${userRows(remote.users[''])}`; };
V.companies = () => { if (!remote.companies) load('companies'); const l = remote.companies; return `${head(t('companies'), '', `<button class="btn" data-act="co-new">${t('add')}</button>`)}${l ? l.length ? l.map(c => `<a class="ur ${c.active ? '' : 'off'}" href="#company-${c.id}"><span class="av">${esc(c.name.slice(0, 1).toUpperCase())}</span><span class="rb"><b>${esc(c.name)}</b><span>${esc(c.code)} · ${t('coStats', { u: c.users, o: c.observations })}${c.active ? '' : ' · ' + t('disabled')}</span></span></a>`).join('') : `<p class="mut">${t('noCompany')}</p>` : '<p class="mut">…</p>'}`; };
V.company = id => { const c = remote.companies?.find(x => x.id === id); if (!c) { if (!remote.companies) load('companies'); return head('…', 'companies'); } if (!remote.users[id]) load('users', id);
  return `${head(esc(c.name), 'companies')}<p class="mut">${t('code')} : <b>${esc(c.code)}</b></p><form id="fco" class="form" data-id="${id}">${field(t('companyName'), `<input id="co-name" required maxlength="80" value="${esc(c.name)}">`)}<label class="ck"><input type="checkbox" id="co-active" ${c.active ? 'checked' : ''}>${t('activeCo')}</label><p class="err" role="alert"></p><button class="btn">${t('save')}</button></form><section class="gap"><div class="vh"><h2>${t('accounts')}</h2><button class="btn" data-act="user-edit" data-co="${id}">${t('add')}</button></div>${userRows(remote.users[id], id)}</section>`; };

// ───────────── Rapport ─────────────
const R = { from: '', to: '', plot: '', split: '' };
const repRows = () => alive().filter(o => o.date >= R.from && o.date <= R.to && (!R.plot || o.plot_id === R.plot)).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.created_at < b.created_at ? -1 : 1);
// Un point par jour, semaine ou mois selon la longueur de la période.
function timeline(l) {
  const D = x => { const [y, m, d] = x.split('-').map(Number); return new Date(y, m - 1, d); }, a = D(R.from), end = D(R.to), days = Math.round((end - a) / 864e5) + 1, unit = days <= 16 ? 'day' : days <= 190 ? 'week' : 'month', out = [];
  if (unit === 'week') a.setDate(a.getDate() - (a.getDay() + 6) % 7); if (unit === 'month') a.setDate(1);
  while (a <= end && out.length < 120) {
    const s = iso(a); if (unit === 'month') a.setMonth(a.getMonth() + 1); else a.setDate(a.getDate() + (unit === 'day' ? 1 : 7)); const e = iso(a);
    out.push({ n: l.filter(o => o.date >= s && o.date < e).length, label: fmtDate(s, unit === 'month' ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'numeric' }), full: unit === 'week' ? t('weekOf', { d: fmtDate(s) }) : fmtDate(s, unit === 'month' ? { month: 'long', year: 'numeric' } : undefined) });
  }
  return { unit, out };
}
const tally = (l, key) => { const m = new Map(); for (const o of l) { const k = key(o); m.has(k) || m.set(k, []); m.get(k).push(o); } return [...m]; };
function sectorTable(p, f) {
  const sum = (name, g) => { const un = g.filter(x => x.o.status !== 'resolu'), top = tally(un.length ? un : g, x => title(x.o)).sort((a, b) => b[1].length - a[1].length)[0]; return `<tr><td>${name}</td><td>${g.length}</td><td>${un.length}</td><td>${un.length ? sev(Math.max(...un.map(x => x.o.cur_severity))) : '—'}</td><td>${top ? esc(top[0]) : '—'}</td><td>${g.map(x => x.n).join(', ') || '—'}</td></tr>`; };
  const no = f.filter(x => x.o.x == null);
  return `<div class="scroll"><table class="sect"><thead><tr>${['sector', 'foyers', 'unresolved', 'maxSev', 'mainProblem', 'idx'].map(k => `<th>${t(k)}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: nSectors(p) }, (_, s) => { const [a, b] = sectorRows(p, s); return sum(`<b>${sName(s)}</b> <span class="mut">${t('rowsAB', { a: a + 1, b })}</span>`, f.filter(x => sectorOf(x.o, p) === s)); }).join('')}${no.length ? sum(t('noPos'), no) : ''}</tbody></table></div>`;
}
function plotReport(p, f) {
  const S = nSectors(p), cut = R.split && S > 1, no = f.filter(x => x.o.x == null);
  return `<section class="rp ${cut ? S > 6 ? 'wide long' : 'wide' : ''}"><h3>${esc(p.name)}</h3><p class="mut">${[t(p.kind), t(p.crop), p.variety && esc(p.variety), p.area_ha && num(p.area_ha) + ' ha', `${t('rows')} : ${p.rows}`, S > 1 && t('nSectors', { n: S })].filter(Boolean).join(' · ')}</p>
  ${cut ? `<div class="secs">${Array.from({ length: S }, (_, s) => `<figure><figcaption>${t('sector')} ${s + 1}</figcaption>${indexedPlan(p, f, s)}</figure>`).join('')}</div>` : indexedPlan(p, f)}
  ${S > 1 ? sectorTable(p, f) : no.length ? `<p class="mut">${t('noPos')} : ${t('idx')} ${no.map(x => x.n).join(', ')}</p>` : ''}</section>`;
}
function charts(l) {
  const { unit, out } = timeline(l), isOpen = o => o.status !== 'resolu', ab = g => ({ a: g.filter(isOpen).length, b: g.filter(o => !isOpen(o)).length });
  const probs = tally(l, title).sort((x, y) => y[1].length - x[1].length), more = probs.slice(7).flatMap(x => x[1]), per = tally(l, pname).sort((x, y) => y[1].length - x[1].length), rest = per.slice(9).flatMap(x => x[1]);
  const two = `<p class="lg"><span class="k"><i></i>${t('unresolved')}</span><span class="k b"><i></i>${t('resolved')}</span></p>`;
  const box = (h, body) => `<section><h3>${h}</h3>${body}</section>`, sevs = l.filter(isOpen);
  return `<div class="chs">${box(t({ day: 'perDay', week: 'weekly', month: 'perMonth' }[unit]), columns(out))}
  ${box(t('sevOpen'), sevs.length ? bars([1, 2, 3, 4, 5].map(n => ({ label: `${n} · ${t('s' + n)}`, a: sevs.filter(o => o.cur_severity === n).length, color: SEV[n] }))) : `<p class="mut">${t('heroNone')}</p>`)}
  ${box(t('perType'), two + bars(CATS.map(c => ({ label: t(c), ...ab(l.filter(o => o.category === c)) }))))}
  ${box(t('perProblem'), two + bars([...probs.slice(0, 7).map(([k, g]) => ({ label: k, ...ab(g) })), ...(more.length ? [{ label: t('others'), ...ab(more) }] : [])]))}
  ${per.length > 1 ? box(t('perPlot'), two + bars([...per.slice(0, 9).map(([k, g]) => ({ label: k, ...ab(g) })), ...(rest.length ? [{ label: t('others'), ...ab(rest) }] : [])])) : ''}</div>`;
}
V.summary = () => {
  if (!R.from) { const d = new Date(); R.to = iso(d); d.setDate(d.getDate() - 30); R.from = iso(d); }
  if (!S.plots.has(R.plot)) R.plot = '';
  const l = repRows(), un = l.filter(o => o.status !== 'resolu'), all = l.map((o, i) => ({ o, n: i + 1, label: `${i + 1} · ${title(o)} — ${pname(o)}` }));
  const ps = [...S.plots.values()].filter(p => l.some(o => o.plot_id === p.id)).sort((a, b) => a.name.localeCompare(b.name, lang, { numeric: true })), map = indexedMap(all, ps);
  return `${head(t('summary'), 'more')}<div class="filters noprint">${field(t('from'), `<input id="rfrom" type="date" value="${R.from}">`)}${field(t('to'), `<input id="rto" type="date" value="${R.to}">`)}${field(t('plot'), `<select id="rplot">${opt('', t('all'), R.plot)}${plotsOn().map(p => opt(p.id, p.name, R.plot)).join('')}</select>`)}${ps.some(p => nSectors(p) > 1) ? field(t('plansOpt'), `<select id="rsplit">${opt('', t('planWhole'), R.split)}${opt('1', t('planSplit'), R.split)}</select>`) : ''}</div>
  ${preview ? '' : `<div class="acts noprint"><button class="btn" data-act="print">${t('print')}</button><button class="btn sec" data-act="csv">${t('csv')}</button></div>`}
  <article class="rep"><header class="rhd"><img src="icon.svg" alt=""><div><b>PhytoVigie</b><span>${t('tagline')}</span></div><p>${t('madeOn', { d: fmtDate(today()) })}<br>${esc(S.session.user.name)}</p></header><h2 class="rt">${t('repTitle')} · ${esc(S.session.company.name)}</h2><p>${fmtDate(R.from)} → ${fmtDate(R.to)}${R.plot ? ' · ' + esc(S.plots.get(R.plot).name) : ''}</p><div class="kp"><div><b>${l.length}</b>${t('reported')}</div><div><b>${un.length}</b>${t('unresolved')}</div><div><b>${un.filter(o => o.cur_severity >= 4).length}</b>${t('severe')}</div></div>
  ${l.length ? `${charts(l)}<h2 class="pb">${t('plansIdx')}</h2><p class="mut">${t('idxNote')}</p>${legend()}<div class="rps">${ps.map(p => plotReport(p, all.filter(x => x.o.plot_id === p.id))).join('')}</div>
  ${map ? `<section class="gm"><h2>${t('gpsMap')}</h2>${map}${all.some(x => x.o.lat == null) ? `<p class="mut">${t('noGpsIdx')} ${all.filter(x => x.o.lat == null).map(x => x.n).join(', ')}</p>` : ''}</section>` : ''}
  <h2>${t('detail')}</h2><div class="scroll"><table><thead><tr>${['idx', 'date', 'plot', 'type', 'problem', 'severity', 'status', 'incidence', 'location', 'lastSeen', 'author'].map(k => `<th>${t(k)}</th>`).join('')}</tr></thead><tbody>${all.map(({ o, n }) => `<tr><td><b>${n}</b></td><td>${fmtDate(o.date, { day: '2-digit', month: '2-digit', year: '2-digit' })}</td><td>${esc(pname(o))}</td><td>${t(o.category)}</td><td>${esc(title(o))}</td><td>${o.cur_severity} · ${t('s' + o.cur_severity)}</td><td>${t(o.status)}</td><td>${o.checked ? num((o.affected || 0) / o.checked * 100) + ' %' : '—'}</td><td>${esc(where(o, S.plots.get(o.plot_id)) || '—')}</td><td>${fmtDate(o.last_seen, { day: '2-digit', month: '2-digit', year: '2-digit' })}</td><td>${esc(o.author_name)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="mut">${t('noneInPeriod')}</p>`}<footer class="rft"><b>PhytoVigie</b> · ${t('devBy')} <b>IAINAS</b> — ${t('devSub')} · <bdi>iainas.com</bdi></footer></article>`;
};
function csv() {
  // Une cellule qui commence par = + - @ serait lue comme une formule par Excel.
  const cell = v => { let s = String(v ?? ''); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const h = ['idx', 'date', 'plot', 'sector', 'crop', 'type', 'problem', 'severity', 'status', 'affected', 'checked', 'organs', 'location'].map(k => t(k)).concat('Latitude', 'Longitude', t('notes'), t('lastSeen'), t('author'));
  const rows = repRows().map((o, i) => { const p = S.plots.get(o.plot_id); return [i + 1, o.date, p.name, nSectors(p) > 1 && o.x != null ? sName(sectorOf(o, p)) : '', t(p.crop), t(o.category), title(o), o.cur_severity, t(o.status), o.affected, o.checked, (o.organs || []).map(organ).join(', '), where(o, p), o.lat, o.lng, o.notes, o.last_seen, o.author_name]; });
  return saveText(`phytovigie_${R.from}_${R.to}.csv`, '\ufeff' + [h, ...rows].map(r => r.map(cell).join(';')).join('\r\n'), 'text/csv');
}

const syncText = () => { const bad = S.queue.filter(q => q.error).length, n = S.queue.length - bad; return S.state === 'syncing' ? t('syncing') : bad ? t('refused', { n: bad }) : n ? t('nPending', { n }) : S.state === 'error' ? t(S.error === 'NETWORK' ? 'offline' : 'syncErr') : t('synced'); };
V.more = () => `${head(t('more'))}<div class="cols"><section>${role() === 'admin' ? '' : `<a class="mi" href="#plots">${icon('plots')}${t('plots')}</a>${chief() ? `<a class="mi" href="#team">${icon('team')}${t('team')}</a>` : ''}<a class="mi" href="#summary">${icon('summary')}${t('summary')}</a>
  <h2>${t('sync')}</h2><p id="sy">${syncText()}</p>${S.queue.some(q => q.error) ? `<p class="mut">${[...new Set(S.queue.filter(q => q.error).map(q => t('e_' + q.error)))].join(' ')}</p><div class="acts"><button class="btn" data-act="retry">${t('retry')}</button><button class="btn sec bad" data-act="discard">${t('discard')}</button></div>` : `<button class="btn sec" data-act="sync">${icon('sync')}${t('syncNow')}</button>`}`}</section>
  <section><h2>${t('account')}</h2><p><b>${esc(S.session.user.name)}</b><br><span class="mut">${t('r_' + role())} · ${esc(S.session.company.name)}</span></p><div class="acts"><button class="btn sec" data-act="pw">${t('changePw')}</button><button class="btn sec" data-act="out">${t('signOut')}</button></div>
  <h2>${t('language')}</h2>${langSeg()}<h2>${t('theme')}</h2><div class="seg">${['light', 'dark'].map(k => `<button data-act="theme" data-v="${k}" aria-pressed="${document.documentElement.dataset.theme === k}">${t(k)}</button>`).join('')}</div>${apkLink()}${sign()}</section></div>`;
const apkLink = () => native || preview || /iPhone|iPad/.test(navigator.userAgent) ? '' : `<p class="apk"><a class="btn sec" href="PhytoVigie.apk" download>${t('getApk')}</a><small class="mut">${t('apkHelp')}</small></p>`;
const sign = () => `<p class="by">${t('devBy')} <a href="https://iainas.com" target="_blank" rel="noopener">IAINAS</a><br><small>${t('devSub')}</small></p>`;
const langSeg = () => `<div class="seg">${Object.entries(LANGS).map(([k, v]) => `<button type="button" data-act="lang" data-v="${k}" lang="${k}" aria-pressed="${lang === k}">${v}</button>`).join('')}</div>`;

// ───────────── Connexion ─────────────
const logo = () => `<span class="logo"><img src="icon.svg" alt="">PhytoVigie</span>`;
const DEMO = [['demo', 'Ali', 'r_principal'], ['demo', 'Sara', 'r_agent'], ['iainas', 'Admin', 'r_admin']];
const loginView = () => `<main class="login"><div class="art" aria-hidden="true">${['interveinal', 'spots', 'mines', 'yellow', 'mosaic', 'powder', 'margin', '', 'web'].map(p => leaf(p)).join('')}</div><div class="lb">${logo()}<p class="mut">${t('tagline')}</p>${langSeg()}
  ${demo ? `<h1>${t('demoAs')}</h1><div class="who">${DEMO.map((d, i) => `<button class="btn ${i ? 'sec' : ''}" data-act="demo-in" data-i="${i}">${t(d[2])}</button>`).join('')}</div><p class="err" role="alert"></p>${configured ? `<button class="link" data-act="demo-off">${t('leaveDemo')}</button>` : ''}`
  : `<h1>${t('login')}</h1><p class="mut">${t(S.expired ? 'relogin' : 'loginHint')}</p><form id="flog" class="form">${field(t('code'), `<input id="l-code" required autocapitalize="none" autocomplete="organization" value="${esc(ls.get('pv_code') || '')}">`)}${field(t('userName'), `<input id="l-name" required autocomplete="username" value="${esc(ls.get('pv_name') || '')}">`)}${field(t('password'), `<input id="l-pw" type="password" required autocomplete="current-password">`)}<p class="err" role="alert"></p><button class="btn wide">${t('signIn')}</button></form><button class="link" data-act="demo-on">${t('tryDemo')}</button>`}${apkLink()}${sign()}</div></main>`;
async function doLogin(code, name, pw, btn) {
  const er = $('.err'); er.textContent = demo ? t('demoLoad') : ''; btn.disabled = true;
  try { await store.login(code, name, pw); if (!demo) { ls.set('pv_code', code); ls.set('pv_name', name); } remote.users = {}; remote.companies = null; history.replaceState(null, '', '#' + first()); render(); store.sync(); }
  catch (e) { btn.disabled = false; $('.err').textContent = e.message === 'DEMO' ? t('demoFail') : t('e_' + e.message); }
}

// ───────────── Dialogues ─────────────
const dlg = $('#dlg'); let D = {};
function dialog(h, body, save, on, btn = 'save', cls = '') {
  D = { on }; dlg.innerHTML = `<form class="form" method="dialog"><h2>${h}</h2>${body}<p class="err" role="alert"></p><div class="acts">${save ? `<button class="btn ${cls}" value="ok">${t(btn)}</button>` : ''}<button type="button" class="btn sec" data-act="dlg-x">${t(save ? 'cancel' : 'close')}</button></div></form>`; dlg.showModal();
}
async function submitDialog() {
  const b = $('.btn[value=ok]', dlg), v = id => $('#' + id, dlg)?.value; if (b) b.disabled = true;
  try { await D.on(v); dlg.close(); } catch (e) { if (b) b.disabled = false; $('.err', dlg).textContent = t('e_' + (e.message in { FORBIDDEN: 1, INVALID: 1, GONE: 1, REASON: 1, DUPLICATE: 1, WEAK_PASSWORD: 1, BAD_PASSWORD: 1, NETWORK: 1, SECTORS: 1 } ? e.message : 'SERVER')); if (e.message === 'SESSION') fail(e); }
}
function fail(e) { if (e.message === 'SESSION') { dlg.open && dlg.close(); S.expired = true; render(); } else toast(t(e.message === 'NETWORK' ? 'e_NETWORK' : e.message === 'FORBIDDEN' ? 'e_FORBIDDEN' : 'e_SERVER')); }
let tm; function toast(s) { const e = $('#toast'); e.textContent = s; e.className = 'on'; clearTimeout(tm); tm = setTimeout(() => { e.className = ''; }, 4500); }

// Choix manuel d'un point : toucher la carte ou déplacer l'épingle. Fenêtre à part, car elle peut s'ouvrir par-dessus celle d'une parcelle.
let mapDlg;
async function pickOnMap(cur, plot, skip) {
  const L = (await import('leaflet')).default, d = mapDlg = document.createElement('dialog'); d.className = 'mapd';
  d.innerHTML = `<h2>${t('pickMap')}</h2><p class="mut">${t('pickHelp')}</p><div class="pm" dir="ltr"></div><p class="err" role="alert"></p><div class="acts"><button type="button" class="btn ok" disabled>${t('usePoint')}</button><button type="button" class="btn sec me">${icon('gps')}${t('myPos')}</button><button type="button" class="btn sec no">${t('cancel')}</button></div>`;
  document.body.append(d); d.showModal();
  const m = L.map($('.pm', d)), others = plotsOn().filter(p => p.lat != null && p.id !== skip); let pin, res = null;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).on('tileerror', () => { $('.err', d).textContent = t('mapOff'); }).on('tileload', () => { $('.err', d).textContent = ''; }).addTo(m);
  m.attributionControl.setPrefix('Leaflet');
  if (cur.lat != null) m.setView([cur.lat, cur.lng], 17); else if (plot?.lat != null) m.setView([plot.lat, plot.lng], 17);
  else if (others.length) m.fitBounds(L.latLngBounds(others.map(p => [p.lat, p.lng])).pad(.3), { maxZoom: 16 }); else m.setView([29.500, -8.500], 6);
  for (const p of others) L.circleMarker([p.lat, p.lng], { radius: 9, weight: 2, color: '#0f6570', fillOpacity: .15, interactive: false }).bindTooltip(esc(p.name), { permanent: true, direction: 'top', className: 'pn' }).addTo(m);
  const put = ll => { if (pin) pin.setLatLng(ll); else pin = L.marker(ll, { draggable: true, autoPan: true, keyboard: true, title: t('pickMap'), icon: L.divIcon({ className: 'pin', iconSize: [36, 46], iconAnchor: [18, 44], html: '<svg viewBox="0 0 36 46"><path d="M18 44C8 30 3 24 3 16a15 15 0 0 1 30 0c0 8-5 14-15 28z" fill="#c23a22" stroke="#fff" stroke-width="2.500"/><circle cx="18" cy="16" r="5.500" fill="#fff"/></svg>' }) }).addTo(m); $('.ok', d).disabled = false; };
  if (cur.lat != null) put([cur.lat, cur.lng]);
  m.on('click', e => put(e.latlng.wrap()));
  $('.me', d).onclick = async e => { const b = e.currentTarget; b.disabled = true; try { const c = await locate(); if (d.open) { put([c.latitude, c.longitude]); m.setView([c.latitude, c.longitude], 17); } } catch { if (d.open) $('.err', d).textContent = t('gpsKo'); } b.disabled = false; };
  $('.ok', d).onclick = () => { const c = pin.getLatLng().wrap(); res = { lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6) }; d.close(); };
  $('.no', d).onclick = () => d.close();
  return new Promise(ok => d.addEventListener('close', () => { m.remove(); d.remove(); mapDlg = null; ok(res); }, { once: true }));
}

const locate = () => new Promise((ok, ko) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => ok(p.coords), ko, { enableHighAccuracy: true, timeout: 15000 }) : ko());
const A = {
  lang: d => { setLang(d.v); render(); }, theme: d => { theme(d.v); ls.set('pv_theme', d.v); render(true); },
  'demo-on': () => { setDemo(true); render(); }, 'demo-off': () => { setDemo(false); render(); },
  'demo-in': (d, b) => doLogin(DEMO[d.i][0], DEMO[d.i][1], 'demo-1234', b),
  view: d => { F.view = d.v; render(true); }, sync: () => store.sync(), retry: () => store.retry(), discard: () => store.discard(), print: () => printPage(`PhytoVigie ${R.from} ${R.to}`), csv,
  out: () => { const n = S.queue.length, end = async () => { await store.logout(); N = null; remote.users = {}; remote.companies = null; render(); }; n ? dialog(t('signOut'), `<p>${t('outPending', { n })}</p>`, true, end, 'signOut') : end(); },
  'dlg-x': () => dlg.close(),
  pw: () => dialog(t('changePw'), field(t('oldPw'), '<input id="p-old" type="password" required autocomplete="current-password">') + field(t('nextPw'), '<input id="p-new" type="password" required minlength="8" autocomplete="new-password">', t('pw8')), true, async v => { await call('password', { token: store.token(), old: v('p-old'), new: v('p-new') }); toast(t('done')); }),
  'n-cat': (d, b) => { N.category = d.v; press(b); if (byKey[N.problem] && byKey[N.problem].cat !== d.v) N.problem = ''; $('#n-problem').innerHTML = problemOptions(); },
  'n-sev': (d, b) => { N.severity = +d.v; press(b); $('#loc').innerHTML = locBox(); },
  'n-org': (d, b) => { N.organs = N.organs.includes(d.v) ? N.organs.filter(x => x !== d.v) : [...N.organs, d.v]; b.ariaPressed = N.organs.includes(d.v); },
  'ph-x': d => { N.photos.splice(+d.i, 1); $('#picks').innerHTML = picks(); },
  gps: async (d, b) => { b.disabled = true; try { const c = await locate(); N.lat = c.latitude; N.lng = c.longitude; if ($('#gpsl')) $('#gpsl').innerHTML = gpsLine(); } catch { toast(t('gpsKo')); } b.disabled = false; },
  'gps-x': () => { N.lat = N.lng = null; $('#gpsl').innerHTML = ''; },
  'gps-map': async () => { const cur = N, c = await pickOnMap(N, S.plots.get(N.plot_id)); if (c && N === cur) { N.lat = c.lat; N.lng = c.lng; if ($('#gpsl')) $('#gpsl').innerHTML = gpsLine(); } },
  pat: (d, b) => { Gd.pat = Gd.pat === d.v ? '' : d.v; $$('.pats button').forEach(x => { x.ariaPressed = x === b && Gd.pat !== ''; }); $('#glist').innerHTML = guideList(); if (Gd.pat) $('#glist').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
  use: d => { const c = byKey[d.v]; if (!N || N.edit) N = blank(); N.problem = c.key; N.category = c.cat; go('report'); },
  photo: async d => { dialog('', `<div class="full"><img src="${esc([...S.photos.values()].flat().find(p => p.id === d.id)?.thumb)}" alt=""></div>`); try { const u = URL.createObjectURL(await store.photoBlob(d.id)); $('.full img', dlg).src = u; dlg.addEventListener('close', () => URL.revokeObjectURL(u), { once: true }); } catch { const e = $('.err', dlg); if (e) e.textContent = t('photoOff'); } },
  follow: d => {
    const o = S.obs.get(d.id), ph = [];
    dialog(t('followup'), field(t('severity'), `<select id="s-sev">${[1, 2, 3, 4, 5].map(n => opt(n, `${n} · ${t('s' + n)}`, o.cur_severity)).join('')}</select>`) + field(t('status'), `<select id="s-st">${['actif', 'traite', 'resolu'].map(s => opt(s, t(s), o.status)).join('')}</select>`) + field(t('followNote'), '<textarea id="s-note" rows="3" maxlength="4000"></textarea>') + field(t('date'), `<input id="s-date" type="date" required min="${o.date}" max="${today()}" value="${today()}">`) + `<div class="phs"><span id="spicks"></span>${photoPick('s-file')}</div>`, true,
      async v => { const id = uid(); await store.push([{ op: 'obs.followup', d: { id, obs_id: o.id, date: v('s-date'), severity: +v('s-sev'), status: v('s-st'), note: v('s-note').trim() || null } }, ...photoOps(o.id, id, ph)]); toast(t(navigator.onLine ? 'done' : 'savedOff')); });
    for (const inp of $$('[data-ph=s-file]', dlg)) inp.onchange = e => addPhotos([...e.target.files], ph, () => { if ($('#spicks')) $('#spicks').innerHTML = ph.map(p => `<span class="ph"><img src="${p.thumb}" alt=""></span>`).join(''); });
  },
  'obs-del': d => dialog(t('delTitle'), `<p>${t('delHelp')}</p>` + field(t('reason'), '<input id="d-r" required minlength="3" maxlength="500">'), true, async v => { if (v('d-r').trim().length < 3) throw new Error('REASON'); await store.push([{ op: 'obs.delete', d: { obs_id: d.id, reason: v('d-r').trim() } }]); go('foyers'); }, 'del', 'red'),
  'plot-edit': d => {
    const p = S.plots.get(d.id) || { kind: 'serre', crop: 'tomate', rows: 20 }; let ll = p.lat != null ? { lat: p.lat, lng: p.lng } : {};
    dialog(t(d.id ? 'edit' : 'newPlot'), field(t('name'), `<input id="pl-name" required maxlength="80" value="${esc(p.name)}">`) + `<div class="two">${field(t('type'), `<select id="pl-kind">${['serre', 'champ'].map(k => opt(k, t(k), p.kind)).join('')}</select>`)}${field(t('crop'), `<select id="pl-crop">${CROPS.map(c => opt(c, t(c), p.crop)).join('')}</select>`)}${field(t('variety'), `<input id="pl-variety" maxlength="80" value="${esc(p.variety)}">`)}${field(t('area'), `<input id="pl-area" type="number" step="any" min="0" value="${esc(p.area_ha)}">`)}${field(t('rows'), `<input id="pl-rows" type="number" min="1" max="500" required value="${esc(p.rows)}">`)}${field(t('divide'), `<select id="pl-sectors">${Array.from({ length: Math.max(20, p.sectors || 1) }, (_, i) => opt(i + 1, i ? t('nSectors', { n: i + 1 }) : t('whole'), p.sectors || 1)).join('')}</select>`)}${field(t('planted'), `<input id="pl-planted" type="date" value="${esc(p.planted)}">`)}</div><p class="mut">${t('sectorHint')}</p><div class="acts" ${preview ? 'hidden' : ''}><button type="button" class="btn sec" id="pl-map">${icon('map')}${t('pickMap')}</button><button type="button" class="btn sec" id="pl-gps">${icon('gps')}${t('gps')}</button></div><div id="pl-ll"></div>${d.id ? `<label class="ck"><input type="checkbox" id="pl-arch" ${p.archived ? 'checked' : ''}>${t('archive')}</label>` : ''}`, true,
      async v => { if (!v('pl-name').trim()) throw new Error('INVALID'); if (+v('pl-sectors') > +v('pl-rows')) throw new Error('SECTORS'); await store.push([{ op: 'plot.save', d: { id: d.id || uid(), name: v('pl-name').trim(), kind: v('pl-kind'), crop: v('pl-crop'), variety: v('pl-variety').trim() || null, area_ha: v('pl-area') === '' ? null : +v('pl-area'), rows: +v('pl-rows'), sectors: +v('pl-sectors'), planted: v('pl-planted') || null, lat: ll.lat ?? null, lng: ll.lng ?? null, archived: $('#pl-arch', dlg)?.checked || false } }]); toast(t('done')); });
    const showLL = () => { const e = $('#pl-ll'); if (!e) return; e.innerHTML = llText(ll, 'id="pl-x"'); if ($('#pl-x')) $('#pl-x').onclick = () => { ll = {}; showLL(); }; }; showLL();
    $('#pl-map').onclick = async () => { const c = await pickOnMap(ll, null, d.id); if (c) { ll = c; showLL(); } };
    $('#pl-gps').onclick = async e => { const b = e.currentTarget; b.disabled = true; try { const c = await locate(); ll = { lat: c.latitude, lng: c.longitude }; showLL(); } catch { toast(t('gpsKo')); } b.disabled = false; };
  },
  'plot-del': d => {
    const p = S.plots.get(d.id), n = alive().filter(o => o.plot_id === d.id).length;
    dialog(t('delPlot', { p: esc(p.name) }), `<p>${n ? t('delPlotN', { n }) : t('delPlot0')}</p><p>${t('delPlotTip')}</p>`, true, async () => { await store.push([{ op: 'plot.delete', d: { id: d.id } }]); toast(t(navigator.onLine ? 'plotGone' : 'savedOff')); go('plots'); }, 'del', 'red');
  },
  'user-edit': d => {
    const u = (remote.users[d.co || ''] || []).find(x => x.id === d.id), roles = role() === 'admin' ? ['principal', 'agent'] : ['agent'];
    dialog(u ? esc(u.name) : t('newUser'), field(t('userName'), `<input id="u-name" required maxlength="60" autocomplete="off" value="${esc(u?.name)}">`) + field(t('role'), `<select id="u-role">${roles.map(r => opt(r, t('r_' + r), u?.role || (role() === 'admin' && !remote.users[d.co]?.length ? 'principal' : 'agent'))).join('')}</select>`) + field(t(u ? 'newPw' : 'password'), `<input id="u-pw" type="text" minlength="8" autocomplete="off" autocapitalize="none" ${u ? '' : 'required'}>`, t('pw8')) + (u ? `<label class="ck"><input type="checkbox" id="u-act" ${u.active ? 'checked' : ''}>${t('active')}</label>` : ''), true,
      async v => { await call('user_save', { token: store.token(), company: d.co || null, id: u?.id || null, name: v('u-name'), role: v('u-role'), password: v('u-pw'), active: u ? $('#u-act', dlg).checked : true }); toast(t('done')); load('users', d.co); if (d.co) load('companies'); });
  },
  'co-new': () => dialog(t('newCompany'), field(t('companyName'), '<input id="c-name" required maxlength="80">') + field(t('code'), '<input id="c-code" required pattern="[a-z0-9][a-z0-9\\-]{1,29}" autocapitalize="none">', t('codeHint')), true, async v => { const r = await call('company_save', { token: store.token(), id: null, code: v('c-code'), name: v('c-name'), active: true }); await load('companies'); go('company-' + r.id); }),
};
const press = b => $$('button', b.parentElement).forEach(x => { x.ariaPressed = x === b; });

document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) return go(g.dataset.go);
  const hb = e.target.closest('[data-cat]'); if (hb) { Object.assign(F, { cat: hb.dataset.cat, plot: '', st: 'open', q: '', view: 'list' }); return; }
  const b = e.target.closest('[data-act]'); if (b) { Promise.resolve(A[b.dataset.act](b.dataset, b)).catch(fail); return; }
  const sv = e.target.closest('#pick'); if (sv) { const r = sv.getBoundingClientRect(), k = v => Math.min(1, Math.max(0, v)); N.x = +k((e.clientX - r.left) / r.width).toFixed(4); N.y = +k((e.clientY - r.top) / r.height).toFixed(4); $('#loc').innerHTML = locBox(); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.go) { e.preventDefault(); go(e.target.dataset.go); } });
document.addEventListener('input', e => {
  const i = e.target.id;
  if (i.startsWith('n-') && i !== 'n-file' && N) { const k = i.slice(2); N[k] = e.target.value; if (k === 'plot_id') { N.x = N.y = null; $('#loc').innerHTML = locBox(); $('#n-problem').innerHTML = problemOptions(); } if (k === 'problem') { $('#otherbox').hidden = N.problem !== 'other'; const c = byKey[N.problem]; if (c && N.category !== c.cat) { N.category = c.cat; $$('[data-act=n-cat]').forEach(b => { b.ariaPressed = b.dataset.v === c.cat; }); } } }
  const m = { q: [F, 'q'], fst: [F, 'st'], fcat: [F, 'cat'], fplot: [F, 'plot'] }[i]; if (m) { m[0][m[1]] = e.target.value; $('#list').innerHTML = foyerBody(); drawMap(); }
  if (i === 'gcrop' || i === 'gcat') { Gd[i.slice(1)] = e.target.value; $('#glist').innerHTML = guideList(); }
});
document.addEventListener('change', e => {
  if (e.target.dataset.ph === 'n-file') { const cur = N; addPhotos([...e.target.files], cur.photos, () => { if (N === cur && $('#picks')) $('#picks').innerHTML = picks(); }); e.target.value = ''; }
  const r = { rfrom: 'from', rto: 'to', rplot: 'plot', rsplit: 'split' }[e.target.id]; if (r && (e.target.value || r === 'plot' || r === 'split')) { R[r] = e.target.value; render(true); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.parentElement === dlg) submitDialog();
  else if (f.id === 'fo') { const b = $('.btn.wide', f); b.disabled = true; saveObs().catch(fail).finally(() => { b.disabled = false; }); }
  else if (f.id === 'flog') doLogin($('#l-code').value, $('#l-name').value, $('#l-pw').value, $('.btn', f));
  else if (f.id === 'fco') call('company_save', { token: store.token(), id: f.dataset.id, code: null, name: $('#co-name').value, active: $('#co-active').checked }).then(() => { toast(t('done')); load('companies'); }).catch(fail);
});

// ───────────── Navigation ─────────────
const first = () => role() === 'admin' ? 'companies' : 'home';
function route() { const h = decodeURIComponent(location.hash.slice(1)), i = h.indexOf('-'), v = i < 0 ? h : h.slice(0, i); if (role() === 'admin' && !['companies', 'company', 'guide', 'more'].includes(v)) return ['companies']; return V[v] ? [v, i < 0 ? undefined : h.slice(i + 1)] : [first()]; }
function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
const NAV = () => role() === 'admin' ? ['companies', 'guide', 'more'] : ['home', 'foyers', 'report', 'guide', 'more'];
const PARENT = { foyer: 'foyers', edit: 'foyers', plot: 'more', plots: 'more', team: 'more', summary: 'more', company: 'companies' };
function render(keep) {
  const app = $('#app'); if (!S.session || S.expired) { app.innerHTML = loginView(); return; }
  const [v, id] = route(), y = scrollY, cur = PARENT[v] || v;
  app.innerHTML = `<div class="top">${logo()}<span class="co">${esc(S.session.company.name)}</span>${role() === 'admin' ? '' : `<button class="syb ${S.state}" data-act="sync" id="syb">${icon('sync')}<span>${syncText()}</span></button>`}</div>
  <nav>${NAV().map(n => `<a href="#${n}" class="${n}" ${cur === n ? 'aria-current="page"' : ''}>${icon(n)}<span>${t(n === 'companies' ? 'companies' : n)}</span></a>`).join('')}</nav><main class="v-${v}">${demo ? `<p class="demo">${t('demoBanner')}</p>` : ''}${V[v](id)}</main>`;
  scrollTo(0, keep ? y : 0);
  if (v === 'foyers' && F.view === 'map') drawMap();
}
addEventListener('hashchange', () => { mapDlg?.close(); dlg.open && dlg.close(); render(); });
store.onChange(() => {
  if (!S.session || S.expired) return render();
  const v = route()[0], b = $('#syb'); if (b) { b.className = 'syb ' + S.state; $('span', b).textContent = syncText(); }
  // Ne jamais redessiner un écran où quelqu'un est en train d'écrire ou de lire la carte.
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && !dlg.open;
  if (S.state !== 'syncing' && !typing && !['report', 'edit', 'guide', 'team', 'companies', 'company'].includes(v) && !(v === 'foyers' && F.view === 'map')) render(true);
  else if ((v === 'report' && !$('#fo')) || (v === 'edit' && !$('#fo'))) render(true);
});
addEventListener('online', () => store.sync());
document.addEventListener('visibilitychange', () => { if (!document.hidden) store.sync(); });
setInterval(() => { if (!document.hidden) store.sync(); }, 60000);

// Bouton retour d'Android : ferme une fenêtre ouverte avant de changer d'écran.
window.pvBack = () => mapDlg ? (mapDlg.close(), true) : dlg.open && (dlg.close(), true);
const loaded = loadConfig();
loaded.then(() => store.resume()).catch(e => { console.error(e); return false; }).then(() => { render(); store.sync(); });
if ('serviceWorker' in navigator && !native) loaded.then(() => preview || navigator.serviceWorker.register('sw.js')).catch(() => {});
