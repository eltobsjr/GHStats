const CATEGORIES = {
  feat:     ['feat', 'add', 'new', 'implement', 'create', 'build', 'initial'],
  fix:      ['fix', 'bug', 'patch', 'resolve', 'correct', 'repair'],
  refactor: ['refactor', 'clean', 'improve', 'optimize', 'simplify', 'reorganize'],
  chaos:    ['wtf', 'hack', 'hotfix', 'revert', 'oops', 'shit', 'fuck', 'undo'],
  docs:     ['docs', 'readme', 'doc', 'documentation', 'comment'],
  wip:      ['wip', 'progress', 'todo', 'working'],
}

function analyzeMessages(messages) {
  const counts = Object.fromEntries(Object.keys(CATEGORIES).map(k => [k, 0]))
  for (const msg of messages) {
    const lower = msg.toLowerCase()
    for (const [cat, keywords] of Object.entries(CATEGORIES)) {
      if (keywords.some(kw => lower.includes(kw))) { counts[cat]++; break }
    }
  }
  return counts
}

async function fetchData(gh, username) {
  const repos = await gh.getRepos(username)
  const topRepos = repos.filter(r => !r.fork).slice(0, 10)
  const commitArrays = await Promise.all(
    topRepos.map(r => gh.getRepoCommits(username, r.name).catch(() => []))
  )
  const messages = commitArrays.flat().map(c => c.commit?.message?.split('\n')[0] || '')
  const counts = analyzeMessages(messages)
  const total = Object.values(counts).reduce((s, v) => s + v, 0) || 1
  return { counts, total }
}

module.exports.analyzeMessages = analyzeMessages
module.exports.fetchData = fetchData
