// Gera sprite sheets (PNG) + dados para a página. Uso: node design/gen/build.js
const fs = require('fs')
const path = require('path')
const { P, SW, SH } = require('./lib')
const R = require('./render')
const camp = require('./camp')

const OUT = path.join(__dirname, '..', 'out')
fs.mkdirSync(OUT, { recursive: true })
const IDS = ['wizard', 'js', 'python', 'go', 'rust', 'java', 'swift', 'ruby', 'cpp', 'shell']

function sheetOf(frames) {
  const w = frames[0].w, h = frames[0].h
  const s = new P.Buf(w * frames.length, h)
  frames.forEach((f, i) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) s.px[y * s.w + i * w + x] = f.px[y * w + x] })
  return s
}
const b64 = (buf) => 'data:image/png;base64,' + P.png(buf).toString('base64')

const out = { chars: {}, camp: null }
for (const id of IDS) {
  let mod
  try { mod = require('./chars/' + id) } catch (e) { continue }
  const fr = R.allFrames(mod)
  const sheet = sheetOf(fr)
  P.save(sheet, path.join(OUT, id + '.png'))
  // retrato: recorte do herói no primeiro quadro (52x48)
  const portrait = P.crop(fr[0], mod.CX - 26, mod.FY - 46, 52, 48)
  out.chars[id] = {
    id, name: mod.name, lang: mod.lang, langs: mod.langs || [], color: mod.color, accent: mod.accent || mod.color,
    sceneName: mod.sceneName, action: mod.action, nAction: mod.nAction || 18, nIdle: mod.nIdle || 12,
    sheet: b64(sheet), portrait: b64(portrait), w: SW, h: SH,
  }
  console.log(id, fr.length, 'quadros', Math.round(P.png(sheet).length / 1024) + 'KB')
}
fs.writeFileSync(path.join(OUT, 'chars.json'), JSON.stringify(out.chars))
