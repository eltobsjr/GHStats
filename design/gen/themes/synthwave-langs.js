const { cyan, lavender, ink, pct, text, label, rect, dot, line, panel, bar, frame } = require('./synthwave-engine')

function languages({ M }) {
  const palette = ['#9c9bff', '#ffc475', '#76e7f2', '#a5e6b4', '#f5a0ed', '#fa9394']
  return M.langs.map((lang, i) => ({ ...lang, color: palette[i] || lang.color }))
}

function legend(langs, x, y, width, step, columns = 1) {
  return langs.map(({ name, pct: share, color }, i) => {
    const left = x + i % columns * width
    const top = y + Math.floor(i / columns) * step
    return dot(left + 4, top - 4, 4, color) +
      text(left + 16, top, name, { size: 12, weight: 600 }) +
      text(left + width - 19, top, pct(share), { size: 12, anchor: 'end', fill: color, weight: 700 })
  }).join('')
}

function donut(ctx) {
  const langs = languages(ctx)
  let offset = 0
  const circumference = 2 * Math.PI * 61
  const arcs = langs.map(({ pct: share, color }) => {
    const segment = `<circle cx="116" cy="146" r="61" fill="none" stroke="${color}" stroke-width="24" stroke-dasharray="${(share - .7) * circumference / 100} ${(100 - share + .7) * circumference / 100}" stroke-dashoffset="${-offset * circumference / 100}" transform="rotate(-90 116 146)"/>`
    offset += share
    return segment
  }).join('')
  const body = dot(116, 146, 80, '#211038') +
    `<circle cx="116" cy="146" r="77" fill="none" stroke="#80509d"/>` + arcs +
    text(116, 148, pct(langs[0].pct), { size: 24, weight: 800, italic: true, anchor: 'middle' }) +
    label(116, 166, langs[0].name.toUpperCase(), { anchor: 'middle', fill: lavender, size: 9 }) +
    panel(219, 66, 252, 161) + legend(langs, 237, 90, 233, 24)
  return frame('langs-donut', 301, 'Linguagens', 'ROSCA', body)
}

function bars(ctx) {
  const langs = languages(ctx)
  const max = Math.max(...langs.map(lang => lang.pct))
  const body = panel(24, 62, 447, 169) + langs.map(({ name, pct: share, color }, i) => {
    const y = 85 + 25 * i
    return text(39, y, name, { weight: 600 }) +
      bar(145, y - 9, 240, 7, share / max, color) +
      text(454, y, pct(share), { fill: color, anchor: 'end', weight: 700 })
  }).join('')
  return frame('langs-bars', 305, 'Linguagens', 'BARRAS', body, 116)
}

function stacked(ctx) {
  const langs = languages(ctx)
  let x = 24
  const segments = langs.map(({ pct: share, color }) => {
    const width = 447 * share / 100
    const segment = rect(x, 70, width, 34, color) + line(`M${x} 70v34`, '#211038', 1.2)
    x += width
    return segment
  }).join('')
  const body = '<clipPath id="synthwave-langs-stack-band"><rect x="24" y="70" width="447" height="34" rx="8"/></clipPath>' +
    `<g clip-path="url(#synthwave-langs-stack-band)">${segments}${line('M24 73H471', ink, 2, 'opacity=".38"')}</g>` +
    panel(24, 119, 447, 83) + legend(langs, 38, 141, 214, 23, 2)
  return frame('langs-stack', 276, 'Linguagens', 'FAIXA 100%', body, 247)
}

// Maiores restos distribuem as 100 células sem perder ou criar pontos percentuais.
function waffle(ctx) {
  const langs = languages(ctx)
  const counts = langs.map(lang => Math.floor(lang.pct))
  const ranking = langs.map((lang, i) => ({ i, rest: lang.pct - counts[i] })).sort((a, b) => b.rest - a.rest)
  ranking.slice(0, 100 - counts.reduce((sum, count) => sum + count, 0)).forEach(({ i }) => { counts[i]++ })
  const cells = langs.flatMap(({ color }, i) => Array(counts[i]).fill(color))
    .map((color, i) => rect(34 + Math.floor(i / 10) * 16, 77 + (9 - i % 10) * 16, 13, 13, color, 2)).join('')
  const body = panel(24, 67, 177, 177) + cells +
    panel(222, 67, 249, 177) + legend(langs, 239, 90, 231, 22) +
    label(239, 231, '1 BLOCO = 1%', { fill: cyan })
  return frame('langs-waffle', 319, 'Linguagens', 'WAFFLE', body)
}

function treemap(ctx) {
  const langs = languages(ctx)
  function split(items, x, y, w, h, vertical) {
    const [item, ...rest] = items
    const ratio = item.pct / items.reduce((sum, lang) => sum + lang.pct, 0)
    const width = vertical ? w * ratio : w
    const height = vertical ? h : h * ratio
    const cell = rect(x, y, width, height, item.color, 0, 'stroke="#211038" stroke-width="2"') +
      (width >= 39 && height >= 26
        ? text(x + (width >= 73 ? 11 : 5), y + (height >= 47 ? 20 : 17), item.name,
          { size: width >= 73 ? 12 : 10, weight: 800, fill: '#211038' })
        : '') +
      (width >= 73 && height >= 47 ? text(x + 11, y + 37, pct(item.pct), { size: 12, fill: '#211038', weight: 700 }) : '')
    return cell + (rest.length ? split(rest, x + (vertical ? width : 0), y + (vertical ? 0 : height),
      vertical ? w - width : w, vertical ? h : h - height, !vertical) : '')
  }
  const body = '<clipPath id="synthwave-langs-treemap-cells"><rect x="24" y="66" width="447" height="137" rx="9"/></clipPath>' +
    `<g clip-path="url(#synthwave-langs-treemap-cells)">${split(langs, 24, 66, 447, 137, true)}</g>` +
    panel(24, 214, 447, 82) + legend(langs, 38, 236, 214, 23, 2)
  return frame('langs-treemap', 371, 'Linguagens', 'TREEMAP', body, 298)
}

module.exports = { 'langs-donut': donut, 'langs-bars': bars, 'langs-stack': stacked, 'langs-waffle': waffle, 'langs-treemap': treemap }
