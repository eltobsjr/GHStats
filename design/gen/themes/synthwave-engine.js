const { escape } = require('../../../lib/svg')

const W = 495
const ink = '#fff6ff'
const muted = '#e2c8f5'
const pink = '#ff83b8'
const peach = '#ffbe73'
const cyan = '#83eff8'
const lavender = '#c7a3ff'
const font = 'Trebuchet MS, system-ui, sans-serif'
const number = new Intl.NumberFormat('pt-BR')
const fmt = value => number.format(value)
const pct = value => fmt(value) + '%'

function text(x, y, value, { size = 13, fill = ink, anchor = 'start', weight = 500, italic = false, spacing = 0 } = {}) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" letter-spacing="${spacing}"${italic ? ' font-style="italic"' : ''}>${escape(String(value))}</text>`
}

const label = (x, y, value, opts = {}) => text(x, y, value, { size: 10, fill: muted, weight: 700, spacing: 1.1, ...opts })
const rect = (x, y, w, h, fill, r = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
const line = (d, color, width = 1, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`
const panel = (x, y, w, h, edge = '#72488d') => rect(x, y, w, h, '#211038', 9, `stroke="${edge}" fill-opacity=".94"`)
const bar = (x, y, w, h, ratio, color) => {
  const fill = w * Math.min(1, Math.max(0, ratio))
  return rect(x, y, w, h, '#432557', h / 2) +
    (fill ? rect(x, y, fill, h, color, Math.min(h / 2, fill / 2)) : '')
}

function landscape(id, h, sunX = 378) {
  const horizon = h - 27
  const grid = Array.from({ length: 17 }, (_, i) => {
    const k = i - 8
    return line(`M${sunX + k * 32} ${horizon}L${sunX + k * 71} ${h}`, '#c968c9')
  }).join('') + [4, 10, 19].map(y => line(`M0 ${horizon + y}H495`, '#c968c9')).join('')
  return `<defs>
    <linearGradient id="${id}-sky" x2="0" y2="100%"><stop stop-color="#170a33"/><stop offset=".55" stop-color="#351258"/><stop offset=".91" stop-color="#a03c83"/></linearGradient>
    <linearGradient id="${id}-sun" x2="0" y2="100%"><stop stop-color="#ffd77c"/><stop offset="1" stop-color="#fa528f"/></linearGradient>
    <linearGradient id="${id}-edge" x2="100%" y2="100%"><stop stop-color="#8655b6"/><stop offset=".55" stop-color="#45285d"/><stop offset="1" stop-color="#ad4f99"/></linearGradient>
    <radialGradient id="${id}-halo"><stop stop-color="#ff8e8f" stop-opacity=".47"/><stop offset="1" stop-color="#ff7594" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}-clip"><rect width="495" height="${h}" rx="16"/></clipPath>
    <mask id="${id}-stripes" maskUnits="userSpaceOnUse" x="0" y="0" width="495" height="${h}">
      ${rect(0, 0, W, h, 'white')}${[0, 1, 2, 3, 4].map(i => rect(sunX - 54, horizon - 26 + i * 6, 108, 1.4 + i * .65, 'black')).join('')}
    </mask>
  </defs>
  <g clip-path="url(#${id}-clip)">
    ${rect(0, 0, W, h, `url(#${id}-sky)`)}
    ${dot(sunX, horizon - 8, 101, `url(#${id}-halo)`)}
    <g mask="url(#${id}-stripes)">${dot(sunX, horizon, 51, `url(#${id}-sun)`)}</g>
    ${rect(0, horizon, W, h - horizon, '#20103e')}
    <g opacity=".33">${grid}</g>
    ${line(`M0 ${horizon}H495`, '#f28ac1', 1, 'opacity=".62"')}
  </g>${rect(.5, .5, W - 1, h - 1, 'none', 16, `stroke="url(#${id}-edge)"`)}`
}

function frame(key, h, title, subtitle, body, sunX) {
  const id = 'synthwave-' + key
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="495" height="${h}" viewBox="0 0 495 ${h}" role="img" aria-label="${escape(title)}">
    ${landscape(id, h, sunX)}
    <g font-family="${font}">
      ${text(24, 36, title, { size: 22, weight: 800, italic: true })}
      ${label(471, 34, subtitle, { anchor: 'end', fill: cyan })}
      ${line('M24 48H471', '#d78ee9', 1, 'opacity=".3"')}
      ${line('M24 48h28', pink, 2)}
      ${body}
    </g>
  </svg>`
}

module.exports = { ink, muted, pink, peach, cyan, lavender, font, fmt, pct, text, label, rect, dot, line, panel, bar, frame }
