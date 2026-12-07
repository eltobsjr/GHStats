// Fábrica dos endpoints de api/: lê a query, busca os dados (lib/data/*) e devolve o card novo em SVG.
// Mantém as mesmas URLs de antes (?user=&theme=); temas antigos caem no 16-bit (veja lib/cards.js).
const { createClient } = require('./github')
const { getTheme } = require('./themes')
const { errorCard } = require('./svg')
const cards = require('./cards')
const rpgScene = require('./rpg-scene')
const { treemapTall } = require('../design/gen/treemap-tall')
const { PAL } = require('../design/gen/pxui')
const { GB, ARC } = require('../design/gen/palettes')
const { langColors } = require('./themes')

const LANG_TYPES = ['donut', 'bars', 'stack', 'waffle', 'treemap']
const NEED_TOKEN = 'Adicione GITHUB_TOKEN para ver este card.'

// nome do endpoint -> { carrega os dados, monta o modelo e a chave do card }
// Nomes longos estouram o título dos cards (visto em 4 temas): limita a 16 caracteres, cabe em todos.
const fitName = (n, max = 16) => { n = String(n == null ? '' : n).trim(); return n.length > max ? n.slice(0, max - 2).trimEnd() + '..' : n }

const specs = {
  stats: { data: () => require('./data/stats'), key: () => 'stats', model: d => ({ M: { stats: { ...d, name: fitName(d.name), totalCommits: d.totalCommits ?? 0 } } }) },
  langs: { data: () => require('./data/langs'), key: q => 'langs-' + (LANG_TYPES.includes(q.type) ? q.type : 'donut'), model: d => ({ M: { langs: d.map(l => ({ ...l, color: l.color || langColors[l.name] || '#8b949e' })) } }) },
  repos: { data: () => require('./data/repos'), key: () => 'repos', model: d => ({ M: { repos: d.slice(0, 5) } }) },
  heatmap: { data: () => require('./data/heatmap'), key: () => 'heatmap', needsToken: d => !d.weeks, model: d => ({ M: { weeks: d.weeks, streak: { currentStreak: 0, longestStreak: 0, totalContributions: d.total } } }) },
  streak: { data: () => require('./data/streak'), key: () => 'streak', needsToken: d => !d.hasToken, model: d => ({ M: { streak: d } }) },
  hours: { data: () => require('./data/hours'), key: () => 'hours', needsToken: d => !d.grid, model: d => ({ M: { grid: d.grid } }) },
  activity: { data: () => require('./data/activity'), key: () => 'activity', needsToken: d => !d.months, model: d => ({ M: { activity: [...Array(Math.max(0, 12 - d.months.length)).fill(0), ...d.months.map(m => m.count)] } }) },
  nocturnal: { data: () => require('./data/nocturnal'), key: () => 'owl', needsToken: d => !d.periods, model: d => ({ M: { owl: { ...d.periods, pct: d.nightPct } } }) },
  mood: { data: () => require('./data/mood'), key: () => 'mood', model: d => ({ M: { mood: d } }) },
  dna: { data: () => require('./data/dna'), key: () => 'dna', model: d => ({ M: { dna: d } }) },
  graveyard: { data: () => require('./data/graveyard'), key: () => 'graveyard', model: d => ({ M: { graveyard: d } }) },
  rpg: { data: () => require('./data/rpg'), key: () => 'rpg', model: d => ({ team: d.team }) },
}

// SVG do card pedido (sem acesso à rede); usado pelo handler e pelos testes.
function renderFor(name, data, query = {}) {
  const spec = specs[name]
  const theme = cards.themeId(query.theme)
  if (spec.needsToken && spec.needsToken(data)) return errorCard(NEED_TOKEN, getTheme('dark'))
  if (name === 'rpg') {
    const team = data.team
    if (query.view === 'party') return rpgScene.party(team, theme, langColors)
    if (query.view === 'sheet') return cards.render('rpg-sheet', spec.model(data), theme)
    return rpgScene.scene(team[0], theme)
  }
  if (name === 'langs' && query.type === 'treemap' && query.shape === 'tall') {
    return treemapTall(spec.model(data).M.langs, theme === 'gameboy' ? GB : theme === 'arcade' ? ARC : PAL)
  }
  return cards.render(spec.key(query), spec.model(data), theme) || errorCard('Card indisponível neste tema.', getTheme('dark'))
}

function make(name) {
  const spec = specs[name]
  const handler = async function handler(req, res) {
    // /api/stack é roteado para api/langs (vercel.json): o plano gratuito da Vercel aceita no máximo 12 funções.
    if (name === 'langs' && req.query.card === 'stack') return require('./stack-handler')(req, res)
    const { user } = req.query
    const fallback = getTheme('dark')
    res.setHeader('Content-Type', 'image/svg+xml')
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=1800')
    if (typeof user !== 'string' || !user.trim()) return res.end(errorCard(`Use /api/${name}?user=SEU_USUARIO`, fallback))
    try {
      const data = await spec.data().fetchData(createClient(req.query), encodeURIComponent(user.trim()))
      res.end(renderFor(name, data, req.query))
    } catch (err) {
      if (err.status === 404) return res.end(errorCard(`Usuário "${user}" não encontrado.`, fallback))
      if (err.status === 403) return res.end(errorCard('Limite da API do GitHub atingido. Adicione GITHUB_TOKEN.', fallback))
      res.end(errorCard('Erro ao carregar os dados. Tente novamente mais tarde.', fallback))
    }
  }
  handler.renderFor = (data, query) => renderFor(name, data, query)
  return handler
}

module.exports = { make, renderFor, specs, LANG_TYPES }
