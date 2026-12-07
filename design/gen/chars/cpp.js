// Memory Warlord (C++ / C) — Cemitério da Lua Sangrenta
// Ação: malloc() — o orbe da heap voa até a cova e um esqueleto brota; depois free() — ele vira poeira e volta pra mão (sem leak).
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
const seg = (t, a, b) => P.clamp((t - a) / (b - a))

const pal = { skin: '#b9a9cc', cloth: '#3f1f60', trim: '#f34b7d', pants: '#2a1640', boots: '#1b0d28', eye: hex('#f34b7d') }
const HD = ramp('#5b2c8c'), TUN = ramp('#44226a'), BONE = ramp('#e8dcc2'), PINK = ramp('#f34b7d'), GRN = ramp('#6adf55')
const GX = 122, GY = 66 // cova

function pose(st) {
  const i = st.i
  if (st.mode === 'idle') {
    const up = i >= 4 && i <= 8 ? -1 : 0
    return { dy: up, lArm: [-3, 8], rArm: [3, 8 + (up ? -1 : 0)], eyes: i === 8 ? 'blink' : 'open', ph: i / 12, orb: 1, glow: 0, nul: 0 }
  }
  const lx = kf(i, [[0, -3], [2, -3], [4, -5], [6, -5], [13, -5], [14, -3], [16, -3], [18, -3], [19, -3]])
  const ly = kf(i, [[0, 8], [2, 9], [5, -13], [8, -16], [12, -16], [14, -3], [16, -2], [18, 7], [19, 8]])
  const rx = kf(i, [[0, 3], [3, 3], [5, 10], [6, 10], [12, 10], [14, 7], [16, 7], [18, 4], [19, 3]])
  const ry = kf(i, [[0, 8], [3, 6], [5, -5], [6, -6], [12, -6], [14, 0], [16, 0], [18, 6], [19, 8]])
  const lean = kf(i, [[0, 0], [5, 0], [7, 1], [12, 1], [14, -1], [16, -1], [18, 0], [19, 0]])
  const dy = kf(i, [[0, 0], [2, 1], [3, 0], [5, -1], [12, -1], [14, 1], [16, 1], [17, 0], [19, 0]])
  return {
    dy: Math.round(dy), lean: Math.round(lean), lArm: [Math.round(lx), Math.round(ly)], rArm: [Math.round(rx), Math.round(ry)],
    stance: (i >= 14 && i <= 16) ? 1 : 0,
    eyes: (i >= 6 && i <= 16) ? 'wide' : 'open', ph: st.t,
    orb: (i <= 4 || i >= 18) ? 1 : (i >= 16 ? 0.5 : 0), glow: kf(i, [[0, 0], [5, 0.2], [8, 1], [13, 1], [15, 0.3], [19, 0]]),
    nul: i >= 17 && i <= 18 ? 1 : 0,
  }
}
function staffTip(st) {
  const p = pose(st)
  const sx = 82 - 7 + (p.lean || 0) + p.lArm[0] + 1
  return [sx, 70 - 18 + (p.dy || 0) + p.lArm[1] - 25]
}
function handR(st) {
  const p = pose(st)
  return [82 + 6 + (p.lean || 0) + p.rArm[0] + 1, 70 - 18 + (p.dy || 0) + p.rArm[1] + 1]
}

// ---------- herói ----------
function asterisk(g, x, y, r, big) {
  const c1 = r, c2 = big ? hex('#ffffff') : hex('#ffd0e0')
  const n = big ? 4 : 3
  for (let d = 1; d <= n; d++) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.pset(x + dx * d, y + dy * d, d < n ? c2 : c1)
    if (d < n) for (const [dx, dy] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) g.pset(x + dx * d, y + dy * d, d === 1 ? c2 : c1)
  }
  g.pset(x, y, hex('#ffffff'))
}

