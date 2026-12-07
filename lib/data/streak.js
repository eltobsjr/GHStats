function calculateStreaks(calendar) {
  const days = calendar.weeks.flatMap(w => w.contributionDays)
  let longestStreak = 0, streak = 0
  for (const d of days) {
    streak = d.contributionCount > 0 ? streak + 1 : 0
    longestStreak = Math.max(longestStreak, streak)
  }
  let currentStreak = 0
  for (const d of [...days].reverse()) {
    if (d.contributionCount > 0) currentStreak++
    else break
  }
  return { currentStreak, longestStreak, totalContributions: calendar.totalContributions }
}

async function fetchData(gh, username) {
  const calendar = await gh.getContributionsCalendar(username)
  if (!calendar) return { currentStreak: 0, longestStreak: 0, totalContributions: 0, hasToken: false }
  return { ...calculateStreaks(calendar), hasToken: true }
}

module.exports.calculateStreaks = calculateStreaks
module.exports.fetchData = fetchData
