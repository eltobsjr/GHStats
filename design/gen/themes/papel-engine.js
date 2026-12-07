const { escape } = require('../../../lib/svg')

const paper = '#f4f0e6'
const ink = '#14110f'
const red = '#a92c25'
const muted = '#61594e'
const rule = '#aaa08f'
const font = "Georgia,'Times New Roman',serif"
const mono = "'Courier New',monospace"

function type(x, y, value, { size = 15, fill = ink, anchor = 'start', weight = 400, family = font, spacing = 0 } = {}) {
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="${family}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${spacing}">${escape(value)}</text>`
}

const small = (x, y, value, anchor = 'start', fill = muted) =>
  type(x, y, value, { size: 12, anchor, fill, family: mono, weight: 700 })
const rect = (x, y, w, h, fill, stroke = 'none', sw = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const path = (d, stroke, width = 1, fill = 'none') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const circle = (x, y, r, fill, stroke = 'none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`
const tile = (x, y, w, h, fill = 'none') =>
  rect(x, y, w, h, fill, ink, 1.4) + rect(x + 3, y + 3, w - 6, h - 6, 'none', rule, .65)
const bar = (x, y, w, h, fraction, color = red) =>
  rect(x, y, w, h, '#dfd7c8') + rect(x, y, w * Math.max(0, Math.min(1, fraction)), h, color)

function issue(key, height, title, stamp, contents, definitions = '') {
  const grain = `papel-${key}-grain`
  const stampWidth = Math.max(56, stamp.length * 7.3 + 14)
  const heading = type(28, 43, title, { size: 28, weight: 700 })
  const seal = stamp ? `<g transform="rotate(-6 424 33)">${rect(467 - stampWidth, 22, stampWidth, 22, 'none', red, 1.6)}${small(467 - stampWidth / 2, 37, stamp, 'middle', red)}</g>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="${height}" viewBox="0 0 495 ${height}" role="img" aria-label="${escape(title)}">
    <defs><pattern id="${grain}" width="21" height="17" patternUnits="userSpaceOnUse"><path d="M2 3h1m10 4h1m4 8h1M5 13h2" stroke="#74604a" stroke-opacity=".19" stroke-width=".65"/></pattern>${definitions}</defs>
    ${rect(0, 0, 495, height, paper)}${rect(0, 0, 495, height, `url(#${grain})`)}
    ${rect(8, 8, 479, height - 16, 'none', ink, 2.5)}${rect(13, 13, 469, height - 26, 'none', ink, .8)}
    ${heading}${seal}${path('M28 53H467', ink, 2)}${path('M28 57H467', ink, .65)}
    ${contents}</svg>
  `
}

const fmt = value => value.toLocaleString('en-US')
const percent = (value, digits = 0) => value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits }) + '%'

module.exports = { paper, ink, red, muted, rule, font, mono, type, small, rect, path, circle, tile, bar, issue, fmt, percent }
