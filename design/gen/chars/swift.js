// Swift Blade (Swift) — Dojo ao Luar
// Ação: iaido. Gira o foco (vinheta), agacha longo, saca num piscar (flash + rastro em arco),
// corta dois bambus ao mesmo tempo, faz o chiburi e embainha com um "CLICK". Os bambus brotam de novo.
const L = require('../lib')
const { P, hex, ramp, mix, shRect, ell, px, hline, vline, thick, shadow, text, textC } = L

const ORANGE = '#F05138'
const pal = { skin: '#f0c9a6', cloth: ORANGE, trim: '#fff1dc', pants: '#2a2738', boots: '#3a2a26', eye: hex('#1a1226') }
const ease = (x) => x * x * (3 - 2 * x)
const seg = (t, a, b) => P.clamp((t - a) / (b - a))
const amb = (st) => (st.mode === 'idle' ? st.t : st.i / (st.n - 1))
const RAD = Math.PI / 180
const LB = 17 // comprimento visível máximo da lâmina
const TX = [47, 117]   // bambus-alvo
const CUTY = 50
const COLORS = { white: hex('#ffffff'), cream: hex('#fff1dc'), orange: hex(ORANGE), glow: hex('#ff9d5c') }

// ---------- pose ----------
// Tabela por quadro da ação: [dy, stance, lean, lb, ângulo(deg), modo ('S' bainha | 'F' livre), hx, hy]
const AT = {
  8: [3, 3, -2, 3, 27, 'S'],
  9: [3, 4, 1, 10, 22, 'S'],
  10: [3, 4, 5, LB, -18, 'F', 9, -15],
  11: [3, 4, 5, LB, -20, 'F', 10, -15],
  12: [2, 4, 4, LB, -24, 'F', 9, -16],
  13: [1, 3, 3, LB, -55, 'F', 8, -22],
  14: [1, 2, -1, LB, 27, 'S'],
  15: [1, 2, -1, 12, 27, 'S'],
  16: [1, 1, 0, 7, 27, 'S'],
  17: [1, 1, 0, 2, 27, 'S'],
  18: [1, 0, 0, 0, 27, 'S'],
  19: [0, 0, 0, 0, 27, 'S'],
}
function actionBase(i) {
  if (i <= 7) {
    const c = ease(seg(i, 0, 7))
    return [Math.round(3 * c), Math.round(3 * c), -Math.round(2 * c), 0, 27, 'S']
  }
  return AT[i]
}
const mouthOf = (lean, dy) => [1 + lean, -10 + dy]

function pose(st) {
  if (st.mode === 'idle') {
    const i = st.i
    const bob = i >= 3 && i <= 8 ? 1 : 0
    const dyp = bob ? 0 : 0
    return { dy: dyp, stance: 0, lean: 0, head: [0, bob], eyes: i === 7 ? 'blink' : 'open', mouth: 'flat', lArm: [4, 6], rArm: [-1, 9], lb: 0, a: 27, tail: i >= 6 ? 1 : 0, H: null, hand: 'rest' }
  }
  const i = st.i
  const [dy, stance, lean, lb, a, mode, hx, hy] = actionBase(i)
  const M = mouthOf(lean, dy)
  const dir = [Math.cos(a * RAD), Math.sin(a * RAD)]
  let H
  if (mode === 'S') H = [M[0] - dir[0] * (lb + 3), M[1] - dir[1] * (lb + 3)]
  else H = [hx, hy]
  const sh = [-7 + lean, -18 + dy]
  const lA = [Math.round(H[0] - 1.5 - sh[0]), Math.round(H[1] - 1 - sh[1])]
  // mão da bainha
  const rhx = M[0] + 5.3 - 1.5, rhy = M[1] + 2.7 - 1
  const rA = [Math.round(rhx - (6 + lean)), Math.round(rhy - (-18 + dy))]
  let eyes = 'open', mouth = 'flat'
  if (i >= 2 && i <= 7) eyes = 'closed'
  if (i >= 8 && i <= 11) eyes = 'angry'
  if (i >= 14 && i <= 18) eyes = 'closed'
  if (i >= 9 && i <= 11) mouth = 'open'
  const head = i >= 10 && i <= 12 ? [1, 0] : [0, 0]
  return { dy, stance, lean, lArm: lA, rArm: rA, eyes, mouth, head, lb, a, mode, H, tail: i >= 10 && i <= 13 ? 2 : 0, hand: 'act' }
}

