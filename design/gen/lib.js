// Biblioteca de desenho dos sprites do GHStats (pixel art de verdade, via Codixel core).
// Convenção: cenas 165x78 px (exibidas a 3x = 495x234). Personagens de frente, ~38 px de altura.
const P = require('../vendor/codixel/pixel')

const SW = 165
const SH = 78

const hex = (s) => {
  const h = s.replace('#', '')
  return P.rgb(parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16))
}
const rgbOf = (c) => [c & 255, (c >> 8) & 255, (c >> 16) & 255]
const mix = (a, b, k) => {
  const A = rgbOf(typeof a === 'string' ? hex(a) : a), B = rgbOf(typeof b === 'string' ? hex(b) : b)
  return P.rgb(...A.map((v, i) => Math.round(v + (B[i] - v) * k)))
}
// rampa de 4 tons com deslocamento de matiz: sombra fria/roxa, luz quente
const ramp = (base) => {
  const c = typeof base === 'string' ? hex(base) : base
  return [mix(c, '#140c2a', 0.62), mix(c, '#2a1a4a', 0.32), c, mix(c, '#fff0b8', 0.32)]
}

// ---------- primitivas com sombreamento (luz no canto superior esquerdo) ----------
// r = rampa [escuro, sombra, base, luz]
function shRect(b, x0, y0, x1, y1, r) {
  b.rect(x0, y0, x1, y1, r[2])
  b.rect(x1 - 1, y0, x1, y1, r[1])        // lado direito em sombra
  b.rect(x0, y1 - 1, x1, y1, r[1])        // base em sombra
  b.rect(x0, y0, x1 - 1, y0 + 1, r[3])    // topo iluminado
  b.rect(x0, y0, x0 + 1, y1 - 1, r[3])    // esquerda iluminada
}
function ell(b, cx, cy, rx, ry, color) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry
      if (dx * dx + dy * dy <= 1) b.pset(x, y, color)
    }
}
function shEll(b, cx, cy, rx, ry, r) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry
      const d = dx * dx + dy * dy
      if (d > 1) continue
      const l = -dx * 0.6 - dy * 0.8 // luz de cima-esquerda
      b.pset(x, y, l > 0.45 ? r[3] : l > -0.15 ? r[2] : l > -0.6 ? r[1] : r[0])
    }
}
function px(b, list, color) { for (const [x, y] of list) b.pset(x, y, color) }
function hline(b, x0, x1, y, c) { b.rect(x0, y, x1 + 1, y + 1, c) }
function vline(b, x, y0, y1, c) { b.rect(x, y0, x + 1, y1 + 1, c) }
// linha de largura w sem ficar borrada
function thick(b, x0, y0, x1, y1, c, w = 2) { b.line(x0, y0, x1, y1, c, w) }
function shadow(b, cx, fy, rx = 11, ry = 3, c = 0xff000000) {
  for (let y = -ry; y <= ry; y++)
    for (let x = -rx; x <= rx; x++) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry)
      if (d <= 1 && (x + y + 1000) % 2 === 0) b.pset(cx + x, fy + y, c)
    }
}

