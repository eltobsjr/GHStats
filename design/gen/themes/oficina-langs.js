const { xml, cream, teal, seam, rect, dot, path, text, label, tile, bar, frame } = require('./oficina-engine')

// Tons de tecido tingido, na ordem das linguagens da proposta.
const dyes = ['#316b64', '#b5652c', '#54889a', '#849450', '#886585', '#a44f40']
const palette = langs => langs.map((lang, i) => ({ ...lang, dye: dyes[i % dyes.length] }))
const sum = items => items.reduce((total, item) => total + item.pct, 0)
const percent = (value, decimals = 0) => value.toFixed(decimals).replace('.', ',') + '%'
const legend = (items, x, y, w, { cols = 1, step = 25, decimals = 0 } = {}) =>
  items.map(({ name, pct, dye }, i) => {
    const a = x + (i % cols) * w, b = y + Math.floor(i / cols) * step
    return rect(a, b - 10, 12, 12, dye, 3) + text(a + 20, b, name) +
      label(a + w - 12, b, percent(pct, decimals), 'end')
  }).join('')

function donut(items) {
  const r = 60, cx = 110, cy = 143, perimeter = 2 * Math.PI * r, total = sum(items)
  let offset = 0
  const slices = items.map(({ pct, dye }) => {
    const length = pct / total * perimeter
    const segment = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${dye}" stroke-width="20" stroke-dasharray="${Math.max(0, length - 2)} ${perimeter}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"/>`
    offset += length
    return segment
  }).join('')
  const stitches = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${cream}" stroke-opacity=".65" stroke-dasharray="2 4"/>`
  return frame('langs-donut', 'Linguagens', 'ROSCA', 242,
    dot(cx, cy, 47, cream) + slices + stitches + label(cx, 138, 'TOP', 'middle') +
    text(cx, 159, items[0].name, { anchor: 'middle', size: 17 }) +
    legend(items, 205, 87, 266, { step: 23, decimals: 1 }))
}

function bars(items) {
  return frame('langs-bars', 'Linguagens', 'BARRAS', 250, items.map(({ name, pct, dye }, i) => {
    const y = 74 + i * 26
    return text(36, y + 13, name) + bar(145, y + 3, 254, 12, pct / items[0].pct, dye) +
      label(459, y + 13, percent(pct), 'end')
  }).join(''))
}

function strip(items) {
  let x = 36
  const strips = items.map(({ pct, dye }) => {
    const w = 423 * pct / sum(items)
    const tag = rect(x, 81, w - 1, 28, dye, 3)
    x += w
    return tag
  }).join('')
  return frame('langs-stack', 'Linguagens', 'FAIXA 100%', 232,
    label(36, 74, '0%') + label(459, 74, '100%', 'end') + strips +
    path('M38 103H457', cream, 'none', 'opacity=".7" stroke-dasharray="3 4"') +
    tile(36, 121, 423, 85) + legend(items, 50, 146, 199, { cols: 2, step: 22 }))
}

function waffle(items) {
  const total = sum(items)
  let cumulative = 0, previous = 0
  const cells = items.flatMap(item => {
    cumulative += item.pct
    const end = Math.round(100 * cumulative / total)
    const colors = Array(end - previous).fill(item.dye)
    previous = end
    return colors
  })
  return frame('langs-waffle', 'Linguagens', 'WAFFLE', 256,
    tile(35, 69, 159, 159, teal) +
    cells.map((dye, i) => {
      const x = 45 + Math.floor(i / 10) * 14, y = 79 + (9 - i % 10) * 14
      return rect(x, y, 12, 12, dye, 2) + path(`M${x + 3} ${y + 2}h6`, cream, 'none', 'opacity=".5"')
    }).join('') + legend(items, 216, 90, 255, { step: 22, decimals: 1 }) + label(216, 222, '1 BLOCO = 1%'))
}

function treemap(items) {
  function split(list, x, y, w, h, vertical) {
    const [item, ...rest] = list
    const fraction = item.pct / sum(list)
    const ww = vertical ? w * fraction : w
    const hh = vertical ? h : h * fraction
    const light = ['#849450', '#54889a'].includes(item.dye)
    const fg = light ? '#20190f' : '#fff8e9'
    let block = `<g><title>${xml(item.name)} · ${percent(item.pct, 1)}</title>` + rect(x, y, ww - 1.5, hh - 1.5, item.dye, 3)
    if (ww > 42 && hh > 22) {
      block += text(x + 9, y + 17, item.name, { size: 14, color: fg })
      if (hh > 44) block += label(x + 9, y + 34, percent(item.pct), 'start', fg)
    }
    return block + '</g>' + (rest.length
      ? split(rest, vertical ? x + ww : x, vertical ? y : y + hh, vertical ? w - ww : w, vertical ? h : h - hh, !vertical)
      : '')
  }
  return frame('langs-treemap', 'Linguagens', 'TREEMAP', 290,
    rect(34, 69, 427, 147, seam, 5) + split(items, 36, 71, 425, 145, true) +
    legend(items, 36, 237, 145, { cols: 3, step: 22 }))
}

module.exports = langs => {
  const items = palette(langs)
  return {
    'langs-donut': () => donut(items),
    'langs-bars': () => bars(items),
    'langs-stack': () => strip(items),
    'langs-waffle': () => waffle(items),
    'langs-treemap': () => treemap(items),
  }
}
