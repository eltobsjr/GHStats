// Monta os quadros de um personagem (ação + descanso) e salva preview/sprite sheet.
const path = require('path')
const { P, SW, SH, newScene } = require('./lib')

// st: { mode:'action'|'idle', t:0..1, i }
function frameOf(mod, mode, i, n) {
  const g = newScene(mod.W || SW, mod.H || SH)
  const t = mode === 'action' ? (n === 1 ? 0 : i / (n - 1)) : i / n
  const st = { mode, t, i, n }
  mod.sceneBg(g, mode === 'idle' ? t : 0, st)
  if (mod.fxBack) mod.fxBack(g, st)
  mod.hero(g, mod.CX, mod.FY, st)
  if (mod.fxFront) mod.fxFront(g, st)
  return g
}

function allFrames(mod) {
  const out = []
  const na = mod.nAction || 18, ni = mod.nIdle || 12
  for (let i = 0; i < na; i++) out.push(frameOf(mod, 'action', i, na))
  for (let i = 0; i < ni; i++) out.push(frameOf(mod, 'idle', i, ni))
  return out
}

function previewSheet(mod, file, cols = 6) {
  const fr = allFrames(mod)
  const na = mod.nAction || 18
  const items = fr.map((f, i) => ({ buf: f, label: String(i) }))
  const sheet = P.sheet(items, { cols, scale: 2, gap: 3 })
  P.save(sheet, file)
  return fr
}

module.exports = { frameOf, allFrames, previewSheet }
