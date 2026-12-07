// Data Alchemist (Python) — Estufa de Poções
// Ação: pega dois frascos do cinto (azul e amarelo), arremessa no caldeirão; a reação (azul + amarelo = verde)
// explode e solta uma cobra de gás azul/amarela que sobe, entra no notebook da parede e imprime df.head() + gráfico.
const L = require('../lib')
const { P, hex, ramp, mix, shRect, ell, shEll, px, hline, vline, thick, text, textC } = L

const ease = (x) => x * x * (3 - 2 * x)
const seg = (t, a, b) => P.clamp((t - a) / (b - a))
const TAU = Math.PI * 2
const lerp = (a, b, k) => a + (b - a) * k

const BLUE = '#3572A5', YEL = '#ffd43b', GRN = '#2fbf8f'
const pal = { skin: '#f1c7a0', cloth: '#1f9e8e', trim: YEL, pants: '#2a4a82', boots: '#5a3a2a', eye: hex('#14202e') }

// ---------- timeline ----------
const CAU = [118, 57] // boca do caldeirão
const REL_L = 0.263, LAND_L = 0.368, REL_R = 0.316, LAND_R = 0.421
const KEYS = [
  { t: 0, l: [-1, 8], r: [1, 8] },
  { t: 0.053, l: [-3, 10], r: [3, 10] },
  { t: 0.105, l: [-5, 2], r: [5, 2] },
  { t: 0.158, l: [-6, -5], r: [6, -5] },
  { t: 0.21, l: [-10, -9], r: [7, -8], lean: -1, stance: 1 },
  { t: REL_L, l: [11, -16], r: [9, -10], lean: 1, stance: 1 },
  { t: REL_R, l: [6, -6], r: [15, -13], lean: 1, stance: 1 },
  { t: 0.368, l: [0, 4], r: [10, -4], lean: 1, stance: 1 },
  { t: 0.421, l: [2, 6], r: [5, 0], lean: 0, stance: 1 },
  { t: 0.474, l: [4, -11], r: [-3, -11], dy: 1, stance: 1 },
  { t: 0.526, l: [-9, -13], r: [10, -12], stance: 2 },
  { t: 0.58, l: [-10, -10], r: [9, -15], stance: 2 },
  { t: 0.632, l: [-9, -14], r: [10, -11], stance: 2 },
  { t: 0.684, l: [-10, -11], r: [9, -15], stance: 2 },
  { t: 0.737, l: [-3, 6], r: [13, -17], stance: 1 },
  { t: 0.842, l: [-3, 6], r: [13, -17], stance: 1 },
  { t: 0.895, l: [-2, 7], r: [8, -6], stance: 0 },
  { t: 0.947, l: [-1, 8], r: [1, 8] },
  { t: 1, l: [-1, 8], r: [1, 8] },
]
function keyAt(t) {
  let i = 0
  while (i < KEYS.length - 2 && t >= KEYS[i + 1].t) i++
  const a = KEYS[i], b = KEYS[i + 1]
  const k = ease(seg(t, a.t, b.t))
  const f = (p, q, d = 0) => lerp(p === undefined ? d : p, q === undefined ? d : q, k)
  return {
    l: [lerp(a.l[0], b.l[0], k), lerp(a.l[1], b.l[1], k)], r: [lerp(a.r[0], b.r[0], k), lerp(a.r[1], b.r[1], k)],
    dy: f(a.dy, b.dy), lean: f(a.lean, b.lean), stance: Math.round(f(a.stance, b.stance)),
  }
}
function pose(st) {
  const t = st.t
  if (st.mode === 'idle') {
    const up = t >= 0.25 && t < 0.75
    return { dy: up ? -1 : 0, lArm: [-1, 8], rArm: [1, up ? 7 : 8], eyes: st.i % 12 === 7 ? 'blink' : 'open', mouth: 'flat', lHeld: 0, rHeld: 0, glint: t }
  }
  const k = keyAt(t)
  let ly = k.l[1], ry = k.r[1]
  if (t > 0.55 && t < 0.72) { ly += Math.round(Math.sin((t - 0.55) * TAU * 5.5)); ry -= Math.round(Math.sin((t - 0.55) * TAU * 5.5)) }
  return {
    dy: Math.round(k.dy), lean: Math.round(k.lean), stance: k.stance,
    lArm: [Math.round(k.l[0]), Math.round(ly)], rArm: [Math.round(k.r[0]), Math.round(ry)],
    eyes: t > 0.45 && t < 0.52 ? 'closed' : t >= 0.52 && t < 0.86 ? 'wide' : 'open',
    mouth: t >= 0.52 && t < 0.73 ? 'open' : t >= 0.73 && t < 0.9 ? 'smile' : 'flat',
    lHeld: t >= 0.1 && t < REL_L ? 1 : 0, rHeld: t >= 0.1 && t < REL_R ? 1 : 0,
    glint: 0,
  }
}

