// Enterprise Paladin (Java) — Catedral dos Vitrais
// Ação: ergue a espada ao vitral, a luz sagrada se acende, ele aponta o púlpito e um feixe carimba o pergaminho com @Override.
const L = require('../lib')
const { P, hex, ramp, mix, shRect, shEll, ell, px, hline, vline, thick, text, textC } = L

const TAU = Math.PI * 2
const ease = (x) => x * x * (3 - 2 * x)
function kf(i, keys) {
  if (i <= keys[0][0]) return keys[0][1]
  for (let k = 1; k < keys.length; k++) {
    if (i <= keys[k][0]) { const [a, va] = keys[k - 1], [b, vb] = keys[k]; return va + (vb - va) * ease((i - a) / (b - a)) }
  }
  return keys[keys.length - 1][1]
}

const pal = { skin: '#f3cfae', cloth: '#e6e2f0', trim: '#f0b834', pants: '#cfc9e0', boots: '#8a5a24', eye: hex('#2a2040') }
const WH = ramp('#ebe7f5'), GD = ramp('#f0b834'), WN = ramp('#8e1c3c'), STEEL = ramp('#c9d2e6')
const GOLD_LT = hex('#fff0a8')

function pose(st) {
  const i = st.i
  if (st.mode === 'idle') {
    const up = i >= 4 && i <= 8 ? -1 : 0
    return { dy: up, lArm: [0, 5], rArm: [3, 4 + (up ? -1 : 0)], ang: 90, eyes: i === 8 ? 'blink' : 'open', mouth: 'flat', book: 0, ph: i / 12, glow: 0 }
  }
  const rx = kf(i, [[0, 3], [2, 3], [3, 5], [5, 5], [7, 3], [11, 3], [12, 8], [13, 11], [15, 11], [16, 8], [18, 4], [19, 3]])
  const ry = kf(i, [[0, 4], [2, 2], [4, -4], [7, -16], [11, -17], [12, -12], [13, -6], [15, -4], [16, -8], [18, 2], [19, 4]])
  const ang = kf(i, [[0, 90], [2, 88], [3, 50], [4, 5], [5, -45], [7, -90], [11, -92], [12, -35], [13, 8], [15, 20], [16, -20], [18, 70], [19, 90]])
  const lx = kf(i, [[0, 0], [3, 0], [6, -3], [11, -3], [13, -2], [16, -1], [18, 0], [19, 0]])
  const ly = kf(i, [[0, 5], [3, 5], [6, -13], [11, -13], [13, -6], [16, 0], [18, 5], [19, 5]])
  const dy = kf(i, [[0, 0], [4, 0], [6, -1], [11, -1], [12, 0], [19, 0]])
  const lean = kf(i, [[0, 0], [11, 0], [13, 1], [15, 1], [17, 0], [19, 0]])
  const hy = kf(i, [[0, 0], [2, 1], [4, 0], [6, -1], [11, -1], [13, 0], [19, 0]])
  const pray = i >= 7 && i <= 12
  return {
    dy: Math.round(dy), lean: Math.round(lean), head: [0, Math.round(hy)],
    lArm: [Math.round(lx), Math.round(ly)], rArm: [Math.round(rx), Math.round(ry)], ang,
    stance: (i >= 13 && i <= 15) ? 1 : 0,
    eyes: pray ? 'closed' : (i >= 13 && i <= 16) ? 'wide' : 'open', mouth: 'flat',
    book: i >= 5 && i <= 15 ? 1 : 0, ph: st.t, glow: kf(i, [[0, 0], [4, 0.1], [9, 1], [12, 1], [16, 0.4], [19, 0]]),
  }
}

// ponta da espada em coordenadas de cena (para o fx)
function tipOf(st) {
  const p = pose(st)
  const hx = 82 + 6 + (p.lean || 0) + p.rArm[0] + 1.5, hy = 70 - 18 + (p.dy || 0) + p.rArm[1] + 1
  const a = p.ang * Math.PI / 180
  return [hx + Math.cos(a) * 17, hy + Math.sin(a) * 17]
}

