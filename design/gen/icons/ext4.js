// Refino final de seis ícones que ainda eram aproximados. Desenhados à mão (NixOS por geometria de 6 lâminas).
const icon = require('./pixel-icon')

module.exports = {
  nixos: icon('NixOS', '5277c3 7ebae4', `
    .......a........
    .......aa.......
    .......aa.......
    .......aa.......
    .bbbb.aaaa.bbbb.
    ..bbbbaabbbbbb..
    ...bbba..bbbb...
    ....bb....bb....
    ....ab....ba....
    ...aaaa..aaaa...
    ..aaaaaabbaaaa..
    .aaaa.bbbb.aaaa.
    .......bb.......
    .......bb.......
    .......bb.......
    ........b.......
  `, 'NIXOS'),
  gnuradio: icon('GNU Radio', '1b2540 3a4a78 ff8a1f ffd9a8 e8eefc', `
    bbbbbbbbbbbbbbbb
    baaaaaaaaaaaaaab
    baaaaaaeaaaaaaab
    baaaaaeeeaaaaaab
    baacaaeaeaaacaab
    bacaacaeaeacaaab
    bacacaaeaeaacaab
    bacacaaeaeaacaab
    bacacaaeaeaacaab
    bacaacaeaeacaaab
    baacaaeaeaaacaab
    baaaaaeaeaaaaaab
    baaaaeaaaeaaaaab
    baaaaeaaaeaaaaab
    baaaaaaaaaaaaaab
    bbbbbbbbbbbbbbbb
  `, 'GNU RADIO'),
  nats: icon('NATS', '27aae1 7fd4f5 14688f 34a574 ffffff', `
    ....bbbbbbbb....
    ...baaaaaaaab...
    ..baaaaaaaaaab..
    .baaeaaaaaaeaab.
    baaaeeaaaaaeaaab
    baaaeaeaaaaeaaab
    baaaeaaeaaaeaaab
    baaaeaaaeaaeaaab
    baaaeaaaaeeeaaab
    baaaeaaaaaeeaaab
    baaaeaaaaaaeaaab
    .caaaeaaaaaaaaac
    ..caaaaaaaaaadc.
    ...ccaaaaaaacc..
    ....cccccccc....
  `, 'NATS'),
  webflow: icon('Webflow', '146ef5 4d94ff 0b3fa0', `
    aaa..........aaa
    abaa........aaba
    abbaa......aabba
    .abbaa....aabba.
    .abbbaa..aabbba.
    ..abbbaaaabbba..
    ..abbbbaabbbba..
    ...abbbbbbbba...
    ...aabbbbbbaa...
    ....aabbbbaa....
    .....aaaaaa.....
  `, 'WEBFLOW'),
  web2py: icon('web2py', '1e5aa8 8fc2f5 f2c94c 2c3e50 ffffff', `
    ......aaaa......
    ..aaaa.bb.aaaa..
    .a....abba....a.
    .a..b.abba.b..a.
    a.....abba.....a
    a.b...abba...b.a
    abbbbbbccbbbbbba
    abbbbbbccbbbbbba
    a.b...abba...b.a
    a.....abba.....a
    .a..b.abba.b..a.
    .a....abba....a.
    ..aaaa.bb.aaaa..
    ......aaaa......
  `, 'WEB2PY'),
  wireguard: icon('WireGuard', '88171a c4282c 5a0e10 ffffff', `
    ....bbbbbbbb....
    ..bbaaaaaaaabb..
    .baaaaaaddaaaab.
    .baaaaaadddaaab.
    baaaaaddddddaaab
    baaaadddaaaddaab
    baaadddaaaaadaab
    baaddaaabdddaaab
    baaddaaaaaddaaab
    baaadddaaaaddaab
    baaaaadddddddaab
    .baaaaaaaadddab.
    .baaaaaaaaaaaab.
    ..bbaaaaaaaabb..
    ....bbbbbbbb....
  `, 'WIREGUARD'),
}
