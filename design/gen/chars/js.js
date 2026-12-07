// Storm Sorcerer (JavaScript) — Torre de Relâmpagos
// Ação: invoca uma Promise. Primeiro tenta e dá "UNDEFINED", depois ergue as mãos (PENDING...), a nuvem carrega,
// três relâmpagos encadeados (callback hell: .THEN().THEN().THEN()) acendem as bobinas em cascata e RESOLVE() explode no céu.
const L = require('../lib')
const { P, hex, ramp, mix, shRect, ell, px, hline, vline, thick, shadow } = L

const YEL = '#f1e05a'
const pal = { skin: '#f4c9a0', cloth: YEL, trim: '#2b2540', pants: '#3a2f58', boots: '#2a2140', eye: hex('#1b1530') }
const ease = (x) => x * x * (3 - 2 * x)
const seg = (t, a, b) => P.clamp((t - a) / (b - a))
const amb = (st) => (st.mode === 'idle' ? st.t : st.i / (st.n - 1))
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const WH = hex('#ffffff'), Y1 = hex('#fff6a8'), Y2 = hex('#ffe14a'), Y3 = hex('#e8a82a'), CY = hex('#9df0ff')

// micro fonte 3x5
const MF = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', '.': '000000000000010', '(': '001010010010001', ')': '100010010010100', ' ': '000000000000000', '!': '010010010000010',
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

// estruturas: [x, topo, tipo]
const TW = { P1: [26, 30], P2: [112, 34], R: [140, 14] }
// quando cada estrutura acende (frame) e quando o relâmpago cai
const LIT = { P1: 9, P2: 11, R: 13 }

// ---------- pose ----------
function pose(st) {
  const i = st.i
  if (st.mode === 'idle') {
    const bob = i >= 3 && i <= 8 ? 1 : 0
    return { dy: 0, head: [0, bob], eyes: i === 8 ? 'blink' : 'open', mouth: 'smile', lArm: [-2, 8], rArm: [2, 8], hairUp: i % 4 < 2 ? 0 : 1, sparks: i % 3, idle: true, i }
  }
  const T = {
    0: [0, 0, 0, [-2, 8], [2, 8], 0, 'open', 'smile', 0],
    1: [1, 0, 0, [-3, 6], [3, 6], 0, 'open', 'smile', 0],
    2: [2, 1, 0, [-4, 2], [4, 2], 1, 'wide', 'open', 0],
    3: [2, 1, 0, [-6, -1], [6, -1], 0, 'wide', 'open', 1],
    4: [1, 1, 0, [-6, -9], [6, -9], 0, 'wide', 'open', 2],
    5: [0, 1, 0, [-4, -14], [4, -14], 0, 'wide', 'open', 3],
    6: [0, 1, 0, [-3, -16], [3, -16], 0, 'angry', 'open', 4],
    7: [0, 1, 0, [-3, -17], [3, -17], 0, 'angry', 'open', 4],
    8: [0, 1, 0, [-3, -16], [3, -16], 0, 'angry', 'open', 4],
    9: [1, 2, -1, [-9, -12], [4, -15], 0, 'wide', 'open', 4],
    10: [1, 2, -1, [-9, -12], [7, -11], 0, 'wide', 'open', 4],
    11: [1, 2, 1, [8, -12], [10, -8], 0, 'wide', 'open', 4],
    12: [1, 2, 1, [8, -12], [11, -8], 0, 'wide', 'open', 4],
    13: [0, 2, 0, [-5, -13], [5, -13], 0, 'wide', 'open', 4],
    14: [0, 2, 0, [-9, -8], [9, -8], 0, 'wide', 'open', 4],
    15: [0, 2, 0, [-9, -9], [9, -9], 0, 'wide', 'open', 4],
    16: [0, 1, 0, [-6, -2], [6, -2], 0, 'open', 'smile', 2],
    17: [0, 0, 0, [-4, 4], [4, 4], 0, 'open', 'smile', 1],
    18: [0, 0, 0, [-3, 7], [3, 7], 0, 'open', 'smile', 0],
    19: [0, 0, 0, [-2, 8], [2, 8], 0, 'open', 'smile', 0],
  }
  const [dy, stance, lean, lA, rA, hy, eyes, mouth, hairUp] = T[i]
  const tr = i >= 6 && i <= 8 ? (i % 2 ? 1 : 0) : 0
  return { dy, stance, lean, lArm: [lA[0], lA[1] + tr], rArm: [rA[0], rA[1] - tr], head: [0, hy], eyes, mouth, hairUp, i, sparks: i >= 3 && i <= 15 ? 2 : 0 }
}

