// Lote 4 (ext2-d): ícones 16x16 em pixel art. Cada um é um selo (quadrado, círculo,
// octógono ou escudo) na cor da marca, com luz em cima/esquerda, sombra embaixo/direita
// e um monograma de 3x5 pixels desenhado à mão no próprio arquivo.
const icon = require('./pixel-icon')

const FONT = {
  A: '010 101 111 101 101', B: '110 101 110 101 110', C: '011 100 100 100 011', D: '110 101 101 101 110',
  E: '111 100 110 100 111', F: '111 100 110 100 100', G: '011 100 101 101 011', H: '101 101 111 101 101',
  I: '111 010 010 010 111', J: '001 001 001 101 010', K: '101 101 110 101 101', L: '100 100 100 100 111',
  M: '10001 11011 10101 10001 10001', N: '110 101 101 101 101', O: '010 101 101 101 010', P: '110 101 110 100 100',
  Q: '010 101 101 110 011', R: '110 101 110 101 101', S: '011 100 010 001 110', T: '111 010 010 010 010',
  U: '101 101 101 101 111', V: '101 101 101 101 010', W: '10001 10001 10101 11011 10001', X: '101 101 010 101 101',
  Y: '101 101 010 010 010', Z: '111 001 010 100 111', 5: '111 100 110 001 110', 8: '111 101 111 101 111',
  '>': '100 010 001 010 100', _: '000 000 000 000 111', '{': '011 010 110 010 011', '}': '110 010 011 010 110',
}

function mix(hex, to, t) {
  const n = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
  return n.map(v => Math.round(v + (to - v) * t).toString(16).padStart(2, '0')).join('')
}
function lum(hex) {
  const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16))
  return (0.3 * r + 0.59 * g + 0.11 * b) / 255
}

const SHAPES = {
  sq: (x, y) => x >= 1 && x <= 14 && y >= 1 && y <= 14 && !((x === 1 || x === 14) && (y === 1 || y === 14)),
  circ: (x, y) => (x - 7.5) ** 2 + (y - 7.5) ** 2 <= 7.4 ** 2,
  oct: (x, y) => x >= 0 && x <= 15 && y >= 0 && y <= 15 && Math.abs(x - 7.5) + Math.abs(y - 7.5) <= 11,
  shield: (x, y) => {
    if (y < 1 || y > 14 || x < 1 || x > 14) return false
    if (y <= 8) return true
    return Math.abs(x - 7.5) <= 6.5 - (y - 8) * 1.1
  },
}

function badge(name, color, shape, text, label) {
  const brand = color
  const light = mix(brand, 255, 0.4)
  const dark = mix(brand, 0, 0.4)
  const glyph = lum(brand) > 0.62 ? '1a1a24' : 'ffffff'
  const inside = SHAPES[shape]
  const g = Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => {
    if (!inside(x, y)) return '.'
    if (!inside(x, y + 1) || !inside(x + 1, y)) return 'c'
    if (!inside(x, y - 1) || !inside(x - 1, y)) return 'b'
    return 'a'
  }))
  const chars = [...text]
  const gw = ch => FONT[ch].split(' ')[0].length
  const total = k => chars.reduce((a, ch) => a + gw(ch) * k, 0) + (chars.length - 1)
  const big = total(2) <= (shape === 'circ' || shape === 'shield' ? 11 : 14) && (chars.length <= 2)
  const s = big ? 2 : 1
  const w = total(s)
  const h = 5 * s
  const x0 = Math.floor((16 - w) / 2)
  const y0 = Math.floor((16 - h) / 2) + (shape === 'shield' ? -1 : 0)
  let cx = x0
  chars.forEach((ch, i) => {
    FONT[ch].split(' ').forEach((row, ry) => [...row].forEach((v, rx) => {
      if (v !== '1') return
      for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) {
        const px = cx + rx * s + dx
        const py = y0 + ry * s + dy
        if (px >= 0 && px < 16 && py >= 0 && py < 16 && g[py][px] !== '.') g[py][px] = 'd'
      }
    }))
    cx += gw(ch) * s + 1
  })
  return icon(name, [brand, light, dark, glyph].join(' '), g.map(r => r.join('')).join('\n'), label)
}