// ---------- peças do herói ----------
function hair(g, hx, hy, ctx) {
  const k = ramp('#1d1a30')
  // calota de cabelo e costeletas
  g.rect(hx + 1, hy - 1, hx + 11, hy + 1, k[1])
  g.rect(hx - 1, hy + 1, hx + 13, hy + 3, k[1])
  g.rect(hx - 1, hy + 3, hx + 1, hy + 8, k[1])
  g.rect(hx + 11, hy + 3, hx + 13, hy + 8, k[0])
  hline(g, hx + 1, hx + 5, hy - 1, k[2]); hline(g, hx, hx + 3, hy + 1, k[2])
  // topete (chonmage)
  g.rect(hx + 5, hy - 4, hx + 8, hy - 1, k[1])
  px(g, [[hx + 5, hy - 4], [hx + 5, hy - 3]], k[2])
  px(g, [[hx + 8, hy - 3], [hx + 9, hy - 3]], k[0])
  px(g, [[hx + 6, hy - 5]], k[1])
  px(g, [[hx + 6, hy - 2]], hex('#c9a24a')) // laço dourado
  // sobrancelhas grossas
  const ey = hy + 5
  hline(g, hx + 2, hx + 4, ey, k[0]); hline(g, hx + 7, hx + 9, ey, k[0])
  if (ctx.pose.eyes === 'angry') { px(g, [[hx + 4, ey + 1], [hx + 7, ey + 1]], k[0]) }
}
function hat(g, hx, hy, ctx) {
  // hachimaki: faixa branca com sol laranja (cor do Swift)
  const w = ramp('#f4efe6')
  g.rect(hx - 1, hy + 2, hx + 13, hy + 4, w[2])
  hline(g, hx - 1, hx + 12, hy + 3, w[1])
  hline(g, hx - 1, hx + 6, hy + 2, w[3])
  const o = ramp(ORANGE)
  g.rect(hx + 4, hy + 2, hx + 8, hy + 4, o[2])
  px(g, [[hx + 4, hy + 2], [hx + 5, hy + 2]], o[3]); px(g, [[hx + 7, hy + 3]], o[1])
  // pontas da faixa
  const tl = ctx.pose.tail || 0
  const tc = w[2], ts = w[1]
  if (tl === 2) { // ao vento, para trás
    for (let k = 0; k < 8; k++) { g.pset(hx - 2 - k, hy + 3 + (k > 4 ? 1 : 0), k % 3 === 2 ? ts : tc); g.pset(hx - 2 - k, hy + 4 + (k > 4 ? 1 : 0), ts) }
  } else {
    const f = tl
    for (let k = 0; k < 7; k++) { const dx = f ? (k > 3 ? 1 : 0) : 0; g.pset(hx + 13 + dx, hy + 3 + k, k % 3 === 2 ? ts : tc); g.pset(hx + 14 + dx, hy + 3 + k + 1, ts) }
  }
}
function torso(g, ctx, b) {
  const o = ramp(ORANGE), cr = ramp('#fff1dc')
  const cx = ctx.cx + ctx.lean, ty0 = b.ty0
  // dobras do quimono
  vline(g, cx + 4, ty0 + 4, ty0 + 8, o[1]); vline(g, cx - 5, ty0 + 3, ty0 + 8, o[3])
  // gola em V (cream) com interior escuro
  for (let k = 0; k < 6; k++) { px(g, [[cx - 4 + k, ty0 + k], [cx + 3 - k, ty0 + k]], cr[2]) }
  px(g, [[cx - 1, ty0 + 5], [cx, ty0 + 5]], cr[1])
  g.rect(cx - 3, ty0, cx + 3, ty0 + 1, cr[2])
  px(g, [[cx - 2, ty0 + 1], [cx + 1, ty0 + 1], [cx - 1, ty0 + 2], [cx, ty0 + 2]], hex('#7a2a1c'))
  // mon: andorinha estilizada no peito esquerdo
  const bw = cr[2]
  px(g, [[cx - 5, ty0 + 5], [cx - 4, ty0 + 4], [cx - 3, ty0 + 4], [cx - 2, ty0 + 5], [cx - 4, ty0 + 5]], bw)
  px(g, [[cx - 6, ty0 + 4]], bw)
  // obi (faixa) escura + cordão laranja
  const ob = ramp('#2a2433')
  g.rect(cx - 6, ty0 + 9, cx + 6, ty0 + 12, ob[2])
  hline(g, cx - 6, cx + 5, ty0 + 9, ob[3]); hline(g, cx - 6, cx + 5, ty0 + 11, ob[1])
  g.rect(cx + 2, ty0 + 9, cx + 4, ty0 + 12, o[2]); px(g, [[cx + 2, ty0 + 9]], o[3])
  // hakama: saia-calça larga que abre na base
  const hk = ramp('#2a2738')
  const yb = ctx.fy - 2, y0 = ty0 + 12
  const wb = 7 + (ctx.pose.stance || 0)
  for (let y = y0; y < yb; y++) {
    const k = (y - y0) / Math.max(1, yb - y0)
    const w = Math.round(6 + k * (wb - 6))
    g.rect(cx - w, y, cx + w, y + 1, hk[2])
    g.pset(cx - w, y, hk[3]); g.pset(cx + w - 1, y, hk[1]); g.pset(cx + w - 2, y, hk[1])
  }
  vline(g, cx - 2, y0, yb - 1, hk[1]); vline(g, cx + 2, y0, yb - 1, hk[1]); vline(g, cx - 1, y0, yb - 2, hk[3])
  hline(g, cx - wb, cx + wb - 1, yb - 1, hk[0])
  hline(g, cx - wb + 1, cx + wb - 2, yb - 2, hk[1])
  // ombreiras cerimoniais (kataginu): asas rígidas escuras com borda creme e miolo laranja
  const wing = (sx, dir) => {
    const x0 = sx + (dir < 0 ? 0 : 2), y0w = ctx.shL[1] - 3
    const tipx = x0 + dir * 6
    const pts = [[x0, y0w + 1], [x0 + dir * 3, y0w], [tipx, y0w + 2], [tipx - dir * 1, y0w + 6], [x0 + dir * 2, y0w + 7], [x0, y0w + 5]]
    g.poly(pts, ramp('#3d3a78')[1])
    g.poly([[x0, y0w + 2], [x0 + dir * 3, y0w + 1], [tipx - dir * 1, y0w + 3], [tipx - dir * 2, y0w + 4], [x0 + dir * 2, y0w + 5], [x0, y0w + 4]], ramp('#3d3a78')[2])
    thick(g, x0 + dir * 1, y0w + 5, tipx - dir * 1, y0w + 5, cr[2], 1)
    thick(g, x0 + dir * 1, y0w, tipx, y0w + 2, o[2], 1)
    px(g, [[x0 + dir * 4, y0w + 3]], o[3])
  }
  ctx.wings = () => { wing(ctx.shL[0] - 1, -1); wing(ctx.shR[0] + 1, 1) }
}

