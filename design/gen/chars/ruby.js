// Gem Witch (Ruby) — Caverna de Cristais
// Ação: "gem install" — conjura uma gema bruta, três raios (cajado + cristais da caverna) a lapidam faceta por faceta,
// a joia sobe girando, solta o "ding" (estrelas e anel de brilho) e o terminal confirma INSTALLED!
const L = require('../lib')
const { P, hex, ramp, mix, shRect, ell, shEll, px, hline, vline, thick, text, textC } = L

const ease = (x) => x * x * (3 - 2 * x)
const seg = (t, a, b) => P.clamp((t - a) / (b - a))
const TAU = Math.PI * 2
const lerp = (a, b, k) => a + (b - a) * k

const RUBY = '#CC342D'
const pal = { skin: '#f3cfb0', cloth: '#d0303a', trim: '#f2c14e', pants: '#7a1424', boots: '#3a1a24', eye: hex('#2a0f20') }

// ---------- linha do tempo ----------
const KEYS = [
  { t: 0, l: [-1, 8], r: [1, 8], tilt: 0, lit: 0, cape: 0 },
  { t: 0.07, l: [-2, 6], r: [3, 2], tilt: 0, lit: 0.2, cape: 0.2 },
  { t: 0.14, l: [-5, -6], r: [4, -8], tilt: -1, lit: 0.6, cape: 0.6, stance: 1 },
  { t: 0.2, l: [-7, -10], r: [5, -11], tilt: -2, lit: 1, cape: 1, stance: 1 },
  { t: 0.58, l: [-8, -12], r: [6, -12], tilt: -3, lit: 1, cape: 1, stance: 1 },
  { t: 0.64, l: [-10, -15], r: [11, -15], tilt: 0, lit: 1, cape: 1, stance: 0, dy: -1 },
  { t: 0.8, l: [-10, -15], r: [11, -15], tilt: 0, lit: 1, cape: 1, stance: 0, dy: -1 },
  { t: 0.88, l: [-5, -5], r: [6, -6], tilt: 0, lit: 0.4, cape: 0.5, stance: 0 },
  { t: 0.95, l: [-1, 8], r: [1, 8], tilt: 0, lit: 0, cape: 0 },
  { t: 1, l: [-1, 8], r: [1, 8], tilt: 0, lit: 0, cape: 0 },
]
function keyAt(t) {
  let i = 0
  while (i < KEYS.length - 2 && t >= KEYS[i + 1].t) i++
  const a = KEYS[i], b = KEYS[i + 1]
  const k = ease(seg(t, a.t, b.t))
  const f = (p, q) => lerp(p || 0, q || 0, k)
  return { l: [lerp(a.l[0], b.l[0], k), lerp(a.l[1], b.l[1], k)], r: [lerp(a.r[0], b.r[0], k), lerp(a.r[1], b.r[1], k)], tilt: f(a.tilt, b.tilt), lit: f(a.lit, b.lit), cape: f(a.cape, b.cape), dy: f(a.dy, b.dy), stance: Math.round(f(a.stance, b.stance)) }
}
function pose(st) {
  const t = st.t
  if (st.mode === 'idle') {
    const up = t >= 0.25 && t < 0.75
    return { dy: up ? -1 : 0, lArm: [-1, 8], rArm: [1, up ? 7 : 8], eyes: st.i % 12 === 7 ? 'blink' : 'open', mouth: 'flat', tilt: 0, lit: 0.3 * (1 - Math.cos(t * TAU)), cape: 0.16 * (1 - Math.cos(t * TAU)), idleT: t }
  }
  const k = keyAt(t)
  let ly = k.l[1], ry = k.r[1], lx = k.l[0]
  if (t > 0.22 && t < 0.58) { const w = Math.round(Math.sin((t - 0.22) * TAU * 4)); ly += w; ry -= w }
  return {
    dy: Math.round(k.dy), stance: k.stance,
    lArm: [Math.round(lx), Math.round(ly)], rArm: [Math.round(k.r[0]), Math.round(ry)],
    eyes: t < 0.1 ? 'open' : t < 0.2 ? 'wide' : t < 0.6 ? 'angry' : t < 0.88 ? 'wide' : 'open',
    mouth: t >= 0.14 && t < 0.2 ? 'open' : t >= 0.6 && t < 0.9 ? 'smile' : 'flat',
    head: [0, t > 0.2 && t < 0.6 ? -1 : 0],
    tilt: Math.round(k.tilt), lit: k.lit, cape: k.cape, idleT: 0,
  }
}