// ---------- peças do herói ----------
function hair(g, hx, hy, ctx) {
  const h = ramp('#ffe14a'), p = ctx.pose
  const up = p.hairUp || 0
  // calota
  g.rect(hx + 1, hy - 1, hx + 11, hy + 1, h[2])
  g.rect(hx - 1, hy + 1, hx + 13, hy + 3, h[2])
  g.rect(hx - 1, hy + 3, hx + 1, hy + 7, h[1]); g.rect(hx + 11, hy + 3, hx + 13, hy + 7, h[1])
  hline(g, hx + 1, hx + 5, hy - 1, h[3]); hline(g, hx, hx + 3, hy + 1, h[3])
  // franja em zigue-zague
  px(g, [[hx + 2, hy + 3], [hx + 5, hy + 3], [hx + 8, hy + 3], [hx + 10, hy + 3]], h[1])
  // espetos eletrizados
  const spikes = [[0, -1, 5], [2, 0, 7], [4, 0, 6], [6, 0, 8], [8, 0, 6], [10, 0, 7], [12, 0, 4]]
  spikes.forEach(([dx, , len], k) => {
    const l = len + up * 1.5 + (up > 0 ? ((k + p.i) % 2) : 0)
    const lean = (k - 3) * (1 + up * 0.35)
    const bx = hx + dx, by = hy - 1
    g.poly([[bx - 1, by + 1], [bx + 2, by + 1], [bx + lean * 0.9 + 0.5, by - l]], k % 2 ? h[2] : h[3])
    px(g, [[bx + 1, by]], h[1])
    if (up > 0 && (k + p.i) % 3 === 0) g.pset(bx + lean * 0.9 + 0.5, by - l - 1, WH)
  })
  // mechas laterais arrepiadas
  const sd = 1 + up
  px(g, [[hx - 2, hy + 3], [hx - 3, hy + 2 - (up > 1 ? 1 : 0)], [hx - 2 - (up ? 1 : 0), hy + 5]], h[2])
  px(g, [[hx + 14, hy + 3], [hx + 15, hy + 2 - (up > 1 ? 1 : 0)], [hx + 14 + (up ? 1 : 0), hy + 5]], h[1])
  void sd
}
function hat(g, hx, hy, ctx) {
  // óculos de aviador na testa + capuz amassado atrás do pescoço
  const br = ramp('#b8863a'), gl = ramp('#8fe6ff')
  hline(g, hx - 1, hx + 12, hy + 1, hex('#5a3a22'))
  for (const ex of [hx + 1, hx + 7]) {
    g.rect(ex, hy + 1, ex + 5, hy + 5, br[2])
    g.rect(ex + 1, hy + 2, ex + 4, hy + 4, gl[2])
    px(g, [[ex + 1, hy + 2], [ex + 2, hy + 2]], gl[3]); px(g, [[ex + 3, hy + 3]], gl[1])
    px(g, [[ex, hy + 1]], br[3]); px(g, [[ex + 4, hy + 4]], br[1])
  }
  hline(g, hx + 5, hx + 7, hy + 2, br[1])
  // capuz bunched
  const c = ramp(YEL)
  g.poly([[hx - 3, hy + 12], [hx - 1, hy + 10], [hx + 1, hy + 13], [hx + 1, hy + 17], [hx - 3, hy + 16]], c[2])
  g.poly([[hx + 15, hy + 12], [hx + 13, hy + 10], [hx + 11, hy + 13], [hx + 11, hy + 17], [hx + 15, hy + 16]], c[1])
  px(g, [[hx - 2, hy + 12], [hx - 2, hy + 13]], c[3])
}
function torso(g, ctx, b) {
  const c = ramp(YEL), dk = ramp('#2b2540'), cx = ctx.cx + ctx.lean
  // gola alta e zíper/botões
  hline(g, b.tx0, b.tx1 - 1, b.ty0, c[3]); hline(g, b.tx0 + 1, b.tx1 - 2, b.ty0 + 1, c[1])
  vline(g, cx, b.ty0 + 2, b.ty1 - 1, dk[1])
  for (const y of [b.ty0 + 4, b.ty0 + 8]) px(g, [[cx + 1, y]], hex('#b8863a'))
  // emblema JS
  g.rect(cx - 5, b.ty0 + 3, cx + 0, b.ty0 + 9, hex('#1b1530'))
  mt2(g, cx - 5, b.ty0 + 3)
  // bolso com aba
  g.rect(cx + 2, b.ty0 + 7, cx + 6, b.ty0 + 11, c[1]); hline(g, cx + 2, cx + 5, b.ty0 + 7, c[3]); hline(g, cx + 2, cx + 5, b.ty0 + 8, c[0])
  // cinto
  const y = b.ty1 - 4
  g.rect(b.tx0, y, b.tx1, y + 2, dk[2]); hline(g, b.tx0, b.tx1 - 1, y, dk[3])
  g.rect(cx - 1, y, cx + 2, y + 2, hex('#e8a82a')); px(g, [[cx - 1, y]], hex('#fff6a8'))
  // abas da barra
  g.poly([[b.tx0, b.ty1 - 1], [b.tx0 - 2, b.ty1 + 3], [b.tx0 + 3, b.ty1 + 1]], c[2])
  g.poly([[b.tx1, b.ty1 - 1], [b.tx1 + 2, b.ty1 + 3], [b.tx1 - 3, b.ty1 + 1]], c[1])
  // faixa amarela nas botas (reflexiva)
  hline(g, ctx.cx - 6 - (ctx.pose.stance || 0), ctx.cx - 2 - (ctx.pose.stance || 0), ctx.fy - 1, hex('#f1e05a'))
  hline(g, ctx.cx + 2 + (ctx.pose.stance || 0), ctx.cx + 6 + (ctx.pose.stance || 0), ctx.fy - 1, hex('#f1e05a'))
}
function mt2(g, x, y) { // "JS" 3x5 em amarelo dentro do selo (J + S)
  const Jg = '001001001101010', Sg = '011100010001110'
  for (let k = 0; k < 15; k++) { if (Jg[k] === '1') g.pset(x + 0 + (k % 3), y + 1 + ((k / 3) | 0), hex('#ffe14a')) }
  for (let k = 0; k < 15; k++) { if (Sg[k] === '1') g.pset(x + 3 + (k % 3) - 0, y + 1 + ((k / 3) | 0), hex('#ffe14a')) }
}
function zig(g, x0, y0, x1, y1, seed, col, jag = 2) {
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3))
  let ax = x0, ay = y0
  for (let k = 1; k <= n; k++) {
    const t = k / n
    const bx = x0 + (x1 - x0) * t + (k < n ? (hash(seed + k) - 0.5) * jag * 2 : 0)
    const by = y0 + (y1 - y0) * t + (k < n ? (hash(seed + k * 3.3) - 0.5) * jag * 2 : 0)
    g.line(ax, ay, bx, by, col, 1)
    ax = bx; ay = by
  }
}
function held(g, ctx) {
  const p = ctx.pose, sk = ctx.skin
  const gl = ramp('#2b2540')
  for (const h of [ctx.hL, ctx.hR]) {
    g.rect(h[0] - 0, h[1] - 0, h[0] + 3, h[1] + 3, gl[2]); px(g, [[h[0], h[1]]], gl[3]); px(g, [[h[0] + 2, h[1] + 2]], gl[0])
    px(g, [[h[0] + 1, h[1] + 1]], Y2)
  }
  // faíscas nas mãos
  if (p.sparks) {
    ;[ctx.hL, ctx.hR].forEach((h, k) => {
      const s = (p.i * 3 + k * 5)
      for (let n = 0; n < 3; n++) {
        const a = hash(s + n) * 6.28, r = 3 + hash(s + n * 2) * 3
        zig(g, h[0] + 1, h[1] + 1, h[0] + 1 + Math.cos(a) * r, h[1] + 1 + Math.sin(a) * r, s + n, n % 2 ? WH : Y2, 1)
      }
    })
  }
  // bola de energia entre as mãos
  if (!p.idle && p.i >= 5 && p.i <= 8) {
    const mx = (ctx.hL[0] + ctx.hR[0]) / 2 + 1.5, my = Math.min(ctx.hL[1], ctx.hR[1]) - 4 - (p.i - 5)
    const r = 2 + (p.i - 5) * 0.9 + (p.i % 2) * 0.5
    ell(g, mx, my, r + 2, r + 2, mix(Y2, '#000000', 0.5))
    ell(g, mx, my, r + 1, r + 1, Y3)
    ell(g, mx, my, r, r, Y2)
    ell(g, mx - 0.5, my - 0.5, r * 0.55, r * 0.55, Y1)
    px(g, [[mx - 1, my - 1]], WH)
    zig(g, ctx.hL[0] + 2, ctx.hL[1], mx - r, my, p.i, WH, 1)
    zig(g, ctx.hR[0] + 1, ctx.hR[1], mx + r, my, p.i + 9, WH, 1)
  }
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
const litAmt = (st, key) => {
  if (st.mode !== 'action') return 0
  const f = st.i - LIT[key]
  if (f < 0) return 0
  if (st.i >= 18) return st.i === 18 ? 0.4 : 0
  return f < 1 ? 1 : 0.65 + 0.35 * ((st.i + (key === 'R' ? 1 : 0)) % 2)
}
function structure(g, key, x, top, st, A) {
  const lit = litAmt(st, key)
  const st1 = ramp('#6a6a8a'), cu = ramp('#c8742a')
  if (key === 'R') {
    // para-raios alto: torre treliçada + haste
    for (let y = top + 6; y < 62; y += 5) { hline(g, x - 3, x + 3, y, st1[1]); g.line(x - 3, y, x + 3, y + 5, st1[1], 1) }
    vline(g, x - 3, top + 6, 61, st1[3]); vline(g, x + 3, top + 6, 61, st1[0]); vline(g, x - 2, top + 6, 61, st1[2]); vline(g, x + 2, top + 6, 61, st1[1])
    vline(g, x, top, top + 6, st1[3]); px(g, [[x, top - 1]], lit ? WH : st1[3])
    g.rect(x - 4, 60, x + 5, 63, st1[1]); hline(g, x - 4, x + 4, 60, st1[3])
  } else {
    // pilar de pedra com bobina de cobre
    const pw = key === 'P1' ? 4 : 3
    g.rect(x - pw, top + 12, x + pw + 1, 62, st1[2]); vline(g, x - pw, top + 12, 61, st1[3]); vline(g, x + pw, top + 12, 61, st1[1])
    for (let y = top + 16; y < 60; y += 6) hline(g, x - pw, x + pw, y, st1[1])
    g.rect(x - pw - 1, 60, x + pw + 2, 63, st1[1]); hline(g, x - pw - 1, x + pw + 1, 60, st1[3])
    // bobina
    g.rect(x - 1, top + 4, x + 2, top + 12, st1[0])
    for (let y = top + 5; y < top + 12; y += 2) { hline(g, x - 3, x + 3, y, lit && (y + st.i) % 4 < 2 ? Y1 : cu[2]); hline(g, x - 3, x + 3, y + 1, cu[1]) }
    px(g, [[x - 3, top + 5], [x - 3, top + 7]], cu[3])
    ell(g, x + 0.5, top + 2, 3, 3, lit ? Y2 : st1[2])
    px(g, [[x - 1, top + 1]], lit ? WH : st1[3])
  }
  if (lit > 0) halo(g, x + 0.5, top + 1, 3, 15 + lit * 5, lit > 0.9 ? Y1 : Y2, 0.5)
  // eletrodo faísca ocioso
  if (st.mode === 'idle' && ((st.i + key.length * 3) % 5 === 0)) {
    zig(g, x, top - 1, x + (hash(st.i + x) - 0.5) * 8, top - 4 - hash(st.i * 2 + x) * 3, st.i + x, CY, 1)
  }
}
function cable(g, x0, x1, st, key) {
  const lit = litAmt(st, key)
  const c = mix(hex('#4a3a2a'), Y2, lit * 0.8)
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) {
    const t = (x - x0) / (x1 - x0)
    const y = 64 + Math.round(Math.sin(t * Math.PI) * 6) + 2 * 0
    g.pset(x, y, (lit > 0 && (x + st.i * 2) % 6 < 2) ? Y1 : c)
    g.pset(x, y + 1, mix(hex('#201830'), c, 0.4))
  }
}
function sceneBg(g, t, st) {
  const A = amb(st)
  const i = st.mode === 'action' ? st.i : 0
  const charge = st.mode === 'action' ? ease(seg(i, 2, 8)) * (1 - seg(i, 15, 18)) : 0
  const flash = st.mode === 'action' && i >= 9 && i <= 15
  L.skyBands(g, 0, 60, [hex('#0e0a24'), hex('#1b1440'), hex('#2e2260'), hex('#48387e'), hex('#6a4c92')])
  // montanhas distantes com borda iluminada
  const mtn = ['#161236', '#1f1a4c'].map(hex)
  for (let x = 0; x < 165; x++) {
    const h1 = 40 + Math.round(Math.sin(x * 0.07 + 1) * 5 + Math.sin(x * 0.19) * 2)
    g.rect(x, h1, x + 1, 60, mtn[0])
    const h2 = 48 + Math.round(Math.sin(x * 0.05 + 3) * 4 + Math.sin(x * 0.13 + 2) * 2)
    g.rect(x, h2, x + 1, 60, mtn[1])
    if (P.bt(x, h2) < 0.9) g.pset(x, h2, hex('#3a3280'))
  }
  // chuva (colunas periódicas: loop perfeito)
  const rr = P.rng(2)
  for (let c = 0; c < 22; c++) {
    const x0 = Math.floor(rr() * 165), ph = rr() * 26
    for (let m = 0; m < 3; m++) {
      const y = ((ph + m * 26 + A * 26) % 78)
      const yy = y % 26
      g.pset(x0 - yy * 0.25, y, hex('#7f94d8')); g.pset(x0 - yy * 0.25 - 0.4, y + 1, hex('#5a6ab8'))
    }
  }
  // nuvens de tempestade em camadas
  const cl = ['#15112f', '#241d4c', '#39306a', '#554a8a'].map(hex)
  const blobs = [[10, 2, 20], [32, 6, 18], [56, 3, 22], [82, 6, 24], [108, 4, 22], [132, 7, 20], [156, 3, 20], [20, 14, 12], [46, 15, 13], [72, 17, 12], [98, 16, 13], [122, 16, 14], [146, 15, 13], [162, 12, 10]]
  for (const [bx, by, r] of blobs) g.blob(bx, by, r, cl[0], 1, 0.0, 0.55)
  for (const [bx, by, r] of blobs) g.blob(bx, by - 2, r * 0.8, cl[1], 1, 0.25, 0.5)
  for (const [bx, by, r] of blobs) g.blob(bx - 3, by - 4, r * 0.5, cl[2], 1, 0.3, 0.45)
  g.blob(82, 8, 26, cl[3], 0.0, 0, 0.5)
  // brilho amarelo interno que cresce com a carga
  const pulse = 0.5 + 0.5 * Math.sin(A * Math.PI * 4)
  if (charge > 0 || (st.mode === 'idle' && st.i === 6)) {
    const k = st.mode === 'idle' ? 0.22 : charge * (0.5 + 0.2 * (i % 2))
    for (let y = 0; y < 22; y++) for (let x = 40; x < 125; x++) {
      const d = Math.hypot((x - 82) / 42, (y - 8) / 12)
      if (d < 1 && P.bt(x, y) < (1 - d) * k) g.pset(x, y, d < 0.45 ? Y1 : Y3)
    }
  }
  void pulse
  // veias de raio dentro da nuvem
  if (charge > 0.3 && i < 15) for (let n = 0; n < 3; n++) zig(g, 60 + hash(i + n) * 40, 4 + n * 4, 70 + hash(i * 2 + n) * 40, 6 + n * 5, i + n * 7, Y1, 1)

  // colina e chão
  const gr = ['#14201f', '#1c322b', '#2a4a38', '#3f6a4a'].map(hex)
  for (let y = 58; y < 78; y++) for (let x = 0; x < 165; x++) {
    const edge = y === 58
    g.pset(x, y, edge ? gr[3] : ((x * 3 + y * 7) % 13 < 2 ? gr[2] : ((y - 58) > 9 && (x + y) % 11 < 2 ? gr[0] : gr[1])))
  }
  // plataforma de pedra circular sob o herói
  const sp = ['#2a2a44', '#40405e', '#5a5a80', '#7a7aa4'].map(hex)
  for (let y = 62; y < 77; y++) for (let x = 56; x < 108; x++) {
    const d = ((x - 82) / 26) ** 2 + ((y - 70) / 7) ** 2
    if (d <= 1) g.pset(x, y, d > 0.82 ? sp[0] : (x + y) % 6 === 0 ? sp[3] : sp[2] - 0 === 0 ? sp[1] : sp[1])
  }
  g.ring(82, 70, 17, 1, hex('#e8a82a'), 0.55, 0.27)
  // estruturas e cabos
  cable(g, TW.P1[0], 62, st, 'P1'); cable(g, TW.P2[0], 102, st, 'P2'); cable(g, TW.R[0], 104, st, 'R')
  structure(g, 'P1', TW.P1[0], TW.P1[1], st, A)
  structure(g, 'P2', TW.P2[0], TW.P2[1], st, A)
  structure(g, 'R', TW.R[0], TW.R[1], st, A)
  void flash
  // pedras e capim
  for (const [x, y] in { 0: 0 }) void x
  for (const [sx, sy] of [[8, 66], [40, 72], [124, 70], [156, 74], [148, 64]]) { g.rect(sx, sy, sx + 4, sy + 2, gr[0]); hline(g, sx, sx + 3, sy, gr[2]) }
  for (let x = 4; x < 165; x += 9) { if (x > 52 && x < 112) continue; vline(g, x, 66 + (x % 5), 67 + (x % 5), gr[3]) }
}

