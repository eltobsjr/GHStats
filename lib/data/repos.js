function pickTopRepos(repos) {
  return repos.filter(r => !r.fork).sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 6)
}

async function fetchData(gh, username) {
  const repos = await gh.getRepos(username)
  return pickTopRepos(repos)
}

module.exports.pickTopRepos = pickTopRepos
module.exports.fetchData = fetchData
