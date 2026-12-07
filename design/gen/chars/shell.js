// Shadow Operator (Shell/Bash) — Telhados Neon
// Ação: abre um terminal holográfico, digita "./INFILTRATE.SH", ACCESS GRANTED, a escotilha do telhado abre,
// ele se desfaz em pipes "|" com glitch, atravessa a escotilha e se remonta no mesmo lugar ("EXIT 0").
const L = require('../lib')
const { P, hex, ramp, mix, shRect, ell, px, hline, vline, thick, shadow } = L

const GREEN = '#89e051'
const NEON = '#5ef28b'
const pal = { skin: '#262a40', cloth: '#4d5a94', trim: NEON, pants: '#3a4578', boots: '#232843', eye: hex(NEON) }
const ease = (x) => x * x * (3 - 2 * x)
const seg = (t, a, b) => P.clamp((t - a) / (b - a))
const amb = (st) => (st.mode === 'idle' ? st.t : st.i / (st.n - 1))
const hash = (n) => { let x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const NG = hex(NEON), NG2 = hex('#c9ffd8'), NGD = hex('#1f6a44'), WHITE = hex('#ffffff')

// ---------- micro fonte 3x5 (terminal) ----------
const MF = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111',
  9: '111101111001110', '$': '011110010011110', '.': '000000000000010', '/': '001001010100100', '_': '000000000000111',
  '>': '100010001010100', '-': '000000111000000', '#': '101111101111101', ' ': '000000000000000', ':': '000010000010000',
  '[': '110100100100110', ']': '011001001001011', '|': '010010010010010', '!': '010010010000010', '=': '000111000111000',
  '@': '010101111100011', '~': '000011110000000', '%': '101001010100101',
}
function mt(b, x, y, str, col) {
  let cx = x
  for (const ch of String(str)) {
    const gl = MF[ch.toUpperCase()] || MF[' ']
    for (let k = 0; k < 15; k++) if (gl[k] === '1') b.pset(cx + (k % 3), y + ((k / 3) | 0), col)
    cx += 4
  }
}
const mw = (s) => String(s).length * 4 - 1

// ---------- pose ----------
const VAN = { 12: 0, 13: 0.45, 14: 1, 15: 1, 16: 1, 17: 0.55, 18: 0.15 }
function pose(st) {
  const i = st.i
  if (st.mode === 'idle') {
    const bob = i >= 3 && i <= 8 ? 1 : 0
    return { dy: 0, head: [0, bob], eyes: i === 8 ? 'blink' : 'open', lArm: [3, 7 + bob * 0], rArm: [-3, 7], kb: 0, van: 0, glow: (i % 6 < 3) ? 1 : 0 }
  }
  let dy = 0, stance = 0, lA = [3, 7], rA = [-3, 7], head = [0, 0], eyes = 'open', kb = 0, lean = 0
  if (i >= 1 && i <= 9) { // postura de digitação
    const up = ease(seg(i, 0, 2))
    dy = i >= 2 ? 1 : 0; head = [0, 1]; kb = ease(seg(i, 1, 3))
    const tl = i % 2 ? 2 : 0, tr = i % 2 ? 0 : 2
    lA = [Math.round(3 - up * 2), Math.round(7 - up + (i >= 2 ? tl - 1 : 0))]
    rA = [Math.round(-3 + up * 2), Math.round(7 - up + (i >= 2 ? tr - 1 : 0))]
    if (i === 9) { lA = [2, 3]; rA = [-3, 8]; head = [0, 2]; dy = 2 }
  }
  if (i === 10) { lA = [-9, 2]; rA = [-3, -5]; head = [0, 0]; eyes = 'wide'; kb = 0.5; dy = 0 }
  if (i === 11 || i === 12) { lA = [-10, 1]; rA = [-4, -6]; eyes = 'wide'; dy = 0; lean = -1 }
  if (i === 13) { dy = 3; stance = 2; lA = [-4, 9]; rA = [3, 9]; eyes = 'angry'; lean = -2 }
  if (i >= 14 && i <= 16) { dy = 3; stance = 2; lA = [-4, 9]; rA = [3, 9]; eyes = 'angry' }
  if (i === 17) { dy = 3; stance = 2; lA = [-3, 6]; rA = [4, 6]; eyes = 'angry' }
  if (i === 18) { dy = 1; stance = 1; lA = [2, 6]; rA = [-2, 6]; eyes = 'open' }
  if (i === 19) { dy = 0 }
  return { dy, stance, lean, head, eyes, lArm: lA, rArm: rA, kb, van: VAN[i] || 0, typing: i >= 2 && i <= 9, tapL: i % 2, glow: 1 }
}

