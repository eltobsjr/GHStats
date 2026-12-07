const { family } = require('./pixel-cards')

module.exports = {
  id: 'pixel',
  name: '16-bit Azul + Game Boy + Arcade (família pixel)',
  tag: 'Molduras em degrau, fonte bitmap e blocos de JRPG',
  cards: ctx => family(ctx, 'pixel'),
}
