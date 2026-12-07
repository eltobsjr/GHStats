const { stack } = require('../stack')
const langs = require('./papel-langs')
const activity = require('./papel-activity')
const personality = require('./papel-personality')
const { renderRpg } = require('./papel-rpg')
const { ink, red, rule, type, small, path, tile, bar, issue, fmt } = require('./papel-engine')

function stats(d) {
  const columns = [
    ['Estrelas', d.totalStars], ['Commits', d.totalCommits],
    ['Seguidores', d.followers], ['Repos', d.totalRepos],
  ]
  const body = columns.map(([label, value], i) => {
    const x = 28 + i * 111
    return tile(x, 76, 106, 71) +
      type(x + 53, 114, fmt(value), { size: 29, weight: 700, anchor: 'middle', fill: i === 0 ? red : ink }) +
      small(x + 53, 133, label.toUpperCase(), 'middle')
  }).join('')
  return issue('stats', 178, 'The GitHub Gazette', '@' + d.name, body)
}

function repos(list) {
  const body = small(28, 79, 'REPOSITÓRIO') + small(465, 79, 'ESTRELAS', 'end') +
    list.map((repo, i) => {
      const y = 104 + i * 29
      return path(`M28 ${y + 8}H467`, rule, .65) + small(31, y, i + 1, 'start', red) +
        type(53, y, repo.name, { weight: 700 }) +
        small(175, y, repo.language) +
        bar(267, y - 10, 144, 9, repo.stargazers_count / list[0].stargazers_count, i === 0 ? red : ink) +
        type(465, y, fmt(repo.stargazers_count), { size: 16, anchor: 'end' })
    }).join('')
  return issue('repos', 248, 'Top repositórios', 'TOP 5', body)
}

const stackItems = [
  'java', 'spring', 'cplusplus', 'python', 'javascript', 'typescript', 'dart', 'flutter',
  'html5', 'css3', 'react', 'nextjs', 'angular', 'postgresql', 'arduino', 'raspberrypi',
]

function cards(ctx) {
  const { M } = ctx
  const rpg = renderRpg(ctx)
  const render = {
    stats: () => stats(M.stats),
    'langs-donut': () => langs.donut(M.langs),
    'langs-bars': () => langs.bars(M.langs),
    'langs-stack': () => langs.strip(M.langs),
    'langs-waffle': () => langs.waffle(M.langs),
    'langs-treemap': () => langs.treemap(M.langs),
    repos: () => repos(M.repos),
    heatmap: () => activity.heatmap(M.weeks, M.streak.totalContributions),
    streak: () => activity.streak(M.streak),
    hours: () => activity.hours(M.grid),
    activity: () => activity.activity(M.activity),
    owl: () => activity.owl(M.owl),
    mood: () => personality.mood(M.mood),
    dna: () => personality.dna(M.dna),
    graveyard: () => personality.graveyard(M.graveyard),
    stack: () => stack(stackItems, { theme: 'papel', labels: true }),
    'rpg-party': () => rpg['rpg-party'],
    'rpg-sheet': () => rpg['rpg-sheet'],
    'rpg-class': () => rpg['rpg-class'],
  }
  return ctx.CARD_KEYS.filter(([key]) => render[key]).map(([key, title]) => ({ key, title, html: render[key]() }))
}

module.exports = { id: 'papel', name: 'Papel & Tinta', tag: 'jornal, filetes duplos e carimbo vermelho', cards }