function hat(g, hx, hy, ctx) {
  const ph = ctx.pose.ph
  // capuz: cone alto curvado + abas até os ombros
  g.poly([[hx - 2, hy + 13], [hx - 2, hy + 3], [hx + 1, hy - 2], [hx + 5, hy - 6], [hx + 9, hy - 8], [hx + 12, hy - 6], [hx + 12, hy - 3], [hx + 11, hy - 1], [hx + 14, hy + 3], [hx + 14, hy + 13]], HD[2])
  // luz/sombra do tecido
  vline(g, hx - 2, hy + 3, hy + 12, HD[3]); vline(g, hx - 1, hy + 1, hy + 4, HD[3]); vline(g, hx + 1, hy - 1, hy, HD[3]); hline(g, hx + 2, hx + 7, hy - 4, HD[3])
  vline(g, hx + 14, hy + 3, hy + 12, HD[0]); vline(g, hx + 13, hy + 2, hy + 12, HD[1]); hline(g, hx + 9, hx + 13, hy - 2, HD[1]); px(g, [[hx + 12, hy - 5], [hx + 11, hy - 6]], HD[1])
  // ponta do capuz com mechinha rosa
  px(g, [[hx + 12, hy - 7], [hx + 13, hy - 7], [hx + 13, hy - 8]], PINK[2])
  // abertura do rosto (sombra profunda) com borda rosa
  g.rect(hx + 1, hy + 3, hx + 11, hy + 13, hex('#120818'))
  g.rect(hx, hy + 5, hx + 12, hy + 12, hex('#120818'))
  hline(g, hx + 1, hx + 10, hy + 2, PINK[1]); hline(g, hx + 2, hx + 9, hy + 3, HD[0])
  vline(g, hx, hy + 4, hy + 11, PINK[1]); vline(g, hx + 11, hy + 4, hy + 11, PINK[0])
  // olhos brilhantes
  const e = ctx.pose.eyes, ey = hy + 6
  const eyeC = e === 'wide' ? hex('#ffe0f0') : PINK[3], eyeG = PINK[2]
  if (e === 'blink') { hline(g, hx + 2, hx + 4, ey + 1, eyeG); hline(g, hx + 7, hx + 9, ey + 1, eyeG) }
  else {
    g.rect(hx + 2, ey, hx + 5, ey + 2, eyeG); g.rect(hx + 7, ey, hx + 10, ey + 2, eyeG)
    g.rect(hx + 3, ey, hx + 4, ey + 2, eyeC); g.rect(hx + 8, ey, hx + 9, ey + 2, eyeC)
    if (e === 'wide') { px(g, [[hx + 2, ey - 1], [hx + 9, ey - 1], [hx + 10, ey - 2], [hx + 1, ey - 2]], PINK[1]) }
  }
  // sorriso de caveira
  hline(g, hx + 3, hx + 8, hy + 10, BONE[1])
  for (let k = 0; k < 6; k += 2) px(g, [[hx + 3 + k, hy + 10], [hx + 3 + k, hy + 11]], BONE[3])
  hline(g, hx + 3, hx + 8, hy + 12, hex('#120818'))
}

function torso(g, ctx, b) {
  const { tx0, tx1, ty0, ty1 } = b
  const x = ctx.cx + ctx.lean
  // costelas de osso por cima da túnica
  vline(g, x, ty0 + 2, ty0 + 9, BONE[2])
  for (let k = 0; k < 4; k++) {
    const y = ty0 + 3 + k * 2, w = 4 - (k === 3 ? 1 : 0)
    hline(g, x - w, x - 1, y, BONE[k === 0 ? 3 : 2]); hline(g, x + 1, x + w, y, BONE[1])
  }
  // faixa rosa nas bordas da túnica
  vline(g, tx0, ty0 + 1, ty1 - 1, PINK[1]); vline(g, tx1 - 1, ty0 + 1, ty1 - 1, PINK[0])
  // cinto com fivela de caveira
  hline(g, tx0, tx1 - 1, ty1 - 3, hex('#1a0c24')); hline(g, tx0, tx1 - 1, ty1 - 2, hex('#2a1238'))
  g.rect(x - 1, ty1 - 4, x + 2, ty1, BONE[2]); px(g, [[x - 1, ty1 - 3], [x + 1, ty1 - 3]], hex('#120818')); px(g, [[x - 1, ty1 - 4]], BONE[3])
}

function under(g, ctx) {
  // capa esfarrapada atrás, bainha em dentes rosa por dentro
  const cx = ctx.cx + ctx.lean, y0 = ctx.fy - 20 + ctx.dy
  const cl = ramp('#2e1546')
  for (let y = y0; y < ctx.fy - 1; y++) {
    const k = (y - y0) / (ctx.fy - 1 - y0)
    const hw = Math.round(8 + k * 4)
    const sway = Math.round(Math.sin(ctx.pose.ph * TAU) * k * 0.8)
    g.rect(cx - hw + sway, y, cx + hw + sway, y + 1, cl[2])
    g.pset(cx - hw + sway, y, cl[3]); g.pset(cx + hw - 1 + sway, y, cl[0]); g.pset(cx + hw - 2 + sway, y, cl[1])
  }
  // dentes da bainha (rasgos)
  const yb = ctx.fy - 1
  for (let k = -12; k <= 11; k += 3) {
    const sway = Math.round(Math.sin(ctx.pose.ph * TAU) * 0.8)
    const hh = (k % 2 === 0) ? 1 : 0
    g.rect(cx + k + sway, yb - 1, cx + k + 3 + sway, yb + 1 + hh, cl[2])
    px(g, [[cx + k + 1 + sway, yb + 1 + hh]], PINK[1])
  }
  hline(g, cx - 11, cx + 10, ctx.fy - 3, PINK[1])
}

