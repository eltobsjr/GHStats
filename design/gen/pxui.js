// Kit de UI 16-bit: TUDO desenhado em pixels (fonte 5x7, bordas em degrau, barras em blocos, rosca/radar rasterizados).
// Gera SVG com <rect>/<path> alinhados à grade (shape-rendering: crispEdges). Grade: 1 unidade = 1 "pixel" do cartão (S=3 px reais).
const FONT = require('./font')

const S = 3 // tamanho do pixel lógico
const PAL = {
  bg: '#0e1230', bg2: '#151a45', panel: '#1b2158', line: '#0a0c22', edge: '#4f63d8', edgeL: '#8ea0ff', edgeD: '#2c3a96',
  text: '#f2f4ff', sub: '#8d97d6', dim: '#4a548f', gold: '#ffd24a', green: '#4be08a', red: '#ff5d73', cyan: '#4fe3ff', pink: '#ff7ad9', orange: '#ff9a3c', purple: '#a98bff',
}

class Px {
  constructor(w, h, pal = PAL) { this.w = w; this.h = h; this.pal = pal; this.parts = []; this.cells = new Map() }
  // ---------- primitivas (coordenadas lógicas) ----------
  rect(x, y, w, h, fill) { if (w > 0 && h > 0) this.parts.push(`<rect x="${x * S}" y="${y * S}" width="${w * S}" height="${h * S}" fill="${fill}"/>`) }
  px(x, y, fill) { this.rect(x, y, 1, 1, fill) }
  // scale 1 = fonte 3x5 (corpo); 2 = 5x7; 3 = 5x7 dobrada; 4 = 5x7 triplicada
  text(x, y, str, fill, scale = 1, anchor = 'start', shadow = null) {
    const big = scale >= 2, k = big ? scale - 1 : 1, ps = k * S
    const f = big ? FONT.svg : FONT.tsvg
    if (shadow) this.parts.push(f(x * S + S, y * S + S, str, shadow, ps, anchor))
    this.parts.push(f(x * S, y * S, str, fill, ps, anchor))
  }
  tw(str, scale = 1) { return scale >= 2 ? FONT.width(str) * (scale - 1) : FONT.twidth(str) }
  // painel com borda chanfrada em degrau (estilo JRPG de 16 bits)
  panel(x, y, w, h, o = {}) {
    const { fill = this.pal.panel, edge = this.pal.edge, hi = this.pal.edgeL, lo = this.pal.edgeD, line = this.pal.line } = o
    // contorno escuro com cantos cortados
    this.rect(x + 1, y, w - 2, 1, line); this.rect(x + 1, y + h - 1, w - 2, 1, line)
    this.rect(x, y + 1, 1, h - 2, line); this.rect(x + w - 1, y + 1, 1, h - 2, line)
    // moldura
    this.rect(x + 2, y + 1, w - 4, 1, hi); this.rect(x + 1, y + 2, 1, h - 4, hi)
    this.rect(x + 2, y + h - 2, w - 4, 1, lo); this.rect(x + w - 2, y + 2, 1, h - 4, lo)
    this.px(x + 1, y + 1, edge); this.px(x + w - 2, y + 1, edge); this.px(x + 1, y + h - 2, lo); this.px(x + w - 2, y + h - 2, lo)
    // miolo
    this.rect(x + 2, y + 2, w - 4, h - 4, fill)
    // brilho interno
    this.rect(x + 3, y + 2, w - 6, 1, o.shine || 'rgba(255,255,255,0.07)')
  }
  // cartão completo (fundo + borda grossa + título em banner)
  card(title, o = {}) {
    const { w, h } = this
    this.rect(0, 0, w, h, this.pal.line)
    this.panel(0, 0, w, h, { fill: this.pal.bg })
    // textura de pontos sutil
    for (let y = 4; y < h - 4; y += 4) for (let x = 4 + ((y / 4) % 2) * 2; x < w - 4; x += 4) this.px(x, y, 'rgba(255,255,255,0.03)')
    if (title) {
      const tw = this.tw(title, 2) + 8
      this.panel(6, 5, tw + 4, 12, { fill: this.pal.bg2, edge: o.accent || this.pal.gold, hi: o.accent || this.pal.gold, lo: this.pal.edgeD })
      this.text(12, 8, title, o.accent || this.pal.gold, 2, 'start', this.pal.line)
      if (o.right) this.text(w - 8, 10, o.right, o.rightColor || this.pal.sub, 1, 'end')
    }
  }
  // barra de HP em blocos
  blocks(x, y, w, h, frac, fill, o = {}) {
    const { back = this.pal.line, cell = 3, gap = 1 } = o
    this.rect(x - 1, y - 1, w + 2, h + 2, this.pal.line)
    this.rect(x, y, w, h, back)
    const n = Math.floor(w / (cell + gap))
    const lit = Math.round(n * Math.max(0, Math.min(1, frac)))
    for (let i = 0; i < lit; i++) {
      const bx = x + i * (cell + gap)
      this.rect(bx, y, cell, h, fill)
      this.rect(bx, y, cell, 1, o.hi || 'rgba(255,255,255,0.35)')
      this.rect(bx, y + h - 1, cell, 1, 'rgba(0,0,0,0.3)')
    }
  }
  // disco rasterizado (rosca) a partir de fatias
  donut(cx, cy, R, r, slices, o = {}) {
    const total = slices.reduce((s, v) => s + v.pct, 0) || 1
    let acc = 0
    const bounds = slices.map(s => { const a0 = acc / total; acc += s.pct; return [a0, acc / total, s.color] })
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const d = Math.sqrt(x * x + y * y)
      if (d > R + 0.2 || d < r) continue
      let a = Math.atan2(x, -y) / (Math.PI * 2); if (a < 0) a += 1
      const b = bounds.find(b => a >= b[0] && a < b[1]) || bounds[bounds.length - 1]
      const edge = d > R - 1 || d < r + 1
      this.px(cx + x, cy + y, edge ? shade(b[2], -0.32) : b[2])
    }
    // contorno escuro
    for (let y = -R - 1; y <= R + 1; y++) for (let x = -R - 1; x <= R + 1; x++) {
      const d = Math.sqrt(x * x + y * y)
      if ((d > R + 0.2 && d <= R + 1.3) || (d < r && d >= r - 1)) this.px(cx + x, cy + y, this.pal.line)
    }
  }
  // linha em degrau (stair) para séries
  stair(points, fill, w = 1) { for (let i = 0; i < points.length - 1; i++) this.line(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], fill, w) }
  line(x0, y0, x1, y1, fill, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1)
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1
    let err = dx + dy
    for (;;) {
      this.rect(x0, y0, w, w, fill)
      if (x0 === x1 && y0 === y1) break
      const e2 = 2 * err
      if (e2 >= dy) { err += dy; x0 += sx }
      if (e2 <= dx) { err += dx; y0 += sy }
    }
  }
  // polígono preenchido por scanline (para radar)
  poly(pts, fill) {
    let y0 = Math.floor(Math.min(...pts.map(p => p[1]))), y1 = Math.ceil(Math.max(...pts.map(p => p[1])))
    for (let y = y0; y <= y1; y++) {
      const xs = []
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length], sy = y + 0.5
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + ((sy - a[1]) / (b[1] - a[1])) * (b[0] - a[0]))
      }
      xs.sort((p, q) => p - q)
      for (let i = 0; i + 1 < xs.length; i += 2) this.rect(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]), 1, fill)
    }
  }
  // sprite embutido (PNG data URI) em escala S*k
  image(href, x, y, w, h, extra = '') { this.parts.push(`<image x="${x * S}" y="${y * S}" width="${w * S}" height="${h * S}" href="${href}" style="image-rendering:pixelated" ${extra}/>`) }
  raw(s) { this.parts.push(s) }
  svg(extra = '') {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w * S}" height="${this.h * S}" viewBox="0 0 ${this.w * S} ${this.h * S}" shape-rendering="crispEdges" ${extra}>${this.parts.join('')}</svg>`
  }
}

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16)
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255
  const t = k < 0 ? 0 : 255, a = Math.abs(k)
  r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a)
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

module.exports = { Px, PAL, S, shade }