// ---------- gema 3D (rotação real, facetas) ----------
const gemRng = P.rng(7)
const JIT = []
for (let i = 0; i < 40; i++) JIT.push([gemRng() - 0.5, gemRng() - 0.5, gemRng() - 0.5])
const N = 8
const ORDER = [0, 5, 2, 7, 4, 1, 6, 3] // ordem em que as facetas são lapidadas
function gem3d(g, cx, cy, S, rot, tilt, o) {
  const cut = o.cut, flash = o.flash || 0, polish = o.polish
  const col = ramp(o.color || RUBY)
  const raw = ramp('#6a5260')
  const V = (x, y, z) => [x, y, z]
  const jt = (i, amp) => JIT[i % 40].map((v) => v * amp * (1 - cut))
  const T = [], G = []
  for (let k = 0; k < N; k++) {
    const a = (k / N) * TAU + rot
    const j1 = jt(k, 0.55), j2 = jt(k + 8, 0.7)
    T.push(V((0.6 + j1[0] * 0.6) * Math.cos(a), 0.42 + j1[1] * 0.5, (0.6 + j1[0] * 0.6) * Math.sin(a)))
    G.push(V((1 + j2[0]) * Math.cos(a), 0.05 + j2[1] * 0.4, (1 + j2[0]) * Math.sin(a)))
  }
  const cj = jt(20, 0.3)
  const C = V(cj[0], -1.15 + cj[1], cj[2])
  const ct = Math.cos(tilt), st_ = Math.sin(tilt)
  const tr = (p) => [p[0], p[1] * ct - p[2] * st_, p[1] * st_ + p[2] * ct]
  const Tt = T.map(tr), Gt = G.map(tr), Ct = tr(C)
  const faces = []
  faces.push({ v: Tt, id: -1 })
  for (let k = 0; k < N; k++) {
    const k1 = (k + 1) % N
    faces.push({ v: [Tt[k], Tt[k1], Gt[k1], Gt[k]], id: k })
    faces.push({ v: [Gt[k], Gt[k1], Ct], id: N + k })
  }
  const b = new P.Buf(48, 48)
  b.ox = Math.round(cx) - 24
  b.oy = Math.round(cy) - 24
  const Lg = [-0.45, 0.6, 0.66], Ll = Math.hypot(...Lg)
  const L3 = Lg.map((v) => v / Ll)
  const Hh = [L3[0], L3[1], L3[2] + 1], Hl = Math.hypot(...Hh)
  const H3 = Hh.map((v) => v / Hl)
  const vis = []
  for (const f of faces) {
    const v = f.v
    const a = v[0], bb = v[1], c = v[2]
    let n = [(bb[1] - a[1]) * (c[2] - a[2]) - (bb[2] - a[2]) * (c[1] - a[1]), (bb[2] - a[2]) * (c[0] - a[0]) - (bb[0] - a[0]) * (c[2] - a[2]), (bb[0] - a[0]) * (c[1] - a[1]) - (bb[1] - a[1]) * (c[0] - a[0])]
    const cen = v.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map((q) => q / v.length)
    if (n[0] * cen[0] + n[1] * (cen[1] - 0) + n[2] * cen[2] < 0) n = n.map((q) => -q)
    const nl = Math.hypot(...n) || 1
    n = n.map((q) => q / nl)
    if (n[2] <= 0.02) continue
    vis.push({ f, n })
  }
  for (const { f, n } of vis) {
    const d = Math.max(0, n[0] * L3[0] + n[1] * L3[1] + n[2] * L3[2])
    const sp = Math.pow(Math.max(0, n[0] * H3[0] + n[1] * H3[1] + n[2] * H3[2]), 14)
    let vv = 0.12 + 0.55 * d + 0.5 * sp
    const fid = f.id < 0 ? 17 : f.id
    if (flash > 0) { const ph = (Math.sin(fid * 2.3 + flash * 9) * 0.5 + 0.5) * flash; vv += ph * 0.7 }
    vv = P.clamp(vv)
    // quanto da faceta já foi lapidada
    const ordIdx = f.id < 0 ? 0 : f.id % N
    const pk = f.id < 0 ? P.clamp(polish * 1.6 - 0.2) : P.clamp(polish * (N + 2) - ORDER.indexOf(ordIdx))
    const base = [0, 1, 2, 3, 3, 3, 3, 3]
    const idx = Math.min(3, Math.floor(vv * 4.2))
    const lit = mix(col[idx], '#ffffff', P.clamp((vv - 0.8) * 3))
    const dull = mix(raw[idx], '#2a1a24', 0)
    const c = mix(dull, lit, pk)
    b.poly(f.v.map((p) => [cx + p[0] * S, cy - p[1] * S]), c)
    void base
  }
  // arestas
  for (const { f } of vis) {
    const v = f.v
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length]
      b.line(cx + p[0] * S, cy - p[1] * S, cx + q[0] * S, cy - q[1] * S, mix(col[0], '#000000', 0.1), 1)
    }
  }
  const o2 = P.outline(b, hex('#1a0612'), { corners: false })
  g.sprite(o2, b.ox - 1, b.oy - 1)
}

