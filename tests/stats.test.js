const { fetchData } = require('../lib/data/stats')
const { getTheme } = require('../lib/themes')

const theme = getTheme('dark')

const mockGh = {
  getUser: jest.fn(),
  getRepos: jest.fn(),
  getContributionsCalendar: jest.fn(),
}

beforeEach(() => jest.clearAllMocks())

test('fetchData aggregates stars from repos', async () => {
  mockGh.getUser.mockResolvedValue({ name: 'Elton', login: 'eltobsjr', followers: 5, public_repos: 10 })
  mockGh.getRepos.mockResolvedValue([{ stargazers_count: 10 }, { stargazers_count: 20 }])
  mockGh.getContributionsCalendar.mockResolvedValue({ totalContributions: 300, weeks: [] })
  const data = await fetchData(mockGh, 'eltobsjr')
  expect(data.totalStars).toBe(30)
  expect(data.totalCommits).toBe(300)
  expect(data.name).toBe('Elton')
  expect(data.followers).toBe(5)
})

test('fetchData handles null calendar (no token)', async () => {
  mockGh.getUser.mockResolvedValue({ name: 'X', login: 'x', followers: 0, public_repos: 0 })
  mockGh.getRepos.mockResolvedValue([])
  mockGh.getContributionsCalendar.mockResolvedValue(null)
  const data = await fetchData(mockGh, 'x')
  expect(data.totalCommits).toBeNull()
})

