const { C, label, caption, rect, path, tile, meter, frame } = require('./cyberpunk-engine')

const intensity = ['#251a40', '#51317a', '#863abb', '#d941da', '#ff9ae9']
const contributions = ['#201837', '#173d5d', '#116781', '#13a8b9', '#42f7ff']
const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']

function heatmap({ M }) {
  const cells = M.weeks.map((week, i) => week.map((value, j) =>
    rect(48 + i * 8, 76 + j * 12, 6, 9, contributions[value])).join('')).join('')
  const months = ['JAN', 'ABR', 'JUL', 'OUT'].map((month, i) => {
    const x = 48 + i * 104
    return caption(x, 69, month) + path(`M${x - 1} 73v85`, C.line)
  }).join('')
  const legend = caption(328, 181, 'MENOS', 'end') +
    contributions.map((color, i) => rect(336 + i * 16, 172, 12, 10, color)).join('') +
    caption(422, 181, 'MAIS')
  const rowLabels = [1, 3, 5].map(i => caption(16, 84 + i * 12, days[i])).join('')
  return frame('heatmap', 202, 'CONTRIBUIÇÕES', M.streak.totalContributions.toLocaleString('pt-BR') + ' NO ANO',
    cells + months + rowLabels + legend)
}

function streak({ M: { streak: data } }) {
  const body = tile(22, 61, 76, 80, '#933578') +
    path('M59 70l5 17 7-5 6 16v13l-9 12H48l-9-12V98l10-12v11l10-12z', C.pink, '#71164e', 2) +
    path('M58 94l10 13-4 11H53l-4-10z', C.yellow, C.yellow) +
    label(116, 105, data.currentStreak, { size: 44, weight: 800 }) +
    caption(119, 126, 'DIAS SEGUIDOS') +
    path('M322 69v62', C.line) +
    caption(452, 82, 'RECORDE', 'end') +
    label(452, 121, data.longestStreak, { size: 30, color: C.yellow, align: 'end', weight: 800 }) +
    meter(22, 154, 451, 10, data.currentStreak / Math.max(1, data.longestStreak), C.pink)
  return frame('streak', 184, 'STREAK', '', body, C.pink)
}

function hours({ M: { grid } }) {
  const body = grid.map((row, i) => caption(21, 89 + i * 18, days[i]) +
    row.map((value, j) => rect(54 + j * 17.5, 76 + i * 18, 14, 14,
      intensity[Math.min(4, Math.ceil(value / 2))])).join('')).join('')
  const ticks = [0, 6, 12, 18, 23].map(hour => {
    const x = 61 + hour * 17.5
    return caption(x, 69, hour + 'H', 'middle')
  }).join('')
  return frame('hours', 227, 'HORÁRIOS', 'DOM–SÁB × 0–23H', body + ticks, C.pink)
}

function activity({ M: { activity: counts } }) {
  const peak = Math.max(1, ...counts)
  const upper = Math.ceil(peak / 30) * 30
  const baseline = 174
  const points = counts.map((count, i) => [52 + i * 37, baseline - count / upper * 104])
  const trace = points.reduce((d, [x, y], i) => d + (i ? `H${x}V${y}` : `M${x} ${y}`), '')
  const guides = [0, 1, 2, 3].map(i => {
    const y = baseline - i * 104 / 3
    return caption(42, y + 4, upper * i / 3, 'end') + path(`M48 ${y}h421`, C.line)
  }).join('')
  const ticks = ['JAN', 'MAR', 'MAI', 'JUL', 'SET', 'NOV'].map((month, i) =>
    caption(points[i * 2][0], 198, month, 'middle')).join('')
  const plot = path(trace + `V${baseline}H52Z`, 'none', '#13324a') +
    path(trace, C.cyan, 'none', 2) +
    points.map(([x, y], i) => `<g><title>${counts[i]} contribuições</title>${rect(x - 2, y - 2, 4, 4, C.ink)}</g>`).join('')
  return frame('activity', 218, 'ÚLTIMOS 12 MESES', '', guides + plot + ticks)
}

function owl({ M: { owl: data } }) {
  const bands = [['MANHÃ', data.morning, C.yellow], ['TARDE', data.afternoon, '#ffa962'],
    ['NOITE', data.evening, C.violet], ['MADRUG.', data.night, C.pink]]
  const max = Math.max(...bands.map(([, value]) => value), 1)
  const rows = bands.map(([name, value, color], i) => {
    const y = 73 + i * 29
    return caption(146, y + 10, name) + meter(210, y, 206, 12, value / max, color) +
      label(466, y + 10, value, { align: 'end' })
  }).join('')
  const portrait = tile(23, 64, 107, 112, C.violet) +
    path('M42 89l16 7h37l16-7v30l-16 15H58l-16-15zM50 104h20l-4 12H55zM83 104h20l-5 12H87zM72 118h9l-5 9z',
      C.violet, '#241440', 2) +
    rect(59, 107, 4, 5, C.yellow) + rect(91, 107, 4, 5, C.yellow) +
    label(76, 156, 'CORUJA!', { align: 'middle', color: C.violet, weight: 800 })
  return frame('owl', 196, 'NIGHT OWL', data.pct + '% NOITE', portrait + rows, C.violet)
}

module.exports = { heatmap, streak, hours, activity, owl }
