const { AXES } = require('../../../lib/party')
const { frame, rect, text, label, line, dot, bar, panel, fmt, pct, amber, moss, ink, muted } = require('./floresta-engine')

const sceneWidth = 445
const sceneX = 25
const sceneY = 64

function scene(ctx, key, heading, note, sceneHeight, footerHeight, drawFooter, animate) {
  const height = Math.ceil(sceneY + sceneHeight + footerHeight)
  const start = ctx.cssRules.length
  const sprite = animate()
  const className = sprite.match(/\bclass="pxa (a-[\w-]+)"/)[1]
  const local = 'floresta-' + key
  const animation = 'k-' + className.slice(2)
  const rules = ctx.cssRules.splice(start).map(rule => rule
    .replaceAll('.' + className, '.' + local + '-sprite')
    .replaceAll(animation, local + '-frames'))
  ctx.cssRules.push(...rules,
    `.${local}{position:relative}.${local}-sprite{position:absolute;left:${sceneX / 495 * 100}%;top:${sceneY / height * 100}%;width:${sceneWidth / 495 * 100}%;height:${sceneHeight / height * 100}%;border-radius:10px;box-shadow:0 0 0 1px #58775a;background-color:#101d17;background-repeat:no-repeat;image-rendering:pixelated}`,
    `@media(prefers-reduced-motion:reduce){.${local}-sprite{animation:none}}`)
  const svg = frame(key, height, heading, note, () =>
    rect(sceneX, sceneY, sceneWidth, sceneHeight, '#101d17', 10, '#58775a') +
    drawFooter(sceneY + sceneHeight))
  return `<div class="${local}">${svg}${sprite.replace(className, local + '-sprite')}</div>`
}

function party(ctx) {
  return scene(ctx, 'rpg-party', 'Party no acampamento', 'Coding RPG', sceneWidth * ctx.SH / ctx.SW, 80, (bottom) =>
    ctx.team.map((hero, i) => {
      const x = 25 + i * 113
      return panel(x, bottom + 13, 106, 45) +
        text(x + 53, bottom + 32, hero.lang, { size: 11, align: 'middle', weight: 700 }) +
        label(x + 53, bottom + 49, 'NÍVEL ' + hero.level, 'middle')
    }).join(''), ctx.campAnim)
}

function progress(hero) {
  const base = hero.level ** 2 * 100
  return (hero.xp - base) / ((hero.level + 1) ** 2 * 100 - base)
}

function radar({ norm, values }) {
  const cx = 327, cy = 170, radius = 61
  const point = (i, scale) => {
    const angle = i * Math.PI / 3 - Math.PI / 2
    return [cx + Math.cos(angle) * radius * scale, cy + Math.sin(angle) * radius * scale]
  }
  const polygon = (points, fill, stroke, width = 1) =>
    `<polygon points="${points.map(p => p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`
  const web = [1, 2 / 3, 1 / 3].map((scale, i) =>
    polygon(AXES.map((_, j) => point(j, scale)), i === 0 ? '#111f18' : 'none', '#436850')).join('')
  const shape = AXES.map((axis, i) => point(i, norm[axis.key]))
  return web + AXES.map((_, i) => line(cx, cy, ...point(i, 1), '#436850')).join('') +
    polygon(shape, '#548069', moss, 2) + shape.map(([x, y]) => dot(x, y, 3, '#e0edb0')).join('') +
    AXES.map((axis, i) => {
      const [x, y] = point(i, 1)
      const middle = i === 0 || i === 3
      const align = middle ? 'middle' : x > cx ? 'start' : 'end'
      const lx = middle ? x : x + (x > cx ? 13 : -13)
      const ly = i === 0 ? y - 26 : i === 3 ? y + 20 : y - 4
      return `<g><title>${axis.long}</title>` +
        text(lx, ly, axis.label, { size: 11, weight: 750, color: amber, align }) +
        text(lx, ly + 15, values[axis.key], { size: 13, weight: 750, color: ink, align }) + '</g>'
    }).join('')
}

function sheet(ctx) {
  const hero = ctx.team[0]
  const char = ctx.chars[hero.cls]
  return frame('rpg-sheet', 309, 'Ficha do herói', char.name, () =>
    panel(25, 65, 150, 121, '#57775d') +
    `<image x="48" y="77" width="104" height="96" href="${char.portrait}" style="image-rendering:pixelated" image-rendering="optimizeSpeed"/>` +
    panel(25, 195, 150, 91) +
    text(38, 216, hero.lang, { size: 14, weight: 750 }) +
    label(38, 236, 'NÍVEL ' + hero.level) +
    text(162, 236, fmt(hero.xp) + ' XP', { size: 11, color: muted, align: 'end' }) +
    bar(38, 246, 124, 8, progress(hero), moss) +
    text(38, 273, pct(Math.round(progress(hero) * 100)) + ' p/ nível ' + (hero.level + 1), { size: 11, color: muted }) +
    radar(hero.stats))
}

function classAction(ctx) {
  const wizard = ctx.chars.wizard
  const hero = ctx.team.find(member => member.cls === 'wizard')
  return scene(ctx, 'rpg-class', wizard.name, wizard.lang, sceneWidth * wizard.h / wizard.w, 100, (bottom) =>
    text(25, bottom + 24, wizard.sceneName, { size: 15, weight: 750 }) +
    text(25, bottom + 44, wizard.action, { size: 12, color: muted }) +
    (hero ? label(25, bottom + 69, 'NÍVEL ' + hero.level) +
      bar(101, bottom + 61, 212, 8, progress(hero), moss) +
      text(470, bottom + 69, pct(Math.round(progress(hero) * 100)) + ' p/ nível ' + (hero.level + 1), { size: 11, color: muted, align: 'end' }) : ''),
  () => ctx.classAnim('wizard'))
}

module.exports = { 'rpg-party': party, 'rpg-sheet': sheet, 'rpg-class': classAction }