// ---------- herói ----------
function hat(g, hx, hy, ctx) {
  const ph = ctx.pose.ph
  // aureola
  const hc = hex('#ffd860')
  const hb = ctx.pose.glow > 0.5 ? 1 : 0
  ell(g, hx + 6, hy - 11 - hb, 7.2, 2.3, hb ? hex('#fff6c8') : hc); ell(g, hx + 6, hy - 11 - hb, 5.2, 1.2, 0)
  px(g, [[hx + 6 + Math.round(Math.sin(ph * TAU) * 6), hy - 13 - hb]], hex('#ffffff'))
  // crista de crina vinho
  const w = WN
  g.poly([[hx + 3, hy], [hx + 9, hy], [hx + 10, hy - 4], [hx + 8, hy - 7], [hx + 6, hy - 8], [hx + 4, hy - 7], [hx + 2, hy - 4]], w[2])
  vline(g, hx + 3, hy - 6, hy - 1, w[3]); vline(g, hx + 9, hy - 5, hy - 1, w[1]); px(g, [[hx + 10, hy - 4], [hx + 8, hy - 7]], w[1])
  px(g, [[hx + 6, hy - 8], [hx + 5, hy - 7]], w[3])
  hline(g, hx + 3, hx + 9, hy - 3, w[1]); hline(g, hx + 4, hx + 8, hy - 5, w[1])
  // calota
  g.rect(hx - 1, hy + 1, hx + 13, hy + 4, WH[2])
  g.rect(hx, hy - 1, hx + 12, hy + 1, WH[2])
  hline(g, hx + 1, hx + 10, hy - 1, WH[3]); hline(g, hx - 1, hx + 4, hy + 1, WH[3]); vline(g, hx - 1, hy + 1, hy + 6, WH[3])
  vline(g, hx + 11, hy, hy + 3, WH[1]); vline(g, hx + 12, hy + 1, hy + 4, WH[1])
  // aro dourado + cruz
  hline(g, hx - 1, hx + 12, hy + 3, GD[2]); hline(g, hx - 1, hx + 12, hy + 4, GD[1]); hline(g, hx, hx + 6, hy + 3, GD[3])
  px(g, [[hx + 5, hy + 1], [hx + 6, hy + 1], [hx + 5, hy], [hx + 6, hy], [hx + 5, hy + 2], [hx + 6, hy + 2]], GD[2]); px(g, [[hx + 4, hy + 1], [hx + 7, hy + 1]], GD[3])
  // protetores laterais com borda dourada
  g.rect(hx - 1, hy + 5, hx + 1, hy + 12, WH[2]); vline(g, hx - 1, hy + 5, hy + 11, WH[3]); hline(g, hx - 1, hx, hy + 12, GD[1])
  g.rect(hx + 11, hy + 5, hx + 13, hy + 12, WH[1]); vline(g, hx + 12, hy + 5, hy + 11, STEEL[0]); hline(g, hx + 11, hx + 12, hy + 12, GD[1])
  px(g, [[hx - 1, hy + 8], [hx + 12, hy + 8]], GD[3])
}

function torso(g, ctx, b) {
  const { tx0, tx1, ty0, ty1 } = b
  const x = ctx.cx + ctx.lean
  // peitoral branco; tabardo vinho estreito na parte de baixo
  hline(g, tx0, tx1 - 1, ty0, GD[3]); hline(g, tx0 + 1, tx1 - 2, ty0 + 1, GD[1])   // gola dourada
  g.rect(x - 2, ty0 + 11, x + 3, ty1, WN[2]); vline(g, x - 2, ty0 + 11, ty1 - 1, WN[3]); vline(g, x + 2, ty0 + 11, ty1 - 1, WN[1])
  hline(g, tx0, tx1 - 1, ty1 - 4, GD[2]); hline(g, tx0, tx1 - 1, ty1 - 3, GD[1]); px(g, [[x, ty1 - 4], [x - 1, ty1 - 4]], GD[3])
  // emblema: xicara de cafe com vapor animado, sobre o peito branco
  const cy = ty0 + 5, cup = ramp('#d8861c')
  g.rect(x - 3, cy - 1, x + 4, cy + 5, hex('#3a2014'))
  g.rect(x - 2, cy, x + 3, cy + 4, cup[2]); hline(g, x - 2, x + 2, cy, cup[3]); hline(g, x - 2, x + 2, cy + 3, cup[1])
  px(g, [[x + 3, cy + 1], [x + 4, cy + 1], [x + 4, cy + 2], [x + 3, cy + 3]], cup[2])
  hline(g, x - 2, x + 2, cy, hex('#5a2a14'))
  const s1 = Math.round(Math.sin(ctx.pose.ph * TAU * 2) * 1)
  px(g, [[x - 1 + s1, cy - 2], [x + 1 - s1, cy - 3]], hex('#ffffff'))
  // placas laterais
  px(g, [[tx0 + 1, ty0 + 3], [tx0 + 1, ty0 + 6], [tx1 - 2, ty0 + 3], [tx1 - 2, ty0 + 6]], GD[3])
  vline(g, tx0 + 2, ty0 + 2, ty1 - 4, WH[3])
}

