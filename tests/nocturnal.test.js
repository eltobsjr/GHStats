const { analyzeNocturnal } = require('../lib/data/nocturnal')
const { getTheme } = require('../lib/themes')

const theme = getTheme('dark')

test('analyzeNocturnal counts commits between 00:00-05:59', () => {
  const contribs = [{
    contributions: { nodes: [
      { occurredAt: '2026-01-05T02:00:00Z', commitCount: 5 },
      { occurredAt: '2026-01-05T14:00:00Z', commitCount: 3 },
    ]}
  }]
  const result = analyzeNocturnal(contribs)
  expect(result.nightCommits).toBe(5)
})

test('analyzeNocturnal finds most active hour', () => {
  const contribs = [{
    contributions: { nodes: [
      { occurredAt: '2026-01-05T23:00:00Z', commitCount: 10 },
      { occurredAt: '2026-01-06T23:00:00Z', commitCount: 8 },
      { occurredAt: '2026-01-05T14:00:00Z', commitCount: 3 },
    ]}
  }]
  const result = analyzeNocturnal(contribs)
  expect(result.mostActiveHour).toBe(23)
})

