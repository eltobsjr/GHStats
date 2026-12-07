const { escape } = require('../../../lib/svg')
const { AXES, xpFor } = require('../../../lib/party')
const { cyan, pink, peach, lavender, font, fmt, pct, text, label, dot, rect, line, panel, bar, frame } = require('./synthwave-engine')

const sceneX = 82.5
const sceneY = 67
const heroColors = { wizard: lavender, python: peach, go: cyan, js: pink }

function addRules(ctx, css) {
  if (!ctx.cssRules.includes(css)) ctx.cssRules.push(css)
}

function scopedAnimation(ctx, party) {
  const original = party ? 'camp' : 'cls-wizard'
  const scoped = 'synthwave-' + original
  const ruleIndex = ctx.cssRules.length
  const html = party ? ctx.campAnim() : ctx.classAnim('wizard')
  const rules = ctx.cssRules.splice(ruleIndex)
  rules.forEach(rule => addRules(ctx, rule
    .replace('.a-' + original, '.' + scoped)
    .replaceAll('k-' + original, scoped + '-frames')))
  return html.replace('a-' + original, scoped)
}

function scene(ctx, party, height, title, subtitle, body) {
  const width = ctx.SW * 2
  const screen = panel(sceneX - 5, sceneY - 5, width + 10, ctx.SH * 2 + 10, party ? peach : lavender)
  const key = party ? 'rpg-party' : 'rpg-class'
  addRules(ctx, `.synthwave-scene{position:relative}
.synthwave-scene .synthwave-screen{position:absolute;left:${sceneX / 495 * 100}%;top:var(--synthwave-screen-top);width:${width / 495 * 100}%;overflow:hidden;border-radius:5px}
.synthwave-scene .synthwave-screen .pxa{width:100%;aspect-ratio:${ctx.SW}/${ctx.SH};image-rendering:pixelated;background-repeat:no-repeat}
@media(prefers-reduced-motion:reduce){.synthwave-scene .synthwave-screen .pxa{animation:none!important}}`)
  return `<div class="synthwave-scene" style="--synthwave-screen-top:${sceneY / height * 100}%">
    ${frame(key, height, title, subtitle, screen + body, party ? 247.5 : 379)}
    <div class="synthwave-screen">${scopedAnimation(ctx, party)}</div>
  </div>`
}

function party(ctx) {
  const plates = ctx.team.map((member, i) => {
    const x = 24 + i * 113
    const color = heroColors[member.cls] || lavender
    return panel(x, 238, 108, 43) +
      text(x + 11, 256, member.lang, { size: 11, weight: 700 }) +
      label(x + 11, 271, 'LV ' + member.level, { fill: color, size: 9 }) +
      dot(x + 96, 267, 3, color)
  }).join('')
  return scene(ctx, true, 355, 'Acampamento', ctx.team.length + ' HERÓIS', plates)
}

function xpRatio(member) {
  const base = xpFor(member.level)
  const next = xpFor(member.level + 1)
  return Math.min(1, Math.max(0, (member.xp - base) / (next - base)))
}

function classAction(ctx) {
  const char = ctx.chars.wizard
  const member = ctx.team.find(hero => hero.cls === char.id)
  const progress = xpRatio(member)
  const hud = panel(24, 237, 447, 109) +
    text(39, 260, char.sceneName, { size: 15, weight: 800, italic: true }) +
    label(456, 259, member.lang, { fill: cyan, anchor: 'end', spacing: .55 }) +
    text(39, 280, char.action, { size: 11 }) +
    line('M39 291H456', '#67477f') +
    label(39, 310, 'LV ' + member.level, { fill: peach }) +
    label(456, 310, pct(Math.round(progress * 100)) + ' PARA LV ' + (member.level + 1), { anchor: 'end', fill: lavender }) +
    bar(39, 320, 417, 8, progress, cyan)
  return scene(ctx, false, 420, char.name, 'EM AÇÃO', hud)
}

