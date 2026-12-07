const { escape } = require('../../../lib/svg')

const ink = '#e8f5e2'
const muted = '#a6c3aa'
const amber = '#f2bd63'
const moss = '#8dc88a'
const edge = '#365a46'
const fmt = (value) => value.toLocaleString('pt-BR')
const pct = (value) => value.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%'

function text(x, y, value, { size = 13, color = ink, weight = 500, align = 'start', caps = false } = {}) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${align}"${caps ? ' letter-spacing="1.25"' : ''}>${escape(value)}</text>`
}

function rect(x, y, w, h, fill, r = 0, stroke = 'none') {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
}
const line = (x, y, x2, y2, stroke = edge) => `<path d="M${x} ${y}L${x2} ${y2}" stroke="${stroke}"/>`
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const label = (x, y, value, align) => text(x, y, value, { size: 10, color: muted, weight: 700, align, caps: true })

function leaf(x, y, scale, angle, fill = moss) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"><path d="M0 0Q7-10 21-3Q13 6 0 0Z" fill="${fill}"/><path d="M0 0Q8-3 17-3" fill="none" stroke="#aac6a0" stroke-opacity=".48" stroke-width=".75"/></g>`
}

function sprig(x, y, scale, flip = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale * flip} ${scale})"><path d="M0 0Q13 0 42-13" stroke="#50735a" fill="none"/>${leaf(7, -1, .75, -68, '#345c47')}${leaf(18, -4, .78, -10, '#416d53')}${leaf(23, -6, .7, -62, '#497455')}${leaf(34, -10, .7, -21, '#567f57')}</g>`
}

function lantern(x, y, id) {
  return `<g transform="translate(${x} ${y})">${dot(0, 0, 30, `url(#${id}-light)`)}<path d="M-3-8a3 3 0 0 1 6 0M-7-5h14l-1 12h-12z" fill="none" stroke="#dea457" stroke-width="1.4"/><path d="M-4-3h8l-1 8h-6z" fill="#ffd486"/><path d="M-8-5H8M-7 8H7" stroke="#dea457" stroke-width="1.5" stroke-linecap="round"/></g>`
}

function frame(key, height, heading, note, body) {
  const id = `floresta-${key}`
  const rim = `M21 1H470Q493 2 494 22V${height - 19}Q492 ${height - 1} 473 ${height - 1}H20Q1 ${height - 2} 1 ${height - 21}V20Q2 2 21 1Z`
  const fireflies = [[423, 19, 1], [439, 38, 1.5], [476, 50, 1.2], [14, height - 35, 1.2], [467, height - 19, 1.3]]
  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="${height}" viewBox="0 0 495 ${height}" role="img" aria-label="${escape(heading)}" font-family="system-ui, 'Segoe UI', Ubuntu, sans-serif">
  <defs>
    <radialGradient id="${id}-ground" cx="91%" cy="0%" r="91%"><stop stop-color="#3c4024"/><stop offset=".52" stop-color="#172d21"/><stop offset="1" stop-color="#0d1a14"/></radialGradient>
    <radialGradient id="${id}-light"><stop stop-color="#ffcd70" stop-opacity=".42"/><stop offset="1" stop-color="#efae53" stop-opacity="0"/></radialGradient>
    <pattern id="${id}-grain" width="29" height="23" patternUnits="userSpaceOnUse"><path d="M2 6h1m9 10h2m12-9h1M5 21h1" stroke="#abc18e" stroke-opacity=".13" stroke-linecap="round"/></pattern>
  </defs>
  <path d="${rim}" fill="url(#${id}-ground)" stroke="${edge}"/><path d="${rim}" fill="url(#${id}-grain)"/>
  <path d="M13 25Q11 11 30 10H97M397 ${height - 10}H466Q484 ${height - 10} 484 ${height - 25}" fill="none" stroke="#64886b" stroke-opacity=".45"/>
  ${sprig(13, height - 8, .84)}${sprig(482, height - 7, .95, -1)}
  ${fireflies.map(([x, y, r]) => dot(x, y, r * 4, `url(#${id}-light)`) + dot(x, y, r, amber)).join('')}
  ${lantern(460, 28, id)}${text(25, 36, heading, { size: 23, weight: 750 })}${note ? text(420, 34, note, { size: 11, color: amber, align: 'end', weight: 650 }) : ''}
  ${line(25, 49, 470, 49)}${body(id)}</svg>`
}

function panel(x, y, w, h, stroke = edge, fill = '#13271e') {
  return `<path d="M${x + 11} ${y}h${w - 24}q13 0 13 12v${h - 23}q0 11-12 11h-${w - 25}q-13 0-13-12v-${h - 23}q0-11 11-11z" fill="${fill}" stroke="${stroke}"/>`
}

function bar(x, y, w, h, fraction, color) {
  const fill = w * Math.max(0, Math.min(1, fraction))
  return rect(x, y, w, h, '#0a1710', h / 2, '#2b4938') +
    (fill > 0 ? rect(x, y, fill, h, color, Math.min(fill, h) / 2) : '')
}

module.exports = { ink, muted, amber, moss, edge, fmt, pct, text, rect, line, dot, label, leaf, sprig, frame, panel, bar }
