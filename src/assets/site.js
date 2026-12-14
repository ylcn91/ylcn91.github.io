const search = document.querySelector('.search input')
if (search) {
  search.parentElement.hidden = false
  const rows = [...document.querySelectorAll('.archive .row')]
  function filter() {
    const query = search.value.trim().toLowerCase()
    let count = 0
    for (const row of rows) {
      row.hidden = !row.dataset.search.toLowerCase().includes(query)
      if (!row.hidden) count++
    }
    document.querySelectorAll('.archive section').forEach(group => group.hidden = !group.querySelector('.row:not([hidden])'))
    document.querySelector('#matches').textContent = !query ? '' : count ? count + (count === 1 ? ' essay' : ' essays') : 'No essays found. Try another title or topic.'
  }
  search.oninput = filter
  filter()
}

const toc = document.querySelector('aside details')
if (toc) {
  const mobile = matchMedia('(max-width:820px)')
  const sync = () => toc.open = !mobile.matches
  sync()
  mobile.addEventListener('change',sync)
  const links = [...toc.querySelectorAll('a')]
  const targets = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))))
  let last = -1, pending = false
  function mark() {
    pending = false
    const current = targets.findLastIndex(h => h.getBoundingClientRect().top <= 90)
    if (last === current) return
    links[last]?.removeAttribute('aria-current')
    const a = links[current]
    if (a) {
      a.setAttribute('aria-current','location')
      if (toc.open && !mobile.matches) {
        const nav = a.parentElement
        const y = a.getBoundingClientRect().top - nav.getBoundingClientRect().top
        if (y<0 || y + a.offsetHeight > nav.clientHeight) nav.scrollTop += y - 80
      }
    }
    last = current
  }
  mark()
  addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(mark)}},{passive:true})
  toc.addEventListener('click',e=>{if(mobile.matches && e.target.closest('a'))toc.open=false})
}
const dialog = document.querySelector('dialog')
if (dialog) {
  const artwork = 'img[src^="/assets/images/one-agent/"]'
  let motion
  function illustrate(img) {
    if (!img.matches(artwork)) return
    motion ??= import('./one-agent.js').catch(() => null)
    const frame=document.createElement('span')
    frame.className='illustration'
    frame.style.setProperty('--art-width', img.getAttribute('width')+'px')
    img.replaceWith(frame)
    frame.append(img)
    motion.then(module=>{ if(frame.isConnected)module?.animateFigure(frame,img) })
  }
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.addEventListener('close',()=>{
    dialog.querySelector('div').replaceChildren()
    dialog.dispatchEvent(new Event('illustrationchange'))
  })
  dialog.onclick = e => { if (e.target === dialog) dialog.close() }
  for (const img of document.querySelectorAll('.prose img')) {
    if (img.closest('a')) continue
    const button = document.createElement('button')
    button.className = 'zoom'
    button.setAttribute('aria-label','Enlarge image: ' + img.alt)
    img.replaceWith(button)
    button.append(img)
    illustrate(img)
    button.onclick = () => {
      const copy = img.cloneNode()
      copy.loading = 'eager'
      dialog.querySelector('div').replaceChildren(copy)
      illustrate(copy)
      dialog.showModal()
      dialog.dispatchEvent(new Event('illustrationchange'))
    }
  }
}
