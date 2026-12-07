const { frame, label, text, line, rect, dot, bar, panel, leaf, fmt, amber, moss, muted, edge } = require('./floresta-engine')

const greens = ['#192e23', '#305340', '#4c7756', '#78a76f', '#bed28f']
const hoursColors = ['#192e23', '#4d5030', '#8b703c', '#be9250', '#f1c36d']
const intensity = (x, y, colors) =>
  label(x, y + 8, 'MENOS') + colors.map((c, i) => rect(x + 53 + i * 11, y, 8, 8, c, 2)).join('') +
  label(x + 112, y + 8, 'MAIS')

function heatmap({ M }) {
  return frame('heatmap', 212, 'Contribuições', fmt(M.streak.totalContributions) + ' no ano', () => {
    const grid = M.weeks.map((week, i) => week.map((value, d) =>
      rect(32 + i * 8.15, 88 + d * 12, 6.5, 9, greens[value], 2)).join('')).join('')
    const months = [['JAN', 0], ['ABR', 13], ['JUL', 26], ['OUT', 39]]
    return panel(23, 62, 449, 119) + grid +
      months.map(([name, i]) => label(32 + i * 8.15, 78, name)).join('') + intensity(276, 187, greens)
  })
}

function streak({ M: { streak: data } }) {
  const flame = `<path d="M65 129C39 125 40 106 53 93Q53 104 60 104Q54 88 71 74Q68 89 80 99C95 113 84 126 65 129Z" fill="#cd7b45"/><path d="M65 124Q54 120 59 110Q62 113 65 114Q62 104 72 98Q71 105 77 112Q81 122 65 124Z" fill="${amber}"/><path d="M48 133H83" stroke="#9d7646" stroke-width="2" stroke-linecap="round"/>`
  return frame('streak', 193, 'Streak', '', (id) =>
    dot(66, 108, 44, `url(#${id}-light)`) + flame +
    text(128, 114, fmt(data.currentStreak), { size: 44, weight: 800 }) + label(131, 135, 'DIAS SEGUIDOS') +
    text(464, 113, fmt(data.longestStreak), { align: 'end', size: 30, color: amber, weight: 750 }) +
    label(464, 135, 'RECORDE', 'end') + bar(130, 151, 335, 13, data.currentStreak / data.longestStreak, amber))
}

function hours({ M }) {
  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  const x = (h) => 76 + h * 15.7
  return frame('hours', 253, 'Horários de código', 'Dom–Sáb × 0–23h', () =>
    panel(25, 64, 445, 158) +
    M.grid.map((row, d) => {
      const y = 81 + d * 17
      return text(40, y + 10, days[d], { size: 11, color: muted }) +
        row.map((value, h) => rect(x(h), y, 12.5, 12, hoursColors[Math.min(4, Math.ceil(value / 2))], 3)).join('')
    }).join('') +
    [0, 6, 12, 18, 23].map(h => label(x(h) + 6, 212, h + 'H', 'middle')).join('') +
    intensity(276, 228, hoursColors))
}

function activity({ M }) {
  const points = M.activity.map((v, i) => [42 + i * 37, 180 - v / 150 * 105])
  const trace = points.map(([x, y], i) => i === 0 ? `M${x} ${y}` : `H${x}V${y}`).join('')
  return frame('activity', 229, 'Últimos 12 meses', '', (id) =>
    `<defs><linearGradient id="${id}-fill" x2="0%" y2="100%"><stop stop-color="#8dc88a" stop-opacity=".31"/><stop offset="1" stop-color="#8dc88a" stop-opacity=".04"/></linearGradient></defs>` +
    [75, 110, 145, 180].map(y => line(34, y, 462, y)).join('') +
    `<path d="${trace}V180H42Z" fill="url(#${id}-fill)"/><path d="${trace}" stroke="${moss}" stroke-width="2" stroke-linejoin="round" fill="none"/>` +
    points.map(([x, y], i) => `<g><title>${M.activity[i]}</title>${dot(x, y, 3.5, i === 11 ? amber : '#d6ebba')}</g>`).join('') +
    ['JAN', 'MAR', 'MAI', 'JUL', 'SET', 'NOV'].map((m, i) => label(42 + i * 74, 203, m, 'middle')).join(''))
}

function owl({ M: { owl: data } }) {
  const bands = [['Manhã', data.morning, '#eadb8d'], ['Tarde', data.afternoon, amber],
    ['Noite', data.evening, '#a7b3dd'], ['Madrug.', data.night, '#c3a0ce']]
  const max = Math.max(...bands.map(([, value]) => value))
  const bird = `<path d="M61 149Q53 138 60 113L57 98L73 105Q87 99 103 105L119 98L116 113Q124 139 113 151Q89 169 61 149Z" fill="#60654a" stroke="#a8a276"/>
    <path d="M64 138Q58 121 69 115Q80 109 88 121Q96 109 107 115Q118 121 112 138Q106 151 88 154Q69 151 64 138Z" fill="#d8cb9c"/>
    ${dot(76, 127, 5, '#15231b')}${dot(100, 127, 5, '#15231b')}${dot(77, 125, 1.5, '#fff1cf')}${dot(101, 125, 1.5, '#fff1cf')}
    <path d="M83 135H93L88 143Z" fill="#ad7343"/><path d="M52 156Q80 160 121 154" stroke="#6c7751" stroke-width="3" fill="none"/>${leaf(110, 156, .68, -36)}`
  return frame('owl', 226, 'Night Owl', data.pct + '% noite', () =>
    panel(25, 65, 127, 138, edge) + dot(92, 126, 41, '#24382a') + bird + label(88, 184, 'CORUJA!', 'middle') +
    bands.map(([name, value, color], i) => {
      const y = 81 + i * 33
      return text(174, y + 11, name, { color: muted }) + bar(249, y + 1, 164, 12, value / max, color) +
        text(467, y + 11, value, { align: 'end', weight: 750 })
    }).join(''))
}

module.exports = { heatmap, streak, hours, activity, owl }
