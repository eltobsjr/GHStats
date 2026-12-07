// Goroutine Monk (Go) — Oficina de Autômatos
// Ação: o monge junta as mãos (orbe de energia), bate palmas e grita "go func()": 9 gophers-autômatos
// saem do main() e disparam em paralelo por 3 esteiras; todos caem no chan e o WaitGroup fecha 9/9.
const L = require('../lib')
const { P, hex, ramp, mix, shRect, ell, shEll, px, hline, vline, thick, text, textC } = L

const ease = (x) => x * x * (3 - 2 * x)
const seg = (t, a, b) => P.clamp((t - a) / (b - a))
const TAU = Math.PI * 2

const pal = { skin: '#f3cba2', cloth: '#00ADD8', trim: '#f3e9c9', pants: '#17546f', boots: '#6b4a2a', eye: hex('#14202e') }

// ---------- gophers (goroutines) ----------
const LANES = [55, 64, 75] // linha de apoio (pés) de cada esteira
const X0 = 27, X1 = 140 // saída do main() e entrada do chan
const GO = []
for (let k = 0; k < 9; k++) GO.push({ lane: [0, 2, 1, 1, 0, 2, 2, 1, 0][k], ts: 0.2 + k * 0.032, dur: [0.3, 0.26, 0.3, 0.24, 0.28, 0.3, 0.26, 0.24, 0.28][k] })
const arrive = (g) => g.ts + g.dur
const gx = (g, t) => X0 + (X1 - X0) * P.clamp((t - g.ts) / g.dur)

// um gopher 9x9 de frente correndo de lado
function gopher(g, x, f, fr, clipL = -999, clipR = 999, hue = 0) {
  const b = new P.Buf(15, 15)
  b.ox = Math.round(x) - 7
  b.oy = f - 12
  const body = ramp(hue ? '#6fe0c0' : '#4cc9e4')
  const X = Math.round(x)
  shEll(b, X - 0.5, f - 5, 4.6, 4.2, body)
  // orelhas
  b.rect(X - 4, f - 9, X - 2, f - 7, body[1]); b.rect(X + 2, f - 9, X + 4, f - 7, body[1])
  px(b, [[X - 4, f - 9], [X - 3, f - 9]], body[2])
  // olhos grandes
  b.rect(X - 3, f - 7, X - 1, f - 5, hex('#ffffff')); b.rect(X + 1, f - 7, X + 3, f - 5, hex('#ffffff'))
  px(b, [[X - 2, f - 6], [X + 2, f - 6]], hex('#14202e'))
  // focinho e dentes
  px(b, [[X - 1, f - 5], [X, f - 5]], hex('#e7b08a'))
  b.rect(X - 1, f - 4, X + 1, f - 2, hex('#ffffff'))
  px(b, [[X - 1, f - 3], [X, f - 3]], hex('#cfe3ea'))
  // pés alternando
  const up = fr % 2
  b.rect(X - 3, f - 1 - up, X - 1, f - up, hex('#7a5a3a'))
  b.rect(X + 1, f - 2 + up, X + 3, f - 1 + up, hex('#7a5a3a'))
  const o = P.outline(b, hex('#10202c'), { corners: false })
  for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
    const c = o.px[j * o.w + i]
    const wx = b.ox - 1 + i
    if ((c >>> 24) && wx >= clipL && wx < clipR) g.pset(wx, b.oy - 1 + j, c)
  }
}
function puff(g, x, y, r, c1, c2, dens = 0.9) {
  g.blob(x, y, r, c2, dens)
  g.blob(x - 1, y - 1, r * 0.6, c1, dens)
}