function radar(stats, color) {
  const cx = 331
  const cy = 220
  const radius = 59
  const point = (i, ratio) => {
    const angle = i * Math.PI / 3 - Math.PI / 2
    return [cx + Math.cos(angle) * radius * ratio, cy + Math.sin(angle) * radius * ratio]
  }
  const points = ratio => AXES.map((_, i) => point(i, ratio))
  const polygon = (vertices, fill, stroke, width) =>
    `<polygon points="${vertices.map(p => p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const axes = points(1).map(([x, y]) => line(`M${cx} ${cy}L${x} ${y}`, '#624476')).join('')
  const values = AXES.map((axis, i) => point(i, stats.norm[axis.key]))
  const positions = [
    [331, 133, 'middle'], [397, 181, 'start'], [397, 246, 'start'],
    [331, 299, 'middle'], [265, 246, 'end'], [265, 181, 'end'],
  ]
  const labels = AXES.map(({ key, label: short, long }, i) => {
    const [x, y, anchor] = positions[i]
    return `<g><title>${escape(long)}</title>
      ${label(x, y, short, { anchor, fill: peach })}
      ${text(x, y + 16, stats.values[key], { anchor, size: 14, weight: 800 })}
    </g>`
  }).join('')
  return polygon(points(1), '#301946', '#9673ad', 1.3) + axes +
    polygon(points(2 / 3), 'none', '#624476', 1) + polygon(points(1 / 3), 'none', '#624476', 1) +
    `<g fill-opacity=".47">${polygon(values, color, color, 2)}</g>` +
    values.map(([x, y]) => dot(x, y, 3, '#fff1ff')).join('') + labels
}

function heroSheet(ctx, member, i) {
  const char = ctx.chars[member.cls]
  const color = heroColors[member.cls] || lavender
  const progress = xpRatio(member)
  const body = panel(24, 108, 166, 220) +
    rect(34, 118, 146, 106, '#321b4e', 7, `stroke="${color}" stroke-opacity=".65"`) +
    `<image x="55" y="122" width="104" height="96" xlink:href="${char.portrait}" style="image-rendering:pixelated"/>` +
    text(37, 248, char.name, { size: 16, weight: 800, italic: true }) +
    label(38, 269, member.lang, { fill: color, spacing: .55 }) +
    label(38, 293, 'LV ' + member.level, { fill: peach }) +
    label(177, 293, fmt(member.xp) + ' XP', { anchor: 'end', size: 9 }) +
    bar(38, 305, 139, 7, progress, color) +
    panel(200, 108, 271, 220) + radar(member.stats, color)
  return frame('rpg-sheet-' + i, 402, 'Ficha do herói', char.name.toUpperCase(), body, 382)
}

function sheet(ctx) {
  const choices = ctx.team.map(({ lang }, i) => {
    const id = 'synthwave-hero-' + i
    return {
      input: `<input class="synthwave-choice" type="radio" name="synthwave-hero" id="${id}"${i === 0 ? ' checked' : ''}/>`,
      label: `<label for="${id}">${escape(lang)}</label>`,
      css: `#${id}:checked~.synthwave-hero-pages>.synthwave-hero-page:nth-child(${i + 1}){display:block}
.synthwave-sheet #${id}:checked~.synthwave-hero-nav label:nth-child(${i + 1}){background:#5a2f72;border-color:#ff83b8;color:#fff6ff}
.synthwave-sheet #${id}:focus-visible~.synthwave-hero-nav label:nth-child(${i + 1}){outline:2px solid #83eff8;outline-offset:2px}`,
    }
  })
  addRules(ctx, `.synthwave-sheet{position:relative;container-type:inline-size}
.synthwave-sheet .synthwave-choice{position:absolute;width:1px;height:1px;clip-path:inset(50%);margin:0}
.synthwave-sheet .synthwave-hero-page{display:none}
.synthwave-sheet .synthwave-hero-nav{position:absolute;top:15.4%;left:4.85%;right:4.85%;height:8%;display:flex;gap:1.7%;z-index:1}
.synthwave-sheet .synthwave-hero-nav label{flex:1;display:grid;place-items:center;border:1px solid #72488d;border-radius:6px;background:#211038;color:#e2c8f5;cursor:pointer;font:700 clamp(9px,2.6cqw,14px) ${font}}
${choices.map(choice => choice.css).join('\n')}`)
  const pages = ctx.team.map((member, i) => `<div class="synthwave-hero-page">${heroSheet(ctx, member, i)}</div>`).join('')
  return `<div class="synthwave-sheet" role="group" aria-label="Ficha do herói por linguagem">
    ${choices.map(choice => choice.input).join('')}
    <div class="synthwave-hero-nav">${choices.map(choice => choice.label).join('')}</div>
    <div class="synthwave-hero-pages">${pages}</div>
  </div>`
}

module.exports = { 'rpg-party': party, 'rpg-sheet': sheet, 'rpg-class': classAction }
