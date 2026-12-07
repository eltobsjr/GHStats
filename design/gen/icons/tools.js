const icon = require('./pixel-icon')

module.exports = {
  arduino: icon('Arduino', '00979d 6ddcde 006369 e8ffff', `
    ...bbb....bbb
    ..baaaab..baaaab
    .baabbaaabbaaaac
    .bab...aaab.d.ac
    baadddaaab.dddac
    baa...baab..d.ac
    .ba..bacab....ac
    .baaaaa..caaaaac
    ..baaac..caaaac
    ...ccc....cccc
  `),
  raspberrypi: icon('Raspberry Pi', 'c51a4a ff6b94 841237 75a928 b2da68 3e701d', `
    ..eedd...ddeee
    ...eeddfdddee
    .....ddfdde
    .....aaffaa
    ...bbbaabbaaa
    ..baaaabaaaac
    ..bbaabbaabbac
    .baaaabaaabaaac
    .baaabbaaaabacc
    ..bccbbaaabacc
    ...baabccbaaac
    ...baaaabaaacc
    ....ccbbbccc
    ......ccc
  `, 'RPI'),
  vscode: icon('VS Code', '007acc 72c7ff 005698 1697e5', `
    ...........bb
    ..........bddc
    .........baddcc
    .bb.....ba.addc
    .bab...ba..addc
    ..bab.ba...addc
    ...baba....addc
    ....ba.....addc
    ...aaca....addc
    ..aac.aa...addc
    .aac...aa..addc
    .cc.....aa.addc
    .........aaddcc
    ..........addc
    ...........cc
  `, 'VSCODE'),
  figma: icon('Figma', 'f24e1e ff907f a259ff 1abcfe 0acf83 ff7262', `
    ..bbbffff
    .baaaaffff
    .baaaaffff
    ..aaaafff
    ..ccc.ddd
    .cccccdddd
    .cccccdddd
    ..ccc.ddd
    ..eee
    .eeeee
    .eeeee
    ..eee
  `),
  neovim: icon('Neovim', '57a143 a7dc6e 0977a5 58c8ef 28643c', `
    .bb........dd
    .baa......dcc
    .baaa....dccc
    .baaaa...dcccc
    .baaaaa..dcccc
    .baa.aaa.dcccc
    .baa..aaadcccc
    .baa...aaacccc
    .baa....aaaccc
    .baa.....aaacc
    .baa......aaac
    .bee.......eea
  `),
}