function held(g, ctx) {
  const p = ctx.pose, cx = ctx.cx, fy = ctx.fy
  if (ctx.wings) ctx.wings()
  const M = [cx + ctx.lean + 1, fy - 10 + ctx.dy]
  const d0 = [Math.cos(27 * RAD), Math.sin(27 * RAD)]
  // saya (bainha) lacada em preto
  const tip = [M[0] + d0[0] * 15, M[1] + d0[1] * 15]
  thick(g, M[0], M[1], tip[0], tip[1], hex('#1c1628'), 3)
  g.line(M[0] + 1, M[1] - 1, tip[0], tip[1] - 1, hex('#5a4b86'), 1)
  g.line(M[0] + 4, M[1] + 2, tip[0] - 3, tip[1] + 1, hex('#0d0a16'), 1)
  px(g, [[tip[0], tip[1]], [tip[0] + 1, tip[1] + 1]], hex('#c9a24a'))
  g.rect(M[0] + 5, M[1] + 2, M[0] + 7, M[1] + 4, hex(ORANGE)) // cordão
  g.rect(M[0] + 6, M[1] + 4, M[0] + 7, M[1] + 8, ramp(ORANGE)[1])
  // koiguchi dourado
  g.rect(M[0] - 1, M[1] - 1, M[0] + 1, M[1] + 2, hex('#e8c66a'))
  // empunhadura + lâmina
  let H
  if (p.hand === 'rest') H = [ctx.hL[0] + 1.5, ctx.hL[1] + 1]
  else H = [ctx.hL[0] + 1.5, ctx.hL[1] + 1]
  const a = (p.hand === 'rest' ? 27 : p.a) * RAD
  const lb = p.hand === 'rest' ? 0 : p.lb
  const d = [Math.cos(a), Math.sin(a)]
  const nn = Math.abs(d[1]) >= Math.abs(d[0]) ? [Math.sign(-d[1]) || 1, 0] : [0, Math.sign(d[0]) || 1]
  // lâmina
  if (lb > 0) {
    const b0 = [H[0] + d[0] * 3, H[1] + d[1] * 3], b1 = [H[0] + d[0] * (3 + lb), H[1] + d[1] * (3 + lb)]
    g.line(b0[0] + nn[0], b0[1] + nn[1], b1[0] + nn[0] * 0.5, b1[1] + nn[1] * 0.5, hex('#8795bd'), 1)
    g.line(b0[0], b0[1], b1[0], b1[1], hex('#e9f1ff'), 1)
    g.pset(b1[0], b1[1], hex('#ffffff'))
    g.pset(b0[0] + d[0] * 4, b0[1] + d[1] * 4, hex('#ffffff'))
    p.bladeTip = b1
  }
  // tsuba + cabo
  const tb = [H[0] + d[0] * 2.5, H[1] + d[1] * 2.5]
  g.line(tb[0] - nn[0] * 2, tb[1] - nn[1] * 2, tb[0] + nn[0] * 2, tb[1] + nn[1] * 2, hex('#e8c66a'), 1)
  g.line(H[0] - d[0] * 3.5, H[1] - d[1] * 3.5, H[0] + d[0] * 2, H[1] + d[1] * 2, hex('#8a1f2e'), 2)
  px(g, [[H[0] - d[0] * 1, H[1] - d[1] * 1], [H[0] + d[0] * 1, H[1] + d[1] * 1]], hex(ORANGE))
  px(g, [[H[0] - d[0] * 4, H[1] - d[1] * 4]], hex('#e8c66a'))
  // mãos por cima
  const sk = ctx.skin
  g.rect(ctx.hL[0], ctx.hL[1], ctx.hL[0] + 3, ctx.hL[1] + 2, sk[2]); g.pset(ctx.hL[0] + 2, ctx.hL[1] + 1, sk[1])
  g.rect(ctx.hR[0], ctx.hR[1], ctx.hR[0] + 3, ctx.hR[1] + 2, sk[2]); g.pset(ctx.hR[0] + 2, ctx.hR[1] + 1, sk[1])
}

