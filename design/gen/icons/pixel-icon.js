// Centraliza os mapas desenhados à mão. Ponto indica transparência.
function pixelIcon(name, colors, drawing, label = name) {
  const pal = Object.fromEntries(colors.split(' ').map((color, i) => [String.fromCharCode(97 + i), '#' + color]))
  const art = drawing.trim().split(/\s+/)
  const width = Math.max(...art.map(row => row.length))
  if (width > 16 || art.length > 16) throw new Error('Ícone fora da grade: ' + name)
  const left = '.'.repeat(Math.floor((16 - width) / 2))
  const top = Math.floor((16 - art.length) / 2)
  const rows = Array.from({ length: 16 }, (_, y) => (left + (art[y - top] || '')).padEnd(16, '.'))
  return { name, label, color: pal.a, rows, pal }
}
module.exports = pixelIcon