// ---------- herói ----------
function under(g, ctx) {
  // capa que se abre atrás do corpo
  const c = ramp('#8a1a2c')
  const cx = ctx.cx + ctx.lean, dy = ctx.dy
  const bil = ctx.pose.cape || 0
  const top = ctx.fy - 20 + dy, bot = ctx.fy
  for (let y = top; y <= bot; y++) {
    const k = (y - top) / (bot - top)
    const w = Math.round(8 + k * (4 + bil * 4))
    const wav = Math.round(Math.sin(k * 5 + bil * 3) * bil * 1.2)
    const x0 = cx - w - wav, x1 = cx + w + wav
    g.rect(x0, y, x1 + 1, y + 1, c[2])
    g.pset(x0, y, c[3]); g.pset(x1, y, c[1]); g.pset(x1 - 1, y, c[1]); g.pset(x0 + 1, y, c[2])
  }
  hline(g, cx - 12 - Math.round(bil * 4), cx + 12 + Math.round(bil * 4), bot, c[0])
  // gola alta
  g.poly([[cx - 9, top - 5], [cx - 4, top + 1], [cx - 9, top + 3]], c[3])
  g.poly([[cx + 9, top - 5], [cx + 4, top + 1], [cx + 9, top + 3]], c[1])
}
function torso(g, ctx, b) {
  const t = ramp('#f2c14e'), rb = ramp(RUBY), mx = ctx.cx + ctx.lean
  // decote em V com debrum dourado
  g.line(b.tx0 + 2, b.ty0, mx, b.ty0 + 7, t[2], 1); g.line(b.tx1 - 3, b.ty0, mx, b.ty0 + 7, t[2], 1)
  px(g, [[mx, b.ty0 + 8]], t[1])
  g.rect(mx - 1, b.ty0 + 1, mx + 2, b.ty0 + 4, ctx.skin[2])
  // cinto de ouro com fivela de rubi
  hline(g, b.tx0 + 1, b.tx1 - 1, b.ty0 + 10, t[2]); hline(g, b.tx0 + 1, b.tx1 - 1, b.ty0 + 11, t[1])
  g.rect(mx - 1, b.ty0 + 9, mx + 2, b.ty0 + 13, t[1])
  g.rect(mx, b.ty0 + 10, mx + 1, b.ty0 + 12, hex('#ff5a64')); g.pset(mx, b.ty0 + 10, hex('#ffffff'))
  // broche de rubi no peito
  px(g, [[mx - 3, b.ty0 + 3], [mx - 4, b.ty0 + 4]], t[3])
  // prega central
  vline(g, mx, b.ty0 + 13, b.ty1 - 2, rb[1])
}
function hair(g, hx, hy, ctx) {
  const h = ramp('#7a45c8')
  // franja
  g.rect(hx - 1, hy + 2, hx + 13, hy + 4, h[2])
  px(g, [[hx + 2, hy + 5], [hx + 3, hy + 5], [hx + 8, hy + 5], [hx + 9, hy + 5], [hx + 4, hy + 4], [hx + 7, hy + 4]], h[2])
  px(g, [[hx + 3, hy + 6], [hx + 9, hy + 6]], h[1])
  // mechas longas pelos lados do corpo
  const wav = ctx.pose.cape ? Math.round(Math.sin(ctx.pose.cape * 3) * 1) : 0
  for (let y = hy + 2; y < hy + 22; y++) {
    const k = (y - hy - 2) / 20
    const w = Math.max(2, Math.round(4 - k * 2))
    const off = Math.round(Math.sin(k * 4) * 0.8) + (y > hy + 14 ? wav : 0)
    g.rect(hx - 3 + off, y, hx - 3 + off + w, y + 1, h[2]); g.pset(hx - 3 + off, y, h[3])
    g.rect(hx + 12 - off, y, hx + 12 - off + w, y + 1, h[1]); g.pset(hx + 12 - off, y, h[2])
  }
  px(g, [[hx - 2, hy + 9], [hx - 2, hy + 14], [hx - 1, hy + 18]], h[3])
  // fios de brilho de gema (acessório)
  px(g, [[hx - 2, hy + 11]], hex('#ff5a64'))
}
function hat(g, hx, hy, ctx) {
  const w = ramp('#6a1830'), gold = ramp('#f2c14e')
  const cx = hx + 6
  // aba larga
  ell(g, cx, hy + 2, 16, 4.4, w[2])
  g.poly([[hx - 9, hy + 3], [hx + 21, hy + 3], [hx + 12, hy + 6], [hx, hy + 6]], w[1])
  hline(g, hx - 8, hx + 3, hy, w[3]); hline(g, hx - 6, hx, hy - 1, w[3])
  // copa torta com ponta pra esquerda
  g.poly([[hx + 1, hy + 2], [hx + 11, hy + 2], [hx + 10, hy - 5], [hx + 8, hy - 10], [hx + 4, hy - 14], [hx + 1, hy - 12], [hx + 3, hy - 8], [hx + 2, hy - 4]], w[2])
  g.poly([[hx + 8, hy + 2], [hx + 11, hy + 2], [hx + 10, hy - 5], [hx + 8, hy - 10], [hx + 7, hy - 5]], w[1])
  vline(g, hx + 2, hy - 4, hy + 1, w[3]); px(g, [[hx + 3, hy - 9], [hx + 4, hy - 12]], w[3])
  // faixa dourada com gema
  hline(g, hx + 1, hx + 11, hy + 1, gold[2]); hline(g, hx + 1, hx + 11, hy, gold[3]); hline(g, hx + 1, hx + 11, hy + 2, gold[1])
  g.rect(hx + 5, hy - 1, hx + 8, hy + 3, gold[1]); g.rect(hx + 6, hy, hx + 7, hy + 2, hex('#ff5a64')); g.pset(hx + 6, hy, hex('#ffffff'))
  // estrelinha na ponta
  const tw = Math.sin((ctx.pose.idleT || 0) * TAU * 2) > 0.2
  if (tw) px(g, [[hx + 4, hy - 17], [hx + 3, hy - 16], [hx + 5, hy - 16], [hx + 4, hy - 15]], hex('#fff1b0'))
  else px(g, [[hx + 4, hy - 16]], hex('#fff1b0'))
}
function held(g, ctx) {
  const h = ctx.hR, p = ctx.pose
  const wood = ramp('#6a3a2a')
  const bx = h[0] + 1, by = h[1] + 15
  const tx = bx + (p.tilt || 0), ty = h[1] - 19
  thick(g, bx, by, tx, ty, wood[2], 2)
  thick(g, bx, by, tx, ty, wood[3], 1)
  // anel dourado
  const gold = ramp('#f2c14e')
  g.rect(tx - 1, ty - 1, tx + 3, ty + 1, gold[2]); hline(g, tx - 1, tx + 2, ty - 1, gold[3])
  // garras
  px(g, [[tx - 2, ty - 3], [tx - 2, ty - 4], [tx + 3, ty - 3], [tx + 3, ty - 4]], gold[2])
  // rubi
  const r = ramp('#ff4a58')
  const rx = tx + 0.5, ry = ty - 7
  g.poly([[rx, ry - 4], [rx + 3, ry - 1], [rx + 2, ry + 3], [rx - 1, ry + 3], [rx - 2, ry - 1]], r[2])
  g.poly([[rx, ry - 4], [rx - 2, ry - 1], [rx, ry - 1]], r[3])
  g.poly([[rx + 3, ry - 1], [rx + 2, ry + 3], [rx, ry + 2]], r[1])
  px(g, [[rx - 1, ry - 2]], hex('#ffffff'))
  ctx.tipX = rx; ctx.tipY = ry
  if (p.lit > 0.7) { g.ring(rx, ry, 5, 1, hex('#ff8a94'), 1, 1) }
  g.rect(h[0], h[1], h[0] + 3, h[1] + 2, ctx.skin[2])
}

