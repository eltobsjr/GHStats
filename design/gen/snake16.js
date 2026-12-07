const fs = require('node:fs')
const { Px, PAL } = require('./pxui')

const colors = {
  cb: '#191d23',
  cs: '#a475d5',
  ce: '#282e34',
  c0: '#282e34',
  c1: '#284a3a',
  c2: '#397956',
  c3: '#58a972',
  c4: '#97d998',
}

function snake16(source) {
  const stylesheet = source.match(/<style>([\s\S]*?)<\/style>/)?.[1]
  const cells = source.match(/<rect class="c(?: [^"]+)?"[^>]*\/>/g) || []
  const progress = source.match(/<rect class="u(?: [^"]+)?"[^>]*\/>/g) || []
  const segments = [...source.matchAll(/<rect class="(s s[0-3])"([^>]*?)\/>/g)]
  if (!stylesheet || !cells.length || segments.length !== 4) {
    throw new Error('Forneça um SVG animado gerado pelo Platane/snk com células e quatro segmentos.')
  }

  const css = stylesheet
    .replace(/--(cb|cs|ce|c[0-4]):[^;}]+/g, (_, key) => `--${key}:${colors[key]}`)
  const frame = new Px(294, 83, { ...PAL, bg: '#1a1e24', bg2: '#17213a' })
  frame.card('CONTRIBUTION SNAKE', { accent: PAL.cyan, right: '16 BIT' })
  frame.panel(4, 18, 286, 49, { fill: '#20262b', hi: '#48564d', lo: '#343e3a' })
  frame.rect(8, 71, 278, 1, '#3b4c43')
  frame.text(8, 75, 'COLLECTED', PAL.sub, 1)
  frame.text(226, 75, 'LESS', PAL.sub, 1)
  const levels = [colors.c0, colors.c1, colors.c2, colors.c3, colors.c4]
  levels.forEach((color, index) => {
    frame.rect(244 + index * 5, 75, 4, 4, color)
  })
  frame.text(286, 75, 'MORE', PAL.sub, 1, 'end')
  const svg = frame.svg()
  const bodyStart = svg.indexOf('>') + 1
  const body = svg.slice(bodyStart, svg.lastIndexOf('</svg>'))
  const calendar = cells.map(cell => cell.replace(/ r[xy]="[^"]*"/g, '')).join('')
  const snake = segments.map(([, className, attrs]) => `<g class="${className}"><rect${attrs} transform="translate(8 8) scale(1.14) translate(-8 -8)"/></g>`).join('')
  const motionCss = '.c{shape-rendering:crispEdges}@media(prefers-reduced-motion:reduce){.c,.s,.u{animation:none!important}}'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="882" height="249" viewBox="0 0 882 249" role="img" aria-labelledby="snake-title" shape-rendering="crispEdges"><title id="snake-title">Contribution Snake · 16-bit</title><desc>Calendário e percurso gerados por Platane/snk. A cobrinha percorre o calendário e consome as células de contribuição.</desc><style>${css}${motionCss}</style>${body}<g transform="translate(18 77)">${calendar}${snake}<g transform="translate(0 -10)">${progress.join('')}</g></g></svg>`
}

if (require.main === module) {
  const [input, output] = process.argv.slice(2)
  if (!input || !output) {
    console.error('Uso: node design/gen/snake16.js <cobrinha-original.svg> <cobrinha-16bit.svg>')
    process.exitCode = 1
  } else {
    fs.writeFileSync(output, snake16(fs.readFileSync(input, 'utf8')))
  }
}

module.exports = { snake16 }
