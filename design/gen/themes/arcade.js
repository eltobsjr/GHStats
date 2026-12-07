const { family } = require('./pixel-cards')

module.exports = {
  id: 'arcade',
  name: 'Arcade',
  tag: 'Moldura de fliperama e linhas de varredura',
  cards: ctx => family(ctx, 'arcade'),
}
