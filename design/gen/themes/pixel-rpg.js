const { Px, PAL } = require('../pxui')
const { GB, ARC } = require('../palettes')
const { charSheet } = require('../radar')
const { decorate, extend, recolorPng, lcdSprite, arcadeSprite } = require('./pixel-engine')

const palettes = { pixel: PAL, gameboy: GB, arcade: ARC }
const transforms = { gameboy: lcdSprite, arcade: arcadeSprite }

function sprite(uri, theme) {
  return transforms[theme] ? recolorPng(uri, transforms[theme]) : uri
}

function hero(ctx) {
  const member = ctx.team[0]
  return { ...member, name: member.char.name, color: ctx.LC[member.lang] || member.char.color }
}

function sheet(ctx, theme) {
  const member = hero(ctx)
  const source = charSheet(member, sprite(member.char.portrait, theme))
    .replaceAll(member.color, PAL.cyan)
  return decorate(extend(source, 300, 327), theme, 'rpg-sheet')
}

function classHud(member) {
  const px = new Px(165, 27)
  px.card('')
  const base = member.level ** 2 * 100
  const next = (member.level + 1) ** 2 * 100
  const progress = Math.min(1, Math.max(0, (member.xp - base) / (next - base)))
  px.text(9, 6, member.lang.toUpperCase(), PAL.text)
  px.text(156, 6, Math.round(progress * 100) + '% P/ LV ' + (member.level + 1), PAL.sub, 1, 'end')
  px.text(9, 16, 'LV', PAL.sub)
  px.text(20, 14, String(member.level), PAL.text, 2)
  px.blocks(43, 16, 112, 4, progress, PAL.cyan, { cell: 2, gap: 1 })
  return px.svg()
}

function animation(ctx, theme, isParty) {
  const id = 'pixel-' + theme
  const original = isParty ? 'camp' : 'cls-wizard'
  const scoped = id + '-' + original
  const position = ctx.cssRules.length
  const html = isParty ? ctx.campAnim() : ctx.classAnim('wizard')
  const [rule] = ctx.cssRules.splice(position, 1)
  const scopedRule = rule
    .replace('.a-' + original, '.' + id + '-screen .a-' + scoped)
    .replaceAll('k-' + original, 'k-' + scoped)
    .replace(/data:image\/png;base64,[\w+/=]+/, uri => sprite(uri, theme))
  if (!ctx.cssRules.includes(scopedRule)) ctx.cssRules.push(scopedRule)
  return html.replace('a-' + original, 'a-' + scoped)
}

function scene(ctx, theme, key) {
  const isParty = key === 'rpg-party'
  const id = 'pixel-' + theme
  const char = ctx.chars.wizard
  const pal = palettes[theme]
  const header = new Px(165, 22)
  header.card(isParty ? 'ACAMPAMENTO' : char.name.toUpperCase(), {
    accent: isParty ? PAL.gold : PAL.cyan,
    right: isParty ? ctx.team.length + ' HEROIS' : 'EM ACAO',
  })
  const screen = '.' + id + '-screen'
  const scanlines = theme === 'arcade'
    ? screen + '::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(transparent 0 3px,#0003 3px 4px)}'
    : ''
  const css = screen + '{position:relative;background:' + pal.line + ';border:3px solid ' + pal.edge +
    ';border-left-width:9px;border-right-width:9px}' +
    screen + ' .pxa{width:100%;aspect-ratio:' + ctx.SW + '/' + ctx.SH +
    ';image-rendering:pixelated;background-repeat:no-repeat}' + scanlines
  if (!ctx.cssRules.includes(css)) ctx.cssRules.push(css)
  const head = decorate(header.svg(), theme, key + '-head')
  const foot = isParty ? '' : decorate(classHud(hero(ctx)), theme, key + '-hud')
  return '<div class="' + id + '-rpg">' + head + '<div class="' + id + '-screen">' +
    animation(ctx, theme, isParty) + '</div>' + foot + '</div>'
}

module.exports = { sheet, scene }
