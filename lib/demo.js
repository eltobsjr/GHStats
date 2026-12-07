// Cliente de demonstração: mesma interface de createClient(), dados fictícios determinísticos.
// Usado por `?demo=1` para o laboratório do site e para testes, sem gastar a cota da API do GitHub.
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) }

const LANGS = [['TypeScript', 14, 90], ['Python', 11, 50], ['Go', 7, 30], ['JavaScript', 5, 30], ['Rust', 4, 20], ['Shell', 3, 12]]
const NAMES = ['github-stats', 'my-portfolio', 'dotfiles', 'advent-of-code', 'blog-engine', 'snippets', 'api-gateway', 'cli-tools', 'dashboard', 'notes-app', 'game-jam', 'ml-lab', 'bot-discord', 'infra', 'design-kit', 'scraper', 'chat-server', 'todo-cli', 'wasm-play', 'docs-site', 'auth-lib', 'ci-templates', 'pixel-editor', 'metrics', 'sandbox', 'resume', 'weather', 'ledger', 'music-player', 'forms']
const BYTES = { TypeScript: 45000, Python: 28000, Go: 18000, JavaScript: 12000, Rust: 8000, Shell: 3000 }
const MSG = ['feat: add search', 'fix: null pointer on login', 'refactor: split modules', 'docs: update readme', 'chore: bump deps', 'test: cover edge cases', 'feat: dark mode', 'fix: race condition', 'wip', 'perf: cache results']

function createDemoClient() {
  const rand = rng(42)
  const repos = []
  let n = 0
  for (const [language, count, stars] of LANGS) {
    for (let i = 0; i < count; i++, n++) {
      repos.push({
        name: NAMES[n % NAMES.length] + (n >= NAMES.length ? '-' + n : ''), language,
        stargazers_count: Math.max(0, Math.round(stars * Math.pow(0.8, i))), forks_count: Math.max(0, Math.round(stars / 6 * Math.pow(0.75, i))),
        fork: false, size: 200 + Math.round(rand() * 5000), description: 'Projeto de demonstração',
        created_at: new Date(Date.now() - (400 + n * 40) * 864e5).toISOString(),
        pushed_at: new Date(Date.now() - (n < 4 ? n * 3 : 120 + n * 9) * 864e5).toISOString(),
      })
    }
  }
  repos.sort((a, b) => b.stargazers_count - a.stargazers_count)
  const today = new Date()
  const calendarWeeks = () => {
    const weeks = []
    const start = new Date(today); start.setUTCDate(start.getUTCDate() - 7 * 52 - start.getUTCDay())
    let total = 0
    for (let w = 0; w < 53; w++) {
      const contributionDays = []
      for (let d = 0; d < 7; d++) {
        const date = new Date(start); date.setUTCDate(start.getUTCDate() + w * 7 + d)
        if (date > today) break
        const weekday = d > 0 && d < 6
        const c = rand() < (weekday ? 0.78 : 0.3) ? Math.floor(rand() * (weekday ? 9 : 4)) + 1 : 0
        total += c
        contributionDays.push({ date: date.toISOString().slice(0, 10), contributionCount: c })
      }
      weeks.push({ contributionDays })
    }
    return { totalContributions: total, weeks }
  }
  const calendar = calendarWeeks()
  return {
    async getUser() { return { login: 'demo', name: 'Dev Demo', followers: 312, public_repos: repos.length } },
    async getRepos() { return repos },
    async getRepoLanguages(_user, repo) {
      const r = repos.find(x => x.name === repo)
      return r ? { [r.language]: BYTES[r.language] + r.size, ...(r.language !== 'Shell' ? { Shell: 900 } : {}) } : {}
    },
    async getRepoCommits() { return MSG.map((message, i) => ({ commit: { message } })).concat(MSG.slice(0, 5).map(message => ({ commit: { message } }))) },
    async getContributionsCalendar() { return calendar },
    async getCommitContributionsByRepo() {
      const nodes = []
      for (let i = 0; i < 90; i++) {
        const at = new Date(today); at.setUTCDate(at.getUTCDate() - Math.floor(rand() * 360)); at.setUTCHours(Math.floor(rand() < 0.7 ? 9 + rand() * 10 : rand() * 24))
        nodes.push({ occurredAt: at.toISOString(), commitCount: 1 + Math.floor(rand() * 4) })
      }
      return [{ contributions: { nodes } }]
    },
    async getContributionHeatmapHtml() {
      const greens = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
      const cells = calendar.weeks.map((w, x) => w.contributionDays.map((d, y) => {
        const lvl = d.contributionCount === 0 ? 0 : Math.min(4, 1 + Math.floor(d.contributionCount / 3))
        return `<rect width="10" height="10" x="${x * 14}" y="${y * 14}" fill="${greens[lvl]}"/>`
      }).join('')).join('')
      return `<svg width="722" height="112" viewBox="0 0 722 112">${cells}</svg>`
    },
  }
}

const isDemo = q => !!q && (q.demo === '1' || q.demo === 1 || q.demo === true)
module.exports = { createDemoClient, isDemo }