// ---------- cenário ----------
function halo(g, cx, cy, r0, r1, col, k) {
  for (let y = Math.floor(cy - r1); y <= cy + r1; y++)
    for (let x = Math.floor(cx - r1); x <= cx + r1; x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy)
      if (d < r0 || d > r1) continue
      if (P.bt(x, y) < (1 - (d - r0) / (r1 - r0)) * k) g.pset(x, y, col)
    }
}
function bambooStalk(g, x, y0, y1, w, cols, nodeGap, off = 0, lightRight = false) {
  g.rect(x, y0, x + w, y1, cols[2])
  if (lightRight) { vline(g, x + w - 1, y0, y1 - 1, cols[3]); vline(g, x, y0, y1 - 1, cols[1]) } else { vline(g, x, y0, y1 - 1, cols[3]); vline(g, x + w - 1, y0, y1 - 1, cols[1]) }
  for (let y = y0 + off; y < y1; y += nodeGap) { hline(g, x - (w > 2 ? 1 : 0), x + w - (w > 2 ? 0 : 1), y, cols[0]); if (w > 2) hline(g, x, x + w - 1, y + 1, cols[3]) }
}
function leaves(g, x, y, dir, col, col2, n = 3) {
  for (let k = 0; k < n; k++) {
    const ly = y + k * 3
    for (let j = 0; j < 5; j++) g.pset(x + dir * j, ly + (j >> 1) + (k % 2), j % 2 ? col : col2)
  }
}