// ---------- o personagem (frente) ----------
// Draw em um buffer próprio, depois contorna e cola na cena.
// o: { pal:{skin,hair,cloth,trim,boots,pants,line}, robe, hat(g,hx,hy,st), hair(g,hx,hy,st), held(g,ctx), under(g,ctx),
//      shoulders, build }
// pose: { dy, stance, lArm:[dx,dy], rArm:[dx,dy], head:[dx,dy], eyes:'open|blink|closed|wide|angry', mouth:'flat|smile|open', lean, legL, legR }
function hero(scene, cx, fy, o, pose = {}) {
  const g = new P.Buf(110, 90)
  g.ox = cx - 55
  g.oy = fy - 68
  const pal = o.pal
  const skin = ramp(pal.skin || '#f2c7a0')
  const cloth = ramp(pal.cloth)
  const trim = ramp(pal.trim || '#e8c66a')
  const pants = ramp(pal.pants || pal.cloth)
  const boots = ramp(pal.boots || '#4a3426')
  const dy = pose.dy || 0
  const lean = pose.lean || 0
  const st = pose.stance || 0
  const ctx = { cx, fy, dy, lean, g, skin, cloth, trim, pants, boots, pose }

  // pernas
  const legTop = fy - 7 + dy
  const lyL = pose.legL || 0, lyR = pose.legR || 0
  if (!o.robe) {
    shRect(g, cx - 5 - st, legTop, cx - 1 - st, fy + lyL, pants)
    shRect(g, cx + 1 + st, legTop, cx + 5 + st, fy + lyR, pants)
    shRect(g, cx - 6 - st, fy - 2 + lyL, cx - 1 - st, fy + 1 + lyL, boots)
    shRect(g, cx + 1 + st, fy - 2 + lyR, cx + 6 + st, fy + 1 + lyR, boots)
  } else {
    px(g, [[cx - 4 - st, fy], [cx - 3 - st, fy], [cx - 2 - st, fy], [cx + 2 + st, fy], [cx + 3 + st, fy], [cx + 4 + st, fy]], boots[1])
    hline(g, cx - 5 - st, cx - 2 - st, fy, boots[2])
    hline(g, cx + 2 + st, cx + 5 + st, fy, boots[2])
  }
  if (o.under) o.under(g, ctx)

  // braço de trás (esquerdo do herói = lado esquerdo da tela) é desenhado antes do tronco se pose.armBack
  const shL = [cx - 7 + lean, fy - 18 + dy], shR = [cx + 6 + lean, fy - 18 + dy]
  const lA = pose.lArm || [-1, 8], rA = pose.rArm || [1, 8]
  const hL = [shL[0] + lA[0], shL[1] + lA[1]], hR = [shR[0] + rA[0], shR[1] + rA[1]]
  ctx.hL = hL; ctx.hR = hR; ctx.shL = shL; ctx.shR = shR

  // tronco
  const tx0 = cx - 6 + lean, tx1 = cx + 6 + lean
  const ty0 = fy - 19 + dy, ty1 = o.robe ? fy - 1 : fy - 6 + dy
  if (o.robe) {
    // túnica/manto que alarga na barra
    for (let y = ty0; y < ty1; y++) {
      const k = (y - ty0) / (ty1 - ty0)
      const flare = Math.round(k * 2.2)
      const x0 = tx0 - flare, x1 = tx1 + flare
      g.rect(x0, y, x1, y + 1, cloth[2])
      g.pset(x0, y, cloth[3]); g.pset(x1 - 1, y, cloth[1]); g.pset(x1 - 2, y, cloth[1])
    }
    hline(g, tx0 - 2, tx1 + 1, ty1 - 1, cloth[1])
    if (o.hem) hline(g, tx0 - 2, tx1 + 1, ty1 - 2, o.hem)
  } else {
    shRect(g, tx0, ty0, tx1, ty1, cloth)
  }
  if (o.torso) o.torso(g, ctx, { tx0, tx1, ty0, ty1 })

  // braços
  const drawArm = (sh, h, side) => {
    const sl = o.sleeve ? ramp(o.sleeve) : cloth
    thick(g, sh[0] + (side < 0 ? 0 : 1), sh[1], h[0] + (side < 0 ? 0 : 1), h[1], sl[2], 2)
    // sombra do lado de fora do braço
    thick(g, sh[0] + (side < 0 ? 0 : 1) + side * 0, sh[1] + 1, h[0] + (side < 0 ? 0 : 1), h[1], sl[1], 1)
    g.rect(h[0], h[1], h[0] + 3, h[1] + 2, skin[2])
    g.pset(h[0] + 2, h[1] + 1, skin[1])
  }
  const armsFront = !o.armsBehind
  if (!armsFront) { drawArm(shL, hL, -1); drawArm(shR, hR, 1) }

  // cabeça
  const hd = pose.head || [0, 0]
  const hx0 = cx - 6 + lean + hd[0], hy0 = fy - 32 + dy + hd[1]
  // pescoço
  g.rect(cx - 2 + lean, fy - 20 + dy, cx + 2 + lean, fy - 18 + dy, skin[1])
  // cabeça 12x12 com cantos cortados
  g.rect(hx0, hy0 + 1, hx0 + 12, hy0 + 12, skin[2])
  g.rect(hx0 + 1, hy0, hx0 + 11, hy0 + 13, skin[2])
  vline(g, hx0 + 11, hy0 + 2, hy0 + 10, skin[1]); vline(g, hx0 + 10, hy0 + 11, hy0 + 11, skin[1])
  hline(g, hx0 + 2, hx0 + 9, hy0 + 12, skin[1])
  vline(g, hx0, hy0 + 3, hy0 + 8, skin[3])
  const ey = hy0 + 6
  const eyes = pose.eyes || 'open'
  const eyeC = pal.eye || 0xff2a1830
  if (eyes === 'open' || eyes === 'wide' || eyes === 'angry') {
    const h = eyes === 'wide' ? 3 : 2
    g.rect(hx0 + 3, ey, hx0 + 4, ey + h, eyeC); g.rect(hx0 + 8, ey, hx0 + 9, ey + h, eyeC)
    g.pset(hx0 + 3, ey, hex('#ffffff')); g.pset(hx0 + 8, ey, hex('#ffffff'))
    if (eyes === 'angry') { hline(g, hx0 + 2, hx0 + 4, ey - 1, eyeC); hline(g, hx0 + 7, hx0 + 9, ey - 1, eyeC) }
  } else if (eyes === 'blink' || eyes === 'closed') {
    hline(g, hx0 + 3, hx0 + 4, ey + 1, eyeC); hline(g, hx0 + 7, hx0 + 8, ey + 1, eyeC)
  }
  const my = hy0 + 10
  const mo = pose.mouth || 'flat'
  const mc = skin[0]
  if (mo === 'smile') { px(g, [[hx0 + 4, my - 1], [hx0 + 7, my - 1]], mc); hline(g, hx0 + 5, hx0 + 6, my, mc) }
  else if (mo === 'open') { g.rect(hx0 + 5, my - 1, hx0 + 7, my + 1, hex('#5a1c2c')) }
  else hline(g, hx0 + 5, hx0 + 6, my, mc)
  px(g, [[hx0 + 2, ey + 3], [hx0 + 9, ey + 3]], mix(skin[2], '#ff7a7a', 0.35)) // bochecha

  if (o.hair) o.hair(g, hx0, hy0, ctx)
  if (o.hat) o.hat(g, hx0, hy0, ctx)
  if (armsFront) { drawArm(shL, hL, -1); drawArm(shR, hR, 1) }
  if (o.held) o.held(g, ctx)

  const line = pal.line || hex('#1a1226')
  const out = P.outline(g, line, { corners: false })
  scene.sprite(out, g.ox - 1, g.oy - 1)
}

