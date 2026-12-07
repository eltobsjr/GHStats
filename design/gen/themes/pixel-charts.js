const C = require('../cards16')
const { Px, PAL } = require('../pxui')
const { extend } = require('./pixel-engine')

function legend(px, langs, top) {
  langs.forEach((lang, i) => {
    const x = 8 + (i % 2) * 78
    const y = top + Math.floor(i / 2) * 9
    px.rect(x, y, 5, 5, lang.color)
    px.text(x + 8, y, lang.name.toUpperCase(), PAL.text)
    px.text(x + 70, y, Math.round(lang.pct) + '%', PAL.sub, 1, 'end')
  })
}

function languageRanges(langs, size) {
  const total = langs.reduce((sum, lang) => sum + lang.pct, 0)
  let end = 0
  let cumulative = 0
  return langs.map(lang => {
    const start = end
    cumulative += lang.pct
    end = Math.round(cumulative * size / total)
    return { start, end, color: lang.color }
  })
}

function langStack(langs) {
  const px = new Px(165, 76)
  px.card('LINGUAGENS', { accent: PAL.cyan, right: 'FAIXA 100%' })
  px.rect(7, 25, 151, 14, PAL.line)
  for (const { start, end, color } of languageRanges(langs, 149)) {
    px.rect(8 + start, 26, end - start, 12, color)
    px.rect(8 + start, 26, end - start, 2, 'rgba(255,255,255,.35)')
  }
  legend(px, langs, 44)
  return px.svg()
}

function langWaffle(langs) {
  const px = new Px(165, 82)
  px.card('LINGUAGENS', { accent: PAL.cyan, right: 'WAFFLE' })
  const total = langs.reduce((sum, lang) => sum + lang.pct, 0)
  const quotas = langs.map(lang => lang.pct * 100 / total)
  const blocks = quotas.map(Math.floor)
  const byRemainder = quotas.map((_, i) => i).sort((a, b) =>
    (quotas[b] - blocks[b]) - (quotas[a] - blocks[a]))
  const remainder = 100 - blocks.reduce((sum, n) => sum + n, 0)
  byRemainder.slice(0, remainder).forEach(i => blocks[i]++)
  for (const { start, end, color } of languageRanges(langs.map((lang, i) => ({ ...lang, pct: blocks[i] })), 100)) {
    for (let i = start; i < end; i++) {
      const x = 9 + Math.floor(i / 10) * 5
      const y = 22 + (9 - i % 10) * 5
      px.rect(x, y, 4, 4, color)
      px.rect(x, y, 4, 1, 'rgba(255,255,255,.4)')
    }
  }
  langs.forEach((lang, i) => {
    const y = 22 + i * 8
    px.rect(72, y, 5, 5, lang.color)
    px.text(81, y, lang.name.toUpperCase(), PAL.text)
    px.text(157, y, blocks[i] + '%', PAL.sub, 1, 'end')
  })
  px.text(72, 73, '1 BLOCO = 1%', PAL.sub)
  return px.svg()
}

function langTreemap(langs) {
  const px = new Px(165, 106)
  legend(px, langs, 76)
  return extend(C.langTreemap(langs), 228, 318).slice(0, -6) + px.parts.join('') + '</svg>'
}

const heatColors = ['#252b66', '#1f4d3a', '#2f8a5a', '#4be08a', '#b8ffd2']
const hourColors = ['#252b66', '#35307a', '#6a52d6', '#a98bff', '#e3d5ff']

function heat(weeks, total) {
  const px = new Px(165, 66)
  px.card('CONTRIBUICOES', { accent: PAL.green, right: total + ' NO ANO' })
  weeks.forEach((week, i) => week.forEach((level, day) => {
    px.rect(12 + i * 8 / 3, 21 + day * 5, 2, 4, heatColors[level])
  }))
  ;['JAN', 'ABR', 'JUL', 'OUT'].forEach((month, i) => px.text(7 + i * 38, 57, month, PAL.sub))
  return px.svg()
}

function hours(grid) {
  const px = new Px(165, 75)
  px.card('HORARIOS', { accent: PAL.purple, right: 'DOM-SAB x 0-23H' })
  grid.forEach((row, day) => {
    px.text(8, 21 + day * 6, 'DSTQQSS'[day], PAL.sub)
    row.forEach((count, hour) => px.rect(15 + hour * 6, 21 + day * 6, 5, 5, hourColors[Math.ceil(count / 2)]))
  })
  for (const hour of [0, 6, 12, 18, 23]) {
    px.text(15 + hour * 6 + (hour === 23 ? 5 : 0), 64, hour + 'H', PAL.sub, 1, hour === 23 ? 'end' : 'start')
  }
  return px.svg()
}

function graveyard(data) {
  const source = extend(C.graveyard(data), 240, 276)
  // O placar começa depois da cena para manter as cinco flores visíveis.
  const score = source.indexOf('<rect x="12" y="198"')
  return source.slice(0, score) + '<g transform="translate(0 33)">' + source.slice(score, -6) + '</g></svg>'
}

module.exports = { langStack, langWaffle, langTreemap, heat, heatColors, hours, hourColors, graveyard }
