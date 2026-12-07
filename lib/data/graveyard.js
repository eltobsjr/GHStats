const DAY_MS = 86400000

function classifyRepos(repos) {
  const now = Date.now()
  const active = [], dormant = [], dead = []
  for (const r of repos) {
    if (r.fork) continue
    const age = (now - new Date(r.pushed_at).getTime()) / DAY_MS
    if (age < 90) active.push(r.name)
    else if (age < 365) dormant.push(r.name)
    else dead.push(r.name)
  }
  return { active, dormant, dead }
}

async function fetchData(gh, username) {
  const repos = await gh.getRepos(username)
  return classifyRepos(repos)
}

module.exports.classifyRepos = classifyRepos
module.exports.fetchData = fetchData
