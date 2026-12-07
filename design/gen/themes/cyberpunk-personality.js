const { escape } = require('../../../lib/svg')
const { C, label, caption, rect, path, tile, frame } = require('./cyberpunk-engine')

const moods = [
  ['feat', 'FEAT', 'CONSTRUTOR', C.cyan, 'M-17 -5l5-4 5 4m14 0l5-4 5 4M-8 8q8 10 16 0'],
  ['fix', 'FIX', 'CAÇADOR DE BUGS', '#ff9b6d', 'M-18 -8h12m12 0h12M-13-4v3m26-3v3M-7 10l7-3 7 3'],
  ['refactor', 'REFAT', 'FAXINEIRO', C.violet, 'M-17 -5h9m16 0h9M-6 9H6'],
  ['docs', 'DOCS', 'ESCRIBA', '#8cc8ff', 'M-19 -9h15v9h-15zm23 0h15v9H4zM-4-5h8M-6 9H6'],
  ['chaos', 'CAOS', 'AGENTE DO CAOS', C.pink, 'M-18-9l10 8m-10 0l10-8M8-9l10 8M8-1l10-8M-9 6H9l-4 9H-5z'],
  ['wip', 'WIP', 'ETERNO RASCUNHO', C.yellow, 'M-17 -4h10m14 0h10M-4 10h8M20-1l4 7-4 3-3-3z'],
]

function mood({ M: { mood: data } }) {
  const [key, name, title, color, expression] = moods.reduce((a, b) =>
    data.counts[a[0]] >= data.counts[b[0]] ? a : b)
  const max = Math.max(1, ...Object.values(data.counts))
  const pct = moodKey => Math.round(data.counts[moodKey] / Math.max(1, data.total) * 100) + '%'
  const portrait = tile(22, 59, 129, 154, color) +
    path('M36 77v-6h10m81 0h10v6M36 151v6h10m81 0h10v-6', color) +
    `<g transform="translate(87 115)">${path('M-32 38v-14l13-9h38l13 9v14z', C.line, '#26153a', 2)}
      ${path('M-25-20l9-9h32l9 9v29l-13 14h-24l-13-14z', color, '#26183b', 2)}
      ${path('M-29-16v-10l11-10h35l11 10v7h-11l-8-7-13 7h-14l-5 6z', color, '#49306b')}
      ${path(expression, C.ink, 'none', 2)}</g>` +
    label(87, 180, pct(key), { align: 'middle', size: 21, weight: 800 }) +
    label(87, 199, name, { align: 'middle', color })
  const bars = moods.map(([k, tag, , ink], i) => {
    const x = 170 + i * 51
    const segments = Array.from({ length: 10 }, (_, j) => {
      const fraction = Math.max(0, Math.min(1, data.counts[k] / max * 10 - j))
      const y = 170 - j * 9
      return rect(x, y, 34, 6, C.line) + rect(x, y + (1 - fraction) * 6, 34, 6 * fraction, ink)
    }).join('')
    return segments + label(x + 17, 193, tag, { size: 11, align: 'middle', color: ink }) +
      caption(x + 17, 209, pct(k), 'middle')
  }).join('')
  return frame('mood', 233, 'COMMIT MOOD', data.total + ' COMMITS',
    portrait + label(170, 73, title, { size: 13, weight: 800 }) + bars, C.pink)
}

const dnaColors = { frontend: C.cyan, backend: '#63ffb5', infra: C.yellow, data: C.violet, systems: C.pink }