function under(g, ctx) {
  // capa vinho atrás: cai dos ombros, abre nas laterais
  const cx = ctx.cx + ctx.lean, y0 = ctx.fy - 20 + ctx.dy
  for (let y = y0; y < ctx.fy - 1; y++) {
    const k = (y - y0) / (ctx.fy - 1 - y0)
    const hw = Math.round(8 + k * 4)
    const sway = Math.round(Math.sin(ctx.pose.ph * TAU) * k * 0.7)
    g.rect(cx - hw + sway, y, cx + hw + sway, y + 1, WN[2])
    g.pset(cx - hw + sway, y, WN[3]); g.pset(cx + hw - 1 + sway, y, WN[1]); g.pset(cx + hw - 2 + sway, y, WN[1])
    if (y > y0 + 6 && (y - y0) % 5 === 0) { g.pset(cx - 5 + sway, y, WN[1]); g.pset(cx + 6 + sway, y, WN[1]) }
  }
  const yb = ctx.fy - 2
  hline(g, cx - 12, cx + 11, yb, WN[1]); hline(g, cx - 12, cx - 7, yb - 1, GD[2]); hline(g, cx + 7, cx + 11, yb - 1, GD[1])
}

let _skin = 0
function sword(g, h, ang) {
  const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a)
  const gx = h[0] + 1.5, gy = h[1] + 1
  const nx = -s, ny = c
  // lâmina
  for (let d = 2; d <= 17; d += 0.5) {
    for (let w = -1; w <= 1; w += 0.5) {
      const x = gx + c * d + nx * w, y = gy + s * d + ny * w
      g.pset(x, y, w < -0.4 ? STEEL[3] : w > 0.4 ? STEEL[1] : STEEL[2])
    }
  }
  g.pset(gx + c * 18, gy + s * 18, STEEL[3])
  // guarda dourada
  for (let w = -4; w <= 4; w += 0.5) g.pset(gx + c * 1.5 + nx * w, gy + s * 1.5 + ny * w, w < 0 ? GD[3] : GD[2])
  // pomo
  for (let d = -4; d <= -2.5; d += 0.5) for (let w = -1; w <= 1; w += 0.5) g.pset(gx + c * d + nx * w, gy + s * d + ny * w, GD[2])
  g.pset(gx - c * 3.5, gy - s * 3.5, GD[3])
  g.rect(h[0], h[1], h[0] + 3, h[1] + 2, _skin)
}

function book(g, hl, glow) {
  const x = hl[0] - 6, y = hl[1] - 9
  g.rect(x, y, x + 9, y + 11, WN[1]); g.rect(x + 1, y + 1, x + 8, y + 10, WN[2])
  vline(g, x + 1, y + 1, y + 9, WN[3]); hline(g, x + 1, x + 7, y + 1, WN[3]); vline(g, x + 7, y + 2, y + 9, WN[1])
  hline(g, x, x + 8, y + 10, GD[1]); vline(g, x, y, y + 10, GD[2]); hline(g, x, x + 8, y, GD[3])
  const gl = glow ? hex('#ffffff') : GD[3]
  L.FONT.draw(g, x + 2, y + 2, '@', gl, 1)
  px(g, [[x + 8, y + 3], [x + 8, y + 6]], GD[2])
}

