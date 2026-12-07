(() => {
  const PROD = 'https://gh-stats-ruddy.vercel.app'
  const $ = (s, r = document) => r.querySelector(s)
  const el = (t, a = {}, ...kids) => { const n = document.createElement(t); for (const [k, v] of Object.entries(a)) k === 'class' ? n.className = v : k.startsWith('on') ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v); kids.flat().forEach(c => n.append(c)); return n }
  const store = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } }
  const userOk = u => /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(u) && !u.endsWith('-') && !u.includes('--')

  fetch('data.json').then(r => r.json()).then(init).catch(() => { $('#gallery').textContent = 'Não foi possível carregar o catálogo. Recarregue a página.' })

  function init(D) {
    const cards = Object.fromEntries(D.cards.map(c => [c.id, c]))
    const iconByKey = Object.fromEntries(D.icons.map(i => [i.k, i]))
    const THEME_NAMES = { pixel: '16-bit', gameboy: 'Game Boy', arcade: 'Arcade', cyberpunk: 'Cyberpunk', oficina: 'Oficina', synthwave: 'Synthwave', floresta: 'Floresta', papel: 'Papel' }
    const themeLabel = t => THEME_NAMES[t] || t

    // URL de um card (preview usa caminho relativo; código gerado usa o endereço de produção)
    function url(cell, o) {
      const c = cards[cell.id]; if (!c) return ''
      const q = new URLSearchParams()
      q.set('user', o.user || 'demo')
      for (const [k, v] of Object.entries(c.q)) q.set(k, v)
      if (c.stack) q.set('items', (cell.items && cell.items.length ? cell.items : ['java', 'python', 'react', 'docker', 'git', 'linux']).join(','))
      q.set('theme', o.theme)
      if (o.demo) q.set('demo', '1')
      return (o.abs ? PROD : '') + '/api/' + c.api + '?' + q.toString().replace(/%2C/g, ',')
    }

    // ---------- hero + galeria ----------
    $('#heroImg').src = url({ id: 'rpg-scene' }, { theme: 'pixel', demo: true })
    const bar = $('#themeBar'); let galTheme = 'pixel'
    D.themes.forEach(t => bar.append(el('button', { type: 'button', role: 'radio', 'aria-checked': t === galTheme, 'data-t': t, onclick: () => { galTheme = t; bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', b.dataset.t === t)); drawGallery() } }, themeLabel(t))))
    function drawGallery() {
      const g = $('#gallery'); g.textContent = ''
      D.cards.forEach(c => g.append(el('figure', { class: 'card' }, el('figcaption', {}, c.name, el('span', { class: 'tag' }, c.group)), el('img', { src: url({ id: c.id }, { theme: galTheme, demo: true }), alt: c.name + ' no tema ' + themeLabel(galTheme), loading: 'lazy', width: c.w, height: c.h }))))
    }
    drawGallery()

    // ---------- ícones ----------
    const PAGE = 120; let shown = PAGE, query = ''
    function drawIcon(cv, ic) {
      const rows = ic.r.split('/'); cv.width = 16; cv.height = 16; const x = cv.getContext('2d')
      rows.forEach((row, y) => [...row].forEach((ch, i) => { const col = ic.p[ch]; if (ch !== '.' && col) { x.fillStyle = col[0] === '#' ? col : '#' + col; x.fillRect(i, y, 1, 1) } }))
    }
    $('#iconCount').textContent = D.count + ' ícones'
    function filterIcons(q) { q = q.trim().toLowerCase(); return q ? D.icons.filter(i => i.k.includes(q) || i.n.toLowerCase().includes(q)) : D.icons }
    function drawIcons() {
      const list = filterIcons(query), g = $('#iconGrid'); g.textContent = ''
      list.slice(0, shown).forEach(ic => { const cv = el('canvas', { 'aria-hidden': 'true' }); drawIcon(cv, ic); g.append(el('button', { class: 'ico', type: 'button', title: 'Copiar chave: ' + ic.k, onclick: () => navigator.clipboard && navigator.clipboard.writeText(ic.k).catch(() => {}) }, cv, el('span', {}, ic.k))) })
      if (!list.length) g.append(el('p', { class: 'sub' }, 'Nenhum ícone com esse nome.'))
      $('#iconMore').style.display = list.length > shown ? '' : 'none'
    }
    $('#iconSearch').addEventListener('input', e => { query = e.target.value; shown = PAGE; drawIcons() })
    $('#iconMore').addEventListener('click', () => { shown += PAGE; drawIcons() })
    drawIcons()

    // ---------- laboratório ----------
    const userIn = $('#user'), themesEl = $('#themes'), presetSel = $('#preset'), rowsEl = $('#rows'), canvas = $('#canvas'), line = $('#dropline')
    const PRESETS = {
      'Perfil completo': [['stack-marquee'], ['rpg-scene', 'langs-treemap-tall']],
      'Só estatísticas': [['stats'], ['streak'], ['langs-donut']],
      'Atividade': [['heatmap'], ['activity', 'hours']],
      'Personalidade': [['mood', 'dna'], ['graveyard']],
    }
    const DEFAULT_STACK = ['java', 'spring', 'python', 'javascript', 'typescript', 'react', 'docker', 'git', 'linux']
    Object.keys(PRESETS).forEach(n => presetSel.append(el('option', { value: n }, n)))
    let rows = [], theme = 'pixel', fmt = 'html'
    const newCell = id => ({ id, items: cards[id].stack ? DEFAULT_STACK.slice() : undefined })
    const fromPreset = n => PRESETS[n].map(r => r.map(newCell))
    const saved = (() => { try { return JSON.parse(store.get('ghstats-lab') || 'null') } catch (e) { return null } })()
    const shared = (() => { try { return JSON.parse(decodeURIComponent(escape(atob(new URLSearchParams(location.search).get('m') || '')))) } catch (e) { return null } })()
    const st = shared || saved || {}
    if (st.rows) rows = st.rows.map(r => r.filter(c => cards[c.id])).filter(r => r.length)
    if (!rows.length) rows = fromPreset('Perfil completo')
    userIn.value = st.user || ''; if (D.themes.includes(st.theme)) theme = st.theme
    D.themes.forEach(t => themesEl.append(el('button', { type: 'button', role: 'radio', 'aria-checked': t === theme, 'data-t': t, onclick: () => { theme = t; themesEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-checked', b.dataset.t === t)); render(); drawLib() } }, themeLabel(t))))
    const persist = () => store.set('ghstats-lab', JSON.stringify({ rows, user: userIn.value, theme }))
    const opts = () => { const u = userIn.value.trim(); return { user: userOk(u) ? u : '', theme, demo: !userOk(u) } }
    const isStack = c => cards[c.id].stack
    const canPair = (a, b) => !isStack(a) && !isStack(b)
    const coarse = matchMedia('(pointer:coarse)').matches
    $('#shelfTip').textContent = coarse ? 'toque para adicionar' : 'arraste para a direita'

    // biblioteca (miniaturas)
    const lib = $('#libList')
    function addNew(id) { rows.push([newCell(id)]); render(); canvas.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }
    function drawLib() {
      const q = $('#libSearch').value.trim().toLowerCase(); lib.textContent = ''; const o = opts(); const groups = {}
      D.cards.filter(c => !q || (c.name + ' ' + c.group + ' ' + c.api).toLowerCase().includes(q)).forEach(c => (groups[c.group] = groups[c.group] || []).push(c))
      Object.entries(groups).forEach(([g, list]) => { lib.append(el('h4', {}, g)); list.forEach(c => {
        const t = el('button', { class: 'tile', type: 'button', 'data-id': c.id, 'aria-label': 'Adicionar ' + c.name }, el('img', { src: url({ id: c.id }, { theme, demo: true }), alt: '', loading: 'lazy' }), el('span', {}, c.name))
        t.addEventListener('click', e => { if (!t.dataset.dragged) addNew(c.id); delete t.dataset.dragged })
        t.addEventListener('pointerdown', e => beginDrag(e, { id: c.id }, t))
        lib.append(t) }) })
      if (!lib.children.length) lib.append(el('p', { class: 'hint' }, 'Nenhum card com esse nome.'))
    }
    $('#libSearch').addEventListener('input', drawLib)

    // arrastar de verdade (mouse e caneta); no toque, toque simples adiciona
    let drag = null
    function beginDrag(e, payload, src) {
      if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('button.act,input,select,textarea,.editor')) return
      drag = { payload, src, x: e.clientX, y: e.clientY, on: false, ghost: null, tgt: null }
      window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('keydown', onKey)
    }
    function onKey(e) { if (e.key === 'Escape') endDrag(false) }
    function onMove(e) {
      if (!drag) return
      if (!drag.on) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return
        drag.on = true; document.body.classList.add('dragging-now'); canvas.classList.add('dragging')
        const im = drag.src.querySelector('img'); drag.ghost = el('div', { class: 'ghost' }, el('img', { src: im.src, alt: '' })); document.body.append(drag.ghost)
        if (drag.payload.cell) drag.src.classList.add('dragging')
      }
      drag.ghost.style.left = e.clientX + 12 + 'px'; drag.ghost.style.top = e.clientY + 12 + 'px'
      const edge = 60; if (e.clientY < edge) scrollBy(0, -14); else if (innerHeight - e.clientY < edge) scrollBy(0, 14)
      drag.tgt = target(e.clientX, e.clientY, drag.payload); showLine(drag.tgt)
    }
    function onUp() { endDrag(true) }
    function endDrag(apply) {
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); window.removeEventListener('keydown', onKey)
      const d = drag; drag = null; if (!d) return
      document.body.classList.remove('dragging-now'); canvas.classList.remove('dragging'); line.hidden = true
      if (d.ghost) d.ghost.remove(); d.src.classList.remove('dragging')
      if (d.on) { d.src.dataset.dragged = '1'; setTimeout(() => delete d.src.dataset.dragged, 50); if (apply && d.tgt) place(d.payload, d.tgt) }
    }
    function target(x, y, p) {
      const cr = canvas.getBoundingClientRect(); if (x < cr.left - 20 || x > cr.right + 20 || y < cr.top - 20 || y > cr.bottom + 20) return null
      const els = [...rowsEl.children]; if (!els.length) return { kind: 'end' }
      const moving = p.cell || newCell(p.id)
      for (let i = 0; i < els.length; i++) {
        const r = els[i].getBoundingClientRect(), row = rows[i]
        if (y < r.top + r.height + 5 && y >= r.top - 5 || (i === 0 && y < r.top)) {
          const w = r.width
          if (row.length === 1 && row[0] !== moving && canPair(row[0], moving)) { if (x < r.left + w * .25) return { kind: 'side', row, pos: 0, r } ; if (x > r.right - w * .25) return { kind: 'side', row, pos: 1, r } }
          return y < r.top + r.height / 2 ? { kind: 'before', row, r } : { kind: 'after', row, r }
        }
      }
      return { kind: 'end' }
    }
    function showLine(t) {
      if (!t) { line.hidden = true; return }
      const cr = canvas.getBoundingClientRect(); line.hidden = false
      if (t.kind === 'end') { const e = $('#dropEnd').getBoundingClientRect(); Object.assign(line.style, { left: e.left - cr.left + 'px', width: e.width + 'px', top: e.top - cr.top - 7 + 'px', height: '4px' }); return }
      const r = t.r
      if (t.kind === 'side') Object.assign(line.style, { left: (t.pos ? r.right : r.left) - cr.left - 3 + 'px', width: '6px', top: r.top - cr.top + 'px', height: r.height + 'px' })
      else Object.assign(line.style, { left: r.left - cr.left + 'px', width: r.width + 'px', top: (t.kind === 'before' ? r.top : r.bottom) - cr.top - 5 + 'px', height: '4px' })
    }
    function place(p, t) {
      let cell = p.cell
      if (cell) { const old = rows.find(r => r.includes(cell)); old.splice(old.indexOf(cell), 1); if (!old.length) rows.splice(rows.indexOf(old), 1) } else cell = newCell(p.id)
      if (t.kind === 'end' || !rows.includes(t.row)) rows.push([cell])
      else if (t.kind === 'side') t.row.splice(t.pos, 0, cell)
      else rows.splice(rows.indexOf(t.row) + (t.kind === 'after' ? 1 : 0), 0, [cell])
      render()
    }

    // montagem
    function move(cell, dir) {
      const ri = rows.findIndex(r => r.includes(cell)), row = rows[ri], ci = row.indexOf(cell)
      if (dir === 'left' && ci > 0) { row.splice(ci, 1); row.splice(ci - 1, 0, cell) }
      else if (dir === 'right' && ci < row.length - 1) { row.splice(ci, 1); row.splice(ci + 1, 0, cell) }
      else if (dir === 'up' && (ri > 0 || row.length > 1)) { row.splice(ci, 1); if (!row.length) rows.splice(ri, 1); rows.splice(Math.max(ri - 1, 0), 0, [cell]) }
      else if (dir === 'down' && (ri < rows.length - 1 || row.length > 1)) { row.splice(ci, 1); if (!row.length) rows.splice(ri, 1); rows.splice(ri + 1, 0, [cell]) }
      render()
    }
    function render() {
      const o = opts(); rowsEl.textContent = ''
      canvas.classList.toggle('empty', !rows.length)
      $('#userHint').textContent = o.user ? 'Mostrando os dados de @' + o.user + '.' : 'Digite o seu usuário para ver os seus dados. Por enquanto, dados de exemplo.'
      rows.forEach(row => {
        const li = el('div', { class: 'row' + (row.length === 1 ? ' single' : ''), 'data-n': row.length })
        row.forEach(cell => {
          const c = cards[cell.id]
          const img = el('img', { src: url(cell, o), alt: c.name })
          img.addEventListener('error', () => img.replaceWith(el('p', { class: 'hint bad' }, 'Não deu para carregar agora. Tente de novo em instantes.')))
          const btn = (t, l, f) => el('button', { type: 'button', class: 'act', 'aria-label': l, title: l, onclick: e => { e.stopPropagation(); f() } }, t)
          const bar = el('div', { class: 'bar' }, btn('↑', 'Mover para cima', () => move(cell, 'up')), btn('↓', 'Mover para baixo', () => move(cell, 'down')))
          if (row.length === 2) bar.append(btn('←', 'Mover para a esquerda', () => move(cell, 'left')), btn('→', 'Mover para a direita', () => move(cell, 'right')))
          if (c.stack) bar.append(btn('✎', 'Editar tecnologias', () => { cell.edit = !cell.edit; render() }))
          bar.append(btn('✕', 'Remover ' + c.name, () => { row.splice(row.indexOf(cell), 1); if (!row.length) rows.splice(rows.indexOf(row), 1); render() }))
          const box = el('div', { class: 'cell', tabindex: '0', 'aria-label': c.name }, el('span', { class: 'name' }, c.name), img, bar)
          box.addEventListener('pointerdown', e => beginDrag(e, { cell }, box))
          const wrap = el('div', { class: 'cellwrap', style: 'flex:1 1 0;min-width:0' }, box)
          if (c.stack && cell.edit) wrap.append(stackEditor(cell))
          li.append(wrap)
        })
        rowsEl.append(li)
      })
      persist(); code()
    }
    function stackEditor(cell) {
      const chips = el('div', { class: 'chips' }, (cell.items || []).map((k, i) => el('span', { class: 'chip' }, (iconByKey[k] || { n: k }).n, el('button', { type: 'button', 'aria-label': 'Remover ' + k, onclick: () => { cell.items.splice(i, 1); render() } }, '✕'))))
      const inp = el('input', { type: 'text', placeholder: 'Digite uma tecnologia: python, react…', 'aria-label': 'Adicionar tecnologia', autocomplete: 'off' })
      const ul = el('ul', { role: 'listbox', hidden: '' })
      const add = k => { if (!cell.items.includes(k)) cell.items.push(k); render() }
      inp.addEventListener('input', () => { const r = inp.value.trim() ? filterIcons(inp.value).slice(0, 8) : []; ul.textContent = ''; r.forEach(ic => ul.append(el('li', { role: 'option', onmousedown: e => { e.preventDefault(); add(ic.k) } }, ic.n))); ul.hidden = !r.length })
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const r = filterIcons(inp.value)[0]; if (r) add(r.k) } })
      inp.addEventListener('blur', () => setTimeout(() => ul.hidden = true, 150))
      setTimeout(() => { const f = rowsEl.querySelector('.editor input'); if (f && !document.activeElement.closest('.editor')) f.focus({ preventScroll: true }) }, 0)
      return el('div', { class: 'editor' }, chips, el('div', { class: 'suggest' }, inp, ul))
    }

    // código
    const alt = c => cards[c.id].name
    $('#light').addEventListener('change', code)
    function code() {
      const o = { ...opts(), abs: true }; if (!o.user) o.user = 'SEU_USUARIO'; o.demo = false
      const light = $('#light').checked
      const img = (c, w) => {
        const main = url(c, o)
        if (light && o.theme !== 'papel') return `<picture>\n    <source media="(prefers-color-scheme: light)" srcset="${url(c, { ...o, theme: 'papel' })}">\n    <img src="${main}" width="${w}" alt="${alt(c)}" />\n  </picture>`
        return `<img src="${main}" width="${w}" alt="${alt(c)}" />`
      }
      const out = fmt === 'html'
        ? rows.map(r => `<p align="center">\n  ${r.map(c => img(c, r.length === 2 ? '49%' : '100%')).join('\n  ')}\n</p>`).join('\n\n')
        : rows.map(r => r.map(c => `![${alt(c)}](${url(c, o)})`).join(' ')).join('\n\n')
      $('#code').value = out || '<!-- arraste alguns cards para o README -->'
    }
    document.querySelectorAll('[data-fmt]').forEach(b => b.addEventListener('click', () => { fmt = b.dataset.fmt; document.querySelectorAll('[data-fmt]').forEach(x => x.setAttribute('aria-checked', x === b)); code() }))
    const say = (m, c) => { const e = $('#copyMsg'); e.textContent = m; e.className = 'hint ' + (c || '') }
    $('#copy').addEventListener('click', () => { if (!rows.length) return say('Adicione algum card primeiro.', 'warn'); const t = $('#code'); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => say('Copiado! Agora cole no seu README.md.'), () => { t.closest('details').open = true; t.select(); say('Selecione o código abaixo e copie (Ctrl+C).', 'warn') }) })
    $('#share').addEventListener('click', () => { const m = btoa(unescape(encodeURIComponent(JSON.stringify({ rows, user: userIn.value, theme })))); const l = location.origin + location.pathname + '?m=' + m + '#lab'; (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => say('Link copiado.'), () => say(l, 'warn')) })
    presetSel.addEventListener('change', () => { if (PRESETS[presetSel.value]) { rows = fromPreset(presetSel.value); presetSel.value = ''; render() } })
    $('#clear').addEventListener('click', () => { rows = []; render() })
    let t; userIn.addEventListener('input', () => { clearTimeout(t); const u = userIn.value.trim(); $('#userHint').className = 'hint' + (u && !userOk(u) ? ' bad' : ''); t = setTimeout(render, 700) })
    drawLib(); render()
  }
})()
