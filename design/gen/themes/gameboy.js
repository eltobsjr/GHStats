const { family } = require('./pixel-cards')

module.exports = {
  id: 'gameboy',
  name: 'Game Boy',
  tag: 'Visor LCD de quatro tons e tramas em pixels',
  cards: ctx => family(ctx, 'gameboy'),
}