function held(g, ctx) {
  _skin = ctx.skin[2]
  // ombreiras redondas douradas
  for (const [sh, big] of [[ctx.shL, 1], [ctx.shR, 0]]) {
    shEll(g, sh[0] + (big ? 0 : 1), sh[1] + 1, 4.6, 3.4, GD)
    hline(g, sh[0] - 3, sh[0] + 4, sh[1] + 3, GD[0])
    px(g, [[sh[0] + (big ? -1 : 1), sh[1]], [sh[0] + (big ? 1 : 3), sh[1] + 1]], GOLD_LT)
    px(g, [[sh[0] + (big ? 0 : 2), sh[1] + 2]], WH[3])
  }
  book(g, ctx.hL, ctx.pose.glow > 0.5)
  g.rect(ctx.hL[0], ctx.hL[1], ctx.hL[0] + 3, ctx.hL[1] + 2, ctx.skin[2])
  sword(g, ctx.hR, ctx.pose.ang)
}

// ---------- cenário ----------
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
      g.pset(x, y, mix(c, col, Math.min(0.6, (k * lv) / bands)))
    }
}
const JEWEL = ['#2c4fb0', '#8c1d3b', '#e0a830', '#2a8a6c', '#7a3ab0', '#d8602a']
function stained(g, x0, x1, ytop, ybot, glow, motif) {
  const r = (x1 - x0) / 2, cx = (x0 + x1) / 2
  for (let y = ytop; y <= ybot; y++)
    for (let x = x0; x <= x1; x++) {
      const dxm = x + 0.5 - cx
      const arch = ytop + (r - Math.sqrt(Math.max(0, r * r - dxm * dxm)))
      if (y < arch) continue
      const a = Math.floor((x + y) / 7), b = Math.floor((x - y + 300) / 7)
      const lead = (x + y) % 7 === 0 || (x - y + 300) % 7 === 0
      let c = lead ? hex('#14102a') : mix(hex(JEWEL[Math.abs(a * 5 + b * 3) % 6]), hex('#14102a'), 0.42)
      const edge = (x === x0 || x === x1 || Math.abs(y - arch) < 1.2) // moldura de pedra
      if (edge) c = hex('#6a6490')
      else if (glow > 0) c = mix(c, hex(lead ? '#ffe9a0' : '#fff6d0'), glow * (lead ? 0.7 : 0.45))
      g.pset(x, y, c)
    }
  if (motif) motif(g, cx, ytop, ybot, glow)
}
function cupMotif(g, cx, ytop, ybot, glow) {
  const c = glow > 0.4 ? hex('#ffffff') : hex('#ffe9a0'), d = glow > 0.4 ? hex('#ffe9a0') : hex('#c87a1c')
  const y = ytop + 6
  g.rect(cx - 6, y, cx + 6, y + 8, hex('#14102a'))
  g.rect(cx - 5, y + 1, cx + 5, y + 7, c); hline(g, cx - 5, cx + 4, y + 6, d)
  g.rect(cx + 5, y + 2, cx + 8, y + 3, c); g.rect(cx + 7, y + 2, cx + 8, y + 5, c); g.rect(cx + 5, y + 4, cx + 8, y + 5, c)
  hline(g, cx - 6, cx + 6, y + 8, hex('#14102a')); hline(g, cx - 4, cx + 4, y + 8, d)
  g.rect(cx - 4, y + 2, cx + 4, y + 3, hex('#3a1c10'))
}
function braceMotif(txt) {
  return (g, cx, ytop, ybot, glow) => {
    const y = ytop + 14
    g.rect(cx - 6, y - 1, cx + 7, y + 9, hex('#1c1638'))
    textC(g, cx, y, txt, glow > 0.4 ? hex('#ffffff') : hex('#ffe9a0'), 1)
  }
}

