const { Px, PAL, S } = require('./pxui')
const FONT = require('./font')
const { ICONS } = require('./icons')
const { GB, ARC } = require('./palettes')
const { iconPixels, gameBoyTile } = require('./stack-art')
const { styles, smoothFrame, smoothTile } = require('./stack-smooth')
const { escape } = require('../../lib/svg')

const WIDTH = 495
const pixelPalettes = { pixel: PAL, gameboy: GB, arcade: ARC }

function stack(items, { theme = 'pixel', title = 'TECH STACK', columns = 8, labels = false } = {}) {
  const isSmooth = Object.hasOwn(styles, theme)
  const pal = Object.hasOwn(pixelPalettes, theme) ? pixelPalettes[theme] : PAL
  const keys = [...new Set((items || []).filter(key => Object.hasOwn(ICONS, key)))]
  const requested = Number(columns)
  const cols = Number.isFinite(requested) ? Math.max(1, Math.min(8, Math.floor(requested))) : 8
  const rows = Math.max(1, Math.ceil(keys.length / cols))
  const heading = String(title ?? '').trim()
  const top = heading ? (isSmooth ? 63 : 60) : 24
  const rowHeight = labels ? 63 : 51
  const height = top + rows * rowHeight + 18
  const px = new Px(WIDTH / S, height / S, pal)
  const ink = isSmooth ? styles[theme].ink : pal.text
  const parts = []

  if (isSmooth) {
    parts.push(smoothFrame(theme, height, heading.slice(0, theme === 'papel' ? 18 : 28)))
  } else if (theme === 'gameboy') {
    px.card('', {})
    px.parts = px.parts.map(part => part.replace('rgba(255,255,255,0.03)', GB.bg2).replace('rgba(255,255,255,0.07)', GB.bg2))
    if (heading) {
      const banner = heading.slice(0, 23).toUpperCase()
      px.panel(6, 5, px.tw(banner, 2) + 12, 12, { fill: GB.bg2, edge: GB.line, hi: GB.line, shine: GB.bg2 })
      px.text(12, 8, banner, GB.text, 2)
    }
  } else {
    px.card(heading.slice(0, 23).toUpperCase(), { accent: pal.gold })
  }

  keys.forEach((key, i) => {
    const icon = ICONS[key]
    const row = Math.floor(i / cols)
    const rowSize = Math.min(cols, keys.length - row * cols)
    const spacing = 57
    const x = Math.round((WIDTH - 42 - (rowSize - 1) * spacing) / (2 * S)) * S + (i % cols) * spacing
    const y = top + row * rowHeight
    if (isSmooth) {
      parts.push(smoothTile(theme, x, y))
    } else {
      const fill = theme === 'gameboy' ? gameBoyTile(icon) : pal.panel
      px.panel(x / S, y / S, 14, 14, { fill, ...(theme === 'gameboy' && { shine: fill }) })
    }
    const art = iconPixels(icon, x + 5, y + 5, 2, theme)
    const labelText = icon.label.toUpperCase()
    const label = labels ? FONT.tsvg(x + 21, y + 45, labelText, ink, 2, 'middle') : ''
    if (labels && theme === 'synthwave') {
      const labelWidth = FONT.twidth(labelText) * 2 + 4
      parts.push(`<rect x="${x + 21 - labelWidth / 2}" y="${y + 44}" width="${labelWidth}" height="12" rx="2" fill="#241049"/>`)
    }
    parts.push(`<g shape-rendering="crispEdges"><title>${escape(icon.name)}</title>${art}${label}</g>`)
  })

  if (keys.length === 0) {
    parts.push(FONT.tsvg(WIDTH / 2, top + 15, 'SEM TECNOLOGIAS', ink, 2, 'middle'))
  }

  if (isSmooth) return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}">${parts.join('')}</svg>`
  px.raw(parts.join(''))
  return px.svg()
}

module.exports = { stack }