// ---------- peças do herói ----------
function hat(g, hx, hy, ctx) {
  const hd = ramp('#46528a'), mt_ = ramp('#38437a'), lining = ramp('#16a05a')
  const p = ctx.pose
  // manto curto sobre os ombros (por cima das mangas)
  const sy = ctx.shL[1] - 2, cx = ctx.cx + ctx.lean
  const man = [[cx - 12, sy + 5], [cx - 10, sy + 1], [cx - 4, sy - 1], [cx + 4, sy - 1], [cx + 11, sy + 1], [cx + 13, sy + 5], [cx + 10, sy + 7], [cx + 8, sy + 5], [cx + 5, sy + 8], [cx + 2, sy + 5], [cx - 2, sy + 8], [cx - 5, sy + 5], [cx - 8, sy + 7]]
  g.poly(man, mt_[2])
  g.poly([[cx - 12, sy + 5], [cx - 10, sy + 1], [cx - 7, sy], [cx - 8, sy + 4]], mt_[3])
  for (let k = 0; k < 12; k++) g.pset(cx - 11 + k * 2, sy + 5 + (k % 2 ? 2 : 0), lining[3]) // forro neon na barra
  hline(g, cx - 11, cx + 11, sy + 4, lining[2])
  px(g, [[cx + 10, sy + 1], [cx + 11, sy + 2]], mt_[1])
  // capuz (bico pontudo caído)
  const pts = [[hx - 2, hy + 13], [hx - 3, hy + 4], [hx, hy - 2], [hx + 4, hy - 5], [hx + 9, hy - 8], [hx + 8, hy - 4], [hx + 12, hy - 2], [hx + 14, hy + 4], [hx + 13, hy + 13]]
  g.poly(pts, hd[2])
  g.poly([[hx - 3, hy + 4], [hx, hy - 2], [hx + 4, hy - 5], [hx + 4, hy - 2], [hx + 1, hy + 2], [hx - 1, hy + 9]], hd[3])
  g.poly([[hx + 12, hy - 2], [hx + 14, hy + 4], [hx + 13, hy + 13], [hx + 11, hy + 12], [hx + 12, hy + 4]], hd[1])
  px(g, [[hx + 9, hy - 8], [hx + 9, hy - 7], [hx + 8, hy - 6]], hd[1])
  // abertura: rosto na sombra + máscara
  g.rect(hx + 1, hy + 3, hx + 11, hy + 12, hex('#0b0d1a'))
  g.rect(hx + 2, hy + 2, hx + 10, hy + 3, hex('#0b0d1a'))
  hline(g, hx + 1, hx + 10, hy + 2, hd[0])
  const mk = ramp('#3a3f5c')
  g.rect(hx + 1, hy + 8, hx + 11, hy + 12, mk[1])
  hline(g, hx + 1, hx + 10, hy + 8, mk[2]); hline(g, hx + 2, hx + 5, hy + 9, mk[3])
  for (let k = 0; k < 4; k++) px(g, [[hx + 3 + k * 2, hy + 10], [hx + 4 + k * 2, hy + 11]], mk[0])
  px(g, [[hx + 5, hy + 8], [hx + 6, hy + 8]], lining[3]) // led da máscara
  hline(g, hx + 1, hx + 10, hy + 12, hd[1])
  // olhos neon (3x2 com glow)
  const e = p.eyes, ey = hy + 5
  const eg = (ex) => {
    if (e === 'blink' || e === 'closed') { hline(g, ex, ex + 2, ey + 1, NGD); return }
    g.rect(ex - 1, ey - 1, ex + 4, ey + 3, hex('#0f2a22'))
    if (e === 'wide') { g.rect(ex, ey - 1, ex + 3, ey + 2, NG); px(g, [[ex, ey - 1]], NG2); g.rect(ex + 1, ey, ex + 2, ey + 1, WHITE) }
    else if (e === 'angry') { g.rect(ex, ey, ex + 3, ey + 2, NG); px(g, [[ex + (ex < hx + 6 ? 0 : 2), ey - 1], [ex + (ex < hx + 6 ? 1 : 1), ey - 1]], NG); px(g, [[ex + 1, ey]], NG2) }
    else { g.rect(ex, ey, ex + 3, ey + 2, NG); px(g, [[ex, ey], [ex + 1, ey]], NG2) }
  }
  eg(hx + 2); eg(hx + 7)
  // cordões do capuz
  for (const dx of [-3, 3]) { vline(g, ctx.cx + ctx.lean + dx, ctx.fy - 19 + ctx.dy, ctx.fy - 15 + ctx.dy, lining[3]); px(g, [[ctx.cx + ctx.lean + dx, ctx.fy - 14 + ctx.dy]], NG2) }
}
function torso(g, ctx, b) {
  const cl = ramp('#4d5a94'), dk = ramp('#2c3358')
  const cx = ctx.cx + ctx.lean
  // colete tático: placa central escura + zíper neon
  g.rect(cx - 4, b.ty0 + 1, cx + 4, b.ty1 - 2, dk[2])
  vline(g, cx - 4, b.ty0 + 1, b.ty1 - 3, dk[3]); vline(g, cx + 3, b.ty0 + 1, b.ty1 - 3, dk[1])
  vline(g, cx, b.ty0 + 1, b.ty1 - 3, hex(NEON))
  // prompt ">_" no peito
  mt(g, cx - 3, b.ty0 + 3, '>_', hex(NEON))
  px(g, [[cx + 2, b.ty0 + 3]], hex('#16603f'))
  // circuitos neon nas laterais
  px(g, [[cx - 6, b.ty0 + 3], [cx - 5, b.ty0 + 3], [cx - 5, b.ty0 + 4], [cx - 5, b.ty0 + 5], [cx + 5, b.ty0 + 4], [cx + 5, b.ty0 + 5], [cx + 4, b.ty0 + 5]], hex('#16603f'))
  // cinto com bolsas
  const y = b.ty1 - 4
  g.rect(cx - 6, y, cx + 6, y + 2, hex('#1a1d30'))
  hline(g, cx - 6, cx + 5, y, hex('#3a3f5c'))
  g.rect(cx - 6, y - 0, cx - 3, y + 3, hex('#2a2f4a')); px(g, [[cx - 5, y + 1]], hex(NEON))
  g.rect(cx + 3, y - 0, cx + 6, y + 3, hex('#2a2f4a')); px(g, [[cx + 4, y + 1]], hex(NEON))
  g.rect(cx - 1, y, cx + 1, y + 2, hex('#5ef28b')); px(g, [[cx - 1, y]], NG2)
  // faixa neon nas pernas (laterais)
  vline(g, cx - 6, y + 3, ctx.fy - 3, hex('#16603f')); vline(g, cx + 5, y + 3, ctx.fy - 3, hex('#16603f'))
}
function held(g, ctx) {
  const p = ctx.pose, cx = ctx.cx + ctx.lean, fy = ctx.fy, dy = ctx.dy
  // teclado holográfico projetado na frente do tronco
  if (p.kb > 0.05) {
    const k = p.kb
    const rows = [[fy - 8 + dy, 11], [fy - 6 + dy, 15], [fy - 4 + dy, 19]]
    rows.forEach(([ry, w], r) => {
      const ww = Math.round(w * k)
      for (let x = -ww; x <= ww; x += 2) {
        const lit = p.typing && ((x + ry + (p.tapL ? 3 : 0)) % 6 === 0)
        g.pset(cx + x, ry, lit ? WHITE : (r === 2 ? NGD : hex('#2faa6c')))
      }
    })
    hline(g, cx - Math.round(9 * k), cx + Math.round(9 * k), fy - 9 + dy, hex('#16603f'))
    hline(g, cx - Math.round(21 * k), cx + Math.round(21 * k), fy - 3 + dy, hex('#16603f'))
  }
  if (p.typing) { const h = p.tapL ? ctx.hL : ctx.hR; px(g, [[h[0] + 1, h[1] + 3], [h[0], h[1] + 4], [h[0] + 2, h[1] + 4]], WHITE) }
  // luvas: pretas com nó neon
  for (const h of [ctx.hL, ctx.hR]) {
    g.rect(h[0], h[1], h[0] + 3, h[1] + 2, hex('#aab6e8')); px(g, [[h[0], h[1]]], hex('#dfe6ff')); px(g, [[h[0] + 2, h[1] + 1]], hex('#6a76b0')); px(g, [[h[0] + 1, h[1] + 1]], hex(NEON))
  }
  // gadget no pulso esquerdo (piscando)
  if (p.glow !== undefined) px(g, [[ctx.hL[0] - 1, ctx.hL[1] - 1]], p.glow ? NG2 : NGD)
}

