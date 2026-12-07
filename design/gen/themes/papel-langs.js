const { ink, paper, red, rule, type, small, rect, path, circle, bar, issue, percent } = require('./papel-engine')

// Tintas de impressão em ordem de participação, compartilhadas pelos cinco gráficos.
const inks = [red, '#302723', '#88624a', '#645448', '#b68b66', '#cabbaa']
const total = items => items.reduce((sum, item) => sum + item.pct, 0)
const heading = (key, height, stamp, body) => issue(key, height, 'Linguagens', stamp, body)

function legend(items, x, y, width, { columns = 1, step = 26 } = {}) {
  const colWidth = width / columns
  return items.map((item, i) => {
    const left = x + i % columns * colWidth
    const base = y + Math.floor(i / columns) * step
    return rect(left, base - 10, 10, 10, inks[i], ink, .3) +
      type(left + 17, base, item.name) +
      small(left + colWidth - 13, base, percent(item.pct, 1), 'end') +
      path(`M${left} ${base + 6}h${colWidth - 13}`, rule, .6)
  }).join('')
}

function donut(items) {
  const sum = total(items)
  const radius = 59
  const circumference = 2 * Math.PI * radius
  let offset = 0
  const ring = items.map((item, i) => {
    const length = item.pct / sum * circumference
    const arc = `<circle cx="117" cy="157" r="${radius}" fill="none" stroke="${inks[i]}" stroke-width="32" stroke-dasharray="${length} ${circumference - length}" stroke-dashoffset="${-offset}" transform="rotate(-90 117 157)"/>`
    offset += length
    return arc
  }).join('')
  return heading('langs-donut', 256, 'ROSCA', ring +
    circle(117, 157, 75, 'none', ink) + circle(117, 157, 43, 'none', rule) +
    small(117, 148, 'TOP', 'middle') + type(117, 171, percent(items[0].pct, 1), { size: 23, weight: 700, anchor: 'middle' }) +
    legend(items, 220, 94, 259))
}

function bars(items) {
  const body = items.map((item, i) => {
    const y = 91 + i * 28
    return type(28, y, item.name, { weight: 700 }) +
      bar(147, y - 12, 251, 13, item.pct / items[0].pct, inks[i]) +
      small(467, y, percent(item.pct, 1), 'end')
  }).join('')
  return heading('langs-bars', 254, 'BARRAS', body)
}

function strip(items) {
  const sum = total(items)
  let x = 28
  const body = items.map((item, i) => {
    const w = 439 * item.pct / sum
    const band = rect(x, 76, w, 42, inks[i], paper, .8)
    x += w
    return band
  }).join('')
  return heading('langs-stack', 231, 'FAIXA 100%', body +
    rect(28, 76, 439, 42, 'none', ink) + legend(items, 28, 148, 452, { columns: 2 }))
}

// Usa os maiores restos para distribuir exatamente N células ou degraus.
function allocate(weights, count) {
  const sum = weights.reduce((a, b) => a + b, 0)
  const quota = weights.map(weight => weight / sum * count)
  const sizes = quota.map(Math.floor)
  const leftover = count - sizes.reduce((a, b) => a + b, 0)
  quota.map((q, i) => ({ i, rest: q - sizes[i] }))
    .sort((a, b) => b.rest - a.rest).slice(0, leftover).forEach(({ i }) => sizes[i]++)
  return sizes
}

function waffle(items) {
  const cells = allocate(items.map(item => item.pct), 100).flatMap((size, i) => Array(size).fill(inks[i]))
  const body = cells.map((color, i) => rect(33 + Math.floor(i / 10) * 15, 78 + (9 - i % 10) * 15, 13, 13, color)).join('')
  return heading('langs-waffle', 265, 'WAFFLE', body +
    rect(29, 74, 156, 156, 'none', rule) + small(33, 247, '1 BLOCO = 1%') +
    legend(items, 220, 92, 259))
}

function treemap(items) {
  let x = 28, y = 74, width = 439, height = 131, horizontal = true
  const body = items.map((item, i) => {
    const share = item.pct / total(items.slice(i))
    const w = horizontal ? width * share : width
    const h = horizontal ? height : height * share
    const color = i < 4 ? paper : ink
    const box = rect(x, y, w, h, inks[i], paper) + (w > 76 && h > 48
      ? type(x + 10, y + 24, item.name, { fill: color, weight: 700 }) +
        small(x + 10, y + 40, percent(item.pct, 1), 'start', color) : '')
    if (horizontal) { x += w; width -= w } else { y += h; height -= h }
    horizontal = !horizontal
    return box
  }).join('')
  return heading('langs-treemap', 320, 'TREEMAP', body + rect(28, 74, 439, 131, 'none', ink) +
    legend(items, 28, 229, 452, { columns: 2 }))
}

module.exports = { donut, bars, strip, waffle, treemap, allocate }