function pauldrons(g, ctx) {
  for (const [sh, side] of [[ctx.shL, -1], [ctx.shR, 1]]) {
    const sx = sh[0] + (side < 0 ? 0 : 1), sy = sh[1]
    // espinhos
    for (const [dx, hgt, w] of [[-2, 6, 1], [1, 8, 1], [4, 5, 1]]) {
      const x = sx + side * dx - (side < 0 ? 0 : 0)
      g.poly([[x - 1, sy - 1], [x + 1, sy - 1], [x + side * 1, sy - hgt]], BONE[2])
      px(g, [[x - 1 + (side < 0 ? 0 : 1), sy - 2]], BONE[3]); px(g, [[x + (side < 0 ? 1 : 0), sy - 2]], BONE[0])
    }
    shEll(g, sx, sy + 1, 4.8, 3.4, ramp('#3a2050'))
    hline(g, sx - 3, sx + 4, sy + 3, hex('#120818'))
    px(g, [[sx - 2, sy], [sx - 1, sy - 1]], PINK[2]); px(g, [[sx + 2, sy + 1]], PINK[1])
    g.pset(sx, sy + 1, PINK[3])
  }
}

function held(g, ctx) {
  pauldrons(g, ctx)
  const p = ctx.pose, ph = p.ph
  // cajado do ponteiro (mão esquerda do herói)
  const hl = ctx.hL, sx = hl[0] + 1, top = hl[1] - 22
  const wood = ramp('#4a2a38')
  g.rect(sx, top, sx + 2, hl[1] + 13, wood[2]); vline(g, sx, top, hl[1] + 12, wood[3]); vline(g, sx + 1, top, hl[1] + 12, wood[1])
  hline(g, sx - 1, sx + 2, hl[1] + 4, BONE[2]); hline(g, sx - 1, sx + 2, hl[1] - 4, BONE[2]) // anéis de osso
  // garra de osso segurando o ponteiro
  g.poly([[sx - 3, top - 4], [sx - 1, top + 1], [sx, top - 1]], BONE[2]); g.poly([[sx + 4, top - 4], [sx + 2, top + 1], [sx + 1, top - 1]], BONE[1])
  g.rect(sx - 1, top, sx + 3, top + 2, BONE[2]); px(g, [[sx - 1, top]], BONE[3])
  const pulse = 0.5 + 0.5 * Math.sin(ph * TAU)
  const big = p.glow > 0.5 || pulse > 0.8
  asterisk(g, sx + 1, top - 5, PINK[2], big)
  if (p.glow > 0.5) { g.pset(sx + 1, top - 10, PINK[3]); g.pset(sx - 3, top - 5, PINK[3]) }
  g.rect(hl[0], hl[1], hl[0] + 3, hl[1] + 2, ctx.skin[2])
  // orbe da heap na mão direita
  if (p.orb) {
    const hr = ctx.hR
    const ox = hr[0] + 1, oy = hr[1] - 5 - (p.orb < 1 ? 0 : Math.round(Math.sin(ph * TAU * 2) * 0.5))
    const r = p.orb < 1 ? 2.2 : 3.4
    shEll(g, ox, oy, r, r, GRN)
    px(g, [[ox - 1, oy - 1]], hex('#d8ffd0'))
    if (p.orb >= 1) px(g, [[ox, oy + 5]], hex('#7dff6a'))
  }
  g.rect(ctx.hR[0], ctx.hR[1], ctx.hR[0] + 3, ctx.hR[1] + 2, ctx.skin[2])
}

