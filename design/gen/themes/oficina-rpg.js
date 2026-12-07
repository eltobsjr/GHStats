const { AXES } = require('../../../lib/party')
const { cream, muted, amber, teal, seam, rect, dot, path, text, label, tile, bar, frame } = require('./oficina-engine')

const progress = (level, xp) => (xp - level ** 2 * 100) / ((2 * level + 1) * 100)

function profile(hero, character) {
  const { level, xp, lang, stats } = hero
  const cx = 322, cy = 172, radius = 64
  const axes = AXES.map((axis, i) => {
    const angle = i * Math.PI / 3 - Math.PI / 2
    return { ...axis, dx: Math.cos(angle), dy: Math.sin(angle) }
  })
  const point = ({ dx, dy }, ratio = 1) => [cx + dx * radius * ratio, cy + dy * radius * ratio]
  const polygon = (points, fill, stroke, attrs = '') =>
    `<polygon points="${points.map(p => p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" ${attrs}/>`
  const vertices = axes.map(a => point(a, stats.norm[a.key]))
  const chart = polygon(axes.map(a => point(a)), cream, seam) +
    [1 / 3, 2 / 3].map(k => polygon(axes.map(a => point(a, k)), 'none', seam, 'stroke-dasharray="3 3"')).join('') +
    axes.map(a => path(`M${cx} ${cy}L${point(a).join(' ')}`, seam)).join('') +
    polygon(vertices, '#8bb1a1', teal, 'fill-opacity=".7" stroke-width="2"') +
    vertices.map(([x, y]) => dot(x, y, 3.5, cream) + dot(x, y, 2.4, teal)).join('')
  const labels = axes.map((axis, i) => {
    const [x, y] = point(axis)
    const vertical = i % 3 === 0
    const lx = vertical ? x : x + Math.sign(axis.dx) * 14
    const ly = vertical ? y + (i === 0 ? -23 : 18) : y - 3
    const anchor = vertical ? 'middle' : axis.dx > 0 ? 'start' : 'end'
    return `<g><title>${axis.long}: ${stats.values[axis.key]}</title>` +
      label(lx, ly, axis.label, anchor, amber) +
      text(lx, ly + 15, stats.values[axis.key], { anchor, size: 15, attrs: 'font-weight="700"' }) + '</g>'
  }).join('')
  const ratio = progress(level, xp)
  const portrait = tile(36, 71, 162, 204, teal) + rect(56, 82, 122, 114, '#e5d1ad', 5) +
    `<image class="oficina-portrait" xlink:href="${character.portrait}" x="65" y="91" width="104" height="96" style="image-rendering:pixelated"/>` +
    text(117, 216, lang, { size: 17, anchor: 'middle' }) +
    label(52, 239, 'LV ' + level, 'start', teal) + label(182, 239, Math.round(ratio * 100) + '% XP', 'end') +
    bar(52, 248, 130, 9, ratio, teal)
  return frame('rpg-sheet', 'Ficha do Herói', character.name.toUpperCase(), 301, portrait + chart + labels)
}

function registerAnimation(ctx, render, original) {
  const start = ctx.cssRules.length
  const content = render()
  const name = 'oficina-' + original
  // O helper fornece os quadros e tempos. Use seletores e keyframes próprios deste tema.
  const replacement = ctx.cssRules.splice(start).map(rule =>
    rule.replaceAll('a-' + original, name).replaceAll('k-' + original, name + '-frames'))
  ctx.cssRules.push(...replacement)
  return content.replace('a-' + original, name)
}

function animatedCard(ctx, key, title, note, animation, footer, height) {
  const scene = { x: 36, y: 73, w: 423, h: 423 * ctx.SH / ctx.SW }
  const panel = rect(31, 68, 433, scene.h + 10, '#4c3526', 5) +
    rect(33, 70, 429, scene.h + 6, 'none', 3, `stroke="${seam}" stroke-dasharray="4 3"`)
  const svg = frame(key, title, note, height, panel + footer)
  const { x, y, w } = scene
  return `<div class="oficina-rpg">${svg}<div class="oficina-scene" style="left:${x / 495 * 100}%;top:${y / height * 100}%;width:${w / 495 * 100}%">${animation}</div></div>`
}

function party(ctx) {
  const animation = registerAnimation(ctx, ctx.campAnim, 'camp')
  const roster = ctx.team.map((hero, i) => {
    const x = 36 + 107 * i
    const character = ctx.chars[hero.cls]
    return tile(x, 284, 102, 43, i % 2 ? amber : teal) +
      text(x + 51, 302, character.name, { anchor: 'middle', size: 12 }) +
      label(x + 51, 317, hero.lang, 'middle', muted, 10)
  }).join('')
  return animatedCard(ctx, 'rpg-party', 'Party no Acampamento', 'CODING RPG', animation, roster, 352)
}

function wizard(ctx) {
  const character = ctx.chars.wizard
  const animation = registerAnimation(ctx, () => ctx.classAnim('wizard'), 'cls-wizard')
  // Mesmo nível e avanço da demonstração de classe em proposta-visual.html.
  const level = 21
  const ratio = .62
  const footer = tile(36, 284, 423, 85, teal) +
    text(49, 305, character.sceneName, { size: 17, color: teal, attrs: 'font-weight="700"' }) +
    label(446, 305, character.lang.toUpperCase(), 'end') +
    text(49, 326, character.action, { size: 13 }) +
    label(49, 351, 'LV ' + level, 'start', amber) + bar(104, 342, 210, 10, ratio) +
    label(446, 351, Math.round(100 * ratio) + '% P/ LV ' + (level + 1), 'end')
  return animatedCard(ctx, 'rpg-class', character.name, 'CLASSE EM AÇÃO', animation, footer, 394)
}

module.exports = ctx => {
  ctx.cssRules.push(`.oficina-rpg{position:relative}.oficina-scene{position:absolute;overflow:hidden}
.oficina-scene .pxa{width:100%;background-repeat:no-repeat;aspect-ratio:${ctx.SW}/${ctx.SH};image-rendering:pixelated}
@media (prefers-reduced-motion:reduce){.oficina-scene .pxa{animation:none!important}}`)
  return {
    'rpg-party': () => party(ctx),
    'rpg-sheet': () => profile(ctx.team[0], ctx.chars[ctx.team[0].cls]),
    'rpg-class': () => wizard(ctx),
  }
}
