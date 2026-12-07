// Gráfico de status em hexágono (6 eixos) + ficha do herói, tudo em pixels.
const { Px, PAL, shade } = require('./pxui')
const { AXES } = require('../../lib/party')

function hexPts(cx, cy, R, k = 1) {
  return AXES.map((a, i) => {
    const an = -Math.PI / 2 + (i * Math.PI) / 3
    return [cx + Math.cos(an) * R * k, cy + Math.sin(an) * R * k]
  })
}

// desenha o radar em px (Px). stats = { values, max, norm }
function radar(px, cx, cy, R, stats, color, pal = PAL, opt = {}) {
  // anéis (100%, 66%, 33%)
  const rings = [[1, '#3a4390'], [0.66, '#2a3170'], [0.33, '#222a62']]
  // fundo do hexágono
  px.poly(hexPts(cx, cy, R), '#0c1030')
  for (const [k, c] of rings) { const p = hexPts(cx, cy, R, k); for (let i = 0; i < 6; i++) px.line(p[i][0], p[i][1], p[(i + 1) % 6][0], p[(i + 1) % 6][1], c, 1) }
  const outer = hexPts(cx, cy, R)
  outer.forEach(p => px.line(cx, cy, p[0], p[1], '#2a3170', 1))
  // polígono dos valores
  const vals = AXES.map((a, i) => {
    const k = Math.max(0.08, stats.norm[a.key])
    const an = -Math.PI / 2 + (i * Math.PI) / 3
    return [cx + Math.cos(an) * R * k, cy + Math.sin(an) * R * k]
  })
  px.poly(vals, shade(color, -0.3))
  // interior mais claro (inset) para dar volume
  const inner = vals.map(p => [cx + (p[0] - cx) * 0.62, cy + (p[1] - cy) * 0.62])
  px.poly(inner, shade(color, -0.05))
  for (let i = 0; i < 6; i++) px.line(vals[i][0], vals[i][1], vals[(i + 1) % 6][0], vals[(i + 1) % 6][1], color, 1)
  vals.forEach((p, i) => { px.rect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 3, 3, '#ffffff'); px.px(Math.round(p[0]), Math.round(p[1]), color) })
  // rótulos nos vértices: rótulo dourado + número (como na ficha de Pokémon)
  AXES.forEach((a, i) => {
    const an = -Math.PI / 2 + (i * Math.PI) / 3
    const lx = cx + Math.cos(an) * (R + 3), ly = cy + Math.sin(an) * (R + 3)
    const v = String(stats.values[a.key])
    const top = i === 0, bottom = i === 3
    const align = top || bottom ? 'middle' : Math.cos(an) > 0 ? 'start' : 'end'
    const ox = top || bottom ? 0 : Math.cos(an) > 0 ? 2 : -2
    const labelY = top ? ly - 15 : bottom ? ly + 2 : ly - 8
    px.text(lx + ox, labelY, a.label, pal.gold, 1, align, pal.line)
    px.text(lx + ox, labelY + 8, v, pal.text, 1, align, pal.line)
  })
}

// Ficha completa do herói. m = { cls, name, lang, level, xp, xpNext, color, stats }, portrait = data URI (52x48)
function charSheet(m, portrait, pal = PAL) {
  const px = new Px(165, 100, pal)
  px.card('FICHA DO HEROI', { accent: m.color, right: m.name.toUpperCase() })
  // retrato
  px.panel(6, 20, 56, 52, { fill: '#0a0d26', edge: m.color, hi: m.color, lo: shade(m.color, -0.5) })
  if (portrait) px.image(portrait, 8, 22, 52, 48)
  // linguagem + nível + xp
  px.rect(6, 75, 56, 20, pal.line); px.rect(7, 76, 54, 18, pal.bg2)
  px.rect(10, 79, 4, 4, m.color); px.text(16, 78, (m.lang || '').toUpperCase().slice(0, 10), pal.text, 1)
  px.text(10, 87, 'LV', pal.sub, 1); px.text(19, 85, String(m.level), pal.text, 2, 'start', pal.line)
  const base = m.level * m.level * 100, next = (m.level + 1) ** 2 * 100
  px.blocks(35, 88, 24, 4, Math.min(1, (m.xp - base) / (next - base)), m.color, { cell: 2, gap: 1 })
  radar(px, 114, 60, 21, m.stats, m.color, pal)
  return px.svg()
}

module.exports = { radar, charSheet, hexPts }
