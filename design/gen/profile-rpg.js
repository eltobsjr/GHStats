// Acrescenta ao proposta-perfil-16bit.html (feito pelo Codex): a faixa de classe/nível/XP sob o cenário do RPG
// e a aba "Mesmo layout + ficha" (cenário + faixa | ficha do herói com radar). Idempotente; não remove nada do original.
const fs = require('fs')
const path = require('path')
const { Px, PAL, shade } = require('./pxui')
const RD = require('./radar')
const ctx = require('./themes/context')

const FILE = path.join(__dirname, '..', '..', 'arquivos-locais', 'proposta-perfil-16bit.html')
const t = ctx.team[0]
const level = 21, base = level * level * 100, next = (level + 1) ** 2 * 100
const m = { cls: t.cls, name: t.char.name, lang: t.lang, level, xp: Math.round(base + 0.62 * (next - base)), color: ctx.LC[t.lang] || t.char.color, stats: t.stats }

function hud() {
  const px = new Px(165, 26)
  px.card('', {})
  px.panel(0, 0, 165, 26, { fill: PAL.bg2, edge: m.color, hi: m.color, lo: shade(m.color, -0.5) })
  px.rect(5, 5, 6, 6, m.color); px.rect(5, 5, 6, 1, 'rgba(255,255,255,.45)')
  px.text(14, 4, m.name.toUpperCase(), PAL.text, 2, 'start', PAL.line)
  px.text(160, 5, m.lang.toUpperCase(), m.color, 1, 'end')
  px.text(5, 15, 'LV', PAL.sub, 1); px.text(14, 13, String(m.level), PAL.gold, 2, 'start', PAL.line)
  px.blocks(30, 16, 70, 4, (m.xp - base) / (next - base), m.color, { cell: 2, gap: 1 })
  px.text(160, 16, Math.round((m.xp - base) / (next - base) * 100) + '% P/ LV ' + (m.level + 1), PAL.sub, 1, 'end')
  return px.svg('class="svg-card rpg-hud" role="img" aria-label="Type Wizard, nível 21, TypeScript, 62% para o nível 22"')
}
const sheet = RD.charSheet(m, t.char.portrait).replace('<svg ', '<svg class="svg-card" role="img" aria-label="Ficha do herói com radar de atributos" ')

let html = fs.readFileSync(FILE, 'utf8')
const CAPTION = '<p>Type Wizard · Observatório das Runas</p></figure>'
const scene = '<div class="pxa a-cls-wizard" role="img" aria-label="Type Wizard dispara sua magia no observatório e descansa entre as ações"></div>'

if (!html.includes('rpg-hud')) {
  // 1) faixa sob o cenário na aba "Mesmo layout"
  if (!html.includes(CAPTION)) throw new Error('legenda do RPG não encontrada')
  html = html.replace(CAPTION, hud() + '</figure>')
  html = html.replace('</style>', '.profile-rpg .rpg-hud{width:100%;max-width:495px;margin-top:0}.profile-rpg .pxa{margin-bottom:0}.fichabox{display:flex;flex-direction:column}.fichabox{justify-content:center;background:#111637}.fichabox svg.svg-card{width:100%!important;max-width:none!important;height:auto!important}.treemap-wide{grid-column:1/-1}@media(max-width:740px){.fichabox{margin-top:12px}}\n</style>')

  // 2) nova aba: copia a aba "Mesmo layout" e troca a linha do RPG por [cenário + faixa | ficha]
  const a = html.indexOf('<section role="tabpanel" id="panel-mesmo"')
  const b = html.indexOf('</section>', a) + '</section>'.length
  let panel = html.slice(a, b)
  panel = panel.replaceAll('panel-mesmo', 'panel-ficha').replaceAll('tab-mesmo', 'tab-ficha').replace(' ><div class="reason"><h2>Mesmo layout</h2>', ' hidden><div class="reason"><h2>Mesmo layout + ficha</h2>')
  panel = panel.replace(/<p>O Tux animado[^<]*<\/p>/, '<p>Igual ao Mesmo layout, mas o Coding RPG ganha a ficha do herói ao lado: retrato, nível, XP e o radar de seis atributos. O treemap desce para uma linha própria.</p>')
  const fs0 = panel.indexOf('<figure class="profile-feature profile-rpg">')
  const fs1 = panel.indexOf('<figure class="profile-feature profile-treemap">')
  const rpgFig = panel.slice(fs0, fs1)
  const tmEnd = panel.indexOf('</figure>', fs1) + '</figure>'.length
  const tmFig = panel.slice(fs1, tmEnd).replace('profile-treemap"', 'profile-treemap treemap-wide"')
  panel = panel.slice(0, fs0) + rpgFig + `<figure class="profile-feature fichabox"><figcaption>Ficha do herói</figcaption>${sheet}</figure>` + tmFig + panel.slice(tmEnd)
  html = html.slice(0, b) + panel + html.slice(b)
  // botão da aba logo depois da primeira
  const btn = '<button type="button" role="tab" id="tab-ficha" aria-controls="panel-ficha" aria-selected="false" tabindex="-1"><strong>Mesmo layout + ficha</strong><span>Tux, carrossel, RPG com ficha e treemap</span></button>'
  const k = html.indexOf('<button type="button" role="tab" id="tab-sobre"')
  html = html.slice(0, k) + btn + html.slice(k)
}