// ---------- engrenagem com dentes, raios e rotação ----------
function gear(g, cx, cy, r, teeth, ang, rp, hole = 2, open = true) {
  const td = Math.max(1.4, r * 0.2)
  for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++)
    for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy)
      if (d > r) continue
      const th = Math.atan2(dy, dx)
      if (d > r - td && Math.cos(teeth * (th - ang)) < -0.05) continue
      if (d < hole) { g.pset(x, y, rp[0]); continue }
      if (open && r > 7 && d > hole + 2 && d < r - td - 1.6 && Math.abs(Math.sin(2 * (th - ang))) > 0.4) continue
      const l = -(dx * 0.6 + dy * 0.8) / r
      let c = l > 0.4 ? rp[3] : l > -0.1 ? rp[2] : l > -0.5 ? rp[1] : rp[0]
      if (d > r - td - 0.2 && d <= r - td + 0.8) c = rp[1] // anel interno
      if (d < hole + 1.2) c = rp[3]
      g.pset(x, y, c)
    }
}

// ---------- o herói ----------
let CUR = { t: 0, mode: 'idle' }

function pose(st) {
  const t = st.t
  if (st.mode === 'idle') {
    const up = t >= 0.25 && t < 0.75
    return { dy: up ? -1 : 0, lArm: [-1, 8], rArm: [1, up ? 7 : 8], eyes: st.i % 12 === 7 ? 'blink' : 'open', mouth: 'flat', orb: 0 }
  }
  const join = ease(seg(t, 0.03, 0.15))          // mãos se juntam
  const open = ease(seg(t, 0.255, 0.31))          // palmas e braços abertos
  const bow = ease(seg(t, 0.74, 0.82))            // volta ao namastê
  const rest = ease(seg(t, 0.88, 0.98))           // volta ao repouso
  const mid = join * (1 - open) + bow * (1 - rest)
  let l = [-1 + 6 * mid, 8 - 3 * mid], r = [1 - 8 * mid, 8 - 3 * mid]
  // abrir: braços sobem para os lados
  l = [l[0] + (-10 - 5) * open * (1 - bow), l[1] + (-3 - 9) * open * (1 - bow)]
  r = [r[0] + (11 + 7) * open * (1 - bow), r[1] + (-3 - 9) * open * (1 - bow)]
  // flick a cada goroutine lançada (braços alternando)
  let fl = 0, fr = 0
  GO.forEach((g, k) => { const b = Math.max(0, 1 - Math.abs(t - g.ts) / 0.03); if (k % 2) fr = Math.max(fr, b); else fl = Math.max(fl, b) })
  if (open > 0.9 && bow < 0.1) { l[1] -= fl * 2; r[1] -= fr * 2; l[0] -= fl; r[0] += fr }
  const orb = ease(seg(t, 0.12, 0.23)) * (1 - seg(t, 0.255, 0.275))
  const shout = t > 0.255 && t < 0.62
  return {
    dy: (t > 0.1 && t < 0.25 ? 1 : 0) + (t > 0.74 && t < 0.9 ? 1 : 0),
    lArm: [Math.round(l[0]), Math.round(l[1])], rArm: [Math.round(r[0]), Math.round(r[1])],
    eyes: t > 0.08 && t < 0.25 ? 'closed' : shout ? 'wide' : t > 0.74 && t < 0.9 ? 'closed' : 'open',
    mouth: shout ? 'open' : t > 0.74 && t < 0.9 ? 'smile' : 'flat',
    stance: t > 0.25 && t < 0.8 ? 2 : 0,
    head: [0, shout && t < 0.4 ? -1 : 0],
    orb,
  }
}

