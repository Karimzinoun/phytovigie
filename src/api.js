// Appels au serveur : Supabase en usage réel, base embarquée en démonstration.
import { native } from './native.js';
// Adresses du site, par ordre de préférence (la seconde sert tant que le sous-domaine n'est pas actif).
const SITES = ['https://phytovigie.iainas.com/', 'https://karimzinoun.github.io/phytovigie/'];
const get = k => { try { return localStorage[k]; } catch { return undefined; } };
let cfg = {};
export let configured = false, preview = false, demo = true;
// L'APK lit la configuration du site : relier ou changer la base n'oblige pas à réinstaller l'application.
export async function loadConfig() {
  const read = (u, ms) => fetch(u, { cache: 'no-cache', signal: AbortSignal.timeout?.(ms) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  let c;
  if (native) {
    for (const s of SITES) { c = await read(s + 'config.json', 4000).catch(() => null); if (c) break; }
    if (c?.url && c.key) try { localStorage.pv_config = JSON.stringify(c); } catch {}
    if (!c) try { c = JSON.parse(get('pv_config')); } catch {}
  }
  if (!c?.url) c = await read('config.json', 8000).catch(() => c || {});
  cfg = c; configured = Boolean(cfg.url && cfg.key); preview = Boolean(cfg.preview);
  demo = !configured || get('pv_demo') === '1';
}
export function setDemo(on) { try { on ? localStorage.pv_demo = '1' : delete localStorage.pv_demo; } catch {} demo = on || !configured; }

const KNOWN = ['SESSION', 'FORBIDDEN', 'INVALID', 'GONE', 'REASON', 'DUPLICATE', 'WEAK_PASSWORD', 'BAD_PASSWORD'];
const fail = m => { throw new Error(KNOWN.find(k => m === k) || 'SERVER'); };
let demoDb;
export async function call(fn, args = {}) {
  const p = Object.fromEntries(Object.entries(args).map(([k, v]) => ['p_' + k, v ?? null]));
  if (demo) {
    demoDb ??= import('./demo.js').then(m => m.start());
    let db; try { db = await demoDb; } catch (e) { demoDb = null; console.error(e); throw new Error('DEMO'); }
    try {
      const r = await db.query(`select public.phyto_${fn}(${Object.keys(p).map((k, i) => `${k} => $${i + 1}`)}) r`,
        Object.values(p).map(v => v && typeof v === 'object' ? JSON.stringify(v) : v));
      return r.rows[0].r;
    } catch (e) { fail(e.message); }
  }
  let res;
  try {
    const headers = { 'content-type': 'application/json', apikey: cfg.key };
    if (cfg.key.startsWith('eyJ')) headers.authorization = 'Bearer ' + cfg.key;
    res = await fetch(`${cfg.url.replace(/\/+$/, '')}/rest/v1/rpc/phyto_${fn}`, { method: 'POST', headers, body: JSON.stringify(p), signal: AbortSignal.timeout?.(60000) });
  } catch { throw new Error('NETWORK'); }
  const body = await res.json().catch(() => null);
  if (!res.ok) fail(body?.message);
  return body;
}