// ---------- cenário ----------
function halo(g, cx, cy, r0, r1, col, k) {
  for (let y = Math.floor(cy - r1); y <= cy + r1; y++)
    for (let x = Math.floor(cx - r1); x <= cx + r1; x++) {
      const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.0)
      if (d < r0 || d > r1) continue
      if (P.bt(x, y) < (1 - (d - r0) / (r1 - r0)) * k) g.pset(x, y, col)
    }
}
function building(g, x0, x1, top, base, cols, win, seed, A, flick, dens = 0.32) {
  g.rect(x0, top, x1, base, cols[2])
  vline(g, x0, top, base - 1, cols[3]); vline(g, x1 - 1, top, base - 1, cols[1])
  hline(g, x0, x1 - 1, top, cols[3]); hline(g, x0, x1 - 1, top + 1, cols[1])
  const r = P.rng(seed)
  for (let y = top + 4; y < base - 3; y += 5) for (let x = x0 + 3; x < x1 - 3; x += 5) {
    const v = r()
    if (v < dens) {
      const off = flick && v < 0.04 && Math.sin((A * 2 + v * 30) * Math.PI * 2) > 0.4
      const c = win[Math.floor(r() * win.length)]
      if (!off) { g.rect(x, y, x + 2, y + 2, c) }
    }
  }
}
function sceneBg(g, t, st) {
  const A = amb(st)
  const i = st.mode === 'action' ? st.i : 0
  L.skyBands(g, 0, 60, [hex('#05031a'), hex('#0d0830'), hex('#190f48'), hex('#2d1560'), hex('#4f1f6e')])
  L.stars(g, P.rng(4), 22, 22, [hex('#6c64b4'), hex('#ffffff')], A, 1)
  // prédios distantes (silhueta violeta, janelas esparsas e frias)
  const far = ['#120b34', '#1a1244', '#231a58', '#33276e'].map(hex)
  const wf = ['#3f3a96', '#5a54c0'].map(hex)
  building(g, 0, 22, 36, 60, far, wf, 3, A, false, 0.2)
  building(g, 22, 46, 44, 60, far, wf, 5, A, false, 0.2)
  building(g, 74, 98, 40, 60, far, wf, 12, A, false, 0.2)
  building(g, 98, 120, 34, 60, far, wf, 14, A, false, 0.2)
  building(g, 120, 142, 28, 60, far, wf, 15, A, false, 0.2)
  building(g, 142, 165, 24, 60, far, wf, 18, A, false, 0.2)
  // prédios do meio (mais claros, janelas quentes grandes)
  const mid = ['#1c1450', '#2a2070', '#3a2e8a', '#5648b0'].map(hex)
  const wm = ['#ffd878', '#ffb44a', '#5ad8ff'].map(hex)
  building(g, 46, 74, 30, 60, mid, wm, 8, A, true, 0.34)
  building(g, 86, 112, 46, 60, mid, wm, 21, A, true, 0.34)
  building(g, 132, 156, 42, 60, mid, wm, 23, A, true, 0.34)
  // brilho do horizonte: duas faixas sólidas
  hline(g, 0, 164, 57, hex('#6a2a7e')); hline(g, 0, 164, 56, hex('#4a2070'))
  // letreiros neon
  const fl = (k) => Math.sin((A * 3 + k) * Math.PI * 2) > -0.85
  const sign = (x, y, str, col, dim, k) => {
    const on = fl(k)
    if (on) halo(g, x + str.length * 3, y + 3, 5, 16, col, 0.22)
    L.FONT.draw(g, x, y, str, on ? col : dim, 1)
  }
  sign(122, 49, 'BAR', hex('#ff4fd8'), hex('#5a2a60'), 0.3)
  sign(96, 49, '24H', hex('#4fe8ff'), hex('#1f4a60'), 0.6)
  sign(14, 46, 'RAMEN', hex('#ffb44a'), hex('#5a4020'), 0.1)
  // antena com luz piscante
  const ant = ['#0c0a22', '#1c1c4c', '#34346c', '#5a5a9a'].map(hex)
  thick(g, 12, 4, 4, 44, ant[1], 1); thick(g, 12, 4, 20, 44, ant[1], 1)
  vline(g, 12, 4, 60, ant[2]); vline(g, 11, 4, 60, ant[3])
  for (const y of [10, 17, 24]) { hline(g, 7, 17, y, ant[2]); hline(g, 9, 15, y + 1, ant[1]) }
  const blink = Math.sin(A * Math.PI * 4) > 0
  g.pset(12, 3, blink ? hex('#ff3a3a') : hex('#6a1a2a')); if (blink) { px(g, [[11, 3], [13, 3], [12, 2]], hex('#8a2a3a')) }
  // caixa-d'água no prédio do meio (esquerda do herói)
  const wd = ramp('#8a6a7a')
  for (const lx of [52, 58, 64]) vline(g, lx, 40, 56, hex('#2a1a2c'))
  hline(g, 52, 65, 44, hex('#2a1a2c'))
  g.rect(50, 26, 68, 41, wd[2]); vline(g, 50, 26, 40, wd[3]); vline(g, 67, 26, 40, wd[1])
  for (const y of [29, 33, 37]) hline(g, 50, 67, y, wd[1])
  g.poly([[49, 26], [69, 26], [59, 19]], wd[1]); hline(g, 52, 60, 23, wd[3])
  vline(g, 59, 15, 19, wd[1]); px(g, [[59, 14]], hex('#ff7a4d'))

  // telhado: platibanda e piso
  const rc = ['#1a1736', '#2a2650', '#3b3668', '#554f88'].map(hex)
  g.rect(0, 58, 165, 62, rc[3]); hline(g, 0, 164, 58, hex('#8a84c0')); hline(g, 0, 164, 61, rc[1])
  for (let x = 0; x < 165; x += 8) vline(g, x, 59, 60, rc[2])
  for (let y = 62; y < 78; y++) for (let x = 0; x < 165; x++) {
    const seam = (y - 62) % 8 === 7 || (x + ((y - 62) >> 3) * 17) % 40 === 0
    g.pset(x, y, seam ? rc[0] : ((x * 5 + y * 3) % 17 < 2 ? rc[2] : rc[1]))
  }
  // poça com reflexo neon
  for (let y = 70; y < 76; y++) for (let x = 112; x < 150; x++) {
    const d = ((x - 131) / 19) ** 2 + ((y - 73) / 3) ** 2
    if (d <= 1) g.pset(x, y, (x + y) % 7 === 0 ? hex('#ff7ae8') : (x + y) % 5 === 0 ? hex('#7ae8ff') : hex('#12102a'))
  }
  // gato na platibanda
  const cat = hex('#0a0816')
  g.rect(102, 54, 107, 58, cat); g.rect(107, 52, 110, 58, cat); px(g, [[107, 51], [109, 51]], cat)
  const tw = Math.round(Math.sin(A * Math.PI * 2) * 1.2)
  px(g, [[101, 56 + tw], [100, 55 + tw], [100, 54 + tw]], cat)
  px(g, [[108, 53]], hex(NEON)); px(g, [[109, 53]], hex(NEON))

  drawHatch(g, i, A, st)
}