function hat(g, hx, hy, ctx) {
  const s = ramp('#e0b95c')
  const cx = hx + 6
  // aba larga e cone de palha
  ell(g, cx, hy + 1.5, 12.5, 3.2, s[2])
  g.poly([[hx - 5, hy + 2], [hx + 17, hy + 2], [cx + 1, hy - 9], [cx - 1, hy - 9]], s[2])
  // sombra à direita do cone e brilho à esquerda
  g.poly([[cx + 1, hy - 9], [hx + 17, hy + 2], [cx + 3, hy + 2]], s[1])
  g.poly([[cx - 1, hy - 9], [hx - 5, hy + 2], [cx - 3, hy + 2]], s[3])
  // fios de palha
  for (const [bx, ex] of [[-3, 3], [1, 5], [5, 7], [8, 9], [11, 11], [15, 13]]) g.line(cx + (bx > 5 ? 0.5 : -0.5), hy - 8, hx + bx, hy + 1, s[1], 1)
  hline(g, hx - 5, hx + 17, hy + 3, s[1]); hline(g, hx - 3, hx + 15, hy + 4, s[0])
  hline(g, hx - 2, hx + 4, hy + 1, s[3])
  // fita ciano
  hline(g, hx + 0, hx + 12, hy + 2, hex('#00ADD8'))
  px(g, [[hx + 11, hy + 2], [hx + 12, hy + 3], [hx + 13, hy + 5]], hex('#7fe6f5'))
  // jugular
  vline(g, hx + 1, hy + 5, hy + 11, hex('#7a5a2c')); vline(g, hx + 11, hy + 5, hy + 11, hex('#7a5a2c'))
}
function hair(g, hx, hy, ctx) {
  const sk = ctx.skin
  const ey = hy + 6
  const e = (ctx.pose && ctx.pose.eyes) || 'open'
  // orelhas de gopher
  g.rect(hx - 2, hy + 5, hx, hy + 9, sk[1]); g.rect(hx + 12, hy + 5, hx + 14, hy + 9, sk[1])
  px(g, [[hx - 1, hy + 6], [hx + 12, hy + 6]], hex('#e7a0a0'))
  // olhos grandes
  const dark = hex('#14202e'), wh = hex('#ffffff')
  for (const ex of [hx + 2, hx + 7]) {
    g.rect(ex, ey - 1, ex + 3, ey + 3, sk[2])
    if (e === 'closed' || e === 'blink') {
      hline(g, ex, ex + 2, ey + 1, dark); px(g, [[ex, ey], [ex + 2, ey]], dark)
    } else {
      g.rect(ex, ey - 1, ex + 3, ey + 3, wh)
      g.rect(ex + 1, ey, ex + 3, ey + 2, dark)
      px(g, [[ex + 1, ey]], wh)
      if (e === 'wide') { hline(g, ex, ex + 2, ey - 2, dark) }
    }
  }
  // focinho + dentes de coelho
  px(g, [[hx + 5, hy + 8], [hx + 6, hy + 8]], hex('#c98a6a'))
  g.rect(hx + 5, hy + 10, hx + 7, hy + 12, wh)
  px(g, [[hx + 5, hy + 11], [hx + 6, hy + 11]], hex('#cfe3ea'))
  vline(g, hx + 5, hy + 12, hy + 12, hex('#cfe3ea'))
  if (e !== 'wide') px(g, [[hx + 4, hy + 10], [hx + 7, hy + 10]], sk[0])
}
function torso(g, ctx, b) {
  const c = ramp('#00ADD8'), w = ramp('#f3e9c9'), brass = ramp('#e0a43a')
  const mx = ctx.cx + ctx.lean
  // gola em V cruzada (quimono)
  g.line(b.tx0 + 1, b.ty0, mx, b.ty0 + 8, w[2], 1)
  g.line(b.tx1 - 2, b.ty0, mx, b.ty0 + 8, w[1], 1)
  px(g, [[b.tx0 + 2, b.ty0], [b.tx1 - 3, b.ty0]], w[3])
  vline(g, mx, b.ty0 + 7, b.ty0 + 8, c[0])
  // faixa (obi) escura com fivela em engrenagem
  g.rect(b.tx0, b.ty0 + 9, b.tx1, b.ty0 + 12, hex('#15344a'))
  hline(g, b.tx0, b.tx1 - 1, b.ty0 + 9, hex('#1f4a66'))
  g.rect(mx - 1, b.ty0 + 9, mx + 2, b.ty0 + 12, brass[2]); px(g, [[mx - 1, b.ty0 + 9]], brass[3]); px(g, [[mx, b.ty0 + 10]], brass[0])
  // ponta da faixa
  g.rect(b.tx0 + 1, b.ty0 + 12, b.tx0 + 3, b.ty0 + 15, w[2]); px(g, [[b.tx0 + 1, b.ty0 + 12]], w[3])
}
// mochila: engrenagem grande de latão, engrenagem pequena e chaminé a vapor
function under(g, ctx) {
  const brass = ramp('#e0a43a'), steel = ramp('#7f93ad')
  const cx = ctx.cx + ctx.lean, dy = ctx.dy
  const t = CUR.t
  const u = CUR.mode === 'idle' ? t : ease(seg(t, 0.12, 0.85))
  const A = (n) => u * TAU / (CUR.mode === 'idle' ? n : 1)
  const a1 = A(10)
  // engrenagem grande de latão atrás do ombro direito, pequena de aço no esquerdo, tubo de vapor
  gear(g, cx + 9, ctx.fy - 25 + dy, 10, 10, a1, brass, 2)
  gear(g, cx - 10, ctx.fy - 20 + dy, 5.2, 7, -A(7), steel, 1.4)
  gear(g, cx + 10, ctx.fy - 5 + dy, 4.2, 6, A(6), steel, 1.2)
  shRect(g, cx - 3, ctx.fy - 22 + dy, cx + 4, ctx.fy - 8 + dy, ramp('#8a5f2c'))
}
function held(g, ctx) {
  const o = ctx.pose.orb
  if (!(o > 0.02)) return
  const mx = Math.round((ctx.hL[0] + ctx.hR[0]) / 2) + 2, my = Math.min(ctx.hL[1], ctx.hR[1]) - 2
  const r = 1 + o * 3.4
  g.blob(mx, my, r + 1.5, hex('#00ADD8'), 0.45)
  g.blob(mx, my, r, hex('#5fe3f5'), 1)
  g.blob(mx, my, r * 0.55, hex('#ffffff'), 1)
  for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + o * 6; g.pset(mx + Math.cos(an) * (r + 3), my + Math.sin(an) * (r + 3), hex('#c5f6ff')) }
}

