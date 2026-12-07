const activity = require('./synthwave-activity')
const personality = require('./synthwave-personality')
const rpg = require('./synthwave-rpg')
const languages = require('./synthwave-langs')
const { stack } = require('../stack')
const { pink, peach, cyan, lavender, fmt, text, label, rect, dot, line, panel, bar, frame } = require('./synthwave-engine')

const stackItems = ['java', 'spring', 'cplusplus', 'python', 'javascript', 'typescript', 'dart', 'flutter',
  'html5', 'css3', 'react', 'nextjs', 'angular', 'postgresql', 'arduino', 'raspberrypi']

const star = 'M12 1l3.3 6.7 7.4 1.1-5.4 5.2 1.3 7.4-6.6-3.5-6.6 3.5 1.3-7.4-5.4-5.2 7.4-1.1Z'
function stats({ M }) {
  const d = M.stats
  const items = [
    ['STARS', d.totalStars, peach, star],
    ['COMMITS', d.totalCommits, cyan, 'M0 12h6m12 0h6M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z'],
    ['FOLLOW', d.followers, pink, 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM3 22a9 8 0 0 1 18 0Z'],
    ['REPOS', d.totalRepos, lavender, 'M4 2h16v20H4ZM4 17h16M8 6h8m-8 4h6'],
  ]
  const body = items.map(([name, value, color, icon], i) => {
    const x = 24 + 114 * i
    return panel(x, 66, 105, 92, color) +
      `<g transform="translate(${x + 42} 76) scale(.86)">${line(icon, color, 1.5, 'stroke-linejoin="round"')}</g>` +
      text(x + 52, 127, fmt(value), { size: 27, anchor: 'middle', weight: 800, italic: true }) +
      label(x + 52, 145, name, { anchor: 'middle', fill: color })
  }).join('')
  return frame('stats', 238, 'GitHub Stats', '@' + d.name, body, 247.5)
}

function repos({ M, LC }) {
  const max = Math.max(...M.repos.map(repo => repo.stargazers_count))
  const body = panel(24, 61, 447, 171) + M.repos.slice(0, 5).map((repo, i) => {
    const y = 85 + i * 32
    return label(38, y, String(i + 1).padStart(2, '0'), { fill: i === 0 ? peach : lavender }) +
      dot(68, y - 4, 3.5, M.langs.find(lang => lang.name === repo.language)?.color || LC[repo.language] || lavender) +
      text(80, y, repo.name, { size: 14, weight: 700 }) +
      bar(251, y - 10, 137, 8, repo.stargazers_count / max, i === 0 ? peach : pink) +
      `<g transform="translate(400 ${y - 11}) scale(.52)">${line(star, peach, 2)}</g>` +
      text(455, y, fmt(repo.stargazers_count), { anchor: 'end', fill: peach, weight: 700 }) +
      (i < 4 ? line(`M38 ${y + 9}H456`, '#533065') : '')
  }).join('')
  return frame('repos', 311, 'Top Repos', 'ESTRELAS', body, 386)
}

const renderers = {
  stats,
  ...languages,
  ...activity,
  ...personality,
  ...rpg,
  repos,
  stack: () => stack(stackItems, { theme: 'synthwave', labels: true }).replace('<text ', '<text font-style="italic" '),
}

function cards(ctx) {
  return ctx.CARD_KEYS.filter(([key]) => Object.hasOwn(renderers, key))
    .map(([key, title]) => ({ key, title, html: renderers[key](ctx) }))
}

module.exports = { id: 'synthwave', name: 'Synthwave Pôr do Sol', tag: 'Sol listrado, horizonte em grade e neon suave', cards }