// escotilha do telhado (esquerda) — lid abre com easing
const HX0 = 22, HX1 = 50, HY0 = 63, HY1 = 69
function openAmt(i) {
  const T = { 10: 0, 11: 0.35, 12: 0.85, 13: 1, 14: 1, 15: 1, 16: 1, 17: 0.55, 18: 0.1, 19: 0 }
  return T[i] !== undefined ? T[i] : 0
}
function drawHatch(g, i, A, st) {
  const o = st.mode === 'action' ? openAmt(i) : 0
  const m = ramp('#5a6592')
  // curb (frente da caixa)
  g.rect(HX0 - 2, HY1, HX1 + 2, HY1 + 5, m[1]); hline(g, HX0 - 2, HX1 + 1, HY1, m[3]); hline(g, HX0 - 2, HX1 + 1, HY1 + 4, m[0])
  for (let x = HX0; x < HX1; x += 4) px(g, [[x, HY1 + 2]], m[0])
  // interior quando aberto
  if (o > 0.05) {
    g.rect(HX0, HY0, HX1, HY1, hex('#06140f'))
    for (let y = HY0; y < HY1; y++) hline(g, HX0 + 1, HX1 - 2, y, (y - HY0) % 2 ? hex('#1f8a5a') : hex('#8ff5b8'))
    hline(g, HX0, HX1 - 1, HY0, hex('#06140f'))
  }
  // tampa
  const ang = o * 80 * Math.PI / 180
  const lh = Math.sin(ang) * 15, ld = Math.cos(ang) * (HY1 - HY0)
  const yb = HY0 + (o > 0.05 ? 0 : 0)
  // quad: borda de trás (HY0) fixa; borda da frente sobe e vai para trás
  const fy_ = HY0 + ld - lh
  const inset = Math.round(o * 2)
  g.poly([[HX0 + 1, HY0], [HX1 - 1, HY0], [HX1 - 1 - inset, fy_], [HX0 + 1 + inset, fy_]], m[2])
  hline(g, HX0 + 1, HX1 - 2, Math.round(fy_), m[3])
  hline(g, HX0 + 1 + inset, HX1 - 2 - inset, Math.round(fy_) - (o > 0.3 ? 0 : 0), m[3])
  // listras de perigo
  for (let k = 0; k < 7; k++) {
    const xx = HX0 + 3 + k * 4
    const yA = HY0 + 1, yB = Math.round(fy_) - 1
    if (yB > yA) { g.line(xx, yB, xx + 2, yA, k % 2 ? hex('#ffd84a') : hex('#1a1730'), 1) }
  }
  // led e maçaneta
  const unlocked = st.mode === 'action' && i >= 10
  px(g, [[HX0 + 2, Math.round(HY0 + (fy_ - HY0) * 0.5)]], unlocked ? NG : hex('#ff4a4a'))
  hline(g, HX0 + 12, HX0 + 16, Math.round(HY0 + (fy_ - HY0) * 0.6), m[0])
  vline(g, HX0 - 1, HY0, HY1, m[0]); vline(g, HX1, HY0, HY1, m[0])
}

