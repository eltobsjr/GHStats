const { xml, ink, cream, amber, teal, seam, rect, dot, path, text, label, tile, frame } = require('./oficina-engine')

const moods = [
  ['feat', 'FEAT', 'Construtor', teal, '#6a4027', 'M-17 0q5-7 10 0m14 0q5-7 10 0 M-9 12q9 10 18 0Z'],
  ['fix', 'FIX', 'Caçador de Bugs', amber, '#46372e', 'M-17 -4l9 4m16 0 9-4 M-13 2v4m26-4v4 M-4 15h11'],
  ['refactor', 'REFAT', 'Faxineiro', '#866584', '#715655', 'M-13 -2v6m26-6v6 M-8 13q8 5 16 0'],
  ['docs', 'DOCS', 'Escriba', '#4e7888', '#865931', 'M-22 -4h18v12h-18Zm26 0h18v12h-18ZM-4 1h8m-9 13h10'],
  ['chaos', 'CAOS', 'Agente do Caos', '#a55040', '#a55040', 'M-17 -4l8 8m0-8-8 8m26-8 8 8m0-8-8 8 M-9 12q9-3 18 0v5q-9 6-18 0Z'],
  ['wip', 'WIP', 'Eterno Rascunho', '#94732d', '#9d7840', 'M-17 2h8m18 0h8 M-6 16q6-5 12 0 M21 2q7 11 0 11q-5 0 0-11Z'],
]
const share = (n, total) => Math.round(n / (total || 1) * 100) + '%'

function portrait(hair, expression, dye) {
  return `<g transform="translate(99 125)">` +
    dot(0, 0, 43, '#ebd7b7') +
    path('M-36 30q9-15 36-15t36 15q-36 24-72 0Z', 'none', dye) +
    path('M-8 14h16v12q-8 7-16 0Z', 'none', '#d9956d') +
    path('M-24 -14q24-22 48 0v19q-1 18-24 18T-24 5Z', 'none', '#edb88d') +
    path('M-25 1q-16-32 15-35 33-6 36 17l-3 18-6-17q-15 8-34 2Z', 'none', hair) +
    dot(-18, 9, 3, '#dc916e') + dot(18, 9, 3, '#dc916e') +
    path(expression, ink, 'none', 'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"') + '</g>'
}

function mood({ counts, total }) {
  const top = moods.reduce((best, entry) => counts[entry[0]] > counts[best[0]] ? entry : best)
  const [key, short, title, dye, hair, expression] = top
  const max = counts[key] || 1
  const levels = moods.map(([kind, name, , color], i) => {
    const x = 174 + i * 48, active = Math.round(counts[kind] / max * 7)
    return Array.from({ length: 7 }, (_, j) =>
      rect(x, 177 - 11 * j, 35, 8, j < active ? color : '#e6d5b8', 2)).join('') +
      label(x + 17.5, 205, name, 'middle') + text(x + 17.5, 223, share(counts[kind], total), { anchor: 'middle' })
  }).join('')
  return frame('mood', 'Commit Mood', total + ' COMMITS', 253,
    tile(36, 70, 126, 157, dye) + portrait(hair, expression, dye) +
    text(99, 195, share(counts[key], total), { size: 27, anchor: 'middle', color: dye, attrs: 'font-weight="700"' }) +
    label(99, 215, short, 'middle') +
    text(174, 86, title, { size: 20, color: teal, attrs: 'font-style="italic" font-weight="700"' }) + levels)
}