// ---------- cenário ----------
function drawBelt(g, y0, h, off, tint) {
  g.rect(0, y0, g.w, y0 + h, hex('#171f2b'))
  hline(g, 0, g.w - 1, y0, hex('#3b4a60'))
  hline(g, 0, g.w - 1, y0 + h - 1, hex('#0c121a'))
  for (let x = -12; x < g.w + 12; x += 12) {
    const X = x + off
    // seta ">" da esteira
    for (let j = 0; j < h - 2; j++) { const d = j < (h - 2) / 2 ? j : h - 3 - j; g.pset(X + d, y0 + 1 + j, tint) }
  }
}
function sceneBg(g, t, st) {
  const act = st && st.mode === 'action'
  const T = act ? st.t : 0
  // ----- parede: faixas azul-ardósia -----
  const W = [hex('#18233a'), hex('#22314f'), hex('#2c3f64'), hex('#3a5280')]
  L.skyBands(g, 0, 58, [W[0], W[1], W[2]])
  // painéis com rebites
  for (let x = 28; x < 140; x += 28) { vline(g, x, 0, 57, W[0]); vline(g, x + 1, 0, 57, W[3]); for (let y = 6; y < 56; y += 14) { px(g, [[x - 2, y], [x + 3, y]], W[3]) } }
  hline(g, 0, 164, 40, W[0]); hline(g, 0, 164, 41, W[3])
  // cano superior com válvulas
  const pipe = ramp('#5f7694')
  g.rect(28, 3, 140, 8, pipe[2]); hline(g, 28, 139, 3, pipe[3]); hline(g, 28, 139, 7, pipe[1]); hline(g, 28, 139, 8, pipe[0])
  for (let x = 40; x < 140; x += 32) { g.rect(x, 2, x + 4, 9, pipe[1]); hline(g, x, x + 3, 2, pipe[3]); g.rect(x + 1, 9, x + 3, 12, hex('#e0a43a')) }
  // vapor saindo das válvulas (loop)
  for (let j = 0; j < 3; j++) {
    const bx = 42 + j * 32
    for (let k = 0; k < 3; k++) {
      const p = (t * 1 + k / 3 + j * 0.31) % 1
      g.blob(bx + 2 + Math.sin((p + j) * TAU) * 1.4, 13 + p * 18, 1 + p * 2.4, hex(p > 0.55 ? '#6d85a3' : '#b9cde0'), 1 - p * 0.7)
    }
  }
  // engrenagens da parede (giram)
  const gearT = act ? ease(seg(T, 0.12, 0.85)) : t
  const ga = (n, dir) => dir * gearT * TAU / (act ? 1 : n)
  const dark = ramp('#8a5f2c'), mid = ramp('#6a7f9f')
  gear(g, 47, 24, 15, 12, ga(12, 1), dark, 3)
  gear(g, 69, 36, 8.5, 7, ga(7, -1), mid, 2)
  gear(g, 32, 47, 7.5, 7, ga(7, -1), mid, 2)
  gear(g, 116, 40, 12, 10, ga(10, 1), dark, 2.5)
  // quadro-negro (blueprint) com código
  shRect(g, 112, 10, 137, 31, ramp('#1b3b5a'))
  rectLine(g, 112, 10, 137, 31, hex('#0c1c2e'))
  text(g, 117, 13, 'GO', hex('#7fe6f5'), 1)
  text(g, 114, 22, '<-CH', hex('#e0a43a'), 1)
  // lâmpadas penduradas com halo
  for (const lx of [62, 100]) {
    vline(g, lx, 8, 14, hex('#0c121a'))
    const fl = 1 + Math.round(Math.sin(t * TAU * 3 + lx))
    g.blob(lx, 17, 9 + fl * 0.5, hex('#2a4a66'), 0.5)
    g.blob(lx, 17, 5, hex('#3a7aa0'), 0.7)
    ell(g, lx, 16.5, 3, 2.5, hex('#bff6ff')); px(g, [[lx - 1, 15]], hex('#ffffff'))
    g.rect(lx - 2, 13, lx + 3, 15, hex('#4a5a72'))
  }
  // prateleira com autômatos de brinquedo
  g.rect(60, 53, 98, 55, hex('#3b4a60')); hline(g, 60, 97, 53, hex('#566d8f'))
  const blink = Math.sin(t * TAU * 2) > 0.2
  for (let i = 0; i < 3; i++) {
    const bx = 64 + i * 12
    shRect(g, bx, 46, bx + 7, 53, ramp(['#4a6a8a', '#8a6a4a', '#4a8a7a'][i]))
    g.rect(bx + 1, 48, bx + 3, 50, hex('#0c121a')); g.rect(bx + 4, 48, bx + 6, 50, hex('#0c121a'))
    px(g, [[bx + 2, 49]], blink ^ (i % 2) ? hex('#7fe6f5') : hex('#1b4a5a')); px(g, [[bx + 5, 49]], blink ^ (i % 2) ? hex('#7fe6f5') : hex('#1b4a5a'))
    vline(g, bx + 3, 43, 45, hex('#8aa0b8')); px(g, [[bx + 3, 42]], blink ^ (i % 2) ? hex('#ff9a4a') : hex('#7a4a2a'))
  }
  // chão em grade metálica
  L.floorTiles(g, 58, [hex('#121a26'), hex('#223044'), hex('#2b3c54')], 16, 6)
  hline(g, 0, 164, 58, hex('#3b4a60'))

  // bancada-esteira A (atrás)
  g.rect(27, 58, 141, 62, hex('#0c121a'))
  for (let x = 30; x < 140; x += 22) g.rect(x, 58, x + 3, 62, hex('#2a3a50'))
  const off = act ? Math.round(ease(seg(T, 0.15, 0.85)) * 36) % 12 : Math.floor(t * 12) % 12
  drawBelt(g, 55, 3, off, hex('#00ADD8'))
  drawBelt(g, 64, 4, off, hex('#00ADD8'))
  drawBelt(g, 75, 3, off, hex('#00ADD8'))

  // ----- máquina main() à esquerda e chan à direita -----
  machine(g, 3, 'MAIN', false, T, act, t)
  machine(g, 139, 'CHAN', true, T, act, t)

  // gopher solitário passeando na esteira B no idle
  if (!act) {
    const x = -14 + t * 190
    gopher(g, x, LANES[1], Math.floor(t * 40), X0, X1 + 1)
  }
}
function rectLine(g, x0, y0, x1, y1, c) { hline(g, x0, x1, y0, c); hline(g, x0, x1, y1, c); vline(g, x0, y0, y1, c); vline(g, x1, y0, y1, c) }
function machine(g, x, label, right, T, act, t) {
  const m = ramp('#4d6485')
  const w = 24
  shRect(g, x, 20, x + w, 78, m)
  // rebites
  for (let y = 24; y < 78; y += 8) { px(g, [[x + 2, y], [x + w - 3, y]], m[3]) }
  // placa de título
  g.rect(x + 2, 22, x + w - 2, 31, hex('#0c1c2e'))
  rectLine(g, x + 2, 22, x + w - 3, 30, hex('#00ADD8'))
  textC(g, x + w / 2, 24, label, hex('#7fe6f5'), 1)
  // tela
  g.rect(x + 2, 33, x + w - 2, 44, hex('#07141f'))
  rectLine(g, x + 2, 33, x + w - 3, 43, hex('#2a3a50'))
  if (right) {
    let n = 0
    GO.forEach((gg) => { if (act && T >= arrive(gg)) n++ })
    if (T >= 0.9) n = 0
    const full = n === 9
    const flash = full && Math.floor(T * 20) % 2 === 0
    textC(g, x + w / 2 + 0.5, 36, n + '/9', full ? (flash ? hex('#ffffff') : hex('#7ff0a0')) : hex('#7fe6f5'), 1)
  } else {
    // main(): luz de "rodando"
    const on = act ? T > 0.2 && T < 0.8 : Math.sin(t * TAU * 2) > 0
    textC(g, x + w / 2 + 0.5, 36, act && T > 0.2 && T < 0.8 ? 'GO!' : '...', on ? hex('#ffb35a') : hex('#7fe6f5'), 1)
  }
  // portas (3 esteiras)
  for (const f of LANES) {
    const y0 = f - 9
    g.rect(x + (right ? 0 : 2), y0, x + (right ? w - 2 : w), f, hex('#05090f'))
    rectLine(g, x + (right ? 0 : 2), y0 - 1, x + (right ? w - 2 : w), f, m[0])
    hline(g, x + (right ? 0 : 3), x + (right ? w - 3 : w - 1), y0 - 1, m[3])
  }
}

