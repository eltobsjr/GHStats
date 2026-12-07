const icon = require('./pixel-icon')

// Fonte 3x5 para os monogramas (marcas só de texto).
const FONT = {
  A: '010101111101101', B: '110101110101110', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111',
  J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '1000111011101011000110001',
  N: '110101101101101', O: '010101101101010', R: '110101110101101', S: '011100010001110',
  T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101',
  X: '101101010101101', Y: '101101010010010', 3: '110001010001110', 6: '011100110101010',
  _: '000000000000111',
}

// Monograma em placa (quadrada, redonda ou hexagonal) com luz/sombra nas bordas.
// cores: fundo, luz, sombra, letra
function mono(name, colors, text, scale, shape, label) {
  const inside = (x, y) => {
    const dx = Math.abs(x - 7.5), dy = Math.abs(y - 7.5)
    if (shape === 'circle') return dx * dx + dy * dy <= 8 * 8 - 1
    if (shape === 'hex') return dx <= 7.5 && dx * 0.5774 + dy <= 8
    return !(dx > 6.5 && dy > 6.5) && !(dx > 7 && dy > 5.5) && !(dy > 7 && dx > 5.5)
  }
  const g = Array.from({ length: 16 }, () => Array(16).fill('.'))
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!inside(x, y)) continue
    if (!inside(x, y - 1) || !inside(x - 1, y)) g[y][x] = 'b'
    else if (!inside(x, y + 1) || !inside(x + 1, y)) g[y][x] = 'c'
    else g[y][x] = 'a'
  }
  const chars = text.split('')
  const wOf = ch => FONT[ch].length / 5
  const gap = 1
  const totalW = chars.reduce((t, ch) => t + wOf(ch) * scale, 0) + (chars.length - 1) * gap
  const x0 = Math.floor((16 - totalW) / 2), y0 = Math.floor((16 - 5 * scale) / 2)
  let cx = x0
  chars.forEach(ch => {
    const bits = FONT[ch], w = wOf(ch)
    for (let r = 0; r < 5; r++) for (let c = 0; c < w; c++) {
      if (bits[r * w + c] !== '1') continue
      for (let sy = 0; sy < scale; sy++) for (let sx = 0; sx < scale; sx++) {
        g[y0 + r * scale + sy][cx + c * scale + sx] = 'd'
      }
    }
    cx += w * scale + gap
  })
  return icon(name, colors, g.map(r => r.join('')).join('\n'), label)
}