// ---------- frasco (erlenmeyer) rotacionável ----------
function flaskShape(u, v) {
  if (v > 4.6 && v <= 6.4 && Math.abs(u) <= 1.4) return 'cork'
  if (v > 3.6 && v <= 4.6 && Math.abs(u) <= 2.1) return 'lip'
  if (v > 1 && v <= 3.6 && Math.abs(u) <= 1.3) return 'neck'
  if (v >= -4 && v <= 1 && Math.abs(u) <= 1.4 + (1 - v) * 0.52) return 'body'
  return null
}
function flaskPixels(g, cx, cy, ang, liq, outline) {
  const b = new P.Buf(26, 26)
  b.ox = Math.round(cx) - 13
  b.oy = Math.round(cy) - 13
  const ca = Math.cos(ang), sa = Math.sin(ang)
  const lq = ramp(liq)
  for (let y = b.oy; y < b.oy + 26; y++) for (let x = b.ox; x < b.ox + 26; x++) {
    const dx = x + 0.5 - cx, dy = y + 0.5 - cy
    // rotaciona de volta: v para cima
    const u = dx * ca + dy * sa, v = -(-dx * sa + dy * ca)
    const s = flaskShape(u, v)
    if (!s) continue
    let c
    if (s === 'cork') c = hex('#a0683a')
    else if (s === 'lip') c = hex('#e8f4ff')
    else if (v < -0.4 && s === 'body') c = u < -0.8 ? lq[3] : u > 1.6 ? lq[1] : lq[2]
    else c = u < -0.6 ? hex('#ffffff') : hex('#b9dcf5')
    b.pset(x, y, c)
  }
  const o = outline ? P.outline(b, hex('#14202e'), { corners: false }) : b
  g.sprite(o, b.ox - (outline ? 1 : 0), b.oy - (outline ? 1 : 0))
}