// ---------- fx atrás: painel holográfico, feixe da escotilha ----------
const PX0 = 91, PY0 = 5, PX1 = 163, PY1 = 41
const CMD = '$ ./INFILTRATE.SH'
function panel(g, st) {
  const i = st.mode === 'action' && st.i < 19 ? st.i : -1
  const A = amb(st)
  // moldura holográfica (ligeiramente inclinada: lado direito mais baixo)
  const tilt = (x) => Math.round((x - PX0) / (PX1 - PX0) * 2)
  const glitch = i === 12 || i === 13 || i === 17
  // fundo translúcido
  for (let y = PY0; y < PY1; y++) for (let x = PX0; x < PX1; x++) {
    const yy = y + tilt(x)
    g.pset(x, yy, (y - PY0) % 2 ? hex('#07241d') : hex('#062019'))
  }
  for (let x = PX0; x < PX1; x++) { g.pset(x, PY0 + tilt(x), hex(NEON)); g.pset(x, PY1 - 1 + tilt(x), hex('#2faa6c')) }
  for (let y = PY0; y < PY1; y++) { g.pset(PX0, y + tilt(PX0), hex('#2faa6c')); g.pset(PX1 - 1, y + tilt(PX1 - 1), hex(NEON)) }
  px(g, [[PX0, PY0], [PX1 - 1, PY0 + 2], [PX0, PY1 - 1], [PX1 - 1, PY1 + 1]], WHITE)
  // barra de título
  g.rect(PX0 + 1, PY0 + 1 + 0, PX1 - 1, PY0 + 6, hex('#0f4a36'))
  mt(g, PX0 + 3, PY0 + 1, 'SHADOW@ROOF:~', hex('#c9ffd8'))
  px(g, [[PX1 - 5, PY0 + 3], [PX1 - 4, PY0 + 3]], hex('#ffd84a')); px(g, [[PX1 - 8, PY0 + 3]], hex('#ff5a7a'))
  const tx = PX0 + 3
  const n = i < 0 ? 0 : Math.min(CMD.length, Math.floor(CMD.length * ease(seg(i, 1.5, 9.2))))
  const typed = i < 0 ? '' : CMD.slice(0, n)
  const cursorOn = Math.sin(A * Math.PI * 4) > 0 || (i >= 2 && i <= 9)
  let y = PY0 + 9
  if (i < 0 || i < 2) {
    mt(g, tx, y, '$', NG); if (cursorOn) g.rect(tx + 8, y, tx + 10, y + 5, NG)
    if (i < 0 || i === 0) { /* repouso */ }
  } else {
    mt(g, tx, y, typed, NG)
    if (cursorOn && i <= 10) g.rect(tx + typed.length * 4, y, tx + typed.length * 4 + 3, y + 5, NG2)
  }
  if (i >= 9) {
    y += 7
    const f = i === 9 ? 0 : P.clamp((i - 10) / 3)
    const fill = Math.round(f * 12)
    mt(g, tx, y, '[', NG); mt(g, tx + 52, y, ']', NG)
    for (let k = 0; k < 12; k++) g.rect(tx + 4 + k * 4 - 0, y + 1, tx + 4 + k * 4 + 3, y + 4, k < fill ? (k === fill - 1 ? NG2 : NG) : hex('#0f3a2c'))
    mt(g, tx + 57, y, '%', NG)
  }
  if (i >= 11) { y += 7; const ok = i >= 12 || st.i === 11; mt(g, tx, y, 'ACCESS GRANTED', (i % 2 || i > 13) ? WHITE : NG2) }
  if (i >= 17) { y += 7; mt(g, tx, y, i >= 18 ? 'EXIT 0' : 'EXIT', NG) }
  // scanlines
  for (let yy = PY0; yy < PY1 + 2; yy += 3) for (let x = PX0 + 1; x < PX1 - 1; x++) if ((x + yy) % 2 === 0) { const c = g.get(x, yy); if (c) g.pset(x, yy, mix(c, '#000000', 0.25)) }
  // flash do Enter
  if (i === 9 || i === 10) {
    const k = i === 9 ? 0.32 : 0.18
    for (let yy = PY0; yy < PY1; yy++) for (let x = PX0; x < PX1; x++) g.pset(x, yy + tilt(x), mix(g.get(x, yy + tilt(x)), '#ffffff', k))
  }
  // projeção: cone fino do painel até o teclado
  if (i >= 1 && i <= 12) {
    for (let k = 0; k < 6; k++) { const yy = 43 + k * 2; if ((k + i) % 2) g.pset(88 + k, yy, hex('#2faa6c')) }
  }
}
function beam(g, st) {
  if (st.mode !== 'action') return
  const i = st.i, o = openAmt(i)
  if (o < 0.3) return
  const A = i / 19
  const bw = 12 + (o > 0.9 ? 2 : 0)
  const cx = (HX0 + HX1) / 2
  const k = o
  for (let y = 4; y < HY0; y++) {
    const f = (HY0 - y) / (HY0 - 4)
    const hw = 8 + f * 8
    for (let x = Math.floor(cx - hw); x <= cx + hw; x++) {
      const d = Math.abs(x - cx) / hw
      const dens = (1 - f * 0.65) * (1 - d * d) * 0.6 * k
      if (P.bt(x, y) < dens) g.pset(x, y, d < 0.4 ? hex('#9dffc6') : hex('#2fd88a'))
    }
  }
  // 0/1 subindo no feixe
  for (let n = 0; n < 9; n++) {
    const y = HY0 - 4 - ((n * 7 + i * 4) % 52)
    const x = cx - 10 + ((n * 5) % 20)
    mt(g, Math.round(x), y, n % 2 ? '1' : '0', n % 3 ? NG : WHITE)
  }
  // brilho na boca da escotilha
  for (let x = HX0; x < HX1; x++) if (P.bt(x, HY0) < 0.8 * k) g.pset(x, HY0 - 1, hex('#c9ffd8'))
}
function fxBack(g, st) {
  panel(g, st)
  beam(g, st)
}

