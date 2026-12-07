// Calendário de contribuições -> matriz 53 x 7 com níveis 0..4 (quartis das contagens > 0).
function toLevels(calendar) {
  const counts = calendar.weeks.flatMap(w => w.contributionDays.map(d => d.contributionCount)).filter(c => c > 0).sort((a, b) => a - b)
  const q = p => counts[Math.min(counts.length - 1, Math.floor(counts.length * p))] || 1
  const cuts = [q(0.25), q(0.5), q(0.75)]
  const level = c => c === 0 ? 0 : c <= cuts[0] ? 1 : c <= cuts[1] ? 2 : c <= cuts[2] ? 3 : 4
  return calendar.weeks.map(w => {
    const col = w.contributionDays.map(d => level(d.contributionCount))
    while (col.length < 7) col.push(0)
    return col
  })
}

async function fetchData(gh, username) {
  const calendar = await gh.getContributionsCalendar(username)
  if (!calendar) return { weeks: null, total: 0, hasToken: false }
  return { weeks: toLevels(calendar), total: calendar.totalContributions, hasToken: true }
}

module.exports.toLevels = toLevels
module.exports.fetchData = fetchData
