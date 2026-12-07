// Renderizador único dos cards (desenho 16-bit e temas), usado por todos os endpoints de api/.
// Os módulos de tema (design/gen/themes/<id>.js) são carregados com require estático para o empacotamento da Vercel enxergá-los.
const modules = {
  pixel: () => require('../design/gen/themes/pixel'),
  gameboy: () => require('../design/gen/themes/gameboy'),
  arcade: () => require('../design/gen/themes/arcade'),
  cyberpunk: () => require('../design/gen/themes/cyberpunk'),
  oficina: () => require('../design/gen/themes/oficina'),
  synthwave: () => require('../design/gen/themes/synthwave'),
  floresta: () => require('../design/gen/themes/floresta'),
  papel: () => require('../design/gen/themes/papel'),
}
const THEME_IDS = Object.keys(modules)

// Nomes antigos (dark, light...) continuam aceitos: caem no 16-bit, para nenhum README existente quebrar.
function themeId(name) {
  const id = String(name || '').toLowerCase()
  return Object.hasOwn(modules, id) ? id : 'pixel'
}

function render(key, model, themeName) {
  const ctx = require('../design/gen/themes/context')
  ctx.cssRules.length = 0
  const c = Object.create(ctx)
  c.M = { ...ctx.M, ...model.M }
  if (model.team) c.team = model.team.map(p => ({ ...p, char: ctx.chars[p.cls] }))
  const pick = id => (modules[id]().cards(c).find(card => card.key === key) || {}).html
  const id = themeId(themeName)
  const html = pick(id)
  // cards que o tema entrega só como HTML (ex.: ficha do Synthwave) caem no 16-bit, que é sempre SVG puro
  if (html && html.startsWith('<svg')) return html
  const fallback = id === 'pixel' ? null : pick('pixel')
  return fallback && fallback.startsWith('<svg') ? fallback : null
}

module.exports = { render, themeId, THEME_IDS }
