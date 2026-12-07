// Monta proposta-visual.html (autocontido). Uso: node design/gen/build.js && node design/gen/page.js
const fs = require('fs')
const path = require('path')
const { Px, PAL, shade } = require('./pxui')
const C = require('./cards16')
const RD = require('./radar')
const M = require('./mock')
const TS = require('./themes_smooth')
const camp = require('./camp')
const { P, SW, SH } = require('./lib')
const party = require('../../lib/party')
const { stack } = require('./stack')
const { iconGallery, iconGalleryCss, iconCount } = require('./icon-gallery')

const ROOT = path.join(__dirname, '..', '..')
const chars = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'out', 'chars.json'), 'utf8'))
const ORIG = fs.readFileSync(process.env.CODEX_ORIGINAL || path.join(ROOT, 'design', 'proposta-original.html'), 'utf8')
const oldCss = [...ORIG.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')
const b64 = (buf) => 'data:image/png;base64,' + P.png(buf).toString('base64')
const svgUri = (s) => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64')

// ---------- animação por sprite sheet (CSS steps) ----------
let animCss = ''
function anim(id, sheet, n, durations, label = '') {
  const total = durations.reduce((a, b) => a + b, 0)
  let t = 0, kf = ''
  durations.forEach((d, i) => { kf += `${(t / total * 100).toFixed(3)}%{background-position:${n === 1 ? 0 : (i / (n - 1) * 100).toFixed(4)}% 0}`; t += d })
  animCss += `.a-${id}{background-image:url(${sheet});background-size:${n * 100}% 100%;animation:k-${id} ${total}ms step-end infinite}@keyframes k-${id}{${kf}}\n`
  return `<div class="pxa a-${id}" role="img" aria-label="${label}"></div>`
}
// 20 quadros de ação (90 ms) + 12 de descanso (250 ms = 3 s de pausa)
function charAnim(c) {
  const d = [...Array(c.nAction).fill(90), ...Array(c.nIdle).fill(250)]
  return anim('c-' + c.id, c.sheet, c.nAction + c.nIdle, d, c.sceneName)
}

// ---------- party (acampamento) ----------
const now = new Date('2026-12-01').getTime()
const mk = (language, stars, forks, pushed, created, extra = {}) => ({ language, stargazers_count: stars, forks_count: forks, pushed_at: pushed, created_at: created, fork: false, ...extra })
const repos = []
const add = (lang, n, stars, forks, pushedBase, created) => { for (let i = 0; i < n; i++) repos.push(mk(lang, Math.round(stars * Math.pow(0.8, i)), Math.round(forks * Math.pow(0.75, i)), i < 3 ? '2026-11-' + String(10 + i).padStart(2, '0') : '2025-03-01', created)) }
add('TypeScript', 14, 90, 14, 0, '2019-02-01')
add('Python', 11, 50, 8, 0, '2018-06-01')
add('Go', 7, 30, 4, 0, '2021-01-01')
add('Kotlin', 3, 15, 1, 0, '2022-01-01')
add('Rust', 4, 20, 3, 0, '2023-09-01')
add('JavaScript', 5, 30, 4, 0, '2017-04-01')
add('Shell', 3, 12, 1, 0, '2020-04-01')
const bytes = { TypeScript: 2400000, Python: 1500000, Go: 600000, Kotlin: 90000, Rust: 240000, JavaScript: 700000, Shell: 80000 }
const profiles = party.languageProfiles(repos, bytes, now)
const team = party.pickParty(profiles).map(p => ({ ...p, stats: party.statsFor(p), char: chars[p.cls] }))
const LC = { TypeScript: '#3178c6', Python: '#ffd43b', Go: '#00ADD8', Rust: '#dea584', JavaScript: '#f1e05a', Java: '#b07219', Swift: '#F05138', Ruby: '#CC342D', 'C++': '#f34b7d', Shell: '#89e051', Kotlin: '#A97BFF' }
const campFrames = []
for (let i = 0; i < 12; i++) campFrames.push(camp.campFrame(team.map(t => ({ cls: t.cls, lang: t.lang, level: t.level, color: LC[t.lang] || t.char?.color || '#8fa0ff' })), i, 12))
const campSheet = (() => { const w = SW, s = new P.Buf(w * 12, SH); campFrames.forEach((f, i) => { for (let y = 0; y < SH; y++) for (let x = 0; x < w; x++) s.px[y * s.w + i * w + x] = f.px[y * w + x] }); return b64(s) })()
const campHtml = anim('camp', campSheet, 12, Array(12).fill(110), 'Party ao redor da fogueira')

function hudSvg(m, opt = {}) {
  const px = new Px(165, 26)
  px.card('', {})
  px.panel(0, 0, 165, 26, { fill: PAL.bg2, edge: m.color, hi: m.color, lo: shade(m.color, -0.5) })
  px.rect(5, 5, 6, 6, m.color); px.rect(5, 5, 6, 1, 'rgba(255,255,255,.45)')
  px.text(14, 4, m.name.toUpperCase(), PAL.text, 2, 'start', PAL.line)
  px.text(160, 5, (m.lang || '').toUpperCase(), m.color, 1, 'end')
  px.text(5, 15, 'LV', PAL.sub, 1); px.text(14, 13, String(m.level), PAL.gold, 2, 'start', PAL.line)
  const base = m.level * m.level * 100, next = (m.level + 1) ** 2 * 100
  px.blocks(30, 16, 70, 4, Math.min(1, (m.xp - base) / (next - base)), m.color, { cell: 2, gap: 1 })
  px.text(160, 16, Math.round((m.xp - base) / (next - base) * 100) + '% P/ LV ' + (m.level + 1), PAL.sub, 1, 'end')
  return px.svg('class="hud16"')
}

// ---------- tabs de ficha do herói ----------
const sheets = team.map((t, i) => {
  const m = { cls: t.cls, name: t.char?.name || t.cls, lang: t.lang, level: t.level, xp: t.xp, color: LC[t.lang] || t.char?.color, stats: t.stats }
  return { t, m, svg: RD.charSheet(m, t.char?.portrait) }
})
const AX = party.AXES

// ---------- rodapé do pixel-art ----------
const frame = (inner, cls = '') => `<div class="pxframe ${cls}">${inner}</div>`

// ---------- ANTES (cards atuais) ----------
function oldRpg(id) {
  try {
    const rpg = require(path.join(ROOT, 'api/rpg.js'))
    const { getTheme } = require(path.join(ROOT, 'lib/themes'))
    const { getClass } = require(path.join(ROOT, 'lib/sprites'))
    const lang = chars[id].lang
    const lvl = { wizard: 21, js: 11, python: 14, go: 9, rust: 12, java: 18, swift: 21, ruby: 8, cpp: 25, shell: 6 }[id] || 10
    const xp = lvl * lvl * 100 + 150
    const svg = rpg.renderCard({ xp, level: lvl, xpForNext: (lvl + 1) ** 2 * 100, className: getClass(lang).name, topLang: lang }, getTheme('dark'))
    return `<img class="old" loading="lazy" src="${svgUri(svg)}" alt="Versão atual">`
  } catch (e) { return '<p class="caption">indisponível</p>' }
}

// ---------- artigos dos quadros ----------
const articles = {}
for (let chunk of ORIG.split('<article class="comparison"').slice(1)) {
  chunk = chunk.split('</article>')[0] + '</article>'
  const title = chunk.match(/<h3>(.*?)<\/h3>/)[1]
  const panels = chunk.split('<div class="panel">')
  articles[title] = { antes: '<div class="panel">' + panels[1], depois: panels[2] ? ('<div class="panel">' + panels[2]).replace(/<\/div>\s*<\/article>\s*$/, '') : '' , caption: (chunk.match(/<p class="caption">(.*?)<\/p>/) || [])[1] || '' }
}
const px16 = (svg, label = '16-bit') => `<div class="panel px16"><div class="pad label">${label}</div><div class="px16box">${svg}</div></div>`
function cmp(title, key, svg16, opts = {}) {
  const a = articles[key]
  const dep = opts.noDepois ? '' : a.depois
  return `<article class="comparison"><h3>${title}</h3><p class="caption">${opts.caption || a.caption}</p><div class="grid compare ${opts.noDepois ? 'bi' : 'tri'}">${a.antes}${dep}${px16(svg16, opts.label || 'Depois · 16-bit')}</div></article>`
}

const quadros = [
  cmp('Stats gerais', 'Stats gerais', C.stats(M.stats)),
  cmp('Top repositórios', 'Top repositórios', C.repos(M.repos)),
  cmp('Heatmap de contribuições', 'Heatmap de contribuições', C.heat(M.weeks)),
  cmp('Sequência de contribuições', 'Sequência de contribuições', C.streak(M.streak)),
  cmp('Horários de código', 'Horários de código', C.hours(M.grid)),
  cmp('Night Owl', 'Night Owl', C.owl(M.owl)),
  cmp('Atividade nos últimos 12 meses', 'Atividade nos últimos 12 meses', C.activity(M.activity)),
  cmp('Commit Mood · refeito', 'Mood dos commits', C.mood(M.mood), { noDepois: true, label: 'Novo · retrato + equalizador', caption: 'Antes eram barras simples. Agora um retrato muda de expressão conforme o humor dominante (construtor, caçador de bugs, faxineiro, escriba, agente do caos, eterno rascunho) e um equalizador mostra a mistura.' }),
  cmp('Developer DNA · refeito', 'Developer DNA', C.dna(M.dna), { noDepois: true, label: 'Novo · dupla hélice', caption: 'Uma dupla hélice de verdade: cada degrau é um “gene” colorido na proporção de frontend, backend, infra, dados e sistemas.' }),
  cmp('Project Graveyard · refeito', 'Project Graveyard', C.graveyard(M.graveyard, PAL, { animate: true }), { noDepois: true, label: 'Novo · cemitério em pixel art', caption: 'Cada repositório morto vira uma lápide com o nome, os dormentes viram fantasmas flutuando e os ativos viram flores. Nada de barras.' }),
].join('\n')

// ---------- linguagens (5 gráficos) ----------
const langs = M.langs
const langBlock = [['Rosca', C.langDonut(langs)], ['Barras em blocos', C.langBars(langs)], ['Faixa empilhada 100%', C.langStack(langs)], ['Waffle 10×10', C.langWaffle(langs)], ['Treemap', C.langTreemap(langs)]]
  .map(([n, s]) => `<div class="panel"><div class="pad label">${n}</div><div class="px16box">${s}</div></div>`).join('')

// ---------- temas ----------
const GB = { bg: '#8bac0f', bg2: '#9bbc0f', panel: '#306230', line: '#0f380f', edge: '#0f380f', edgeL: '#306230', edgeD: '#0f380f', text: '#0f380f', sub: '#306230', dim: '#306230', gold: '#0f380f', green: '#0f380f', red: '#0f380f', cyan: '#0f380f', pink: '#0f380f', orange: '#0f380f', purple: '#0f380f' }
const ARC = { bg: '#0a0a0a', bg2: '#1a0a0a', panel: '#1a1a1a', line: '#000000', edge: '#ff3030', edgeL: '#ff7070', edgeD: '#701010', text: '#ffffff', sub: '#ffd000', dim: '#806000', gold: '#ffd000', green: '#30ff60', red: '#ff3030', cyan: '#30e0ff', pink: '#ff30c0', orange: '#ff8000', purple: '#a060ff' }
const themeCards = [
  ['16-bit Azul (padrão pixel)', 'JRPG de SNES: molduras em degrau, fonte de pixel, blocos', C.stats(M.stats), ['#0e1230', '#4f63d8', '#ffd24a', '#4be08a', '#ff7ad9']],
  ['Game Boy', 'quatro tons de verde, sem exceção', C.stats(M.stats, GB), ['#0f380f', '#306230', '#8bac0f', '#9bbc0f', '#8bac0f']],
  ['Arcade', 'preto, vermelho e amarelo de fliperama', C.stats(M.stats, ARC), ['#0a0a0a', '#ff3030', '#ffd000', '#30e0ff', '#30ff60']],
].map(([n, tag, svg, sw]) => ({ n, tag, svg, sw, pixel: true }))
Object.values(TS.THEMES).forEach(t => themeCards.push({ n: t.name, tag: t.tag, svg: t.render(), sw: t.sw }))
const themesHtml = themeCards.map(t => `<div class="panel"><div class="pad"><div class="label">${t.pixel ? 'tema pixel' : 'tema suave'}</div><h3>${t.n}</h3><p class="caption" style="margin:2px 0 8px">${t.tag}</p></div><div class="px16box">${t.svg}</div><div class="sw">${t.sw.map(c => `<i style="background:${c}" title="${c}"></i>`).join('')}</div></div>`).join('')

const stackItems = ['java', 'spring', 'cplusplus', 'python', 'javascript', 'typescript', 'dart', 'flutter',
  'html5', 'css3', 'react', 'nextjs', 'angular', 'postgresql', 'arduino', 'raspberrypi']
const stackThemes = ['pixel', 'gameboy', 'arcade', ...Object.keys(TS.THEMES)]
const stackCards = stackThemes.map((theme, i) => `<div class="panel"><div class="pad label">${themeCards[i].n}</div><img class="stack-card" src="${svgUri(stack(stackItems, { theme, labels: true }))}" width="495" alt="Tech Stack em ${themeCards[i].n}"></div>`)

// ---------- elenco ----------
const ORDER = ['wizard', 'js', 'python', 'go', 'rust', 'java', 'swift', 'ruby', 'cpp', 'shell']
const rosterIds = ORDER.filter(id => chars[id])
const LVL = { wizard: 21, js: 11, python: 14, go: 9, rust: 12, java: 18, swift: 21, ruby: 8, cpp: 25, shell: 6 }
const roster = rosterIds.map(id => {
  const c = chars[id]
  const lvl = LVL[id]
  const m = { name: c.name, lang: c.lang, level: lvl, xp: lvl * lvl * 100 + Math.round((2 * lvl + 1) * 100 * 0.62), color: c.color }
  return `<article class="comparison char"><h3>${c.name} <small>· ${c.lang}</small></h3><p class="caption"><b>${c.sceneName}.</b> ${c.action}</p>
    <div class="grid compare"><div class="panel"><div class="pad label">Antes</div>${oldRpg(id)}</div>
    <div class="panel"><div class="pad label">Depois · pixel art quadro a quadro</div><div class="rpgcard">${frame(charAnim(c))}${hudSvg(m)}</div></div></div></article>`
}).join('\n')

const tabs = sheets.map((s, i) => `<button class="tab${i ? '' : ' on'}" data-tab="${i}" style="--c:${s.m.color}">${(s.m.lang || '').toUpperCase()} · LV ${s.m.level}</button>`).join('')
const tabBodies = sheets.map((s, i) => `<div class="tabbody${i ? '' : ' on'}" data-body="${i}"><div class="px16box">${s.svg}</div></div>`).join('')
const statTable = AX.map(a => `<tr><td><b>${a.label}</b> ${a.long}</td><td>${a.src}</td>${sheets.map(s => `<td class="num">${s.m.stats.values[a.key]}</td>`).join('')}</tr>`).join('')
const partyRows = team.map(t => `<tr><td>${t.lang || '—'}</td><td>${t.char?.name || t.cls}</td><td class="num">${t.repos}</td><td class="num">${t.stars}</td><td class="num">${t.xp.toLocaleString('pt-BR')}</td><td class="num">${t.level}</td></tr>`).join('')

const css = `${oldCss}
.px16box{padding:4px;background:#0a1018}.px16 .px16box{padding:0}.px16box svg{display:block;width:100%;height:auto}
.pxa{width:100%;aspect-ratio:${SW}/${SH};image-rendering:pixelated;background-repeat:no-repeat}
.pxframe{background:#0a0c22;padding:3px;box-shadow:0 0 0 3px #4f63d8,0 0 0 6px #0a0c22;margin:9px}
.rpgcard{padding:6px 10px 12px}.rpgcard .hud16{display:block;width:calc(100% - 18px);height:auto;margin:4px 9px 0}
.tri.grid{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.45fr)!important;gap:10px!important}.bi.grid{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)!important;gap:10px!important}
.compare.grid .px16 .label{padding-bottom:6px}
.char small{color:var(--muted);font-weight:400}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}
.tab{font:700 12px ui-monospace,monospace;letter-spacing:.05em;color:var(--ink);background:#1b2a31;border:2px solid var(--c,#4f63d8);padding:8px 12px;cursor:pointer;border-radius:0}
.tab.on{background:var(--c);color:#0b1220}
.tabbody{display:none}.tabbody.on{display:block}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{padding:7px 8px;border-bottom:1px solid var(--line);text-align:left}.num{text-align:right;font-variant-numeric:tabular-nums}
.sw{display:flex;gap:0}.sw i{flex:1;height:14px}
.two{display:grid;grid-template-columns:1.15fr 1fr;gap:16px;align-items:start}
.three2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.two2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.pause{position:fixed;right:16px;bottom:16px;z-index:9;font:700 12px ui-monospace,monospace;background:#26383f;color:var(--ink);border:2px solid var(--green);padding:8px 12px;cursor:pointer}
body.paused .pxa,body.paused .gbob0,body.paused .gbob1{animation-play-state:paused!important}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.gbob0{animation:bob 2.4s steps(3) infinite}.gbob1{animation:bob 3s steps(3) infinite .6s}
@media (prefers-reduced-motion:reduce){.pxa{animation:none!important}}
@media(max-width:900px){.tri.grid,.bi.grid,.two,.three2,.two2{grid-template-columns:1fr!important}}
#stack .stack-card{display:block;width:100%;height:auto}
#stack .two{grid-template-columns:repeat(2,minmax(0,1fr));margin-bottom:12px}
${iconGalleryCss}
${animCss}`

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>GHStats · Proposta visual v2</title><style>${css}</style></head><body>
<header><nav><strong>GHStats</strong><div class="navlinks"><a href="#party">Party</a><a href="#personagens">Personagens</a><a href="#quadros">Quadros</a><a href="#linguagens">Linguagens</a><a href="#temas">Temas</a><a href="#stack">Tech Stack</a><a href="#icones">Ícones</a><a href="#tecnica">Como entra no código</a></div></nav></header>
<main>
<h1>GHStats v2<br>pixel art de verdade</h1>
<p>Tudo desta página que parece pixel art foi desenhado em pixels, quadro a quadro, com o núcleo do Codixel. Nada de CSS girando imagem: cada ação é uma sequência de ${Object.values(chars)[0]?.nAction || 20} quadros e o descanso de 3 s tem o cenário vivo. Personagens de frente, um cenário por classe, ${rosterIds.length} classes e uma party de 4 que nunca repete personagem.</p>

<section id="party"><h2>Party no acampamento</h2>
<p>Os 4 personagens são as suas 4 linguagens mais usadas, sem repetir personagem (Kotlin e Java dividem o paladino, então a vaga passa para a próxima linguagem). O número sobre a cabeça é o <b>nível</b> da linguagem, não o XP.</p>
<div class="panel" style="margin-top:14px"><div class="pad label">Coding RPG · party</div><div class="rpgcard">${frame(campHtml)}</div></div>
<h3 style="margin:26px 0 6px">Ficha do herói · escolha o personagem</h3>
<div class="tabs">${tabs}</div>
<div class="two"><div class="panel">${tabBodies}</div>
<div class="panel"><div class="pad"><div class="label">como cada número nasce</div>
<table><thead><tr><th>Eixo</th><th>Fonte</th>${sheets.map(s => `<th class="num">${(s.m.lang || '').slice(0, 4)}</th>`).join('')}</tr></thead><tbody>${statTable}</tbody></table>
<p class="caption">Cada eixo usa escala logarítmica (dez commits a mais pesam menos que os dez primeiros). O teto do eixo cresce com o nível (<code>60 + nível × 12</code>), então herói de nível alto tem números maiores e o hexágono continua proporcional. Cada classe tem um eixo de assinatura (+15%) e um ponto fraco (−8%): o Wizard é forte em MAG e fraco em DEF; o Borrow Keeper é o contrário.</p></div></div></div>
<div class="panel" style="margin-top:12px"><div class="pad"><div class="label">como a party foi escolhida (dados fictícios)</div>
<table><thead><tr><th>Linguagem</th><th>Personagem</th><th class="num">Repos</th><th class="num">Estrelas</th><th class="num">XP</th><th class="num">Nível</th></tr></thead><tbody>${partyRows}</tbody></table>
<p class="caption">XP = KB de código + 50 × estrelas + 5 × repos + 20 × forks. Nível = ⌊√(XP ÷ 100)⌋. A fórmula está em <code>lib/party.js</code>, com testes.</p></div></div>
</section>

<section id="personagens"><h2>${rosterIds.length} personagens, cada um com cenário e ação</h2>
<p>Cada ação repete em loop com 3 s de descanso. As ações usam objetos do cenário e nenhuma é “pular”.</p>
${roster}
</section>

<section id="quadros"><h2>Os outros quadros</h2><p>Em cada linha: o atual, a proposta suave que você aprovou (quando existe) e a versão 16-bit. Mood, DNA e Graveyard foram refeitos do zero.</p>${quadros}</section>

<section id="linguagens"><h2>Linguagens · cinco tipos de gráfico</h2><p>Rosca, barras e faixa empilhada continuam, e entram waffle e treemap. Todos aceitam as cores oficiais das linguagens e qualquer tema.</p><div class="two2">${langBlock}</div></section>

<section id="temas"><h2>Temas</h2><p>O tema 16-bit agora é pixel por inteiro (fonte, bordas, ícones, gráficos), e ganhou duas variações (Game Boy e Arcade). Os temas suaves mudam composição e textura, não só as cores.</p><div class="three2">${themesHtml}</div></section>

<section id="stack"><h2>Tech Stack · ícones nos nossos temas</h2>
<div class="two"><div class="panel pad stack-before"><h3>Antes</h3><p>Ícones externos de CDN, cada um de um estilo.</p></div>
${stackCards[0]}</div>
<div class="two2">${stackCards.slice(1).join('')}</div>
<div class="icon-gallery" id="icones"><h2>Galeria de ícones · ${iconCount}</h2>${iconGallery()}</div>
</section>

<section id="tecnica"><h2>Como isso entra no código</h2>
<dl><div><dt>Sprites</dt><dd>Cada personagem vira um sprite sheet PNG embutido no SVG do quadro, animado com <code>steps()</code> de CSS. Funciona dentro de <code>&lt;img&gt;</code> no README do GitHub (sem JavaScript).</dd></div>
<div><dt>Geradores</dt><dd><code>design/gen/</code>: <code>lib.js</code> (base do herói), <code>chars/*.js</code> (um por classe), <code>camp.js</code> (party), <code>cards16.js</code> e <code>radar.js</code> (quadros 16-bit), <code>build.js</code> e <code>page.js</code> (esta página).</dd></div>
<div><dt>Falta ligar</dt><dd>Trocar <code>lib/sprites.js</code> pelos sheets, carregar os dados por linguagem em <code>api/rpg.js</code> (bytes por linguagem, datas) e portar os 16-bit para <code>lib/themes.js</code> / <code>lib/svg.js</code>.</dd></div></dl></section>
</main>
<button class="pause" id="pz">Pausar animações</button>
<script>
document.getElementById('pz').onclick=function(){document.body.classList.toggle('paused');this.textContent=document.body.classList.contains('paused')?'Retomar animações':'Pausar animações'}
document.querySelectorAll('.tab').forEach(function(b){b.onclick=function(){document.querySelectorAll('.tab,.tabbody').forEach(function(e){e.classList.remove('on')});b.classList.add('on');document.querySelector('[data-body="'+b.dataset.tab+'"]').classList.add('on')}})
</script></body></html>`
fs.writeFileSync(path.join(ROOT, 'site', 'proposta-visual.html'), html.replace(/[ \t]+$/gm, ''))
console.log('proposta-visual.html', Math.round(html.length / 1024) + 'KB', 'chars:', rosterIds.join(','), 'party:', team.map(t => t.lang + ':' + t.cls + ':L' + t.level).join(' '))
