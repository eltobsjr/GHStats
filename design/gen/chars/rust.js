// Borrow Keeper (Rust) — Forja de Treino
// Ação: ergue a marreta, golpeia o lingote na bigorna e o compilador responde: ERROR[E0499] já emprestado!
const L = require('../lib')
const { P, hex, ramp, mix, shRect, shEll, ell, px, hline, vline, thick, text, textC } = L

const TAU = Math.PI * 2
const ease = (x) => x * x * (3 - 2 * x)
const seg = (t, a, b) => P.clamp((t - a) / (b - a))
// interpolação por quadros-chave [[quadro, valor], ...] com suavização
function kf(i, keys) {
  if (i <= keys[0][0]) return keys[0][1]
  for (let k = 1; k < keys.length; k++) {
    if (i <= keys[k][0]) {
      const [a, va] = keys[k - 1], [b, vb] = keys[k]
      return va + (vb - va) * ease((i - a) / (b - a))
    }
  }
  return keys[keys.length - 1][1]
}
const kl = (i, keys) => { // linear
  if (i <= keys[0][0]) return keys[0][1]
  for (let k = 1; k < keys.length; k++) if (i <= keys[k][0]) { const [a, va] = keys[k - 1], [b, vb] = keys[k]; return va + (vb - va) * (i - a) / (b - a) }
  return keys[keys.length - 1][1]
}

const pal = { skin: '#e9b98f', cloth: '#c0601f', trim: '#e8a24a', pants: '#5a2c22', boots: '#34191a', eye: hex('#2a1418') }
const ARM = ramp('#c8672a'), ARM2 = ramp('#9c4519')
const IRON = ramp('#6f6a78')
const WOOD = ramp('#7a4a2a')

function pose(st) {
  const i = st.i
  if (st.mode === 'idle') {
    const up = i >= 4 && i <= 8 ? -1 : 0
    return { dy: up, lArm: [-1, 8], rArm: [1, 8 + (up ? -1 : 0)], ang: -74 + (up ? 2 : 0), eyes: i === 7 ? 'blink' : 'open', mouth: 'flat', claw: i >= 3 && i <= 5 ? 1 : 0, flash: 0, ph: i / 12 }
  }
  const lean = kf(i, [[0, 0], [4, 0], [6, -1], [8, -2], [9, 0], [10, 2], [11, 2], [13, 1], [15, 0], [19, 0]])
  const dy = kf(i, [[0, 0], [2, 1], [3, 0], [5, -1], [8, -1], [9, 0], [10, 1], [13, 1], [14, 0], [19, 0]])
  const rx = kf(i, [[0, 1], [2, 1], [4, 2], [8, 3], [9, 6], [10, 9], [14, 9], [16, 6], [18, 2], [19, 1]])
  const ry = kf(i, [[0, 8], [2, 9], [4, -2], [6, -13], [8, -19], [9, -9], [10, -3], [14, -3], [16, -2], [18, 5], [19, 8]])
  const ang = kf(i, [[0, -74], [2, -70], [4, -95], [8, -112], [9, -45], [10, 26], [14, 26], [16, 0], [18, -60], [19, -74]])
  const lax = kf(i, [[0, -1], [10, -1], [12, -4], [14, -4], [17, -1], [19, -1]])
  const lay = kf(i, [[0, 8], [10, 8], [12, -1], [14, -1], [17, 8], [19, 8]])
  const strike = i >= 10 && i <= 14
  return {
    dy: Math.round(dy), lean: Math.round(lean),
    lArm: [Math.round(lax), Math.round(lay)], rArm: [Math.round(rx), Math.round(ry)], ang,
    stance: (i >= 8 && i <= 14) ? 1 : 0,
    eyes: strike ? 'angry' : (i >= 4 && i <= 9) ? 'wide' : 'open',
    mouth: strike ? 'open' : (i >= 6 && i <= 9) ? 'open' : 'flat',
    claw: (i >= 6 && i <= 9) || (i >= 11 && i <= 15) ? 1 : 0,
    flash: i >= 11 && i <= 15 ? (i % 2 ? 2 : 1) : 0, ph: 0,
  }
}

