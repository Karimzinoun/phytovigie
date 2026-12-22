// Dessins du rapport : plans et carte avec foyers numérotés, graphiques. Tout est en SVG ou HTML simple pour l'impression.
import { t, num } from './i18n.js';

export const SEV = ['', '#f2c230', '#ee9a22', '#dd6a1f', '#c23a22', '#86152a'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const f1 = v => +v.toFixed(1);

// ───────────── Secteurs : groupes de rangs voisins, de taille égale à un rang près ─────────────
export const nSectors = p => Math.max(1, Math.min(p.sectors || 1, p.rows || 20));
export const rowOf = (o, p) => Math.min(p.rows - 1, Math.floor(o.x * p.rows));
export const sectorOf = (o, p) => o.x == null ? null : Math.floor(rowOf(o, p) * nSectors(p) / p.rows);
export const sectorRows = (p, s) => { const n = nSectors(p); return [Math.ceil(s * p.rows / n), Math.ceil((s + 1) * p.rows / n)]; };

// ───────────── Repères numérotés ─────────────
// Les numéros trop proches sont écartés ; un trait les relie alors à leur vraie position.
function spread(pts, W, H, min = 20) {
  const m = min / 2 + 1, clamp = q => { q.cx = Math.min(W - m, Math.max(m, q.cx)); q.cy = Math.min(H - m, Math.max(m, q.cy)); };
  pts.forEach((q, i) => { q.cx = q.x + i % 3 * .01; q.cy = q.y + i % 2 * .01; clamp(q); });
  for (let k = 0; k < 120; k++) {
    let moved = false;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j]; let dx = b.cx - a.cx, dy = b.cy - a.cy, d = Math.hypot(dx, dy);
      if (d >= min - .1) continue;
      if (d < .1) { dx = Math.cos(i + j); dy = Math.sin(i + j); d = 1; }
      const p = (min - Math.min(d, min)) / 2 + .2; a.cx -= dx / d * p; a.cy -= dy / d * p; b.cx += dx / d * p; b.cy += dy / d * p; clamp(a); clamp(b); moved = true;
    }
    if (!moved) break;
  }
  return pts;
}
function markers(pts, W, H) {
  spread(pts, W, H);
  const far = pts.filter(q => Math.hypot(q.cx - q.x, q.cy - q.y) > 3);
  return far.map(q => `<path d="M${f1(q.x)} ${f1(q.y)}L${f1(q.cx)} ${f1(q.cy)}" stroke="#16241c" stroke-width="1"/><circle cx="${f1(q.x)}" cy="${f1(q.y)}" r="2" fill="#16241c"/>`).join('')
    + pts.map(({ o, n, cx, cy, label }) => {
      const done = o.status === 'resolu', s = o.cur_severity, w = String(n).length;
      return `<g><title>${esc(label)}</title><circle cx="${f1(cx)}" cy="${f1(cy)}" r="9" fill="${done ? '#fff' : SEV[s]}" stroke="${done ? '#54645a' : '#fff'}" stroke-width="1.5" ${done ? 'stroke-dasharray="2.500 2"' : ''}/><text x="${f1(cx)}" y="${f1(cy)}" dy=".36em" text-anchor="middle" font-size="${w > 2 ? 7.5 : 10}" font-weight="700" fill="${!done && s > 3 ? '#fff' : '#1d1500'}">${n}</text></g>`;
    }).join('');
}

