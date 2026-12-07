const { escape } = require('../../../lib/svg')
const { frame, text, label, dot, rect, line, leaf, panel, pct, moss, muted, amber } = require('./floresta-engine')

const moods = [
  ['feat', 'FEAT', 'Construtor', '#a8c982', 'M44 53q6-8 12 0m13 0q6-8 12 0', 'M53 64Q62 80 73 64Z'],
  ['fix', 'FIX', 'Caçador de bugs', '#e3a471', 'M49 48v7m26-7v7', 'M54 69q8-6 17-2'],
  ['refactor', 'REFAT', 'Faxineiro', '#c1aed6', 'M48 48v7m26-7v7', 'M56 68h13'],
  ['docs', 'DOCS', 'Escriba', '#9acabb', 'M41 46h17v12H41zm25 0h17v12H66zm-8 4h8', 'M55 67q7 6 15 0'],
  ['chaos', 'CAOS', 'Agente do caos', '#de9582', 'M44 47l11 10m0-10-11 10m25-10 11 10m0-10-11 10', 'M53 65q10-5 20 0v7H53Z'],
  ['wip', 'WIP', 'Eterno rascunho', '#e6c87a', 'M43 53h13m13 0h13', 'M58 69q5-6 11 0'],
]

function portrait(x, y, [, , , color, eyes, mouth]) {
  return `<g transform="translate(${x} ${y})">
  ${dot(62, 52, 45, '#263c2b')}
  <path d="M23 58Q19 29 53 11Q64 1 77 12Q106 26 101 59L91 75Q112 80 116 100H8Q12 80 33 75Z" fill="#52694b" stroke="${color}" stroke-opacity=".65"/>
  <path d="M31 51Q34 22 62 22Q88 22 94 50Q83 84 61 84Q39 83 31 51Z" fill="#e5b68c"/>
  <path d="M31 49Q33 28 49 22Q64 14 85 27Q90 32 93 45Q73 39 68 33Q53 43 31 49Z" fill="#513b2c"/>
  <path d="${eyes}" stroke="#30271e" fill="none" stroke-width="2.5" stroke-linecap="round"/>
  <path d="${mouth}" stroke="#7b3e32" fill="none" stroke-width="2.5" stroke-linecap="round"/>
  ${dot(42, 63, 3, '#ce866d')}${dot(82, 63, 3, '#ce866d')}
  ${leaf(86, 29, .76, -60, color)}<path d="M37 89Q61 99 84 89" stroke="#9ab280" fill="none"/>
  </g>`
}

function mood({ M: { mood: data } }) {
  const top = moods.reduce((a, b) => data.counts[a[0]] >= data.counts[b[0]] ? a : b)
  const max = data.counts[top[0]]
  const share = (key) => pct(Math.round(100 * data.counts[key] / data.total))
  return frame('mood', 270, 'Commit Mood', data.total + ' commits', () =>
    panel(25, 65, 139, 178, '#526c4c') + portrait(33, 73, top) +
    text(94, 206, share(top[0]), { size: 29, align: 'middle', weight: 800 }) +
    label(94, 226, top[1], 'middle') +
    text(184, 81, top[2], { size: 17, color: top[3], weight: 750 }) +
    moods.map(([key, name, , color], i) => {
      const x = 184 + i * 48
      const lit = Math.round(data.counts[key] / max * 7)
      const blocks = Array.from({ length: 7 }, (_, j) =>
        rect(x, 191 - j * 14, 34, 10, j < lit ? color : '#253d2e', 3)).join('')
      return blocks + label(x + 17, 221, name, 'middle') +
        text(x + 17, 239, share(key), { size: 12, align: 'middle', color })
    }).join(''))
}

const dnaColors = { frontend: '#91c6b4', backend: '#afd083', infra: '#f2bd63', data: '#c2add6', systems: '#e4a38b' }

