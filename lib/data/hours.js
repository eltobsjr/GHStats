function buildGrid(contribs) {
  const grid = Array(7).fill(null).map(() => Array(24).fill(0))
  for (const repo of contribs) {
    for (const node of repo.contributions.nodes) {
      const d = new Date(node.occurredAt)
      grid[d.getUTCDay()][d.getUTCHours()] += node.commitCount
    }
  }
  return grid
}

async function fetchData(gh, username) {
  const contribs = await gh.getCommitContributionsByRepo(username)
  if (!contribs) return { grid: null, hasToken: false }
  return { grid: buildGrid(contribs), hasToken: true }
}

module.exports.buildGrid = buildGrid
module.exports.fetchData = fetchData
