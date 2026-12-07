const { buildGrid } = require('../lib/data/hours')
const { getTheme } = require('../lib/themes')

const theme = getTheme('dark')

test('buildGrid counts commits by day and hour', () => {
  const contribs = [
    { contributions: { nodes: [{ occurredAt: '2026-01-05T02:30:00Z', commitCount: 3 }] } },
    { contributions: { nodes: [{ occurredAt: '2026-01-05T02:45:00Z', commitCount: 2 }] } },
  ]
  const grid = buildGrid(contribs)
  expect(grid[1][2]).toBe(5)
})

test('buildGrid returns 7x24 grid', () => {
  const grid = buildGrid([])
  expect(grid).toHaveLength(7)
  expect(grid[0]).toHaveLength(24)
})

