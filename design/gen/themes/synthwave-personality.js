const { escape } = require('../../../lib/svg')
const { pink, peach, cyan, lavender, pct, text, label, rect, dot, line, panel, frame } = require('./synthwave-engine')

const moods = [
  { key: 'feat', label: 'FEAT', title: 'Construtor', color: '#a9efd0', hair: '#704482' },
  { key: 'fix', label: 'FIX', title: 'Caçador de bugs', color: peach, hair: '#443372' },
  { key: 'refactor', label: 'REFAT', title: 'Faxineiro', color: lavender, hair: '#8154cb' },
  { key: 'docs', label: 'DOCS', title: 'Escriba', color: cyan, hair: '#875365' },
  { key: 'chaos', label: 'CAOS', title: 'Agente do caos', color: pink, hair: '#9c3b69' },
  { key: 'wip', label: 'WIP', title: 'Eterno rascunho', color: '#ffe08d', hair: '#ae694a' },
]

const expressions = {
  feat: ['M28 50q5-9 10 0m12 0q5-9 10 0', 'M35 58h18q-9 14-18 0Z'],
  fix: ['M27 42l11 4m12 0 11-4M33 49v4m22-4v4', 'M38 64q6-8 12-6'],
  refactor: ['M26 44h12m13-3 9-3M33 48v5m22-5v5', 'M38 60q7 3 14-2'],
  docs: ['M25 47h16v9H25Zm22 0h16v9H47Zm-6 4h6m-15 1h4m17 0h4', 'M39 63h10'],
  chaos: ['M28 44l10 9m0-9-10 9m22-9 10 9m0-9-10 9', 'M32 59h24q-3 12-12 12-9 0-12-12Z'],
  wip: ['M28 50q5 4 10 1m12 0q5 3 10-2', 'M39 63q5-4 10 0'],
}

function face(mood) {
  const [eyes, mouth] = expressions[mood.key]
  return `<g transform="translate(46 79)">
    ${dot(44, 45, 46, '#301c4e')}
    <circle cx="44" cy="45" r="45" fill="none" stroke="${mood.color}" stroke-opacity=".45" stroke-dasharray="2 4"/>
    <path d="M11 90q1-20 24-22h18q23 2 24 22Z" fill="${mood.hair}" stroke="${mood.color}" stroke-opacity=".55"/>
    <path d="M36 60h16v17q-8 9-16 0Z" fill="#ce827f"/>
    <path d="M17 37q0-23 27-23t27 23v10q0 25-27 25T17 47Z" fill="#ffc1a9"/>
    <path d="M17 44q-6-7-1-20 6-18 27-17 22-4 29 15 4 13-3 23l-5-18q-6 11-34 8l-8 4-1 10Z" fill="${mood.hair}"/>
    ${line('M23 24q8-13 24-11m1 2q8-2 13 4', mood.color, 1.4, 'opacity=".6" stroke-linecap="round"')}
    ${line(eyes, '#311933', 2.3, 'stroke-linecap="round" stroke-linejoin="round"')}
    ${line(mouth, '#58283f', 2.3, 'stroke-linecap="round" stroke-linejoin="round"')}
    ${dot(25, 56, 3, '#ec8b95')}${dot(63, 56, 3, '#ec8b95')}
    ${mood.key === 'wip' ? '<path d="M66 43q-7 10 0 10t0-10Z" fill="#76d8f0"/>' : ''}
  </g>`
}

function mood({ M }) {
  const { counts, total } = M.mood
  const top = moods.reduce((a, b) => counts[a.key] >= counts[b.key] ? a : b)
  const max = counts[top.key]
  const equalizer = moods.map((entry, i) => {
    const x = 179 + i * 47
    const ratio = max ? counts[entry.key] / max : 0
    const lit = Math.round(ratio * 7)
    const bars = Array.from({ length: 7 }, (_, j) =>
      rect(x, 167 - j * 10, 27, 6.5, j < lit ? entry.color : '#442959', 1.8)).join('')
    return `<g><title>${entry.title} · ${counts[entry.key]} commits</title>${bars}
      ${label(x + 13.5, 190, entry.label, { anchor: 'middle', size: 9, spacing: .55, fill: entry.color })}
      ${text(x + 13.5, 209, pct(total ? Math.round(counts[entry.key] / total * 100) : 0), { size: 12, anchor: 'middle', weight: 700 })}
    </g>`
  }).join('')
  const body = panel(24, 63, 132, 162, top.color) + face(top) +
    text(90, 194, pct(total ? Math.round(max / total * 100) : 0), { size: 23, anchor: 'middle', weight: 800, italic: true }) +
    label(90, 211, top.label, { anchor: 'middle', fill: top.color }) +
    panel(168, 63, 303, 162) + text(179, 90, top.title, { size: 17, italic: true, weight: 800 }) + equalizer
  return frame('mood', 299, 'Commit Mood', total + ' COMMITS', body, 318)
}

const dnaColors = { frontend: cyan, backend: '#a9efd0', infra: peach, data: lavender, systems: pink }