// ---------- cenário ----------
function crystal(g, x, y, w, h, lean, col, t, ph) {
  const r = ramp(col)
  const tipx = x + lean
  g.poly([[x - w / 2, y], [x - w / 2 + lean * 0.3, y - h * 0.72], [tipx, y - h], [x + w / 2 + lean * 0.3, y - h * 0.72], [x + w / 2, y]], r[2])
  g.poly([[x, y], [x, y - h * 0.8], [tipx, y - h], [x + w / 2 + lean * 0.3, y - h * 0.72], [x + w / 2, y]], r[1])
  g.poly([[x - w / 2, y], [x - w / 2 + lean * 0.3, y - h * 0.72], [x - w / 4 + lean * 0.5, y - h * 0.8], [x - w / 4, y]], r[3])
  vline(g, Math.round(x), y - h * 0.8, y - 1, r[0])
  // brilho viajante (laço)
  const k = ((t + ph) % 1)
  const sy = y - 2 - k * (h - 4)
  g.pset(x - w / 4 + lean * (1 - (y - sy) / h) * 0.3, sy, hex('#ffffff'))
  if (k > 0.45 && k < 0.6) { g.pset(x - w / 4 - 1, sy, r[3]); g.pset(x - w / 4 + 1, sy, r[3]) }
}
function glow(g, cx, cy, r, col, k = 1) {
  // brilho em 3 degraus chapados (sem ruído): mistura a cor com o que já está no fundo
  for (const [rr, kk] of [[1, 0.08], [0.72, 0.13], [0.45, 0.2]]) {
    const R = r * rr
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++)
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy
        if (dx * dx + dy * dy > R * R) continue
        const c = g.get(x, y)
        if (c) g.pset(x, y, mix(c, col, kk * k))
      }
  }
}
function sceneBg(g, t, st) {
  const act = st && st.mode === 'action'
  const T = act ? st.t : 0
  // fundo: caverna em faixas, com neblina azulada ao centro
  L.skyBands(g, 0, 58, [hex('#0e0820'), hex('#170d33'), hex('#221648'), hex('#2b2060'), hex('#2f3a78')])
  // estalactites do teto
  const rock = ramp('#1b1030')
  for (let x = -4; x < 170; x += 11) {
    const h = 6 + ((x * 7) % 9) + (x % 3) * 2
    g.poly([[x, 0], [x + 10, 0], [x + 5, h]], rock[1])
    g.poly([[x + 5, 0], [x + 10, 0], [x + 5, h]], rock[0])
  }
  g.rect(0, 0, 165, 3, rock[0])
  // pilares escuros nas laterais (boca da caverna)
  g.poly([[0, 0], [24, 0], [14, 20], [20, 40], [8, 58], [0, 58]], rock[0])
  g.poly([[165, 0], [146, 0], [154, 22], [150, 40], [160, 58], [165, 58]], rock[0])
  hline(g, 0, 164, 3, rock[2])
  // cristais ao fundo (distantes, menores)
  const far = [['#4a7aff', 52, 40, 5, 12, -2, 0.1], ['#9a5aff', 62, 40, 4, 8, 1, 0.5], ['#3ad6d0', 104, 40, 5, 14, 2, 0.3], ['#d65aff', 114, 40, 4, 9, -1, 0.75], ['#4a7aff', 98, 40, 4, 7, 0, 0.9]]
  for (const [c, x, y, w, h, ln, ph] of far) { glow(g, x, y - h / 2, h * 0.9, hex(c), 0.7); crystal(g, x, y + 8, w, h, ln, c, t, ph) }
  // lanternas penduradas e vigas de mina
  const beam = ramp('#6a4a32')
  g.rect(34, 6, 38, 58, beam[2]); vline(g, 34, 6, 57, beam[3]); vline(g, 37, 6, 57, beam[1])
  g.rect(128, 6, 132, 58, beam[2]); vline(g, 128, 6, 57, beam[3]); vline(g, 131, 6, 57, beam[1])
  g.rect(30, 6, 136, 10, beam[2]); hline(g, 30, 135, 6, beam[3]); hline(g, 30, 135, 9, beam[1])
  g.poly([[38, 10], [48, 10], [38, 20]], beam[1]); g.poly([[128, 10], [118, 10], [128, 20]], beam[1])
  for (const lx of [44, 120]) {
    vline(g, lx, 10, 16, hex('#0e0820'))
    const fl = Math.sin(t * TAU * 3 + lx)
    glow(g, lx, 20, 10 + fl, hex('#ff9a3a'), 1)
    g.rect(lx - 2, 16, lx + 3, 23, hex('#3a2a22')); g.rect(lx - 1, 17, lx + 2, 22, hex('#ffb347'))
    g.rect(lx, 18 + (fl > 0 ? 0 : 1), lx + 1, 21, hex('#fff1b0'))
    hline(g, lx - 2, lx + 2, 16, hex('#8a6a4a'))
  }
  // chão rochoso e trilho
  L.floorTiles(g, 58, [hex('#150c28'), hex('#201538'), hex('#2a1d4a')], 22, 7, 5)
  hline(g, 0, 164, 58, hex('#0e0820'))
  // trilho de mina
  for (let x = -2; x < 170; x += 9) g.rect(x, 75, x + 3, 78, hex('#4a3426'))
  hline(g, 0, 164, 74, hex('#8a98b8')); hline(g, 0, 164, 75, hex('#4a566e'))
  // cristais maiores à esquerda e à direita (frente)
  glow(g, 18, 46, 18, hex('#4a7aff'), 1)
  crystal(g, 7, 62, 8, 30, 3, '#4a7aff', t, 0.0)
  crystal(g, 16, 62, 9, 40, -2, '#6a5aff', t, 0.3)
  crystal(g, 25, 62, 7, 22, -3, '#9a5aff', t, 0.6)
  crystal(g, 30, 62, 5, 14, 1, '#3ad6d0', t, 0.8)
  glow(g, 148, 40, 16, hex('#d65aff'), 1)
  crystal(g, 154, 66, 9, 44, -2, '#d65aff', t, 0.15)
  crystal(g, 160, 66, 7, 26, 2, '#9a5aff', t, 0.55)
  crystal(g, 146, 66, 6, 20, -3, '#3ad6d0', t, 0.85)
  // carrinho de mina cheio de gemas
  minecart(g, t)
  // gota d'água que cai (laço)
  { const p = (t * 1) % 1
    const dx = 62, y = 4 + p * p * 62
    if (p < 0.92) { g.pset(dx, y, hex('#9fd6ff')); g.pset(dx, y - 1, hex('#5a9ad6')) }
    else g.ring(dx, 66, (p - 0.92) * 40, 1, hex('#9fd6ff'), 0.8, 0.3) }
  // poeira flutuando
  for (let i = 0; i < 6; i++) { const ph = i / 6; g.pset(30 + ((i * 29) % 100) + Math.sin((t + ph) * TAU) * 3, 15 + ((i * 17) % 38) + Math.cos((t + ph) * TAU) * 2, hex(i % 2 ? '#8a7ad6' : '#d6c8ff')) }
}
function minecart(g, t) {
  const x = 104, y = 62
  const st = ramp('#6a5a52'), band = ramp('#3a3a50')
  // rodas
  ell(g, x + 6, 74, 3.4, 3.4, hex('#1a1a28')); ell(g, x + 28, 74, 3.4, 3.4, hex('#1a1a28'))
  ell(g, x + 6, 74, 1.4, 1.4, hex('#8a98b8')); ell(g, x + 28, 74, 1.4, 1.4, hex('#8a98b8'))
  // caçamba trapezoidal
  g.poly([[x, y], [x + 34, y], [x + 31, y + 11], [x + 3, y + 11]], st[2])
  g.poly([[x + 17, y], [x + 34, y], [x + 31, y + 11], [x + 17, y + 11]], st[1])
  hline(g, x, x + 33, y, st[3]); hline(g, x, x + 33, y + 1, st[3])
  g.rect(x + 2, y + 4, x + 32, y + 6, band[2]); hline(g, x + 2, x + 31, y + 4, band[3])
  px(g, [[x + 6, y + 5], [x + 17, y + 5], [x + 28, y + 5]], hex('#c0c8e0'))
  // pilha de gemas
  const gs = [[x + 4, y - 3, '#ff4a58', 5], [x + 11, y - 5, '#4a9aff', 6], [x + 18, y - 4, '#5adf8a', 5], [x + 25, y - 5, '#ffd43b', 6], [x + 8, y - 8, '#d65aff', 5], [x + 21, y - 8, '#ff4a58', 5], [x + 15, y - 11, '#3ad6d0', 6], [x + 29, y - 2, '#ff8a4a', 4]]
  gs.forEach(([gx, gy, c, s], i) => {
    const r = ramp(c)
    g.poly([[gx - s / 2, gy], [gx - s / 4, gy - s / 2], [gx + s / 4, gy - s / 2], [gx + s / 2, gy], [gx, gy + s / 2]], r[2])
    g.poly([[gx - s / 4, gy - s / 2], [gx + s / 4, gy - s / 2], [gx, gy]], r[3])
    g.poly([[gx + s / 2, gy], [gx, gy + s / 2], [gx, gy]], r[1])
    // brilho piscando
    const k = (t + i * 0.37) % 1
    if (k > 0.5 && k < 0.58) { g.pset(gx - s / 4, gy - s / 2 - 1, hex('#ffffff')); g.pset(gx - s / 4 - 1, gy - s / 2, hex('#ffffff')); g.pset(gx - s / 4 + 1, gy - s / 2, hex('#ffffff')) }
  })
  hline(g, x, x + 33, y + 1, st[3])
}

