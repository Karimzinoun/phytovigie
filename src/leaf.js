// Schémas de symptômes dessinés en SVG (aucune image externe, utilisables hors ligne).
const LEAF = 'M50 6C74 20 86 44 80 66 74 84 60 92 50 94 40 92 26 84 20 66 14 44 26 20 50 6Z';
const VEINS = 'M50 12V94M50 32 70 22M50 32 30 22M50 50 78 38M50 50 22 38M50 68 78 58M50 68 22 58M50 82 68 77M50 82 32 77';
const G = '#4d9a4a', D = '#2f6b35', Y = '#e8cf57', B = '#7a4a22';
let n = 0;
const dots = (l, r, c, extra = '') => l.map(([x, y, k = 1]) => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${c}" ${extra}/>`).join('');
const P = [[38, 34], [62, 40, 1.2], [32, 56, 1.3], [58, 62], [44, 74, .8], [68, 70, .9], [50, 24, .7]];

export function leaf(p) {
  const id = 'lf' + (++n);
  const wrap = (base, over = '', vein = D, w = 1.6, rest = '') =>
    `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><path d="${LEAF}"/></clipPath></defs><path d="${LEAF}" fill="${base}"/><g clip-path="url(#${id})">${over}<path d="M50 0V100H100V0Z" fill="#000" opacity=".07"/></g><path d="${VEINS}" fill="none" stroke="${vein}" stroke-width="${w}" stroke-linecap="round"/>${rest}</svg>`;
  switch (p) {
    case 'yellow': return wrap(Y, '', '#b89f35');
    case 'interveinal': return wrap(Y, `<path d="${VEINS}" fill="none" stroke="${G}" stroke-width="7" stroke-linecap="round"/>`, D);
    case 'margin': return wrap(G, `<path d="${LEAF}" fill="none" stroke="${Y}" stroke-width="24"/><path d="${LEAF}" fill="none" stroke="${B}" stroke-width="12"/>`);
    case 'purple': return wrap('#41704b', `<path d="${LEAF}" fill="none" stroke="#7d4a86" stroke-width="34" opacity=".85"/>`, '#6b3b75', 2.4);
    case 'mosaic': return wrap(G, dots([[34, 30, 1.2], [64, 34, 1.4], [28, 56, 1.3], [54, 50], [70, 60, 1.1], [42, 74, 1.3], [60, 82]], 8, '#c9d95f') + dots([[46, 38], [38, 62], [62, 72], [74, 46]], 6, D));
    case 'spots': return wrap(G, dots(P, 9, Y) + dots(P, 6, B) + dots(P, 2.5, '#4a2a12'));
    case 'powder': return wrap(G, dots([[34, 34, 1.3], [62, 30], [60, 56, 1.5], [32, 62, 1.2], [50, 80, 1.1]], 11, '#fff', 'opacity=".82"') + dots(P, 5, '#fff', 'opacity=".7"'));
    case 'mold': return wrap(G, `<path d="M20 60Q40 40 60 58T90 60V100H10Z" fill="${B}"/>` + dots([[34, 66], [46, 60, 1.2], [58, 68, 1.3], [40, 80, 1.2], [56, 84], [68, 74]], 7, '#b9bcb8', 'opacity=".9"'));
    case 'curl': return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 8C66 22 88 24 82 44 78 58 84 72 66 84 58 92 50 92 50 94 50 92 40 92 33 84 16 72 22 58 18 44 12 24 34 22 50 8Z" fill="${G}"/><path d="M82 44C70 40 64 52 70 62 74 70 72 78 66 84 84 72 78 58 82 44ZM18 44C30 40 36 52 30 62 26 70 28 78 33 84 16 72 22 58 18 44Z" fill="${Y}"/><path d="M50 12V94M50 34 64 26M50 34 36 26M50 54 64 48M50 54 36 48M50 72 62 70M50 72 38 70" fill="none" stroke="${D}" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    case 'wilt': return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 96V34C50 20 56 14 64 14" fill="none" stroke="${D}" stroke-width="4" stroke-linecap="round"/><path d="M50 44C34 34 18 44 16 80 30 78 44 66 50 44Z" fill="#8a9a45"/><path d="M50 44C66 34 82 44 84 80 70 78 56 66 50 44Z" fill="#76893c"/><path d="M64 14C80 12 88 26 86 46 74 42 66 30 64 14Z" fill="#9cab52"/><path d="M50 44Q28 52 17 78M50 44Q72 52 83 78" fill="none" stroke="#56662b" stroke-width="1.6"/></svg>`;
    case 'mines': return wrap(G, `<path d="M30 30Q44 26 42 40T58 44 60 60 40 66 34 76 52 82" fill="none" stroke="#f1f0d2" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 30Q44 26 42 40T58 44 60 60 40 66 34 76 52 82" fill="none" stroke="#4a3a20" stroke-width="1" stroke-dasharray="1 4"/><ellipse cx="68" cy="34" rx="9" ry="7" fill="#f1f0d2"/>`);
    case 'web': { let d = []; for (let i = 0; i < 60; i++) d.push([20 + (i * 37) % 62, 14 + (i * 23) % 76]); return wrap(G, dots(d, 1.7, '#f0e08a'), D, 1.6, `<path d="M20 38 50 12 80 38M24 28 76 28M32 20 68 46M68 20 32 46" fill="none" stroke="#fff" stroke-width=".9" opacity=".9"/>` + dots([[40, 30], [60, 36], [52, 22]], 2, '#b8321f')); }
    case 'insects': return wrap(G, '', D, 1.6, [[40, 36, 20], [58, 44, -30], [36, 58, 60], [60, 64, 10], [47, 74, -50], [54, 28, 80]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-5-4-8-7M0-5V-8M5-4 8-7M-5 4-8 7M0 5V8M5 4 8 7" stroke="#1f2a1c" stroke-width="1"/><ellipse rx="6.5" ry="4.2" fill="#23331f"/><circle cx="6" r="2.6" fill="#23331f"/></g>`).join(''));
    case 'holes': return wrap(G, '', D, 1.6, dots([[36, 36, 1.2], [64, 50, 1.4], [40, 66], [62, 78, .7]], 7, 'var(--card)') + `<circle cx="82" cy="34" r="11" fill="var(--card)"/><circle cx="18" cy="56" r="9" fill="var(--card)"/>`);
    case 'fruit': return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="56" r="36" fill="#cf3d2b"/><path d="M50 20A36 36 0 0 1 50 92 44 44 0 0 0 50 20Z" fill="#000" opacity=".1"/><ellipse cx="36" cy="42" rx="7" ry="4" fill="#fff" opacity=".45" transform="rotate(-35 36 42)"/><path d="M50 24 34 16 44 26 28 30 46 30 50 40 54 30 72 30 56 26 66 16Z" fill="${G}"/><ellipse cx="52" cy="76" rx="18" ry="11" fill="#2e1a12"/><ellipse cx="52" cy="75" rx="11" ry="6" fill="#5c3a26"/></svg>`;
  }
  return wrap(G);
}
