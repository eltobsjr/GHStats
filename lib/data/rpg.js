const party = require('../party')

// Perfil do herói e da party a partir dos repositórios (bytes estimados pelo tamanho dos repositórios).
function buildParty(repos, now = Date.now()) {
  const bytes = {}
  for (const r of repos) if (!r.fork && r.language) bytes[r.language] = (bytes[r.language] || 0) + (r.size || 0) * 1000
  const profiles = party.languageProfiles(repos, bytes, now)
  return party.pickParty(profiles).map(p => ({ ...p, stats: party.statsFor(p) }))
}

async function fetchData(gh, username) {
  const repos = await gh.getRepos(username)
  return { team: buildParty(repos) }
}

module.exports.buildParty = buildParty
module.exports.fetchData = fetchData
