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
    const themeSel = $('#theme'), presetSel = $('#preset'), userIn = $('#user')
    D.themes.forEach(t => themeSel.append(el('option', { value: t }, themeLabel(t))))
    const PRESETS = {
      'Perfil completo (igual ao do dono)': [['stack-marquee'], ['rpg-scene', 'langs-treemap-tall']],
      'Só estatísticas': [['stats'], ['streak'], ['langs-donut']],
      'Atividade': [['heatmap'], ['activity', 'hours']],
      'Personalidade': [['mood', 'dna'], ['graveyard']],
    }
    Object.keys(PRESETS).forEach(n => presetSel.append(el('option', { value: n }, n)))
    let rows = []; let fmt = 'html'; let light = false
    const saved = (() => { try { return JSON.parse(store.get('ghstats-lab') || 'null') } catch (e) { return null } })()
    const shared = (() => { try { return JSON.parse(decodeURIComponent(escape(atob(new URLSearchParams(location.search).get('m') || '')))) } catch (e) { return null } })()
    const st = shared || saved || {}
    if (st.rows) rows = st.rows.map(r => r.filter(c => cards[c.id])).filter(r => r.length)
    userIn.value = st.user || ''; themeSel.value = D.themes.includes(st.theme) ? st.theme : 'pixel'
    if (!rows.length) rows = PRESETS['Perfil completo (igual ao do dono)'].map(r => r.map(id => ({ id, items: cards[id].stack ? ['java', 'spring', 'python', 'javascript', 'typescript', 'react', 'docker', 'git', 'linux'] : undefined })))

    const persist = () => store.set('ghstats-lab', JSON.stringify({ rows, user: userIn.value, theme: themeSel.value }))
    const newCell = id => ({ id, items: cards[id].stack ? ['java', 'python', 'javascript', 'react', 'docker', 'git'] : undefined })
    const opts = () => { const u = userIn.value.trim(); return { user: userOk(u) ? u : '', theme: themeSel.value, demo: !userOk(u) } }

    function addCard(id, rowIndex, side) {
      if (!cards[id]) return
      const c = newCell(id)
      if (rowIndex != null && rows[rowIndex] && rows[rowIndex].length < 2 && !cards[id].stack && !rows[rowIndex].some(x => cards[x.id].stack)) rows[rowIndex].push(c)
      else rows.push([c])
      render()
    }
    // biblioteca
    const lib = $('#libList')
    function drawLib(q = '') {
      q = q.trim().toLowerCase(); lib.textContent = ''
      const groups = {}; D.cards.filter(c => !q || (c.name + ' ' + c.group + ' ' + c.api).toLowerCase().includes(q)).forEach(c => (groups[c.group] = groups[c.group] || []).push(c))
      Object.entries(groups).forEach(([g, list]) => { lib.append(el('h4', {}, g)); list.forEach(c => lib.append(el('div', { class: 'item', draggable: 'true', ondragstart: e => { e.dataTransfer.setData('text/plain', c.id); e.dataTransfer.effectAllowed = 'copy' } }, el('span', {}, c.name, c.info ? el('small', {}, c.info) : ''), el('button', { type: 'button', 'aria-label': 'Adicionar ' + c.name, onclick: () => addCard(c.id) }, 'Adicionar')))) })
      if (q) { const ics = filterIcons(q).slice(0, 8); if (ics.length) { lib.append(el('h4', {}, 'Ícones (vão para o Tech Stack)')); ics.forEach(ic => lib.append(el('div', { class: 'item' }, el('span', {}, ic.n, el('small', {}, ic.k)), el('button', { type: 'button', 'aria-label': 'Adicionar ' + ic.n + ' ao Tech Stack', onclick: () => addIconToStack(ic.k) }, '+')))) } }
      if (!lib.children.length) lib.append(el('p', { class: 'hint' }, 'Nada encontrado.'))
    }
    function addIconToStack(k) {
      let cell = null; rows.forEach(r => r.forEach(c => { if (cards[c.id].stack) cell = c }))
      if (!cell) { cell = newCell('stack-marquee'); cell.items = []; rows.push([cell]) }
      if (!cell.items.includes(k)) cell.items.push(k); render()
    }
    $('#libSearch').addEventListener('input', e => drawLib(e.target.value)); drawLib()

    // montagem
    const rowsEl = $('#rows')
    rowsEl.addEventListener('dragover', e => { e.preventDefault() })
    rowsEl.addEventListener('drop', e => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (cards[id]) { addCard(id) } })
    function render() {
      const o = opts(); rowsEl.textContent = ''
      $('#empty').style.display = rows.length ? 'none' : ''
      $('#blockCount').textContent = rows.reduce((n, r) => n + r.length, 0)
      $('#userHint').textContent = o.user ? 'Prévia com os dados de @' + o.user + '. Se o GitHub limitar a consulta, o card mostra um aviso.' : 'Sem usuário válido, a prévia usa dados de exemplo.'
      rows.forEach((row, ri) => {
        const li = el('li', { class: 'row', 'aria-label': 'Linha ' + (ri + 1) })
        li.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); li.classList.add('over') })
        li.addEventListener('dragleave', () => li.classList.remove('over'))
        li.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); li.classList.remove('over'); addCard(e.dataTransfer.getData('text/plain'), ri) })
        const tools = el('div', { class: 'rowtools' }, el('b', {}, 'Linha ' + (ri + 1)), el('span', { class: 'grow' }),
          el('button', { type: 'button', 'aria-label': 'Subir linha', disabled: ri === 0 ? '' : null, onclick: () => { [rows[ri - 1], rows[ri]] = [rows[ri], rows[ri - 1]]; render() } }, '↑'),
          el('button', { type: 'button', 'aria-label': 'Descer linha', onclick: () => { if (ri < rows.length - 1) { [rows[ri + 1], rows[ri]] = [rows[ri], rows[ri + 1]]; render() } } }, '↓'))
        if (row.length === 2) tools.append(el('button', { type: 'button', onclick: () => { rows.splice(ri + 1, 0, [row.pop()]); render() } }, 'Separar'))
        else if (!cards[row[0].id].stack && rows[ri + 1] && rows[ri + 1].length === 1 && !cards[rows[ri + 1][0].id].stack) tools.append(el('button', { type: 'button', onclick: () => { row.push(rows[ri + 1][0]); rows.splice(ri + 1, 1); render() } }, 'Juntar com a de baixo'))
        li.append(tools)
        const cells = el('div', { class: 'cells' })
        row.forEach(cell => {
          const c = cards[cell.id]
          const img = el('img', { src: url(cell, o), alt: c.name, loading: 'lazy', width: c.w, height: c.h })
          img.addEventListener('error', () => { img.replaceWith(el('p', { class: 'hint bad' }, 'Não deu para carregar este card agora (limite do GitHub?). Tente de novo ou use o modo de exemplo.')) })
          const box = el('div', { class: 'cell' }, el('h4', {}, c.name, el('button', { type: 'button', 'aria-label': 'Remover ' + c.name, onclick: () => { row.splice(row.indexOf(cell), 1); if (!row.length) rows.splice(ri, 1); render() } }, '✕')), img)
          if (c.stack) box.append(stackEditor(cell))
          cells.append(box)
        })
        li.append(cells); rowsEl.append(li)
      })
      persist(); code()
    }
    function stackEditor(cell) {
      const chips = el('div', { class: 'chips' }, (cell.items || []).map((k, i) => el('span', { class: 'chip' }, (iconByKey[k] || { n: k }).n, el('button', { type: 'button', 'aria-label': 'Remover ' + k, onclick: () => { cell.items.splice(i, 1); render() } }, '✕'))))
      const inp = el('input', { type: 'text', placeholder: 'Adicionar tecnologia: python, react…', 'aria-label': 'Adicionar tecnologia', autocomplete: 'off' })
      const ul = el('ul', { role: 'listbox', hidden: '' })
      const add = k => { if (!cell.items.includes(k)) cell.items.push(k); render() }
      inp.addEventListener('input', () => { const r = inp.value.trim() ? filterIcons(inp.value).slice(0, 8) : []; ul.textContent = ''; r.forEach(ic => ul.append(el('li', { role: 'option', onmousedown: e => { e.preventDefault(); add(ic.k) } }, ic.n + ' · ' + ic.k))); ul.hidden = !r.length })
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const r = filterIcons(inp.value)[0]; if (r) add(r.k) } })
      inp.addEventListener('blur', () => setTimeout(() => ul.hidden = true, 150))
      const nfo = el('p', { class: 'hint' }, (cell.items || []).length + ' tecnologias. ' + ((cell.items || []).length > 40 ? 'Muitas para a grade: prefira o carrossel.' : ''))
      return el('div', { class: 'opts' }, chips, el('div', { class: 'suggest' }, inp, ul), nfo)
    }

    // código
    const alt = c => cards[c.id].name
    function code() {
      const o = { ...opts(), abs: true }; if (!o.user) o.user = 'SEU_USUARIO'; o.demo = false
      const img = (c, w) => {
        const main = url(c, o)
        if (light && o.theme !== 'papel') { const lu = url(c, { ...o, theme: 'papel' }); return `<picture>\n    <source media="(prefers-color-scheme: light)" srcset="${lu}">\n    <img src="${main}" width="${w}" alt="${alt(c)}" />\n  </picture>` }
        return `<img src="${main}" width="${w}" alt="${alt(c)}" />`
      }
      let out
      if (fmt === 'html') out = rows.map(r => `<p align="center">\n  ${r.map(c => img(c, r.length === 2 ? '49%' : '100%')).join('\n  ')}\n</p>`).join('\n\n')
      else out = rows.map(r => r.map(c => `![${alt(c)}](${url(c, o)})`).join(' ')).join('\n\n')
      $('#code').value = out || '<!-- monte algo na aba Montagem -->'
    }
    document.querySelectorAll('[data-fmt]').forEach(b => b.addEventListener('click', () => { fmt = b.dataset.fmt; document.querySelectorAll('[data-fmt]').forEach(x => x.setAttribute('aria-checked', x === b)); code() }))
    const lt = el('label', { class: 'hint' }, el('input', { type: 'checkbox', onchange: e => { light = e.target.checked; code() } }), ' Trocar para o tema Papel quando o leitor usar o GitHub claro')
    $('#copy').parentElement.before(lt)
    const say = (m, c) => { const e = $('#copyMsg'); e.textContent = m; e.className = 'hint ' + (c || '') }
    $('#copy').addEventListener('click', () => { const t = $('#code'); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => say('Copiado! Cole no README.md.'), () => { t.select(); say('Selecione e copie com Ctrl+C.', 'warn') }) })
    $('#share').addEventListener('click', () => { const m = btoa(unescape(encodeURIComponent(JSON.stringify({ rows, user: userIn.value, theme: themeSel.value })))); const l = location.origin + location.pathname + '?m=' + m + '#lab'; (navigator.clipboard ? navigator.clipboard.writeText(l) : Promise.reject()).then(() => say('Link copiado.'), () => say(l, 'warn')) })
    presetSel.addEventListener('change', () => { const p = PRESETS[presetSel.value]; if (!p) return; rows = p.map(r => r.map(id => ({ ...newCell(id), items: cards[id].stack ? ['java', 'spring', 'python', 'javascript', 'typescript', 'react', 'docker', 'git', 'linux'] : undefined }))); presetSel.value = ''; render() })
    let t; userIn.addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 700); const u = userIn.value.trim(); $('#userHint').className = 'hint' + (u && !userOk(u) ? ' bad' : '') })
    themeSel.addEventListener('change', render)

    // abas no celular
    const panes = { lib: $('#pane-lib'), canvas: $('#pane-canvas'), code: $('#pane-code') }
    const show = k => { Object.entries(panes).forEach(([n, p]) => p.classList.toggle('on', n === k)); document.querySelectorAll('.labtabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.pane === k)) }
    document.querySelectorAll('.labtabs button').forEach(b => b.addEventListener('click', () => show(b.dataset.pane)))
    show('canvas'); render()
  }
})()
