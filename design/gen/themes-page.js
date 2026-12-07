// Monta proposta-temas.html: UMA ABA POR TEMA, com todos os cards. Idempotente e seguro para rodar várias vezes
// (vários agentes chamam isto a cada lote). Escreve de forma atômica (arquivo temporário + rename).
// Uso: node design/gen/themes-page.js
const fs = require('fs')
const path = require('path')
const ctx = require('./themes/context')
const { iconGallery, iconGalleryCss, iconCount } = require('./icon-gallery')
const { getTheme } = require('../../lib/themes')

const ROOT = path.join(__dirname, '..', '..')
const THEME_DIR = path.join(__dirname, 'themes')
const ORDER = [
  ['pixel', '16-bit Azul', 'JRPG de SNES (já aprovado)'],
  ['gameboy', 'Game Boy', 'quatro tons de verde'],
  ['arcade', 'Arcade', 'preto, vermelho e amarelo'],
  ['cyberpunk', 'Cyberpunk Noturno', 'neon, cantos cortados, glitch'],
  ['oficina', 'Oficina Acolhedora', 'madeira, papel, costura'],
  ['synthwave', 'Synthwave Pôr do Sol', 'sol listrado, horizonte em grade'],
  ['floresta', 'Floresta Lanterna', 'musgo, folhas, lanterna'],
  ['papel', 'Papel & Tinta', 'jornal, carimbo vermelho'],
]

function load(id) {
  const file = path.join(THEME_DIR, id + '.js')
  if (!fs.existsSync(file)) return { status: 'pendente', cards: {} }
  try {
    delete require.cache[require.resolve(file)]
    const mod = require(file)
    const list = mod.cards(ctx) || []
    const cards = {}
    for (const c of list) cards[c.key] = c
    return { status: 'ok', cards, mod }
  } catch (e) {
    return { status: 'erro: ' + String(e.message).slice(0, 160), cards: {} }
  }
}

const loaded = ORDER.map(([id, name, tag]) => ({ id, name, tag, ...load(id) }))
const total = ctx.CARD_KEYS.length
const tabs = loaded.map((t, i) => {
  const done = ctx.CARD_KEYS.filter(([k]) => t.cards[k]).length
  return `<button class="tab" data-tab="${t.id}">${t.name} <b>${done}/${total}</b></button>`
}).join('')

