// Acampamento da party: 4 heroes (linguagens distintas) ao redor da fogueira, nível sobre a cabeça.
const L = require('./lib')
const { P, hex, ramp, mix, shRect, ell, px, hline, vline } = L

const TAU = Math.PI * 2
const load = (id) => { try { return require('./chars/' + id) } catch (e) { return null } }

function pine(g, x, base, h, w, cols) {
  // pinheiro de camadas
  const layers = Math.max(3, Math.round(h / 8))
  for (let k = 0; k < layers; k++) {
    const y1 = base - h + (k + 1) * (h / layers), y0 = base - h + k * (h / layers) * 0.9
    const ww = w * (0.35 + 0.65 * (k + 1) / layers)
    g.poly([[x, y0 - 2], [x + ww, y1], [x - ww, y1]], cols[1])
    g.poly([[x, y0 - 2], [x - ww, y1], [x - ww * 0.25, y1]], cols[2])
  }
  g.rect(x - 1, base, x + 2, base + 3, cols[0])
}

function background(g, t) {
  const rng = P.rng(7)
  L.skyBands(g, 0, 50, [hex('#070a1c'), hex('#0d1233'), hex('#161a4a'), hex('#25235e')])
  L.stars(g, rng, 70, 36, [hex('#8a93e0'), hex('#ffffff')], t, 1)
  // lua
  L.shEll(g, 140, 13, 6, 6, ramp('#eae3c8'))
  px(g, [[138, 11], [142, 15], [137, 14]], hex('#cfc6a2'))
  // montanhas distantes
  g.poly([[0, 50], [0, 38], [18, 28], [34, 40], [52, 30], [74, 46], [90, 36], [112, 46], [132, 33], [150, 42], [165, 34], [165, 50]], hex('#1a1c52'))
  g.poly([[0, 50], [0, 44], [20, 38], [40, 46], [70, 41], [100, 47], [130, 40], [165, 45], [165, 50]], hex('#14173f'))
  // floresta em 2 camadas
  const far = [hex('#0e1a2e'), hex('#122338'), hex('#183049')]
  const near = [hex('#0a1526'), hex('#0c1b2e'), hex('#112741')]
  for (let x = -4; x < 170; x += 11) pine(g, x + ((x * 7) % 5), 52, 20 + ((x * 3) % 7), 7, far)
  for (let x = 3; x < 170; x += 17) pine(g, x + ((x * 5) % 6), 56, 30 + ((x * 5) % 10), 10, near)
  // barracas ao fundo
  for (const [tx, col] of [[28, '#7a3a4a'], [136, '#3a5a7a']]) {
    const c = ramp(col)
    g.poly([[tx, 38], [tx + 15, 58], [tx - 15, 58]], c[2])
    g.poly([[tx, 38], [tx - 15, 58], [tx - 4, 58]], c[3])
    g.poly([[tx, 38], [tx + 15, 58], [tx + 7, 58]], c[1])
    g.poly([[tx, 46], [tx + 5, 58], [tx - 5, 58]], c[0])
  }
  // chão: terra com grama
  for (let y = 56; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    const v = (y - 56) / 22
    const base = [hex('#1b2a2c'), hex('#243630'), hex('#2d4036')][P.band(1 - v, 3, x, y, 0.15)]
    g.pset(x, y, base)
  }
  const gr = P.rng(21)
  for (let i = 0; i < 70; i++) { const x = Math.floor(gr() * g.w), y = 57 + Math.floor(gr() * 20); px(g, [[x, y], [x, y - 1]], hex('#3a5c46')) }
  // caminho de terra batida em volta da fogueira
  for (let y = -6; y <= 6; y++) for (let x = -58; x <= 58; x++) {
    const d = (x * x) / (58 * 58) + (y * y) / (6.5 * 6.5)
    if (d < 1) g.pset(82 + x, 72 + y, d > 0.82 ? hex('#4a3a32') : (x + y) % 4 === 0 ? hex('#5a4638') : hex('#503f34'))
  }
}