function column(g, x0, x1) {
  const w = x1 - x0
  const sh = [WH[3], WH[3], WH[2], WH[2], WH[2], WH[1], WH[1], WH[1], STEEL[0]]
  const st = ramp('#8c88b8')
  for (let x = x0; x < x1; x++) {
    const k = Math.min(sh.length - 1, Math.floor((x - x0) / w * sh.length))
    const c = [st[3], st[3], st[2], st[2], st[2], st[1], st[1], st[0], st[0]][k]
    g.rect(x, 6, x + 1, 56, c)
  }
  for (let y = 12; y < 56; y += 10) hline(g, x0, x1 - 1, y, st[0])
  // capitel e base
  shRect(g, x0 - 2, 2, x1 + 2, 7, ramp('#a8a4d0')); hline(g, x0 - 2, x1 + 1, 4, GD[2])
  shRect(g, x0 - 2, 55, x1 + 2, 59, ramp('#a8a4d0'))
}
function banner(g, x, y, w, h, label, col) {
  const c = ramp(col)
  g.rect(x - 1, y - 2, x + w + 1, y, GD[1]); hline(g, x - 1, x + w, y - 2, GD[3])
  g.rect(x, y, x + w, y + h, c[2]); vline(g, x, y, y + h - 1, c[3]); vline(g, x + w - 1, y, y + h - 1, c[1])
  g.poly([[x, y + h], [x + w, y + h], [x + w, y + h + 2], [x + w / 2, y + h + 5], [x, y + h + 2]], c[2])
  px(g, [[x + w - 1, y + h + 1]], c[1])
  hline(g, x + 1, x + w - 2, y + 2, GD[2])
  textC(g, x + w / 2, y + 5, label, hex('#fff0b0'), 1, c[0])
}