// ---------- Ferris, o caranguejo do elmo ----------
function ferris(g, x, y, claw, ph) {
  const c = ramp('#e8512a')
  const leg = Math.round(Math.sin(ph * TAU * 2)) // pernas alternam
  // pernas
  px(g, [[x - 4, y + 3 + (leg > 0 ? 1 : 0)], [x - 2, y + 3 + (leg > 0 ? 0 : 1)], [x + 2, y + 3 + (leg > 0 ? 1 : 0)], [x + 4, y + 3 + (leg > 0 ? 0 : 1)]], c[0])
  // casco
  g.rect(x - 3, y, x + 4, y + 3, c[2])
  hline(g, x - 2, x + 2, y - 1, c[2])
  hline(g, x - 2, x + 1, y - 1, c[3]); px(g, [[x - 3, y]], c[3])
  px(g, [[x + 3, y + 1], [x + 3, y + 2], [x + 2, y + 2]], c[1])
  // olhos
  px(g, [[x - 2, y - 2], [x + 1, y - 2]], hex('#1a0c10'))
  px(g, [[x - 2, y - 3], [x + 1, y - 3]], hex('#ffffff'))
  // garras
  if (claw) {
    px(g, [[x - 4, y + 1], [x - 5, y], [x - 5, y - 1]], c[2]); px(g, [[x - 6, y - 2], [x - 4, y - 2], [x - 6, y - 3], [x - 4, y - 3]], c[3]); px(g, [[x - 5, y - 2]], c[0])
    px(g, [[x + 4, y + 1], [x + 5, y], [x + 5, y - 1]], c[2]); px(g, [[x + 6, y - 2], [x + 4, y - 2], [x + 6, y - 3], [x + 4, y - 3]], c[1]); px(g, [[x + 5, y - 2]], c[0])
  } else {
    px(g, [[x - 4, y + 1], [x - 5, y + 1], [x - 5, y + 2], [x - 5, y + 3]], c[2]); px(g, [[x - 6, y + 2]], c[0])
    px(g, [[x + 4, y + 1], [x + 5, y + 1], [x + 5, y + 2], [x + 5, y + 3]], c[1]); px(g, [[x + 6, y + 2]], c[0])
  }
}

// ---------- peças do herói ----------
function hat(g, hx, hy, ctx) {
  const r = ARM, d = ARM2
  // cúpula do elmo
  g.rect(hx - 1, hy + 1, hx + 13, hy + 4, r[2])
  g.rect(hx, hy - 1, hx + 12, hy + 1, r[2])
  hline(g, hx + 1, hx + 10, hy - 1, r[3]); hline(g, hx - 1, hx + 4, hy + 1, r[3]); vline(g, hx - 1, hy + 1, hy + 6, r[3])
  hline(g, hx - 1, hx + 12, hy + 4, d[0])                 // sombra da testa
  hline(g, hx - 1, hx + 12, hy + 3, r[1])
  // protetores de bochecha
  g.rect(hx - 1, hy + 5, hx + 2, hy + 11, r[2]); vline(g, hx - 1, hy + 5, hy + 10, r[3]); vline(g, hx + 1, hy + 6, hy + 10, r[1])
  g.rect(hx + 10, hy + 5, hx + 13, hy + 11, r[1]); vline(g, hx + 10, hy + 6, hy + 10, r[2]); vline(g, hx + 12, hy + 5, hy + 10, d[0])
  // nasal
  g.rect(hx + 5, hy + 4, hx + 7, hy + 9, r[2]); vline(g, hx + 5, hy + 4, hy + 8, r[3]); vline(g, hx + 6, hy + 5, hy + 8, r[1])
  // ferrugem e rebites
  px(g, [[hx + 2, hy + 1], [hx + 3, hy + 1], [hx + 3, hy + 2], [hx + 9, hy + 2], [hx + 10, hy + 1], [hx, hy + 7], [hx + 11, hy + 8], [hx + 11, hy + 9]], hex('#7d3314'))
  px(g, [[hx + 7, hy], [hx + 8, hy], [hx + 2, hy + 8]], hex('#e89a4a'))
  px(g, [[hx + 1, hy + 3], [hx + 11, hy + 3], [hx, hy + 5], [hx + 12, hy + 5]], hex('#f6c27a'))
  // crista com Ferris
  ferris(g, hx + 6, hy - 4, ctx.pose.claw, ctx.pose.ph)
}

