async function fetchData(gh, username) {
  const [user, repos, calendar] = await Promise.all([
    gh.getUser(username),
    gh.getRepos(username),
    gh.getContributionsCalendar(username),
  ])
  const langTotals = {}
  for (const repo of repos.filter(r => !r.fork && r.language)) {
    langTotals[repo.language] = (langTotals[repo.language] || 0) + 1
  }
  const topLang = Object.entries(langTotals).sort(([, a], [, b]) => b - a)[0]?.[0] || ''
  return {
    name: user.name || user.login,
    followers: user.followers,
    totalRepos: user.public_repos,
    totalStars: repos.reduce((s, r) => s + r.stargazers_count, 0),
    totalCommits: calendar ? calendar.totalContributions : null,
    topLang,
  }
}

module.exports.fetchData = fetchData