function sceneBg(g, t, st) {
  const A = amb(st)
  const rng = P.rng(21)
  L.skyBands(g, 0, 58, [hex('#080c2a'), hex('#101744'), hex('#1c2662'), hex('#313b86')])
  L.stars(g, rng, 46, 34, [hex('#7f8ad6'), hex('#ffffff')], A, 1)
  // lua grande com halo
  halo(g, 82, 24, 18, 30, hex('#4a5aa8'), 0.5)
  halo(g, 82, 24, 18, 24, hex('#8a98d8'), 0.45)
  for (let y = 6; y <= 42; y++) for (let x = 64; x <= 100; x++) {
    const dx = (x + 0.5 - 82) / 18, dy = (y + 0.5 - 24) / 18
    if (dx * dx + dy * dy > 1) continue
    const l = -dx * 0.6 - dy * 0.8
    g.pset(x, y, l > 0.35 ? hex('#fffbe6') : l > -0.35 ? hex('#f6efcf') : l > -0.75 ? hex('#ddd5ae') : hex('#c2bb9a'))
  }
  for (const [cx_, cy_, rx, ry] of [[76, 18, 4, 3], [90, 28, 5, 3], [84, 14, 2, 1.5], [74, 31, 2, 2]]) ell(g, cx_, cy_, rx, ry, hex('#e6dcb6'))
  // bambuzal ao longe (silhueta azulada)
  const far = ['#1d2c5e', '#23366c', '#2b4278', '#32508a'].map(hex)
  const r2 = P.rng(5)
  for (let x = 2; x < 165; x += 5 + Math.floor(r2() * 6)) {
    const h = 34 + Math.floor(r2() * 24)
    if (x > 60 && x < 104) { r2(); continue }
    bambooStalk(g, x, 58 - h, 58, 2, far, 8, Math.floor(r2() * 8))
  }
  // faixa de névoa
  for (let y = 44; y < 58; y++) for (let x = 0; x < 165; x++) if (P.bt(x, y) < ((y - 44) / 14) * 0.5) g.pset(x, y, hex('#4a5da8'))
  // bambuzal do meio (mais verde, com folhas)
  const mid = [hex('#0c2630'), hex('#123c3c'), hex('#18543f'), hex('#2e7a55')]
  const r3 = P.rng(9)
  const mxs = [9, 26, 40, 116, 136, 152, 160]
  for (const x of mxs) {
    const h = 44 + Math.floor(r3() * 14)
    bambooStalk(g, x, 58 - h, 58, 3, mid, 9, Math.floor(r3() * 9), x > 82)
    const sw = Math.round(Math.sin((A + x * 0.013) * Math.PI * 2))
    const ly = 58 - h + 4 + Math.floor(r3() * 14)
    leaves(g, x + 3, ly, 1, hex('#2f8a52'), hex('#1b5a3e'), 3)
    leaves(g, x - 1, ly + 4, -1, hex('#2f8a52'), hex('#1b5a3e'), 2)
    px(g, [[x + 8 + sw, ly + 3]], hex('#58b878'))
  }
  // trilha de bambu cruzada e muro baixo (engawa)
  g.rect(0, 55, 165, 58, hex('#2b1d1e'))
  hline(g, 0, 164, 55, hex('#4a3330'))
  for (let x = 2; x < 165; x += 14) { g.rect(x, 52, x + 3, 58, hex('#3a2824')); vline(g, x, 52, 57, hex('#5a423b')) }
  hline(g, 0, 164, 53, hex('#3a2824'))
  // piso de madeira em tábuas
  const wood = ['#4a3224', '#654433', '#7a5740', '#936b4e'].map(hex)
  for (let y = 58; y < 78; y++) {
    const row = Math.floor((y - 58) / 5)
    for (let x = 0; x < 165; x++) {
      const seam = (y - 58) % 5 === 0
      const joint = (x + row * 31) % 52 === 0
      g.pset(x, y, seam || joint ? wood[0] : ((y - 58) % 5 === 1 ? wood[3] : ((x * 7 + row * 5) % 23 < 3 ? wood[1] : wood[2])))
    }
  }
  // tatami central (duas esteiras com borda escura)
  const tt = ['#2d3040', '#8a8c58', '#a2a468', '#bcbc84'].map(hex)
  g.rect(52, 61, 112, 77, tt[2])
  for (let y = 62; y < 77; y++) for (let x = 53; x < 111; x++) if ((x + (y >> 1)) % 4 === 0) g.pset(x, y, tt[1])
  for (let x = 53; x < 111; x++) if ((x * 3) % 11 === 0) g.pset(x, 62, tt[3])
  hline(g, 52, 111, 61, tt[0]); hline(g, 52, 111, 76, tt[0]); vline(g, 52, 61, 76, tt[0]); vline(g, 111, 61, 76, tt[0]); vline(g, 82, 61, 76, tt[0])
  vline(g, 83, 62, 75, tt[3])
  hline(g, 52, 111, 62, tt[1])
  // postes com lanternas de papel
  const wd = ['#1a110f', '#2d1d19', '#4a322a', '#6a4a3b'].map(hex)
  const sway = Math.round(Math.sin(A * Math.PI * 2))
  for (const [px_, dir] of [[18, 1], [147, -1]]) {
    bambooStalk(g, px_, 8, 62, 3, wd, 14)
    hline(g, px_, px_ + dir * 9, 8, wd[2]); hline(g, px_, px_ + dir * 9, 9, wd[1])
    const lx = px_ + dir * 8 + sway * dir, ly = 11
    vline(g, lx, 9, ly, wd[0])
    const lr = ramp('#e8482e')
    halo(g, lx, ly + 9, 6, 22, hex('#ff8a3a'), 0.28 + 0.06 * Math.round(Math.sin(A * Math.PI * 4)))
    for (let y = 0; y < 16; y++) {
      const k = (y - 7.5) / 8, w = Math.round(Math.sqrt(Math.max(0, 1 - k * k)) * 6)
      g.rect(lx - w, ly + y, lx + w + 1, ly + y + 1, y % 4 === 3 ? lr[1] : (y < 5 ? lr[3] : lr[2]))
      g.pset(lx - w, ly + y, lr[3]); g.pset(lx + w, ly + y, lr[0])
    }
    px(g, [[lx - 2, ly + 5], [lx - 1, ly + 5]], hex('#ffe9a8'))
    g.rect(lx - 3, ly - 1, lx + 4, ly + 1, wd[0]); g.rect(lx - 3, ly + 15, lx + 4, ly + 17, wd[0])
    g.rect(lx, ly + 17, lx + 1, ly + 21, hex('#e8c66a'))
    // reflexo no piso
    for (let x = -14; x <= 14; x++) for (let y = -3; y <= 3; y++) {
      if ((x * x) / 196 + (y * y) / 9 <= 1 && P.bt(px_ + dir * 12 + x, 68 + y) < 0.22) g.pset(px_ + dir * 12 + x, 68 + y, hex('#c68a56'))
    }
  }
  // bandeira nobori (cor do Swift) presa a um poste ao fundo
  const bx = 128, fo = ramp(ORANGE)
  bambooStalk(g, bx, 16, 58, 2, wd, 12)
  hline(g, bx, bx + 11, 16, wd[2])
  for (let y = 17; y < 42; y++) {
    const w = y > 33 ? Math.round(Math.sin((A + y * 0.05) * Math.PI * 2) * 0.9) : 0
    g.rect(bx + 2 + w, y, bx + 11 + w, y + 1, fo[2])
    g.pset(bx + 2 + w, y, fo[3]); g.pset(bx + 10 + w, y, fo[1])
    if (y === 41) hline(g, bx + 2 + w, bx + 10 + w, y, fo[1])
  }
  // andorinha branca no nobori
  const sw = (y) => (y > 33 ? Math.round(Math.sin((A + y * 0.05) * Math.PI * 2) * 0.9) : 0)
  for (const [dx, dy] of [[3, 24], [4, 25], [5, 26], [6, 25], [7, 24], [4, 24], [6, 24], [5, 27], [5, 28]]) g.pset(bx + dx + sw(dy - 4), dy - 4 + 0, hex('#fff1dc'))
  // sombras de pés dos alvos
  for (const x of TX) shadow(g, x, 64, 6, 2)

  // pétalas de sakura: colunas de queda com balanço senoidal (loop perfeito)
  const pr = P.rng(33)
  for (let c = 0; c < 9; c++) {
    const x0 = 8 + Math.floor(pr() * 150), S = [13, 26, 39][c % 3], ph = pr(), y00 = Math.floor(pr() * 78)
    for (let m = 0; m * S < 90; m++) {
      const y = ((y00 + m * S * 1 + A * S) % 90) - 6
      const sx = Math.round(x0 + Math.sin((y + 6 - 0) / S * Math.PI * 2 + ph * 6.28) * (3 + c % 3))
      if (y < 0 || y >= 77) continue
      g.pset(sx, y, c % 2 ? hex('#ffb7d0') : hex('#ff8fb8'))
      if (c % 3 === 0) g.pset(sx + 1, y, hex('#ffd6e6'))
    }
  }
}

