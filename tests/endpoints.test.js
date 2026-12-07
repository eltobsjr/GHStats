// Contrato dos endpoints: todo card, em todo tema, devolve SVG autossuficiente e escalável (viewBox), sem tocar na rede (?demo=1).
const { THEME_IDS } = require('../lib/cards')
const NAMES = ['stats', 'langs', 'repos', 'heatmap', 'streak', 'hours', 'activity', 'nocturnal', 'mood', 'dna', 'graveyard', 'rpg']

async function call(name, query) {
  let body = ''
  await require('../api/' + name)({ query: { user: 'demo', demo: '1', ...query } }, { setHeader() {}, end: c => { body += c } })
  return body
}

describe.each(THEME_IDS)('tema %s', theme => {
  test.each(NAMES)('%s devolve SVG escalável e autossuficiente', async name => {
    const svg = await call(name, { theme })
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg.match(/<svg[^>]*>/)[0]).toMatch(/viewBox="0 0 [\d.]+ [\d.]+"/)
    expect(svg).not.toMatch(/(href|src)="https?:/)
    expect(svg).not.toMatch(/Erro ao carregar|Use \/api|indispon/)
  }, 20000)
})

test('os 5 tipos de gráfico de linguagens existem', async () => {
  for (const type of ['donut', 'bars', 'stack', 'waffle', 'treemap']) expect((await call('langs', { type })).startsWith('<svg')).toBe(true)
})

test('RPG: cena, party e ficha', async () => {
  for (const view of ['scene', 'party', 'sheet']) expect((await call('rpg', { view })).startsWith('<svg')).toBe(true)
})

test('temas antigos continuam aceitos (caem no 16-bit)', async () => {
  expect((await call('stats', { theme: 'dark' })).startsWith('<svg')).toBe(true)
})

test('sem user devolve um card de aviso, nunca quebra', async () => {
  let body = ''
  await require('../api/stats')({ query: {} }, { setHeader() {}, end: c => { body += c } })
  expect(body.startsWith('<svg')).toBe(true)
})

test('no máximo 12 funções em api/ (limite do plano gratuito da Vercel)', () => {
  const files = require('fs').readdirSync(require('path').join(__dirname, '..', 'api')).filter(f => f.endsWith('.js') && !f.startsWith('_'))
  expect(files.length).toBeLessThanOrEqual(12)
})

test('treemap shape=tall tem a mesma proporção do card do RPG (495x312)', async () => {
  const tm = await call('langs', { type: 'treemap', shape: 'tall' })
  const rpg = await call('rpg', {})
  const size = svg => svg.match(/<svg[^>]*width="([\d.]+)" height="([\d.]+)"/).slice(1, 3).join('x')
  expect(size(tm)).toBe(size(rpg))
})
