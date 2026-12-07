// Cards 16-bit APROVADOS (cards16.js/radar.js/camp.js), usados como estão na aba "16-bit Azul".
// Arquivo separado para não ser sobrescrito pelos módulos do Game Boy/Arcade.
const C = require('../cards16')
const { PAL } = require('../pxui')
const { charSheet } = require('../radar')

function original(ctx) {
  const { M, team, LC } = ctx
  const t = team[0]
  const map = {
    stats: () => C.stats(M.stats),
    'langs-donut': () => C.langDonut(M.langs),
    'langs-bars': () => C.langBars(M.langs),
    'langs-stack': () => C.langStack(M.langs),
    'langs-waffle': () => C.langWaffle(M.langs),
    'langs-treemap': () => C.langTreemap(M.langs),
    repos: () => C.repos(M.repos),
    heatmap: () => C.heat(M.weeks),
    streak: () => C.streak(M.streak),
    hours: () => C.hours(M.grid),
    activity: () => C.activity(M.activity),
    owl: () => C.owl(M.owl),
    mood: () => C.mood(M.mood),
    dna: () => C.dna(M.dna),
    graveyard: () => C.graveyard(M.graveyard, PAL, { animate: true }),
    'rpg-party': () => ctx.campAnim(),
    'rpg-sheet': () => charSheet({ cls: t.cls, name: t.char.name, lang: t.lang, level: t.level, xp: t.xp, color: LC[t.lang] || t.char.color, stats: t.stats }, t.char.portrait),
    'rpg-class': () => ctx.classAnim(t.cls),
  }
  return map
}
module.exports = { original }
