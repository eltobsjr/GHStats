function analyzeNocturnal(contribs) {
  const hourCounts = Array(24).fill(0)
  let nightCommits = 0
  const events = contribs
    .flatMap(r => r.contributions.nodes)
    .sort((a, b) => new Date(a.occurredAt) - new Date(b.occurredAt))

  for (const e of events) {
    const h = new Date(e.occurredAt).getUTCHours()
    hourCounts[h] += e.commitCount
    if (h < 6) nightCommits += e.commitCount
  }

  const mostActiveHour = hourCounts.indexOf(Math.max(...hourCounts))

  let longestSessionMs = 0
  if (events.length) {
    let sessionStart = new Date(events[0].occurredAt)
    let sessionEnd = sessionStart
    for (let i = 1; i < events.length; i++) {
      const cur = new Date(events[i].occurredAt)
      if (cur - sessionEnd < 2 * 3600000) {
        sessionEnd = cur
      } else {
        longestSessionMs = Math.max(longestSessionMs, sessionEnd - sessionStart)
        sessionStart = cur
        sessionEnd = cur
      }
    }
    longestSessionMs = Math.max(longestSessionMs, sessionEnd - sessionStart)
  }

  const sum = (a, b) => hourCounts.slice(a, b).reduce((x, y) => x + y, 0)
  const periods = { morning: sum(6, 12), afternoon: sum(12, 18), evening: sum(18, 24), night: sum(0, 6) }
  const total = Object.values(periods).reduce((x, y) => x + y, 0) || 1
  return { nightCommits, mostActiveHour, longestSessionMs, periods, nightPct: Math.round(periods.night / total * 100) }
}

async function fetchData(gh, username) {
  const contribs = await gh.getCommitContributionsByRepo(username)
  if (!contribs) return { hasToken: false }
  return { ...analyzeNocturnal(contribs), hasToken: true }
}

module.exports.analyzeNocturnal = analyzeNocturnal
module.exports.fetchData = fetchData
