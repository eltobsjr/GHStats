const { escape: xml } = require('../../../lib/svg')

const ink = '#3a2618'
const muted = '#6c513c'
const cream = '#fbf3e2'
const paper = '#f2e3c8'
const amber = '#aa571f'
const teal = '#285f57'
const seam = '#c6a575'
const serif = "Georgia,'Palatino Linotype','Liberation Serif',serif"
const mono = "'Courier New',monospace"

const rect = (x, y, w, h, fill, r = 0, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const path = (d, stroke, fill = 'none', extra = '') =>
  `<path d="${d}" stroke="${stroke}" fill="${fill}" ${extra}/>`
const text = (x, y, value, { size = 15, color = ink, anchor = 'start', attrs = '' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}" ${attrs}>${xml(String(value))}</text>`
const label = (x, y, value, anchor = 'start', color = muted, size = 11) =>
  text(x, y, value, { size, color, anchor, attrs: `font-family="${mono}" font-weight="700"` })
const tile = (x, y, w, h, thread = seam) =>
  rect(x, y, w, h, cream, 6, `stroke="${seam}"`) +
  rect(x + 4, y + 4, w - 8, h - 8, 'none', 4, `stroke="${thread}" stroke-dasharray="4 3"`)
function bar(x, y, w, h, ratio, color = teal) {
  const fill = w * Math.max(0, Math.min(1, ratio || 0))
  return rect(x, y, w, h, '#e4d2b5', h / 2) + rect(x, y, fill, h, color, h / 2, '') +
    (fill > 10 ? path(`M${x + 4} ${y + h / 2}h${fill - 8}`, cream, 'none', 'opacity=".65" stroke-dasharray="2 3"') : '')
}
function frame(key, title, note, h, body) {
  const id = 'oficina-' + key
  const wood = Array.from({ length: Math.ceil(h / 24) }, (_, i) => {
    const y = i * 24, x = (i * 83) % 360
    return rect(0, y, 495, 23, i % 2 ? '#302017' : '#39271c') +
      path(`M${x} ${y + 5}q44 5 105 0m-88 10q32 -4 94 0`, '#65452e', 'none', 'opacity=".55"')
  }).join('')
  const pins = [25, 470].flatMap(x => [25, h - 25].map(y => dot(x, y, 3, '#9b774e') + dot(x - .6, y - .7, 1, '#e7c998'))).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="495" height="${h}" viewBox="0 0 495 ${h}" role="img" aria-label="${xml(title)}" font-family="${serif}">
  <defs><pattern id="${id}-fibra" width="19" height="13" patternUnits="userSpaceOnUse"><path d="M1 4l3 1m7 4h2m3-8 2 1" stroke="#895731" stroke-width=".6" opacity=".2"/></pattern></defs>
  ${rect(0, 0, 495, h, '#231810')}${wood}${rect(11, 13, 475, h - 22, '#20140e', 10)}
  ${rect(10, 10, 475, h - 20, paper, 10)}${rect(10, 10, 475, h - 20, `url(#${id}-fibra)`, 10)}
  ${rect(16, 16, 463, h - 32, 'none', 7, `stroke="${seam}" stroke-width="1.4" stroke-dasharray="6 4"`)}${pins}
  ${text(36, 47, title, { size: 24, attrs: 'font-weight="700" font-style="italic"' })}${label(459, 45, note, 'end')}
  ${path('M36 56H459', seam)}${rect(36, 54.5, 76, 3, amber, 1.5)}
  ${body}</svg>`
}

module.exports = { xml, ink, muted, cream, paper, amber, teal, seam, serif, mono, rect, dot, path, text, label, tile, bar, frame }
