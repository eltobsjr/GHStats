const { createClient } = require('./github')
const { getTheme, themes } = require('./themes')
const { errorCard } = require('./svg')
const { stack: renderCard, stackMarquee } = require('../design/gen/stack')

const LANG_TO_ICON = {
  Java: 'java', C: 'c', 'C++': 'cplusplus', 'C#': 'csharp', Python: 'python',
  JavaScript: 'javascript', TypeScript: 'typescript', Go: 'go', Rust: 'rust',
  Swift: 'swift', Kotlin: 'kotlin', Dart: 'dart', PHP: 'php', Ruby: 'ruby',
  Shell: 'bash', Bash: 'bash', Lua: 'lua', Haskell: 'haskell', Elixir: 'elixir',
  HTML: 'html5', CSS: 'css3', Vue: 'vue', Svelte: 'svelte',
}

async function fetchData(gh, user) {
  const repos = await gh.getRepos(user)
  const counts = new Map()
  for (const { language, fork } of repos) {
    if (fork || !Object.hasOwn(LANG_TO_ICON, language)) continue
    const key = LANG_TO_ICON[language]
    counts.set(key, (counts.get(key) || 0) + 1)
  }
  return [...counts].sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b))
    .map(([key]) => key)
}

module.exports = async function handler(req, res) {
  const { user, items, theme = 'pixel', labels, cols, title } = req.query
  const colors = getTheme(Object.hasOwn(themes, theme) ? theme : 'pixel')
  res.setHeader('Content-Type', 'image/svg+xml')
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=1800')
  if (typeof user !== 'string' || !user.trim()) {
    return res.end(errorCard('Use /api/stack?user=SEU_USUARIO', colors))
  }
  try {
    const keys = items === undefined
      ? await fetchData(createClient(req.query), encodeURIComponent(user.trim()))
      : String(items).split(',').map(key => key.trim().toLowerCase())
    if (req.query.marquee === '1') return res.end(stackMarquee(keys, { theme, width: req.query.width, speed: req.query.speed }))
    res.end(renderCard(keys, { theme, labels: labels === '1', columns: cols, title }))
  } catch (err) {
    if (err.status === 404) return res.end(errorCard(`Usuário "${user}" não encontrado.`, colors))
    if (err.status === 403) return res.end(errorCard('Limite de requisições do GitHub atingido.', colors))
    res.end(errorCard('Erro ao carregar tecnologias. Tente novamente mais tarde.', colors))
  }
}

module.exports.fetchData = fetchData
module.exports.renderCard = renderCard
