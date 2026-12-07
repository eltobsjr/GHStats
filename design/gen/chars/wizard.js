// Type Wizard (TypeScript) — Observatório das Runas
// Ação: ergue o cajado, runas de tipo (:, <T>, {}) surgem em um círculo, ele crava o cajado e o selo explode no chão.
const L = require('../lib')
const { P, hex, ramp, mix, shRect, ell, px, hline, vline, thick, shadow, text, textC } = L

const ROBE = '#2f6bd1'
const pal = { skin: '#f0c9a6', cloth: ROBE, trim: '#f4cf5d', pants: '#243a7a', boots: '#4b3322', eye: hex('#1f1a3a') }
const ease = (x) => x * x * (3 - 2 * x)
const seg = (t, a, b) => P.clamp((t - a) / (b - a))
const RUNES = ['T', ':', '<>', '{}', 'S', '[]']

function pose(st) {
  const t = st.t
  if (st.mode === 'idle') {
    const b = Math.round(Math.sin(st.t * Math.PI * 2) * 0.6)
    return { dy: b > 0 ? 0 : -0, lArm: [-1, 8], rArm: [1, 7 + (b > 0 ? 0 : 1)], eyes: (st.i % 12 === 7) ? 'blink' : 'open', mouth: 'flat', staffUp: 0 }
  }
  // ação
  const up = ease(seg(t, 0.06, 0.3))            // ergue
  const slam = ease(seg(t, 0.72, 0.8))          // crava
  const back = ease(seg(t, 0.82, 1))            // volta
  const raise = up * (1 - slam) + 0 // 0..1
  const rY = 7 - raise * 17 + slam * 9 * (1 - back)
  const rX = 1 + raise * 3
  const lArm = [-1 - up * 4 + back * 4, 8 - up * 14 * (1 - slam) + back * 0]
  return {
    dy: slam > 0.5 && back < 0.4 ? 1 : 0,
    lArm: [Math.round(lArm[0]), Math.round(lArm[1])],
    rArm: [Math.round(rX), Math.round(rY)],
    eyes: (t > 0.3 && t < 0.72) ? 'wide' : 'open',
    mouth: (t > 0.3 && t < 0.72) ? 'open' : 'flat',
    stance: t > 0.2 && t < 0.8 ? 1 : 0,
    staffUp: raise,
    slam,
  }
}

function hat(g, hx, hy, ctx) {
  const h = ramp('#27479e'), band = ramp('#f4cf5d')
  // aba
  ell(g, hx + 6, hy + 2, 10, 2.4, h[2])
  hline(g, hx - 4, hx + 15, hy + 3, h[1])
  hline(g, hx - 3, hx + 6, hy + 1, h[3])
  // cone curvado
  const pts = [[hx + 1, hy + 2], [hx + 11, hy + 2], [hx + 10, hy - 4], [hx + 12, hy - 9], [hx + 15, hy - 11], [hx + 11, hy - 12], [hx + 7, hy - 11], [hx + 4, hy - 6]]
  g.poly(pts, h[2])
  for (let y = hy - 11; y < hy + 2; y++) { g.pset(Math.round(hx + 11 - (y < hy - 6 ? 1 : 0) + (y < hy - 8 ? 1 : 0)), y, h[1]) }
  vline(g, hx + 2, hy - 2, hy + 1, h[3])
  hline(g, hx + 1, hx + 10, hy + 1, band[2]) // faixa dourada
  hline(g, hx + 1, hx + 10, hy, band[1])
  // estrela
  px(g, [[hx + 6, hy - 5], [hx + 5, hy - 4], [hx + 7, hy - 4], [hx + 6, hy - 3], [hx + 6, hy - 4]], hex('#fff3b0'))
  px(g, [[hx + 15, hy - 12]], hex('#fff3b0'))
}
function hair(g, hx, hy, ctx) {
  const w = ramp('#f1ecff')
  // barba e cabelo brancos
  g.rect(hx - 1, hy + 4, hx + 1, hy + 11, w[2])
  g.rect(hx + 11, hy + 4, hx + 13, hy + 11, w[1])
  const beard = [[hx + 2, hy + 8], [hx + 10, hy + 8], [hx + 9, hy + 14], [hx + 6, hy + 19], [hx + 3, hy + 14]]
  g.poly(beard, w[2])
  hline(g, hx + 3, hx + 6, hy + 10, w[3])
  px(g, [[hx + 9, hy + 12], [hx + 8, hy + 15], [hx + 7, hy + 17]], w[1])
  // bigode cobre a boca
  hline(g, hx + 3, hx + 9, hy + 9, w[2]); hline(g, hx + 3, hx + 5, hy + 8, w[3])
  // sobrancelhas
  hline(g, hx + 2, hx + 4, hy + 5, w[3]); hline(g, hx + 7, hx + 9, hy + 5, w[3])
}
function torso(g, ctx, b) {
  const t = ramp('#f4cf5d')
  vline(g, ctx.cx + ctx.lean, b.ty0 + 1, b.ty1 - 1, ramp(ROBE)[1])   // prega central
  hline(g, b.tx0 + 1, b.tx1 - 1, b.ty0 + 7, t[2]) // cinto
  px(g, [[ctx.cx + ctx.lean, b.ty0 + 7]], t[3])
  // gola
  hline(g, b.tx0 + 2, b.tx1 - 2, b.ty0, ramp('#f1ecff')[2])
}

