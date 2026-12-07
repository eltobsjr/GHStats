const { ink, paper, red, rule, type, small, rect, path, circle, bar, issue, fmt } = require('./papel-engine')

const density = ['#e3dbcd', '#c9a78d', '#ad755c', '#98462f', '#75251e']
const scale = (x, y) => small(x, y, 'MENOS') +
  density.map((color, i) => rect(x + 43 + i * 11, y - 8, 9, 9, color)).join('') +
  small(x + 104, y, 'MAIS')

function heatmap(weeks, contributions) {
  const body = weeks.map((week, i) => week.map((value, j) =>
    rect(28 + i * 8.29, 100 + j * 12, 6.6, 10, density[value])).join('')).join('')
  const months = ['JAN', 'ABR', 'JUL', 'OUT'].map((label, i) => small(28 + i * 13 * 8.29, 89, label)).join('')
  return issue('heatmap', 235, 'Contribuições', 'NO ANO',
    months + body + path('M28 192H467', rule) +
    type(28, 214, fmt(contributions) + ' contribuições', { weight: 700 }) + scale(326, 212))
}

function streak(d) {
  const flame = path('M55 151C32 151 26 130 39 114c2 10 7 9 10 4 5-8 9-19 7-35 19 12 29 31 26 46-2 13-13 22-27 22Z', red, 1, red) +
    path('M55 147c-9 0-13-10-8-17 2 4 5 5 8 0 4-6 4-10 4-14 13 13 11 31-4 31Z', paper, 1, paper)
  return issue('streak', 206, 'Sequência', 'STREAK', flame +
    type(104, 126, d.currentStreak, { size: 54, weight: 700 }) + small(107, 149, 'DIAS SEGUIDOS') +
    type(467, 126, d.longestStreak, { size: 35, weight: 700, anchor: 'end' }) +
    small(467, 149, 'RECORDE', 'end') +
    bar(28, 167, 439, 10, d.currentStreak / d.longestStreak) +
    rect(28, 167, 439, 10, 'none', ink, .7))
}

function hours(grid) {
  const days = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']
  const body = grid.map((row, d) => {
    const y = 98 + d * 16
    return small(28, y + 11, days[d]) + row.map((value, h) =>
      rect(64 + h * 16.85, y, 14.85, 13, density[Math.min(4, Math.ceil(value / 2))])).join('')
  }).join('')
  const labels = [0, 6, 12, 18, 23].map(h => small(71 + h * 16.85, 88, h + 'h', 'middle')).join('')
  return issue('hours', 251, 'Horários de código', '0–23H', body + labels + scale(326, 229))
}

function activity(values) {
  const max = Math.max(...values)
  const ceiling = Math.ceil(max / 50) * 50
  const baseline = 208
  const points = values.map((v, i) => [67 + i * 34.6, baseline - v / ceiling * 116])
  const line = points.slice(1).reduce((d, [x, y], i) => d + `H${(x + points[i][0]) / 2}V${y}H${x}`, 'M' + points[0].join(' '))
  const guides = Array.from({ length: ceiling / 50 + 1 }, (_, i) => {
    const y = baseline - i * 50 / ceiling * 116
    return path(`M60 ${y}H467`, rule, .6) + small(52, y + 4, i * 50, 'end')
  }).join('')
  const months = ['JAN', 'MAR', 'MAI', 'JUL', 'SET', 'NOV'].map((m, i) => small(points[i * 2][0], 229, m, 'middle')).join('')
  const marks = points.map(([x, y], i) => `<g><title>${values[i]}</title>${circle(x, y, 3.1, paper, red)}</g>`).join('')
  const hatch = '<pattern id="papel-activity-hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="#a92c25" stroke-opacity=".26"/></pattern>'
  return issue('activity', 253, 'Últimos 12 meses', 'ATIVIDADE',
    guides + path(line + `V${baseline}H${points[0][0]}Z`, 'none', 0, 'url(#papel-activity-hatch)') +
    path(line, red, 2) + marks + months, hatch)
}

function owl(d) {
  const bands = [['Manhã', d.morning], ['Tarde', d.afternoon], ['Noite', d.evening], ['Madrugada', d.night]]
  const max = Math.max(...bands.map(([, v]) => v))
  const moon = circle(95, 130, 49, '#ded5c3') +
    path('M68 99l12 9q15-12 30 0l12-9v35q0 31-27 31t-27-31Z', ink, 1, ink) +
    circle(84, 123, 10, paper) + circle(107, 123, 10, paper) +
    circle(86, 124, 4, ink) + circle(105, 124, 4, ink) +
    path('M91 135h9l-4.5 7Z', red, 1, red) +
    path('M81 149l4 4 4-4m5 0l4 4 4-4m5 0l4 4 4-4', paper, .8)
  const body = bands.map(([label, value], i) => {
    const y = 94 + i * 32
    return type(171, y, label, { weight: 700 }) +
      bar(267, y - 11, 156, 12, value / max, i >= 2 ? red : ink) +
      small(467, y, value, 'end')
  }).join('')
  return issue('owl', 221, 'Night Owl', d.pct + '% NOITE',
    moon + small(95, 194, 'CORUJA!', 'middle') + path('M153 76V195', rule) + body)
}

module.exports = { heatmap, streak, hours, activity, owl }
