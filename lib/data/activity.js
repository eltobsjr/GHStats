function aggregateByMonth(calendar) {
  const monthly = {}
  for (const week of calendar.weeks) {
    for (const day of week.contributionDays) {
      const d = new Date(day.date)
      const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`
      if (!monthly[key]) monthly[key] = { year: d.getUTCFullYear(), month: d.getUTCMonth(), count: 0 }
      monthly[key].count += day.contributionCount
    }
  }
  return Object.values(monthly)
    .sort((a, b) => a.year !== b.year ? a.year - b.year : a.month - b.month)
    .slice(-12)
}

async function fetchData(gh, username) {
  const calendar = await gh.getContributionsCalendar(username)
  if (!calendar) return { months: null, hasToken: false }
  return {
    months: aggregateByMonth(calendar),
    total: calendar.totalContributions,
    hasToken: true,
  }
}

module.exports.aggregateByMonth = aggregateByMonth
module.exports.fetchData = fetchData
