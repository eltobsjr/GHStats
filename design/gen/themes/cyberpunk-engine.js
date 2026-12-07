const { escape } = require('../../../lib/svg')

const C = {
  ink: '#eafcff', sub: '#b7afd6', cyan: '#19f3ff', pink: '#ff2bd6',
  yellow: '#f8f32b', violet: '#a992ff', line: '#39285c', panel: '#100c22',
}

function label(x, y, value, { size = 12, color = C.ink, align = 'start', weight = 500, mono = true } = {}) {
  const font = mono ? 'DejaVu Sans Mono, Courier New, monospace' : 'Arial, Helvetica, sans-serif'
  return `<text x="${x}" y="${y}" fill="${color}" text-anchor="${align}" font-family="${font}" font-size="${size}" font-weight="${weight}">${escape(String(value))}</text>`
}

const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const path = (d, stroke, fill = 'none', width = 1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const cut = (x, y, w, h, n) => `M${x + n} ${y}h${w - n}v${h - n}l-${n} ${n}h-${w - n}v-${h - n}z`
const tile = (x, y, w, h, stroke = C.line) => path(cut(x, y, w, h, 8), stroke, C.panel)
const caption = (x, y, value, align = 'start') => label(x, y, value, { size: 11, color: C.sub, align })

function meter(x, y, w, h, ratio, color) {
  const filled = w * Math.max(0, Math.min(1, ratio))
  const ticks = Array.from({ length: Math.floor(w / 9) }, (_, i) => rect(x + (i + 1) * 9 - 1, y, 1, h, '#07060f')).join('')
  return rect(x, y, w, h, C.line) + rect(x, y, filled, h, color) + ticks
}

function frame(key, h, heading, right, body, accent = C.cyan) {
  const id = 'cyberpunk-' + key
  const outline = `M1 1H473L494 22V${h - 1}H22L1 ${h - 22}Z`
  const title = '// ' + heading
  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="${h}" viewBox="0 0 495 ${h}" role="img" aria-label="${escape(heading)}">
    <defs>
      <clipPath id="${id}-clip"><path d="${outline}"/></clipPath>
      <pattern id="${id}-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#ff2bd6" stroke-opacity=".19"/></pattern>
      <pattern id="${id}-scan" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 .5H4" stroke="#030209" stroke-opacity=".26"/></pattern>
      <linearGradient id="${id}-edge" x2="100%" y2="100%"><stop stop-color="#ff2bd6"/><stop offset="1" stop-color="#19f3ff"/></linearGradient>
    </defs>
    <g clip-path="url(#${id}-clip)">
      ${rect(0, 0, 495, h, '#07060f')}${rect(0, 0, 495, h, `url(#${id}-grid)`)}
      ${path('M21 47H462l12-12', C.line)}${path('M21 47h60', accent, 'none', 2)}
      ${path(`M${495 - 58} ${h - 8}h44v-11M13 13h22`, accent)}
      ${label(20, 32, title, { size: 21, color: C.cyan, weight: 800, mono: false })}
      ${label(24, 33, title, { size: 21, color: C.pink, weight: 800, mono: false })}
      ${label(22, 32, title, { size: 21, weight: 800, mono: false })}
      ${label(470, 30, right, { size: 11, color: C.yellow, align: 'end' })}
      ${body}${rect(0, 0, 495, h, `url(#${id}-scan)`)}
    </g>
    ${path(outline, `url(#${id}-edge)`, 'none', 2)}
  </svg>`
}

module.exports = { C, label, caption, rect, path, tile, meter, frame }