// ---------- herói ----------
function hair(g, hx, hy, ctx) {
  const h = ramp('#ffc93c')
  // franja e laterais
  g.rect(hx - 1, hy - 1, hx + 13, hy + 3, h[2])
  g.rect(hx - 1, hy + 2, hx + 1, hy + 7, h[2]); g.rect(hx + 11, hy + 2, hx + 13, hy + 7, h[1])
  vline(g, hx - 1, hy, hy + 6, h[3])
  // espetos
  const sp = [[-1, 3, 1], [1, 7, 4], [4, 9, 7], [6, 12, 9], [8, 10, 7], [10, 12, 4], [12, 8, 1]]
  for (const [x, up, w] of [[0, 5, 3], [2, 8, 3], [5, 11, 4], [8, 8, 3], [10, 6, 3]]) {
    void w
    g.poly([[hx + x - 1.5, hy + 1], [hx + x + 2.5, hy + 1], [hx + x + 0.5, hy - up]], h[2])
    g.poly([[hx + x + 0.5, hy + 1], [hx + x + 2.5, hy + 1], [hx + x + 0.5, hy - up]], h[1])
    g.pset(hx + x, hy - up + 2, h[3])
  }
  void sp
  hline(g, hx + 1, hx + 4, hy + 1, h[3])
  // franja serrilhada
  px(g, [[hx + 2, hy + 3], [hx + 5, hy + 3], [hx + 8, hy + 3], [hx + 10, hy + 3]], h[2])
  px(g, [[hx + 3, hy + 4], [hx + 9, hy + 4]], h[1])
}
function hat(g, hx, hy, ctx) {
  // óculos de proteção sobre os olhos
  const e = (ctx.pose && ctx.pose.eyes) || 'open'
  const rim = ramp('#6a7a96'), lens = ramp('#6fb8ff')
  // tira elástica
  hline(g, hx - 1, hx + 13, hy + 5, hex('#1d3a6a')); hline(g, hx - 1, hx + 13, hy + 4, hex('#2d5a9a'))
  for (const ex of [hx + 1, hx + 7]) {
    g.rect(ex, hy + 3, ex + 5, hy + 9, rim[1])
    g.rect(ex + 1, hy + 4, ex + 4, hy + 8, lens[2])
    px(g, [[ex, hy + 3], [ex + 4, hy + 3], [ex, hy + 8], [ex + 4, hy + 8]], 0) // cantos arredondados (limpa)
    g.pset(ex, hy + 3, hex('#ffc93c')); g.pset(ex + 4, hy + 3, hex('#ffc93c')); g.pset(ex, hy + 8, rim[1]); g.pset(ex + 4, hy + 8, rim[0])
    hline(g, ex + 1, ex + 3, hy + 3, rim[3]); hline(g, ex + 1, ex + 3, hy + 8, rim[0])
    vline(g, ex, hy + 4, hy + 7, rim[3]); vline(g, ex + 4, hy + 4, hy + 7, rim[0])
    // olho dentro da lente
    if (e === 'closed' || e === 'blink') hline(g, ex + 1, ex + 3, hy + 6, hex('#14202e'))
    else {
      g.rect(ex + 2, hy + 5, ex + 4, hy + (e === 'wide' ? 8 : 7), hex('#14202e'))
      g.pset(ex + 2, hy + 5, hex('#ffffff'))
    }
    g.pset(ex + 1, hy + 4, hex('#ffffff'))
  }
  // brilho que cruza as lentes no idle
  if (ctx.pose && ctx.pose.glint) {
    const k = ctx.pose.glint
    const gx = Math.round(hx + 1 + (k * 12) % 12)
    if (k > 0.55 && k < 0.8) { g.pset(hx + 1 + Math.round((k - 0.55) * 20), hy + 7, hex('#ffffff')); g.pset(hx + 7 + Math.round((k - 0.55) * 20), hy + 7, hex('#ffffff')) }
    void gx
  }
  hline(g, hx + 5, hx + 7, hy + 5, rim[2])
}
function torso(g, ctx, b) {
  const c = ramp('#1f9e8e'), y = ramp(YEL), mx = ctx.cx + ctx.lean
  const dy = ctx.dy
  // abas do jaleco (a roupa desce até o joelho)
  g.rect(b.tx0, b.ty1, mx - 3, b.ty1 + 4, c[2]); g.rect(mx + 3, b.ty1, b.tx1, b.ty1 + 4, c[1])
  vline(g, b.tx0, b.ty1, b.ty1 + 3, c[3])
  hline(g, b.tx0, mx - 3, b.ty1 + 3, c[1]); hline(g, mx + 3, b.tx1 - 1, b.ty1 + 3, c[0])
  // avental amarelo
  g.rect(mx - 4, b.ty0 + 3, mx + 4, b.ty1 + 5, y[2])
  vline(g, mx - 4, b.ty0 + 3, b.ty1 + 4, y[3]); vline(g, mx + 3, b.ty0 + 3, b.ty1 + 4, y[1])
  hline(g, mx - 4, mx + 3, b.ty1 + 4, y[1])
  // bolso com caneta
  g.rect(mx - 3, b.ty0 + 8, mx + 1, b.ty0 + 11, y[3]); hline(g, mx - 3, mx, b.ty0 + 8, y[1])
  px(g, [[mx - 2, b.ty0 + 7]], hex('#3572A5')); px(g, [[mx - 1, b.ty0 + 7]], hex('#3572A5'))
  // lapelas
  g.line(b.tx0 + 1, b.ty0, mx - 3, b.ty0 + 5, c[3], 1); g.line(b.tx1 - 2, b.ty0, mx + 3, b.ty0 + 5, c[1], 1)
  g.rect(mx - 2, b.ty0, mx + 3, b.ty0 + 3, hex('#f1c7a0'))
  // cinto com frascos (tubos de ensaio)
  hline(g, b.tx0, b.tx1 - 1, b.ty0 + 12, hex('#5a3a2a'))
  px(g, [[mx, b.ty0 + 12]], hex('#ffd43b'))
  const tubes = [[b.tx0 - 1, '#3572A5'], [b.tx0 + 2, '#7ddf64'], [b.tx1 - 3, '#ffd43b'], [b.tx1, '#ff7aa8']]
  for (const [x, col] of tubes) {
    const r = ramp(col)
    g.rect(x, b.ty0 + 12, x + 2, b.ty0 + 17, r[2]); g.pset(x, b.ty0 + 13, r[3]); hline(g, x, x + 1, b.ty0 + 17, r[1])
    g.rect(x, b.ty0 + 11, x + 2, b.ty0 + 12, hex('#a0683a'))
  }
}
function held(g, ctx) {
  const p = ctx.pose
  if (p.lHeld) flaskPixels(g, ctx.hL[0] + 1, ctx.hL[1] - 3, 0, BLUE, false)
  if (p.rHeld) flaskPixels(g, ctx.hR[0] + 2, ctx.hR[1] - 3, 0, YEL, false)
  if (p.lHeld) g.rect(ctx.hL[0], ctx.hL[1], ctx.hL[0] + 3, ctx.hL[1] + 2, ctx.skin[2])
  if (p.rHeld) g.rect(ctx.hR[0], ctx.hR[1], ctx.hR[0] + 3, ctx.hR[1] + 2, ctx.skin[2])
}