const dnaColors = { frontend: '#448482', backend: '#6d873f', infra: '#b16a29', data: '#79648d', systems: '#a75248' }
function dna(data) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1])
  let cumulative = 0
  const bounds = entries.map(([name, value]) => ({ name, end: cumulative += value }))
  const points = Array.from({ length: 73 }, (_, i) => {
    const angle = i * Math.PI / 12
    return [38 + 419 * i / 72, Math.sin(angle) * 33]
  })
  const strand = sign => points.map(([x, v]) => `${x} ${133 + v * sign}`).join('L')
  const rungs = points.filter((_, i) => i % 2 === 1).map(([x, v], i) => {
    const position = (i + .5) / 36 * cumulative
    return path(`M${x} ${133 + v}V${133 - v}`, dnaColors[bounds.find(b => position < b.end).name], 'none', 'stroke-width="3" stroke-linecap="round"')
  }).join('')
  const chips = entries.map(([name, value], i) => {
    const x = 36 + i * 85
    return tile(x, 182, 83, 55, dnaColors[name]) +
      text(x + 41.5, 209, value + '%', { size: 22, anchor: 'middle', attrs: 'font-weight="700"' }) +
      label(x + 41.5, 226, name.toUpperCase(), 'middle')
  }).join('')
  return frame('dna', 'Developer DNA', 'GENOMA', 263, label(36, 78, entries[0][0].toUpperCase() + ' DOMINANTE') +
    rungs + path('M' + strand(-1), '#8c5b3a', 'none', 'stroke-width="3.5" stroke-linecap="round"') +
    path('M' + strand(1), teal, 'none', 'stroke-width="3.5" stroke-linecap="round"') + chips)
}

function graveyard({ active, dormant, dead }) {
  const sky = rect(36, 70, 423, 139, '#243e3c', 5) + dot(416, 98, 17, '#efcf8c') + dot(423, 93, 15, '#243e3c') +
    [[102, 95], [137, 84], [206, 105], [289, 88], [366, 103]].map(([x, y]) => dot(x, y, 1.5, '#edc993')).join('') +
    path('M36 159q74-45 152-12t135 1q66-28 136-4v61q0 4-4 4H40q-4 0-4-4Z', 'none', '#466357') +
    path('M36 174q103-32 200 0t223-13v44q0 4-4 4H40q-4 0-4-4Z', 'none', '#304b43') +
    path('M58 185q8-26 2-58m1 22-12-18m13 12 12-21m-10 35 14-14', '#b18a62', 'none', 'stroke-width="3" stroke-linecap="round"')
  const stones = dead.slice(0, 4).map((name, i) => {
    const x = 85 + i * 84, y = i % 2 ? 143 : 134
    return `<g><title>${xml(name)}</title>` +
      path(`M${x} ${y + 58}v-34q0-24 30-24t30 24v34Z`, '#b49b78', '#ddcbb0', 'stroke-width="2"') +
      label(x + 30, y + 25, 'RIP', 'middle', teal) +
      text(x + 30, y + 44, name, { anchor: 'middle', size: 11 }) + '</g>'
  }).join('')
  const ghosts = dormant.slice(0, 2).map((name, i) => `<g transform="translate(${173 + i * 150} ${101 + 6 * i})"><title>${xml(name)}</title>
    <path d="M-12 21V12a12 12 0 0 1 24 0v9l-6-3-6 3-6-3Z" fill="#f1e1c6" opacity=".9"/>
    ${dot(-4, 11, 1.4, teal)}${dot(4, 11, 1.4, teal)}</g>`).join('')
  const flowers = active.slice(0, 5).map((name, i) => {
    const x = 368 + i * 17, y = 194 + i % 2 * 3
    return `<g><title>${xml(name)}</title>` + path(`M${x} ${y}v9l5-5`, '#b5c47b') +
      dot(x, y, 3, i % 2 ? '#dc9e76' : '#f1ce86') + '</g>'
  }).join('')
  const legend = [['VIVOS', active.length, '#6d873f'], ['DORMINDO', dormant.length, '#a48058'], ['RIP', dead.length, '#79604d']]
  return frame('graveyard', 'Project Graveyard', dead.length + ' RIP', 264,
    sky + stones + ghosts + flowers + rect(36, 216, 423, 24, cream, 4, `stroke="${seam}"`) +
    legend.map(([name, n, color], i) => dot(50 + i * 140, 228, 3.5, color) + label(60 + i * 140, 232, name + ' ' + n)).join(''))
}

module.exports = M => ({
  mood: () => mood(M.mood),
  dna: () => dna(M.dna),
  graveyard: () => graveyard(M.graveyard),
})