function torso(g, ctx, b) {
  const { tx0, tx1, ty0, ty1 } = b
  const x = ctx.cx + ctx.lean
  // placa peitoral dividida em duas
  vline(g, x, ty0 + 1, ty1 - 1, ARM2[0])
  hline(g, tx0 + 1, tx1 - 2, ty0 + 8, ARM2[0])
  hline(g, tx0 + 1, tx1 - 2, ty0 + 9, ARM[3])
  // engrenagem de Rust no peito
  const gc = hex('#3a1a14'), gl = hex('#f0b060')
  px(g, [[x - 3, ty0 + 3], [x + 3, ty0 + 3], [x - 3, ty0 + 7], [x + 3, ty0 + 7], [x, ty0 + 1], [x, ty0 + 9]], gc)
  g.rect(x - 2, ty0 + 2, x + 3, ty0 + 8, gc)
  g.rect(x - 1, ty0 + 3, x + 2, ty0 + 7, ARM[2])
  px(g, [[x, ty0 + 5]], gc); px(g, [[x - 1, ty0 + 3]], gl)
  // rebites
  px(g, [[tx0 + 1, ty0 + 2], [tx1 - 2, ty0 + 2], [tx0 + 1, ty0 + 6], [tx1 - 2, ty0 + 6]], hex('#f6c27a'))
  // manchas de ferrugem
  px(g, [[tx0 + 2, ty0 + 5], [tx0 + 3, ty0 + 5], [tx1 - 3, ty0 + 7], [tx1 - 4, ty0 + 7], [tx0 + 4, ty1 - 2]], hex('#7d3314'))
  // cinto de couro e fivela
  hline(g, tx0, tx1 - 1, ty1 - 3, hex('#4a2a1c')); hline(g, tx0, tx1 - 1, ty1 - 2, hex('#3a1e14'))
  px(g, [[x - 1, ty1 - 3], [x, ty1 - 3]], hex('#f0b060'))
}

function under(g, ctx) {
  // saiote de placas
  const y0 = ctx.fy - 8 + ctx.dy, x = ctx.cx + ctx.lean
  for (let k = 0; k < 4; k++) {
    const x0 = x - 8 + k * 4
    g.rect(x0, y0, x0 + 4, y0 + 5, ARM[2])
    vline(g, x0, y0, y0 + 4, ARM[3]); vline(g, x0 + 3, y0, y0 + 4, ARM[1]); hline(g, x0, x0 + 3, y0 + 4, ARM2[0])
  }
  hline(g, x - 8, x + 7, y0, ARM[1])
}

function shield(g, ctx, flash) {
  const hl = ctx.hL
  const cx = hl[0] - 4, top = hl[1] - 9
  const W = 7, H = 18
  const rim = flash === 1 ? hex('#ff4a3a') : flash === 2 ? hex('#ffffff') : IRON[2]
  const poly = [[cx - W, top], [cx + W + 1, top], [cx + W + 1, top + 10], [cx + 3, top + H], [cx - 2, top + H + 1], [cx - W, top + 10]]
  g.poly(poly, rim)
  const inner = [[cx - W + 2, top + 2], [cx + W - 1, top + 2], [cx + W - 1, top + 9], [cx + 2, top + H - 3], [cx - 1, top + H - 3], [cx - W + 2, top + 9]]
  g.poly(inner, ARM[2])
  // luz/sombra da face
  vline(g, cx - W + 2, top + 2, top + 9, ARM[3]); hline(g, cx - W + 2, cx + W - 2, top + 2, ARM[3])
  vline(g, cx + W - 2, top + 3, top + 9, ARM[1]); px(g, [[cx + W - 3, top + 10], [cx + W - 4, top + 11]], ARM[1])
  // borda de ferro: luz e sombra
  hline(g, cx - W, cx + W, top, IRON[3]); vline(g, cx - W, top, top + 9, IRON[3])
  vline(g, cx + W + 1, top, top + 9, IRON[1])
  // rebites
  px(g, [[cx - W + 1, top + 1], [cx + W, top + 1], [cx - W + 1, top + 9], [cx + W, top + 9]], hex('#f6c27a'))
  // & do borrow checker
  const ex = cx - 2, ey = top + 5
  L.FONT.draw(g, ex + 1, ey + 1, '&', hex('#4a1e12'), 1)
  L.FONT.draw(g, ex, ey, '&', flash === 1 ? hex('#ffd0c0') : hex('#ffe3b8'), 1)
  // ferrugem
  px(g, [[cx - 4, top + 12], [cx - 3, top + 12], [cx + 3, top + 4], [cx + 4, top + 4]], hex('#7d3314'))
}

