const C = require('../cards16')
const { PAL } = require('../pxui')
const charts = require('./pixel-charts')
const rpg = require('./pixel-rpg')
const { stack } = require('../stack')
const { decorate, extend } = require('./pixel-engine')

const stackItems = [
  'java', 'spring', 'cplusplus', 'python', 'javascript', 'typescript', 'dart', 'flutter',
  'html5', 'css3', 'react', 'nextjs', 'angular', 'postgresql', 'arduino', 'raspberrypi',
]

function family(ctx, theme) {
  const { M } = ctx
  const colors = M.langs.map(lang => lang.color)
  const entries = {
    'langs-donut': [() => C.langDonut(M.langs), colors],
    'langs-bars': [() => C.langBars(M.langs), colors],
    'langs-stack': [() => charts.langStack(M.langs), colors],
    'langs-waffle': [() => charts.langWaffle(M.langs), colors],
    'langs-treemap': [() => charts.langTreemap(M.langs), colors],
    heatmap: [() => charts.heat(M.weeks, M.streak.totalContributions), charts.heatColors],
    streak: [() => C.streak(M.streak)],
    hours: [() => charts.hours(M.grid), charts.hourColors],
    activity: [() => C.activity(M.activity).replaceAll(PAL.dim, PAL.sub)],
    owl: [() => C.owl(M.owl)],
    mood: [() => extend(C.mood(M.mood), 234, 246)],
    dna: [() => extend(C.dna(M.dna), 258, 273), ['#4fe3ff', '#4be08a', '#ffd24a', '#a98bff', '#ff7ad9']],
    graveyard: [() => charts.graveyard(M.graveyard)],
    stats: [() => C.stats(M.stats)],
    repos: [() => C.repos(M.repos)],
    stack: [() => stack(stackItems, { theme, labels: true })],
  }

  const animated = {
    'rpg-party': () => rpg.scene(ctx, theme, 'rpg-party'),
    'rpg-sheet': () => rpg.sheet(ctx, theme),
    'rpg-class': () => rpg.scene(ctx, theme, 'rpg-class'),
  }

  return ctx.CARD_KEYS.flatMap(([key, title]) => {
    if (animated[key]) return [{ key, title, html: animated[key]() }]
    const entry = entries[key]
    if (!entry) return []
    const [render, colors] = entry
    return [{ key, title, html: decorate(render(), theme, key, colors) }]
  })
}

module.exports = { family }
