const { frame, text, label, rect, bar, dot, panel, pct, muted } = require('./floresta-engine')

const colors = ['#80bdad', '#ebbd65', '#92bf76', '#c8d99a', '#b4a2cf', '#e79a79']
const chart = (mode, height, note, render) => ({ M }) =>
  frame('langs-' + mode, height, 'Linguagens', note,
    (id) => render(M.langs.map((lang, i) => ({ ...lang, color: colors[i] || lang.color })), id))

function legend(langs, x, y, w, columns = 1, step = 24) {
  const colWidth = w / columns
  return langs.map(({ name, pct: value, color }, i) => {
    const left = x + (i % columns) * colWidth
    const row = y + Math.floor(i / columns) * step
    return dot(left + 5, row - 4, 4, color) + text(left + 16, row, name) +
      text(left + colWidth - 16, row, pct(value), { align: 'end', color: muted })
  }).join('')
}

const donut = chart('donut', 250, 'Rosca', (langs) => {
  const cx = 113, cy = 148, r = 62
  const point = (turn) => [cx + r * Math.sin(turn * Math.PI * 2), cy - r * Math.cos(turn * Math.PI * 2)]
  let acc = 0
  const arcs = langs.map((lang) => {
    const fraction = lang.pct / 100
    const gap = .004
    const start = point(acc + gap)
    acc += fraction
    const end = point(acc - gap)
    return `<path d="M${start.join(' ')} A${r} ${r} 0 ${fraction > .5 ? 1 : 0} 1 ${end.join(' ')}" fill="none" stroke="${lang.color}" stroke-width="22"/>`
  }).join('')
  return dot(cx, cy, 76, '#102018') + arcs + label(cx, cy - 10, 'TOP', 'middle') +
    text(cx, cy + 10, langs[0].name, { align: 'middle', size: 13, weight: 700 }) +
    panel(216, 67, 254, 160) + legend(langs, 231, 91, 238)
})

const bars = chart('bars', 258, 'Barras', (langs) => langs.map((lang, i) => {
  const y = 70 + i * 28
  return text(26, y + 13, lang.name) + bar(139, y + 3, 255, 13, lang.pct / langs[0].pct, lang.color) +
    text(467, y + 13, pct(lang.pct), { align: 'end', color: muted, weight: 650 })
}).join(''))

const stack = chart('stack', 200, 'Faixa 100%', (langs, id) => {
  let x = 25
  const segments = langs.map(({ pct: value, color }) => {
    const w = value * 4.45
    const segment = rect(x, 70, w, 32, color) + rect(x, 70, 1, 32, '#18251a')
    x += w
    return segment
  }).join('')
  return `<defs><clipPath id="${id}-track">${rect(25, 70, 445, 32, '#fff', 9)}</clipPath></defs><g clip-path="url(#${id}-track)">${segments}</g>` +
    legend(langs, 27, 128, 455, 2, 22)
})

const waffle = chart('waffle', 273, 'Waffle', (langs) => {
  let cumulative = 0
  const cells = langs.flatMap((lang) => {
    const start = Math.round(cumulative)
    cumulative += lang.pct
    return Array(Math.round(cumulative) - start).fill(lang.color)
  })
  return panel(25, 64, 197, 189) + cells.map((color, i) =>
    rect(42 + Math.floor(i / 10) * 16.5, 78 + (9 - i % 10) * 16.5, 13.5, 13.5, color, 4)).join('') +
    legend(langs, 246, 89, 225) + label(247, 236, '1 BLOCO = 1%')
})

function tree(items, x, y, width, height, vertical = true) {
  if (items.length === 1) return [{ item: items[0], x, y, width, height }]
  const [item, ...rest] = items
  const ratio = item.pct / items.reduce((sum, entry) => sum + entry.pct, 0)
  if (vertical) {
    const w = width * ratio
    return [{ item, x, y, width: w, height }, ...tree(rest, x + w, y, width - w, height, false)]
  }
  const h = height * ratio
  return [{ item, x, y, width, height: h }, ...tree(rest, x, y + h, width, height - h, true)]
}

const treemap = chart('treemap', 279, 'Treemap', (langs) => {
  const blocks = tree(langs, 25, 64, 445, 128).map(({ item, x, y, width, height }) =>
    rect(x + 1, y + 1, width - 2, height - 2, item.color, 6) +
    (width >= 76 && height >= 37
      ? text(x + 10, y + 19, item.name, { size: 12, weight: 750, color: '#14251b' }) +
        text(x + 10, y + 34, pct(item.pct), { size: 11, color: '#14251b' })
      : '')).join('')
  return blocks + legend(langs, 27, 211, 455, 2, 22)
})

module.exports = { 'langs-donut': donut, 'langs-bars': bars, 'langs-stack': stack, 'langs-waffle': waffle, 'langs-treemap': treemap }
