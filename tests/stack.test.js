const { ICONS } = require('../design/gen/icons')
const { renderCard, fetchData } = require('../api/stack')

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

test('todos os ícones têm 16 × 16 pixels e paleta de 3 a 6 cores', () => {
  expect(Object.keys(ICONS).length).toBeGreaterThanOrEqual(40)
  for (const { rows, pal } of Object.values(ICONS)) {
    expect(rows).toHaveLength(16)
    expect(Object.keys(pal).length).toBeGreaterThanOrEqual(3)
    expect(Object.keys(pal).length).toBeLessThanOrEqual(6)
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
