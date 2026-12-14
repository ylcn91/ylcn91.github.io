// Keep compressed miniatures on screen while the next picture decodes.
const paintings=document.querySelectorAll('[data-paint]')
function loadPainting(el){
  const image=new Image()
  image.alt=''
  image.className='master'
  image.decoding='async'
  image.style.objectPosition=getComputedStyle(el).backgroundPosition
  const target=el.clientWidth*Math.min(1.5,devicePixelRatio)
  const width=innerWidth<=680||target<=800?800:target<=1240?1240:1800
  image.onload=()=>image.classList.add('loaded')
  image.src='/alp/paint/'+el.dataset.paint+'-'+width+'.webp'
  el.prepend(image)
}
if ('IntersectionObserver' in window) {
  let observer
  function activate(margin){
    observer?.disconnect()
    observer = new IntersectionObserver(entries => {
      for(const {isIntersecting,target} of entries) {
        if(!isIntersecting)continue
        if(!target.querySelector('.master'))loadPainting(target)
        observer.unobserve(target)
      }
    },{rootMargin:margin+'px 0px'})
    paintings.forEach(el=>{if(!el.querySelector('.master'))observer.observe(el)})
  }
  activate(160)
  addEventListener('scroll',()=>activate(940),{passive:true,once:true})
} else paintings.forEach(loadPainting)
const preview = document.querySelector('#preview')
document.querySelector('.expand-window').onclick = () => {
  const snapshot = document.querySelector('[data-window]').cloneNode(true)
  snapshot.removeAttribute('data-window')
  snapshot.removeAttribute('data-fit')
  preview.querySelector('div').replaceChildren(snapshot)
  preview.showModal()
}
preview.querySelector('button').onclick = () => preview.close()
preview.onclick = e => { if (e.target === preview) preview.close() }
