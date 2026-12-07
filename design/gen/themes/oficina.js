const { stack } = require('../stack')
const languages = require('./oficina-langs')
const activity = require('./oficina-activity')
const personality = require('./oficina-personality')
const rpg = require('./oficina-rpg')
const { amber, teal, seam, rect, dot, path, text, label, tile, bar, frame } = require('./oficina-engine')

const stackItems = ['java', 'spring', 'cplusplus', 'python', 'javascript', 'typescript', 'dart', 'flutter',
  'html5', 'css3', 'react', 'nextjs', 'angular', 'postgresql', 'arduino', 'raspberrypi']
const repoColors = { TypeScript: '#3178c6', JavaScript: '#aa7923', Shell: '#6f8645', Python: '#d89932', Go: '#408887' }
const symbols = [
  'M0 -9l2.6 6h6.4L4 1l2 7-6-4-6 4 2-7-5-4h6.4Z',
  'M0 -9v4m0 10v4m0-14a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
  'M0 -9a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM-8 8q0-7 8-7t8 7Z',
  'M-7 -8H8V8H-7Zm3 0V8m3-11h6m-6 4h5',
]
function stats(d) {
  const tiles = [['STARS', d.totalStars], ['COMMITS', d.totalCommits], ['FOLLOW', d.followers], ['REPOS', d.totalRepos]]
  return frame('stats', 'GitHub Stats', '@' + d.name, 183, tiles.map(([name, value], i) => {
    const x = 36 + i * 107, cx = x + 51, color = i % 2 ? teal : amber
    return tile(x, 69, 102, 87, color) + dot(cx, 91, 13, '#efe0c4') +
      path(symbols[i], color, 'none', `transform="translate(${cx} 91)" stroke-width="1.5" stroke-linejoin="round"`) +
      label(cx, 117, name, 'middle') +
      text(cx, 144, value.toLocaleString('en-US'), { size: 25, anchor: 'middle', attrs: 'font-weight="700"' })
  }).join(''))
}

function repos(list) {
  const body = list.slice(0, 5).map((r, i) => {
    const y = 72 + i * 29
    return rect(36, y, 423, 26, i % 2 ? '#ead7b6' : '#fbf3e2', 4) +
      label(51, y + 17, i + 1, 'middle', i === 0 ? amber : teal) +
      dot(70, y + 13, 4, repoColors[r.language] || teal) +
      text(82, y + 18, r.name) +
      bar(273, y + 9, 113, 8, r.stargazers_count / list[0].stargazers_count, amber) +
      path(symbols[0], amber, amber, `transform="translate(410 ${y + 13}) scale(.6)"`) +
      label(447, y + 17, r.stargazers_count, 'end')
  }).join('')
  return frame('repos', 'Top Repos', 'ESTRELAS', 242, body + path('M36 221H459', seam, 'none', 'stroke-dasharray="4 3"'))
}

function cards(ctx) {
  const { M } = ctx
  const renders = {
    ...languages(M.langs),
    ...activity(M),
    ...personality(M),
    ...rpg(ctx),
    stats: () => stats(M.stats),
    repos: () => repos(M.repos),
    stack: () => stack(stackItems, { theme: 'oficina', labels: true }),
  }
  return ctx.CARD_KEYS.filter(([key]) => renders[key]).map(([key, title]) => ({ key, title, html: renders[key]() }))
}

module.exports = { id: 'oficina', name: 'Oficina Acolhedora', tag: 'madeira, papel, costura e âmbar', cards }