function dna({ M }) {
  const entries = Object.entries(M.dna).sort((a, b) => b[1] - a[1])
  function point(i, direction) {
    return [30 + i * 12.1, 128 + direction * 28 * Math.sin((i + .8) * Math.PI / 6)]
  }
  let acc = 0
  const colors = entries.flatMap(([key, value]) => {
    const start = Math.round(acc)
    acc += value * .36
    return Array(Math.round(acc) - start).fill(dnaColors[key])
  })
  const rungs = colors.map((color, i) => line(...point(i, 1), ...point(i, -1), color)).join('')
  const strands = [-1, 1].map(direction => `<path d="${colors.map((_, i) =>
    (i === 0 ? 'M' : 'L') + point(i, direction).join(' ')).join('')}" fill="none" stroke="${direction === 1 ? '#d8e6b6' : '#6b9a73'}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>`).join('')
  return frame('dna', 250, 'Developer DNA', 'Genoma', () =>
    label(26, 75, entries[0][0].toUpperCase() + ' DOMINANTE') + rungs + strands +
    entries.map(([key, value], i) => {
      const x = 25 + i * 90
      return panel(x, 171, 85, 56) + rect(x + 27, 177, 31, 2, dnaColors[key], 1) +
        text(x + 42.5, 202, pct(value), { size: 19, weight: 750, align: 'middle' }) +
        label(x + 42.5, 217, key.toUpperCase(), 'middle')
    }).join(''))
}

function graveyard({ M: { graveyard: data } }) {
  return frame('graveyard', 306, 'Project Graveyard', data.dead.length + ' RIP', (id) => {
    const sky = `<defs><clipPath id="${id}-glade">${rect(25, 64, 445, 178, '#fff', 12)}</clipPath></defs>
    <g clip-path="url(#${id}-glade)">
    ${rect(25, 64, 445, 178, '#162c28')}${dot(398, 99, 33, `url(#${id}-light)`)}${dot(398, 99, 14, '#e6d6a5')}
    <path d="M25 164Q124 120 244 161T470 146V242H25Z" fill="#244238"/>
    <path d="M25 194Q145 158 260 185T470 172V242H25Z" fill="#2c4936"/>
    <path d="M25 216Q166 195 276 216T470 203V242H25Z" fill="#203d2c"/>
    <path d="M52 222Q64 163 47 135L33 115M53 148Q51 125 73 108L80 87M57 158Q71 151 83 135M46 135L37 134" stroke="#142720" stroke-width="8" fill="none" stroke-linecap="round"/>
    </g>`
    const stones = data.dead.map((name, i) => {
      const x = 86 + i * 77, y = 157 + i % 2 * 12
      return `<g><title>${escape(name)}</title><path d="M${x} ${y + 47}v-32q0-17 31-17t31 17v32z" fill="#81918b" stroke="#b0bcb0"/>
      <path d="M${x + 5} ${y + 43}v-26q0-13 26-13t26 13v26" stroke="#667a72" fill="none"/>` +
      text(x + 31, y + 20, 'RIP', { align: 'middle', color: '#192d25', weight: 800, size: 11 }) +
      text(x + 31, y + 35, name, { align: 'middle', color: '#16291f', weight: 700, size: 10 }) + '</g>'
    }).join('')
    const ghosts = data.dormant.map((name, i) => `<g transform="translate(${205 + i * 119} ${104 - i * 9})"><title>${escape(name)}</title>
      <path d="M0 29V14Q0 0 14 0T28 14V29L21 24L14 30L7 24Z" fill="#c7ded2" opacity=".94"/>
      ${dot(9, 12, 2, '#29463a')}${dot(19, 12, 2, '#29463a')}</g>`).join('')
    const flowers = data.active.map((name, i) => {
      const x = 380 + i * 17, y = 233 - i % 2 * 8
      return `<g><title>${escape(name)}</title>${line(x, y, x, y - 11, moss)}${leaf(x, y - 4, .28, -29)}
        ${dot(x, y - 12, 4, i % 2 === 0 ? '#e3a8b6' : amber)}${dot(x, y - 12, 1.6, '#fff0bc')}</g>`
    }).join('')
    const score = [['VIVOS', data.active.length, moss], ['DORMINDO', data.dormant.length, '#c7ded2'], ['RIP', data.dead.length, '#aebbb0']]
    return sky + stones + ghosts + flowers + rect(25, 64, 445, 178, 'none', 12, '#466554') +
      panel(25, 250, 445, 33) + score.map(([name, count, color], i) => {
        const x = 49 + i * 148
        return dot(x, 266, 4, color) + label(x + 12, 270, name) + text(x + 99, 270, count, { color: muted, weight: 750 })
      }).join('')
  })
}

module.exports = { mood, dna, graveyard }