// ---------- esqueleto (desenhado em buffer próprio, com contorno e corte no solo) ----------
function skeleton(g, bx, by, o) {
  const sb = new P.Buf(44, 40)
  sb.ox = bx - 22; sb.oy = by - 36
  const B = BONE, eye = hex('#7dff6a')
  const off = o.off || {}
  const O = (n) => off[n] || [0, 0]
  const arms = o.arms || 0 // 0 baixo, 1 erguidos
  const rise = o.rise || 0 // px afundado
  const by2 = by + rise
  // pernas
  let [dx, dy] = O('legL')
  g.pset && 0
  sb.rect(bx - 4 + dx, by2 - 8 + dy, bx - 1 + dx, by2 + dy, B[2]); sb.rect(bx - 5 + dx, by2 - 1 + dy, bx - 1 + dx, by2 + dy, B[1]); sb.pset(bx - 4 + dx, by2 - 8 + dy, B[3]); sb.pset(bx - 3 + dx, by2 - 4 + dy, B[0])
  ;[dx, dy] = O('legR')
  sb.rect(bx + 1 + dx, by2 - 8 + dy, bx + 4 + dx, by2 + dy, B[2]); sb.rect(bx + 1 + dx, by2 - 1 + dy, bx + 5 + dx, by2 + dy, B[1]); sb.pset(bx + 1 + dx, by2 - 8 + dy, B[3]); sb.pset(bx + 3 + dx, by2 - 4 + dy, B[0])
  // pelve
  ;[dx, dy] = O('pelvis')
  sb.rect(bx - 4 + dx, by2 - 10 + dy, bx + 4 + dx, by2 - 7 + dy, B[2]); hline(sb, bx - 3 + dx, bx + 3 + dx, by2 - 7 + dy, B[0]); px(sb, [[bx + dx, by2 - 8 + dy]], B[0])
  // tórax: coluna + costelas
  ;[dx, dy] = O('ribs')
  vline(sb, bx + dx, by2 - 18 + dy, by2 - 10 + dy, B[1])
  for (let k = 0; k < 4; k++) {
    const y = by2 - 17 + dy + k * 2, w = 4 - (k === 3 ? 1 : 0)
    hline(sb, bx - w + dx, bx + w + dx, y, k === 0 ? B[3] : B[2]); px(sb, [[bx - w + dx, y + 1], [bx + w + dx, y + 1]], B[1])
  }
  // braços
  ;[dx, dy] = O('armL')
  if (arms) { thick(sb, bx - 4 + dx, by2 - 17 + dy, bx - 7 + dx, by2 - 25 + dy, B[2], 1); px(sb, [[bx - 8 + dx, by2 - 26 + dy], [bx - 7 + dx, by2 - 26 + dy]], B[3]) }
  else { thick(sb, bx - 5 + dx, by2 - 16 + dy, bx - 6 + dx, by2 - 8 + dy, B[2], 1); px(sb, [[bx - 6 + dx, by2 - 7 + dy], [bx - 5 + dx, by2 - 7 + dy]], B[3]) }
  ;[dx, dy] = O('armR')
  if (arms) { thick(sb, bx + 4 + dx, by2 - 17 + dy, bx + 7 + dx, by2 - 25 + dy, B[1], 1); px(sb, [[bx + 8 + dx, by2 - 26 + dy], [bx + 7 + dx, by2 - 26 + dy]], B[2]) }
  else { thick(sb, bx + 5 + dx, by2 - 16 + dy, bx + 6 + dx, by2 - 8 + dy, B[1], 1); px(sb, [[bx + 6 + dx, by2 - 7 + dy], [bx + 5 + dx, by2 - 7 + dy]], B[2]) }
  // crânio
  ;[dx, dy] = O('skull')
  const sy = by2 - 22 + dy + (arms ? 0 : 0)
  shEll(sb, bx + dx, sy, 4.2, 3.6, B)
  sb.rect(bx - 3 + dx, sy + 3, bx + 3 + dx, sy + 5, B[2]); hline(sb, bx - 3 + dx, bx + 2 + dx, sy + 5, B[1])
  for (let k = 0; k < 5; k += 2) px(sb, [[bx - 2 + dx + k, sy + 4]], B[0])
  sb.rect(bx - 3 + dx, sy - 1, bx - 1 + dx, sy + 2, hex('#160a20')); sb.rect(bx + 1 + dx, sy - 1, bx + 3 + dx, sy + 2, hex('#160a20'))
  if (!o.dead) { px(sb, [[bx - 2 + dx, sy], [bx + 2 + dx, sy]], eye) }
  px(sb, [[bx + dx, sy + 1]], B[0])
  const out = P.outline(sb, hex('#120818'), { corners: false })
  // composita cortando abaixo da borda da cova
  for (let j = 0; j < out.h; j++)
    for (let i = 0; i < out.w; i++) {
      const c = out.px[j * out.w + i]
      if (!(c >>> 24)) continue
      const wx = sb.ox - 1 + i, wy = sb.oy - 1 + j
      if (wy > GY) continue
      g.pset(wx, wy, c)
    }
}

// esqueleto: estado por quadro
function skelState(i) {
  if (i < 7) return null
  if (i <= 11) { // brota: 24px -> 0
    const r = ease(P.clamp((i - 7) / 4))
    return { rise: Math.round((1 - r) * 26), arms: 0 }
  }
  if (i <= 13) return { rise: 0, arms: i >= 12 ? 1 : 0 }
  if (i === 14) return { rise: 0, arms: 1, off: { skull: [0, 1], armL: [-1, 1], armR: [1, 1] } }
  if (i === 15) return { rise: 0, arms: 0, off: { skull: [-2, 5], ribs: [0, 3], armL: [-3, 5], armR: [3, 4], pelvis: [0, 1], legL: [-1, 0], legR: [1, 0] }, dead: 1 }
  if (i === 16) return { rise: 0, arms: 0, off: { skull: [-4, 9], ribs: [2, 7], armL: [-6, 8], armR: [6, 7], pelvis: [1, 4], legL: [-3, 2], legR: [3, 3] }, dead: 1, dust: 1 }
  if (i === 17) return { rise: 0, arms: 0, off: { skull: [-4, 13], ribs: [2, 12], armL: [-7, 14], armR: [7, 12], pelvis: [2, 9], legL: [-4, 7], legR: [4, 8] }, dead: 1, dust: 2, tiny: 1 }
  return null
}

