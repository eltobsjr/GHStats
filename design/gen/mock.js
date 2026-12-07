// Dados fictícios (os mesmos do preview.js) para a proposta.
const rnd = (() => { let s = 12345; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296 })()
const weeks = Array.from({ length: 53 }, (_, w) => Array.from({ length: 7 }, (_, d) => {
  const base = (d === 0 || d === 6) ? 0.25 : 0.7
  const v = rnd() * (0.4 + 0.6 * Math.sin((w / 53) * Math.PI)) + base * rnd() - 0.2
  return v < 0.15 ? 0 : v < 0.4 ? 1 : v < 0.65 ? 2 : v < 0.85 ? 3 : 4
}))
const grid = Array.from({ length: 7 }, () => Array(24).fill(0))
for (let d = 1; d <= 5; d++) for (let h = 9; h <= 18; h++) grid[d][h] = Math.floor(rnd() * 8 + 1)
grid[6][22] = 5; grid[6][23] = 8; grid[0][1] = 3; grid[2][21] = 6; grid[3][22] = 7
module.exports = {
  stats: { name: 'eltobsjr', totalStars: 1247, totalCommits: 843, followers: 312, totalRepos: 58, topLang: 'TypeScript' },
  langs: [
    { name: 'TypeScript', pct: 41.5, color: '#3178c6' }, { name: 'Python', pct: 25.8, color: '#ffd43b' },
    { name: 'Go', pct: 16.6, color: '#00ADD8' }, { name: 'Shell', pct: 9.2, color: '#89e051' },
    { name: 'CSS', pct: 4.6, color: '#a06bff' }, { name: 'HTML', pct: 2.3, color: '#e34c26' },
  ],
  repos: [
    { name: 'github-stats', stargazers_count: 312, forks_count: 48, language: 'TypeScript' },
    { name: 'my-portfolio', stargazers_count: 187, forks_count: 23, language: 'JavaScript' },
    { name: 'dotfiles', stargazers_count: 94, forks_count: 12, language: 'Shell' },
    { name: 'advent-of-code', stargazers_count: 56, forks_count: 7, language: 'Python' },
    { name: 'blog-engine', stargazers_count: 42, forks_count: 5, language: 'Go' },
  ],
  streak: { currentStreak: 42, longestStreak: 97, totalContributions: 1843 },
  weeks, grid,
  mood: { counts: { feat: 48, fix: 31, refactor: 22, docs: 15, chaos: 8, wip: 6 }, total: 130 },
  dna: { frontend: 42, backend: 35, infra: 12, data: 8, systems: 3 },
  owl: { morning: 22, afternoon: 61, evening: 48, night: 19, pct: 34 },
  activity: [32, 51, 44, 78, 95, 62, 70, 120, 88, 101, 64, 143],
  graveyard: { active: ['github-stats', 'dotfiles', 'portfolio', 'blog', 'api'], dormant: ['old-site', 'cli-tool'], dead: ['todo-app', 'chat-bot', 'game-jam', 'fork-me'] },
}
