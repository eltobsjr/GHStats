// Gera site/data.json (catálogo de cards com as alturas reais + todos os ícones) para o site e o laboratório.
// Roda no build da Vercel (vercel.json) e localmente com `npm run site`.
const fs = require('fs')
const path = require('path')
const { ICONS } = require('../design/gen/icons')
const aliases = require('../design/gen/icons/aliases')
const { THEME_IDS } = require('../lib/cards')

const CATALOG = [
  { id: 'rpg-scene', name: 'Coding RPG', group: 'RPG', api: 'rpg', q: {}, info: 'Seu personagem em ação, com nível e XP' },
  { id: 'rpg-party', name: 'Party na fogueira', group: 'RPG', api: 'rpg', q: { view: 'party' }, info: 'Os 4 personagens das suas linguagens' },
  { id: 'rpg-sheet', name: 'Ficha do herói', group: 'RPG', api: 'rpg', q: { view: 'sheet' }, info: 'Radar de 6 atributos' },
  { id: 'langs-treemap-tall', name: 'Treemap (alinha com o RPG)', group: 'Linguagens', api: 'langs', q: { type: 'treemap', shape: 'tall' }, info: 'Mesma altura do Coding RPG' },
  { id: 'langs-donut', name: 'Linguagens · rosca', group: 'Linguagens', api: 'langs', q: { type: 'donut' } },
  { id: 'langs-bars', name: 'Linguagens · barras', group: 'Linguagens', api: 'langs', q: { type: 'bars' } },
  { id: 'langs-stack', name: 'Linguagens · faixa 100%', group: 'Linguagens', api: 'langs', q: { type: 'stack' } },
  { id: 'langs-waffle', name: 'Linguagens · waffle', group: 'Linguagens', api: 'langs', q: { type: 'waffle' } },
  { id: 'langs-treemap', name: 'Linguagens · treemap', group: 'Linguagens', api: 'langs', q: { type: 'treemap' } },
  { id: 'stats', name: 'Stats gerais', group: 'Perfil', api: 'stats', q: {} },
  { id: 'repos', name: 'Top repositórios', group: 'Perfil', api: 'repos', q: {} },
  { id: 'streak', name: 'Sequência de contribuições', group: 'Atividade', api: 'streak', q: {} },
  { id: 'heatmap', name: 'Heatmap de contribuições', group: 'Atividade', api: 'heatmap', q: {} },
  { id: 'activity', name: 'Últimos 12 meses', group: 'Atividade', api: 'activity', q: {} },
  { id: 'hours', name: 'Horários de código', group: 'Atividade', api: 'hours', q: {} },
  { id: 'nocturnal', name: 'Night Owl', group: 'Atividade', api: 'nocturnal', q: {} },
  { id: 'mood', name: 'Commit Mood', group: 'Personalidade', api: 'mood', q: {} },
  { id: 'dna', name: 'Developer DNA', group: 'Personalidade', api: 'dna', q: {} },
  { id: 'graveyard', name: 'Project Graveyard', group: 'Personalidade', api: 'graveyard', q: {} },
  { id: 'stack-marquee', name: 'Tech Stack · carrossel infinito', group: 'Tecnologias', api: 'stack', q: { marquee: '1' }, stack: true, info: 'Uma fila que rola sem parar' },
  { id: 'stack-grid', name: 'Tech Stack · grade', group: 'Tecnologias', api: 'stack', q: { labels: '1' }, stack: true, info: 'Ícones em grade, com ou sem rótulos' },
]

async function height(c) {
  const query = { user: 'demo', demo: '1', theme: 'pixel', ...c.q }
  let body = ''
  if (c.api === 'stack') {
    await require('../lib/stack-handler')({ query: { ...query, items: 'java,python,react,docker,git,linux,rust,go' } }, { setHeader() {}, end: x => { body += x } })
  } else {
    await require('../api/' + c.api)({ query }, { setHeader() {}, end: x => { body += x } })
  }
  const m = body.match(/<svg[^>]*width="([\d.]+)" height="([\d.]+)"/)
  return m ? { w: Math.round(+m[1]), h: Math.round(+m[2]) } : { w: 495, h: 200 }
}

;(async () => {
  const cards = []
  for (const c of CATALOG) cards.push({ ...c, ...(await height(c)) })
  const icons = Object.entries(ICONS).map(([k, i]) => ({ k, n: i.name, l: i.label, c: i.color, r: i.rows.join('/'), p: i.pal }))
    .sort((a, b) => a.n.localeCompare(b.n, 'en', { sensitivity: 'base' }))
  const out = { cards, icons, aliases, themes: THEME_IDS, count: icons.length }
  fs.writeFileSync(path.join(__dirname, '..', 'site', 'data.json'), JSON.stringify(out))
  console.log('site/data.json:', cards.length, 'cards,', icons.length, 'ícones,', Math.round(JSON.stringify(out).length / 1024) + 'KB')
})()