// foyers : [{ o, n, label }]. sector = null pour la parcelle complète.
export function indexedPlan(p, foyers, sector = null) {
  const W = 360, H = 158, top = 18, bot = 142, S = nSectors(p), [lo, hi] = sector == null ? [0, p.rows] : sectorRows(p, sector), count = hi - lo;
  const n = Math.min(count, 60), g = W / n, h = bot - top, X = r => (r - lo) / count * W;
  let rows = '', sec = '';
  for (let i = 0; i < n; i++) rows += `<rect x="${f1(i * g + g * .22)}" y="${top + 5}" width="${f1(g * .56)}" height="${h - 10}" rx="${f1(Math.min(g * .28, 4))}"/>`;
  if (sector == null && S > 1) for (let s = 0; s < S; s++) {
    const [a, b] = sectorRows(p, s);
    if (s) sec += `<path d="M${f1(X(a))} ${top}V${bot}" stroke="#0b2e23" stroke-width="1.5" stroke-dasharray="5 3"/>`;
    if (S <= 14 || s % 2 === 0) sec += `<text class="lb" x="${f1((X(a) + X(b)) / 2)}" y="12" text-anchor="middle" font-size="10" font-weight="700">${sName(s)}</text>`;
  }
  const pts = foyers.filter(f => f.o.x != null && (sector == null || sectorOf(f.o, p) === sector)).map(f => ({ ...f, x: Math.min(W, Math.max(0, X(f.o.x * p.rows))), y: top + f.o.y * h }));
  return `<svg class="iplan" viewBox="0 0 ${W} ${H}" direction="ltr" role="img" aria-label="${esc(p.name + (sector == null ? '' : ' ' + sName(sector)))}"><rect x="0" y="${top}" width="${W}" height="${h}" rx="${p.kind === 'serre' ? 8 : 0}" fill="${p.kind === 'serre' ? '#dcebe4' : '#e6dbc2'}"/><g fill="#a5cda1">${rows}</g>${p.kind === 'serre' ? `<path d="M0 ${(top + bot) / 2}H${W}" stroke="#dcebe4" stroke-width="6"/>` : ''}${sec}<text class="lb" x="0" y="155" font-size="9">${t('row')} ${lo + 1}</text><text class="lb" x="${W}" y="155" text-anchor="end" font-size="9">${t('row')} ${hi}</text>${markers(pts, W, H)}</svg>`;
}
export const sName = s => 'S' + (s + 1);