const D = '2b2b33'
const L = [
  ['modx', 'MODX', '00decc', 'sq', 'MX'],
  ['moleculer', 'Moleculer', '3cafce', 'circ', 'M'],
  ['mongock', 'Mongock', '00bd9f', 'sq', 'MK'],
  ['mongoose', 'Mongoose', '860000', 'shield', 'MG'],
  ['monogame', 'MonoGame', 'e73c00', 'oct', 'M'],
  ['moodle', 'Moodle', 'F7931E', 'circ', 'M'],
  ['motion', 'Motion', D, 'sq', 'M'],
  ['msbuild', 'MSBuild', '5B35DE', 'sq', 'MSB'],
  ['msdos', 'MS-DOS', D, 'sq', '>_'],
  ['n8n', 'n8n', 'EA4B71', 'circ', 'N8N'],
  ['nano', 'GNU nano', 'cc88ff', 'sq', 'NA'],
  ['nasm', 'NASM', '113b6a', 'sq', 'ASM'],
  ['nats', 'NATS', '27aae1', 'shield', 'N'],
  ['netbeans', 'NetBeans', '1e6abf', 'sq', 'NB'],
  ['netbox', 'NetBox', '00857d', 'oct', 'NBX'],
  ['networkx', 'NetworkX', '2c7fb8', 'circ', 'NX'],
  ['ngrok', 'ngrok', '02228e', 'sq', 'NG'],
  ['nhibernate', 'NHibernate', '903a36', 'shield', 'NH'],
  ['nimble', 'Nimble', 'f7e941', 'sq', 'NIM'],
  ['nixos', 'NixOS', '5277C3', 'circ', 'NIX'],
  ['nodewebkit', 'NW.js', '3d3b47', 'sq', 'NW'],
  ['nomad', 'Nomad', '00ca8e', 'oct', 'N'],
  ['norg', 'Norg', '4878be', 'sq', 'NRG'],
  ['novelwriter', 'novelWriter', '346598', 'circ', 'NW'],
  ['npss', 'NPSS', '0a37b2', 'sq', 'NPS'],
  ['nuget', 'NuGet', '004880', 'shield', 'NU'],
  ['oauth', 'OAuth', D, 'circ', 'OA'],
  ['odin', 'Odin', 'f2f2f2', 'circ', 'O'],
  ['ohmyzsh', 'Oh My Zsh', D, 'sq', 'OMZ'],
  ['okta', 'Okta', '0f82c2', 'circ', 'OK'],
  ['openal', 'OpenAL', '7e000d', 'sq', 'OAL'],
  ['openapi', 'OpenAPI', '91d400', 'circ', 'API'],
  ['opencl', 'OpenCL', D, 'sq', 'OCL'],
  ['opengl', 'OpenGL', '5586a4', 'sq', 'OGL'],
  ['opensuse', 'openSUSE', '73ba25', 'circ', 'S'],
  ['opentelemetry', 'OpenTelemetry', 'f5a800', 'circ', 'OT'],
  ['opnsense', 'OPNsense', 'de3c06', 'shield', 'OPN'],
  ['ory', 'Ory', '5528ff', 'sq', 'ORY'],
  ['p5js', 'p5.js', 'ED225D', 'sq', 'P5'],
  ['packer', 'Packer', '1d94dd', 'oct', 'PKR'],
  ['passport', 'Passport', '35df79', 'shield', 'PS'],
  ['payloadcms', 'Payload', D, 'sq', 'PAY'],
  ['pfsense', 'pfSense', D, 'circ', 'PFS'],
  ['phalcon', 'Phalcon', '76c39b', 'shield', 'PH'],
  ['phoenix', 'Phoenix', 'FD4F00', 'oct', 'PHX'],
  ['photonengine', 'Photon', '004480', 'circ', 'PUN'],
  ['phpstorm', 'PhpStorm', D, 'sq', 'PHS'],
  ['pixijs', 'PixiJS', 'e72264', 'sq', 'PIX'],
  ['plotly', 'Plotly', '3d4c73', 'circ', 'PLY'],
  ['poetry', 'Poetry', '0080c5', 'shield', 'POE'],
  ['polygon', 'Polygon', '7950DD', 'oct', 'POL'],
  ['portainer', 'Portainer', '3BBCED', 'circ', 'PTN'],
  ['positron', 'Positron', '3a78b1', 'sq', 'POS'],
  ['postcss', 'PostCSS', 'DD3A0A', 'sq', 'PCS'],
  ['premierepro', 'Premiere Pro', '2A0634', 'sq', 'PR'],
  ['prestashop', 'PrestaShop', 'E03C31', 'circ', 'PSH'],
  ['primeng', 'PrimeNG', D, 'sq', 'PRI'],
  ['processing', 'Processing', '1f34ab', 'circ', 'PDE'],
  ['processwire', 'ProcessWire', '1e87f0', 'sq', 'PW'],
  ['protractor', 'Protractor', 'd51c2f', 'oct', 'PTR'],
  ['proxmox', 'Proxmox', 'e57000', 'sq', 'PVE'],
  ['pulsar', 'Pulsar', '2c3e50', 'circ', 'PLS'],
  ['pulumi', 'Pulumi', 'f6bf29', 'shield', 'PUL'],
  ['puppeteer', 'Puppeteer', '00d8a2', 'oct', 'PPT'],
  ['putty', 'PuTTY', '0000fc', 'sq', 'PTY'],
  ['pypi', 'PyPI', '3775a9', 'sq', 'PYP'],
  ['pyscript', 'PyScript', 'fda703', 'oct', 'PYS'],
]

module.exports = Object.fromEntries(L.map(([key, name, color, shape, text]) => [key, badge(name, color, shape, text, name.toUpperCase().slice(0, 8))]))
