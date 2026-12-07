const { pink, peach, cyan, lavender, fmt, pct, text, label, rect, dot, line, panel, bar, frame } = require('./synthwave-engine')

const heatColors = ['#3c2659', '#75438d', '#b35caa', '#f58bbb', '#ffc882']
const hourColors = ['#3c2659', '#5c4693', '#7465be', '#b5a1ff', '#91edf5']

function cells(matrix, x, y, column, row, cw, ch, colors, level = value => value) {
  return matrix.map((values, j) => values.map((value, i) =>
    rect(x + i * column, y + j * row, cw, ch, colors[level(value)], 1.6)
  ).join('')).join('')
}

function heatmap({ M }) {
  const rows = M.weeks[0].map((_, day) => M.weeks.map(week => week[day]))
  const months = [['JAN', 0], ['ABR', 13], ['JUL', 26], ['OUT', 39]]
  const body = panel(24, 62, 447, 133) +
    months.map(([month, week]) => label(36 + week * 8, 83, month)).join('') +
    cells(rows, 36, 93, 8, 10, 6, 8, heatColors) +
    label(341, 181, 'MENOS', { anchor: 'end', size: 9 }) +
    heatColors.map((color, i) => rect(350 + i * 12, 172, 9, 9, color, 2)).join('') +
    label(418, 181, 'MAIS', { size: 9 })
  return frame('heatmap', 270, 'Contribuições', fmt(M.streak.totalContributions) + ' NO ANO', body, 247.5)
}

function streak({ M }) {
  const { currentStreak, longestStreak } = M.streak
  const flame = `<g transform="translate(40 76)">
    <path d="M31 0c6 18 19 23 19 39a25 25 0 0 1-50 0c0-10 4-18 12-24-2 11 1 15 5 17C26 22 27 13 31 0Z" fill="#ff83b8"/>
    <path d="M27 29c2 10 10 13 10 21a12 12 0 0 1-24 0c0-7 5-10 7-16 0 6 2 8 4 8 2-5 3-8 3-13Z" fill="#ffbe73"/>
  </g>`
  const body = panel(24, 63, 447, 133) + flame +
    text(110, 122, fmt(currentStreak), { size: 47, weight: 800, italic: true }) +
    label(113, 144, 'DIAS SEGUIDOS') +
    label(454, 96, 'RECORDE', { anchor: 'end', fill: peach }) +
    text(454, 130, fmt(longestStreak), { size: 30, anchor: 'end', fill: peach, weight: 800, italic: true }) +
    bar(113, 165, 341, 9, currentStreak / longestStreak, pink)
  return frame('streak', 271, 'Streak', '', body, 383)
}

function hours({ M }) {
  const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']
  const ticks = [0, 6, 12, 18, 23]
  const body = panel(24, 61, 447, 157) +
    days.map((day, i) => label(38, 89 + i * 16, day, { size: 9 })).join('') +
    cells(M.grid, 73, 78, 16, 16, 13, 13, hourColors, value => Math.min(4, Math.ceil(value / 2))) +
    ticks.map(hour => label(79 + hour * 16, 204, hour + 'H', { anchor: 'middle', size: 9 })).join('')
  return frame('hours', 292, 'Horários', 'DOM–SÁB × 0–23H', body, 131)
}

function activity({ M }) {
  const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']
  const ceiling = Math.ceil(Math.max(...M.activity) / 50) * 50 || 50
  const bottom = 198
  const height = 113
  const points = M.activity.map((value, i) => [66 + i * 34, bottom - value / ceiling * height])
  const curve = points.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join('')
  const axes = [0, 1, 2, 3].map(i => {
    const y = bottom - i / 3 * height
    return line(`M57 ${y}H455`, '#79538a', 1, 'stroke-dasharray="3 4"') +
      label(51, y + 3, Math.round(i / 3 * ceiling), { anchor: 'end', size: 8, spacing: 0 })
  }).join('')
  const body = '<linearGradient id="synthwave-activity-area" x2="0" y2="100%"><stop stop-color="#83eff8" stop-opacity=".47"/><stop offset="1" stop-color="#83eff8" stop-opacity=".03"/></linearGradient>' +
    panel(24, 61, 447, 168) + axes +
    `<path d="${curve}V${bottom}H66Z" fill="url(#synthwave-activity-area)"/>` +
    line(curve, cyan, 2.3, 'stroke-linejoin="round"') +
    points.map(([x, y], i) => `<g><title>${months[i]} · ${M.activity[i]}</title>${dot(x, y, 3, '#e4fcff')}</g>` +
      label(x, 215, months[i], { anchor: 'middle', size: 8, spacing: .25 })).join('')
  return frame('activity', 303, 'Últimos 12 meses', '', body, 340)
}

function owl({ M }) {
  const d = M.owl
  const bands = [['MANHÃ', d.morning, peach], ['TARDE', d.afternoon, '#ffa18a'], ['NOITE', d.evening, lavender], ['MADRUG.', d.night, pink]]
  const max = Math.max(...bands.map(([, value]) => value))
  const owlShape = '<path d="M46 82l15 8a30 30 0 0 1 30 0l15-8v29c0 19-13 32-30 32s-30-13-30-32Z" fill="#4b2b6c" stroke="#c7a3ff" stroke-width="1.5"/>' +
    dot(63, 108, 10, '#e7c4ff') + dot(89, 108, 10, '#e7c4ff') +
    dot(65, 109, 4, '#24103b') + dot(87, 109, 4, '#24103b') +
    '<path d="M71 119h10l-5 8Z" fill="#ffbe73"/>'
  const body = panel(24, 63, 105, 143, '#8655a0') + owlShape +
    text(76, 171, pct(d.pct), { size: 24, weight: 800, anchor: 'middle', italic: true }) +
    label(76, 189, 'CORUJA!', { anchor: 'middle', fill: lavender }) +
    panel(144, 63, 327, 143) + bands.map(([name, value, color], i) => {
      const y = 90 + i * 33
      return label(158, y, name, { size: 9, spacing: .7 }) +
        bar(230, y - 8, 172, 7, value / max, color) +
        text(454, y, value, { anchor: 'end', fill: color, weight: 700 })
    }).join('')
  return frame('owl', 281, 'Night Owl', pct(d.pct) + ' NOITE', body, 386)
}

module.exports = { heatmap, streak, hours, activity, owl }