// ---------- bambus-alvo (desenhados por cima do cenário, antes do herói) ----------
const BAM = ['#12402f', '#1f6b45', '#3aa561', '#9be58a'].map(hex)
function pieceShape(buf, ox, oy, th, len, s) {
  // retângulo local (u: -2.5..2.5, v: 0 corte .. -len) com corte diagonal na base
  const c = Math.cos(th), si = Math.sin(th)
  const T = (u, v) => [ox + u * c - v * si, oy + u * si + v * c]
  const poly = (us, col) => {
    const pts = us.map(([u, v]) => T(u, v))
    buf.poly(pts, col)
  }
  poly([[-2.5, 1.5], [2.5, -1.5], [2.5, -len], [-2.5, -len]], BAM[2])
  poly([[-2.5, 1.5], [-1.5, 1], [-1.5, -len], [-2.5, -len]], BAM[3])
  poly([[1.5, -1], [2.5, -1.5], [2.5, -len], [1.5, -len]], BAM[1])
  for (let v = -8; v > -len; v -= 11) poly([[-2.5, v + 0.5], [2.5, v + 0.5], [2.5, v - 0.5], [-2.5, v - 0.5]], BAM[0])
  return T
}
function drawTargets(g, st) {
  const i = st.mode === 'action' ? st.i : -1
  for (let k = 0; k < 2; k++) {
    const s = k === 0 ? -1 : 1, x = TX[k], py0 = CUTY
    // toco (sempre)
    const stump = new P.Buf(g.w, g.h)
    pieceShape(stump, x, py0, 0, 0.01, s) // nada (só para manter a mesma forma)
    const tb = (buf) => {
      buf.poly([[x - 2.5, py0 + 1.5], [x + 2.5, py0 - 1.5], [x + 2.5, 64], [x - 2.5, 64]], BAM[2])
      buf.poly([[x - 2.5, py0 + 1.5], [x - 1.5, py0 + 1], [x - 1.5, 64], [x - 2.5, 64]], BAM[3])
      buf.poly([[x + 1.5, py0 - 1], [x + 2.5, py0 - 1.5], [x + 2.5, 64], [x + 1.5, 64]], BAM[1])
      for (let v = py0 + 6; v < 64; v += 11) hline(buf, x - 3, x + 2, v, BAM[0])
      hline(buf, x - 3, x + 2, 62, BAM[0])
    }
    tb(g)
    // nó que aparece sobre o toco: marca de anel no corte
    const cutOpen = i >= 11 && i <= 16
    if (cutOpen) {
      for (let c = -2; c <= 2; c++) g.pset(x + c, py0 + 1.5 - (c + 2.5) * 0.6, hex('#f2f5c8'))
      px(g, [[x - 1, py0 + 1], [x, py0], [x + 1, py0 - 1]], hex('#c6d98a'))
    }
    // parte de cima
    let len = 24, dx = 0, dy = 0, th = 0, den = 1
    if (i >= 11) {
      const F = {
        11: [1, 1, 0], 12: [2, 2, 8], 13: [4, 5, 25], 14: [7, 9, 55], 15: [10, 12, 85], 16: [11, 10, 90], 17: [11, 12, 90], 18: [11, 12, 90],
      }
      const f = F[Math.min(i, 18)]
      if (i <= 18) { dx = f[0] * s; dy = f[1]; th = f[2] * s * RAD }
      if (i === 17) den = 0.55
      if (i === 18) den = 0.2
      if (i >= 19) den = 0
    }
    if (den > 0) {
      const buf = new P.Buf(g.w, g.h)
      pieceShape(buf, x + dx, py0 + dy, th, len, s)
      if (den >= 1) g.sprite(buf, 0, 0)
      else for (let y = 0; y < g.h; y++) for (let xx = 0; xx < g.w; xx++) { const c = buf.px[y * g.w + xx]; if ((c >>> 24) && P.bt(xx, y) < den) g.pset(xx, y, c) }
    }
    // brotar de novo
    if (i >= 16) {
      const grow = { 16: 3, 17: 10, 18: 17, 19: 24 }[i]
      const buf = new P.Buf(g.w, g.h)
      pieceShape(buf, x, py0, 0, grow, s)
      g.sprite(buf, 0, 0)
      if (i < 19) { px(g, [[x - 3, py0 - grow], [x + 3, py0 - grow + 2], [x, py0 - grow - 2]], hex('#e9ffb0')) }
    }
  }
}