// ---------- cenário ----------
function leaf(g, x, y, len, ang, r) {
  const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len
  const nx = -Math.sin(ang) * len * 0.34, ny = Math.cos(ang) * len * 0.34
  const mx = x + (ex - x) * 0.5, my = y + (ey - y) * 0.5
  g.poly([[x, y], [mx + nx, my + ny], [ex, ey], [mx - nx, my - ny]], r[2])
  g.poly([[x, y], [mx + nx, my + ny], [ex, ey]], r[1])
  g.line(x, y, ex, ey, r[3], 1)
}
function plantPot(g, x, y, w, h, col) {
  shRect(g, x, y, x + w, y + h, ramp(col))
  hline(g, x - 1, x + w, y, ramp(col)[3]); g.rect(x - 1, y, x + w + 1, y + 2, ramp(col)[2])
}
function cauldron(g, liq, t, st, T) {
  const iron = ramp('#4a4a66')
  // fogo
  const fl = (k) => Math.round(Math.sin((t * 3 + k * 0.37) * TAU))
  for (const [fx, h] of [[110, 4], [114, 6], [118, 7], [122, 6], [126, 4]]) {
    const hh = h + fl(fx)
    g.poly([[fx - 2, 74], [fx + 3, 74], [fx + 1.5, 74 - hh - 2], [fx + 0.5, 74 - hh - 4]], hex('#ff6a2b'))
    g.poly([[fx - 1, 74], [fx + 2, 74], [fx + 0.5, 74 - hh]], hex('#ffd24a'))
  }
  g.rect(104, 73, 132, 78, hex('#1e1a28')); hline(g, 104, 131, 73, hex('#3a3350'))
  // pernas e corpo
  g.rect(108, 69, 111, 74, iron[1]); g.rect(125, 69, 128, 74, iron[0])
  shEll(g, 118, 62, 13.5, 9.5, iron)
  // alça
  g.ring(118, 62, 14.5, 1, iron[1], 0.9, 0.6)
  // borda
  ell(g, 118, 56, 14.5, 4.3, iron[3]); ell(g, 118, 56.6, 14, 3.6, iron[1])
  // líquido
  const lq = ramp(liq)
  ell(g, 118, 56.8, 12.2, 3.0, lq[1]); ell(g, 118, 56.4, 11.4, 2.5, lq[2])
  hline(g, 112, 118, 55, lq[3])
  // rebites
  px(g, [[108, 61], [128, 61], [113, 67], [123, 67]], iron[3])
  // bolhas (loop)
  const nb = 4
  for (let i = 0; i < nb; i++) {
    const ph = (t * 1 + i / nb) % 1
    const bx = 111 + ((i * 5) % 14) + Math.round(Math.sin((ph + i) * TAU) * 0.8)
    const r = ph < 0.8 ? 0.5 + ph * 1.6 : 1.8 + (ph - 0.8) * 4
    if (ph < 0.8) { ell(g, bx, 57 - ph * 1.5, r * 0.9, r * 0.6, lq[3]); g.pset(bx, 57 - ph * 1.5 - 1, hex('#ffffff')) }
    else g.ring(bx, 56, r, 1, lq[3], 0.9, 0.5)
  }
  // vapor
  for (let k = 0; k < 4; k++) {
    const p = (t * 1 + k / 4) % 1
    const sx = 114 + k * 3 + Math.sin((p + k * 0.3) * TAU) * 2, sy = 52 - p * 14
    g.blob(sx, sy, 1.5 + p * 2.6, hex(p > 0.6 ? '#4a8f80' : '#9fe0c8'), 1 - p * 0.65)
  }
}
function screen(g, st, T, act, t) {
  const x0 = 94, y0 = 3, x1 = 154, y1 = 37
  const fr = ramp('#4a5a7a')
  shRect(g, x0 - 2, y0 - 2, x1 + 2, y1 + 2, fr)
  g.rect(x0, y0, x1, y1, hex('#0a1226'))
  // reflexo diagonal
  for (let k = 0; k < 4; k++) g.line(x0 + 4 + k * 3, y1 - 1, x0 + 14 + k * 3, y0 + 1, hex('#101c38'), 1)
  const orange = hex('#f37626')
  text(g, x0 + 3, y0 + 3, 'IN [1]:', orange, 1)
  if (!act) {
    // cursor piscando (laço)
    if (Math.sin(t * TAU * 2) > 0) g.rect(x0 + 3, y0 + 13, x0 + 8, y0 + 15, hex('#cfe8ff'))
    // linha de pontos "..." em loop
    return
  }
  // digita df.head()
  const s = 'DF.HEAD()'
  const n = Math.floor(seg(T, 0.7, 0.8) * (s.length + 0.99))
  if (T >= 0.7 && T < 0.88) {
    text(g, x0 + 3, y0 + 12, s.slice(0, n), hex('#cfe8ff'), 1)
    if (n < s.length) g.rect(x0 + 3 + L.FONT.width(s.slice(0, n)) + 2, y0 + 12, x0 + 3 + L.FONT.width(s.slice(0, n)) + 4, y0 + 19, hex('#cfe8ff'))
  }
  if (T >= 0.7 && T < 0.9) {
    const show = ease(seg(T, 0.74, 0.8))
    // tabela 3x2 de células
    const cols = [YEL, '#7ddf64', '#6fb8ff']
    const fade = T > 0.86 ? 1 - seg(T, 0.86, 0.9) : 1
    if (show > 0 && fade > 0) {
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
        const cx0 = x0 + 3 + c * 9, cy0 = y0 + 22 + r * 6
        const on = show > (c + r * 3) / 6
        g.rect(cx0, cy0, cx0 + 8, cy0 + 5, hex('#16264a'))
        if (on) g.rect(cx0 + 1, cy0 + 1, cx0 + 1 + 2 + ((c * 5 + r * 3 + 2) % 5), cy0 + 4, hex(cols[(c + r) % 3]))
        if (!on || fade < 1) { /* células vazias */ }
      }
      // gráfico de barras que crescem
      const hs = [6, 9, 5, 10, 8]
      hs.forEach((h, i) => {
        const gr = ease(seg(T, 0.76 + i * 0.012, 0.84 + i * 0.012))
        const hh = Math.round(h * gr * fade)
        if (hh > 0) { g.rect(x0 + 33 + i * 5, y1 - 2 - hh, x0 + 36 + i * 5, y1 - 2, hex(i % 2 ? '#3572A5' : YEL)); g.pset(x0 + 33 + i * 5, y1 - 2 - hh, hex('#ffffff')) }
      })
      hline(g, x0 + 32, x0 + 57, y1 - 1, hex('#4a5a7a'))
    }
  }
}
function sceneBg(g, t, st) {
  const act = st && st.mode === 'action'
  const T = act ? st.t : 0
  const rng = P.rng(21)
  // ----- céu através do vidro -----
  L.skyBands(g, 0, 58, [hex('#0a1330'), hex('#122046'), hex('#1b3262'), hex('#26457a')])
  L.stars(g, rng, 46, 34, [hex('#7a9ad6'), hex('#ffffff')], t, 1)
  L.shEll(g, 52, 13, 6, 6, ramp('#e9e2c6'))
  px(g, [[50, 11], [54, 15], [49, 14]], hex('#cfc7a6'))
  // estrutura de ferro da estufa
  const bar = ramp('#2c5a52')
  for (const x of [14, 41, 68, 95, 122, 149]) { g.rect(x, 0, x + 2, 58, bar[1]); vline(g, x, 0, 57, bar[3]); vline(g, x + 1, 0, 57, bar[0]) }
  for (const y of [18, 38]) { g.rect(0, y, 165, y + 2, bar[1]); hline(g, 0, 164, y, bar[3]); hline(g, 0, 164, y + 1, bar[0]) }
  // reflexos na vidraça
  for (const [x, y] of [[20, 4], [47, 22], [74, 4], [101, 40], [128, 22], [20, 42], [47, 4], [128, 4]]) { g.line(x, y + 8, x + 8, y, hex('#2e4f88'), 1); g.line(x + 3, y + 10, x + 10, y + 3, hex('#2a4a80'), 1) }
  // ----- plantas -----
  const gl = ramp('#2f9e55'), gd = ramp('#1f7a49')
  // trepadeiras penduradas
  for (const [vx, len, ph] of [[8, 22, 0], [30, 14, 1], [112, 12, 2], [134, 26, 3], [158, 18, 4]]) {
    for (let y = 0; y < len; y++) {
      const sx = vx + Math.round(Math.sin((y / 7 + ph) * 1.2 + t * TAU) * 1.2)
      g.pset(sx, y, gd[2])
      if (y % 4 === 2) { g.pset(sx - 1, y, gl[2]); g.pset(sx + 1, y + 1, gl[3]); g.pset(sx - 1, y - 1, gl[3]) }
    }
  }
  // estante esquerda com vasos
  g.rect(2, 36, 28, 38, ramp('#7a5a3a')[2]); hline(g, 2, 27, 36, ramp('#7a5a3a')[3]); hline(g, 2, 27, 37, ramp('#7a5a3a')[0])
  plantPot(g, 4, 31, 6, 5, '#c0603a'); leaf(g, 7, 31, 10, -2.2, gl); leaf(g, 7, 31, 11, -1.1, gd); leaf(g, 7, 31, 9, -1.6, gl)
  plantPot(g, 15, 31, 6, 5, '#d28a4a'); leaf(g, 18, 31, 9, -2.0, gd); leaf(g, 18, 31, 10, -1.2, gl)
  // flor brilhante (idle)
  const fl = Math.sin(t * TAU * 2) > 0
  px(g, [[18, 20], [17, 21], [19, 21], [18, 22], [18, 21]], fl ? hex('#ff9ad0') : hex('#e070b0')); px(g, [[18, 21]], hex('#ffe27a'))
  // planta grande à esquerda (monstera)
  plantPot(g, 4, 52, 12, 8, '#b4552e')
  for (const [a, ln] of [[-2.5, 16], [-2.0, 18], [-1.55, 19], [-1.1, 17], [-0.65, 14]]) leaf(g, 10, 52, ln, a, a < -1.5 ? gd : gl)
  // bancada com frascos
  const wood = ramp('#7a5a3a')
  shRect(g, 30, 52, 70, 56, wood)
  g.rect(32, 56, 36, 62, wood[1]); g.rect(64, 56, 68, 62, wood[1]); g.rect(30, 56, 70, 58, wood[0])
  // frascos na bancada
  const cols = ['#3572A5', '#ffd43b', '#7ddf64', '#ff7aa8', '#6fb8ff']
  ;[[34, 0], [42, 1], [50, 2], [58, 3], [65, 4]].forEach(([x, i]) => {
    const r = ramp(cols[i]), hh = [5, 7, 5, 6, 4][i]
    g.rect(x, 52 - hh, x + 4, 52, r[2]); g.rect(x + 1, 52 - hh - 2, x + 3, 52 - hh, hex('#b9dcf5')); hline(g, x + 1, x + 2, 52 - hh - 3, hex('#a0683a'))
    px(g, [[x, 52 - hh + 1], [x, 52 - hh + 2]], r[3]); vline(g, x + 3, 52 - hh + 1, 51, r[1])
  })
  // bolha do frasco azul (loop)
  { const p = t % 1; g.pset(36, 44 - p * 5, hex('#bfe0ff')) }
  // microscópio/livro
  g.rect(52, 49, 56, 52, ramp('#b4552e')[2]); hline(g, 52, 55, 49, ramp('#b4552e')[3])
  // ----- chão -----
  L.floorTiles(g, 58, [hex('#142823'), hex('#1e3a30'), hex('#274a3c')], 18, 6)
  hline(g, 0, 164, 58, hex('#0e1c18'))
  // cogumelos brilhantes
  for (const [mx, my] of [[24, 68], [30, 72], [142, 74]]) { g.rect(mx, my, mx + 1, my + 3, hex('#cfe8d8')); ell(g, mx + 0.5, my, 2.4, 1.6, hex('#46d6c8')); px(g, [[mx - 1, my - 1], [mx + 1, my]], hex('#e6fffa')) }
  // vagalumes em órbita
  for (let i = 0; i < 3; i++) {
    const ph = i * 2.1
    const fx = [40, 76, 142][i] + Math.cos(t * TAU + ph) * 7, fy = [30, 22, 48][i] + Math.sin(t * TAU * 2 + ph) * 3
    g.pset(fx, fy, hex('#eaff7a')); if (Math.sin(t * TAU * 3 + ph) > 0.3) { g.pset(fx + 1, fy, hex('#9ac84a')); g.pset(fx - 1, fy, hex('#9ac84a')) }
  }
  // líquido do caldeirão muda de cor na reação
  let liq = GRN
  if (act) {
    const bl = seg(T, LAND_L, LAND_L + 0.04) * (1 - seg(T, LAND_R, LAND_R + 0.03))
    const yl = seg(T, LAND_R, LAND_R + 0.03) * (1 - seg(T, 0.5, 0.8))
    const fl2 = T > 0.44 && T < 0.5 ? 1 : 0
    liq = mix(mix(GRN, BLUE, bl * 0.9), YEL, yl * 0.7)
    if (fl2) liq = hex('#e8fff2')
    liq = typeof liq === 'number' ? liq : hex(liq)
  }
  cauldron(g, liq, t, st, T)
  screen(g, st, T, act, t)
}

