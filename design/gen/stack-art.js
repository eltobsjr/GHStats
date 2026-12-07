const { GB } = require('./palettes')

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16))
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
}

const greens = [GB.line, GB.panel, GB.bg, GB.bg2].map(color => [color, luminance(color)])

function gameBoyTile(icon) {
  let light = 0
  let count = 0
  for (const key of icon.rows.join('')) {
    if (!icon.pal[key]) continue
    light += luminance(icon.pal[key])
    count++
  }
  return light / count > 0.53 ? GB.line : GB.bg2
}

function iconPixels(icon, x, y, scale, theme) {
  let colors = icon.pal
  if (theme === 'gameboy') {
    colors = Object.fromEntries(Object.entries(colors).map(([key, hex]) => {
      const light = luminance(hex)
      const nearest = greens.reduce((a, b) => Math.abs(a[1] - light) <= Math.abs(b[1] - light) ? a : b)
      return [key, nearest[0]]
    }))
  }
  function fill(key, i, j) {
    const color = colors[key]
    if (!color || theme !== 'papel') return color
    const light = luminance(color)
    // Hachuras diagonais em duas densidades, com tinta sólida nas sombras.
    const edge = !colors[icon.rows[j - 1]?.[i]] || !colors[icon.rows[j + 1]?.[i]]
      || !colors[icon.rows[j][i - 1]] || !colors[icon.rows[j][i + 1]]
    if (edge && light > 0.48) return '#14110f'
    if (light > 0.79 && (i + j) % 4 !== 0) return
    if (light > 0.48 && (i + j) % 2 !== 0) return
    return '#14110f'
  }
  return icon.rows.map((row, j) => {
    const fills = [...row].map((key, i) => fill(key, i, j))
    let result = ''
    for (let i = 0; i < fills.length;) {
      const color = fills[i]
      let end = i + 1
      while (end < fills.length && fills[end] === color) end++
      if (color) result += `<rect x="${x + i * scale}" y="${y + j * scale}" width="${(end - i) * scale}" height="${scale}" fill="${color}"/>`
      i = end
    }
    return result
  }).join('')
}

module.exports = { iconPixels, gameBoyTile }