// ---------- fx na frente ----------
function glitchBands(g, bands) {
  for (const [y0, y1, dx] of bands) {
    for (let y = y0; y < y1; y++) {
      if (y < 0 || y >= g.h) continue
      const row = g.px.slice(y * g.w, (y + 1) * g.w)
      for (let x = 0; x < g.w; x++) {
        const sx = x - dx
        g.px[y * g.w + x] = sx >= 0 && sx < g.w ? row[sx] : row[x]
      }
      // franja magenta nas bordas deslocadas
      for (let x = 2; x < g.w - 2; x++) if (row[x] !== row[x - 1] && P.bt(x, y) < 0.18) g.pset(x + (dx > 0 ? dx + 1 : dx - 1), y, hex(dx > 0 ? '#ff4fd8' : '#4fe8ff'))
    }
  }
}
const GL_BANDS = {
  12: [[50, 52, 2]],
  13: [[40, 46, 4], [52, 55, -5], [60, 64, 3]],
  14: [[36, 39, -3], [44, 50, 6], [56, 59, -4]],
  15: [[46, 49, 3]],
  17: [[42, 47, 3], [55, 58, -4]],
  18: [[50, 52, -2]],
}
const PIPES = '|$|>|1|0|#|'
function fxFront(g, st) {
  if (st.mode !== 'action') return
  const i = st.i, cx = 82
  // ondinhas de dados saindo das mãos ao digitar
  if (i >= 2 && i <= 9) {
    for (let k = 0; k < 4; k++) {
      const yy = 52 - ((i * 3 + k * 5) % 14)
      g.pset(cx - 10 + k * 7 + ((i + k) % 3), yy, k % 2 ? NG : NGD)
    }
  }
  // flash de ACCESS GRANTED grande (tela cheia, canto superior esquerdo)
  if (i >= 11 && i <= 15) {
    const sh = i === 12 ? 2 : i === 13 ? -3 : 0
    const s = 'ACCESS GRANTED'
    const col = i === 11 ? WHITE : NG
    L.text(g, 4 + sh, 9, s, col, 1, hex('#05120c'))
    if (i === 11 || i === 13) { for (let x = 4; x < 90; x += 2) g.pset(x + sh, 9 + ((x >> 1) % 7), WHITE) }
    hline(g, 4, 88, 18, NGD)
    if (i === 12) hline(g, 4, 60, 8, hex('#ff4fd8'))
  }
  // pipes saindo do corpo para a escotilha e voltando
  const out = { 13: 0.3, 14: 0.7, 15: 1.0 }, back = { 16: 0.7, 17: 0.2 }
  const H0 = [cx, 52], H1 = [(HX0 + HX1) / 2, 64]
  const pos = (p) => [H0[0] + (H1[0] - H0[0]) * p, H0[1] + (H1[1] - H0[1]) * p - Math.sin(Math.PI * p) * 18]
  if (out[i] !== undefined || back[i] !== undefined) {
    const isOut = out[i] !== undefined
    const head = isOut ? out[i] : back[i]
    for (let k = 0; k < 11; k++) {
      const p = isOut ? head - 0.07 * k : head + 0.07 * k
      if (p < 0 || p > 1) continue
      const [x, y] = pos(p)
      const ch = PIPES[k % PIPES.length]
      const col = k === 0 ? WHITE : k % 3 === 0 ? NG2 : k < 6 ? NG : NGD
      L.FONT.draw(g, Math.round(x - 1), Math.round(y - 3), ch, col, 1)
      if (k < 4) { g.pset(x + (isOut ? 3 : -3), y, NGD) }
    }
  }
  // onda de reconstrução ao reaparecer
  if (i === 17 || i === 18) {
    const k = i === 17 ? 0 : 1
    g.ring(cx, 62, 6 + k * 8, 1, hex('#9dffc6'), 0.5, 0.25)
    hline(g, cx - 12, cx + 12, 36 + k * 22, NG2)
  }
  // faíscas na batida da tampa
  if (i === 18) for (let n = 0; n < 6; n++) g.pset(36 + (n - 3) * 5, 63 - (n % 3), n % 2 ? WHITE : hex('#ffd84a'))
  // glitch de linhas por cima de tudo
  if (GL_BANDS[i]) glitchBands(g, GL_BANDS[i])
}

