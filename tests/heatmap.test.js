const { toLevels } = require('../lib/data/heatmap')

const day = (date, contributionCount) => ({ date, contributionCount })

test('toLevels devolve colunas de 7 níveis entre 0 e 4', () => {
  const calendar = { weeks: [{ contributionDays: [day('2026-01-04', 0), day('2026-01-05', 1), day('2026-01-06', 4), day('2026-01-07', 9)] }] }
  const [col] = toLevels(calendar)
  expect(col).toHaveLength(7)
  expect(col[0]).toBe(0)
  expect(Math.max(...col)).toBeLessThanOrEqual(4)
  expect(col[3]).toBeGreaterThanOrEqual(col[1])
})

test('toLevels aguenta calendário sem contribuições', () => {
  const calendar = { weeks: [{ contributionDays: [day('2026-01-04', 0)] }] }
  expect(toLevels(calendar)[0].every(v => v === 0)).toBe(true)
})