// ---------- cenário ----------
function bat(g, x, y, fl) {
  const c = hex('#0a0412')
  px(g, [[x, y], [x, y + 1]], c)
  if (fl) px(g, [[x - 1, y - 1], [x - 2, y - 2], [x - 3, y - 2], [x - 3, y - 1], [x + 1, y - 1], [x + 2, y - 2], [x + 3, y - 2], [x + 3, y - 1]], c)
  else px(g, [[x - 1, y], [x - 2, y + 1], [x - 3, y + 1], [x - 3, y], [x + 1, y], [x + 2, y + 1], [x + 3, y + 1], [x + 3, y]], c)
}

function tomb(g, x, y, w, h, label, kind) {
  const s = ramp('#6a5a82')
  if (kind === 'cross') {
    g.rect(x + 3, y, x + 6, y + h, s[2]); g.rect(x, y + 5, x + 9, y + 8, s[2]); vline(g, x + 3, y, y + h - 1, s[3]); hline(g, x, x + 8, y + 5, s[3]); vline(g, x + 5, y + 8, y + h - 1, s[1])
    return
  }
  // lápide arredondada
  g.rect(x, y + 3, x + w, y + h, s[2]); g.rect(x + 1, y + 1, x + w - 1, y + 3, s[2]); g.rect(x + 2, y, x + w - 2, y + 1, s[2])
  vline(g, x, y + 3, y + h - 1, s[3]); hline(g, x + 2, x + w - 3, y, s[3]); vline(g, x + w - 1, y + 2, y + h - 1, s[1]); vline(g, x + w - 2, y + 2, y + h - 1, s[1])
  hline(g, x - 1, x + w, y + h, s[0]); hline(g, x - 1, x + w, y + h - 1, s[1])
  if (label) textC(g, x + w / 2, y + 4, label, hex('#1c1030'), 1)
  if (label) textC(g, x + w / 2 - 0, y + 3, label, hex('#a898c0'), 1)
}