// cajado: segue a mão direita; erguido sobe e a ponta brilha
function held(g, ctx) {
  const h = ctx.hR
  const px_ = h[0] + 1
  const wood = ramp('#7a4e2c')
  const top = h[1] - 19, bot = h[1] + 15
  g.rect(px_, top, px_ + 2, bot, wood[2])
  vline(g, px_ + 1, top, bot, wood[1]); vline(g, px_, top, bot, wood[3])
  // anel e cristal
  const c = ramp('#6fc3ff')
  g.rect(px_ - 2, top - 1, px_ + 4, top + 1, wood[1])
  g.poly([[px_ + 1, top - 10], [px_ + 4, top - 5], [px_ + 1, top - 1], [px_ - 2, top - 5]], c[2])
  g.poly([[px_ + 1, top - 10], [px_ - 2, top - 5], [px_ + 1, top - 6]], c[3])
  px(g, [[px_ + 1, top - 8]], hex('#ffffff'))
  ctx.tip = [px_ + 1, top - 6]
  // mão por cima
  g.rect(h[0], h[1], h[0] + 3, h[1] + 2, ctx.skin[2])
}

const TAU = Math.PI * 2

function bricks(g, x0, y0, x1, y1, cols, bw = 12, bh = 6, seed = 1) {
  for (let y = y0; y < y1; y++) {
    const row = Math.floor((y - y0) / bh), ry = (y - y0) % bh
    const off = row % 2 ? bw / 2 : 0
    for (let x = x0; x < x1; x++) {
      const bx = Math.floor((x - x0 + off) / bw), rx = (x - x0 + off) % bw
      if (ry === 0 || rx === 0) { g.pset(x, y, cols[0]); continue }
      const v = ((bx * 7 + row * 5 + seed) % 6)
      let c = v < 2 ? cols[2] : v < 5 ? cols[1] : cols[3]
      if (ry === 1) c = cols[3]
      if (ry === bh - 1) c = cols[0]
      g.pset(x, y, c)
    }
  }
}
function flame(g, x, yb, w, h, ph, sd) {
  const f1 = Math.sin((ph + sd) * TAU), f2 = Math.sin((ph * 2 + sd * 2.1) * TAU)
  const hh = h + Math.round(f1)
  g.poly([[x - w, yb], [x - w * 0.7, yb - hh * 0.5], [x + f1 * 0.8, yb - hh], [x + w * 0.7, yb - hh * 0.5], [x + w, yb]], hex('#ff8a2b'))
  g.poly([[x - w * 0.5, yb], [x + f2 * 0.5, yb - hh * 0.7], [x + w * 0.5, yb]], hex('#ffd860'))
  g.poly([[x - w * 0.2, yb], [x, yb - hh * 0.3], [x + w * 0.2, yb]], hex('#fff4b8'))
}
// pontos dentro do vão em arco da janela
const inArch = (x, y, x0, x1, yTop, yBot) => {
  if (y > yBot || y < yTop || x < x0 || x >= x1) return false
  const r = (x1 - x0) / 2, cx = (x0 + x1) / 2, cy = yTop + r
  if (y >= cy) return true
  const dx = x + 0.5 - cx, dy = y + 0.5 - cy
  return dx * dx + dy * dy < r * r
}

