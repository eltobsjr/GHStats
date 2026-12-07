// Quadros em 16-bit "de verdade": tudo em grade de pixels (fonte 5x7, ícones 7x7, barras em blocos).
// Cada função devolve um SVG pronto (string). Paleta trocável (pal) para outros temas pixel (Game Boy, NES...).
const { Px, PAL, shade } = require('./pxui')
const { P } = require('./lib')

const LANG = { TypeScript: '#3178c6', Python: '#ffd43b', Go: '#00ADD8', Shell: '#89e051', CSS: '#a06bff', HTML: '#e34c26', JavaScript: '#f1e05a', Rust: '#dea584' }

const ICONS = {
  star: ['...#...', '..###..', '#######', '.#####.', '..###..', '.##.##.', '##...##'],
  repo: ['#######', '#.....#', '#.###.#', '#.....#', '#.###.#', '#.....#', '#######'],
  person: ['..###..', '.#####.', '.#####.', '..###..', '.#####.', '#######', '#.....#'],
  fork: ['#.....#', '#.....#', '.#...#.', '..#.#..', '...#...', '...#...', '...#...'],
  flame: ['...#...', '..##...', '..###..', '.####.#', '#######', '#######', '.#####.'],
  moon: ['..###..', '.##....', '##.....', '##.....', '##.....', '.##...#', '..####.'],
  ghost: ['.#####.', '#######', '##.#.##', '#######', '#######', '#######', '#.#.#.#'],
  skull: ['.#####.', '#######', '#.###.#', '#######', '.#####.', '.#.#.#.', '..###..'],
  bug: ['#.###.#', '.#####.', '#######', '.#####.', '#######', '.#####.', '#.#.#.#'],
  heart: ['.##.##.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],
  spark: ['...#...', '...#...', '..###..', '#######', '..###..', '...#...', '...#...'],
  broom: ['......#', '....##.', '...##..', '..##...', '.####..', '######.', '#.#.#..'],
  scroll: ['.#####.', '#.....#', '#.###.#', '#.....#', '#.###.#', '#.....#', '.#####.'],
  boom: ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'],
  cone: ['...#...', '..###..', '..#.#..', '.#####.', '.#...#.', '#######', '#######'],
  clock: ['.#####.', '#..#..#', '#..#..#', '#..###.', '#.....#', '#.....#', '.#####.'],
  owl: ['#.....#', '##...##', '#######', '#.#.#.#', '#######', '.#####.', '..#.#..'],
  commit: ['..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '...#...', '...#...'],
  leaf: ['....###', '..#####', '.######', '#####.#', '####.#.', '##.#...', '#......'],
}
function icon(px, x, y, name, c, c2) {
  const m = ICONS[name]
  m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') px.px(x + i, y + j, c) }))
  if (c2) px.px(x + 1, y + 1, c2)
}

const fmt = (n) => n.toLocaleString('en-US')
const pct = (v, t) => Math.round((v / t) * 100)

// ---------- Stats gerais ----------
function stats(d, pal = PAL) {
  const px = new Px(165, 64, pal)
  px.card('GITHUB STATS', { accent: pal.gold, right: d.name })
  const tiles = [
    ['star', 'STARS', fmt(d.totalStars), pal.gold],
    ['commit', 'COMMITS', fmt(d.totalCommits), pal.green],
    ['person', 'FOLLOW', fmt(d.followers), pal.cyan],
    ['repo', 'REPOS', fmt(d.totalRepos), pal.pink],
  ]
  tiles.forEach(([ic, lab, val, col], i) => {
    const x = 7 + i * 38, y = 21
    px.panel(x, y, 36, 36, { fill: pal.bg2, edge: col, hi: shade(col, 0.1), lo: shade(col, -0.5) })
    icon(px, x + 14, y + 4, ic, col, '#ffffff')
    px.text(x + 18, y + 14, lab, pal.sub, 1, 'middle')
    px.text(x + 18, y + 22, val, pal.text, 2, 'middle', pal.line)
  })
  return px.svg()
}

// ---------- Linguagens: 5 tipos de gráfico ----------
function langDonut(langs, pal = PAL) {
  const px = new Px(165, 76, pal)
  px.card('LINGUAGENS', { accent: pal.cyan, right: 'ROSCA' })
  px.donut(35, 47, 24, 12, langs.map(l => ({ pct: l.pct, color: l.color })))
  px.text(35, 44, 'TOP', pal.sub, 1, 'middle')
  px.text(35, 51, langs[0].name.slice(0, 4).toUpperCase(), pal.text, 1, 'middle')
  langs.slice(0, 6).forEach((l, i) => {
    const y = 22 + i * 8
    px.rect(70, y, 5, 5, l.color); px.rect(70, y, 5, 1, 'rgba(255,255,255,.4)')
    px.text(79, y - 1, l.name.toUpperCase().slice(0, 10), pal.text, 1)
    px.text(158, y - 1, l.pct.toFixed(1) + '%', pal.sub, 1, 'end')
  })
  return px.svg()
}
function langBars(langs, pal = PAL) {
  const px = new Px(165, 76, pal)
  px.card('LINGUAGENS', { accent: pal.cyan, right: 'BARRAS' })
  langs.slice(0, 6).forEach((l, i) => {
    const y = 22 + i * 8.7 | 0
    px.text(7, y, l.name.toUpperCase().slice(0, 10), pal.text, 1)
    px.blocks(62, y, 80, 6, l.pct / langs[0].pct, l.color, { cell: 3, gap: 1 })
    px.text(158, y, Math.round(l.pct) + '%', pal.sub, 1, 'end')
  })
  return px.svg()
}
function langStack(langs, pal = PAL) {
  const px = new Px(165, 76, pal)
  px.card('LINGUAGENS', { accent: pal.cyan, right: 'FAIXA 100%' })
  // faixa empilhada em blocos de 1 pixel de largura
  const W = 149, X = 8, Y = 26
  let acc = 0
  px.rect(X - 1, Y - 1, W + 2, 14, pal.line)
  langs.forEach((l) => {
    const w = Math.max(1, Math.round((l.pct / 100) * W)); const x = X + acc; acc += w
    const x2 = Math.min(X + W, x + w)
    px.rect(x, Y, x2 - x, 12, l.color)
    px.rect(x, Y, x2 - x, 2, 'rgba(255,255,255,.35)')
    px.rect(x, Y + 10, x2 - x, 2, 'rgba(0,0,0,.3)')
    px.rect(x2 - 1, Y, 1, 12, pal.line)
  })
  langs.slice(0, 6).forEach((l, i) => {
    const col = i % 2, row = (i / 2) | 0, x = 8 + col * 78, y = 44 + row * 9
    px.rect(x, y, 5, 5, l.color)
    px.text(x + 8, y - 1, l.name.toUpperCase().slice(0, 8), pal.text, 1)
    px.text(x + 70, y - 1, Math.round(l.pct) + '%', pal.sub, 1, 'end')
  })
  return px.svg()
}
function langWaffle(langs, pal = PAL) {
  const px = new Px(165, 82, pal)
  px.card('LINGUAGENS', { accent: pal.cyan, right: 'WAFFLE' })
  // 10x10 = 100 blocos; cada bloco = 1% (preenche por coluna)
  const cells = []
  let acc = 0
  langs.forEach(l => { const n = Math.round(l.pct); for (let i = 0; i < n && cells.length < 100; i++) cells.push(l.color); acc += n })
  while (cells.length < 100) cells.push(langs[langs.length - 1].color)
  for (let i = 0; i < 100; i++) {
    const cx = (i / 10) | 0, cy = 9 - (i % 10)
    const x = 9 + cx * 5, y = 21 + cy * 5
    px.rect(x, y, 4, 4, cells[i]); px.rect(x, y, 4, 1, 'rgba(255,255,255,.4)')
  }
  langs.slice(0, 5).forEach((l, i) => {
    const y = 22 + i * 9
    px.rect(74, y, 6, 6, l.color)
    px.text(84, y - 1, l.name.toUpperCase().slice(0, 9), pal.text, 1)
    px.text(158, y - 1, Math.round(l.pct) + '%', pal.gold, 1, 'end')
  })
  px.text(74, 72, '1 BLOCO = 1%', pal.dim, 1)
  return px.svg()
}
function langTreemap(langs, pal = PAL) {
  const px = new Px(165, 76, pal)
  px.card('LINGUAGENS', { accent: pal.cyan, right: 'TREEMAP' })
  // treemap "slice and dice" simples
  const X = 8, Y = 21, W = 149, H = 49
  const rects = []
  function split(items, x, y, w, h, vert) {
    if (!items.length) return
    if (items.length === 1) { rects.push({ it: items[0], x, y, w, h }); return }
    const tot = items.reduce((s, i) => s + i.pct, 0)
    const first = items[0]
    const f = first.pct / tot
    if (vert) { const ww = Math.round(w * f); rects.push({ it: first, x, y, w: ww, h }); split(items.slice(1), x + ww, y, w - ww, h, !vert) }
    else { const hh = Math.round(h * f); rects.push({ it: first, x, y, w, h: hh }); split(items.slice(1), x, y + hh, w, h - hh, !vert) }
  }
  split(langs, X, Y, W, H, true)
  for (const r of rects) {
    px.rect(r.x, r.y, r.w, r.h, pal.line)
    px.rect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, r.it.color)
    px.rect(r.x + 1, r.y + 1, r.w - 2, 1, 'rgba(255,255,255,.4)'); px.rect(r.x + 1, r.y + r.h - 2, r.w - 2, 1, 'rgba(0,0,0,.28)')
    if (r.w > 26 && r.h > 12) px.text(r.x + 3, r.y + 3, r.it.name.toUpperCase().slice(0, Math.floor((r.w - 4) / 6)), '#101020', 1)
    if (r.w > 26 && r.h > 20) px.text(r.x + 3, r.y + 12, Math.round(r.it.pct) + '%', '#101020', 1)
  }
  return px.svg()
}

// ---------- Top repositórios ----------
function repos(list, pal = PAL) {
  const px = new Px(165, 76, pal)
  px.card('TOP REPOS', { accent: pal.orange })
  const max = list[0].stargazers_count
  list.slice(0, 5).forEach((r, i) => {
    const y = 21 + i * 10
    px.text(7, y, String(i + 1), i === 0 ? pal.gold : pal.dim, 1)
    px.rect(14, y + 1, 3, 5, LANG[r.language] || pal.sub)
    px.text(20, y, r.name.toUpperCase().slice(0, 14), pal.text, 1)
    px.blocks(92, y, 38, 6, r.stargazers_count / max, pal.gold, { cell: 2, gap: 1 })
    icon(px, 133, y - 1, 'star', pal.gold)
    px.text(158, y, String(r.stargazers_count), pal.gold, 1, 'end')
  })
  return px.svg()
}

// ---------- Heatmap (53 semanas) ----------
function heat(weeks, pal = PAL, title = 'CONTRIBUICOES') {
  const px = new Px(165, 66, pal)
  px.card(title, { accent: pal.green, right: '1843 NO ANO' })
  const cols = [pal.line, '#1f4d3a', '#2f8a5a', '#4be08a', '#b8ffd2']
  const x0 = 8
  weeks.forEach((w, i) => w.forEach((v, j) => {
    if (i >= 49) return
    px.rect(x0 + i * 3, 21 + j * 5 - j * 0, 2, 4, cols[v])
  }))
  ;['JAN', 'ABR', 'JUL', 'OUT'].forEach((m, i) => px.text(x0 + i * 37, 58, m, pal.dim, 1))
  return px.svg()
}

// ---------- Sequência ----------
function streak(d, pal = PAL) {
  const px = new Px(165, 58, pal)
  px.card('STREAK', { accent: pal.orange })
  // chama grande 7x7 em escala 3
  const m = ICONS.flame
  m.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') px.rect(10 + i * 3, 20 + j * 3, 3, 3, j < 3 ? pal.gold : j < 5 ? pal.orange : pal.red) }))
  px.text(40, 20, String(d.currentStreak), pal.text, 3, 'start', pal.line)
  px.text(40, 37, 'DIAS SEGUIDOS', pal.sub, 1)
  px.text(158, 22, 'RECORDE', pal.sub, 1, 'end'); px.text(158, 29, String(d.longestStreak), pal.gold, 2, 'end', pal.line)
  px.blocks(40, 45, 118, 5, d.currentStreak / d.longestStreak, pal.orange, { cell: 3, gap: 1 })
  return px.svg()
}

// ---------- Horários ----------
function hours(grid, pal = PAL) {
  const px = new Px(165, 70, pal)
  px.card('HORARIOS', { accent: pal.purple, right: 'DOM-SAB x 0-23H' })
  const cols = [pal.line, '#35307a', '#6a52d6', '#a98bff', '#e3d5ff']
  const days = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
  grid.forEach((row, d) => {
    px.text(8, 21 + d * 6, days[d], pal.dim, 1)
    row.forEach((v, h) => px.rect(15 + h * 6, 21 + d * 6, 5, 5, cols[Math.min(4, Math.ceil(v / 2))]))
  })
  ;['0H', '6H', '12H', '18H', '23H'].forEach((t, i) => px.text(15 + [0, 6, 12, 18, 23][i] * 6, 63, t, pal.dim, 1))
  return px.svg()
}

// ---------- Commit Mood (NOVO): retrato + equalizador de humores ----------
const MOODS = [
  { k: 'feat', icon: 'spark', col: '#4be08a', name: 'FEAT' },
  { k: 'fix', icon: 'bug', col: '#ff9a3c', name: 'FIX' },
  { k: 'refactor', icon: 'broom', col: '#a98bff', name: 'REFAT' },
  { k: 'docs', icon: 'scroll', col: '#4fe3ff', name: 'DOCS' },
  { k: 'chaos', icon: 'boom', col: '#ff5d73', name: 'CAOS' },
  { k: 'wip', icon: 'cone', col: '#ffd24a', name: 'WIP' },
]
const TITLES = { feat: 'CONSTRUTOR', fix: 'CACADOR DE BUGS', refactor: 'FAXINEIRO', docs: 'ESCRIBA', chaos: 'AGENTE DO CAOS', wip: 'ETERNO RASCUNHO' }
function mood(d, pal = PAL) {
  const px = new Px(165, 78, pal)
  px.card('COMMIT MOOD', { accent: pal.pink, right: d.total + ' COMMITS' })
  const top = MOODS.slice().sort((a, b) => d.counts[b.k] - d.counts[a.k])[0]
  // retrato: rosto pixel que muda por humor
  px.panel(7, 21, 40, 50, { fill: '#0a0d26', edge: top.col, hi: top.col, lo: shade(top.col, -0.5) })
  face(px, 12, 26, top.k, top.col)
  px.text(27, 62, top.name, top.col, 1, 'middle')
  px.text(27, 53, pct(d.counts[top.k], d.total) + '%', pal.text, 2, 'middle', pal.line)
  // equalizador vertical em blocos
  const max = Math.max(...Object.values(d.counts))
  MOODS.forEach((m, i) => {
    const x = 55 + i * 18, base = 56, hMax = 28
    const n = Math.max(1, Math.round((d.counts[m.k] / max) * 7))
    for (let b = 0; b < 7; b++) {
      const y = base - (b + 1) * 4
      px.rect(x, y, 14, 3, b < n ? m.col : '#161a44')
      if (b < n) px.rect(x, y, 14, 1, 'rgba(255,255,255,.35)')
    }
    icon(px, x + 3, 60, m.icon, m.col)
    px.text(x + 7, 69, String(pct(d.counts[m.k], d.total)), pal.sub, 1, 'middle')
  })
  px.text(54, 21, TITLES[top.k], pal.text, 1, 'start')
  return px.svg()
}
function face(px, x, y, kind, col) {
  // rosto 26x26 em "pixels grandes" (escala 2 => 13x13)
  const sk = '#f2c7a0', sk2 = '#d99a76', dk = '#1a1226'
  const r = (a, b, w, h, c) => px.rect(x + a * 2, y + b * 2, w * 2, h * 2, c)
  r(2, 1, 9, 11, sk); r(1, 2, 11, 9, sk); r(10, 3, 2, 8, sk2); r(3, 11, 7, 1, sk2)
  const hair = { feat: '#5b3b2b', fix: '#2a2a40', refactor: '#7a5bd6', docs: '#8a5a2c', chaos: '#e8483a', wip: '#c9a23a' }[kind]
  r(2, 0, 9, 3, hair); r(1, 1, 2, 4, hair); r(10, 1, 2, 4, hair)
  const eye = (ex, ey, st) => {
    if (st === 'open') { r(ex, ey, 1, 2, dk); px.px(x + ex * 2, y + ey * 2, '#fff') }
    else if (st === 'happy') { r(ex - 0, ey + 1, 2, 1, dk); r(ex, ey, 1, 1, dk) }
    else if (st === 'x') { r(ex, ey, 1, 1, dk); r(ex + 1, ey + 1, 1, 1, dk); r(ex + 1, ey, 1, 1, dk); r(ex, ey + 1, 1, 1, dk) }
    else if (st === 'tired') { r(ex, ey + 1, 2, 1, dk) }
    else if (st === 'spiral') { r(ex, ey, 2, 2, dk); r(ex + 1, ey + 1, 1, 1, '#fff') }
  }
  const E = { feat: 'happy', fix: 'open', refactor: 'open', docs: 'tired', chaos: 'spiral', wip: 'tired' }[kind]
  eye(3, 6, E); eye(8, 6, E)
  const M = {
    feat: () => { r(4, 9, 5, 1, dk); r(5, 10, 3, 1, '#c0394f') },
    fix: () => { r(5, 9, 3, 1, dk); r(4, 8, 1, 1, dk) },
    refactor: () => { r(5, 9, 3, 1, dk) },
    docs: () => { r(5, 9, 3, 1, dk); r(2, 4, 3, 1, dk); r(8, 4, 3, 1, dk) }, // óculos
    chaos: () => { r(4, 9, 5, 2, '#5a1c2c'); r(5, 9, 3, 1, '#fff') },
    wip: () => { r(5, 9, 3, 1, dk); r(10, 6, 1, 3, '#7ac4ff') }, // gota de suor
  }
  M[kind]()
  if (kind === 'docs') { r(2, 5, 4, 1, '#ffffff55'); r(7, 5, 4, 1, '#ffffff55') }
  px.px(x + 4, y + 16, 'rgba(255,120,120,.45)'); px.px(x + 20, y + 16, 'rgba(255,120,120,.45)')
}

// ---------- Developer DNA (NOVO): dupla hélice com degraus coloridos ----------
const DNAC = { frontend: '#4fe3ff', backend: '#4be08a', infra: '#ffd24a', data: '#a98bff', systems: '#ff7ad9' }
function dna(d, pal = PAL) {
  const px = new Px(165, 86, pal)
  px.card('DEVELOPER DNA', { accent: pal.green, right: 'GENOMA' })
  const entries = Object.entries(d).sort((a, b) => b[1] - a[1])
  // sequência de degraus: 36 pares, cores proporcionais aos %
  const rungs = []
  entries.forEach(([k, v]) => { const n = Math.max(1, Math.round((v / 100) * 36)); for (let i = 0; i < n; i++) rungs.push(DNAC[k]) })
  while (rungs.length < 36) rungs.push(DNAC[entries[0][0]])
  const N = 36, X0 = 10, W = 3, cy = 40, A = 13
  for (let i = 0; i < N; i++) {
    const x = X0 + i * 4
    const ph = (i / 12) * Math.PI * 2
    const y1 = Math.round(cy + Math.sin(ph) * A), y2 = Math.round(cy - Math.sin(ph) * A)
    const front = Math.cos(ph) > 0
    const col = rungs[i]
    // degrau
    const a = Math.min(y1, y2), b = Math.max(y1, y2)
    if (b - a > 2) { px.rect(x + 1, a, 1, b - a, shade(col, front ? 0 : -0.35)) }
    // fitas
    px.rect(x, y1 - 1, W, 3, front ? '#e8ecff' : '#6a73b8')
    px.rect(x, y2 - 1, W, 3, front ? '#6a73b8' : '#e8ecff')
    px.rect(x, y1 - 1, W, 1, 'rgba(255,255,255,.4)')
  }
  // legenda em 5 chips
  entries.forEach(([k, v], i) => {
    const x = 7 + i * 31
    px.rect(x, 60, 29, 16, pal.line); px.rect(x + 1, 61, 27, 14, pal.bg2)
    px.rect(x + 1, 61, 27, 2, DNAC[k])
    px.text(x + 14, 64, v + '%', pal.text, 2, 'middle', pal.line)
  })
  entries.forEach(([k], i) => px.text(7 + i * 31 + 14, 74 - 1 - 9 + 0, '', pal.sub))
  px.text(12, 21, entries[0][0].toUpperCase() + ' DOMINANTE', pal.sub, 1)
  entries.forEach(([k], i) => px.text(7 + i * 31 + 14, 78, k.toUpperCase().slice(0, 6), pal.sub, 1, 'middle'))
  return px.svg()
}

// ---------- Night Owl ----------
function owl(d, pal = PAL) {
  const px = new Px(165, 68, pal)
  px.card('NIGHT OWL', { accent: pal.purple, right: d.pct + '% NOITE' })
  icon(px, 9, 22, 'owl', '#cdb7ff', '#fff'); icon(px, 9, 22, 'owl', '#cdb7ff')
  px.text(22, 21, 'CORUJA!', pal.text, 1)
  // barras por faixa
  const bands = [['MANHA', d.morning, pal.gold], ['TARDE', d.afternoon, pal.orange], ['NOITE', d.evening, pal.purple], ['MADRUG', d.night, pal.pink]]
  const max = Math.max(...bands.map(b => b[1]))
  bands.forEach(([n, v, c], i) => {
    const y = 31 + i * 7
    px.text(8, y, n, pal.sub, 1)
    px.blocks(48, y, 90, 5, v / max, c, { cell: 3, gap: 1 })
    px.text(158, y, String(v), pal.text, 1, 'end')
  })
  return px.svg()
}

// ---------- Atividade 12 meses ----------
function activity(vals, pal = PAL) {
  const px = new Px(165, 72, pal)
  px.card('ULTIMOS 12 MESES', { accent: pal.cyan })
  const max = Math.max(...vals), X = 10, Y0 = 56, H = 32, step = 12
  for (let g = 0; g <= 3; g++) { for (let x = X; x < 158; x += 3) px.px(x, Y0 - g * 10, '#252b66') }
  const pts = vals.map((v, i) => [X + i * step, Y0 - Math.round((v / max) * H)])
  // área em degraus
  pts.forEach((p, i) => { for (let y = p[1]; y < Y0; y++) { if ((y + p[0]) % 2 === 0) px.rect(p[0] - 2, y, 4, 1, '#1d3f7a') } })
  px.stair(pts, pal.cyan, 1)
  pts.forEach(p => { px.rect(p[0] - 1, p[1] - 1, 3, 3, '#fff'); px.px(p[0], p[1], pal.cyan) })
  ;['JAN', 'MAR', 'MAI', 'JUL', 'SET', 'NOV'].forEach((m, i) => px.text(X + i * 24 - 5, 62, m, pal.dim, 1))
  return px.svg()
}

// ---------- Project Graveyard (NOVO): cenário com lápides ----------
function graveyard(d, pal = PAL, opt = {}) {
  const px = new Px(165, 80, pal)
  px.card('PROJECT GRAVEYARD', { accent: '#b7c0ff', right: d.dead.length + ' RIP' })
  const X = 4, Y = 20, W = 157, H = 54
  // céu
  const sky = ['#0b0e2b', '#10143b', '#171c4f']
  sky.forEach((c, i) => px.rect(X, Y + i * 8, W, 9, c))
  for (const [sx, sy] of [[18, 24], [40, 30], [70, 23], [96, 27], [120, 24], [150, 31], [10, 33]]) px.px(X + sx, sy, '#aab4ff')
  // lua
  px.rect(131, 23, 9, 9, '#eae3c8'); px.rect(129, 25, 13, 5, '#eae3c8'); px.rect(133, 21, 5, 13, '#eae3c8'); px.rect(136, 25, 2, 2, '#cfc6a2'); px.rect(133, 29, 2, 2, '#cfc6a2')
  // colinas e chão
  px.rect(X, 54, W, 20, '#16233a'); px.rect(X, 54, W, 1, '#24405f')
  px.rect(X, 57, W, 17, '#1b2c33')
  for (let i = 0; i < W; i += 6) { px.px(X + i, 56 + ((i * 7) % 3), '#2e5a45'); px.px(X + i + 2, 55, '#2e5a45') }
  // árvore torta
  px.rect(10, 40, 3, 16, '#2a1c26'); px.rect(6, 38, 4, 2, '#2a1c26'); px.rect(13, 35, 6, 2, '#2a1c26'); px.rect(16, 31, 2, 5, '#2a1c26'); px.rect(4, 34, 2, 5, '#2a1c26')
  // lápides: cada repo morto
  const dead = d.dead.slice(0, 4)
  const slots = [[28, 0], [58, 1], [88, 0], [114, 1]]
  dead.forEach((name, i) => {
    const [sx, off] = slots[i], y = 38 + off * 3
    px.rect(sx, y, 22, 22 - off * 3, '#0a0c1e')
    px.rect(sx + 1, y + 1, 20, 21 - off * 3, '#9aa3c8'); px.rect(sx + 3, y - 2, 16, 3, '#9aa3c8'); px.rect(sx + 5, y - 3, 12, 2, '#9aa3c8')
    px.rect(sx + 1, y + 1, 20, 1, '#cfd6f2'); px.rect(sx + 18, y + 3, 3, 18 - off * 3, '#7c85ad')
    px.rect(sx + 9, y + 1, 4, 1, '#0a0c1e')
    px.text(sx + 11, y + 3, 'RIP', '#2b3158', 1, 'middle')
    const nm = name.toUpperCase().slice(0, 4)
    px.text(sx + 11, y + 10, nm, '#2b3158', 1, 'middle')
    px.rect(sx - 2, y + 20 - off * 3, 26, 2, '#2d4a3a')
  })
  // fantasmas (repos dormentes) flutuando
  const gh = d.dormant.slice(0, 2)
  gh.forEach((n, i) => {
    const gx = 78 + i * 38, gy = 30 - i * 2
    const cls = opt.animate ? `class="gbob${i}"` : ''
    px.raw(`<g ${cls}>`)
    icon(px, gx, gy, 'ghost', '#e8ecff')
    px.px(gx + 2, gy + 3, '#101020'); px.px(gx + 4, gy + 3, '#101020')
    px.raw('</g>')
  })
  // flores (ativos)
  d.active.slice(0, 5).forEach((n, i) => { const x = 140 + i * 4, y = 64 + (i % 2) * 3; px.px(x, y, '#ff7ad9'); px.px(x, y + 1, '#4be08a'); px.px(x, y + 2, '#4be08a') })
  // placar
  px.rect(4, 66, 157, 11, 'rgba(8,10,30,.9)')
  px.rect(8, 68, 5, 5, '#4be08a'); px.text(15, 68, 'VIVOS ' + d.active.length, pal.text, 1)
  px.rect(62, 68, 5, 5, '#e8ecff'); px.text(69, 68, 'DORMINDO ' + d.dormant.length, pal.text, 1)
  px.rect(122, 68, 5, 5, '#9aa3c8'); px.text(129, 68, 'RIP ' + d.dead.length, pal.text, 1)
  return px.svg()
}

module.exports = { stats, langDonut, langBars, langStack, langWaffle, langTreemap, repos, heat, streak, hours, mood, dna, owl, activity, graveyard, icon, ICONS, MOODS, face, LANG }