function sceneBg(g, t, st) {
  const ph = st.mode === 'action' ? st.t : t
  const i = st.mode === 'action' ? st.i : 0
  const glowC = st.mode === 'action' ? pose(st).glow : 0.07 * (1 - Math.cos(ph * TAU))
  // parede de pedra: blocos grandes
  const w = [hex('#17132a'), hex('#221d3c'), hex('#2a2448'), hex('#322b54')]
  for (let y = 0; y < 58; y++) {
    const row = Math.floor(y / 9), ry = y % 9, off = row % 2 ? 11 : 0
    for (let x = 0; x < 165; x++) {
      const bx = Math.floor((x + off) / 22), rx = (x + off) % 22
      let c = ((bx * 3 + row * 7) % 5) < 2 ? w[2] : w[1]
      if (ry === 0 || rx === 0) c = w[0]
      else if (ry === 1 || rx === 1) c = w[3]
      g.pset(x, y, c)
    }
  }
  // vitrais
  stained(g, 60, 104, 2, 52, glowC, cupMotif)
  stained(g, 26, 46, 14, 50, glowC * 0.5, braceMotif('@'))
  stained(g, 114, 134, 14, 50, st.mode === 'action' ? 0.5 * glowC + 0.5 * kf(i, [[0, 0], [12, 0], [14, 1], [17, 0.6], [19, 0]]) : glowC * 0.5, braceMotif('{}'))
  // colunas
  column(g, 8, 17)
  column(g, 148, 157)
  banner(g, 10, 14, 5, 18, '1', '#8e1c3c')
  banner(g, 150, 14, 5, 18, '@', '#2c4fb0')
  // brasões de padrões nas paredes laterais
  banner(g, 20, 12, 5, 12, 'S', '#2a8a6c')
  banner(g, 139, 12, 5, 12, 'F', '#7a3ab0')

  // chão: mármore xadrez + tapete vinho
  for (let y = 58; y < 78; y++) for (let x = 0; x < 165; x++) {
    const row = Math.floor((y - 58) / 7), cx = Math.floor((x + (row % 2) * 8) / 16)
    const lt = (row + cx) % 2 === 0
    const edge = (y - 58) % 7 === 0
    g.pset(x, y, edge ? hex('#1c1832') : lt ? hex('#5d5788') : hex('#463f6c'))
  }
  hline(g, 0, 164, 58, hex('#8a84b8'))
  // tapete
  g.rect(62, 58, 104, 78, hex('#6c1430')); g.rect(64, 58, 102, 78, WN[2])
  vline(g, 62, 58, 77, GD[2]); vline(g, 103, 58, 77, GD[1]); vline(g, 64, 58, 77, GD[1]); vline(g, 101, 58, 77, GD[1])
  for (let y = 60; y < 78; y += 6) { px(g, [[66, y], [98, y]], GD[2]); px(g, [[67, y + 1], [97, y + 1]], WN[3]) }

  // bancos (esq. e dir.)
  const wd = ramp('#6a4630')
  shRect(g, 0, 47, 46, 52, wd); shRect(g, 0, 56, 46, 59, wd)
  for (const x of [2, 20, 38]) vline(g, x, 52, 56, wd[0])
  shRect(g, 0, 61, 52, 66, wd); shRect(g, 0, 68, 52, 72, wd); vline(g, 4, 66, 69, wd[0]); vline(g, 30, 66, 69, wd[0]); vline(g, 49, 66, 69, wd[0])
  shRect(g, 142, 61, 165, 66, wd); shRect(g, 142, 68, 165, 72, wd); vline(g, 145, 66, 69, wd[0]); vline(g, 162, 66, 69, wd[0])
  shRect(g, 140, 49, 165, 54, wd)

  // púlpito com pergaminho
  const lp = ramp('#7a5030')
  shRect(g, 118, 56, 130, 70, lp); vline(g, 124, 58, 69, lp[0])
  g.poly([[114, 52], [134, 52], [136, 57], [112, 57]], lp[2]); hline(g, 114, 134, 52, lp[3]); hline(g, 112, 136, 57, lp[0])
  g.poly([[124, 61], [127, 62], [124, 66], [121, 62]], GD[2]); px(g, [[124, 62]], GD[3])
  // pergaminho aberto no púlpito
  const scrollFlash = st.mode === 'action' && i >= 14 && i <= 17
  g.rect(117, 49, 131, 52, scrollFlash ? hex('#fffbe0') : hex('#e9d8a8')); hline(g, 117, 130, 49, hex('#fff4d0'))
  g.rect(115, 48, 118, 53, hex('#cdb880')); g.rect(130, 48, 133, 53, hex('#cdb880'))
  px(g, [[119, 50], [120, 50], [122, 50], [125, 50], [126, 50], [128, 50]], hex('#8a6a3a'))

  // candelabros
  for (const cx of [54, 111]) {
    vline(g, cx, 48, 68, GD[1]); vline(g, cx - 1, 48, 68, GD[2]); shRect(g, cx - 4, 66, cx + 4, 70, GD)
    hline(g, cx - 5, cx + 5, 46, GD[2]); px(g, [[cx - 5, 45], [cx + 5, 45], [cx, 45]], GD[2])
    for (const dx of [-5, 0, 5]) {
      g.rect(cx + dx - 1, 41 + (dx === 0 ? 0 : 3), cx + dx + 1, 45 + (dx === 0 ? 0 : 1), hex('#f4efe0'))
      const f = Math.sin((ph * 3 + dx * 0.17 + cx * 0.1) * TAU)
      const fy = 41 + (dx === 0 ? 0 : 3)
      g.rect(cx + dx - 1, fy - 3 - (f > 0.2 ? 1 : 0), cx + dx + 1, fy, hex('#ffb83a'))
      g.pset(cx + dx, fy - 2 - (f > 0.2 ? 1 : 0), hex('#fff4b8')); g.pset(cx + dx, fy - 1, hex('#fff4b8'))
    }
    glowTint(g, cx, 44, 17, 15, hex('#ffb83a'), 0.35, 3)
  }
  // luz colorida do vitral no chão (faixas)
  glowTint(g, 82, 66, 30, 8, hex('#ffd878'), 0.18 + 0.2 * glowC, 3)

  // feixe estático fraco na janela da direita (idle) e poeira
  {
    for (let y = 50; y < 57; y++) for (let x = 112; x < 138; x++) if (((x - 112) + (y - 50) * 2) % 5 === 0 && P.bt(x, y) < 0.4) g.pset(x, y, hex('#d8d0a0'))
  }
}