function fxBack(g, st) {
  drawTargets(g, st)
}

// ---------- efeitos na frente ----------
function arcY(x) { return 58 - 8 * Math.pow((x - 82) / 35, 2) }
function drawArc(g, thick_, core, edge, dens = 1, x0 = 24, x1 = 140) {
  for (let x = x0; x <= x1; x++) {
    const k = 1 - Math.abs(x - 82) / 62
    const th = Math.max(0, Math.round(thick_ * Math.pow(k, 0.7)))
    const yc = arcY(x), ya = arcY(x + 1)
    const lo = Math.min(yc, ya) - th / 2, hi = Math.max(yc, ya) + th / 2
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      if (P.bt(x, y) >= dens) continue
      const edgeRow = (y === Math.round(lo) || y === Math.round(hi)) && th >= 2
      g.pset(x, y, edgeRow ? edge : core)
    }
  }
}
function flashAll(g, k) {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) g.pset(x, y, mix(g.get(x, y), '#fff4e0', k))
}
function fxFront(g, st) {
  if (st.mode !== 'action') return
  const i = st.i, cx = 82, fy = 70
  // foco: vinheta escura que fecha enquanto ele se concentra
  const foc = i >= 2 && i <= 9 ? ease(seg(i, 2, 8)) : 0
  if (foc > 0) {
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const dd = Math.pow(Math.abs(x - 82) / 82, 2) * 0.75 + Math.pow(Math.abs(y - 40) / 40, 2) * 0.25
      if (P.bt(x, y) < dd * 0.62 * foc) g.pset(x, y, mix(g.get(x, y), '#05060f', 0.6))
    }
  }
  // gather: partículas de calma convergindo para a bainha + onda no chão
  if (i >= 2 && i <= 8) {
    const f = (i - 2) / 6
    g.ring(cx, 70, 8 + f * 36, 1, hex('#9aa6f0'), 0.18 * (1 - f * 0.4), 0.24)
    for (let k = 0; k < 8; k++) {
      const an = k * 0.785 + i * 0.35, r = 34 * (1 - (((i - 2) / 7 + k / 8) % 1))
      g.pset(cx + 2 + Math.cos(an) * r, 60 + Math.sin(an) * r * 0.45, k % 2 ? hex('#ffd6a8') : hex('#f4efe6'))
    }
  }
  if (i === 8) { // brilho no koiguchi
    const mx = cx + 1 - 2, my = fy - 10 + 3
    px(g, [[mx, my - 2], [mx, my + 2], [mx - 2, my], [mx + 2, my], [mx, my]], COLORS.white)
  }
  // saque: linhas de velocidade
  if (i === 9) {
    for (let k = 0; k < 5; k++) hline(g, cx - 28 + k * 3, cx - 6 + k * 2, fy - 22 + k * 3, k % 2 ? COLORS.glow : COLORS.white)
  }
  // corte
  if (i === 10) {
    flashAll(g, 0.55)
    drawArc(g, 5, COLORS.white, COLORS.glow, 1)
    for (const x of TX) { // estrelas de impacto
      const y = CUTY
      px(g, [[x, y - 5], [x, y - 4], [x, y + 4], [x, y + 5], [x - 6, y], [x - 5, y], [x + 5, y], [x + 6, y]], COLORS.white)
      px(g, [[x - 3, y - 3], [x + 3, y - 3], [x - 3, y + 3], [x + 3, y + 3]], COLORS.glow)
    }
  }
  if (i === 11) { flashAll(g, 0.18); drawArc(g, 3, COLORS.white, COLORS.orange, 1) }
  if (i === 12) drawArc(g, 2, COLORS.cream, COLORS.orange, 0.7)
  if (i === 13) drawArc(g, 1, COLORS.glow, COLORS.orange, 0.35, 30, 134)
  // faíscas verdes do corte e lascas
  if (i >= 10 && i <= 15) {
    const tau = i - 10
    for (const [k, x] of TX.entries()) {
      const s = k ? 1 : -1
      for (let n = 0; n < 6; n++) {
        const an = -Math.PI * 0.5 + (n - 2.5) * 0.55 + s * 0.2
        const sp = 5 + (n % 3) * 2
        g.pset(x + Math.cos(an) * sp * tau * 0.7, CUTY + Math.sin(an) * sp * tau * 0.7 + tau * tau * 0.5, n % 2 ? hex('#e9ffb0') : hex('#8fdc8a'))
      }
    }
  }
  // chiburi: gotas de aço
  if (i === 13 || i === 14) {
    for (let n = 0; n < 5; n++) g.pset(cx + 8 + n * 4 - (i - 13) * 2, fy - 36 + n * 2 + (i - 13) * 4, n % 2 ? COLORS.white : hex('#bcd0ff'))
  }
  // pétalas levantadas pelo vento do corte
  if (i >= 10) {
    const tau = i - 10, fade = 1 - seg(i, 16, 19)
    const pr = P.rng(77)
    for (let n = 0; n < 22; n++) {
      const x0 = 30 + pr() * 105, y0 = 40 + pr() * 18, vx = (pr() - 0.5) * 6, vy = -2.2 - pr() * 2
      const x = x0 + vx * tau * 0.8 + Math.sin(tau * 0.8 + n) * 3, y = y0 + vy * tau + 0.55 * tau * tau
      if (y < 0 || y > 77 || P.bt(Math.round(x), Math.round(y)) >= fade) continue
      g.pset(x, y, n % 2 ? hex('#ffb7d0') : hex('#ff8fb8'))
      if (n % 3 === 0) g.pset(x + 1, y, hex('#ffd6e6'))
    }
  }
  // CLICK
  if (i === 18 || i === 17) {
    const mx = cx + 7, my = fy - 5
    px(g, [[mx, my - 3], [mx, my + 3], [mx - 3, my], [mx + 3, my]], COLORS.white)
    px(g, [[mx - 2, my - 2], [mx + 2, my - 2], [mx - 2, my + 2], [mx + 2, my + 2]], hex('#ffd9a8'))
    if (i === 17) L.textC(g, 82, 22, 'CLICK!', hex(ORANGE), 1, hex('#12081a'))
    else L.textC(g, 82, 22, 'CLICK!', hex('#f4efe6'), 1, hex('#12081a'))
  }
}

module.exports = {
  id: 'swift', name: 'Swift Blade', lang: 'Swift', langs: ['Kotlin', 'Dart'], color: '#F05138', accent: '#ff7a4d',
  sceneName: 'Dojo ao Luar', action: 'Agacha em silêncio, saca num piscar, corta dois bambus e embainha com um CLICK',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    L.hero(g, cx, fy, { pal, hat, hair, torso, held, armsBehind: true, sleeve: '#d9432b' }, p)
  },
}
