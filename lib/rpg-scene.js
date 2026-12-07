// Cards do Coding RPG como SVG animado em pixel art (funciona em <img> no README): cenário do personagem + faixa de classe/nível/XP,
// e a party ao redor da fogueira. A animação é uma folha de quadros deslocada com keyframes step-end (loop infinito, com pausa entre as ações).
const chars = require('../design/out/chars.json')
const { Px, PAL, shade } = require('../design/gen/pxui')
const { GB, ARC } = require('../design/gen/palettes')
const { recolorPng, lcdSprite, arcadeSprite } = require('../design/gen/themes/pixel-engine')
const camp = require('../design/gen/camp')
const { P, SW, SH } = require('../design/gen/lib')
const { escape } = require('./svg')

const K = 3 // escala: 165x78 lógicos -> 495x234
const W = SW * K, SCENE_H = SH * K, HUD_H = 26 * K

function palFor(theme) { return theme === 'gameboy' ? GB : theme === 'arcade' ? ARC : PAL }
function sheetFor(uri, theme) {
  if (theme === 'gameboy') return recolorPng(uri, lcdSprite)
  if (theme === 'arcade') return recolorPng(uri, arcadeSprite)
  return uri
}

function animated(id, sheet, durations, y) {
  const n = durations.length, total = durations.reduce((a, b) => a + b, 0)
  let t = 0, kf = ''
  durations.forEach((d, i) => { kf += `${(t / total * 100).toFixed(3)}%{transform:translateX(-${i * SW}px)}`; t += d })
  return `<svg x="0" y="${y}" width="${W}" height="${SCENE_H}" viewBox="0 0 ${SW} ${SH}" shape-rendering="crispEdges" overflow="hidden">`
    + `<style>.${id}{animation:${id} ${total}ms step-end infinite}@keyframes ${id}{${kf}}@media (prefers-reduced-motion:reduce){.${id}{animation:none}}</style>`
    + `<image class="${id}" href="${sheet}" width="${SW * n}" height="${SH}" style="image-rendering:pixelated"/></svg>`
}

function hud(m, pal) {
  const px = new Px(165, 26, pal)
  px.card('', {})
  px.panel(0, 0, 165, 26, { fill: pal.bg2, edge: m.color, hi: m.color, lo: shade(m.color, -0.5) })
  px.rect(5, 5, 6, 6, m.color); px.rect(5, 5, 6, 1, 'rgba(255,255,255,.45)')
  px.text(14, 4, m.name.toUpperCase(), pal.text, 2, 'start', pal.line)
  px.text(160, 5, String(m.lang || '').toUpperCase().slice(0, 12), m.color, 1, 'end')
  px.text(5, 15, 'LV', pal.sub, 1); px.text(14, 13, String(m.level), pal.gold, 2, 'start', pal.line)
  const base = m.level * m.level * 100, next = (m.level + 1) ** 2 * 100
  const frac = Math.max(0, Math.min(1, (m.xp - base) / (next - base)))
  px.blocks(30, 16, 70, 4, frac, m.color, { cell: 2, gap: 1 })
  px.text(160, 16, Math.round(frac * 100) + '% P/ LV ' + (m.level + 1), pal.sub, 1, 'end')
  return px.svg('x="0" y="' + SCENE_H + '"')
}

function frame(inner, h, pal, label) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${escape(label)}">`
    + `<rect width="${W}" height="${h}" fill="${pal.line}"/>${inner}`
    + `<rect x="1" y="1" width="${W - 2}" height="${h - 2}" fill="none" stroke="${pal.edge}" stroke-width="2"/></svg>`
}

// Personagem em ação no próprio cenário + faixa de classe. hero = { cls, lang, level, xp }
function scene(hero, theme) {
  const c = chars[hero.cls] || chars.wizard
  const pal = palFor(theme)
  const durations = [...Array(c.nAction).fill(90), ...Array(c.nIdle).fill(250)]
  const m = { name: c.name, lang: hero.lang, level: hero.level, xp: hero.xp, color: pal === PAL ? (c.color || pal.gold) : pal.cyan }
  const label = `${c.name}, nível ${hero.level}, ${hero.lang}: ${c.sceneName}`
  return frame(animated('sc', sheetFor(c.sheet, theme), durations, 0) + hud(m, pal), SCENE_H + HUD_H, pal, label)
}

// Party (até 4 personagens) ao redor da fogueira, com o nível sobre cada cabeça. team = [{ cls, lang, level }]
function party(team, theme, colors = {}) {
  const pal = palFor(theme), n = 12
  const sheet = new P.Buf(SW * n, SH)
  const members = team.map(t => ({ cls: t.cls, lang: t.lang, level: t.level, color: colors[t.lang] || (chars[t.cls] || {}).color || '#8fa0ff' }))
  for (let i = 0; i < n; i++) {
    const f = camp.campFrame(members, i, n)
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) sheet.px[y * sheet.w + i * SW + x] = f.px[y * SW + x]
  }
  const uri = sheetFor('data:image/png;base64,' + P.png(sheet).toString('base64'), theme)
  return frame(animated('cp', uri, Array(n).fill(110), 0), SCENE_H, pal, 'Party de programadores ao redor da fogueira: ' + team.map(t => `${t.lang} nível ${t.level}`).join(', '))
}

module.exports = { scene, party }
