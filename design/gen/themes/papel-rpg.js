const { AXES, xpFor } = require('../../../lib/party')
const { ink, paper, red, rule, type, small, path, circle, tile, bar, issue, fmt } = require('./papel-engine')

function radar(stats) {
  const cx = 335, cy = 176, radius = 75
  const vertex = (i, fraction = 1) => {
    const angle = -Math.PI / 2 + i * Math.PI / 3
    return [cx + Math.cos(angle) * radius * fraction, cy + Math.sin(angle) * radius * fraction]
  }
  const polygon = (points, stroke, width, fill = 'none') =>
    path(points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('') + 'Z', stroke, width, fill)
  const rings = [1, 2 / 3, 1 / 3].map((fraction, i) =>
    polygon(AXES.map((_, j) => vertex(j, fraction)), i ? rule : ink, .8)).join('')
  const spokes = AXES.map((_, i) => path(`M${cx} ${cy}L${vertex(i).join(' ')}`, rule, .7)).join('')
  const values = AXES.map(({ key }, i) => vertex(i, stats.norm[key]))
  const labels = AXES.map(({ key, label, long }, i) => {
    const [x, y] = vertex(i)
    const top = i === 0
    const bottom = i === 3
    const centered = top || bottom
    const left = i > 3
    const lx = centered ? x : x + (left ? -9 : 9)
    const ly = top ? y - 25 : bottom ? y + 16 : y - 4
    const anchor = centered ? 'middle' : left ? 'end' : 'start'
    return `<g><title>${long}</title>${small(lx, ly, label, anchor, red)}` +
      type(lx, ly + 16, stats.values[key], { anchor, weight: 700 }) + '</g>'
  }).join('')
  return rings + spokes + polygon(values, red, 1.8, '#a92c2544') +
    values.map(([x, y]) => circle(x, y, 3.4, red, paper)).join('') + labels
}

function sheet(ctx) {
  const hero = ctx.team[0]
  const { char, lang, level, xp, stats } = hero
  const base = xpFor(level)
  const next = xpFor(level + 1)
  const portrait = `<image class="papel-portrait" x="31" y="77" width="156" height="144" style="image-rendering:optimizeSpeed" href="${ctx.chars[hero.cls].portrait}"/>`
  return issue('rpg-sheet', 328, 'Ficha do herói', 'CODING RPG',
    tile(28, 74, 162, 150, '#e6ddce') + portrait +
    type(28, 250, char.name, { size: 21, weight: 700 }) +
    small(28, 270, lang) + small(190, 270, 'NÍVEL ' + level, 'end', red) +
    small(28, 292, fmt(xp) + ' / ' + fmt(next) + ' XP') +
    bar(28, 299, 162, 5, (xp - base) / (next - base)) +
    path('M214 74V301', rule, .65) + radar(stats))
}

const sceneX = 28
const sceneY = 73
const sceneWidth = 439

function scopedAnimation(ctx, id, build) {
  const html = build()
  const original = 'a-' + id
  const scoped = 'papel-' + original
  const rule = ctx.cssRules.pop()
  ctx.cssRules.push(rule.replace('.' + original, '.papel-rpg .' + scoped)
    .replaceAll('k-' + id, 'papel-k-' + id))
  return html.replace(original, scoped)
}

function sceneCard(ctx, key, title, stamp, animation, footer) {
  const sceneHeight = sceneWidth * ctx.SH / ctx.SW
  const captionY = sceneY + Math.ceil(sceneHeight) + 22
  const height = captionY + (key === 'rpg-class' ? 77 : 40)
  ctx.cssRules.push(`.papel-${key} .papel-scene{top:${sceneY / height * 100}%}`)
  const frame = issue(key, height, title, stamp,
    tile(sceneX - 3, sceneY - 3, sceneWidth + 6, sceneHeight + 6, ink) + footer(captionY))
  return `<div class="papel-rpg papel-${key}">${frame}<div class="papel-scene">${animation}</div></div>`
}

function party(ctx) {
  return sceneCard(ctx, 'rpg-party', 'Party no acampamento', 'CODING RPG', scopedAnimation(ctx, 'camp', () => ctx.campAnim()), y =>
    ctx.team.map((hero, i) => {
      const left = 28 + i * 112
      return small(left + 50, y, hero.lang, 'middle', ink) +
        small(left + 50, y + 16, 'NÍVEL ' + hero.level, 'middle', red) +
        (i ? path(`M${left - 6} ${y - 12}v29`, rule, .65) : '')
    }).join(''))
}

function wizard(ctx) {
  const char = ctx.chars.wizard
  const { level, xp } = ctx.team.find(hero => hero.cls === 'wizard') || ctx.mockProfile
  const progress = (xp - xpFor(level)) / (xpFor(level + 1) - xpFor(level))
  const animation = scopedAnimation(ctx, 'cls-wizard', () => ctx.classAnim('wizard'))
  return sceneCard(ctx, 'rpg-class', char.name, 'EM AÇÃO', animation, y =>
    type(28, y, char.sceneName, { size: 17, weight: 700 }) +
    small(467, y, char.lang, 'end', red) + type(28, y + 19, char.action + '.', { size: 14 }) +
    path(`M28 ${y + 28}H467`, rule, .65) + small(28, y + 46, 'NÍVEL ' + level, 'start', red) +
    bar(108, y + 37, 238, 8, progress) +
    small(467, y + 46, Math.round(progress * 100) + '% P/ NÍVEL ' + (level + 1), 'end'))
}

function renderRpg(ctx) {
  ctx.cssRules.push(`.papel-rpg{position:relative;max-width:495px;margin-inline:auto}
.papel-rpg .papel-scene{position:absolute;left:${sceneX / 495 * 100}%;width:${sceneWidth / 495 * 100}%}
.papel-rpg .papel-scene .pxa,.papel-portrait{image-rendering:pixelated}`)
  const scenes = {
    'rpg-party': party(ctx),
    'rpg-sheet': sheet(ctx),
    'rpg-class': wizard(ctx),
  }
  return scenes
}

module.exports = { renderRpg }