function hammer(g, h, ang) {
  const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a)
  const gx = h[0] + 1.5, gy = h[1] + 1
  const ex = gx + c * 11, ey = gy + s * 11
  // cabo
  thick(g, gx - c * 3, gy - s * 3, ex, ey, WOOD[2], 2)
  thick(g, gx - c * 3 + 1, gy - s * 3 + 1, ex + 1, ey + 1, WOOD[1], 1)
  // cabeça: bloco girado
  const pxv = -s, pyv = c
  for (let k = -3.2; k <= 3.2; k += 0.5)
    for (let w = -2.2; w <= 2.2; w += 0.5) {
      const x = ex + pxv * k + c * w, y = ey + pyv * k + s * w
      let col = IRON[2]
      const lightSide = (-pxv * 0 + (-pyv)) // luz de cima
      if (w < -1.2) col = IRON[3]
      else if (w > 1.2) col = IRON[1]
      if (k > 2.6) col = hex('#d8742a')         // ponta enferrujada
      g.pset(x, y, col)
    }
  g.rect(h[0], h[1], h[0] + 3, h[1] + 2, ctx_skin)
}
let ctx_skin = 0

function held(g, ctx) {
  ctx_skin = ctx.skin[2]
  // ombreiras
  for (const [sh, big] of [[ctx.shL, 1], [ctx.shR, 0]]) {
    const r = big ? 4.6 : 4.2
    shEll(g, sh[0] + (big ? 0 : 1), sh[1] + 1, r, 3.4, ARM)
    hline(g, sh[0] - 3, sh[0] + 4, sh[1] + 3, ARM2[0])
    px(g, [[sh[0] + (big ? -2 : 0), sh[1]], [sh[0] + (big ? 2 : 3), sh[1] + 1]], hex('#f6c27a'))
    px(g, [[sh[0] + (big ? 1 : 2), sh[1] + 2]], hex('#7d3314'))
  }
  shield(g, ctx, ctx.pose.flash)
  hammer(g, ctx.hR, ctx.pose.ang)
  g.rect(ctx.hL[0], ctx.hL[1], ctx.hL[0] + 3, ctx.hL[1] + 2, ctx.skin[2])
}

// ---------- cenário ----------
function flame(g, x, yb, w, h, ph, sd) {
  const f1 = Math.sin((ph * 2 + sd) * TAU), f2 = Math.sin((ph * 3 + sd * 2.1) * TAU)
  const hh = h + Math.round(f1 * 2)
  const out = hex('#e8541c'), mid = hex('#ff9a2a'), inn = hex('#ffd860'), core = hex('#fff4b8')
  g.poly([[x - w, yb], [x - w * 0.8, yb - hh * 0.5], [x - w * 0.3, yb - hh * 0.8 - f2], [x + f1 * 1.5, yb - hh], [x + w * 0.4, yb - hh * 0.7 + f2], [x + w * 0.85, yb - hh * 0.45], [x + w, yb]], out)
  g.poly([[x - w * 0.65, yb], [x - w * 0.4, yb - hh * 0.45], [x + f1, yb - hh * 0.75], [x + w * 0.45, yb - hh * 0.4], [x + w * 0.65, yb]], mid)
  g.poly([[x - w * 0.35, yb], [x + f2 * 0.6, yb - hh * 0.5], [x + w * 0.35, yb]], inn)
  g.poly([[x - w * 0.15, yb], [x, yb - hh * 0.25], [x + w * 0.15, yb]], core)
}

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
      if (rx === 1 && ry > 1) c = cols[3]
      if (ry === bh - 1) c = cols[0]
      g.pset(x, y, c)
    }
  }
}