// fogueira periódica (t em [0,1))
function fire(g, t, x = 82, base = 72) {
  // pedras
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    const rx = Math.round(x + Math.cos(a) * 11), ry = Math.round(base + 1 + Math.sin(a) * 3.5)
    g.rect(rx - 1, ry - 1, rx + 2, ry + 1, i % 2 ? hex('#6b6f86') : hex('#8a8ea8'))
    g.pset(rx - 1, ry - 1, hex('#b6b9d0'))
  }
  // brilho no chão
  const glow = 0.8 + 0.2 * Math.sin(t * TAU * 2)
  for (let y = -9; y <= 9; y++) for (let xx = -40; xx <= 40; xx++) {
    const d = (xx * xx) / (40 * 40 * glow) + (y * y) / (8 * 8 * glow)
    if (d < 1 && P.bt(x + xx, base + y) < (1 - d) * 0.5) g.pset(x + xx, base + y, hex('#d9772b'))
  }
  // lenha
  const wd = ramp('#6a4326')
  g.poly([[x - 11, base - 1], [x - 9, base - 4], [x + 8, base + 1], [x + 6, base + 3]], wd[2])
  g.poly([[x + 11, base - 1], [x + 9, base - 4], [x - 8, base + 1], [x - 6, base + 3]], wd[1])
  hline(g, x - 8, x + 6, base - 1, wd[3])
  // chamas: três línguas com fases diferentes
  const tongues = [
    { dx: -4, w: 5, h: 16, ph: 0.0, k: 2 },
    { dx: 0, w: 7, h: 24, ph: 0.31, k: 3 },
    { dx: 4, w: 5, h: 15, ph: 0.62, k: 2 },
  ]
  const layers = [[hex('#c23a1f'), 1], [hex('#f2761f'), 0.78], [hex('#ffc13d'), 0.55], [hex('#fff0a0'), 0.3]]
  for (const [col, s] of layers) for (const f of tongues) {
    const hh = (f.h + 4 * Math.sin((t * f.k + f.ph) * TAU)) * s
    const sway = Math.sin((t + f.ph) * TAU) * 2 * s
    const w = f.w * s
    g.poly([[x + f.dx - w, base - 2], [x + f.dx + w, base - 2], [x + f.dx + w * 0.55 + sway * 0.3, base - hh * 0.5], [x + f.dx + sway, base - hh], [x + f.dx - w * 0.55 + sway * 0.3, base - hh * 0.5]], col)
  }
  // faíscas
  const sr = P.rng(5)
  for (let i = 0; i < 9; i++) {
    const ph = sr(), sx = (sr() - 0.5) * 10, sp = 1 + (i % 2)
    const u = (t * sp + ph) % 1
    const yy = base - 12 - u * 36, xx = x + sx + Math.sin((u + ph) * TAU) * 5
    if (u < 0.9) { g.pset(xx, yy, u < 0.5 ? hex('#ffd36a') : hex('#e7742a')) }
  }
}

function plate(g, cx, y, lang, level, color, t) {
  const bob = Math.round(Math.sin(t * TAU) * 0.6)
  const txtLang = (lang || '--').toUpperCase()
  const num = String(level)
  const w1 = txtLang.length * 4 - 1
  const w2 = 7 + L.FONT.width(num)
  const w = Math.max(w1, w2) + 7
  const x0 = Math.round(cx - w / 2), y0 = y + bob
  g.rect(x0, y0, x0 + w, y0 + 20, hex('#0b0d22'))
  g.rect(x0 + 1, y0 + 1, x0 + w - 1, y0 + 19, hex('#1a1e44'))
  g.rect(x0 + 1, y0 + 1, x0 + w - 1, y0 + 2, color)
  P.text(g, x0 + ((w - w1) >> 1), y0 + 4, txtLang, color)
  const sx = x0 + ((w - w2) >> 1)
  P.text(g, sx, y0 + 12, 'LV', hex('#8a93c8'))
  L.FONT.draw(g, sx + 9, y0 + 10, num, hex('#ffffff'))
  px(g, [[cx - 1, y0 + 20], [cx, y0 + 20], [cx + 1, y0 + 20], [cx, y0 + 21]], hex('#0b0d22'))
}

const SHORT = { TypeScript: 'TS', JavaScript: 'JS', Python: 'PY', Go: 'GO', Rust: 'RS', Java: 'JAVA', Swift: 'SWIFT', Ruby: 'RB', 'C++': 'C++', C: 'C', Shell: 'SH', Kotlin: 'KT', 'C#': 'C#', PHP: 'PHP', Dart: 'DART', HTML: 'HTML', CSS: 'CSS', Lua: 'LUA', Haskell: 'HS', Elixir: 'EX', Scala: 'SC' }
const SLOTS = [[26, 66], [56, 71], [108, 71], [138, 66]]

// party: [{cls, lang, level, color}] (4)
function campFrame(party, i, n = 12) {
  const g = L.newScene()
  const t = i / n
  background(g, t)
  fire(g, t)
  // ordem de desenho: fundo para frente
  const order = SLOTS.map((s, k) => ({ s, k })).sort((a, b) => a.s[1] - b.s[1])
  for (const { s, k } of order) {
    const m = load(party[k].cls)
    L.shadow(g, s[0], s[1], 11, 3, hex('#0a0e1a'))
    if (m) m.hero(g, s[0], s[1], { mode: 'idle', t: (t + k / 4) % 1, i: (i + k * 3) % n, n })
  }
  for (let k = 0; k < 4; k++) {
    const p = party[k]
    plate(g, SLOTS[k][0], 4, SHORT[p.lang] || (p.lang || '--').slice(0, 4), p.level, hex(p.color || '#8fa0ff'), (t + k / 4) % 1)
  }
  // luz quente da fogueira por cima (dither leve)
  const warm = hex('#ff9a3a')
  for (let y = 40; y < g.h; y++) for (let x = 40; x < 125; x++) {
    const d = ((x - 82) * (x - 82)) / (46 * 46) + ((y - 70) * (y - 70)) / (24 * 24)
    if (d < 1 && P.bt(x, y) < (1 - d) * 0.07 && (g.get(x, y) >>> 24)) {
      const c = g.get(x, y); g.pset(x, y, mix(c, warm, 0.18))
    }
  }
  return g
}

module.exports = { campFrame, SLOTS, SHORT, background, fire, plate }
