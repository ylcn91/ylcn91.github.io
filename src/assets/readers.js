// One request supplies the archive, article and any related links.
const nodes = document.querySelectorAll('[data-readers]')
const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const url = local ? '/api/readers' : document.currentScript?.dataset.api
const prose = document.querySelector('article .prose')
const article = document.querySelector('.lead [data-readers]')?.dataset.readers
const format = new Intl.NumberFormat('en')
const explanation = 'Estimated unique browsers with 30 seconds of reading time and at least 20% of the article reached.'
function display(counts){
  for(const el of nodes){
    const count=counts[el.dataset.readers]
    if(!Number.isSafeInteger(count)||count<0)continue
    if(!count && (el.hasAttribute('data-compact')||el.dataset.readers==='/'))continue
    const total=el.dataset.readers==='/'
    const label=format.format(count)+(count===1?' reader':' readers')
    el.textContent=total ? label+' across all posts' : label
    el.title=explanation
    el.hidden=false
  }
}
async function request(body){
  const opts={credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)}
  if(body)Object.assign(opts,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true})
  const response=await fetch(url,opts)
  if(!response.ok)throw new Error('Reader service unavailable')
  return response.json()
}

async function scopedKey(seed,scope){
  const data=new TextEncoder().encode(seed+'|'+scope)
  const key=await crypto.subtle.digest('SHA-256',data)
  return Array.from(new Uint8Array(key),b=>b.toString(16).padStart(2,'0')).join('')
}

function measure(){
  if(!window.crypto?.subtle||!crypto.randomUUID||navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return
  const marker='read:v1:'+article
  try {if(localStorage.getItem(marker))return} catch {return}
  async function record(){
    if(localStorage.getItem(marker))return
    let seed=localStorage.getItem('reading-key:v1')
    if(!seed){
      seed=crypto.randomUUID()
      localStorage.setItem('reading-key:v1',seed)
    }
    // The random browser key itself stays on the device.
    const counts=await request({
      path:article,
      article:await scopedKey(seed,article),
      blog:await scopedKey(seed,'/')
    })
    display(counts)
    if(Number.isSafeInteger(counts[article]))localStorage.setItem(marker,'1')
  }
  let elapsed=0,last=0,furthest=0
  const tick=()=>{
    if(document.hidden||!document.hasFocus()){
      last=0
      return
    }
    const box=prose.getBoundingClientRect()
    const h=innerHeight
    if(box.top>h-80||box.bottom<80){
      last=0
      return
    }
    const now=performance.now()
    if(last)elapsed+=Math.min(now-last,1100)
    last=now
    furthest=Math.max(furthest,(h-box.top)/box.height)
    if(elapsed>=30000 && furthest>=.2){
      clearInterval(timer)
      const send=navigator.locks?navigator.locks.request('reader-counter',record):record()
      send.catch(()=>{}) // Retry on the next qualifying visit. Duplicate keys are safe.
    }
  }
  const timer=setInterval(tick,1000)
  tick()
}

if(url && nodes.length){
  request().then(display).catch(()=>{}) // Never invent a count on a static or offline page.
  if(article && prose)measure()
}