// luz quente em bandas (sem ruído): mistura a cor existente em 3 degraus, com dither só na borda de cada degrau
function glowTint(g, cx, cy, rx, ry, col, k, bands = 3) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = Math.sqrt(dx * dx + dy * dy)
      if (d >= 1) continue
      const v = (1 - d) * bands
      let lv = Math.floor(v)
      if (v - lv > 0.7 && P.bt(x, y) < 0.5) lv++
      if (lv <= 0) continue
      const c = g.get(x, y)
      if (!c) continue
      g.pset(x, y, mix(c, col, Math.min(0.5, (k * lv) / bands)))
    }
}

function sceneBg(g, t, st) {
  const ph = st.mode === 'action' ? st.t : t
  const wall = [hex('#1b1522'), hex('#2a2133'), hex('#322840'), hex('#3c3050')]
  bricks(g, 0, 0, 165, 58, wall, 12, 6, 2)
  // vigas de madeira no topo
  g.rect(0, 0, 165, 4, WOOD[1]); hline(g, 0, 164, 0, WOOD[2]); hline(g, 0, 164, 3, WOOD[0])
  for (const x of [0, 159]) { shRect(g, x, 0, x + 6, 58, ramp('#5a3a28')); vline(g, x + 2, 4, 57, WOOD[0]) }
  // estandarte com a engrenagem
  vline(g, 106, 4, 6, hex('#8a8090')); vline(g, 122, 4, 6, hex('#8a8090'))
  hline(g, 104, 124, 6, WOOD[2])
  g.rect(105, 7, 123, 30, hex('#8a2a1c')); vline(g, 105, 7, 29, hex('#b8442a')); vline(g, 122, 7, 29, hex('#5a1a18'))
  g.poly([[105, 30], [123, 30], [123, 33], [114, 37], [105, 33]], hex('#8a2a1c')); vline(g, 122, 30, 33, hex('#5a1a18'))
  g.ring(114, 17, 5, 1, hex('#f0b060'), 1); g.ring(114, 17, 2, 1, hex('#f0b060'), 1)
  for (let k = 0; k < 8; k++) { const an = k * TAU / 8; g.pset(114 + Math.cos(an) * 7, 17 + Math.sin(an) * 7, hex('#f0b060')) }
  px(g, [[111, 14], [112, 13]], hex('#ffe3b8'))
  hline(g, 106, 122, 8, hex('#e0a060'))

  // ---- fornalha (esquerda) ----
  const st1 = ramp('#5a4a60')
  g.rect(18, 0, 34, 22, st1[1]); vline(g, 18, 0, 21, st1[2]); vline(g, 33, 0, 21, st1[0])   // chaminé
  for (let y = 4; y < 22; y += 6) hline(g, 18, 33, y, st1[0])
  shRect(g, 6, 22, 46, 58, st1)
  bricks(g, 7, 23, 45, 57, [st1[0], st1[1], st1[2], mix(st1[2], '#ffffff', 0.12)], 9, 5, 4)
  hline(g, 4, 48, 21, st1[3]); hline(g, 4, 48, 22, st1[1]); g.rect(4, 22, 6, 24, st1[2])
  // boca em arco
  g.rect(13, 36, 39, 58, hex('#120a10'))
  g.poly([[13, 36], [16, 31], [22, 28], [30, 28], [36, 31], [39, 36]], hex('#120a10'))
  g.poly([[15, 36], [17, 32], [22, 30], [30, 30], [35, 32], [37, 36]], hex('#3a1612'))
  g.rect(15, 36, 37, 58, hex('#4a1a10'))
  g.rect(16, 42, 36, 58, hex('#c8441a'))
  g.rect(17, 50, 35, 58, hex('#ff8a2a'))
  flame(g, 22, 56, 7, 22, ph, 0)
  flame(g, 30, 56, 6, 16, ph, 0.37)
  flame(g, 26, 56, 5, 24, ph, 0.7)
  // lintel + arco de pedra
  hline(g, 12, 40, 36, st1[3]); vline(g, 12, 36, 57, st1[3]); vline(g, 40, 36, 57, st1[0])
  for (const [x, y] of [[14, 33], [38, 33], [18, 30], [34, 30]]) px(g, [[x, y]], st1[3])
  // brasas piscando
  for (let k = 0; k < 5; k++) {
    const pp = (ph * 2 + k * 0.21) % 1
    const x = 20 + k * 3 + Math.round(Math.sin((ph + k * 0.3) * TAU) * 2), y = 36 - pp * 26
    g.pset(x, y, pp < 0.5 ? hex('#ffd860') : hex('#e8541c'))
  }

  // ---- fole ----
  const lea = ramp('#7a4a3a')
  g.poly([[50, 52], [60, 46], [64, 50], [60, 57], [50, 58]], lea[2]); hline(g, 50, 60, 47, lea[3])
  px(g, [[53, 49], [56, 49], [59, 51], [53, 54], [56, 54]], hex('#e0b070'))
  thick(g, 47, 56, 50, 56, hex('#8a8090'), 2)

  // ---- placa FN MAIN() pendurada ----
  const pl = ramp('#8a5a30')
  vline(g, 58, 4, 5, hex('#8a8090')); vline(g, 94, 4, 5, hex('#8a8090'))
  shRect(g, 54, 6, 99, 16, pl)
  hline(g, 55, 98, 7, pl[3])
  text(g, 60, 8, 'FN', hex('#ffe3b8'), 1, hex('#2a1408')); text(g, 74, 8, 'MAIN()', hex('#ffe3b8'), 1, hex('#2a1408'))
  px(g, [[55, 7], [98, 7], [55, 15], [98, 15]], hex('#d8a860'))

  // ---- rack de armas e boneco de treino (direita) ----
  const rk = ramp('#6a4630')
  shRect(g, 126, 18, 160, 22, rk)
  px(g, [[128, 20], [158, 20]], hex('#d8a860'))
  // martelo, espada, tenaz pendurados
  vline(g, 132, 22, 36, WOOD[2]); g.rect(129, 34, 136, 38, IRON[2]); hline(g, 129, 135, 34, IRON[3])
  vline(g, 143, 22, 28, hex('#8a8090')); g.rect(142, 28, 145, 42, IRON[2]); vline(g, 142, 28, 41, IRON[3]); g.rect(140, 26, 148, 28, hex('#d8a860'))
  px(g, [[143, 43]], IRON[1])
  thick(g, 154, 22, 154, 38, IRON[1], 1); thick(g, 154, 38, 151, 41, IRON[1], 1); thick(g, 154, 38, 157, 41, IRON[1], 1)
  // boneco: poste, braço, saco de palha, peitoral velho com alvo
  const hay = ramp('#c8a860')
  vline(g, 150, 44, 62, WOOD[1]); vline(g, 151, 44, 62, WOOD[2]); g.rect(140, 47, 162, 49, WOOD[2]); hline(g, 140, 161, 47, WOOD[3])
  shEll(g, 151, 43, 4.5, 4.5, ramp('#b89a6a')); px(g, [[149, 42], [153, 42]], hex('#2a1408')); hline(g, 149, 153, 45, hex('#4a3020'))
  shRect(g, 145, 50, 156, 60, ramp('#9c4a24'))
  g.ring(150.5, 55, 3.2, 1, hex('#f0e0c0'), 1); g.ring(150.5, 55, 1.2, 1, hex('#d8402a'), 1); px(g, [[150, 55], [151, 55]], hex('#d8402a'))
  px(g, [[140, 49], [161, 49]], hay[3]); px(g, [[139, 50], [162, 50]], hay[2])

  // ---- barril de têmpera ----
  const ba = ramp('#6a4a3a')
  shRect(g, 120, 50, 132, 62, ba)
  hline(g, 120, 131, 53, hex('#2a1e2a')); hline(g, 120, 131, 59, hex('#2a1e2a'))
  g.rect(121, 50, 131, 52, hex('#2a5a7a')); hline(g, 122, 126, 50, hex('#7ac0e0'))
  // vapor do barril (loop)
  for (let k = 0; k < 3; k++) {
    const pp = (ph + k / 3) % 1
    const x = 125 + k * 2 + Math.round(Math.sin((pp * 2 + k) * TAU * 0.5) * 1.2), y = 49 - pp * 12
    if (pp < 0.8) g.pset(x, y, pp < 0.4 ? hex('#c8d4e8') : hex('#8a96b0'))
  }

  // ---- chão: lajes de pedra quentes ----
  L.floorTiles(g, 58, [hex('#14101a'), hex('#231c2a'), hex('#2e2538')], 18, 7, 5)
  hline(g, 0, 164, 58, hex('#4a3a58'))
  const gl = 1 + 0.08 * Math.sin(ph * TAU)
  glowTint(g, 26, 62, 46 * gl, 12 * gl, hex('#ff8a2a'), 0.55)
  glowTint(g, 26, 40, 40 * gl, 34 * gl, hex('#ff8a2a'), 0.4)

  // ---- bigorna (centro-direita) ----
  const an = ramp('#5e5868')
  shRect(g, 100, 63, 114, 70, ramp('#6a4630'))                  // toco
  vline(g, 104, 64, 69, WOOD[0]); vline(g, 109, 64, 69, WOOD[0])
  g.poly([[97, 57], [114, 57], [114, 60], [111, 62], [111, 63], [102, 63], [102, 62], [100, 60], [97, 59]], an[2])
  g.poly([[114, 57], [121, 58], [124, 59], [114, 60]], an[2])    // chifre
  hline(g, 97, 113, 57, an[3]); hline(g, 114, 120, 58, an[3]); hline(g, 100, 112, 62, an[0]); vline(g, 113, 58, 60, an[1])
  hline(g, 102, 110, 60, an[1])
  // lingote em brasa
  const heat = st.mode === 'action' ? kf(st.i, [[0, 0], [2, 0.2], [5, 0.7], [9, 1], [10, 1], [12, 0.6], [16, 0.3], [19, 0]]) : 0.2 + 0.1 * Math.sin(ph * TAU)
  const flat = st.mode === 'action' && st.i >= 10 && st.i <= 12 ? 1 : 0
  const ing = heat > 0.85 ? [hex('#ffe9a0'), hex('#fff8d8')] : heat > 0.5 ? [hex('#ff9a2a'), hex('#ffd860')] : heat > 0.25 ? [hex('#d8541c'), hex('#ff8a2a')] : [hex('#8a3a2a'), hex('#c85a34')]
  g.rect(102 - flat, 55 + flat, 111 + flat, 57, ing[0]); hline(g, 102 - flat, 110 + flat, 55 + flat, ing[1])
  if (heat > 0.5) g.blob(107, 56, 8, ing[0], 0.18 * heat, 0.9, 0.5)

  // ---- poças de luz e pequenos detalhes de chão ----
  px(g, [[70, 66], [71, 66], [124, 68], [125, 68], [60, 63]], hex('#3a2e48'))
}

