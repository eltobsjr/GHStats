// Treemap de linguagens na proporção do card do RPG (165x104 lógicos = 495x312): lado a lado, as duas imagens têm a mesma altura.
const { Px, PAL } = require('./pxui')

const ABBR = { TypeScript: 'TS', JavaScript: 'JS', Python: 'PY', Shell: 'SH', 'C++': 'C++', 'C#': 'C#', Go: 'GO', Rust: 'RS', Java: 'JAVA', Kotlin: 'KT', Swift: 'SWIFT', Ruby: 'RB', HTML: 'HTML', CSS: 'CSS', PHP: 'PHP', Dart: 'DART', Lua: 'LUA' }

function treemapTall(langs, pal = PAL) {
  const list = langs.slice(0, 6)
  const px = new Px(165, 104, pal)
  px.card('LINGUAGENS', { accent: pal.cyan, right: 'TREEMAP' })
  const rects = []
  const split = (items, x, y, w, h, vert) => {
    if (items.length === 1) return rects.push({ it: items[0], x, y, w, h })
    const f = items[0].pct / (items.reduce((s, i) => s + i.pct, 0) || 1)
    if (vert) { const ww = Math.round(w * f); rects.push({ it: items[0], x, y, w: ww, h }); split(items.slice(1), x + ww, y, w - ww, h, !vert) }
    else { const hh = Math.round(h * f); rects.push({ it: items[0], x, y, w, h: hh }); split(items.slice(1), x, y + hh, w, h - hh, !vert) }
  }
  if (list.length) split(list, 8, 21, 149, 58, true)
  for (const r of rects) {
    px.rect(r.x, r.y, r.w, r.h, pal.line); px.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, r.it.color)
    px.rect(r.x + 1, r.y + 1, r.w - 2, 1, 'rgba(255,255,255,.4)'); px.rect(r.x + 1, r.y + r.h - 2, r.w - 2, 1, 'rgba(0,0,0,.28)')
    if (r.w > 26 && r.h > 12) px.text(r.x + 3, r.y + 3, r.it.name.toUpperCase().slice(0, Math.floor((r.w - 4) / 4)), '#101020', 1)
    if (r.w > 26 && r.h > 20) px.text(r.x + 3, r.y + 10, Math.round(r.it.pct) + '%', '#101020', 1)
  }
  list.forEach((l, i) => {
    const x = 8 + (i % 3) * 50, y = 85 + Math.floor(i / 3) * 9, ab = ABBR[l.name] || l.name.toUpperCase().slice(0, 5)
    px.rect(x, y, 3, 3, l.color); px.text(x + 5, y - 1, ab, pal.text, 1); px.text(x + 5 + px.tw(ab) + 3, y - 1, String(l.pct).replace('.', ',') + '%', pal.sub, 1)
  })
  return px.svg('role="img" aria-label="Treemap de linguagens: ' + list.map(l => `${l.name} ${l.pct}%`).join(', ') + '"')
}
module.exports = { treemapTall }