function sceneBg(g, t, st) {
  const ph = st.mode === 'action' ? st.t : t
  const i = st.i
  L.skyBands(g, 0, 58, [hex('#0f0719'), hex('#1b0b2c'), hex('#2c1040'), hex('#46163f'), hex('#6a1c3c')])
  const rng = P.rng(23)
  L.stars(g, rng, 38, 30, [hex('#8a6ab0'), hex('#ffffff')], ph, 1)
  // lua sangrenta com halo em anéis
  const mx = 124, my = 18
  g.ring(mx, my, 17, 3, hex('#3a1238'), 0.55, 1)
  g.ring(mx, my, 14, 3, hex('#5a1a3c'), 0.7, 1)
  shEll(g, mx, my, 12, 12, ramp('#c42a4a'))
  g.ring(mx, my, 11.5, 1, hex('#e8506a'), 0.5, 1)
  px(g, [[mx - 6, my - 4], [mx - 5, my - 4], [mx + 3, my + 4], [mx + 4, my + 4], [mx + 4, my + 5], [mx - 3, my + 7], [mx - 4, my + 7], [mx + 5, my - 6]], hex('#8e1c38'))
  px(g, [[mx - 7, my - 3], [mx - 8, my]], hex('#ff8aa0'))
  // nuvens finas cruzando a lua (loop)
  const cs = Math.round(ph * 24) % 24
  for (const [cy, cw, off] of [[11, 22, 0], [24, 18, 12]]) {
    const x0 = ((off + cs * 1 + 200) % 60) + 100 - 20
    hline(g, x0, x0 + cw, cy, hex('#2a0e34')); hline(g, x0 + 3, x0 + cw - 4, cy + 1, hex('#3a1244'))
  }
  // colinas distantes
  const hl = hex('#1a0c28'), hl2 = hex('#240f34')
  for (let x = 0; x < 165; x++) {
    const y1 = 46 + Math.round(Math.sin(x * 0.045) * 3 + Math.sin(x * 0.11 + 1) * 1.5)
    g.rect(x, y1, x + 1, 58, hl2)
    const y2 = 51 + Math.round(Math.sin(x * 0.07 + 2) * 2)
    g.rect(x, y2, x + 1, 58, hl)
  }
  // árvore morta (esquerda)
  const tr = hex('#0c0614')
  g.rect(24, 28, 28, 58, tr); g.rect(23, 50, 30, 58, tr)
  for (const [x0, y0, x1, y1, w] of [[26, 34, 14, 22, 2], [26, 40, 38, 30, 2], [14, 22, 8, 20, 1], [14, 22, 12, 14, 1], [38, 30, 44, 28, 1], [38, 30, 40, 22, 1], [26, 30, 22, 16, 2], [22, 16, 20, 10, 1], [22, 16, 28, 12, 1]]) thick(g, x0, y0, x1, y1, tr, w)
  // corvo no galho
  px(g, [[40, 29], [41, 28], [42, 28], [43, 29], [41, 29], [42, 29]], hex('#05020a')); px(g, [[44, 29]], hex('#c86a1c'))
  // cerca de ferro atrás
  const fe = hex('#150a20'), fe2 = hex('#2a1640')
  hline(g, 0, 164, 53, fe); hline(g, 0, 164, 57, fe)
  for (let x = 2; x < 165; x += 5) { vline(g, x, 47, 58, fe); px(g, [[x, 46], [x - 1, 48], [x + 1, 48]], fe); px(g, [[x - 1, 48]], fe2) }
  for (let x = 2; x < 165; x += 15) { px(g, [[x, 46]], fe2) }
  // chão: terra com grama
  for (let y = 58; y < 78; y++) for (let x = 0; x < 165; x++) {
    const row = Math.floor((y - 58) / 5), band = (row + ((x + row * 7) >> 4)) % 3
    g.pset(x, y, y === 58 ? hex('#4a2a5a') : band === 0 ? hex('#2a1838') : band === 1 ? hex('#231430') : hex('#1c0f28'))
  }
  for (let x = 1; x < 165; x += 7) { const h = 1 + ((x * 3) % 3); vline(g, x, 58 - h, 57, hex('#2a4a38')); px(g, [[x + 1, 58 - h + 1]], hex('#1c3a2c')) }
  // lápides
  tomb(g, 6, 44, 24, 14, 'SEGV')
  tomb(g, 40, 48, 17, 11, 'RIP')
  tomb(g, 102, 44, 0, 14, null, 'cross')
  tomb(g, 142, 45, 17, 14, '*P')
  tomb(g, 56, 56, 0, 0, null, null)
  // cruz de madeira na cova
  const wd = ramp('#6a4630')
  g.rect(GX - 1, 48, GX + 1, 62, wd[2]); g.rect(GX - 5, 52, GX + 5, 54, wd[2]); vline(g, GX - 1, 48, 61, wd[3]); hline(g, GX - 5, GX + 4, 52, wd[3]); vline(g, GX + 4, 53, 53, wd[1])
  // monte e cova (metade de trás)
  const dirt = ramp('#4a2c44')
  ell(g, GX, GY - 1, 14, 5.5, dirt[2]); ell(g, GX, GY, 11, 4, dirt[0])
  hline(g, GX - 11, GX - 5, GY - 5, dirt[3]); hline(g, GX - 13, GX - 8, GY - 4, dirt[3])
  // poças de memória vazada decoram o canto (sem leak: só estética)
  // névoa baixa em faixas pontilhadas, loop perfeito (período 8 px)
  const sh = Math.floor(ph * 8) % 8
  for (const [fy, per, c] of [[59, 8, hex('#6a3a78')], [62, 8, hex('#4a2a5a')], [66, 8, hex('#4a2a5a')], [72, 8, hex('#6a3a78')]]) {
    for (let x = 0; x < 165; x++) {
      const m = (x + sh * (fy % 2 ? 1 : -1) + 800 + fy * 3) % per
      if (m < 3 && !(x > GX - 12 && x < GX + 12 && fy > 62 && fy < 70)) g.pset(x, fy, c)
      if (m === 3 && fy !== 66) g.pset(x, fy + 1, c)
    }
  }
  // morcegos
  const bx1 = (Math.round(ph * 175) + 20) % 175 - 5, by1 = 30 + Math.round(Math.sin(ph * TAU * 2) * 4)
  bat(g, bx1, by1, Math.sin(ph * TAU * 6) > 0)
  const bx2 = (175 - Math.round(ph * 175) + 90) % 175 - 5, by2 = 18 + Math.round(Math.sin(ph * TAU * 3) * 3)
  bat(g, bx2, by2, Math.sin(ph * TAU * 6 + 1) > 0)
  lip(g)
}

function lip(g) {
  const dirt = ramp('#4a2c44')
  // borda da frente da cova (por cima do esqueleto)
  for (let x = GX - 13; x <= GX + 13; x++) {
    const dx = (x - GX) / 13.5
    const y = Math.round(GY + Math.sqrt(Math.max(0, 1 - dx * dx)) * 4.4)
    const top = Math.round(GY + 1 + Math.sqrt(Math.max(0, 1 - (dx * 1.15) * (dx * 1.15))) * 2.2)
    for (let yy = top; yy <= y + 1; yy++) g.pset(x, yy, yy === top ? dirt[3] : yy === y + 1 ? dirt[0] : dirt[2])
  }
  px(g, [[GX - 6, GY + 4], [GX + 3, GY + 5], [GX + 8, GY + 3]], dirt[1])
}