// ---------- efeitos ----------
function lanesOf(T, front) {
  const out = []
  GO.forEach((gg, k) => {
    if (T < gg.ts || T > arrive(gg)) return
    const isFront = gg.lane === 2
    if (isFront !== front) return
    out.push([gg, k])
  })
  return out
}
function drawGoroutines(g, st, front) {
  if (st.mode !== 'action') return
  const T = st.t
  for (const [gg, k] of lanesOf(T, front)) {
    const x = gx(gg, T)
    const f = LANES[gg.lane]
    const fr = Math.floor(x / 4)
    // rastro de velocidade
    const tc = hex('#7fe6f5'), tc2 = hex('#2a7a9a')
    for (let j = 0; j < 3; j++) hline(g, x - 12 - j * 3 - (k % 2) * 2, x - 7 - j * 3 - (k % 2) * 2 + 0, f - 7 + j * 2, j ? tc2 : tc)
    gopher(g, x, f - ((fr >> 0) % 2), fr, X0, X1, k % 3 === 2 ? 1 : 0)
    // nuvem de saída
    const age = (T - gg.ts) / 0.04
    if (age < 1) puff(g, X0 + 2, f - 5, 6 - age * 2, hex('#ffffff'), hex('#b9e6f2'), 0.9 - age * 0.4)
  }
  if (front) return
}
function fxBack(g, st) {
  if (st.mode !== 'action') return
  const T = st.t
  // aura do clap: círculo de pulso atrás do herói
  const a = seg(T, 0.26, 0.5)
  if (a > 0 && a < 1) {
    const c = a < 0.35 ? hex('#ffffff') : hex('#7fe6f5')
    g.ring(82, 46, 6 + a * 40, 1, c, 1 - a * 0.6, 0.8)
    if (a < 0.6) g.ring(82, 46, 3 + a * 22, 1, hex('#00ADD8'), 1, 0.8)
  }
  drawGoroutines(g, st, false)
}
function fxFront(g, st) {
  if (st.mode !== 'action') return
  const T = st.t
  drawGoroutines(g, st, true)
  // faíscas do clap
  const c = seg(T, 0.24, 0.4)
  if (c > 0 && c < 1) {
    for (let k = 0; k < 10; k++) {
      const an = (k / 10) * TAU + 0.2
      const d = 4 + c * 20
      g.pset(82 + Math.cos(an) * d, 54 + Math.sin(an) * d * 0.7, k % 2 ? hex('#ffffff') : hex('#7fe6f5'))
      if (c < 0.5) g.pset(82 + Math.cos(an) * d * 0.7, 54 + Math.sin(an) * d * 0.5, hex('#00ADD8'))
    }
  }
  // holograma "go func()"
  const hh = ease(seg(T, 0.27, 0.35)) * (1 - ease(seg(T, 0.58, 0.68)))
  if (hh > 0.05) {
    const s = 'go func()'
    const w = L.FONT.width(s)
    const y = 6 - Math.round((1 - hh) * 6) + 4
    L.FONT.draw(g, 82 - (w >> 1) + 1, y + 1, s, hex('#07202e'), 1)
    L.FONT.draw(g, 82 - (w >> 1), y, s, hh > 0.8 ? hex('#ffffff') : hex('#7fe6f5'), 1)
    hline(g, 82 - (w >> 1) - 2, 82 + (w >> 1) + 1, y + 9, hex('#00ADD8'))
  }
  // "go" subindo a cada lançamento
  GO.forEach((gg, k) => {
    const a = (T - gg.ts) / 0.07
    if (a < 0 || a > 1 || k > 5) return
    const f = LANES[gg.lane]
    L.FONT.draw(g, 30, f - 15 - Math.round(a * 4), 'GO', a < 0.5 ? hex('#ffffff') : hex('#7fe6f5'), 1)
  })
  // chegada: faíscas na entrada do chan
  GO.forEach((gg) => {
    const a = (T - arrive(gg)) / 0.05
    if (a < 0 || a > 1) return
    const f = LANES[gg.lane] - 5
    for (let j = 0; j < 5; j++) {
      const an = (j / 5) * Math.PI - Math.PI / 2 + 0.2
      g.pset(139 - Math.cos(an) * a * 7, f + Math.sin(an) * a * 7, j % 2 ? hex('#ffffff') : hex('#7fe6f5'))
    }
  })
  // sincronização: onda no chan + "<-done"
  const sy = seg(T, 0.74, 0.92)
  if (sy > 0 && sy < 1) {
    g.ring(151, 50, 4 + sy * 28, 1, sy < 0.4 ? hex('#ffffff') : hex('#7ff0a0'), 1 - sy * 0.7, 1.2)
    const s = '<-DONE'
    const w = L.FONT.width(s)
    const y = 37 - Math.round(sy * 4)
    L.FONT.draw(g, 101, y + 1, s, hex('#07202e'), 1)
    L.FONT.draw(g, 100, y, s, sy < 0.5 ? hex('#ffffff') : hex('#7ff0a0'), 1)
    for (let k = 0; k < 6; k++) {
      const an = k / 6 * TAU
      g.pset(151 + Math.cos(an) * (8 + sy * 12), 28 + Math.sin(an) * (6 + sy * 8), hex('#7ff0a0'))
    }
  }
}

module.exports = {
  id: 'go', name: 'Goroutine Monk', lang: 'Go', langs: [], color: '#00ADD8', accent: '#3fd0e8',
  sceneName: 'Oficina de Autômatos', action: 'Bate palmas, grita go func() e 9 gophers disparam em paralelo até o chan fechar o WaitGroup',
  CX: 82, FY: 70, nAction: 20, nIdle: 12,
  sceneBg, fxBack, fxFront,
  hero(g, cx, fy, st) {
    CUR = st
    const p = pose(st)
    L.hero(g, cx, fy, { pal, hat, hair, torso, under, held, sleeve: '#0a93bd' }, p)
  },
}