function sceneBg(g, t, st) {
  const ph = st.mode === 'action' ? st.t : t
  const wall = [hex('#15122e'), hex('#201b44'), hex('#282252'), hex('#322b64')]
  bricks(g, 0, 0, 165, 58, wall, 12, 6, 3)
  // vigas e cornija
  const wood = ramp('#5a3a28')
  g.rect(0, 0, 165, 3, wood[1]); hline(g, 0, 164, 0, wood[2]); hline(g, 0, 164, 3, wood[0])
  for (let x = 6; x < 165; x += 24) { g.rect(x, 3, x + 2, 5, wood[1]); px(g, [[x, 5]], wood[0]) }

  // ---- janela em arco com céu estrelado (esquerda) ----
  const WX0 = 8, WX1 = 40, WT = 7, WB = 46
  const stone = ramp('#6a6498')
  for (let y = WT - 4; y <= WB + 3; y++) for (let x = WX0 - 3; x < WX1 + 3; x++) {
    if (inArch(x, y, WX0 - 3, WX1 + 3, WT - 4, WB + 3) && !inArch(x, y, WX0, WX1, WT, WB)) g.pset(x, y, (x < WX0 || y < WT) && (x + y) % 5 ? stone[2] : stone[1])
  }
  const sky = [hex('#0a0924'), hex('#13113a'), hex('#1e1a56'), hex('#2f2a80'), hex('#43399a')]
  for (let y = WT; y <= WB; y++) for (let x = WX0; x < WX1; x++) {
    if (!inArch(x, y, WX0, WX1, WT, WB)) continue
    const k = Math.min(4, Math.floor(((y - WT) / (WB - WT)) * 5))
    g.pset(x, y, sky[k])
  }
  const rng = P.rng(21)
  for (let k = 0; k < 16; k++) {
    const sx = WX0 + 1 + Math.floor(rng() * (WX1 - WX0 - 2)), sy = WT + 2 + Math.floor(rng() * (WB - WT - 12))
    if (!inArch(sx, sy, WX0, WX1, WT, WB)) continue
    const tw = Math.sin((ph + k * 0.173) * TAU)
    g.pset(sx, sy, tw > 0.35 ? hex('#ffffff') : tw > -0.4 ? hex('#a9a9ee') : hex('#5a56b0'))
    if (k % 5 === 0 && tw > 0.5) px(g, [[sx - 1, sy], [sx + 1, sy], [sx, sy - 1], [sx, sy + 1]], hex('#7f7fe0'))
  }
  // lua crescente
  for (let y = 9; y <= 21; y++) for (let x = 24; x <= 36; x++) {
    const d1 = Math.hypot(x - 30, y - 15), d2 = Math.hypot(x - 32.5, y - 14)
    if (d1 < 6 && d2 >= 5 && inArch(x, y, WX0, WX1, WT, WB)) g.pset(x, y, d1 < 4 ? hex('#fff6d8') : hex('#e6dcc0'))
  }
  // colinas distantes
  for (let x = WX0; x < WX1; x++) {
    const hgt = 4 + Math.round(Math.sin(x * 0.35) * 1.6 + Math.sin(x * 0.13) * 2)
    for (let y = WB - hgt; y <= WB; y++) if (inArch(x, y, WX0, WX1, WT, WB)) g.pset(x, y, y === WB - hgt ? hex('#2b2866') : hex('#171447'))
  }
  // travessas de pedra e peitoril
  const bar = stone[2]
  vline(g, 23, WT, WB, bar); vline(g, 24, WT, WB, stone[1]); hline(g, WX0, WX1 - 1, 30, bar); hline(g, WX0, WX1 - 1, 31, stone[1])
  shRect(g, WX0 - 5, WB + 1, WX1 + 5, WB + 5, stone)
  hline(g, WX0 - 5, WX1 + 4, WB + 1, stone[3])

  // ---- telescópio de latão ao lado da janela ----
  const brass = ramp('#c8963a')
  thick(g, 52, 50, 41, 53, hex('#5a4a8a'), 1)
  thick(g, 51, 40, 42, 52, hex('#5a4a8a'), 1)
  thick(g, 50, 40, 61, 58, hex('#4a3a70'), 1); thick(g, 52, 40, 53, 58, hex('#4a3a70'), 1)
  thick(g, 56, 44, 40, 33, brass[2], 4); thick(g, 56, 43, 40, 32, brass[3], 1)
  thick(g, 44, 36, 39, 33, brass[1], 5); g.rect(38, 30, 40, 33, brass[3])
  g.rect(55, 41, 60, 47, brass[1]); px(g, [[56, 42]], brass[3])

  // ---- estante de livros (direita) ----
  const shelf = ramp('#4a2e22')
  shRect(g, 112, 6, 160, 58, shelf)
  g.rect(114, 8, 158, 56, hex('#120b18'))
  const books = ['#c8472e', '#2f6bd1', '#3aa05a', '#e8b13a', '#8a4ab8', '#d8d0f0', '#2aa6c8', '#b83a6a']
  const bk = new Map()
  for (const [yy, sd] of [[8, 1], [24, 4], [40, 7]]) {
    // prateleira
    g.rect(114, yy + 13, 158, yy + 15, shelf[2]); hline(g, 114, 157, yy + 13, shelf[3]); hline(g, 114, 157, yy + 15, shelf[0])
    let x = 115
    for (let i = 0; x < 156; i++) {
      const w = 2 + ((i * 3 + sd) % 3), h = 8 + ((i * 5 + sd) % 5)
      if ((i + sd) % 9 === 0) { x += 4; continue }          // vão com objeto
      const c = books[(i * 3 + sd) % books.length]
      const rr = ramp(c)
      if (x + w > 157) break
      const lean = (i + sd) % 11 === 0
      g.rect(x, yy + 13 - h, x + w - 1, yy + 12, rr[2]); vline(g, x, yy + 13 - h, yy + 12, rr[3]); vline(g, x + w - 1, yy + 13 - h, yy + 12, rr[0])
      hline(g, x, x + w - 1, yy + 14 - h + 2, hex('#e8c86a'))
      x += w + (lean ? 1 : 0)
    }
  }
  // caveira, frasco e vela nos vãos
  const sk = ramp('#e6dcc0')
  g.rect(137, 33, 142, 37, sk[2]); px(g, [[138, 35], [141, 35]], hex('#15122e')); hline(g, 138, 141, 38, sk[1])
  g.rect(145, 29, 148, 36, hex('#3aa6c8')); hline(g, 145, 148, 28, hex('#d8d0f0')); hline(g, 145, 148, 33, hex('#7fe0f8'))
  g.rect(121, 15, 123, 20, hex('#f0e6c8')); flame(g, 122, 15, 2, 4, ph, 0.15)
  g.rect(125, 51, 127, 55, hex('#f0e6c8')); flame(g, 126, 51, 2, 4, ph, 0.6)

  // ---- livros flutuando (loop) ----
  const floatBook = (cx, cy, c, k) => {
    const dy = Math.round(Math.sin((ph + k) * TAU) * 2), rr = ramp(c)
    const y = cy + dy
    g.rect(cx - 5, y, cx + 4, y + 7, rr[2]); hline(g, cx - 5, cx + 4, y, rr[3]); hline(g, cx - 5, cx + 4, y + 7, rr[0]); vline(g, cx - 5, y, y + 7, rr[0])
    hline(g, cx - 3, cx + 2, y + 3, hex('#e8c86a')); hline(g, cx - 3, cx, y + 5, hex('#e8c86a'))
    const sp = (ph * 2 + k) % 1
    if (sp < 0.6) g.pset(cx + 6 + Math.round(Math.sin(sp * TAU) * 2), y - 1 - Math.round(sp * 6), sp < 0.3 ? hex('#ffffff') : hex('#7fd0ff'))
  }
  floatBook(104, 20, '#8a4ab8', 0)
  floatBook(108, 36, '#2f6bd1', 0.5)
  // livro aberto virando páginas
  const ob = 18 + Math.round(Math.sin(ph * TAU * 2) * 1)
  g.poly([[44, 25], [52, 22], [60, 25], [60, 29], [52, 26], [44, 29]], hex('#e6dcc0'))
  hline(g, 45, 59, 26, hex('#bfb28a')); vline(g, 52, 22, 26, hex('#8a4a2e'))
  const flip = Math.sin(ph * TAU * 2)
  g.poly([[52, 22], [52 + Math.round(5 * flip), 19], [52 + Math.round(6 * flip), 23], [52, 26]], hex('#fff6d8'))

  // ---- lanternas penduradas (animadas) ----
  for (const [lx, sd] of [[64, 0], [100, 0.4]]) {
    vline(g, lx, 4, 10, hex('#8a8090'))
    const br = ramp('#c8963a')
    g.rect(lx - 3, 10, lx + 3, 11, br[2]); g.rect(lx - 3, 20, lx + 3, 21, br[1]); vline(g, lx - 3, 11, 20, br[1]); vline(g, lx + 3, 11, 20, br[1])
    g.rect(lx - 2, 12, lx + 2, 19, hex('#4a3010'))
    flame(g, lx, 19, 2, 6, ph, sd)
    px(g, [[lx, 9], [lx - 1, 8], [lx + 1, 8]], br[3])
  }

  // ---- caldeirão borbulhando (esquerda, no chão) ----
  const iron = ramp('#6a6a92')
  // fogo embaixo
  flame(g, 16, 61, 3, 6, ph, 0.1); flame(g, 24, 61, 3, 5, ph, 0.5); flame(g, 20, 61, 3, 7, ph, 0.8)
  g.rect(8, 60, 32, 61, hex('#2a2038'))
  g.poly([[9, 50], [31, 50], [33, 56], [29, 60], [11, 60], [7, 56]], iron[1])
  g.poly([[10, 51], [20, 51], [20, 59], [12, 59], [9, 56]], iron[2])
  hline(g, 8, 32, 50, iron[3]); hline(g, 8, 32, 49, iron[0])
  g.rect(10, 48, 30, 49, hex('#3ad8a0')); hline(g, 12, 28, 48, hex('#9af8d0'))
  for (let k = 0; k < 4; k++) {
    const pp = (ph + k * 0.25) % 1
    const bx = 13 + k * 5 + Math.round(Math.sin((pp + k) * TAU) * 1), by = 48 - pp * 9
    if (pp < 0.85) { g.pset(bx, by, pp < 0.5 ? hex('#9af8d0') : hex('#3ad8a0')); if (pp < 0.3) g.pset(bx + 1, by, hex('#3ad8a0')) }
  }
  // fumaça verde suave
  for (let k = 0; k < 3; k++) { const pp = (ph + k / 3) % 1; if (pp < 0.9) g.pset(18 + k * 3 + Math.round(Math.sin((pp * 1.5 + k) * TAU) * 2), 44 - pp * 18, pp < 0.5 ? hex('#6fc7a0') : hex('#2f6e6e')) }

  // ---- mesinha com orbe de cristal ----
  const tb = ramp('#6a4630')
  shRect(g, 118, 52, 134, 56, tb); g.rect(122, 56, 124, 62, tb[1]); g.rect(129, 56, 131, 62, tb[1]); px(g, [[119, 52]], tb[3])
  const pulse = 0.5 + 0.5 * Math.sin(ph * TAU)
  const oc = pulse > 0.5 ? hex('#a8e8ff') : hex('#6fc3ff')
  g.rect(123, 49, 129, 51, brass[1]); hline(g, 123, 129, 49, brass[3])
  g.ring(126, 44, 4, 1, hex('#3a79d8'), 1); g.ring(126, 44, 3, 1, oc, 1); g.ring(126, 44, 2, 1, oc, 1); g.ring(126, 44, 1, 1, hex('#ffffff'), 1)
  px(g, [[124, 42]], hex('#ffffff'))
  if (pulse > 0.8) px(g, [[126, 38], [126, 39]], hex('#7fd0ff'))
  // pergaminho
  g.rect(133, 50, 139, 52, hex('#e6dcc0')); hline(g, 133, 139, 50, hex('#fff6d8')); px(g, [[132, 51], [140, 51]], hex('#bfb28a'))

  // ---- estandarte TS (centro-direita, acima da cabeça do mago) ----
  vline(g, 72, 4, 5, hex('#8a8090')); vline(g, 92, 4, 5, hex('#8a8090')); hline(g, 70, 94, 5, brass[2])
  g.rect(71, 6, 93, 16, hex('#2559b0')); vline(g, 71, 6, 15, hex('#3178c6')); vline(g, 93, 6, 15, hex('#173a7a'))
  g.poly([[71, 16], [94, 16], [94, 18], [82.5, 21], [71, 18]], hex('#2559b0'))
  text(g, 76, 8, 'TS', hex('#fff3b0'), 1, hex('#173a7a'))
  hline(g, 72, 92, 7, hex('#f4cf5d'))

  // ---- chão e círculo rúnico fixo ----
  L.floorTiles(g, 58, [hex('#1b1840'), hex('#2a2660'), hex('#352f78')], 20, 7)
  const rc = hex('#4a44a8')
  g.ring(82, 70, 40, 1, rc, 0.9, 0.22)
  g.ring(82, 70, 26, 1, rc, 0.8, 0.22)
  const glow = 0.5 + 0.5 * Math.sin(ph * TAU)
  for (let i = 0; i < 6; i++) { const an = i / 6 * TAU; g.pset(82 + Math.cos(an) * 33, 70 + Math.sin(an) * 33 * 0.22, (i + Math.round(ph * 6)) % 6 === 0 ? hex('#7fd0ff') : rc) }
  void glow
}

