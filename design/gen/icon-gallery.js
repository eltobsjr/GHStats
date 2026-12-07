const { escape } = require('../../lib/svg')
const { ICONS } = require('./icons')
const { iconPixels, gameBoyTile } = require('./stack-art')

const categories = [
  ['Linguagens', require('./icons/langs'), require('./icons/ext-langs')],
  ['Frameworks e bibliotecas', require('./icons/frameworks'), require('./icons/ext-frameworks')],
  ['Dados e infraestrutura', require('./icons/infra'), require('./icons/ext-infra')],
  ['Hardware e ferramentas', require('./icons/tools'), require('./icons/ext-tools')],
]

function iconGallery(theme) {
  const seen = new Set()
  return categories.map(([title, base, extension]) => {
    const keys = [...new Set([...Object.keys(base), ...Object.keys(extension)])]
      .filter(key => !seen.has(key))
      .sort((a, b) => ICONS[a].name.localeCompare(ICONS[b].name, 'pt-BR'))
    const figures = keys.map(key => {
      seen.add(key)
      const icon = ICONS[key]
      const tile = theme === 'gameboy' ? ` style="--tile:${gameBoyTile(icon)}"` : ''
      return `<figure data-icon="${escape(key)}"><svg${tile} width="96" height="96" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${iconPixels(icon, 0, 0, 1, theme)}</svg><figcaption>${escape(icon.name)}</figcaption></figure>`
    }).join('')
    return `<h3>${title} · ${keys.length}</h3><div class="icon-grid">${figures}</div>`
  }).join('')
}

const iconGalleryCss = `
.icon-gallery{scroll-margin-top:140px}
.icon-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px}
.icon-grid figure{margin:0;padding:6px;display:grid;justify-items:center;align-content:start;gap:4px;text-align:center;background:var(--icon-bg,#1b2158);color:var(--icon-ink,#f2f4ff);border:1px solid var(--icon-edge,transparent)}
.icon-grid svg{display:block;width:100%;max-width:96px;height:auto;background:var(--tile,transparent)}
.icon-grid figcaption{font-size:12px;overflow-wrap:anywhere}
`

module.exports = { iconGallery, iconGalleryCss, iconCount: Object.keys(ICONS).length }
