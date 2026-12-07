const { languageProfiles, pickParty, statsFor, levelFromXp, AXES } = require('../lib/party')

const NOW = new Date('2026-12-01').getTime()
const r = (language, stars, forks, pushed, created) => ({ language, stargazers_count: stars, forks_count: forks, pushed_at: pushed, created_at: created, fork: false })
const repos = [
  r('TypeScript', 300, 40, '2026-11-20', '2020-01-01'), r('TypeScript', 20, 2, '2026-10-02', '2022-01-01'),
  r('JavaScript', 90, 10, '2026-09-10', '2019-01-01'),
  r('Kotlin', 5, 0, '2024-01-01', '2023-01-01'), r('Java', 40, 6, '2025-01-01', '2021-01-01'),
  r('Go', 10, 1, '2026-11-01', '2024-01-01'), r('Rust', 2, 0, '2026-11-02', '2025-06-01'),
]

test('party tem 4 personagens sem repetição', () => {
  const party = pickParty(languageProfiles(repos, {}, NOW))
  expect(party).toHaveLength(4)
  expect(new Set(party.map(p => p.cls)).size).toBe(4)
})
test('Kotlin e Java compartilham personagem: o segundo cede a vaga', () => {
  const party = pickParty(languageProfiles(repos, {}, NOW), 8)
  expect(party.filter(p => p.cls === 'java')).toHaveLength(1)
})
test('completa a party quando há poucas linguagens', () => {
  const party = pickParty(languageProfiles([r('Go', 1, 0, '2026-11-01', '2025-01-01')], {}, NOW))
  expect(party).toHaveLength(4)
  expect(party[0].cls).toBe('go')
})
test('nível sobe com xp e status acompanham o nível', () => {
  expect(levelFromXp(0)).toBe(0)
  expect(levelFromXp(900)).toBe(3)
  const [top, low] = languageProfiles(repos, {}, NOW).map(p => ({ ...p, cls: 'wizard' }))
  const a = statsFor(top), b = statsFor(low)
  expect(a.max).toBeGreaterThan(b.max)
  for (const ax of AXES) expect(a.values[ax.key]).toBeGreaterThanOrEqual(0)
})
test('status nunca passam do teto do eixo', () => {
  const s = statsFor({ cls: 'rust', level: 20, years: 99, bytes: 1e12, stars: 1e6, repos: 999, forks: 1e6, recent: 99 })
  for (const ax of AXES) expect(s.values[ax.key]).toBeLessThanOrEqual(s.max)
})
