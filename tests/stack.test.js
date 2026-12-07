const { ICONS } = require('../design/gen/icons')
const { renderCard, fetchData } = require('../lib/stack-handler')

test('ignora chaves desconhecidas e repetidas', () => {
  expect(renderCard(['java', 'inexistente', 'constructor', 'java'])).toBe(renderCard(['java']))
})

test('a altura cresce quando os ícones ocupam mais linhas', () => {
  const height = svg => Number(svg.match(/^<svg[^>]* height="(\d+)"/)[1])
  const items = ['java', 'spring', 'python']
  expect(height(renderCard(items, { columns: 2 }))).toBeGreaterThan(height(renderCard(items)))
})

test.each(['pixel', 'gameboy', 'arcade', 'cyberpunk', 'oficina', 'synthwave', 'floresta', 'papel'])(
  'gera SVG autossuficiente no tema %s', theme => {
    const svg = renderCard(['java', 'spring'], { theme, labels: true, title: '<Stack & C++>' })
    expect(svg).toMatch(/^<svg[\s\S]*<\/svg>$/)
    expect(svg.replace('http://www.w3.org/2000/svg', '')).not.toMatch(/https?:|<image\b/)
    expect(svg).toContain('<title>Java</title>')
    expect(svg).toContain('<title>Spring</title>')
  }
)

test('todos os ícones têm 16 × 16 pixels e paleta de 1 a 8 cores', () => {
  expect(Object.keys(ICONS).length).toBeGreaterThanOrEqual(40)
  for (const { rows, pal } of Object.values(ICONS)) {
    expect(rows).toHaveLength(16)
    expect(Object.keys(pal).length).toBeGreaterThanOrEqual(1)
    expect(Object.keys(pal).length).toBeLessThanOrEqual(8)
    for (const row of rows) {
      expect(row).toHaveLength(16)
      for (const char of row) {
        expect(char === '.' || Object.hasOwn(pal, char)).toBe(true)
      }
    }
  }
})

test('detecta e ordena linguagens principais de repositórios próprios', async () => {
  const gh = { getRepos: jest.fn().mockResolvedValue([
    { language: 'Shell' }, { language: 'TypeScript' }, { language: 'TypeScript' },
    { language: 'HTML', fork: true }, { language: null }, { language: 'Desconhecida' },
  ]) }
  await expect(fetchData(gh, 'octocat')).resolves.toEqual(['typescript', 'bash'])
  expect(gh.getRepos).toHaveBeenCalledWith('octocat')
})

describe('roteamento /api/stack', () => {
  test('api/langs delega card=stack ao handler de Tech Stack', async () => {
    const langs = require('../api/langs')
    const headers = {}
    let body = ''
    const res = { setHeader: (k, v) => { headers[k] = v }, end: chunk => { body += chunk } }
    await langs({ query: { card: 'stack', user: 'x', items: 'java,python' } }, res)
    expect(body.startsWith('<svg')).toBe(true)
    expect(body).not.toMatch(/(href|src)="https?:/)
  })
  test('o projeto mantém no máximo 12 funções em api/ (limite do plano gratuito da Vercel)', () => {
    const files = require('fs').readdirSync(require('path').join(__dirname, '..', 'api')).filter(f => f.endsWith('.js') && !f.startsWith('_'))
    expect(files.length).toBeLessThanOrEqual(12)
  })
})

describe('carrossel infinito (marquee=1)', () => {
  const { stackMarquee } = require('../design/gen/stack')
  const keys = ['java', 'python', 'react', 'docker']
  test('gera SVG com animação infinita e sem recursos externos', () => {
    const svg = stackMarquee(keys)
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg).toMatch(/animation:m [\d.]+s linear infinite/)
    expect(svg).not.toMatch(/(href|src)="https?:/)
  })
  test('anda exatamente uma sequência (laço sem emenda) e cobre a largura', () => {
    const svg = stackMarquee(keys, { width: 820 })
    const seq = Number(svg.match(/translateX\(-(\d+)px\)/)[1])
    expect(seq).toBe(keys.length * 46)
    const uses = (svg.match(/<use /g) || []).length
    expect(uses * seq).toBeGreaterThanOrEqual(820 + seq)
  })
  test('ignora chaves desconhecidas e aceita lista vazia', () => {
    expect(stackMarquee(['nao-existe']).startsWith('<svg')).toBe(true)
    expect(stackMarquee([]).startsWith('<svg')).toBe(true)
  })
  test('/api/stack?marquee=1 devolve o carrossel', async () => {
    const stack = require('../lib/stack-handler')
    let body = ''
    await stack({ query: { user: 'x', items: 'java,python', marquee: '1' } }, { setHeader() {}, end: c => { body += c } })
    expect(body).toContain('infinite')
  })
})
