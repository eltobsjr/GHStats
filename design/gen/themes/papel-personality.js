const { escape } = require('../../../lib/svg')
const { ink, paper, red, type, small, rect, path, circle, tile, issue, percent } = require('./papel-engine')
const { allocate } = require('./papel-langs')

const moods = [
  ['feat', 'FEAT', 'Construtor', red, 'M64 131q6-7 12 0m19 0q6-7 12 0M75 144q10 13 21 0Z'],
  ['fix', 'FIX', 'Caçador de bugs', '#493b35', 'M66 124l9 4m21 0l9-4m-35 7v3m31-3v3m-27 14q7-6 18-2'],
  ['refactor', 'REFAT', 'Faxineiro', '#806146', 'M70 128v5m31-5v5m-23 13h15'],
  ['docs', 'DOCS', 'Escriba', '#5d655f', 'M62 126h18v10H62zM91 126h18v10H91zM80 130h11m-13 17h15'],
  ['chaos', 'CAOS', 'Agente do caos', '#82231d', 'M66 128l9 8m0-8l-9 8m30-8l9 8m0-8l-9 8M74 145q10 23 23 0Z'],
  ['wip', 'WIP', 'Eterno rascunho', '#956945', 'M64 133h12m19 0h12m-30 15q8-5 17 0m15-14q8 11 0 10Z'],
]

function portrait(expression, color) {
  return tile(28, 73, 115, 111, '#e8decc') +
    circle(85, 128, 43, '#d9c9af') +
    path('M43 177q4-20 29-23h26q25 3 29 23Z', ink, 1, color) +
    path('M59 121q0-25 26-25t26 25v17q-3 21-26 23-23-2-26-23Z', ink, 1.4, '#f1dac0') +
    path('M58 132q-7-10-3-24 5-21 29-22 28 0 32 24l-5 20-6-18q-13 6-29-8-5 12-17 13Z', ink, 1, color) +
    path('M82 139l4 1 2-3', '#805c49', 1) +
    path(expression, ink, 1.8) +
    path('M65 139l5-2m-3 5l5-2m28 0l5-2m-3 5l5-2', red, .8)
}

function mood(d) {
  const max = Math.max(...Object.values(d.counts))
  const [key, label, title, color, expression] = moods.find(([k]) => d.counts[k] === max)
  const equalizer = moods.map(([k, name, , tint], i) => {
    const x = 165 + i * 51
    const value = d.counts[k]
    const lit = Math.round(value / max * 7)
    return Array.from({ length: 7 }, (_, j) => rect(x, 184 - j * 11, 36, 8, j < lit ? tint : '#ded5c6')).join('') +
      small(x + 18, 214, name, 'middle') + small(x + 18, 232, percent(value / d.total * 100), 'middle', ink)
  }).join('')
  return issue('mood', 255, 'Commit Mood', d.total + ' COMMITS',
    portrait(expression, color) + type(85, 214, percent(d.counts[key] / d.total * 100), { size: 25, weight: 700, anchor: 'middle' }) +
    small(85, 232, label, 'middle', color) + type(165, 92, title, { size: 21, weight: 700 }) + equalizer)
}

const dnaInk = { frontend: red, backend: '#473830', infra: '#9a6c38', data: '#616147', systems: '#775668' }

function dna(d) {
  const entries = Object.entries(d).sort((a, b) => b[1] - a[1])
  const rungs = allocate(entries.map(([, value]) => value), 36)
    .flatMap((count, i) => Array(count).fill(dnaInk[entries[i][0]]))
  const points = Array.from({ length: 145 }, (_, i) => {
    const phase = i / 48 * Math.PI * 2 + Math.PI / 6
    const wave = Math.sin(phase) * 31
    return [32 + i * 3, 139 + wave, 139 - wave, Math.cos(phase)]
  })
  const rail = (j, a, b, color) => path(points.slice(a, b + 1).map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[j]).join(''), color, 2.3)
  const rungsSvg = rungs.map((color, i) => {
    const [x, a, b] = points[i * 4 + 2]
    return path(`M${x} ${a}V${b}`, color, 4)
  }).join('')
  const front = points.slice(1).map(([, , , depth], i) => rail(depth > 0 ? 1 : 2, i, i + 1, ink)).join('')
  const legend = entries.map(([key, value], i) => {
    const x = 28 + i * 89
    return rect(x, 190, 83, 3, dnaInk[key]) +
      type(x + 41.5, 219, percent(value), { size: 23, weight: 700, anchor: 'middle' }) +
      small(x + 41.5, 237, key.toUpperCase(), 'middle')
  }).join('')
  return issue('dna', 260, 'Developer DNA', 'GENOMA',
    small(28, 86, entries[0][0].toUpperCase() + ' DOMINANTE') +
    rail(1, 0, 144, '#9d8f7d') + rail(2, 0, 144, '#9d8f7d') + rungsSvg + front + legend)
}

function graveyard(d) {
  const hills = path('M29 178Q105 135 170 164T307 154Q388 124 466 159V231H29Z', '#9c8d76', .8, '#d5c9b4') +
    path('M29 190Q96 165 164 185T303 179Q390 154 466 184V231H29Z', '#86755e', .8, '#bdb199')
  const tree = path('M52 210l4-52-13-15-6-18 11 12 12 7 5-19-4-20 9 14 1 21 14-7 11-18-5 19-19 15-5 61Z', ink, 1, '#342a23')
  const graves = d.dead.slice(0, 4).map((name, i) => {
    const x = 94 + i * 81
    const y = 146 + i % 2 * 10
    return path(`M${x} 218V${y + 19}q0-19 35-19t35 19V218Z`, ink, 1.4, '#e2d9c8') +
      path(`M${x + 5} 215V${y + 21}q0-16 30-16t30 16V215Z`, '#8d7e69', .7) +
      small(x + 35, y + 27, 'RIP', 'middle', red) + type(x + 35, y + 45, name, { size: 12, weight: 700, anchor: 'middle' })
  }).join('')
  const ghosts = d.dormant.slice(0, 2).map((name, i) => {
    const x = 228 + i * 108, y = 100 + i * 4
    return `<g transform="translate(${x} ${y})"><title>${escape(name)}</title>` +
      path('M-13 24V10a13 13 0 0 1 26 0v14l-6-4-7 4-7-4Z', '#6e6252', 1, paper) +
      circle(-4, 10, 1.5, ink) + circle(4, 10, 1.5, ink) + '</g>'
  }).join('')
  const flowers = d.active.slice(0, 5).map((name, i) => {
    const x = 413 + i * 10, y = 215 + i % 2 * 5
    return `<g><title>${escape(name)}</title>` + path(`M${x} ${y + 9}v-12m0 8l-4-3m4 1l5-3`, '#43392c') +
      circle(x, y - 3, 3.2, red) + circle(x, y - 3, 1, paper) + '</g>'
  }).join('')
  return issue('graveyard', 281, 'Project Graveyard', d.dead.length + ' RIP',
    rect(28, 75, 439, 157, '#e9decb') + circle(420, 105, 18, '#f7eed7', '#ac9b82') +
    hills + tree + graves + ghosts + flowers + rect(28, 75, 439, 157, 'none', ink) +
    small(28, 255, 'VIVOS ' + d.active.length, 'start', red) +
    small(247.5, 255, 'DORMINDO ' + d.dormant.length, 'middle') +
    small(467, 255, 'RIP ' + d.dead.length, 'end'))
}

module.exports = { mood, dna, graveyard }
