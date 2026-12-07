// Party do Coding RPG: escolhe 4 classes sem repetição a partir das linguagens mais usadas
// e calcula nível e status (6 eixos) de forma coerente com os dados reais do GitHub.

// Linguagem -> personagem. Vários idiomas podem apontar para o mesmo personagem;
// a party nunca repete personagem (a próxima linguagem do ranking assume).
const CLASS_OF = {
  TypeScript: 'wizard', JavaScript: 'js', Python: 'python', 'Jupyter Notebook': 'python', R: 'python', Julia: 'python',
  Go: 'go', Rust: 'rust', Java: 'java', Kotlin: 'java', 'C#': 'java', Scala: 'java',
  Swift: 'swift', Dart: 'swift', Ruby: 'ruby', Elixir: 'ruby',
  C: 'cpp', 'C++': 'cpp', Zig: 'cpp',
  Shell: 'shell', Lua: 'shell', Perl: 'shell', Haskell: 'shell', PowerShell: 'shell', Dockerfile: 'shell',
  PHP: 'js', CoffeeScript: 'js', Vue: 'js', Svelte: 'js', HTML: 'wizard', CSS: 'ruby',
}
const ALL_CLASSES = ['wizard', 'js', 'python', 'go', 'rust', 'java', 'swift', 'ruby', 'cpp', 'shell']

// Bônus de classe: cada arquétipo tem um eixo de assinatura (x1.15) e um ponto fraco (x0.92).
// Eixos: hp, atk, def, mag, res, spd
const CLASS_TILT = {
  wizard: { up: 'mag', down: 'def' },
  js:     { up: 'spd', down: 'res' },
  python: { up: 'mag', down: 'atk' },
  go:     { up: 'spd', down: 'mag' },
  rust:   { up: 'def', down: 'spd' },
  java:   { up: 'hp',  down: 'spd' },
  swift:  { up: 'atk', down: 'hp' },
  ruby:   { up: 'mag', down: 'hp' },
  cpp:    { up: 'atk', down: 'res' },
  shell:  { up: 'spd', down: 'def' },
}

const AXES = [
  { key: 'hp',  label: 'PV',  long: 'Vitalidade',  src: 'anos de projeto' },
  { key: 'atk', label: 'ATQ', long: 'Ataque',      src: 'código escrito' },
  { key: 'def', label: 'DEF', long: 'Defesa',      src: 'estrelas' },
  { key: 'spd', label: 'VEL', long: 'Velocidade',  src: 'atividade recente' },
  { key: 'res', label: 'RES', long: 'Resistência', src: 'forks e comunidade' },
  { key: 'mag', label: 'MAG', long: 'Magia',       src: 'variedade de repos' },
]

const DAY = 86400000
const logScale = (v, cap) => Math.min(1, Math.log10(1 + Math.max(0, v)) / Math.log10(1 + cap))

function levelFromXp(xp) { return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) }
function xpFor(level) { return level * level * 100 }

// repos: [{language, stargazers_count, forks_count, pushed_at, created_at}], bytes: { [lang]: bytes }
function languageProfiles(repos, bytes = {}, now = Date.now()) {
  const by = {}
  for (const r of repos) {
    if (r.fork || !r.language) continue
    const p = (by[r.language] ||= { lang: r.language, repos: 0, stars: 0, forks: 0, recent: 0, oldest: now, bytes: 0 })
    p.repos++
    p.stars += r.stargazers_count || 0
    p.forks += r.forks_count || 0
    if (r.pushed_at && now - new Date(r.pushed_at).getTime() < 90 * DAY) p.recent++
    if (r.created_at) p.oldest = Math.min(p.oldest, new Date(r.created_at).getTime())
  }
  for (const [lang, b] of Object.entries(bytes)) if (by[lang]) by[lang].bytes = b
  for (const p of Object.values(by)) {
    if (!p.bytes) p.bytes = p.repos * 12000 // sem dados de bytes: estimativa por repo
    p.years = Math.max(0, (now - p.oldest) / (365 * DAY))
    p.xp = Math.round(p.bytes / 1000 + p.stars * 50 + p.repos * 5 + p.forks * 20)
    p.level = levelFromXp(p.xp)
  }
  return Object.values(by).sort((a, b) => b.xp - a.xp)
}

// Escolhe até 4 personagens distintos seguindo o ranking das linguagens.
function pickParty(profiles, size = 4) {
  const used = new Set()
  const party = []
  for (const p of profiles) {
    const cls = CLASS_OF[p.lang]
    if (!cls || used.has(cls)) continue
    used.add(cls)
    party.push({ ...p, cls })
    if (party.length === size) break
  }
  // completa com personagens ainda não usados (nível 1) se o usuário tiver poucas linguagens
  for (const cls of ALL_CLASSES) {
    if (party.length === size) break
    if (!used.has(cls)) { used.add(cls); party.push({ lang: null, cls, repos: 0, stars: 0, forks: 0, recent: 0, years: 0, bytes: 0, xp: 0, level: 1 }) }
  }
  return party
}

// Status: valor = n * teto(nível) + nível, onde n em [0,1] vem de escala logarítmica dos dados.
// O teto cresce com o nível, então personagem de nível alto tem números maiores e o radar fica coerente.
function statsFor(p) {
  const n = {
    hp:  logScale(p.years, 12),
    atk: logScale(p.bytes / 1000, 2000),
    def: logScale(p.stars, 1000),
    mag: logScale(p.repos, 60),
    res: logScale(p.forks, 300),
    spd: p.repos ? Math.min(1, p.recent / Math.max(1, Math.min(p.repos, 6))) : 0,
  }
  const tilt = CLASS_TILT[p.cls] || {}
  const cap = 60 + p.level * 12
  const out = {}
  for (const a of AXES) {
    let v = n[a.key]
    if (tilt.up === a.key) v = Math.min(1, v * 1.15 + 0.04)
    if (tilt.down === a.key) v *= 0.92
    out[a.key] = Math.round(v * cap + p.level)
  }
  return { values: out, max: cap + p.level, norm: Object.fromEntries(AXES.map(a => [a.key, Math.min(1, out[a.key] / (cap + p.level))])) }
}

module.exports = { CLASS_OF, ALL_CLASSES, CLASS_TILT, AXES, levelFromXp, xpFor, languageProfiles, pickParty, statsFor, logScale }
