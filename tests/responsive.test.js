// Estudo de responsividade (automatizado): todo card escala por viewBox, tem a mesma largura, e aguenta entradas extremas.
const { THEME_IDS } = require('../lib/cards')
const NAMES = ['stats', 'langs', 'repos', 'heatmap', 'streak', 'hours', 'activity', 'nocturnal', 'mood', 'dna', 'graveyard', 'rpg']
const { ICONS } = require('../design/gen/icons')

async function call(name, query, handler) {
  let body = ''
  await (handler || require('../api/' + name))({ query: { user: 'demo', demo: '1', ...query } }, { setHeader() {}, end: c => { body += c } })
  return body
}
const dims = svg => {
  const tag = svg.match(/<svg[^>]*>/)[0]
  const vb = tag.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)
  const w = tag.match(/\swidth="([\d.]+)"/), h = tag.match(/\sheight="([\d.]+)"/)
  return { vb: [+vb[1], +vb[2]], w: w && +w[1], h: h && +h[1] }
}

describe.each(THEME_IDS)('tema %s', theme => {
  test.each(NAMES)('%s: largura 495 e width/height iguais ao viewBox', async name => {
    const d = dims(await call(name, { theme }))
    expect(d.vb[0]).toBe(495)
    expect(d.w).toBe(d.vb[0])
    expect(d.h).toBe(d.vb[1])
  }, 20000)
})

test('o treemap alto tem a mesma altura do RPG (colunas iguais no perfil)', async () => {
  for (const theme of THEME_IDS) {
    const rpg = dims(await call('rpg', { theme })), tall = dims(await call('langs', { theme, type: 'treemap', shape: 'tall' }))
    expect(tall.vb[1]).toBe(rpg.vb[1])
  }
})

test('nome de usuário de 39 caracteres não quebra nenhum card', async () => {
  const user = 'a'.repeat(19) + '-' + 'b'.repeat(19)
  for (const name of NAMES) expect((await call(name, { user, theme: 'pixel' })).startsWith('<svg')).toBe(true)
})

test('Tech Stack: 1 e 120 ícones, em grade e em carrossel, escalam sem quebrar', async () => {
  const handler = require('../lib/stack-handler')
  const keys = Object.keys(ICONS)
  for (const items of [keys.slice(0, 1), keys.slice(0, 120)]) for (const extra of [{}, { marquee: '1' }, { labels: '1', cols: '3' }]) {
    const svg = await call('stack', { items: items.join(','), ...extra }, handler)
    expect(svg.startsWith('<svg')).toBe(true)
    const d = dims(svg)
    expect(d.w).toBe(d.vb[0])
  }
})

test('todos os ícones cabem em 16x16 e só usam cores da própria paleta', () => {
  for (const [k, ic] of Object.entries(ICONS)) {
    expect(ic.rows.length).toBeLessThanOrEqual(16)
    for (const row of ic.rows) {
      expect(row.length).toBeLessThanOrEqual(16)
      for (const ch of row) if (ch !== '.') expect(ic.pal[ch]).toBeDefined()
    }
  }
})

test('nome de exibição longo é encurtado para não passar por cima do título', async () => {
  const { make } = require('../lib/endpoint')
  const longName = 'Maximiliano Alessandro de Albuquerque Montenegro Filho'
  const orig = require('../lib/github').createClient
  require('../lib/github').createClient = q => ({ ...orig(q), getUser: async () => ({ login: 'x', name: longName, followers: 1, public_repos: 1 }) })
  let body = ''
  await make('stats')({ query: { user: 'x', demo: '1', theme: 'pixel' } }, { setHeader() {}, end: c => { body += c } })
  require('../lib/github').createClient = orig
  expect(body).not.toMatch(/Albuquerque/i)
})