// círculo de runas atrás do mago: cresce e gira
function fxBack(g, st) {
  if (st.mode !== 'action') return
  const t = st.t
  const a = ease(seg(t, 0.28, 0.46))
  const fade = 1 - ease(seg(t, 0.9, 1))
  if (a <= 0 || fade <= 0) return
  const cx = 82, cy = 40, R = 24 * a
  const rot = t * Math.PI * 2 * 1.2
  const c1 = hex('#7fd0ff'), c2 = hex('#d9f3ff'), c3 = hex('#3a79d8')
  if (fade > 0.3) {
    g.ring(cx, cy, R, 1, c3, 1)
    g.ring(cx, cy, R - 5, 1, c3, 0.8)
    // pontos orbitando
    for (let i = 0; i < 12; i++) {
      const an = rot + (i / 12) * Math.PI * 2
      g.pset(cx + Math.cos(an) * R, cy + Math.sin(an) * R, i % 3 === 0 ? c2 : c1)
    }
    // runas de texto presas ao anel, acendendo uma a uma
    RUNES.forEach((r, i) => {
      const on = seg(t, 0.34 + i * 0.05, 0.4 + i * 0.05)
      if (on <= 0) return
      const an = -Math.PI / 2 + (i / RUNES.length) * Math.PI * 2 + rot * 0.15
      const rx = Math.round(cx + Math.cos(an) * (R - 2.5)), ry = Math.round(cy + Math.sin(an) * (R - 2.5))
      const w = L.FONT.width(r)
      L.FONT.draw(g, rx - (w >> 1), ry - 3, r, on > 0.6 ? c2 : c1, 1)
    })
  }
}
function fxFront(g, st) {
  if (st.mode !== 'action') return
  const t = st.t
  // brilho na ponta do cajado enquanto erguido
  const lit = seg(t, 0.25, 0.4) * (1 - seg(t, 0.72, 0.78))
  if (lit > 0.1 && st.tip) { /* ponta definida em held; ver abaixo */ }
  // onda de choque no chão ao cravar
  const k = seg(t, 0.78, 1)
  if (k > 0) {
    const R = 6 + k * 52
    const c = k < 0.5 ? hex('#d9f3ff') : hex('#7fd0ff')
    g.ring(82, 70, R, 1, c, 1 - k * 0.7, 0.26)
    if (k < 0.55) g.ring(82, 70, R * 0.6, 1, hex('#ffffff'), 1, 0.26)
    // faíscas
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * Math.PI * 2 + 0.3
      const d = R * 0.8
      g.pset(82 + Math.cos(an) * d, 70 + Math.sin(an) * d * 0.26 - k * 8, hex('#ffffff'))
    }
  }
}

module.exports = {
  id: 'wizard', name: 'Type Wizard', lang: 'TypeScript', color: '#3178c6',
  sceneName: 'Observatório das Runas', action: 'Ergue o cajado, tece runas de tipo e crava o selo no chão',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    L.hero(g, cx, fy, { pal, robe: true, hem: ramp('#f4cf5d')[2], hat, hair, torso, held, sleeve: '#2559b0' }, p)
  },
}
