// Contexto compartilhado dos módulos de tema (design/gen/themes/<id>.js).
// Fornece dados fictícios, personagens, party, sprite do acampamento e helper de animação.
const fs = require('fs')
const path = require('path')
const M = require('../mock')
const party = require('../../../lib/party')
const camp = require('../camp')
const { P, SW, SH } = require('../lib')

const chars = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'out', 'chars.json'), 'utf8'))

// Lista oficial de cards que TODO tema precisa ter (ordem = ordem de exibição nas abas)
const CARD_KEYS = [
  ['stats', 'Stats gerais', 'Visão geral'],
  ['langs-donut', 'Linguagens · rosca', 'Linguagens'],
  ['langs-bars', 'Linguagens · barras', 'Linguagens'],
  ['langs-stack', 'Linguagens · faixa 100%', 'Linguagens'],
  ['langs-waffle', 'Linguagens · waffle', 'Linguagens'],
  ['langs-treemap', 'Linguagens · treemap', 'Linguagens'],
  ['repos', 'Top repositórios', 'Visão geral'],
  ['heatmap', 'Heatmap de contribuições', 'Atividade'],
  ['streak', 'Sequência de contribuições', 'Atividade'],
  ['hours', 'Horários de código', 'Atividade'],
  ['activity', 'Últimos 12 meses', 'Atividade'],
  ['owl', 'Night Owl', 'Atividade'],
  ['mood', 'Commit Mood', 'Personalidade'],
  ['dna', 'Developer DNA', 'Personalidade'],
  ['graveyard', 'Project Graveyard', 'Personalidade'],
  ['stack', 'Tech Stack', 'Visão geral'],
  ['rpg-party', 'Coding RPG · party no acampamento', 'Coding RPG'],
  ['rpg-sheet', 'Coding RPG · ficha do herói (radar)', 'Coding RPG'],
  ['rpg-class', 'Coding RPG · classe em ação (Type Wizard)', 'Coding RPG'],
]

// party fictícia (mesma da proposta)
const now = new Date('2026-12-01').getTime()
const mk = (language, stars, forks, pushed, created) => ({ language, stargazers_count: stars, forks_count: forks, pushed_at: pushed, created_at: created, fork: false })
const repos = []
const add = (lang, n, stars, forks, created) => { for (let i = 0; i < n; i++) repos.push(mk(lang, Math.round(stars * Math.pow(0.8, i)), Math.round(forks * Math.pow(0.75, i)), i < 3 ? '2026-11-1' + i : '2025-03-01', created)) }
add('TypeScript', 14, 90, 14, '2019-02-01'); add('Python', 11, 50, 8, '2018-06-01'); add('Go', 7, 30, 4, '2021-01-01')
add('Rust', 4, 20, 3, '2023-09-01'); add('JavaScript', 5, 30, 4, '2017-04-01'); add('Shell', 3, 12, 1, '2020-04-01')
const bytes = { TypeScript: 2400000, Python: 1500000, Go: 600000, Rust: 240000, JavaScript: 700000, Shell: 80000 }
const team = party.pickParty(party.languageProfiles(repos, bytes, now)).map(p => ({ ...p, stats: party.statsFor(p), char: chars[p.cls] }))
const LC = { TypeScript: '#3178c6', Python: '#ffd43b', Go: '#00ADD8', Rust: '#dea584', JavaScript: '#f1e05a', Java: '#b07219', Swift: '#F05138', Ruby: '#CC342D', 'C++': '#f34b7d', Shell: '#89e051' }

const b64 = (buf) => 'data:image/png;base64,' + P.png(buf).toString('base64')
function campSheet() {
  const n = 12, s = new P.Buf(SW * n, SH)
  for (let i = 0; i < n; i++) {
    const f = camp.campFrame(team.map(t => ({ cls: t.cls, lang: t.lang, level: t.level, color: LC[t.lang] || t.char?.color })), i, n)
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) s.px[y * s.w + i * SW + x] = f.px[y * SW + x]
  }
  return b64(s)
}

// Animação por sprite sheet (CSS steps). ctx.css acumula as regras; o HTML devolvido é <div class="pxa a-ID">.
const cssRules = []
function anim(id, sheet, n, durations, label = '') {
  const total = durations.reduce((a, b) => a + b, 0)
  let t = 0, kf = ''
  durations.forEach((d, i) => { kf += `${(t / total * 100).toFixed(3)}%{background-position:${n === 1 ? 0 : (i / (n - 1) * 100).toFixed(4)}% 0}`; t += d })
  cssRules.push(`.a-${id}{background-image:url(${sheet});background-size:${n * 100}% 100%;animation:k-${id} ${total}ms step-end infinite}@keyframes k-${id}{${kf}}`)
  return `<div class="pxa a-${id}" role="img" aria-label="${label}"></div>`
}
const classAnim = (id) => { const c = chars[id]; return anim('cls-' + id, c.sheet, c.nAction + c.nIdle, [...Array(c.nAction).fill(90), ...Array(c.nIdle).fill(250)], c.sceneName) }

let _camp
const ctx = {
  M, chars, team, LC, CARD_KEYS, SW, SH,
  get campSheet() { return (_camp ||= campSheet()) },
  anim, classAnim,
  campAnim: () => anim('camp', ctx.campSheet, 12, Array(12).fill(110), 'Party ao redor da fogueira'),
  cssRules,
  mockProfile: team[0],
}
module.exports = ctx