// ---------- efeitos ----------
const GC = [82, 13] // centro da gema
function gemState(T) {
  // posição, escala, corte, rotação
  if (T < 0.1 || T > 0.9) return null
  const born = ease(seg(T, 0.1, 0.2))
  const rise = ease(seg(T, 0.6, 0.78))
  const die = ease(seg(T, 0.84, 0.9))
  const cut = ease(seg(T, 0.2, 0.58))
  const sc = born * (1 - die) * (1 + 0.15 * rise)
  const rot = T * TAU * 3.4 * (1 - 0.85 * seg(T, 0.6, 0.8))
  const y = GC[1] + 2 - 2 * born - 4 * rise
  return { x: GC[0], y, sc, cut, rot, polish: cut, rise }
}
function staffTip(T) {
  const k = keyAt(T)
  let ry = k.r[1]
  if (T > 0.22 && T < 0.58) ry -= Math.round(Math.sin((T - 0.22) * TAU * 4))
  const rx = Math.round(k.r[0])
  const hx = 82 - 7 + 13 + rx - 0, hy = 70 - 18 + Math.round(k.dy) + Math.round(ry)
  const tilt = Math.round(k.tilt)
  return [hx + 1 + tilt + 0.5, hy - 19 - 7]
}
function lightning(g, x0, y0, x1, y1, seed, c1, c2) {
  const r = P.rng(seed)
  const n = 6
  let px_ = x0, py_ = y0
  const dx = x1 - x0, dy = y1 - y0, dl = Math.hypot(dx, dy) || 1
  const nx = -dy / dl, ny = dx / dl
  for (let i = 1; i <= n; i++) {
    const u = i / n
    const j = i === n ? 0 : (r() - 0.5) * 6
    const xx = x0 + dx * u + nx * j, yy = y0 + dy * u + ny * j
    g.line(px_, py_, xx, yy, c1, 2)
    px_ = xx; py_ = yy
  }
  // núcleo mais claro em trechos
  px_ = x0; py_ = y0
  const r2 = P.rng(seed)
  for (let i = 1; i <= n; i++) {
    const u = i / n
    const j = i === n ? 0 : (r2() - 0.5) * 6
    const xx = x0 + dx * u + nx * j, yy = y0 + dy * u + ny * j
    if (i % 2) g.line(px_, py_, xx, yy, c2, 1)
    px_ = xx; py_ = yy
  }
}
function star4(g, x, y, r, c1, c2) {
  for (let i = -r; i <= r; i++) { g.pset(x + i, y, Math.abs(i) < r * 0.4 ? c2 : c1); g.pset(x, y + i, Math.abs(i) < r * 0.4 ? c2 : c1) }
  g.pset(x - 1, y - 1, c1); g.pset(x + 1, y - 1, c1); g.pset(x - 1, y + 1, c1); g.pset(x + 1, y + 1, c1)
  g.pset(x, y, hex('#ffffff'))
}
function fxBack(g, st) {
  if (st.mode !== 'action') return
  const T = st.t
  // partículas subindo do carrinho até onde a gema nasce
  const c = seg(T, 0.05, 0.2)
  if (c > 0 && c < 1) {
    for (let k = 0; k < 10; k++) {
      const u = P.clamp(c * 1.3 - k * 0.04)
      if (u <= 0 || u >= 1) continue
      const sx = 120 + k * 2, sy = 54
      const x = lerp(sx, GC[0], ease(u)) + Math.sin(u * 9 + k) * 3, y = lerp(sy, GC[1] + 3, ease(u)) - Math.sin(u * Math.PI) * 14
      g.pset(x, y, k % 3 === 0 ? hex('#ffffff') : k % 3 === 1 ? hex('#ff5a64') : hex('#ffb3b8'))
    }
  }
  // anel rúnico de conjuração atrás da gema
  const rr = seg(T, 0.12, 0.3) * (1 - seg(T, 0.8, 0.88))
  if (rr > 0) {
    g.ring(GC[0], GC[1], 14 * rr, 1, hex('#8a3a6a'), 0.8, 1)
    g.ring(GC[0], GC[1], 20 * rr, 1, hex('#5a2a6a'), 0.5, 1)
    for (let k = 0; k < 8; k++) { const an = k / 8 * TAU + T * 5; g.pset(GC[0] + Math.cos(an) * 17 * rr, GC[1] + Math.sin(an) * 17 * rr, hex('#ff8a94')) }
  }
}
function fxFront(g, st) {
  if (st.mode !== 'action') return
  const T = st.t
  const gs = gemState(T)
  const frame = Math.round(T * 19)
  if (gs && gs.sc > 0.02) {
    // brilho atrás: halo
    if (T > 0.6 && T < 0.86) glow(g, gs.x, gs.y, 15 + 3 * seg(T, 0.7, 0.8), hex('#ff5a64'), 1.6)
    gem3d(g, gs.x, gs.y, 9.4 * gs.sc, gs.rot, 0.38, { cut: gs.cut, polish: gs.polish, flash: T > 0.7 ? seg(T, 0.7, 0.9) : 0, color: RUBY })
    // raios de lapidação
    if (T > 0.22 && T < 0.6) {
      const tip = staffTip(T)
      const lit = P.clamp(1 - Math.abs(Math.sin((T - 0.2) * TAU * 2.2)) * 0.2)
      const hit = (k) => {
        const an = gs.rot + k * 2.1
        return [gs.x + Math.cos(an) * 7 * gs.sc, gs.y + 2 + Math.sin(an * 1.3) * 5 * gs.sc]
      }
      const targets = [hit(0), hit(1), hit(2)]
      const phase = Math.floor((T - 0.22) / 0.36 * 9) % 3
      const srcs = [[tip[0], tip[1]], [20, 36], [150, 32]]
      const ci = [[hex('#ff5a64'), hex('#fff1f1')], [hex('#6a9aff'), hex('#e6f0ff')], [hex('#d65aff'), hex('#fde6ff')]]
      for (let k = 0; k < 3; k++) {
        if (k !== 0 && ((frame + k) % 3) === 0) continue
        lightning(g, srcs[k][0], srcs[k][1], targets[k][0], targets[k][1], frame * 7 + k * 31, ci[k][0], ci[k][1])
        // faísca no ponto de impacto + lascas
        const [hx_, hy_] = targets[k]
        star4(g, Math.round(hx_), Math.round(hy_), 2 + ((frame + k) % 2), ci[k][1], hex('#ffffff'))
        for (let j = 0; j < 4; j++) {
          const an = (j / 4) * TAU + frame + k, d = 3 + ((frame * 3 + j * 5 + k) % 6)
          g.pset(hx_ + Math.cos(an) * d, hy_ + Math.sin(an) * d + (d * 0.3), j % 2 ? hex('#ffb3b8') : hex('#8a5a6a'))
        }
      }
      void phase
      // brilho na ponta do cajado
      g.blob(tip[0], tip[1], 2.2, hex('#ffd0d4'), 1)
    }
    // lascas de rocha caindo
    if (T > 0.22 && T < 0.62) {
      for (let j = 0; j < 7; j++) {
        const u = ((T - 0.22) * 3 + j * 0.31) % 1
        const sx = gs.x + (j - 3) * 3, sy = gs.y + 3
        g.pset(sx + (j % 2 ? 1 : -1) * u * 6, sy + u * u * 30, j % 2 ? hex('#8a5a6a') : hex('#5a3a4a'))
        if (j % 3 === 0) g.pset(sx + (j % 2 ? 1 : -1) * u * 6, sy + u * u * 30 + 1, hex('#5a3a4a'))
      }
    }
  }
  // DING: anel, estrelas
  const d = seg(T, 0.74, 0.9)
  if (d > 0 && d < 1) {
    const gy = GC[1] - 6
    g.ring(GC[0], gy, 3 + d * 30, 1, d < 0.3 ? hex('#ffffff') : hex('#ff8a94'), 1 - d * 0.7, 0.8)
    g.ring(GC[0], gy, 2 + d * 18, 1, hex('#fff1f1'), 1 - d, 0.8)
    if (d < 0.7) star4(g, GC[0], Math.round(gy), Math.round(4 + (1 - Math.abs(d - 0.2) * 3) * 8), hex('#ffb3b8'), hex('#ffffff'))
    const pts = [[-22, 4], [24, -2], [-12, -10], [16, 8], [-30, -3], [32, 5], [4, -14], [-6, 12]]
    pts.forEach(([ox, oy], k) => {
      const kk = P.clamp(d * 1.6 - k * 0.06)
      if (kk <= 0 || kk >= 1) return
      const r = Math.round(1 + Math.sin(kk * Math.PI) * 2)
      star4(g, GC[0] + ox, gy + oy + Math.round(kk * 4), r, k % 2 ? hex('#fff1b0') : hex('#ffb3b8'), hex('#ffffff'))
    })
  }
  // terminal no chão: $ gem install
  const ty = seg(T, 0.1, 0.4)
  const fade = 1 - seg(T, 0.92, 0.97)
  if (ty > 0 && fade > 0) {
    const s1 = '$ GEM INSTALL'
    const ok = T >= 0.8
    const s = ok ? 'INSTALLED!' : s1.slice(0, Math.floor(ty * (s1.length + 0.99)))
    const w = L.FONT.width(ok ? s : s1)
    const x = 82 - (w >> 1), y = 71
    L.FONT.draw(g, x + 1, y + 1 - 1, s, hex('#0a0614'), 1)
    L.FONT.draw(g, x - 1, y - 1 + 1, s, hex('#0a0614'), 1)
    L.FONT.draw(g, x + 1, y, s, hex('#0a0614'), 1)
    L.FONT.draw(g, x, y, s, ok ? hex('#7ff0a0') : hex('#ffb3b8'), 1)
    if (!ok && Math.floor(T * 40) % 2 === 0) g.rect(x + L.FONT.width(s) + 1, y, x + L.FONT.width(s) + 3, y + 7, hex('#ffffff'))
  }
}

module.exports = {
  id: 'ruby', name: 'Gem Witch', lang: 'Ruby', langs: [], color: '#CC342D', accent: '#ff5a64',
  sceneName: 'Caverna de Cristais', action: 'Conjura uma gema bruta, a lapida com raios do cajado e dos cristais, e a joia sobe e solta o "ding" de brilho (gem install)',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    L.hero(g, cx, fy, { pal, robe: true, hem: ramp('#f2c14e')[2], hair, hat, torso, held, under, sleeve: '#e0383f' }, p)
  },
}