// ---------- efeitos ----------
function boltDraw(g, x0, y0, x1, y1, seed, w, jag) {
  const n = Math.max(3, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4))
  const pts = [[x0, y0]]
  for (let k = 1; k < n; k++) {
    const t = k / n
    pts.push([x0 + (x1 - x0) * t + (hash(seed + k) - 0.5) * jag * 2, y0 + (y1 - y0) * t + (hash(seed + k * 3.3) - 0.5) * jag * 1.2])
  }
  pts.push([x1, y1])
  for (let k = 0; k < pts.length - 1; k++) g.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], Y2, w + 2)
  for (let k = 0; k < pts.length - 1; k++) g.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], Y1, w + 1)
  for (let k = 0; k < pts.length - 1; k++) g.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], WH, Math.max(1, w - 1))
  // ramificações
  for (const k of [2, 4]) if (pts[k]) {
    const dir = hash(seed + k * 9) > 0.5 ? 1 : -1
    zig(g, pts[k][0], pts[k][1], pts[k][0] + dir * (6 + hash(seed + k) * 5), pts[k][1] + 7, seed + k, Y1, 1.5)
  }
}
function arcDraw(g, x0, y0, x1, y1, lift, seed, w) {
  const n = 14, pts = []
  for (let k = 0; k <= n; k++) {
    const t = k / n
    pts.push([x0 + (x1 - x0) * t + (k && k < n ? (hash(seed + k) - 0.5) * 3 : 0), y0 + (y1 - y0) * t - Math.sin(Math.PI * t) * lift + (k && k < n ? (hash(seed + k * 2.1) - 0.5) * 4 : 0)])
  }
  for (let k = 0; k < n; k++) g.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], Y2, w + 1)
  for (let k = 0; k < n; k++) g.line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], WH, w)
}
function fxBack(g, st) {
  if (st.mode !== 'action') return
  const i = st.i
  // PENDING...
  if (i >= 4 && i <= 8) {
    const dots = '.'.repeat((i % 3) + 1)
    L.text(g, 82 - 28, 2, 'PENDING' + dots, hex('#ffe14a'), 1, hex('#1b1430'))
  }
  // bolhinha UNDEFINED (primeira tentativa que falha)
  if (i === 2 || i === 3) {
    const k = i === 2 ? 0 : 1
    const y = 22 - k * 3
    L.text(g, 82 - 18 + k * 2, y, 'UNDEFINED', i === 2 ? hex('#ff8a6a') : hex('#a86a5a'), 1, hex('#1b1430'))
    px(g, [[82, y + 9], [82, y + 10]], hex('#ff8a6a'))
  }
  // relâmpagos encadeados
  const top = (k) => [TW[k][0], TW[k][1] - 2]
  if (i === 9 || i === 10) boltDraw(g, TW.P1[0] + 16, 3, ...top('P1'), i * 3, 2, 5)
  if (i === 10 || i === 11) arcDraw(g, TW.P1[0], TW.P1[1] - 2, TW.P2[0], TW.P2[1] - 2, 20, i * 5, 1)
  if (i === 11 || i === 12) boltDraw(g, TW.P2[0] - 12, 3, ...top('P2'), i * 3, 2, 5)
  if (i === 12 || i === 13) arcDraw(g, TW.P2[0], TW.P2[1] - 2, TW.R[0], TW.R[1] - 2, 14, i * 5, 1)
  if (i === 13 || i === 14) boltDraw(g, TW.R[0] - 8, 2, ...top('R'), i * 3, 3, 6)
  // colunas de energia das três bobinas para a nuvem (explosão final)
  if (i >= 14 && i <= 16) {
    const f = (i - 14) / 3
    for (const key of ['P1', 'P2', 'R']) {
      const [x, top_] = TW[key]
      for (let y = 0; y < top_ - 2; y++) {
        const w = 1 + (y % 3 === 0 ? 1 : 0)
        if (P.bt(x, y) < 1 - f * 0.6) { g.rect(x - w - 1, y, x + w + 2, y + 1, Y2); g.rect(x - w + 1, y, x + w, y + 1, WH) }
      }
    }
  }
}
function flashAll(g, k) {
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) g.pset(x, y, mix(g.get(x, y), '#ffd84a', k))
}
function fxFront(g, st) {
  if (st.mode !== 'action') return
  const i = st.i
  const F = { 9: 0.12, 11: 0.1, 13: 0.26, 14: 0.34, 15: 0.08 }
  if (F[i]) flashAll(g, F[i])
  // estalos no chão ao redor da plataforma
  if (i >= 9 && i <= 15) {
    for (let n = 0; n < 5; n++) {
      const a = hash(i * 7 + n) * 6.28, r = 12 + hash(i + n * 3) * 22
      const x = 82 + Math.cos(a) * r, y = 68 + Math.sin(a) * r * 0.3
      zig(g, x, y, x + (hash(n + i) - 0.5) * 8, y - 3 - hash(n) * 4, i * 5 + n, n % 2 ? WH : Y2, 1)
    }
  }
  // .THEN() nas bobinas (callback hell)
  const lab = (key, f0) => {
    if (i >= f0 && i <= f0 + 3) { const [x, top] = TW[key]; const s = '.THEN()'; const xx = Math.round(x - mw(s) / 2); mt(g, Math.max(1, Math.min(164 - mw(s), xx)), top + 18 + (i - f0), s, i === f0 ? WH : Y2) }
  }
  lab('P1', 9); lab('P2', 11); lab('R', 13)
  // RESOLVE() final
  if (i >= 14 && i <= 18) {
    const s = 'RESOLVE()'
    const sc = 2
    const w = L.FONT.width(s) * sc
    const jit = i === 14 ? 3 : i === 15 ? -2 : 0
    const y = 22 + (i >= 17 ? (i - 16) * 3 : 0)
    if (i <= 17) {
      L.text(g, Math.round(82 - w / 2) + jit, y, s, i === 14 ? WH : Y2, sc, hex('#2a1a50'))
      // letras faiscando
      for (let n = 0; n < 8; n++) g.pset(82 - w / 2 + hash(i + n) * w, y + hash(i * 3 + n) * 14, WH)
    } else {
      // dissolve: letras caem em pixels
      for (let n = 0; n < 40; n++) g.pset(82 - w / 2 + hash(n) * w, y + hash(n * 3) * 14 + 6, n % 2 ? Y2 : Y3)
    }
  }
  // anéis de energia a partir do herói
  if (i >= 13 && i <= 17) {
    const k = (i - 13) / 4
    g.ring(82, 66, 8 + k * 50, 1, k < 0.5 ? WH : Y2, 1 - k * 0.7, 0.22)
  }
}

module.exports = {
  id: 'js', name: 'Storm Sorcerer', lang: 'JavaScript', langs: ['PHP', 'CoffeeScript'], color: '#f1e05a', accent: '#ffd84a',
  sceneName: 'Torre de Relâmpagos', action: 'Invoca uma Promise: PENDING, três relâmpagos encadeados (.THEN) e RESOLVE()',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    L.hero(g, cx, fy, { pal, hair, hat, torso, held, sleeve: '#d8c540' }, p)
  },
}
