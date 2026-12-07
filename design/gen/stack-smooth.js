const { THEMES } = require('./themes_smooth')
const { escape: escapeXml } = require('../../lib/svg')

const styles = {
  cyberpunk: { ink: '#eafcff', fill: '#0f0a24', edge: '#19f3ff', font: 'Arial Narrow,sans-serif', x: 22 },
  oficina: { ink: '#3a2618', fill: '#fbf3e2', edge: '#c9a877', font: 'Georgia,serif', x: 36 },
  synthwave: { ink: '#fff6ff', fill: '#241049', edge: '#ffb84a', font: 'Trebuchet MS,sans-serif', x: 24 },
  floresta: { ink: '#c9e8c0', fill: '#13271e', edge: '#7ec27e', font: 'Segoe UI,sans-serif', x: 24 },
  papel: { ink: '#14110f', fill: '#f4f0e6', edge: '#14110f', font: 'Georgia,serif', x: 28 },
}

// As prévias existentes colocam a moldura antes do primeiro texto, em 495 × 205.
// Reaproveita o desenho original e ajusta sua altura à grade.
function smoothFrame(theme, height, title) {
  const { ink, font, x } = styles[theme]
  const source = THEMES[theme].render()
  const background = source.slice(source.indexOf('>') + 1, source.indexOf('<text '))
  const frame = `<svg width="495" height="${height}" viewBox="0 0 495 205" preserveAspectRatio="none">${background}</svg>`
  if (!title) return frame

  const heading = (color, dx = 0) => `<text x="${theme === 'papel' ? 247 : x + dx}" y="38" font-family="${font}" font-size="21" font-weight="800" fill="${color}"${theme === 'papel' ? ' text-anchor="middle" letter-spacing="2"' : ''}>${theme === 'cyberpunk' ? '// ' : ''}${escapeXml(title)}</text>`
  const details = {
    cyberpunk: heading('#19f3ff', -2) + heading('#ff2bd6', 2),
    oficina: '<rect x="36" y="45" width="150" height="3" rx="1.5" fill="#d9732b"/>',
    papel: '<path d="M28 46H467M28 50H467" stroke="#14110f"/><g transform="rotate(-8 423 32)" fill="#c8352b"><rect x="397" y="22" width="58" height="20" fill="none" stroke="#c8352b" stroke-width="2"/><text x="426" y="36" text-anchor="middle" font-family="monospace" font-size="11" font-weight="700">EDIÇÃO</text></g>',
  }
  return frame + (details[theme] || '') + heading(ink)
}

function smoothTile(theme, x, y) {
  const { fill, edge } = styles[theme]
  if (theme === 'cyberpunk') {
    return `<path d="M${x + 6} ${y}h36v36l-6 6h-36v-36z" fill="${fill}" stroke="${edge}"/><path d="M${x + 6} ${y + 39}h14" stroke="${edge}"/>`
  }
  const radius = theme === 'papel' ? 0 : 6
  const outer = `<rect x="${x}" y="${y}" width="42" height="42" rx="${radius}" fill="${fill}" stroke="${edge}"/>`
  if (theme === 'oficina' || theme === 'papel') {
    const stitch = theme === 'oficina' ? ' rx="4" stroke-dasharray="4 3"' : ''
    return outer + `<rect x="${x + 3}" y="${y + 3}" width="36" height="36"${stitch} fill="none" stroke="${edge}" stroke-width=".7"/>`
  }
  return outer
}

module.exports = { styles, smoothFrame, smoothTile }