// ---------- efeitos ----------
const IX = 107, IY = 55 // ponto de impacto
function fxBack(g, st) {
  if (st.mode !== 'action') return
  const i = st.i
  // calor ondulante acima do lingote durante o aquecimento
  if (i >= 3 && i <= 9) {
    const a = (i - 3) / 6
    for (let k = 0; k < 3; k++) {
      const x = IX - 3 + k * 3 + Math.round(Math.sin((st.t * 3 + k) * TAU) * 1)
      g.pset(x, IY - 2 - a * 6 - k * 2, a > 0.6 ? hex('#ffb44a') : hex('#c8541c'))
    }
  }
}

function fxFront(g, st) {
  if (st.mode !== 'action') return
  const i = st.i
  const age = i - 10
  if (age >= 0) {
    const r = P.rng(41)
    // clarão no impacto
    if (age <= 1) {
      const big = age === 0
      const c1 = hex('#ffffff'), c2 = hex('#ffe27a')
      for (let k = 0; k < 8; k++) {
        const an = (k / 8) * TAU + 0.2
        const len = big ? (k % 2 ? 7 : 12) : (k % 2 ? 4 : 8)
        g.line(IX + Math.cos(an) * 3, IY + Math.sin(an) * 2, IX + Math.cos(an) * len, IY + Math.sin(an) * len * 0.8, k % 2 ? c2 : c1, 1)
      }
      g.blob(IX + 1, IY + 1, big ? 3 : 2, c1, 1)
      g.ring(IX, IY, big ? 9 : 14, 1, c2, 1, 0.8)
    }
    // onda de choque no chão
    if (age >= 0 && age <= 6) {
      const R = 5 + age * 6
      g.ring(IX, 63, R, 1, age < 3 ? hex('#ffd8a0') : hex('#b86a3a'), 0.9 - age * 0.12, 0.2)
    }
    // faíscas em arco (gravidade)
    for (let k = 0; k < 26; k++) {
      const an = -Math.PI * (0.05 + 0.9 * r())
      const v = 1.6 + r() * 3.2
      const life = 5 + r() * 5
      const a = age + 0.4
      if (a > life) continue
      const x = IX + Math.cos(an) * v * a * 1.7, y = IY + Math.sin(an) * v * a + 0.38 * a * a
      const f = a / life
      const c = f < 0.3 ? hex('#ffffff') : f < 0.6 ? hex('#ffd860') : f < 0.85 ? hex('#ff8a2a') : hex('#c8441a')
      g.pset(x, y, c)
      if (f < 0.6) g.pset(x - Math.cos(an) * 1.3, y - Math.sin(an) * 1.3 + 0.2, f < 0.3 ? hex('#ffe9a0') : hex('#ff8a2a'))
    }
    // fumaça de metal
    if (age >= 2 && age <= 9) {
      for (let k = 0; k < 3; k++) g.pset(IX - 4 + k * 4 + Math.round(Math.sin((age + k) * 0.9)), IY - 3 - (age - 2) * 1.6 - k, age < 6 ? hex('#8a7a90') : hex('#4a4058'))
    }
  }
  // placa de erro do compilador
  const pl = kf(i, [[11, 0], [13, 1]])
  const out = i >= 18 ? 0 : 1
  if (i >= 11 && i <= 17) {
    const open = i === 11 ? 0.45 : 1
    const W = 96, H = 22
    const cx = 100, cy = 15
    const w = Math.round(W * open), h = Math.round(H * (open < 1 ? open : 1))
    const x0 = cx - (w >> 1), y0 = cy - (h >> 1)
    g.rect(x0 - 1, y0 - 1, x0 + w + 1, y0 + h + 1, hex('#0a0610'))
    g.rect(x0, y0, x0 + w, y0 + h, hex('#1e0e18'))
    hline(g, x0, x0 + w - 1, y0, hex('#ff5a3a')); hline(g, x0, x0 + w - 1, y0 + h - 1, hex('#8a2a22'))
    vline(g, x0, y0, y0 + h - 1, hex('#ff5a3a')); vline(g, x0 + w - 1, y0, y0 + h - 1, hex('#8a2a22'))
    if (open >= 1) {
      const blink = i % 2 === 0
      textC(g, cx, y0 + 4, 'ERROR[E0499]', blink && i < 14 ? hex('#ffffff') : hex('#ff6a4a'), 1)
      const msg = 'BORROWED TWICE'
      const n = Math.min(msg.length, Math.floor((i - 11) * 5))
      if (n > 0) textC(g, cx, y0 + 13, msg.slice(0, n) + (n < msg.length ? '' : ''), hex('#ffd8a0'), 1)
      // cauda do balão
      px(g, [[cx - 14, y0 + h], [cx - 13, y0 + h], [cx - 12, y0 + h], [cx - 13, y0 + h + 1]], hex('#ff5a3a'))
    }
  }
  // brilho de recusa ao redor do escudo no recuo
  if (i >= 11 && i <= 15) {
    const k = (i - 11) / 4
    const sx = st.sx != null ? st.sx : 70, sy = 56
    g.ring(sx, sy, 9 + k * 4, 1, i % 2 ? hex('#ff5a3a') : hex('#ffd8a0'), 0.7 - k * 0.4, 1.1)
  }
}

module.exports = {
  id: 'rust', name: 'Borrow Keeper', lang: 'Rust', langs: [], color: '#dea584', accent: '#e8743b',
  sceneName: 'Forja de Treino', action: 'Marreta o lingote na bigorna e o compilador grita: já emprestado!',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    L.hero(g, cx, fy, { pal, torso, under, hat, held, sleeve: '#9c4519' }, p)
  },
}