const groups = [...new Set(ctx.CARD_KEYS.map(k => k[2]))]
const bodies = loaded.map(t => {
  const done = ctx.CARD_KEYS.filter(([k]) => t.cards[k]).length
  const status = t.status === 'ok' ? `${done} de ${total} cards prontos` : t.status === 'pendente' ? 'ainda não começou' : t.status
  const sections = groups.map(g => {
    const items = ctx.CARD_KEYS.filter(k => k[2] === g).map(([k, title]) => {
      const c = t.cards[k]
      return `<figure class="card${c ? '' : ' todo'}"><figcaption>${title}</figcaption>${c ? `<div class="cbox">${c.html || c.svg}</div>` : '<div class="cbox ph">pendente</div>'}</figure>`
    }).join('')
    return `<h3>${g}</h3><div class="cards">${items}</div>`
  }).join('')
  return `<section class="tabbody" data-body="${t.id}"><div class="thead"><h2>${t.name}</h2><p>${t.tag} · <span class="st">${status}</span></p></div>${sections}</section>`
}).join('')

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GHStats · Todos os cards em todos os temas</title><style>
:root{color-scheme:dark;--ink:#f5efdc;--muted:#b4c3c3;--line:#314348;--green:#a6d5be;--paper:#101a21}
*{box-sizing:border-box}body{margin:0;background:#0a1116;color:var(--ink);font:15px/1.5 system-ui,sans-serif}
header{position:sticky;top:0;z-index:5;background:#0a1116ee;border-bottom:1px solid var(--line);padding:12px 24px;backdrop-filter:blur(6px)}
header .row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;max-width:1500px;margin:auto}
header strong{font:700 17px ui-monospace,monospace}
.tabs{display:flex;gap:8px;flex-wrap:wrap;flex:1}
.tab{font:700 12px ui-monospace,monospace;letter-spacing:.04em;color:var(--ink);background:#1b2a31;border:2px solid #4f63d8;padding:8px 12px;cursor:pointer;border-radius:0}
.tab b{color:var(--green)}.tab.on{background:#4f63d8;color:#0b1220}.tab.on b{color:#0b1220}
.auto{font:700 12px ui-monospace,monospace;background:#26383f;color:var(--ink);border:2px solid var(--green);padding:8px 12px;cursor:pointer}
main{max-width:1500px;margin:auto;padding:12px 24px 80px}
.tabbody{display:none}.tabbody.on{display:block}
.thead h2{font:500 34px Georgia,serif;margin:20px 0 4px}.thead p{color:var(--muted);margin:0}.st{color:var(--green)}
h3{font:700 13px ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--green);margin:30px 0 10px;border-bottom:1px solid var(--line);padding-bottom:6px}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(480px,1fr));gap:18px}
.card{margin:0;background:var(--paper);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.card figcaption{padding:10px 14px;font:700 12px ui-monospace,monospace;color:var(--green);letter-spacing:.06em;text-transform:uppercase}
.cbox{padding:0 0 4px}.cbox svg{display:block;width:100%;height:auto}.ph{padding:40px;text-align:center;color:#66777a;font:12px ui-monospace,monospace}
.todo{opacity:.55}
.pxa{width:100%;aspect-ratio:${ctx.SW}/${ctx.SH};image-rendering:pixelated;background-repeat:no-repeat}
${ctx.cssRules.join('\n')}
${iconGalleryCss}
@media (prefers-reduced-motion:reduce){.pxa{animation:none!important}}
</style></head><body>
<header><div class="row"><strong>GHStats · temas</strong><div class="tabs">${tabs}</div><a href="#icones" class="auto">Ícones</a><button class="auto" id="auto"></button></div></header>
<main>${bodies}<section class="icon-gallery" id="icones"><h2>Galeria de ícones · ${iconCount}</h2><div id="theme-icons"></div></section></main>
${['color','gameboy','papel'].map(variant => `<template id="icons-${variant}">${iconGallery(variant)}</template>`).join('')}
<script>
(function(){
var tabs=[].slice.call(document.querySelectorAll('.tab')),bodies=[].slice.call(document.querySelectorAll('.tabbody'));
var gallery=document.getElementById('theme-icons');
var palette=${JSON.stringify(Object.fromEntries(ORDER.map(([id]) => {
  const { chip, text, border } = getTheme(id)
  return [id, [chip, text, border]]
})))};
function show(id){
  tabs.forEach(function(t){t.classList.toggle('on',t.dataset.tab===id)});
  bodies.forEach(function(b){b.classList.toggle('on',b.dataset.body===id)});
  var variant=id==='papel'||id==='gameboy'?id:'color';
  if(gallery.dataset.variant!==variant){
    gallery.replaceChildren(document.getElementById('icons-'+variant).content.cloneNode(true));
    gallery.dataset.variant=variant;
  }
  ['--icon-bg','--icon-ink','--icon-edge'].forEach(function(key,i){gallery.style.setProperty(key,palette[id][i])});
  try{localStorage.setItem('ghs-tab',id)}catch(e){}
}
tabs.forEach(function(t){t.onclick=function(){show(t.dataset.tab)}});
var saved=null;try{saved=localStorage.getItem('ghs-tab')}catch(e){}
show(saved&&document.querySelector('[data-body="'+saved+'"]')?saved:tabs[0].dataset.tab);
var btn=document.getElementById('auto'),on=true;try{on=localStorage.getItem('ghs-auto')!=='off'}catch(e){}
function paint(){btn.textContent=on?'Atualização automática: ligada (30 s)':'Atualização automática: desligada'}
paint();btn.onclick=function(){on=!on;try{localStorage.setItem('ghs-auto',on?'on':'off')}catch(e){};paint()};
var y=0;try{y=+sessionStorage.getItem('ghs-y')||0}catch(e){} if(y)window.scrollTo(0,y);
setInterval(function(){if(on){try{sessionStorage.setItem('ghs-y',String(window.scrollY))}catch(e){};location.reload()}},30000);
})();
</script></body></html>`

const out = path.join(ROOT, 'site', 'proposta-temas.html')
const tmp = out + '.tmp-' + process.pid
fs.writeFileSync(tmp, html.replace(/[ \t]+$/gm, ''))
fs.renameSync(tmp, out)
console.log('proposta-temas.html', Math.round(html.length / 1024) + 'KB', loaded.map(t => t.id + ':' + ctx.CARD_KEYS.filter(([k]) => t.cards[k]).length + '/' + total + (t.status.startsWith('erro') ? '(' + t.status + ')' : '')).join(' '))