// ---------- efeitos ----------
function dotted(g, x0, y0, x1, y1, c, phase, n) {
  const N = n || 30
  for (let s = 0; s <= N; s++) { if ((s + phase) % 3 === 2) continue; const f = s / N; g.pset(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, c) }
}
function fxBack(g, st) {
  if (st.mode !== 'action') return
  const i = st.i
  const tip = staffTip(st)
  // brilho verde na cova
  if (i >= 5 && i <= 17) {
    const a = i <= 7 ? (i - 4) / 3 : i >= 15 ? (18 - i) / 3 : 1
    g.ring(GX, GY, 10 + Math.sin(i) * 1, 1, hex('#7dff6a'), 0.8 * a, 0.36)
    g.ring(GX, GY, 5, 1, hex('#d8ffd0'), 0.6 * a, 0.36)
    // coluna de luz fraca
    for (let k = 0; k < 4; k++) { const x = GX - 6 + k * 4, h = Math.round(10 * a); for (let y = 0; y < h; y++) if ((y + k + i) % 2 === 0) g.pset(x, GY - 4 - y, k % 2 ? hex('#3aa84a') : hex('#7dff6a')) }
  }
  // esqueleto
  const ss = skelState(i)
  if (ss) skeleton(g, GX, GY, ss)
  // ponteiro: linha pontilhada do asterisco até a cabeça do esqueleto
  if (i >= 8 && i <= 14) {
    const hy = 66 - 22 - (i <= 11 ? Math.round((1 - ease(P.clamp((i - 7) / 4))) * 26) : 0)
    const bro = i >= 14
    dotted(g, tip[0] + 3, tip[1], GX - 4, hy - 4, bro ? hex('#8a3a60') : PINK[3], i, 34)
    px(g, [[GX - 5, hy - 5], [GX - 6, hy - 5], [GX - 5, hy - 6], [GX - 4, hy - 3]], bro ? hex('#8a3a60') : PINK[3])
  }
}