// ---------- texto em fonte 5x7 (pixel-perfect), usado nas cenas e no kit de UI ----------
const FONT = require('./font')
function text(b, x, y, str, color, scale = 1, shadowColor = null) {
  const w = FONT.width(str) * scale
  if (shadowColor != null) FONT.draw(b, x + scale, y + scale, str, shadowColor, scale)
  FONT.draw(b, x, y, str, color, scale)
  return w
}
function textC(b, cx, y, str, color, scale = 1, shadowColor = null) {
  const w = FONT.width(str) * scale
  text(b, Math.round(cx - w / 2), y, str, color, scale, shadowColor)
}

// ---------- cenário comum ----------
function newScene(w = SW, h = SH) { return new P.Buf(w, h) }
function skyBands(b, y0, y1, cols) {
  const n = cols.length
  for (let y = y0; y < y1; y++) {
    const v = (y - y0) / (y1 - y0)
    for (let x = 0; x < b.w; x++) b.pset(x, y, cols[P.band(v, n, x, y, 0.12)])
  }
}
function stars(b, rng, n, y1, cols, t = 0, per = 1) {
  for (let i = 0; i < n; i++) {
    const x = Math.floor(rng() * b.w), y = Math.floor(rng() * y1)
    const ph = rng()
    const tw = Math.sin((t / per + ph) * Math.PI * 2)
    b.pset(x, y, tw > 0.55 ? cols[1] : cols[0])
    if (tw > 0.93) { b.pset(x - 1, y, cols[0]); b.pset(x + 1, y, cols[0]); b.pset(x, y - 1, cols[0]); b.pset(x, y + 1, cols[0]) }
  }
}
// piso em lajotas com perspectiva simples: de y0 até a base
function floorTiles(b, y0, cols, tileW = 18, rowH = 7, seed = 3) {
  const rng = P.rng(seed)
  for (let y = y0; y < b.h; y++) {
    const row = Math.floor((y - y0) / rowH)
    const off = row % 2 ? tileW / 2 : 0
    for (let x = 0; x < b.w; x++) {
      const gx = Math.floor((x + off) / tileW)
      const edge = (y - y0) % rowH === 0 || (x + off) % tileW === 0
      const v = ((gx * 7 + row * 13) % 5) / 5
      b.pset(x, y, edge ? cols[0] : v > 0.65 ? cols[2] : v > 0.25 ? cols[1] : cols[1])
    }
  }
}
// brasa/faísca simples
function spark(b, x, y, c1, c2) { b.pset(x, y, c1); if (c2 != null) { b.pset(x + 1, y, c2); b.pset(x, y + 1, c2) } }

module.exports = {
  P, SW, SH, hex, mix, ramp, shRect, ell, shEll, px, hline, vline, thick, shadow, hero,
  text, textC, newScene, skyBands, stars, floorTiles, spark, FONT,
}
