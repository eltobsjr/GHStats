const { Px, PAL, shade } = require('../pxui')
const { GB, ARC } = require('../palettes')
const { P, hex } = require('../lib')

const greens = [GB.line, GB.panel, GB.bg, GB.bg2]
const rgb = color => {
  const hexCode = color.length === 4 ? [...color.slice(1)].map(c => c.repeat(2)).join('') : color.slice(1)
  const value = parseInt(hexCode, 16)
  return [value >> 16, value >> 8 & 255, value & 255]
}
const luminance = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
const lcdIndex = (light, bias = 0) => Math.min(3, Math.floor(Math.max(0, light + bias) * 4))
const lcdPaint = color => greens.includes(color) ? color : greens[lcdIndex(luminance(...rgb(color)))]
const lcdPixels = greens.map(hex)
const sheets = new Map()

function recolorPng(uri, transform) {
  const cacheKey = transform.name + uri
  if (sheets.has(cacheKey)) return sheets.get(cacheKey)
  const buf = P.unpng(Buffer.from(uri.split(',')[1], 'base64'))
  for (let y = 0; y < buf.h; y++) {
    for (let x = 0; x < buf.w; x++) {
      const index = y * buf.w + x
      const pixel = buf.px[index]
      if (pixel >>> 24) buf.px[index] = transform(pixel & 255, pixel >> 8 & 255, pixel >> 16 & 255, x, y)
    }
  }
  const result = 'data:image/png;base64,' + P.png(buf).toString('base64')
  sheets.set(cacheKey, result)
  return result
}

function lcdSprite(r, g, b, x, y) {
  const light = luminance(r, g, b)
  return lcdPixels[lcdIndex(light, (P.bt(x, y) - 0.5) * 0.08)]
}

const arcadeRamp = [ARC.line, ARC.panel, ARC.edgeD, ARC.red, ARC.cyan, ARC.green, ARC.gold, ARC.pink, ARC.text]
const arcadePixels = arcadeRamp.map(hex)

function arcadeSprite(r, g, b) {
  const light = luminance(r, g, b)
  if (light < 0.055) return arcadePixels[0]
  if (light < 0.13) return arcadePixels[1]
  if (light < 0.23) return arcadePixels[2]
  if (light > 0.88) return arcadePixels[8]
  if (r > b * 1.3 && g > b * 1.3) return arcadePixels[light > 0.55 ? 6 : 3]
  if (g > r * 1.18 && g > b * 1.18) return arcadePixels[5]
  return arcadePixels[r > g * 1.2 ? 7 : 4]
}

const arcadePaint = color => {
  if (Object.values(ARC).includes(color)) return color
  const pixel = arcadeSprite(...rgb(color))
  return arcadeRamp[arcadePixels.indexOf(pixel)]
}

const lcdUi = new Map([
  [PAL.bg, GB.bg2], [PAL.bg2, GB.bg2], [PAL.panel, GB.bg], [PAL.line, GB.line],
  [PAL.text, GB.line], [PAL.sub, GB.line], [PAL.dim, GB.panel],
  [PAL.edge, GB.line], [PAL.edgeL, GB.panel], [PAL.edgeD, GB.panel],
  ...['gold', 'green', 'red', 'cyan', 'pink', 'orange', 'purple'].map(key => [PAL[key], GB.line]),
])

const lcdDetails = {
  activity: { '#252b66': GB.bg, '#1d3f7a': GB.panel, '#fff': GB.line },
  owl: { '#cdb7ff': GB.line },
  mood: {
    '#0a0d26': GB.bg, '#161a44': GB.bg, '#4be08a': GB.line, '#ff9a3c': GB.line,
    '#a98bff': GB.line, '#4fe3ff': GB.line, '#ff5d73': GB.line, '#ffd24a': GB.line,
    '#f2c7a0': GB.bg2, '#d99a76': GB.bg,
  },
  dna: { '#e8ecff': GB.line, '#6a73b8': GB.panel },
  graveyard: {
    '#b7c0ff': GB.line, '#0b0e2b': GB.line, '#10143b': GB.line, '#171c4f': GB.panel,
    '#16233a': GB.line, '#24405f': GB.panel, '#1b2c33': GB.panel, '#2e5a45': GB.bg,
    '#ff7ad9': GB.bg2, '#4be08a': GB.bg, '#f2f4ff': GB.bg2, '#e8ecff': GB.bg2,
    '#2a1c26': GB.line, '#eae3c8': GB.bg2, '#cfc6a2': GB.bg,
  },
}

const arcadeDetails = {
  mood: { '#f2c7a0': ARC.gold, '#d99a76': ARC.orange, '#5b3b2b': ARC.edgeD },
}

const arcadeUi = new Map(Object.entries(PAL).map(([key, value]) => [value, ARC[key]]))
arcadeUi.set(PAL.dim, ARC.sub)

const rect = (x, y, w, h, fill) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"/>'
const standardBackground = (height, palette = PAL) => {
  const px = new Px(165, height / 3, palette)
  px.card('')
  return px.parts.join('')
}

function bezel(theme, height) {
  if (theme === 'gameboy') {
    return rect(0, 0, 495, height, GB.line) +
      rect(3, 3, 489, height - 6, GB.bg) +
      rect(9, 9, 477, height - 18, GB.panel) +
      rect(12, 12, 471, height - 24, GB.bg2) +
      rect(18, height - 9, 45, 3, GB.panel) + rect(66, height - 9, 18, 3, GB.panel) +
      rect(411, height - 9, 63, 3, GB.panel)
  }
  return rect(0, 0, 495, height, ARC.line) +
    rect(3, 3, 489, height - 6, ARC.red) +
    rect(6, 6, 483, height - 12, ARC.edgeD) +
    rect(9, 9, 477, height - 18, ARC.bg) +
    rect(18, 3, 60, 3, ARC.gold) + rect(417, 3, 60, 3, ARC.gold) +
    rect(18, height - 6, 30, 3, ARC.cyan) + rect(51, height - 6, 18, 3, ARC.pink) +
    rect(426, height - 6, 18, 3, ARC.pink) + rect(447, height - 6, 30, 3, ARC.cyan)
}

