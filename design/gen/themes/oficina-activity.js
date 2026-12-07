const { amber, teal, seam, cream, rect, dot, path, text, label, tile, bar, frame } = require('./oficina-engine')

const greens = ['#e6d7bc', '#bcc5a0', '#82976b', '#4d795f', '#285f57']
const ambers = ['#eadcc3', '#dfbe88', '#c99155', '#ad6732', '#81451f']

function matrix(rows, x, y, dx, dy, colors, level) {
  return rows.map((row, j) => row.map((v, i) =>
    rect(x + i * dx, y + j * dy, dx - 1.4, dy - 2, colors[level(v)], 1.5)).join('')).join('')
}

function heatmap(weeks, total) {
  const rows = weeks[0].map((_, day) => weeks.map(week => week[day]))
  const months = ['JAN', 'ABR', 'JUL', 'OUT'].map((m, i) => label(36 + i * 104, 81, m)).join('')
  const scale = greens.map((c, i) => rect(372 + i * 12, 174, 10, 10, c, 2)).join('')
  return frame('heatmap', 'Contribuições', total + ' NO ANO', 210,
    months + matrix(rows, 36, 89, 8, 11, greens, v => v) +
    label(363, 183, '−', 'end') + scale + label(444, 183, '+'))
}

function streak({ currentStreak, longestStreak }) {
  const flame = path('M72 78c9 21-16 22-16 40 0 12 9 20 21 20 13 0 23-8 23-21 0-10-5-17-12-25 1 11-3 14-5 16 1-14-2-23-11-30Z', 'none', amber) +
    path('M77 111c-2 7-9 10-9 16a9 9 0 0 0 18 0c0-5-5-11-9-16Z', 'none', '#efb765')
  return frame('streak', 'Streak', '', 195,
    dot(77, 109, 41, '#ead6b5') + flame +
    text(131, 119, currentStreak, { size: 51, color: teal, attrs: 'font-weight="700"' }) +
    label(133, 137, 'DIAS SEGUIDOS') + tile(349, 72, 110, 70, amber) +
    label(404, 95, 'RECORDE', 'middle') +
    text(404, 125, longestStreak, { size: 29, color: amber, anchor: 'middle', attrs: 'font-weight="700"' }) +
    bar(36, 155, 423, 12, currentStreak / longestStreak, teal))
}

function hours(grid) {
  const weekdays = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']
  const ticks = [0, 6, 12, 18, 23]
  return frame('hours', 'Horários', 'DOM–SÁB × 0–23H', 229,
    matrix(grid, 72, 74, 16.1, 17, ambers, v => Math.min(4, Math.ceil(v / 2))) +
    weekdays.map((day, i) => label(36, 86 + i * 17, day)).join('') +
    ticks.map(hour => label(79 + hour * 16.1, 208, hour + 'H', 'middle')).join(''))
}

function activity(values) {
  const max = Math.max(...values)
  const scale = Math.max(50, Math.ceil(max / 50) * 50)
  const x = 66, base = 183, height = 105, step = 35
  const points = values.map((v, i) => [x + i * step, base - v / scale * height])
  const line = points.slice(1).map(([px, py]) => `L${px} ${py}`).join('')
  const start = `M${points[0].join(' ')}${line}`
  const guides = [0, 1, 2, 3].map(i => {
    const y = base - i * height / 3
    return label(55, y + 4, Math.round(i * scale / 3), 'end') +
      path(`M${x} ${y}H459`, seam, 'none', 'stroke-dasharray="3 4"')
  }).join('')
  const months = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']
  return frame('activity', 'Últimos 12 Meses', '', 231,
    guides + path(start + `V${base}H${x}Z`, 'none', '#c4d1b4', 'opacity=".72"') +
    path(start, teal, 'none', 'stroke-width="2" stroke-linejoin="round"') +
    points.map(([px, py], i) => `<g><title>${months[i]}: ${values[i]}</title>${dot(px, py, 4, cream)}${dot(px, py, 2.5, teal)}</g>`).join('') +
    months.map((m, i) => label(x + i * step, 204, m, 'middle')).join(''))
}

function owl(d) {
  const bands = [['MANHÃ', d.morning], ['TARDE', d.afternoon], ['NOITE', d.evening], ['MADRUG', d.night]]
  const max = Math.max(...bands.map(([, n]) => n))
  const badge = tile(36, 70, 109, 119, teal) + dot(90, 115, 34, '#e9d5b3') +
    path('M65 94l13 6q12-7 24 0l13-6-2 24q-2 22-23 22t-23-22Z', 'none', teal) +
    [80, 100].map(x => dot(x, 113, 9, cream) + dot(x, 113, 4, teal) + dot(x + 1, 112, 1, cream)).join('') +
    path('M86 121h8l-4 6Z', 'none', '#efb765') + label(90, 172, 'CORUJA!', 'middle', teal)
  return frame('owl', 'Night Owl', d.pct + '% NOITE', 216, badge + bands.map(([name, n], i) => {
    const y = 83 + i * 30
    return label(162, y + 4, name) +
      bar(232, y - 5, 180, 11, n / max, i < 2 ? amber : teal) + label(459, y + 4, n, 'end')
  }).join(''))
}

module.exports = M => ({
  heatmap: () => heatmap(M.weeks, M.streak.totalContributions),
  streak: () => streak(M.streak),
  hours: () => hours(M.grid),
  activity: () => activity(M.activity),
  owl: () => owl(M.owl),
})