function dna({ M: { dna: data } }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1])
  const length = 36
  const sum = entries.reduce((acc, [, value]) => acc + value, 0)
  let boundary = 0
  const colors = entries.flatMap(([key, value]) => {
    const start = Math.round(boundary)
    boundary += length * value / sum
    return Array(Math.round(boundary) - start).fill(dnaColors[key])
  })
  const coordinates = colors.map((color, i) => {
    const angle = (i + 1) * Math.PI / 7
    const wave = Math.sin(angle) * 32
    return { x: 30 + i * 12.4, a: 122 + wave, b: 122 - wave, color, front: Math.cos(angle) >= 0 }
  })
  const strands = ['a', 'b'].map(side => coordinates.slice(1).map(({ x, [side]: y, front }, i) => {
    const prev = coordinates[i]
    const isFront = front === (side === 'a')
    return path(`M${prev.x} ${prev[side]}L${x} ${y}`, isFront ? C.ink : '#755ba7', 'none', isFront ? 3 : 2)
  }).join('')).join('')
  const ladder = coordinates.map(({ x, a, b, color }) =>
    path(`M${x} ${a}V${b}`, color, 'none', 2) +
    rect(x - 1.5, (a + b) / 2 - 1.5, 3, 3, color)).join('')
  const legend = entries.map(([key, value], i) => {
    const x = 22 + 91 * i
    return tile(x, 173, 86, 49, dnaColors[key]) +
      label(x + 43, 194, value + '%', { align: 'middle', size: 17, weight: 800 }) +
      caption(x + 43, 211, key.toUpperCase(), 'middle')
  }).join('')
  return frame('dna', 241, 'DEVELOPER DNA', 'GENOMA', caption(23, 69, entries[0][0].toUpperCase() + ' DOMINANTE') +
    ladder + strands + legend)
}

function graveyard({ M: { graveyard: data } }) {
  const buildings = [21, 39, 28, 51, 36, 24, 33, 54, 39, 23, 31, 50, 67, 51, 37, 22]
    .map((height, i) => {
      const x = 23 + i * 28
      return rect(x, 151 - height, 23, height, i % 2 ? '#1b1235' : '#180f2d') +
        rect(x + 6, 155 - height, 2, 7, '#804089') + rect(x + 13, 165 - height, 2, 5, '#503377')
    }).join('')
  const graves = data.dead.slice(0, 4).map((name, i) => {
    const x = 42 + i * 83, y = 121 + (i % 2) * 8
    return `<g><title>${escape(name)}</title>` +
      path(`M${x} ${y + 49}v-39l9-10h39l9 10v39z`, C.violet, '#21174a') +
      path(`M${x + 7} ${y + 9}h43M${x - 6} ${y + 49}h69`, '#735ba8') +
      label(x + 28, y + 25, 'RIP', { color: C.violet, align: 'middle', weight: 800 }) +
      caption(x + 28, y + 40, name.slice(0, 4).toUpperCase(), 'middle') + '</g>'
  }).join('')
  const ghosts = data.dormant.slice(0, 2).map((name, i) =>
    `<g transform="translate(${146 + i * 166} ${80 + i * 16})"><title>${escape(name)}</title>
    ${path('M0 24V9L6 0h15l6 9v15l-5-4-4 4-5-4-5 4-4-4z', C.cyan, '#144658')}
    ${rect(7, 9, 4, 6, C.ink)}${rect(17, 9, 4, 6, C.ink)}</g>`).join('')
  const flowers = data.active.slice(0, 5).map((name, i) => {
    const x = 386 + i * 15, y = 152 + (i % 2) * 17
    return `<g><title>${escape(name)}</title>${path(`M${x} ${y}v14m0-3l5-3m-5 3l-4-2`, '#63ffb5')}` +
      path(`M${x - 4} ${y}l4-4 4 4-4 4z`, C.pink, C.pink) + rect(x - 1, y - 1, 2, 2, C.yellow) + '</g>'
  }).join('')
  const legend = [['VIVOS', data.active.length, '#63ffb5'], ['DORMINDO', data.dormant.length, C.cyan],
    ['RIP', data.dead.length, C.violet]].map(([name, value, color], i) => {
    const x = 22 + i * 152
    return tile(x, 207, 147, 26, color) + rect(x + 12, 217, 6, 6, color) +
      caption(x + 26, 224, name) + label(x + 131, 224, value, { align: 'end', color })
  }).join('')
  const scene = rect(22, 58, 451, 137, '#110b22') +
    `<circle cx="419" cy="90" r="24" fill="#361644" stroke="${C.pink}"/>` +
    path('M397 83h44m-46 8h48m-47 8h46', '#864477') + buildings +
    rect(22, 151, 451, 44, '#121426') +
    path('M22 151h451M22 166h451m-451 16h451M129 151l-43 44m113-44l-24 44m97-44v44m63-44l20 44m13-44l60 44',
      '#30244d') + graves + ghosts + flowers + path('M22 58H473V195H22Z', C.line)
  return frame('graveyard', 251, 'PROJECT GRAVEYARD', data.dead.length + ' RIP', scene + legend, C.violet)
}

module.exports = { mood, dna, graveyard }