const lcdTextures = [
  [GB.line, GB.line, ''], [GB.panel, GB.panel, ''], [GB.bg, GB.bg, ''],
  [GB.bg2, GB.line, 'M0 0h3v3H0zM3 3h3v3H3z'],
  [GB.bg2, GB.line, 'M0 0h3v6H0z'],
  [GB.line, GB.bg, 'M0 0h6v3H0z'],
  [GB.bg2, GB.panel, 'M0 0h3v3H0z'],
]

function textureDefs(id) {
  return '<defs>' + lcdTextures.map(([base, ink, path], i) =>
    '<pattern id="' + id + '-tone-' + i + '" width="6" height="6" patternUnits="userSpaceOnUse">' +
    rect(0, 0, 6, 6, base) + (path ? '<path d="' + path + '" fill="' + ink + '"/>' : '') + '</pattern>'
  ).join('') + '</defs>'
}

const arcadeCategories = [ARC.cyan, ARC.gold, ARC.green, ARC.pink, ARC.red, ARC.text, ARC.orange]

function decorate(source, theme, key, categoryColors = []) {
  if (theme === 'pixel') return source
  const split = source.indexOf('>') + 1
  const head = source.slice(0, split)
  const height = Number(head.match(/height="([\d.]+)"/)[1])
  let content = source.slice(split, -6)
  let background = standardBackground(height, key === 'stack' ? (theme === 'gameboy' ? GB : ARC) : PAL)
  if (key === 'stack' && theme === 'gameboy') {
    background = background.replaceAll('rgba(255,255,255,0.03)', GB.bg2).replaceAll('rgba(255,255,255,0.07)', GB.bg2)
  }
  const hasStandardFrame = content.startsWith(background)
  if (hasStandardFrame) content = content.slice(background.length)
  const id = 'pixel-' + theme + '-' + key
  const gameboy = theme === 'gameboy'
  const categories = new Map()
  const heatScale = key === 'heatmap' || key === 'hours'
  const lcdOrder = heatScale ? [2, 6, 1, 5, 0] : [1, 0, 4, 3, 5, 6, 2]
  const cabinetColors = heatScale ? [ARC.panel, ARC.edgeD, ARC.red, ARC.pink, ARC.gold] : arcadeCategories
  categoryColors.forEach((color, index) => {
    for (const tone of [color, shade(color, -0.32), shade(color, -0.35)]) {
      categories.set(tone.toLowerCase(), gameboy ? 'url(#' + id + '-tone-' + lcdOrder[index] + ')' : cabinetColors[index])
    }
  })
  if (gameboy) {
    // Preserva o contorno dos algarismos e separa o trilho dos blocos acesos.
    if (key === 'langs-treemap') content = content.replace(/<path d="[^"]+" fill="#101020"\/>/g, '')
    content = content.replace(/<path d="[^"]+" fill="#0a0c22"\/>/g, '')
    content = content.replace(/(<rect x="[^"]+" y="[^"]+" width=")([\d.]+)(" height=")([\d.]+)(" fill=")#0a0c22("\/>)/g,
      (element, start, width, middle, height, paint, end) =>
        Number(width) >= 60 && Number(height) >= 12 && Number(height) <= 24
          ? start + width + middle + height + paint + GB.bg + end
          : element)
  }
  const colors = gameboy ? lcdUi : arcadeUi
  const details = (gameboy ? lcdDetails : arcadeDetails)[key]
  content = content.replace(/fill="(#[\da-f]{3,8}|rgba\([^"]+\))"/gi, (attribute, raw, offset, svg) => {
    if (raw.startsWith('rgba')) {
      if (!gameboy) return attribute
      const [r, , , alpha] = raw.slice(5, -1).split(',').map(Number)
      if (alpha < 0.5) return 'fill="none"'
      return 'fill="' + (r < 128 ? GB.line : GB.bg2) + '"'
    }
    const color = raw.toLowerCase().slice(0, 7)
    const isPath = svg.lastIndexOf('<path', offset) === svg.lastIndexOf('<', offset)
    const paint = (!isPath && categories.get(color)) || details?.[color] || colors.get(color) || (gameboy ? lcdPaint(color) : arcadePaint(color))
    return 'fill="' + paint + '"'
  })
  if (gameboy) {
    return head + (categoryColors.length ? textureDefs(id) : '') + (hasStandardFrame ? bezel(theme, height) : '') + content + '</svg>'
  }
  const scans = '<defs><pattern id="' + id + '-scan" width="3" height="6" patternUnits="userSpaceOnUse">' +
    rect(0, 0, 3, 1, ARC.line) + '</pattern></defs><rect x="9" y="9" width="477" height="' +
    (height - 18) + '" fill="url(#' + id + '-scan)" opacity=".19"/>'
  return head + bezel(theme, height) + content + scans + '</svg>'
}

function extend(source, oldHeight, newHeight) {
  return source.replace('height="' + oldHeight + '" viewBox="0 0 495 ' + oldHeight + '"',
    'height="' + newHeight + '" viewBox="0 0 495 ' + newHeight + '"')
    .replace(standardBackground(oldHeight), standardBackground(newHeight))
}

module.exports = { decorate, extend, recolorPng, lcdSprite, arcadeSprite }