function fxFront(g, st) {
  if (st.mode !== 'action') return
  const i = st.i
  lip(g)
  const hr = handR(st)
  const r = P.rng(77)
  // fissuras no chão
  if (i >= 5 && i <= 8) {
    const c = hex('#0a0412')
    const n = i - 4
    thick(g, GX - 12, GY + 3, GX - 12 - n * 3, GY + 5, c, 1); thick(g, GX + 12, GY + 3, GX + 12 + n * 3, GY + 6, c, 1)
    thick(g, GX - 6, GY + 6, GX - 9 - n, GY + 9, c, 1); thick(g, GX + 7, GY + 6, GX + 9 + n, GY + 8, c, 1)
  }
  // orbe voando da mão até a cova (arco)
  if (i >= 5 && i <= 7) {
    const f = (i - 4.2) / 3
    const x = hr[0] + (GX - hr[0]) * f, y = hr[1] - 5 + (GY - hr[1] + 5) * f - Math.sin(f * Math.PI) * 14
    L.shEll(g, x, y, 2.6, 2.6, GRN); g.pset(x - 1, y - 1, hex('#d8ffd0'))
    for (let k = 1; k <= 3; k++) g.pset(x - (GX - hr[0]) * 0.09 * k, y + 1.2 * k - Math.sin((f - 0.09 * k) * Math.PI) * 0, k < 3 ? hex('#7dff6a') : hex('#3aa84a'))
  }
  // terra voando da cova
  if (i >= 6 && i <= 12) {
    const a = i - 6
    for (let k = 0; k < 14; k++) {
      const an = -Math.PI * (0.15 + 0.7 * r()), v = 1.2 + r() * 2.4
      const x = GX + Math.cos(an) * v * a * 1.4 + (r() - 0.5) * 6, y = GY + Math.sin(an) * v * a + 0.34 * a * a
      if (y > GY + 3) continue
      const c = r() > 0.5 ? hex('#5a3a52') : hex('#3a2236')
      g.pset(x, y, c); if (k % 3 === 0) g.pset(x + 1, y, c)
    }
  }
  // bits 0/1 subindo da cova (alocação) em verde
  if (i >= 7 && i <= 12) {
    for (let k = 0; k < 5; k++) {
      const a = P.clamp((i - 7 + k * 0.25) / 6)
      const x = GX - 12 + k * 6, y = GY - 20 - a * 18 + (k % 2) * 4
      if (a < 0.95 && a > 0.05) L.FONT.draw(g, x, y, (k + i) % 2 ? '1' : '0', a > 0.6 ? hex('#3aa84a') : hex('#7dff6a'), 1)
    }
  }
  // plaquinha de código: MALLOC() / FREE()
  const plate = (cx, cy, msg, border, col, n) => {
    const w = L.FONT.width(msg) + 8, h = 13
    const x0 = Math.round(cx - w / 2), y0 = cy - 6
    g.rect(x0 - 1, y0 - 1, x0 + w + 1, y0 + h + 1, hex('#0a0412')); g.rect(x0, y0, x0 + w, y0 + h, hex('#1a0c28'))
    hline(g, x0, x0 + w - 1, y0, border); hline(g, x0, x0 + w - 1, y0 + h - 1, mix(border, hex('#000000'), 0.5)); vline(g, x0, y0, y0 + h - 1, border); vline(g, x0 + w - 1, y0, y0 + h - 1, mix(border, hex('#000000'), 0.5))
    L.FONT.draw(g, x0 + 4, y0 + 3, msg.slice(0, n), col, 1)
  }
  if (i >= 6 && i <= 11) plate(GX - 2, 36, 'MALLOC()', PINK[2], i % 2 ? hex('#ffd0e0') : PINK[3], Math.min(8, (i - 5) * 2 + 1))
  if (i >= 13 && i <= 17) plate(GX - 2, 36, 'FREE()', GRN[2], i % 2 ? hex('#e8ffe0') : GRN[3], Math.min(6, (i - 12) * 2 + 1))
  // poeira (free): nuvem roxa/rosa/verde subindo e sendo sugada para a mão direita
  const ss = skelState(i)
  if (i >= 14 && i <= 18) {
    const a = i - 14
    for (let k = 0; k < 44; k++) {
      const ox = (r() - 0.5) * 18, oy = -r() * 22, sp = 0.6 + r() * 0.8
      let x, y
      if (i <= 16) { x = GX + ox * (1 + a * 0.3) + a * (r() - 0.3) * 2, y = GY + oy - a * 2.2 * sp }
      else { const f = (i - 16 + r() * 0.3) / 2.4; x = (GX + ox) + (hr[0] - GX - ox) * Math.min(1, f), y = (GY + oy - 4) + (hr[1] - 5 - GY - oy + 4) * Math.min(1, f) - Math.sin(Math.min(1, f) * Math.PI) * 6 }
      const col = k % 5 === 0 ? hex('#7dff6a') : k % 3 === 0 ? PINK[3] : k % 2 ? hex('#9a6ac0') : hex('#e8dcc2')
      if (i === 18 && k % 2) continue
      g.pset(x, y, col)
      if (k % 6 === 0) g.pset(x + 1, y, col)
    }
    // montinho de pó
    if (i >= 16 && i <= 17) { hline(g, GX - 4, GX + 4, GY - 1, hex('#bca8c8')); hline(g, GX - 2, GX + 2, GY - 2, hex('#e8dcc2')) }
  }
  // NULL: o ponteiro é zerado depois do free()
  if (st.mode === 'action' && i >= 16 && i <= 18) {
    const tip = staffTip(st)
    const msg = 'NULL'
    const w = L.FONT.width(msg)
    g.rect(tip[0] - 14, tip[1] - 14, tip[0] - 14 + w + 3, tip[1] - 6, hex('#0a0412'))
    L.FONT.draw(g, tip[0] - 12, tip[1] - 13, msg, i === 18 ? hex('#8a6aa0') : hex('#ffd0e0'), 1)
  }
  // clarão ao brotar o esqueleto
  if (i === 9) g.ring(GX, GY - 8, 12, 1, hex('#d8ffd0'), 0.8, 1.3)
  if (i === 10) g.ring(GX, GY - 8, 18, 1, hex('#7dff6a'), 0.6, 1.3)
  // faíscas rosas no cajado durante malloc/free
  if ((i >= 5 && i <= 9) || (i >= 13 && i <= 15)) {
    const tip2 = staffTip(st)
    for (let k = 0; k < 6; k++) { const an = (k / 6) * TAU + i, d = 5 + (i % 3) * 1.5; g.pset(tip2[0] + 1 + Math.cos(an) * d, tip2[1] + Math.sin(an) * d, k % 2 ? hex('#ffd0e0') : PINK[2]) }
  }
}

module.exports = {
  id: 'cpp', name: 'Memory Warlord', lang: 'C++', langs: ['C'], color: '#f34b7d', accent: '#d4467e',
  sceneName: 'Cemitério da Lua Sangrenta', action: 'malloc(): ergue um esqueleto da cova; free(): vira poeira, sem vazar memória',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    L.hero(g, cx, fy, { pal, torso, under, hat, held, sleeve: '#33194f' }, p)
  },
}
