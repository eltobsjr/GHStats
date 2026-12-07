const { C, label, caption, rect, path, tile, meter, frame } = require('./cyberpunk-engine')

const percent = (value) => value.toFixed(1) + '%'
const total = (langs) => langs.reduce((sum, lang) => sum + lang.pct, 0)
const swatch = (x, y, color) => path(`M${x} ${y}h10v6l-4 4h-6z`, 'none', color)

function legend(langs, x, y, width, gap, columns = 1) {
  return langs.map((lang, i) => {
    const left = x + (i % columns) * (width + 22)
    const base = y + Math.floor(i / columns) * gap
    return swatch(left, base - 10, lang.color) +
      label(left + 17, base, lang.name) +
      label(left + width, base, percent(lang.pct), { align: 'end', color: C.yellow }) +
      path(`M${left} ${base + 6}h${width}`, C.line)
  }).join('')
}

function donut({ M: { langs } }) {
  const radius = 58
  const circumference = 2 * Math.PI * radius
  const sum = total(langs)
  let offset = 0
  const sectors = langs.map(lang => {
    const length = lang.pct / sum * circumference
    const arc = `<circle cx="106" cy="131" r="${radius}" fill="none" stroke="${lang.color}" stroke-width="18" stroke-dasharray="${Math.max(0, length - 3)} ${circumference}" stroke-dashoffset="${-offset}" transform="rotate(-90 106 131)"/>`
    offset += length
    return arc
  }).join('')
  const body = `<circle cx="106" cy="131" r="73" fill="${C.panel}" stroke="${C.line}"/>` + sectors +
    label(106, 128, percent(langs[0].pct), { align: 'middle', size: 22, weight: 800 }) +
    caption(106, 146, langs[0].name, 'middle') + legend(langs, 203, 79, 255, 22)
  return frame('langs-donut', 225, 'LINGUAGENS', 'ROSCA', body)
}

function bars({ M: { langs } }) {
  const max = Math.max(...langs.map(lang => lang.pct), 1)
  const body = langs.map((lang, i) => {
    const y = 70 + i * 25
    return swatch(23, y - 8, lang.color) + label(41, y + 2, lang.name) +
      meter(144, y - 8, 252, 12, lang.pct / max, lang.color) +
      label(469, y + 2, percent(lang.pct), { align: 'end' })
  }).join('')
  return frame('langs-bars', 222, 'LINGUAGENS', 'BARRAS', body)
}

function stacked({ M: { langs } }) {
  const sum = total(langs)
  let x = 24
  const strip = langs.map(lang => {
    const width = 447 * lang.pct / sum
    const segment = rect(x, 73, Math.max(0, width - 1), 30, lang.color)
    x += width
    return segment
  }).join('')
  const ticks = [0, 25, 50, 75, 100].map(p => {
    const x = 24 + p * 4.47
    return path(`M${x} 105v5`, C.sub) + caption(x, 123, p + '%', p === 0 ? 'start' : p === 100 ? 'end' : 'middle')
  }).join('')
  return frame('langs-stack', 224, 'LINGUAGENS', 'FAIXA 100%',
    strip + ticks + legend(langs, 24, 149, 212, 23, 2), C.yellow)
}

function waffle({ M: { langs } }) {
  const sum = total(langs)
  let boundary = 0
  let index = 0
  const cells = langs.map(lang => {
    const start = Math.round(boundary)
    boundary += lang.pct / sum * 100
    return Array.from({ length: Math.round(boundary) - start }, () => {
      const x = 28 + Math.floor(index / 10) * 14
      const y = 63 + (9 - index % 10) * 14
      index++
      return swatch(x, y, lang.color)
    }).join('')
  }).join('')
  return frame('langs-waffle', 240, 'LINGUAGENS', 'WAFFLE',
    tile(21, 56, 149, 149) + cells + caption(28, 221, '1 BLOCO = 1%') + legend(langs, 202, 75, 258, 24), C.pink)
}

function treemap({ M: { langs } }) {
  function layout(items, x, y, w, h, vertical) {
    const [lang, ...rest] = items
    const ratio = lang.pct / total(items)
    const width = vertical ? w * ratio : w
    const height = vertical ? h : h * ratio
    const color = lang.color
    const box = `<g><title>${lang.name} · ${percent(lang.pct)}</title>` +
      path(`M${x + 1} ${y + 1}h${width - 2}v${height - 2}h-${width - 2}z`, color, color) +
      rect(x + 3, y + 3, width - 6, height - 6, '#0b0819') +
      `<rect x="${x + 3}" y="${y + 3}" width="${width - 6}" height="${height - 6}" fill="${color}" opacity=".24"/>` +
      rect(x + 3, y + 3, width - 6, 2, color) +
      (height > 35 && width > 56 ? label(x + 10, y + 21, lang.name, { weight: 800 }) +
        label(x + 10, y + 37, percent(lang.pct), { size: 11 }) : '') + '</g>'
    if (!rest.length) return box
    return box + (vertical ? layout(rest, x + width, y, w - width, h, false)
      : layout(rest, x, y + height, w, h - height, true))
  }
  return frame('langs-treemap', 287, 'LINGUAGENS', 'TREEMAP',
    layout(langs, 22, 60, 451, 140, true) + legend(langs, 24, 216, 212, 23, 2), C.violet)
}

module.exports = {
  'langs-donut': donut, 'langs-bars': bars, 'langs-stack': stacked,
  'langs-waffle': waffle, 'langs-treemap': treemap,
}