// ---------- efeitos ----------
function catmull(pts, s) {
  const n = pts.length - 1
  const f = P.clamp(s) * n
  const i = Math.min(n - 1, Math.floor(f)), u = f - i
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)]
  const c = (a, b, c_, d) => 0.5 * ((2 * b) + (-a + c_) * u + (2 * a - 5 * b + 4 * c_ - d) * u * u + (-a + 3 * b - 3 * c_ + d) * u * u * u)
  return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])]
}
const PATH = [[118, 58], [117, 50], [108, 44], [98, 40], [92, 30], [100, 22], [116, 24], [132, 20], [146, 22]]
function snake(g, T) {
  const a = seg(T, 0.5, 0.7)
  if (a <= 0) return
  const dissolve = seg(T, 0.72, 0.82)
  const b = new P.Buf(165, 78)
  const N = 19
  const head = ease(a) * 1.0
  for (let i = N - 1; i >= 0; i--) {
    const s = head - i * 0.033
    if (s < 0) continue
    if (dissolve > 0 && i >= N * (1 - dissolve)) continue
    const p = catmull(PATH, s)
    const q = catmull(PATH, Math.min(1, s + 0.02))
    let dx = q[0] - p[0], dy = q[1] - p[1]
    const dl = Math.hypot(dx, dy) || 1
    const wob = Math.sin(s * 22 - T * 45) * 2.2 * Math.min(1, s * 6)
    const x = p[0] - dy / dl * wob, y = p[1] + dx / dl * wob
    const r = i === 0 ? 3.6 : 3.2 - i * 0.075
    const col = Math.floor((i + 1) / 2) % 2 ? ramp(BLUE) : ramp(YEL)
    shEll(b, x, y, r, r, col)
    if (i === 0) {
      // olhos e língua
      b.pset(x - 1, y - 1, hex('#ffffff')); b.pset(x + 1, y - 1, hex('#ffffff')); b.pset(x - 1, y, hex('#14202e')); b.pset(x + 1, y, hex('#14202e'))
      const tx = x + (dx / dl) * 4, ty = y + (dy / dl) * 4
      if (Math.floor(T * 40) % 2) { b.pset(tx, ty, hex('#ff4a5a')); b.pset(tx + 1, ty - 1, hex('#ff4a5a')); b.pset(tx + 1, ty + 1, hex('#ff4a5a')) }
    }
  }
  const o = P.outline(b, hex('#0a1226'), { corners: false })
  g.sprite(o, -1, -1)
}
function fxBack(g, st) {}
function fxFront(g, st) {
  if (st.mode !== 'action') return
  const T = st.t
  // projéteis: frascos em arco até o caldeirão
  const shots = [[REL_L, LAND_L, BLUE, 28, 1], [REL_R, LAND_R, YEL, 22, 0]]
  for (const [r, l, col, apex, isL] of shots) {
    if (T < r || T > l) continue
    const u = (T - r) / (l - r)
    const p = pose({ mode: 'action', t: r, i: 0, n: 20 })
    const kk = keyAt(r)
    const org = isL ? [82 - 7 + Math.round(kk.lean) + Math.round(kk.l[0]) + 1, 70 - 18 + Math.round(kk.l[1]) - 2] : [82 + 6 + Math.round(kk.lean) + Math.round(kk.r[0]) + 2, 70 - 18 + Math.round(kk.r[1]) - 2]
    const tx = CAU[0] + (isL ? -3 : 3), ty = CAU[1] - 2
    const x = lerp(org[0], tx, u), y = lerp(org[1], ty, u) - 4 * (apex * 0.5) * u * (1 - u)
    flaskPixels(g, x, y, u * TAU * 1.5 + (isL ? 0 : 1), col, true)
    // rastro
    for (let k = 1; k <= 3; k++) { const uu = Math.max(0, u - k * 0.1); g.pset(lerp(org[0], tx, uu), lerp(org[1], ty, uu) - 2 * apex * uu * (1 - uu), mix(col, '#ffffff', 0.3 + 0.2 * k)) }
    void p
  }
  // respingos e ondas ao cair
  for (const [l, col] of [[LAND_L, BLUE], [LAND_R, YEL]]) {
    const a = (T - l) / 0.06
    if (a < 0 || a > 1) continue
    for (let k = 0; k < 9; k++) {
      const an = -Math.PI * (0.15 + 0.7 * k / 8)
      const sp = 5 + (k % 3) * 3
      g.pset(CAU[0] + (col === BLUE ? -3 : 3) + Math.cos(an) * sp * a * 1.4, CAU[1] + Math.sin(an) * sp * a * 1.4 + a * a * 5, k % 2 ? hex(col) : hex('#ffffff'))
    }
    g.ring(CAU[0] + (col === BLUE ? -3 : 3), CAU[1] + 1, 2 + a * 9, 1, hex(col), 1 - a * 0.5, 0.3)
  }
  // BOOM: reação — flash e ondas verdes
  const b = seg(T, 0.43, 0.6)
  if (b > 0 && b < 1) {
    const rr = 3 + b * 24
    g.ring(CAU[0], CAU[1], rr, 1, b < 0.4 ? hex('#ffffff') : hex('#7ddf64'), 1 - b * 0.6, 0.38)
    if (b < 0.6) g.ring(CAU[0], CAU[1], rr * 0.6, 1, hex(YEL), 1, 0.38)
    for (let k = 0; k < 12; k++) {
      const an = (k / 12) * TAU + 0.3, d = rr * (0.8 + (k % 3) * 0.15)
      g.pset(CAU[0] + Math.cos(an) * d, CAU[1] + Math.sin(an) * d * 0.7 - b * 10, k % 3 === 0 ? hex('#ffffff') : k % 3 === 1 ? hex(BLUE) : hex(YEL))
    }
    // coluna de gás verde subindo
    for (let k = 0; k < 6; k++) { const hh = b * 22 - k * 3; if (hh > 0) g.blob(CAU[0] + Math.sin(k + b * 6) * 3, CAU[1] - hh, 3 - k * 0.3, hex(k % 2 ? '#4fcf9a' : '#8af0c0'), 0.8) }
  }
  snake(g, T)
  // faíscas entrando no notebook e brilho
  const d = seg(T, 0.7, 0.82)
  if (d > 0 && d < 1) {
    for (let k = 0; k < 14; k++) {
      const x = 98 + ((k * 13) % 52), y = 36 - d * 26 + ((k * 7) % 5)
      g.pset(x, y, k % 2 ? hex(YEL) : hex('#6fb8ff'))
    }
  }
  const pop = seg(T, 0.82, 0.9) * (1 - seg(T, 0.9, 0.95))
  if (pop > 0.05) for (let k = 0; k < 8; k++) { const an = k / 8 * TAU; g.pset(124 + Math.cos(an) * (30 + pop * 6), 20 + Math.sin(an) * (17 + pop * 4), k % 2 ? hex('#ffffff') : hex(YEL)) }
}

module.exports = {
  id: 'python', name: 'Data Alchemist', lang: 'Python', langs: ['Jupyter Notebook', 'R', 'Julia'], color: '#3572A5', accent: '#ffd43b',
  sceneName: 'Estufa de Poções', action: 'Arremessa frascos azul e amarelo no caldeirão; a reação solta uma cobra de gás que entra no notebook e imprime df.head() e um gráfico',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    const p = pose(st)
    L.hero(g, cx, fy, { pal, hair, hat, torso, held, sleeve: '#178a7c' }, p)
  },
}
