const { stack } = require('../stack')
const { C, label, caption, rect, path, tile, meter, frame } = require('./cyberpunk-engine')

const renderers = {
  ...require('./cyberpunk-langs'),
  ...require('./cyberpunk-activity'),
  ...require('./cyberpunk-personality'),
  ...require('./cyberpunk-rpg'),
  stats({ M }) {
    const { stats: data } = M
    const metrics = [
      ['STARS', data.totalStars, C.yellow, 'M0 -8l2 6 6 0-5 4 2 6-5-4-5 4 2-6-5-4h6z'],
      ['COMMITS', data.totalCommits, C.cyan, 'M-9 0h5m8 0h5M-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0'],
      ['FOLLOW', data.followers, C.pink, 'M-3 -4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M-7 8v-2l3-4h8l3 4v2z'],
      ['REPOS', data.totalRepos, C.violet, 'M-7 -7H6V7H-7zM-4 -7V7M-1 -2h4'],
    ]
    const body = metrics.map(([name, value, color, icon], i) => {
      const x = 22 + i * 114
      return tile(x, 62, 109, 85, color) +
        `<g transform="translate(${x + 16} 82)">${path(icon, color, 'none', 1.5)}</g>` +
        caption(x + 30, 86, name) +
        label(x + 54, 125, value.toLocaleString('pt-BR'), { align: 'middle', size: 28, weight: 800, mono: false }) +
        rect(x + 8, 140, 38, 2, color)
    }).join('')
    return frame('stats', 166, 'GITHUB.STATS', '[' + data.name + ']', body)
  },
  repos({ M, LC }) {
    const max = Math.max(...M.repos.map(repo => repo.stargazers_count), 1)
    const body = M.repos.slice(0, 5).map((repo, i) => {
      const y = 59 + i * 29
      return tile(22, y, 451, 25, i === 0 ? '#776028' : C.line) +
        label(34, y + 17, String(i + 1).padStart(2, '0'), { color: i === 0 ? C.yellow : C.sub }) +
        rect(60, y + 7, 3, 11, LC[repo.language] || C.sub) +
        label(72, y + 17, repo.name) +
        meter(224, y + 8, 172, 9, repo.stargazers_count / max, C.yellow) +
        label(455, y + 17, '★ ' + repo.stargazers_count, { color: C.yellow, align: 'end' })
    }).join('')
    return frame('repos', 220, 'TOP REPOS', '', body, C.yellow)
  },
  stack() {
    return stack(['java', 'spring', 'cplusplus', 'python', 'javascript', 'typescript', 'dart', 'flutter',
      'html5', 'css3', 'react', 'nextjs', 'angular', 'postgresql', 'arduino', 'raspberrypi'],
    { theme: 'cyberpunk', labels: true })
      .replace(/\b(cg|cb|cs)\b/g, 'cyberpunk-stack-$1')
  },
}

module.exports = {
  id: 'cyberpunk',
  name: 'Cyberpunk Noturno',
  tag: 'neon, cantos cortados, glitch e scanlines',
  cards(ctx) {
    return ctx.CARD_KEYS.filter(([key]) => Object.hasOwn(renderers, key))
      .map(([key, title]) => ({ key, title, html: renderers[key](ctx) }))
  },
}
