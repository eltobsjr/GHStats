const { classifyRepos } = require('../lib/data/graveyard')
const { getTheme } = require('../lib/themes')

const theme = getTheme('dark')

function makeRepo(name, daysAgo, fork = false) {
  const d = new Date(Date.now() - daysAgo * 86400000)
  return { name, pushed_at: d.toISOString(), fork }
}

test('classifyRepos splits into active/dormant/dead', () => {
  const repos = [
    makeRepo('fresh', 10),
    makeRepo('old', 200),
    makeRepo('ancient', 500),
    makeRepo('forked', 10, true),
  ]
  const result = classifyRepos(repos)
  expect(result.active).toContain('fresh')
  expect(result.dormant).toContain('old')
  expect(result.dead).toContain('ancient')
  expect(result.active).not.toContain('forked')
})

