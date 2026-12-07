const ICONS = {
  ...require('./ext-langs'),
  ...require('./ext-frameworks'),
  ...require('./ext-infra'),
  ...require('./ext-tools'),
  ...require('./langs'),
  ...require('./frameworks'),
  ...require('./infra'),
  ...require('./tools'),
  // lote 2: completa o catálogo do devicon (monogramas e selos)
  ...require('./ext2-a'),
  ...require('./ext2-b'),
  ...require('./ext2-c'),
  ...require('./ext2-d'),
  ...require('./ext2-e'),
  ...require('./ext2-f'),
  // refação à mão dos monogramas fracos (sobrescrevem os do lote 2)
  ...require('./ext3-a'),
  ...require('./ext3-b'),
  ...require('./ext3-c'),
  ...require('./ext4'),
}

// apelidos do devicon apontam para o mesmo ícone
const aliases = require('./aliases')
for (const [a, b] of Object.entries(aliases)) if (ICONS[b] && !ICONS[a]) ICONS[a] = ICONS[b]

module.exports = { ICONS }
