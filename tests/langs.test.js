const { aggregateLangs } = require('../lib/data/langs')
const { getTheme } = require('../lib/themes')

const theme = getTheme('dark')

test('aggregateLangs sums bytes per language across repos', () => {
  const langsPerRepo = [
    { Python: 5000, JavaScript: 2000 },
    { Python: 3000, Go: 4000 },
  ]
  const result = aggregateLangs(langsPerRepo)
  expect(result[0]).toEqual({ name: 'Python', bytes: 8000, pct: expect.any(Number), color: expect.any(String) })
  expect(result[1].name).toBe('Go')
  expect(result.reduce((s, l) => s + l.pct, 0)).toBeCloseTo(100)
})

test('aggregateLangs returns top 6 max', () => {
  const langs = {}
  for (let i = 0; i < 10; i++) langs[`Lang${i}`] = 1000
  const result = aggregateLangs([langs])
  expect(result.length).toBeLessThanOrEqual(6)
})

