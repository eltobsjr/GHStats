const { AXES } = require('../../../lib/party')
const { C, label, caption, rect, path, tile, meter, frame } = require('./cyberpunk-engine')

function xpMeter(hero, x, y, width) {
  const base = hero.level ** 2 * 100
  const limit = (hero.level + 1) ** 2 * 100
  return meter(x, y, width, 6, (hero.xp - base) / (limit - base), C.cyan)
}

function scene(ctx, key, height, heading, tag, width, sourceHeight, makeAnimation, body) {
  const cssStart = ctx.cssRules.length
  const animation = makeAnimation()
  const css = ctx.cssRules.splice(cssStart).join('')
    .replace(/\.a-([\w-]+)/g, '.cyberpunk-$1')
    .replace(/\bk-([\w-]+)/g, 'cyberpunk-k-$1')
  ctx.cssRules.push(css, `
    .cyberpunk-${key}{position:relative}
    .cyberpunk-${key}>.pxa{position:absolute;left:${22 / 495 * 100}%;top:${59 / height * 100}%;
      width:${451 / 495 * 100}%;aspect-ratio:${width}/${sourceHeight};
      image-rendering:pixelated;background-repeat:no-repeat;
      clip-path:polygon(0 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%)}
    .cyberpunk-${key}>.pxa::after{content:"";position:absolute;inset:0;pointer-events:none;
      background:repeating-linear-gradient(0deg,transparent 0 3px,#07060f44 3px 4px)}
    @media(prefers-reduced-motion:reduce){.cyberpunk-${key}>.pxa{animation:none}}
  `)
  return `<div class="cyberpunk-${key}">${frame(key, height, heading, tag, body, C.pink)}${animation.replace('class="pxa a-', 'class="pxa cyberpunk-')}</div>`
}

function party(ctx) {
  const members = ctx.team.map((hero, i) => {
    const x = 22 + i * 114
    return tile(x, 286, 109, 58, C.line) +
      rect(x + 8, 297, 3, 11, hero.char.color) +
      label(x + 16, 306, hero.lang, { size: 11 }) +
      label(x + 9, 331, 'LV ' + hero.level, { size: 11, color: C.yellow }) +
      xpMeter(hero, x + 46, 325, 54)
  }).join('')
  return scene(ctx, 'rpg-party', 363, 'CODING RPG', 'ACAMPAMENTO', ctx.SW, ctx.SH,
    ctx.campAnim, members)
}

function sheet(ctx) {
  const hero = ctx.team[0]
  const { stats } = hero
  const cx = 339, cy = 162, radius = 66
  const positions = AXES.map((axis, i) => {
    const theta = -Math.PI / 2 + i * Math.PI / 3
    return { ...axis, dx: Math.cos(theta), dy: Math.sin(theta) }
  })
  const coords = (axis, scale) => [cx + axis.dx * radius * scale, cy + axis.dy * radius * scale]
  const polygon = (points, color, fill, width = 1) =>
    path('M' + points.map(point => point.join(' ')).join('L') + 'Z', color, fill, width)
  const rings = [1, 2 / 3, 1 / 3].map(ratio => polygon(positions.map(axis => coords(axis, ratio)),
    ratio === 1 ? C.violet : C.line, ratio === 1 ? '#140e2c' : 'none')).join('')
  const spokes = positions.map(axis => path(`M${cx} ${cy}L${coords(axis, 1).join(' ')}`, C.line)).join('')
  const values = positions.map(axis => coords(axis, stats.norm[axis.key]))
  const plot = polygon(values, C.cyan, '#185466', 2) +
    values.map(([x, y]) => rect(x - 2, y - 2, 4, 4, C.ink)).join('')
  const legends = positions.map((axis, i) => {
    const [x, y] = coords(axis, 1)
    const side = i % 3 !== 0
    const lx = side ? x + Math.sign(axis.dx) * 11 : x
    const ly = i === 0 ? y - 23 : i === 3 ? y + 15 : y - 4
    const align = side ? (axis.dx > 0 ? 'start' : 'end') : 'middle'
    return label(lx, ly, axis.label, { size: 11, color: C.yellow, align }) +
      label(lx, ly + 14, stats.values[axis.key], { size: 12, align, weight: 800 })
  }).join('')
  const portrait = tile(22, 60, 174, 161, C.violet) +
    `<image x="31" y="68" width="156" height="144" href="${ctx.chars[hero.cls].portrait}"
      style="image-rendering:pixelated" aria-label="Retrato de ${hero.char.name}"/>` +
    path('M28 82V73h9M190 198v10h-9', C.cyan) +
    tile(22, 227, 174, 46) + caption(33, 244, hero.lang) +
    label(33, 263, 'LV ' + hero.level, { color: C.yellow, weight: 800 }) +
    caption(92, 262, 'XP') + xpMeter(hero, 112, 254, 71)
  return frame('rpg-sheet', 292, 'FICHA DO HERÓI', hero.char.name.toUpperCase(),
    portrait + path('M211 62v210', C.line) + rings + spokes + plot + legends, C.violet)
}

function action(ctx) {
  const wizard = ctx.chars.wizard
  const hero = ctx.team.find(member => member.cls === wizard.id)
  const hud = tile(22, 286, 451, 75, C.line) +
    label(34, 306, wizard.sceneName, { size: 14, weight: 800 }) +
    label(458, 306, 'LV ' + hero.level, { size: 11, align: 'end', color: C.yellow }) +
    caption(34, 325, wizard.action) +
    caption(34, 348, hero.lang) +
    caption(291, 348, 'XP') + xpMeter(hero, 312, 341, 146)
  return scene(ctx, 'rpg-class', 380, 'CLASSE EM AÇÃO', wizard.name.toUpperCase(),
    wizard.w, wizard.h, () => ctx.classAnim('wizard'), hud)
}

module.exports = { 'rpg-party': party, 'rpg-sheet': sheet, 'rpg-class': action }
