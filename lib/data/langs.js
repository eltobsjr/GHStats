const { langColors } = require('../themes')

function aggregateLangs(langsPerRepo) {
  const totals = {}
  for (const langs of langsPerRepo) {
    for (const [name, bytes] of Object.entries(langs)) {
      totals[name] = (totals[name] || 0) + bytes
    }
  }
  const sorted = Object.entries(totals).sort(([, a], [, b]) => b - a).slice(0, 6)
  const grand = sorted.reduce((s, [, b]) => s + b, 0)
  return sorted.map(([name, bytes]) => ({
    name, bytes, pct: Math.round((bytes / grand) * 1000) / 10,
    color: langColors[name] || '#8b949e',
  }))
}

async function fetchData(gh, username) {
  const repos = await gh.getRepos(username)
  const nonFork = repos.filter(r => !r.fork).slice(0, 30)
  const langsPerRepo = await Promise.all(
    nonFork.map(r => gh.getRepoLanguages(username, r.name).catch(() => ({})))
  )
  return aggregateLangs(langsPerRepo)
}

module.exports.aggregateLangs = aggregateLangs
module.exports.fetchData = fetchData
