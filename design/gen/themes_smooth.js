// Prévias dos temas "suaves" (não-pixel): Cyberpunk Noturno, Oficina Acolhedora, Synthwave, Floresta, Papel & Tinta.
// Cada tema redefine cor E composição (molduras, texturas, tipografia), não só a paleta.
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const W = 495, H = 205
const data = { stars: '1.247', commits: '843', followers: '312', repos: '58' }
const langs = [['TypeScript', 41.5, '#3178c6'], ['Python', 25.8, '#ffd43b'], ['Go', 16.6, '#00ADD8'], ['Shell', 9.2, '#89e051'], ['CSS', 6.9, '#a06bff']]

function stat(x, y, w, h, label, val, color, o) {
  return o.tile(x, y, w, h, color) +
    `<text x="${x + w / 2}" y="${y + h * 0.42}" text-anchor="middle" font-family="${o.mono}" font-size="11" fill="${o.sub}" letter-spacing="1">${label}</text>` +
    `<text x="${x + w / 2}" y="${y + h * 0.8}" text-anchor="middle" font-family="${o.font}" font-size="24" font-weight="800" fill="${o.ink}">${val}</text>`
}
function langBar(o, x, y, w) {
  let ax = x, out = ''
  langs.forEach(([n, p, c]) => { const ww = Math.round(w * p / 100); out += o.seg(ax, y, ww, c); ax += ww })
  langs.slice(0, 4).forEach(([n, p, c], i) => { out += `<rect x="${x + i * 112}" y="${y + 22}" width="8" height="8" fill="${c}"/><text x="${x + i * 112 + 13}" y="${y + 30}" font-family="${o.mono}" font-size="10" fill="${o.ink}">${n} ${Math.round(p)}%</text>` })
  return out
}
function wrap(inner, bg) { return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg}${inner}</svg>` }

const THEMES = {
  cyberpunk: {
    name: 'Cyberpunk Noturno', tag: 'neon, cantos cortados, glitch, grade',
    sw: ['#07060f', '#ff2bd6', '#19f3ff', '#f8f32b', '#2a1a4a'],
    render() {
      const o = { font: "'Rajdhani','Arial Narrow',sans-serif", mono: "'Share Tech Mono','Courier New',monospace", ink: '#eafcff', sub: '#8b7fc2',
        tile: (x, y, w, h, c) => `<polygon points="${x + 8},${y} ${x + w},${y} ${x + w},${y + h - 8} ${x + w - 8},${y + h} ${x},${y + h} ${x},${y + 8}" fill="#0f0a24" stroke="${c}" stroke-width="1.5"/><rect x="${x + 6}" y="${y + h - 3}" width="${w * 0.4}" height="2" fill="${c}"/>`,
        seg: (x, y, w, c) => `<polygon points="${x},${y} ${x + w},${y} ${x + w - 5},${y + 12} ${x - 0},${y + 12}" fill="${c}" opacity=".95"/>` }
      const bg = `<defs><pattern id="cg" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#ff2bd6" stroke-opacity=".12"/></pattern><pattern id="cs" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#000" opacity=".28"/></pattern><linearGradient id="cb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff2bd6"/><stop offset="1" stop-color="#19f3ff"/></linearGradient></defs>
        <polygon points="0,0 ${W - 22},0 ${W},22 ${W},${H} 22,${H} 0,${H - 22}" fill="#07060f"/><rect width="${W}" height="${H}" fill="url(#cg)"/>
        <polygon points="1,1 ${W - 22},1 ${W - 1},22 ${W - 1},${H - 1} 22,${H - 1} 1,${H - 22}" fill="none" stroke="url(#cb)" stroke-width="2"/>`
      const title = `<text x="22" y="34" font-family="${o.font}" font-size="20" font-weight="700" fill="#19f3ff" letter-spacing="3" transform="translate(-1.5 0)" opacity=".7">// GITHUB.STATS</text><text x="22" y="34" font-family="${o.font}" font-size="20" font-weight="700" fill="#ff2bd6" letter-spacing="3" transform="translate(1.5 0)" opacity=".7">// GITHUB.STATS</text><text x="22" y="34" font-family="${o.font}" font-size="20" font-weight="700" fill="#fff" letter-spacing="3">// GITHUB.STATS</text><text x="${W - 22}" y="32" text-anchor="end" font-family="${o.mono}" font-size="10" fill="#f8f32b">[ eltobsjr ] ONLINE ●</text>`
      const tiles = [['STARS', data.stars, '#f8f32b'], ['COMMITS', data.commits, '#19f3ff'], ['FOLLOWERS', data.followers, '#ff2bd6'], ['REPOS', data.repos, '#7dff6a']].map((t, i) => stat(22 + i * 112, 52, 104, 62, t[0], t[1], t[2], o)).join('')
      return wrap(title + tiles + langBar(o, 22, 134, 450) + `<rect width="${W}" height="${H}" fill="url(#cs)"/>`, bg)
    },
  },
  oficina: {
    name: 'Oficina Acolhedora', tag: 'madeira, papel, costura, âmbar',
    sw: ['#2b1d15', '#f2e3c8', '#d9732b', '#3c7a6e', '#8a5a3a'],
    render() {
      const o = { font: "Georgia,'Palatino Linotype',serif", mono: "'Courier New',monospace", ink: '#3a2618', sub: '#8a6a4f',
        tile: (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fbf3e2" stroke="#d6c09a"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="4" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="4 3"/>`,
        seg: (x, y, w, c) => `<rect x="${x}" y="${y}" width="${Math.max(1, w - 2)}" height="12" rx="3" fill="${c}"/>` }
      let planks = ''; for (let i = 0; i < 9; i++) planks += `<rect x="0" y="${i * 24}" width="${W}" height="23" fill="${i % 2 ? '#2f2017' : '#33241a'}"/><path d="M${(i * 83) % 400} ${i * 24 + 10}h${50 + (i * 17) % 40}" stroke="#4a3426" stroke-width="1" opacity=".6"/>`
      const bg = `${planks}<rect x="10" y="10" width="${W - 20}" height="${H - 20}" rx="10" fill="#f2e3c8"/><rect x="16" y="16" width="${W - 32}" height="${H - 32}" rx="7" fill="none" stroke="#c9a877" stroke-dasharray="6 4" stroke-width="1.5"/>
        <circle cx="26" cy="26" r="4" fill="#a98b64"/><circle cx="${W - 26}" cy="26" r="4" fill="#a98b64"/><circle cx="26" cy="${H - 26}" r="4" fill="#a98b64"/><circle cx="${W - 26}" cy="${H - 26}" r="4" fill="#a98b64"/>`
      const title = `<text x="36" y="48" font-family="${o.font}" font-size="22" font-weight="700" font-style="italic" fill="#3a2618">Bancada do eltobsjr</text><rect x="36" y="54" width="150" height="3" rx="1.5" fill="#d9732b"/><text x="${W - 36}" y="46" text-anchor="end" font-family="${o.mono}" font-size="10" fill="#8a6a4f">oficina aberta ☕</text>`
      const tiles = [['ESTRELAS', data.stars, '#d9732b'], ['COMMITS', data.commits, '#3c7a6e'], ['SEGUIDORES', data.followers, '#b5473a'], ['REPOS', data.repos, '#8a5a3a']].map((t, i) => stat(36 + i * 108, 68, 100, 58, t[0], t[1], t[2], o)).join('')
      return wrap(title + tiles + langBar(o, 36, 146, 420), bg)
    },
  },
  synthwave: {
    name: 'Synthwave Pôr do Sol', tag: 'sol listrado, horizonte em grade, gradiente',
    sw: ['#1a0b3b', '#ff4fa3', '#ffb84a', '#4af0ff', '#6a2fb3'],
    render() {
      const o = { font: "'Trebuchet MS',Arial,sans-serif", mono: "'Courier New',monospace", ink: '#fff6ff', sub: '#c9a2ff',
        tile: (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#241049" fill-opacity=".85" stroke="${c}" stroke-width="1.5"/>`,
        seg: (x, y, w, c) => `<rect x="${x}" y="${y}" width="${Math.max(1, w - 2)}" height="12" rx="6" fill="${c}"/>` }
      let grid = ''; for (let i = 0; i < 9; i++) grid += `<path d="M0 ${150 + i * i * 1.1}H${W}" stroke="#ff4fa3" stroke-opacity=".5"/>`; for (let i = -10; i <= 10; i++) grid += `<path d="M${W / 2 + i * 8} 150L${W / 2 + i * 60} ${H}" stroke="#ff4fa3" stroke-opacity=".45"/>`
      const bg = `<defs><linearGradient id="sw1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12062e"/><stop offset=".7" stop-color="#4a1385"/><stop offset="1" stop-color="#ff4fa3"/></linearGradient><linearGradient id="sw2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd44a"/><stop offset="1" stop-color="#ff3d8b"/></linearGradient><clipPath id="swc"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs>
        <g clip-path="url(#swc)"><rect width="${W}" height="${H}" fill="url(#sw1)"/><circle cx="${W / 2}" cy="150" r="62" fill="url(#sw2)"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${W / 2 - 64}" y="${112 + i * 9}" width="128" height="${1 + i * 0.9}" fill="#4a1385"/>`).join('')}<rect y="150" width="${W}" height="${H - 150}" fill="#1a0b3b"/>${grid}</g>`
      const title = `<text x="24" y="36" font-family="${o.font}" font-size="21" font-weight="800" fill="#fff" font-style="italic" letter-spacing="1">GITHUB STATS</text><text x="${W - 24}" y="34" text-anchor="end" font-family="${o.mono}" font-size="11" fill="#4af0ff">@eltobsjr</text>`
      const tiles = [['STARS', data.stars, '#ffb84a'], ['COMMITS', data.commits, '#4af0ff'], ['FOLLOWERS', data.followers, '#ff4fa3'], ['REPOS', data.repos, '#c9a2ff']].map((t, i) => stat(24 + i * 114, 50, 106, 56, t[0], t[1], t[2], o)).join('')
      return wrap(title + tiles + langBar(o, 24, 126, 440).replace(/y="1[4-9]\d"/g, m => m), bg)
    },
  },
  floresta: {
    name: 'Floresta Lanterna', tag: 'musgo, folhas, luz de lanterna',
    sw: ['#0d1a14', '#7ec27e', '#f2b84a', '#3d6b57', '#c9e8c0'],
    render() {
      const o = { font: "'Segoe UI',Ubuntu,sans-serif", mono: "'Courier New',monospace", ink: '#e8f5e2', sub: '#8fb59a',
        tile: (x, y, w, h, c) => `<path d="M${x + 10} ${y}H${x + w - 10}Q${x + w} ${y} ${x + w} ${y + 10}V${y + h - 10}Q${x + w} ${y + h} ${x + w - 10} ${y + h}H${x + 10}Q${x} ${y + h} ${x} ${y + h - 10}V${y + 10}Q${x} ${y} ${x + 10} ${y}Z" fill="#13271e" stroke="${c}" stroke-opacity=".7"/><path d="M${x + 8} ${y + h - 6}q10 -10 22 0" stroke="${c}" stroke-opacity=".5" fill="none"/>`,
        seg: (x, y, w, c) => `<rect x="${x}" y="${y}" width="${Math.max(1, w - 2)}" height="12" rx="6" fill="${c}"/>` }
      const leaf = (x, y, r, c) => `<path d="M${x} ${y}q${r} ${-r} ${r * 2} 0q${-r} ${r} ${-r * 2} 0z" fill="${c}" transform="rotate(${r * 7} ${x} ${y})"/>`
      const bg = `<defs><radialGradient id="fl" cx="0.88" cy="0.1" r="0.7"><stop offset="0" stop-color="#3a3d1b"/><stop offset=".5" stop-color="#12241b"/><stop offset="1" stop-color="#0d1a14"/></radialGradient></defs><rect width="${W}" height="${H}" rx="16" fill="url(#fl)" stroke="#2c5242"/>
        <circle cx="${W - 36}" cy="30" r="9" fill="#f2b84a"/><circle cx="${W - 36}" cy="30" r="22" fill="#f2b84a" opacity=".12"/>${leaf(30, 190, 12, '#1f4a38')}${leaf(60, 196, 10, '#2c6a4e')}${leaf(W - 40, 190, 13, '#1f4a38')}${leaf(W - 72, 196, 9, '#2c6a4e')}`
      const title = `<text x="24" y="36" font-family="${o.font}" font-size="18" font-weight="700" fill="#c9e8c0">GitHub Stats</text><text x="${W - 70}" y="34" text-anchor="end" font-family="${o.mono}" font-size="11" fill="#f2b84a">eltobsjr</text>`
      const tiles = [['ESTRELAS', data.stars, '#f2b84a'], ['COMMITS', data.commits, '#7ec27e'], ['SEGUIDORES', data.followers, '#8fd3c2'], ['REPOS', data.repos, '#c9e8c0']].map((t, i) => stat(24 + i * 114, 52, 106, 58, t[0], t[1], t[2], o)).join('')
      return wrap(title + tiles + langBar(o, 24, 134, 440), bg)
    },
  },
  papel: {
    name: 'Papel & Tinta', tag: 'claro, jornal, carimbo vermelho',
    sw: ['#f4f0e6', '#14110f', '#c8352b', '#6b645a', '#d9d2c0'],
    render() {
      const o = { font: "Georgia,'Times New Roman',serif", mono: "'Courier New',monospace", ink: '#14110f', sub: '#6b645a',
        tile: (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#14110f" stroke-width="1.5"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" fill="none" stroke="#14110f" stroke-width=".6"/>`,
        seg: (x, y, w, c) => `<rect x="${x}" y="${y}" width="${Math.max(1, w - 2)}" height="12" fill="${c}"/>` }
      const bg = `<rect width="${W}" height="${H}" fill="#f4f0e6"/><rect x="8" y="8" width="${W - 16}" height="${H - 16}" fill="none" stroke="#14110f" stroke-width="3"/><rect x="13" y="13" width="${W - 26}" height="${H - 26}" fill="none" stroke="#14110f" stroke-width=".8"/>`
      const title = `<text x="${W / 2}" y="44" text-anchor="middle" font-family="${o.font}" font-size="26" font-weight="900" fill="#14110f" letter-spacing="2">THE GITHUB GAZETTE</text><path d="M28 52H${W - 28}" stroke="#14110f" stroke-width="2"/><path d="M28 56H${W - 28}" stroke="#14110f" stroke-width=".6"/><g transform="rotate(-8 ${W - 70} 38)"><rect x="${W - 112}" y="22" width="76" height="22" fill="none" stroke="#c8352b" stroke-width="2"/><text x="${W - 74}" y="38" text-anchor="middle" font-family="${o.mono}" font-size="11" font-weight="700" fill="#c8352b">APROVADO</text></g>`
      const tiles = [['ESTRELAS', data.stars, '#c8352b'], ['COMMITS', data.commits, '#14110f'], ['SEGUIDORES', data.followers, '#14110f'], ['REPOS', data.repos, '#14110f']].map((t, i) => stat(28 + i * 112, 66, 104, 58, t[0], t[1], t[2], o)).join('')
      return wrap(title + tiles + langBar(o, 28, 146, 436), bg)
    },
  },
}
module.exports = { THEMES }