module.exports = {
  hardhat: icon('Hardhat', 'fff100 fffbb0 b89d00 3a3a3a', `
    ......cccc......
    ....ccaabbcc....
    ...caaaabbaac...
    ..caaaaabbaaac..
    ..caaaaabbaaaac.
    .caaaaaabbaaaaac
    .caaaaaabbaaaaac
    .caaaaaabbaaaaac
    caaaaaaabbaaaaac
    cccccccccccccccc
    .dddddddddddddd.
  `),
  harvester: icon('Harvester', '00a580 7fe6c9 006b54 f0c63c', `
    .......dd.......
    ......addd......
    ..aa..ddad..aa..
    .abaa.dda..aaab.
    ..aaa.cdc.aaac..
    ..ab..cdc..ba...
    .aaaa.cdc.aaaa..
    .abaac.dc.caaba.
    ..caaa.cdaaac...
    ...ccc.dc.cc....
    ......cdc.......
    ......cdc.......
    .......dc.......
    .......c........
  `),
  helix: icon('Helix', '997ff8 d3c6ff 5b43b8 ffffff', `
    ..bbb......bbb..
    ..baaa....aaac..
    ...aaaa..aaac...
    ....aaaaaac.....
    .....aaaac......
    ......aac.......
    .....dddd.......
    ......aab.......
    .....aaaab......
    ....aaaaaab.....
    ...aaac.aaab....
    ..aaac...aaab...
    ..aac.....aac...
    ..cc.......cc...
  `),
  homebrew: icon('Homebrew', 'fbb040 ffe39a b0741a ffffff 8a5a14', `
    ................
    ...bbbbbbbbb....
    ..bddddddddab...
    ..bdddddddddaaa.
    ..bddddddddddaaa
    ..bdd..ddddd..aa
    ..bdd.dddddd...a
    ..bdddddddddaaa.
    ..baaaaaaaaaaa..
    ..baaaaaaaaaac..
    ...baaaaaaaac...
    ...bcccccccc....
    ....cccccccc....
    ................
  `, 'BREW'),
  hoppscotch: icon('Hoppscotch', '00d196 6bffd6 008f68 ffffff', `
    ....bbbbbbbb....
    ..bbaaaaaaaaaa..
    .baaaaaaaaadaaa.
    .baaaaaaaaddaaac
    baaaaaaaadddaaac
    baaaaaaadddddaac
    baaaaaaddddddaac
    baaaaaaaaadddaac
    baaaaaaaaaddaaac
    baaaaaaaadaaaaac
    .baaaaaaaaaaaaac
    .baaaaaaaaaaaacc
    ..ccaaaaaaaaacc.
    ....cccccccc....
  `),
  hugo: mono('Hugo', 'ff4088 ff9cc0 b0165a ffffff', 'H', 2, 'hex'),
  hyperv: icon('Hyper-V', '00188f 3d63e8 000a4d 9fd2ff 6aa6f0', `
    bbbbbbbbbbbbbbbb
    baaaaaaaaaaaaaac
    baddddddaaddddac
    baddddddaaddddac
    baddddddaaddddac
    baaaaaaaaaaaaaac
    baddddddddddddac
    baddddddddddddac
    baddddddddddddac
    baaaaaaaaaaaaaac
    cccccccccccccccc
    ......baac......
    ....bbaaaacc....
    ....cccccccc....
  `),
  hyprland: icon('Hyprland', '00c6e2 9ff4ff 00758a ffffff 004a5a', `
    ......bbb.......
    .....baaaa......
    ....baaaaaa.....
    ...baaaaaaaa....
    ..baaaaddaaaa...
    ..baaaadddaaac..
    .baaaaadddaaaac.
    .baaadddddaaaac.
    baaaaddaaddaaaac
    baaadd.aaaddaaac
    baaad...aaadaaac
    baad.....aadaacc
    cccc......cccc..
  `),
  idris: icon('Idris', '8a0819 d94a5c 4a0310 ffffff', `
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baaaaddddaaaac.
    .baaaaaddaaaaac.
    baaaaaaddaaaaaac
    baaaaaaddaaaaaac
    baaaaaaddaaaaaac
    baaaaaaddaaaaaac
    baaaaaaddaaaaaac
    .baaaaaddaaaaac.
    .baaaaddddaaaac.
    ..ccaaaaaaaacc..
    ....cccccccc....
  `),
  icinga: icon('Icinga', 'ffffff 7fd4ff 1b86c9 0d3b66 4fb6ff', `
    .......dd.......
    .......bb.......
    ..d....bb....d..
    ...d...bb...d...
    ....d.cbbc.d....
    .....dcbbcd.....
    ..ddddbbbbdddd..
    ..bbbbbbbbbbbb..
    ..ddddbbbbdddd..
    .....dcbbcd.....
    ....d.cbbc.d....
    ...d...bb...d...
    ..d....bb....d..
    .......dd.......
  `),
  ie10: icon('Internet Explorer', '1ebbee a6eaff 0c7aa6 f4c20d ffffff', `
    ......dddd......
    ....ddbbbbdd....
    ..ddbbaaaaabd...
    ..dbbaaaaaaaadd.
    .dbbaaeeeaaaaadd
    dbbaaaebbbaaaaad
    dbbaaaaebbaaaaac
    dbbaaaaaeeeeeaac
    .dbbaaaaaaaaaadd
    ..dccaaaaaaaadd.
    ...dcccccaaadd..
    .....ddddddd....
  `),
  ifttt: mono('IFTTT', '111111 4a4a4a 000000 ffffff', 'IF', 2, 'sq', 'IFTTT'),
  inertiajs: mono('Inertia.js', '8163eb b8a4ff 4d33a8 ffffff', 'I', 2, 'circle'),
  jaegertracing: icon('Jaeger', '67cfe3 b8f1fb 2c8ea3 0e3a47 ffffff', `
    ....bbbbbbbb....
    ..bbaaaaaaaaaa..
    .baaaaaaaaaaaac.
    .baddddaaaaaaac.
    baaaaaddddaaaaac
    baaaaaaaaddddaac
    baaddddaaaaaaaac
    baaaaaddddddaaac
    baaaaaaaaaaaaaac
    .baaaaaddaaaaac.
    .baaaaaaaaaaaac.
    ..ccaaaaaaaacc..
    ....cccccccc....
  `),
  jamstack: mono('Jamstack', 'f0047f ff7fbc a1004f ffffff', 'J', 2, 'sq'),
  jasmine: icon('Jasmine', '8a4182 c585bd 5a2655 f6d33c ffffff', `
    ......bbb.......
    ....bbaaabb.....
    ...baaaaaaac....
    .bbbaaaaaaabbb..
    baaaaaaddaaaaaac
    baaaaaaddaaaaaac
    baaaaaeddeaaaaac
    .caaaaaaaaaaaac.
    ..cbbaaaaaabbc..
    ....baaaaaaac...
    ....baaaaaaac...
    .....cc..cc.....
  `),
  jeet: icon('Jeet', 'ff664a ffa896 b8341f ffffff', `
    bbbbbbbbbbbbbbbb
    baaaaaaaaaaaaaac
    baddaddaddaddaac
    baddaddaddaddaac
    baddaddaddaddaac
    baddaddaddaddaac
    baaaaaaaaaaaaaac
    baddaddaddaddaac
    baddaddaddaddaac
    baddaddaddaddaac
    baaaaaaaaaaaaaac
    cccccccccccccccc
  `),
  jekyll: icon('Jekyll', 'c4182a ff6b78 6b0613 1a1a1a', `
    ....bbbbbbbb....
    ...baaaaaaaac...
    ..baaabbbaaaac..
    .baaabaaaabaaac.
    baaabaaaaaabaaac
    caaaaabaaabaaaac
    .caaaaabbbaaaac.
    ..caaaaaaaaaac..
    ...ccaaaaaacc...
    ....ccaaaacc....
    .....ccaacc.....
    ......cccc......
  `),
  jetbrains: mono('JetBrains', '000000 4a4a4a 000000 ffffff', 'JB', 2, 'sq'),
  jetpackcompose: icon('Jetpack Compose', '4285f4 8fb8ff 1d4fa8 34a853 ffffff', `
    .......bb.......
    ......baab......
    .....baaaab.....
    ....baaaaaab....
    ...baaaddaaac...
    ..baaaddddaaac..
    .baaaaddddaaaac.
    baaaaaaddaaaaaac
    .caaaaaddaaaaac.
    ..caaaaaaaaaac..
    ...caaaaaaaac...
    ....caaaaaac....
    .....caaaac.....
    ......cccc......
  `),
  jhipster: icon('JHipster', '4289c7 8cc2ee 1d5688 f4a52b 111111', `
    ......bbbb......
    .....baaaac.....
    .....baaaac.....
    .....bbbbbc.....
    .....eeeeee.....
    ...bbaaaaaacc...
    .bbaaaaaaaaaacc.
    baaaaaaaaaaaaaac
    cccccccccccccccc
    ..dddd....dddd..
    .dd..dd..dd..dd.
    .dd..dd..dd..dd.
    ..dddd....dddd..
  `),
  jiraalign: mono('Jira Align', '2684ff 80b8ff 0b4aa8 ffffff', 'JA', 2, 'sq'),
  jule: mono('Jule', '5f7389 9fb2c7 364555 ffffff', 'J', 2, 'sq'),
  junie: icon('Junie', '111111 47e054 1a9a28 b8ffbf', `
    .......bb.......
    .......bb.......
    ......baab......
    ......baab......
    .....baaaab.....
    .bbbbbaaaabbbbb.
    baaaaaaddaaaaaac
    .cccccaaaaccccc.
    .....caaaac.....
    ......caac......
    ......caac......
    .......cc.......
    .......cc.......
  `),
  junit: mono('JUnit', 'dc514a ff9d98 8f221d ffffff', 'JU', 2, 'circle'),
  jwt: mono('JWT', '111111 4a4a4a 000000 ffffff', 'JWT', 1, 'sq'),
  k3os: mono('k3OS', 'fd824e ffc29f b34a1a ffffff', 'K3', 2, 'sq'),
  k3s: mono('K3s', 'ffc519 ffe99a b38000 222222', 'K3S', 1, 'sq'),
  k6: mono('k6', '7d64ff b9acff 4a35c2 ffffff', 'K6', 2, 'sq'),
  kaggle: mono('Kaggle', '20beff 8fdcff 0a7fb0 ffffff', 'K', 2, 'sq'),
  kaldi: icon('Kaldi', '8c6432 c99a5f 4f3217 2b180a', `
    .....bbbbbb.....
    ...bbaaaaaaac...
    ..baaaaaadaaaac.
    .baaaaaaddaaaaac
    .baaaaaaddaaaaac
    baaaaaaaddaaaaac
    baaaaaaadaaaaaac
    baaaaaaaddaaaaac
    baaaaaaaaddaaaac
    .caaaaaaaddaaac.
    .caaaaaaaddaaac.
    ..ccaaaaadaacc..
    ....cccccccc....
  `),
  karatelabs: icon('Karate Labs', '000000 555555 000000 ffffff d92b2b', `
    ..bbbb....bbbb..
    .baaaab..baaaab.
    .baaaaabbaaaaab.
    ..baaaaaaaaaab..
    ...baaaaaaaab...
    ..eeeeeeeeeeee..
    ..eeeeeeeeeeee..
    ...baaaaaaaab...
    ..baaaaaaaaaab..
    .baaaaabbaaaaab.
    .baaaab..baaaab.
    ..bbbb....bbbb..
  `),
  karma: icon('Karma', '56c5a8 a5ecda 2a8a73 ffffff', `
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baaaaaddaaaaac.
    .baaddaaddaaaac.
    baaddaaaaddaaaac
    baadaaaaaaddaaac
    baadaaddaaaddaac
    baadaaddaaaddaac
    baaddaaaaaddaaac
    .baaddaaaddaaac.
    .baaaaddddaaaac.
    ..ccaaaaaaaacc..
    ....cccccccc....
  `),
  kdeneon: icon('KDE neon', '21769a 6fc2e8 0c405a ffffff 5ef2d2', `
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baaaaaaaaaaaac.
    .baaaddaaaddaac.
    baaaaddaaddaaaac
    baaaaddaddaaaaac
    baaaaddddaaaaaac
    baaaaddaddaaaaac
    baaaaddaaddaaaac
    .baaaddaaaddaac.
    .baaaaaaaaaaaac.
    ..ccaaaaaaaacc..
    ....cccccccc....
  `),
  keras: mono('Keras', 'd00000 ff6b6b 7a0000 ffffff', 'K', 2, 'sq'),
  knexjs: mono('Knex.js', 'e16426 ff9f6e 8e3a10 ffffff', 'K', 2, 'circle'),
  knockout: mono('Knockout', 'e42e16 ff7f6e 8a1000 ffffff', 'KO', 2, 'sq'),
  krakenjs: icon('Kraken.js', '0081c2 5ec0ef 004a6e ffffff 0b2a3d', `
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baaaaaaaaaaaac.
    baaaddaaaaddaaac
    baaaddaaaaddaaac
    baaaaaaaaaaaaaac
    .baaaaaaaaaaaac.
    ..caaaaaaaaaac..
    .acaaacaacaaaca.
    .aa.aac..caa.aa.
    .ca.ac....ca.ac.
    ..c.c......c.c..
  `),
  ktor: mono('Ktor', '7f52ff b49bff 4a2bb8 ffffff', 'K', 2, 'hex'),
  kubeflow: mono('Kubeflow', '72a1e5 b8d4ff 3a64a8 ffffff', 'K', 2, 'hex'),
  laminas: icon('Laminas', '013755 0b73b0 011f31 7fc7ef', `
    ................
    ......bbbbbb....
    ....bbbbbbbbc...
    ..bbbbbbbbbc....
    ...ccccccc......
    .....bbbbbbbb...
    ...bbbbbbbbbc...
    .bbbbbbbbbcc....
    ..ccccccc.......
    .......bbbbbbb..
    .....bbbbbbbbc..
    ...bbbbbbbbcc...
    ....ccccccc.....
  `),
  laraveljetstream: icon('Laravel Jetstream', '6875f5 b3baff 3a45b8 ffffff', `
    ................
    ..............bb
    ............bbaa
    ..........bbaaaa
    ........bbaaaaac
    ....bbbbaaaaaacc
    ..bbaaaaaaaaaccc
    bbaaaaddaaaaacc.
    .caaaaaadddacc..
    ..cccaaaadaac...
    ....cccaaaac....
    ......ccaac.....
    .......ccc......
  `),
  leetcode: icon('LeetCode', 'ffa116 ffd699 b36a00 8a8f98 ffffff', `
    ......bbb.......
    .....baac.......
    ....baac........
    ...baac.........
    ..baac..........
    ..baac..........
    ...baac...dddd..
    ....baac.eeeeee.
    .....bcc........
    ..........eeee..
    ..........dddd..
    .........ddddd..
  `),
  libgdx: mono('libGDX', 'e74a45 ff9a96 8f1f1b ffffff', 'GDX', 1, 'circle'),
  linkedin: icon('LinkedIn', '0076b2 4db3e8 004a73 ffffff', `
    bbbbbbbbbbbbbbbb
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaddaaaaaaaaaac
    baaddaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaddaaddddddaac
    baaddaaddaaddaac
    baaddaaddaaddaac
    baaddaaddaaddaac
    baaddaaddaaddaac
    baaddaaddaaddaac
    baaaaaaaaaaaaaac
    cccccccccccccccc
  `),
  linuxmint: icon('Linux Mint', '69b53f b5e88f 3a7a1c ffffff', `
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baaaaaaaaaaaac.
    .baddaadaaddaac.
    baaddddddddddaac
    baaddddddddddaac
    baadddaddadddaac
    baaddaaddaaddaac
    baaddaaddaaddaac
    .baddaaddaaddac.
    .baaaaaaaaaaaac.
    ..ccaaaaaaaacc..
    ....cccccccc....
  `),
  liquibase: icon('Liquibase', 'ff3c00 ff9566 a32800 ffffff', `
    .......bb.......
    ......baab......
    .....baaaab.....
    ....baaaaaab....
    ...baaaaaaaac...
    ..baaaaaaaaaac..
    ..baaddaaaaaac..
    .baaadaaaaaaaac.
    .baaadaaaaaaaac.
    .baaaaaaaaaaaac.
    ..caaaaaaaaaac..
    ...ccaaaaaacc...
    .....cccccc.....
  `),
  livewire: icon('Livewire', 'fb70a9 ffb9d6 b03a72 ffffff', `
    ..........bbbb..
    .........baaac..
    ........baaac...
    .......baaac....
    ......baaac.....
    .....baaaaaabb..
    ....baaaaaaaac..
    ....cccaaaaac...
    .......baaac....
    ......baac......
    .....baac.......
    ....bac.........
    ....cc..........
  `),
  llvm: icon('LLVM', '5a90b6 a4cfe8 2c5a78 ffffff 101c24', `
    ..bb........bb..
    .baab......baac.
    .baaabbbbbbaaac.
    ..baaaaaaaaaac..
    .baaaaaaaaaaaac.
    baaaaddaaaaddaac
    baaaaddaaaaddaac
    baaaaaaaaaaaaaac
    .baaaaaaeeaaaac.
    ..caaaaaeeaaac..
    ...caeaeaeaec...
    ....cc.c.cc.....
  `),
  lodash: icon('Lodash', '111111 4a4a4a 000000 ffffff 3492ff', `
    bbbbbbbbbbbbbbbb
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaddddddddaaac
    baaaddddddddaaac
    baaaaaaaaaaaaaac
    cccccccccccccccc
  `),
  logstash: icon('Logstash', 'fec514 ffe88f b38700 222222 00bfb3', `
    ................
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baadddddddaaac.
    .baaaaaaaaaaaac.
    .caaaaaaaaaaacc.
    ..bbbbbbbbbbbb..
    .baaaeeeeeeaaac.
    .baaaaaaaaaaaac.
    .caaaaaaaaaaacc.
    ..bbbbbbbbbbbb..
    .baadddddddaaac.
    .baaaaaaaaaaaac.
    ..ccccccccccc...
  `),
  lovable: icon('Lovable', '000000 ff6a3d ff3d8b 3d7bff ffffff', `
    ...bbbb..cccc...
    ..bbbbbbccccccc.
    .bbbbbbbcccccccc
    .bbbbbbbbcccccdd
    bbbbbbbbbbccccdd
    bbbbbbbbbbddddd.
    .bbbbbbbbbdddddd
    .bbbbbbbbbdddddd
    ..bbbbbbbddddd..
    ...bbbbbddddd...
    ....bbbbdddd....
    .....bbbddd.....
    ......bbdd......
    .......bd.......
  `),
  love2d: icon('LOVE', '3fa9f5 8fd4ff 1a6aa8 e74c99 ffffff', `
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baaaaaaaaaaaac.
    .baaddddaddddaac
    baaddddddddddaac
    baadddddddddddac
    baadddddddddddac
    baaadddddddddaac
    .baaaddddddaaac.
    .baaaaadddaaaac.
    ..ccaaaadaaacc..
    ....cccccccc....
  `),
  luau: icon('Luau', '00a2ff 7fd0ff 0062a0 ffffff', `
    ..........bbb...
    ....bbbbb.bbbbb.
    ..bbaaaaabaaaac.
    .baaaaaaaaaaaac.
    .baaaaaaaaaaaac.
    baaaddaaaddaaaac
    baaaddaaaddaaaac
    baaaddaaaddaaaac
    baaaaddddddaaaac
    .baaaaaaaaaaaac.
    .baaaaaaaaaaaac.
    ..ccaaaaaaaacc..
    ....cccccccc....
  `),
  lumen: icon('Lumen', 'e54537 ff9a90 8f1e15 ffe27a 333333', `
    .....bbbbbb.....
    ...bbaaaaaaac...
    ..baaaaddaaaac..
    .baaaadddddaaac.
    .baaaddeeedaaac.
    .baaadeeeeedaac.
    .baaaddeeedaaac.
    ..caaaaddddaac..
    ...caaaaaaaac...
    ....caaaaaac....
    .....eeeeee.....
    .....eeeeee.....
    ......eeee......
  `),
  mapbox: icon('Mapbox', '111111 4a4a4a 000000 ffffff 4264fb', `
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baaaaaaaadaaac.
    .baaaaaaaddaaac.
    baaaaaaadddaaaac
    baaaaaaddddaaaac
    baaaaadddddaaaac
    baaaadddddddaaac
    baaadddddddaaaac
    .baaaaaddddaaac.
    .baaaaaaaaaaaac.
    ..ccaaaaaaaacc..
    ....cccccccc....
  `),
  materializecss: mono('Materialize', 'eb7077 ffb3b8 9c3a40 ffffff', 'M', 2, 'sq'),
  matplotlib: icon('Matplotlib', '11557c 5aa3d0 082d44 f28e2b 59a14f', `
    ....bbbbbbbb....
    ..bbaaaaaaaaac..
    .baaaaaadaaaaac.
    .baaddaaaadaaac.
    baaaaadaaaaddaac
    baaaaaadaaadaaac
    baaaaaaadadaaaac
    baddddddddddaaac
    baaeeeaaaaaaaaac
    baaeeeaddaaaaaac
    .baeeeaddaaaaac.
    ..ccaaaaaaaacc..
    ....cccccccc....
  `),
  mattermost: icon('Mattermost', '19191c 4a4a52 000000 ffffff 1c58d9', `
    ....bbbbbbbb....
    ..bbeeeeeeeeac..
    .beeeeeeeeeeeec.
    .beeeeeeeeeeeec.
    beeeeddeeeddeeec
    beeeeddeeeddeeec
    beeeedddedddeeec
    beeeedddddddeeec
    beeeeddedeeddeec
    .beeeeeeeeeeeec.
    .beeaeeeeeeeeec.
    ..ccaaeeeeeecc..
    .....cccccc.....
  `),
  maya: mono('Maya', '149b9a 6ad7d6 075a59 ffffff', 'M', 2, 'circle'),
  memcached: icon('Memcached', '2a9790 6fd3cc 135450 ffffff 1c1c1c', `
    ................
    ..b..b..b..b..b.
    ..a..a..a..a..a.
    .bbbbbbbbbbbbbb.
    .baaaaaaaaaaaac.
    .baddaddaddaddac
    .baddaddaddaddac
    .baaaaaaaaaaaaac
    .baaaaaaaaaaaaac
    .cccccccccccccc.
    ..a..a..a..a..a.
    ..c..c..c..c..c.
  `),
  mercurial: icon('Mercurial', '999999 e6e6e6 5a5a5a ffffff', `
    .......bb.......
    ......baab......
    .....baaaab.....
    ....baaaaaab....
    ...baaaaaaaac...
    ..baddaaaaaaac..
    ..badaaaaaaaac..
    .baaaaaaaaaaaac.
    .baaaaaaaaaaaac.
    .baaaaaaaaaaaac.
    ..caaaaaaaaaac..
    ...ccaaaaaacc...
    .....cccccc.....
  `),
  metabase: icon('Metabase', '1b2a38 3d556b 0b1520 509ee3', `
    bbbbbbbbbbbbbbbb
    baaaaaaaaaaaaaac
    baaaaaaaaaaaaaac
    baaaaaaaaddaaaac
    baaaaaaaaddaaaac
    baaaaaaaaaaaaaac
    baaaaaaaddaddaac
    baaaaaaaddaddaac
    baaaaaaaaaaaaaac
    baaaaddaddaddaac
    baaaaddaddaddaac
    baaaaaaaaaaaaaac
    baaddaddaddaddac
    baaddaddaddaddac
    baaaaaaaaaaaaaac
    cccccccccccccccc
  `),
  meteor: icon('Meteor', 'df5052 ff9c9d 8c1b1d ffe27a', `
    ..........bbbb..
    .........baaaac.
    ........baaaaaac
    .......baaaaaaac
    ......baaaaaaac.
    .....baaaaaaac..
    ....baaaaaacc...
    ...baaaadaac....
    ..baaaadddc.....
    .baaaaddac......
    .caaaaac........
    ..cacc..........
    ...c............
  `),
  minitab: icon('Minitab', '8dc63f c5ec8f 4f7a14 ffffff', `
    ................
    ............bb..
    ...........baac.
    ..........baac..
    .bb..bb..baac...
    .aa..aa.baac....
    .aa..aabaac.....
    .aa..aaaac......
    .aa..aaac.......
    .aa..aac........
    .cc..cc.........
    bbbbbbbbbbbbbbbb
    cccccccccccccccc
  `),
  mithril: mono('Mithril', '010002 4a4a52 000000 ffffff', 'M', 2, 'circle'),
  mobx: mono('MobX', 'e05e11 ff9f65 8f3300 ffffff', 'MX', 1, 'sq'),
}
