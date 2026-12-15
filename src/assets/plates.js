const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const players=new Map()
function track(node){
  const [kind,...values]=node.dataset.track.split(' ')
  const keys=values.map(Number)
  let previous
  return t=>{
    let i=0
    while(i+2<keys.length&&keys[i+2]<=t)i+=2
    let value=keys[i+1]
    if(i+2<keys.length&&t>keys[i]){
      const f=(t-keys[i])/(keys[i+2]-keys[i])
      value+=(keys[i+3]-value)*f
    }
    if(previous===value)return
    previous=value
    if(kind==='opacity')node.setAttribute('opacity',value)
    else node.setAttribute('transform',kind==='angle'?`rotate(${value})`:
      kind==='x'?`translate(${value} 0)`:`translate(0 ${value})`)
  }
}
function setup(figure){
  const duration=Number(figure.dataset.seconds)*1000
  const tracks=Array.from(figure.querySelectorAll('[data-track]'),track)
  let elapsed=0,visible=false,frame=0,last
  function tick(now){
    if(last!==undefined)elapsed=(elapsed+Math.min(120,now-last))%duration
    last=now
    tracks.forEach(draw=>draw(100*elapsed/duration))
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=undefined
    if(reduce.matches)tracks.forEach(draw=>draw(100))
    else if(visible&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  return {
    visibility(showing){visible=showing;sync()},
    sync
  }
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)players.get(entry.target).visibility(entry.isIntersecting)
})
function syncAll(){
  for(const player of players.values())player.sync()
}
document.addEventListener('visibilitychange',syncAll)
reduce.addEventListener('change',syncAll)
for(const figure of document.querySelectorAll('.plate')){
  const drawing=figure.querySelector('.engraving')
  players.set(drawing,setup(figure))
  observer.observe(drawing)
}