function dna({ M }) {
  const entries = Object.entries(M.dna).sort(([, a], [, b]) => b - a)
  let end = 0
  const categories = entries.map(([name, value]) => ({ color: dnaColors[name], end: end += value }))
  const n = 36
  const y = (i, direction) => 133 + direction * Math.sin(i / 6 * Math.PI + .35) * 30
  const x = i => 39 + 417 * i / (n - 1)
  const rungs = Array.from({ length: n }, (_, i) => {
    const share = (i + .5) * end / n
    const { color } = categories.find(category => share < category.end) || categories.at(-1)
    return line(`M${x(i)} ${y(i, 1)}V${y(i, -1)}`, color, 3.8, 'opacity=".9" stroke-linecap="round"')
  }).join('')
  const strands = [1, -1].map(direction => {
    const points = Array.from({ length: 141 }, (_, i) => `${x(i / 4)} ${y(i / 4, direction)}`)
    const path = 'M' + points.join('L')
    return line(path, direction === 1 ? '#331945' : '#461e62', 6) +
      line(path, direction === 1 ? '#ffe2f4' : '#c3a5ff', 2.6)
  }).join('')
  const chips = entries.map(([name, value], i) => {
    const left = 24 + i * 91
    const color = dnaColors[name]
    return panel(left, 189, 83, 52, '#694484') +
      rect(left + 12, 189, 59, 2, color, 1) +
      text(left + 41.5, 214, pct(value), { size: 17, anchor: 'middle', weight: 800, italic: true }) +
      label(left + 41.5, 230, name.toUpperCase(), { size: 8, spacing: .55, anchor: 'middle', fill: color })
  }).join('')
  const body = panel(24, 62, 447, 115) +
    label(39, 83, entries[0][0].toUpperCase() + ' DOMINANTE', { fill: dnaColors[entries[0][0]] }) +
    rungs + strands + chips
  return frame('dna', 315, 'Developer DNA', 'GENOMA', body, 247.5)
}

function graveyard({ M }) {
  const { active, dormant, dead } = M.graveyard
  const sceneId = 'synthwave-graveyard-scene'
  const stars = [[47, 83], [67, 108], [107, 78], [173, 99], [225, 80], [285, 109], [316, 85], [433, 78], [450, 117]]
    .map(([x, y], i) => dot(x, y, i % 3 ? 1 : 1.5, '#efbded')).join('')
  const tombs = dead.slice(0, 4).map((name, i) => {
    const x = 59 + i * 102
    const y = i % 2 ? 154 : 143
    return `<g transform="translate(${x} ${y})">
      <ellipse cx="32" cy="65" rx="39" ry="6" fill="#180e31"/>
      <path d="M0 64V27a32 27 0 0 1 64 0v37Z" fill="#715393" stroke="#c3a1e1"/>
      ${line('M5 61V28a27 22 0 0 1 54 0v33', '#a180bf')}
      ${label(32, 32, 'RIP', { anchor: 'middle', fill: '#fff2fc' })}
      ${line('M14 39H50', '#c6a6dd')}
      ${text(32, 53, name, { size: 9, weight: 700, anchor: 'middle' })}
    </g>`
  }).join('')
  const ghosts = dormant.slice(0, 2).map((name, i) => `<g transform="translate(${139 + i * 143} ${94 + i * 9})">
    <title>${escape(name)}</title>
    <path d="M0 30V15a15 15 0 1 1 30 0v15l-5-4-5 4-5-4-5 4-5-4Z" fill="#dec7fb" fill-opacity=".83" stroke="#fff1ff"/>
    ${dot(10, 15, 2, '#422754')}${dot(20, 15, 2, '#422754')}
  </g>`).join('')
  const flowers = active.slice(0, 5).map((name, i) => {
    const x = 49 + i * 98 + (i % 2) * 21
    const y = 219 + i % 2 * 9
    return `<g><title>${escape(name)}</title>${line(`M${x} ${y}v12m0-5 5-3`, '#a9efd0', 1.4)}
      ${dot(x - 2.5, y, 2.5, pink)}${dot(x + 2.5, y, 2.5, pink)}${dot(x, y - 2.7, 2.4, pink)}${dot(x, y, 1.9, peach)}
    </g>`
  }).join('')
  const body = `<defs>
    <clipPath id="${sceneId}"><rect x="24" y="62" width="447" height="183" rx="9"/></clipPath>
    <mask id="${sceneId}-moon" maskUnits="userSpaceOnUse" x="375" y="78" width="46" height="46">${dot(398, 101, 23, 'white')}${dot(406, 94, 19, 'black')}</mask>
    <linearGradient id="${sceneId}-sky" x2="0" y2="100%"><stop stop-color="#291643"/><stop offset="1" stop-color="#773868"/></linearGradient>
  </defs>
  <g clip-path="url(#${sceneId})">
    ${rect(24, 62, 447, 183, `url(#${sceneId}-sky)`)}${stars}
    <g mask="url(#${sceneId}-moon)">${dot(398, 101, 23, '#f9c8cd')}</g>
    <path d="M24 149l62-30 49 22 52-26 71 33 54-27 71 22 88-25V245H24Z" fill="#392353"/>
    <path d="M24 174l67-15 57 11 86-10 76 13 66-20 95 15V245H24Z" fill="#291940"/>
    ${line('M24 232H471M24 242H471M180 171L131 245M312 173l53 72', '#744681', 1, 'opacity=".56"')}
    ${line('M40 173l4-28-8-13m8 13 11-8m-11 22-12-8', '#170e2d', 3.5, 'stroke-linecap="round"')}
    ${ghosts}${tombs}${flowers}
  </g>
  ${rect(24, 62, 447, 183, 'none', 9, 'stroke="#87579f"')}
  ${panel(24, 251, 447, 32)}
  ${[[44, '#a9efd0', 'VIVOS', active.length], [171, '#dec7fb', 'DORMINDO', dormant.length], [349, lavender, 'RIP', dead.length]].map(([x, color, name, value]) =>
    dot(x, 267, 3.5, color) + label(x + 12, 271, name + ' ' + value, { fill: color })).join('')}`
  return frame('graveyard', 357, 'Project Graveyard', dead.length + ' RIP', body, 388)
}

module.exports = { mood, dna, graveyard }