// ---------- hero com glitch/dissolve ----------
function drawVanish(g, tmp, v, i) {
  for (let y = 0; y < tmp.h; y++) {
    const gy = y + tmp.oy
    const chunk = Math.floor(gy / 2)
    const r = hash(chunk * 3.1 + i)
    const dx = Math.round((hash(chunk * 7.7 + i * 2.3) - 0.5) * 16 * Math.sin(Math.PI * Math.min(1, v)) * (v > 0.05 ? 1 : 0))
    for (let x = 0; x < tmp.w; x++) {
      const c = tmp.px[y * tmp.w + x]
      if (!(c >>> 24)) continue
      const gx = x + tmp.ox
      // acima do limiar do chunk: some
      if (v >= 1 || r < v * 1.25 - 0.1) {
        // pixels que sobram viram riscos verdes (pipe)
        if (v < 1 && P.bt(gx, gy) < 0.15 && r < v * 1.25 + 0.1) { g.pset(gx + dx, gy, NG); g.pset(gx + dx, gy + 1, NGD) }
        continue
      }
      const tint = v > 0.05 && hash(gx * 1.3 + gy * 9.1 + i) < v * 0.6
      g.pset(gx + dx, gy, tint ? (hash(gx + gy) > 0.5 ? NG : hex('#8a4fd8')) : c)
    }
  }
}

module.exports = {
  id: 'shell', name: 'Shadow Operator', lang: 'Shell', langs: ['Haskell', 'Lua', 'Perl'], color: '#89e051', accent: '#5ef28b',
  sceneName: 'Telhados Neon', action: 'Digita ./INFILTRATE.SH no terminal holográfico, a escotilha abre e ele viaja por um pipe',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    const o = { pal, hat, torso, held, sleeve: '#5a68a8', armsBehind: true }
    if (!p.van) { L.hero(g, cx, fy, o, p); return }
    if (p.van >= 1) return
    const tmp = new P.Buf(g.w, g.h)
    tmp.ox = g.ox; tmp.oy = g.oy
    L.hero(tmp, cx, fy, o, p)
    drawVanish(g, tmp, p.van, st.i)
  },
}
