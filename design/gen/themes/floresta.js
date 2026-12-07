const { stack } = require('../stack')
const { frame, panel, text, label, bar, dot, leaf, fmt, amber, moss, muted } = require('./floresta-engine')

const stackItems = ['java', 'spring', 'cplusplus', 'python', 'javascript', 'typescript', 'dart', 'flutter',
  'html5', 'css3', 'react', 'nextjs', 'angular', 'postgresql', 'arduino', 'raspberrypi']

function stats({ M: { stats: data } }) {
  const tiles = [
    ['ESTRELAS', data.totalStars, amber], ['COMMITS', data.totalCommits, moss],
    ['SEGUIDORES', data.followers, '#96d3be'], ['REPOS', data.totalRepos, '#c9e8c0'],
  ]
  return frame('stats', 168, 'GitHub Stats', '@' + data.name, () => tiles.map(([name, value, color], i) => {
    const x = 25 + i * 113
    const mid = x + 53
    return panel(x, 63, 105, 82, '#527459') + leaf(mid - 7, 80, .75, 0, color) +
      text(mid, 111, fmt(value), { size: 26, weight: 800, align: 'middle' }) + label(mid, 131, name, 'middle')
  }).join(''))
}

function repos({ M, LC }) {
  const top = M.repos.slice(0, 5)
  return frame('repos', 247, 'Top repositórios', 'Estrelas', () => top.map((repo, i) => {
    const y = 61 + i * 32
    const color = LC[repo.language] || muted
    return panel(25, y, 445, 27, i === 0 ? '#6a6740' : undefined) +
      text(38, y + 18, i + 1, { size: 12, color: i === 0 ? amber : muted }) +
      dot(67, y + 13.5, 3.5, color) + text(79, y + 18, repo.name, { weight: 650 }) +
      bar(252, y + 10, 145, 7, repo.stargazers_count / top[0].stargazers_count, amber) +
      text(455, y + 18, fmt(repo.stargazers_count), { align: 'end', color: amber, weight: 700 })
  }).join(''))
}

const renderers = {
  stats, repos,
  ...require('./floresta-langs'),
  ...require('./floresta-activity'),
  ...require('./floresta-personality'),
  ...require('./floresta-rpg'),
  stack: () => stack(stackItems, { theme: 'floresta', labels: true }),
}

module.exports = {
  id: 'floresta',
  name: 'Floresta Lanterna',
  tag: 'musgo, folhas, luz de lanterna e vagalumes',
  cards(ctx) {
    return ctx.CARD_KEYS.filter(([key]) => Object.hasOwn(renderers, key))
      .map(([key, title]) => ({ key, title, html: renderers[key](ctx) }))
  },
}