// ---------- efeitos ----------
function fxBack(g, st) {
  const ph = st.mode === 'action' ? st.t : 0
  const i = st.i
  if (st.mode === 'idle' || i < 12 || i > 18) {
    // poeira dourada subindo no feixe da janela direita (loop)
    for (let k = 0; k < 6; k++) {
      const pp = (st.t * 1 + k / 6) % 1
      const x = 117 + k * 3 + Math.round(Math.sin((st.t * 2 + k * 0.4) * TAU) * 1.5), y = 50 - pp * 36
      g.pset(x, y, pp < 0.5 ? hex('#ffe9a0') : hex('#c8b070'))
    }
    if (st.mode === 'idle') return
  }
  // feixe vertical da janela direita até o púlpito (cai de cima para baixo)
  const head = kf(i, [[12, 14], [14, 51], [19, 51]])
  if (i >= 12 && i <= 18) {
    const fade = i >= 17 ? (i === 17 ? 0.6 : 0.3) : 1
    const grow = i === 12 ? 0.5 : 1
    for (let y = 14; y <= head; y++) {
      const k = (y - 14) / 37
      const hw = Math.round((6 + k * 3) * grow)
      for (let x = 124 - hw; x <= 124 + hw; x++) {
        const ed = Math.abs(x - 124) / hw
        const core = ed < 0.45
        if (!core && (ed > 0.9 ? P.bt(x, y) > 0.35 * fade : P.bt(x, y) > 0.75 * fade)) continue
        if (core && fade < 1 && P.bt(x, y) > fade) continue
        g.pset(x, y, core ? hex('#fff8d8') : ed < 0.8 ? hex('#ffe38a') : hex('#e8b84a'))
      }
    }
    // poça de luz no púlpito
    if (head >= 50) { g.ring(124, 52, 9, 1, hex('#fff4b8'), 0.9 * fade, 0.3); g.ring(124, 52, 13 + (i - 14) * 2, 1, hex('#ffd860'), 0.6 * fade, 0.3) }
  }
}