// ───────────── Carte GPS numérotée ─────────────
// Image fixe (tuiles OpenStreetMap dans un SVG) : elle garde ses proportions à l'impression.
export function indexedMap(foyers, plots) {
  const pts = foyers.filter(f => f.o.lat != null), ps = plots.filter(p => p.lat != null);
  if (!pts.length && !ps.length) return '';
  const W = 360, H = 230, T = 128, my = l => { const r = Math.max(-85, Math.min(85, l)) * Math.PI / 180; return (1 - Math.asinh(Math.tan(r)) / Math.PI) / 2; }, mx = l => (l + 180) / 360;
  const all = [...pts.map(f => [mx(f.o.lng), my(f.o.lat)]), ...ps.map(p => [mx(p.lng), my(p.lat)])], xs = all.map(a => a[0]), ys = all.map(a => a[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  // Tuiles affichées à demi-taille : nettes sur téléphone et sur papier.
  let z = 18; while (z > 1 && ((x1 - x0) * T * 2 ** z > W - 90 || (y1 - y0) * T * 2 ** z > H - 60)) z--;
  const k = T * 2 ** z, ox = (x0 + x1) / 2 * k - W / 2, oy = (y0 + y1) / 2 * k - H / 2; let tiles = '';
  for (let i = Math.floor(ox / T); i * T < ox + W; i++) for (let j = Math.max(0, Math.floor(oy / T)); j * T < oy + H && j < 2 ** z; j++)
    tiles += `<image href="https://tile.openstreetmap.org/${z}/${(i % 2 ** z + 2 ** z) % 2 ** z}/${j}.png" x="${f1(i * T - ox)}" y="${f1(j * T - oy)}" width="${T + .3}" height="${T + .3}"/>`;
  const marks = pts.map(f => ({ ...f, x: mx(f.o.lng) * k - ox, y: my(f.o.lat) * k - oy })), drawn = markers(marks, W, H), taken = marks.map(m => [m.cx - 10, m.cy - 10, m.cx + 10, m.cy + 10]);
  const spots = ps.map(p => ({ p, x: mx(p.lng) * k - ox, y: my(p.lat) * k - oy })); spots.forEach(q => taken.push([q.x - 5, q.y - 5, q.x + 5, q.y + 5]));
  // Nom de la parcelle : première place libre autour du carré, pour ne pas passer sous un numéro.
  const lab = spots.map(({ p, x, y }) => {
    const name = p.name.length > 18 ? p.name.slice(0, 17) + '…' : p.name, w = name.length * 6 + 4;
    const tries = [[x + 8, y], [x - 8 - w, y], [x - w / 2, y + 13], [x - w / 2, y - 13], [x + 22, y], [x - 22 - w, y], [x - w / 2, y + 26], [x - w / 2, y - 26]].map(([l, c]) => [l, c - 6, l + w, c + 6]);
    const free = tries.find(b => b[0] > 0 && b[2] < W && b[1] > 0 && b[3] < H - 12 && !taken.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) || tries[0]; taken.push(free);
    return `<rect x="${f1(x - 4)}" y="${f1(y - 4)}" width="8" height="8" fill="#0f6570" stroke="#fff" stroke-width="1.5"/><text x="${f1((free[0] + free[2]) / 2)}" y="${f1((free[1] + free[3]) / 2)}" dy=".36em" text-anchor="middle" font-size="10" font-weight="700" fill="#10211a" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(name)}</text>`;
  }).join('');
  return `<svg class="imap" viewBox="0 0 ${W} ${H}" direction="ltr" role="img" aria-label="${t('gpsMap')}"><rect width="${W}" height="${H}" fill="#e9ece4"/>${tiles}${lab}${drawn}<rect x="${W - 124}" y="${H - 12}" width="124" height="12" fill="#ffffffd9"/><text x="${W - 4}" y="${H - 3}" text-anchor="end" font-size="8" fill="#16241c">© OpenStreetMap contributors</text></svg>`;
}

export const legend = () => `<p class="lg"><b>${t('severity')}</b>${[1, 2, 3, 4, 5].map(n => `<span class="sev s${n}"><b>${n}</b>${t('s' + n)}</span>`).join('')}<span class="sev done"><b></b>${t('resolu')}</span></p>`;

// ───────────── Graphiques ─────────────
// Colonnes dans le temps : une seule série, donc une seule couleur et pas de légende.
export function columns(data) {
  data = data.map(d => ({ ...d, label: d.label.replace(/[\u200e\u200f\u061c]/g, '') })); // marques de sens arabes : elles déplacent les « / » dans un SVG
  const W = 360, H = 170, base = 146, mx = Math.max(1, ...data.map(d => d.n)), g = W / data.length, w = Math.min(26, g * .72), step = Math.ceil(data.length / 7);
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" direction="ltr" role="img" aria-label="${esc(data.map(d => d.full + ' : ' + d.n).join(', '))}">${data.map((d, i) => {
    const h = d.n / mx * 122, x = i * g + (g - w) / 2, r = Math.min(4, h, w / 2), y = base - h, mid = f1(i * g + g / 2);
    return `<g><title>${esc(d.full)} : ${d.n}</title><rect x="${f1(i * g)}" y="0" width="${f1(g)}" height="${base}" fill="transparent"/>${d.n ? `<path d="M${f1(x)} ${base}V${f1(y + r)}q0 ${-f1(r)} ${f1(r)} ${-f1(r)}H${f1(x + w - r)}q${f1(r)} 0 ${f1(r)} ${f1(r)}V${base}z" fill="var(--teal)"/><text class="lb" x="${mid}" y="${f1(y - 5)}" text-anchor="middle" font-size="11" font-weight="700">${d.n}</text>` : ''}</g>${i % step ? '' : `<text class="lb mu" x="${mid}" y="161" text-anchor="middle" font-size="10">${esc(d.label)}</text>`}`;
  }).join('')}<path d="M0 ${base}H${W}" class="ax"/></svg>`;
}
// Barres horizontales. d.a = part pleine (non résolus), d.b = part claire (résolus) ; d.color remplace la couleur de série.
export function bars(data) {
  const mx = Math.max(1, ...data.map(d => d.a + (d.b || 0)));
  return `<div class="hbs">${data.map(d => { const n = d.a + (d.b || 0); return `<div title="${esc(d.label)} : ${n}"><span>${esc(d.label)}</span><i>${d.a ? `<u style="width:${f1(d.a / mx * 100)}%${d.color ? ';background:' + d.color : ''}"></u>` : ''}${d.b ? `<u class="b" style="width:${f1(d.b / mx * 100)}%"></u>` : ''}</i><b>${num(n)}</b></div>`; }).join('')}</div>`;
}
