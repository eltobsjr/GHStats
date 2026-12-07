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

function sceneBg(g, t, st) {
  const rng = P.rng(11)
  L.skyBands(g, 0, 52, [hex('#0b0a24'), hex('#14123a'), hex('#1f1b55'), hex('#2f2a73')])
  L.stars(g, rng, 55, 40, [hex('#8f8fd6'), hex('#ffffff')], t, 1)
  // lua
  L.shEll(g, 128, 15, 7, 7, ramp('#e6dcc0'))
  px(g, [[126, 13], [130, 17], [125, 16]], hex('#cbbf9f'))
  // torre-observatório à direita
  const wall = ramp('#3a3568'), dome = ramp('#4b4590')
  shRect(g, 112, 30, 150, 58, wall)
  for (let y = 30; y < 58; y += 4) hline(g, 112, 149, y, wall[1])
  for (let y = 31; y < 58; y += 8) for (let x = 112; x < 150; x += 10) vline(g, x + ((y / 8 | 0) % 2 ? 5 : 0), y, y + 3, wall[1])
  for (let y = 0; y < 14; y++) { const w = Math.round(Math.sqrt(Math.max(0, 19 * 19 - (y - 14) * (y - 14) * 1.2))); g.rect(131 - w, 30 - y, 131 + w, 31 - y, dome[2]); g.pset(131 - w, 30 - y, dome[3]); g.pset(131 + w - 1, 30 - y, dome[1]) }
  // fenda e telescópio
  g.rect(128, 16, 134, 30, hex('#0b0a24'))
  thick(g, 126, 27, 140, 15, hex('#a8a2d8'), 3)
  thick(g, 126, 27, 140, 15, hex('#d9d4ff'), 1)
  // janela e torre à esquerda
  shRect(g, 8, 24, 36, 58, wall)
  for (let y = 24; y < 58; y += 4) hline(g, 8, 35, y, wall[1])
  g.rect(18, 32, 26, 46, hex('#0b0a24')); g.rect(19, 33, 25, 45, hex('#ffd878'))
  hline(g, 18, 25, 39, hex('#7a5a2c')); vline(g, 22, 33, 45, hex('#7a5a2c'))
  g.poly([[6, 24], [38, 24], [22, 8]], dome[2]); vline(g, 22, 9, 23, dome[1]); hline(g, 6, 38, 24, dome[1])
  // chão
  L.floorTiles(g, 58, [hex('#1b1840'), hex('#2a2660'), hex('#352f78')], 20, 7)
  // círculo rúnico fixo no chão (apagado)
  const rc = hex('#4a44a8')
  g.ring(82, 70, 40, 1, rc, 0.9, 0.22)
  g.ring(82, 70, 26, 1, rc, 0.8, 0.22)
  // tochas
  for (const [tx, side] of [[46, 0], [118, 1]]) {
    shRect(g, tx, 50, tx + 3, 60, ramp('#5a4a8a'))
    const fl = Math.sin((t * 4 + side * 0.5) * Math.PI * 2)
    const h = 3 + Math.round(fl)
    g.poly([[tx - 1, 50], [tx + 4, 50], [tx + 3, 50 - h - 2], [tx + 1.5, 50 - h - 5], [tx, 50 - h - 2]], hex('#ff8a2b'))
    g.poly([[tx + 0.5, 50], [tx + 3, 50], [tx + 1.5, 50 - h - 1]], hex('#ffe27a'))
  }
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
