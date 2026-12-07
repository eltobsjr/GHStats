const icon = require('./pixel-icon')

module.exports = {
  postgresql: icon('PostgreSQL', '336791 8ab7d7 193d62 eaf8ff', `
    ..bbb....bbb
    .baaaab.baaac
    baaaaaabaaaaac
    baaaaaabaaaaac
    baaaaddbaaaddc
    .baaadbbaaadcc
    .baaaacbaaacc
    ..ccaccbaaac
    ....c..baaac...b
    .......baaac..ac
    ........baaaaccc
    .........cccccc
  `, 'PSQL'),
  mysql: icon('MySQL', '00758f 73d2e2 005568 f29111', `
    .bbbb
    bbaaabbb
    ..aaabaabbb
    ....aaaaaaabb
    .....caaaaaaab
    ....ddcaaaaaac
    ...ddd..caaaacc
    ...d.....caac.c
    ..........cac..b
    ...........aacaa
    ...........ccacc
    .........dd..c
    .......dd
  `),
  mongodb: icon('MongoDB', '00ed64 8affad 087b39 195332', `
    .......b
    ......ba
    ......bac
    .....baac
    .....baacc
    ....baaacc
    ....baaaccc
    ...baaaaccc
    ...baaaaccc
    ...baaacccc
    ....baaccc
    ....baacc
    .....acc
    ......d
    ......dd
  `, 'MONGO'),
  redis: icon('Redis', 'dc382d ff8171 90221b ffeae2', `
    ......bbbb
    ...bbbbaaabbb
    .bbaaadadaaaabb
    baaaadadadaaaaac
    .baaaadaaaaaaac
    ..bbaaaaaaaacc
    ba..bbbaaaccc.bc
    .baa..bbccc.bac
    ..baaa.....aac
    ba..bbbaaaccc.bc
    .baa..bbccc.bac
    ..baaa.....aac
    ....bbbaaaccc
    ......bbccc
  `),
  docker: icon('Docker', '2496ed 80d3ff 125d9d f3faff', `
    .......bb
    .......aa....b
    ....bb.bb...baa
    ....aa.aa...aaad
    .bb.bb.bb.bb.ac
    .aa.aa.aa.aaaccc
    bbbbbbbbbbbbaac
    baaaaaaaaaaac
    badaaaaaaaac
    baaaaaaaaaac
    .baaaaaaaac
    ..baaaaacc
    ....cccc
  `),
  kubernetes: icon('Kubernetes', '326ce5 8ab8ff 1746a8 f2f7ff', `
    ......bb
    ....bbaabb
    ..bbaaaaaacc
    .baaaaadaaaac
    .baadaadaaadaac
    baaaadadaadaaaac
    baaaaaddddaaaaac
    baaaddddddddaaac
    baaaaaddddaaaaac
    .baaaadadadaac
    .baaadaadaaaac
    ..baadaadaaac
    ...cccccccc
  `, 'K8S'),
  aws: icon('AWS', 'ff9900 ffc568 b46b0a f2f6fc 252f3e', `
    .eeeeeeeeeeeeee
    eeeeeeeeeeeeeeee
    eedeeededeedddde
    edededdddeedeeee
    edddeddddeedddde
    ededededeeeeeede
    ededededeeddddee
    eeeeeeeeeeeeeeee
    eebeeeeeeebbbeee
    eeebaeeeeeeebcee
    eeeebaeeeabaceee
    eeeeeaaaaaaceeee
    eeeeeccccceeeeee
    .eeeeeeeeeeeeee
  `),
  firebase: icon('Firebase', 'ffca28 ffe78a f57c00 ffa000 b84b0a', `
    ..b
    ..ba
    ..baa.b
    ..baabba
    .baaabaaa
    .baabaaaab..b
    .babaaaabbbbd
    .baaaaabbdded
    .aaaaabbddded
    .aaaabbddddeed
    aaaabbdddddeed
    aaabbdddddddeed
    .abbdddddddeed
    ...dddddddee
    .....dddee
  `),
  git: icon('Git', 'f05032 ff9375 a1281b fff0e7', `
    .......bb
    ......baa
    .....bdaaa
    ....bddaaaa
    ...baaddaaaa
    ..baaaddaaaaa
    .baaaadddaaaaa
    baaaaddaddaaaaac
    .aaaaaddaddaaac
    ..aaaaddaadaaac
    ...aaaddaaaac
    ....aaaaaaac
    .....aaaacc
    ......aacc
    .......cc
  `),
  github: icon('GitHub', '24292f 647180 f4f6fa aab5c3', `
    .....dddddd
    ...ddbbbbbbdd
    ..dbaaaaaaaabd
    .dbaacaaaacaabd
    dbaacccacccaabd
    dbaaccccccaaabd
    dbaacccccccaabd
    dbaacccccccaabd
    dbaaaacccaaaabd
    .dbaaaaccaaabd
    .dbaaaaccaabd
    ..dbcccccaaabd
    ...dbbcccaabd
    .....dcccd
  `),
  linux: icon('Linux', 'fcc624 fff5d7 20232b 616671 d88f13', `
    ......ddd
    .....dcccd
    ....dcbcbcd
    ....dcbcbcd
    ....dcaaacd
    ....dcaeacd
    ...dcbbbbccd
    ...dcbbbbcccd
    ..dcbbbbbbccd
    ..dcbbbbbbcccd
    ..acbbbbbbccad
    .aaacbbbbccaa
    aaaaaccccaaaea
    .aeeeeccceeeee
  `),
}