function fxFront(g, st) {
  if (st.mode !== 'action') return
  const i = st.i
  const tip = tipOf(st)
  // partículas sagradas subindo do herói (vapor da xícara vira luz)
  if (i >= 3 && i <= 11) {
    const r = P.rng(9)
    for (let k = 0; k < 16; k++) {
      const ph0 = r(), sp = 0.6 + r() * 0.5, ox = (r() - 0.5) * 22
      const a = ((i - 3) / 9 * sp + ph0) % 1
      const x = 82 + ox + Math.sin((a * 2 + ph0) * TAU * 0.7) * 3, y = 66 - a * 54
      g.pset(x, y, a < 0.5 ? hex('#ffe9a0') : hex('#fff8d8'))
      if (k % 4 === 0 && a < 0.7) { g.pset(x - 1, y, hex('#ffd860')); g.pset(x + 1, y, hex('#ffd860')); g.pset(x, y - 1, hex('#ffd860')); g.pset(x, y + 1, hex('#ffd860')) }
    }
  }
  // raios do vitral convergindo na ponta da espada
  if (i >= 8 && i <= 12) {
    const a = i === 8 ? 0.4 : 1
    const src = [[66, 10], [74, 6], [82, 4], [90, 6], [98, 10]]
    src.forEach(([sx, sy], k) => {
      const n = 26
      for (let s = 0; s <= n * a; s++) {
        const f = s / n
        const x = sx + (tip[0] - sx) * f, y = sy + (tip[1] - sy) * f
        if ((s + k + i) % 3 === 0) continue
        g.pset(x, y, f > 0.8 ? hex('#ffffff') : hex('#ffe9a0'))
      }
    })
    // brilho na ponta
    const gl = i >= 9 && i <= 11
    g.pset(tip[0], tip[1], hex('#ffffff'))
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.pset(tip[0] + dx, tip[1] + dy, hex('#fff4b8'))
    if (gl) for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-3, 0], [3, 0], [0, -3], [0, 3]]) g.pset(tip[0] + dx, tip[1] + dy, hex('#ffe38a'))
  }
  // clarão do vitral
  if (i === 10 || i === 11) {
    g.ring(82, 26, 19 + (i - 10) * 3, 1, hex('#ffffff'), 0.7, 1)
  }
  // lança de luz da espada ao púlpito (frames 13-15)
  if (i >= 13 && i <= 15) {
    const n = 40
    for (let s = 0; s < n; s++) {
      const f = s / n
      const x = tip[0] + (124 - tip[0]) * f, y = tip[1] + (51 - tip[1]) * f
      if ((s + i) % 2) g.pset(x, y, f < 0.4 ? hex('#ffffff') : hex('#ffe38a'))
    }
  }
  // pergaminho @Override: desenrola, tinta, selo
  if (i >= 14 && i <= 17) {
    const open = i === 14 ? 0.35 : i === 15 ? 0.8 : 1
    const W = Math.round(74 * open), H = 13
    const cx = 123, cy = 34
    const x0 = cx - (W >> 1), y0 = cy - (H >> 1)
    const out = i === 17
    g.rect(x0 - 1, y0 - 1, x0 + W + 1, y0 + H + 1, hex('#3a2410'))
    g.rect(x0, y0, x0 + W, y0 + H, hex('#f0e0b0')); hline(g, x0, x0 + W - 1, y0, hex('#fff8d8')); hline(g, x0, x0 + W - 1, y0 + H - 1, hex('#c8a870'))
    g.rect(x0 - 3, y0 - 2, x0 + 1, y0 + H + 2, hex('#d8b870')); g.rect(x0 + W - 1, y0 - 2, x0 + W + 3, y0 + H + 2, hex('#c8a060'))
    hline(g, x0 - 3, x0, y0 - 2, hex('#fff0c0')); hline(g, x0 + W - 1, x0 + W + 2, y0 - 2, hex('#e8d098'))
    if (open >= 1 || i === 15) {
      const msg = '@OVERRIDE'
      const n = i === 15 ? 4 : msg.length
      const ink = i >= 16 ? hex('#5a1228') : hex('#8e1c3c')
      textC(g, cx - 8, y0 + 3, msg.slice(0, n), ink, 1)
    }
    // selo caindo
    if (i >= 16) {
      const sy = i === 16 ? y0 - 6 : y0 + 7
      const sx = x0 + W - 9
      g.rect(sx - 4, sy - 4, sx + 5, sy + 5, hex('#8e1c3c')); g.rect(sx - 3, sy - 5, sx + 4, sy + 6, hex('#8e1c3c')); g.rect(sx - 5, sy - 3, sx + 6, sy + 4, hex('#8e1c3c'))
      g.rect(sx - 3, sy - 3, sx + 4, sy + 4, hex('#c42a50')); hline(g, sx - 3, sx + 2, sy - 3, hex('#e85a78'))
      g.rect(sx - 2, sy - 1, sx + 2, sy + 2, hex('#ffe9a0')); px(g, [[sx + 2, sy], [sx + 3, sy]], hex('#ffe9a0')); hline(g, sx - 2, sx + 1, sy - 2, hex('#ffffff'))
      if (i === 17) {
        g.ring(sx, sy, 9, 1, hex('#fff4b8'), 0.9, 0.7)
        for (let k = 0; k < 8; k++) { const an = k / 8 * TAU; g.pset(sx + Math.cos(an) * 12, sy + Math.sin(an) * 9, hex('#ffffff')) }
      }
    }
  }
  // fagulhas douradas no impacto do feixe
  if (i >= 14 && i <= 18) {
    const r = P.rng(5)
    for (let k = 0; k < 14; k++) {
      const an = -Math.PI * (0.1 + 0.8 * r()), v = 1 + r() * 2.2, a = i - 14 + 0.5
      g.pset(124 + Math.cos(an) * v * a * 2, 51 + Math.sin(an) * v * a * 1.7 + 0.2 * a * a, a < 2 ? hex('#ffffff') : hex('#ffd860'))
    }
  }
}

module.exports = {
  id: 'java', name: 'Enterprise Paladin', lang: 'Java', langs: [], color: '#b07219', accent: '#f0a830',
  sceneName: 'Catedral dos Vitrais', action: 'Ergue a espada ao vitral e a luz sagrada carimba o @Override no pergaminho',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    L.hero(g, cx, fy, { pal, torso, under, hat, held, sleeve: '#d8d3e8' }, p)
  },
}