// 3) treemap com a MESMA proporção do cenário + faixa (165x104): as duas colunas ficam sempre da mesma altura, sem vão.
const LANGS = [['TypeScript', 29.2, '#3178c6'], ['JavaScript', 27.3, '#f1e05a'], ['Python', 26.4, '#3572A5'], ['HTML', 11.6, '#e34c26'], ['CSS', 3.5, '#563d7c'], ['Shell', 1.9, '#89e051']]
function treemap() {
  const px = new Px(165, 104)
  px.card('LINGUAGENS', { accent: PAL.cyan, right: 'TREEMAP' })
  const rects = []
  const split = (items, x, y, w, h, vert) => {
    if (items.length === 1) return rects.push({ it: items[0], x, y, w, h })
    const f = items[0][1] / items.reduce((s, i) => s + i[1], 0)
    if (vert) { const ww = Math.round(w * f); rects.push({ it: items[0], x, y, w: ww, h }); split(items.slice(1), x + ww, y, w - ww, h, !vert) }
    else { const hh = Math.round(h * f); rects.push({ it: items[0], x, y, w, h: hh }); split(items.slice(1), x, y + hh, w, h - hh, !vert) }
  }
  split(LANGS, 8, 21, 149, 58, true)
  for (const r of rects) {
    px.rect(r.x, r.y, r.w, r.h, PAL.line); px.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, r.it[2])
    px.rect(r.x + 1, r.y + 1, r.w - 2, 1, 'rgba(255,255,255,.4)'); px.rect(r.x + 1, r.y + r.h - 2, r.w - 2, 1, 'rgba(0,0,0,.28)')
    if (r.w > 26 && r.h > 12) px.text(r.x + 3, r.y + 3, r.it[0].toUpperCase().slice(0, Math.floor((r.w - 4) / 4)), '#101020', 1)
    if (r.w > 26 && r.h > 20) px.text(r.x + 3, r.y + 10, Math.round(r.it[1]) + '%', '#101020', 1)
  }
  const ABBR = { TypeScript: 'TS', JavaScript: 'JS', Python: 'PY', HTML: 'HTML', CSS: 'CSS', Shell: 'SH' }
  LANGS.forEach(([name, pct, color], i) => {
    const x = 8 + (i % 3) * 50, y = 85 + Math.floor(i / 3) * 9, ab = ABBR[name]
    px.rect(x, y, 3, 3, color); px.text(x + 5, y - 1, ab, PAL.text, 1); px.text(x + 5 + px.tw(ab) + 3, y - 1, String(pct).replace('.', ',') + '%', PAL.sub, 1)
  })
  return px.svg('class="svg-card tm16" role="img" aria-label="Treemap de linguagens do perfil: TypeScript 29,2%, JavaScript 27,3%, Python 26,4%, HTML 11,6%, CSS 3,5%, Shell 1,9%"')
}
if (!html.includes('tm16')) {
  const a = html.indexOf('<figure class="profile-feature profile-treemap">')
  if (a < 0) throw new Error('treemap não encontrado')
  const b = html.indexOf('</figure>', a) + '</figure>'.length
  html = html.slice(0, a) + '<figure class="profile-feature profile-treemap"><figcaption>Top Languages</figcaption>' + treemap() + '</figure>' + html.slice(b)
  html = html.replace('</style>', '.profile-treemap svg.tm16{width:100%!important;max-width:none!important;height:auto!important;object-fit:fill!important;display:block}\n</style>')
}
const DARK = '.profile-rpg svg.rpg-hud{width:100%!important;max-width:none!important;height:auto!important;object-fit:fill!important}/*dark*/.profile-cards.exact-pair{align-items:start!important}.profile-feature{background:#080b22!important;border-color:#3a49b0!important}.profile-feature p,.profile-feature figcaption{background:#0c1030!important}.exact-mock,.mock{background:#070a1f!important}.profile-rpg .pxa,.profile-rpg .rpg-hud{display:block;margin:0}.profile-rpg .rpg-hud{margin-top:-1px}.fichabox{justify-content:flex-start!important;background:#080b22!important}.tool-window{background:#060920!important}\n'
if (!html.includes('/*dark*/')) html = html.replace('</style>', DARK + '</style>')
fs.writeFileSync(FILE, html)
console.log('ok', Math.round(html.length / 1024) + 'KB', 'rpg-hud:', (html.match(/rpg-hud/g) || []).length)
