// Each light source is placed in the original painting's own coordinates.
// Planes for the rays and suspended dust stay registered through cover crops.
const studies = {
  babel:       {ratio:1.367, source:[.14,.03], type:'sky', tint:'255,247,218'},
  moneylender: {ratio:1.062, source:[.64,.52], type:'gold', tint:'255,202,116'},
  lucerne:     {ratio:1.678, source:[.61,.05], type:'sky', tint:'248,250,210'},
  nightwatch:  {ratio:1.229, source:[.38,.44], type:'fire', tint:'255,188,93'},
  moon:        {ratio:1.248, source:[.493,.491], type:'moon', tint:'255,181,113'},
  geographer:  {ratio:.892, source:[.08,.28], type:'window', tint:'255,226,166'},
  ambassadors: {ratio:1.422, source:[.5,.47], type:'gold', tint:'252,212,129'},
  syndics:     {ratio:1.48, source:[.22,.02], type:'window', tint:'255,205,140'},
  harvesters:  {ratio:1.373, source:[.15,.15], type:'field', tint:'255,216,134'},
  philosopher: {ratio:1.204, source:[.284,.473], type:'window', tint:'255,190,64'},
  wanderer:    {ratio:.781, source:[.37,.22], type:'fog', tint:'223,240,251'}
}
const TAU=Math.PI*2
function variation(i){return Math.sin(i*237.132)*1163.1-Math.floor(Math.sin(i*237.132)*1163.1)}
const dust=Array.from({length:120},(_,i)=>[variation(i),variation(i+138),variation(i+353)])
function bloom(ctx,x,y,w,h,tint,intensity){
  ctx.save()
  ctx.translate(x,y);ctx.scale(w,h)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,`rgba(${tint},${intensity})`)
  g.addColorStop(.44,`rgba(${tint},${intensity*.44})`)
  g.addColorStop(1,`rgba(${tint},0)`)
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
  ctx.restore()
}
function shaft(ctx,x,y,angle,w,tint,intensity){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(-w,0);ctx.lineTo(w,0);ctx.lineTo(6*w,1.1);ctx.lineTo(-6*w,1.1);ctx.closePath();ctx.clip()
  const g=ctx.createLinearGradient(0,0,0,1)
  g.addColorStop(0,`rgba(${tint},${intensity})`);g.addColorStop(1,`rgba(${tint},0)`)
  ctx.fillStyle=g;ctx.fillRect(-6*w,0,w*12,1)
  ctx.restore()
}
function animate(ctx,profile,t) {
  const {source:[x,y],tint,type}=profile
  const flicker=.6+.18*Math.cos(t*5.3)+.07*Math.sin(t*9.3)+.14*Math.sin(t*1.71)
  const breathing=.52+.48*Math.cos(t*1.14)
  ctx.globalCompositeOperation='lighter'
  if(type==='window'){
    const angle=-.63
    for(let n=-3;n<=3;n++){
      shaft(ctx,x,y,angle+n*.114+.055*Math.cos(t*.4+n),.014,tint,.046+.052*(1+Math.cos(t*.8+n)))
    }
    bloom(ctx,x,y,.24,.32,tint,.14+.23*breathing)
  }
  if(type==='fire'){
    bloom(ctx,x,y,.34,.4,tint,.24*flicker)
    bloom(ctx,.56,.64,.31,.34,tint,.17*(1-flicker*.88))
  }
  if(type==='gold'){
    const spots=profile===studies.moneylender?[[.64,.53],[.32,.78],[.3,.67],[.5,.86],[.43,.77]]:[[.57,.36],[.45,.32],[.28,.73],[.38,.59],[.67,.31]]
    spots.forEach(([x,y],i)=>{
      const glow=Math.pow(Math.max(0,Math.cos(t*1.37+i*2.1)),6)
      bloom(ctx,x,y,.04,.043,tint,glow*.4)
      bloom(ctx,x,y,.063,.002,tint,glow*.55)
      bloom(ctx,x,y,.002,.058,tint,glow*.39)
    })
    shaft(ctx,.24,0,-.4+.34*Math.sin(t*.39),.08,tint,.13)
  }
  if(type==='sky'||type==='field'||type==='fog'||type==='moon'){
    const moon=type==='moon',fog=type==='fog'
    bloom(ctx,x,y,.28,.26,tint,(moon ? .21 : .09)*(.4+breathing))
    for(let n=0;n<25;n++) {
      const vx=(variation(130+n)*1.65+t*(.022+.007*Math.cos(n)))%1.65-.325
      const vy=(fog ? .43 : moon ? .54 : .13)+.08*Math.sin(n*33)+.024*Math.sin(t*.67+n)
      const fade=fog?Math.max(0,Math.min(1,(Math.abs(vx-.505)-.06)*14)):1
      bloom(ctx,vx,vy,.13+.12*variation(n),.026+.043*variation(n+145),tint,fog ? .16*fade : moon ? .036 : .064)
    }
    if(type==='sky'||type==='field'){
      // Moving band of scattered light on the hills.
      bloom(ctx,.5+.39*Math.sin(t*.4),.48,.26,.17,tint,.16)
      ctx.fillStyle='#362c20'
      ctx.globalCompositeOperation='source-over'
      for(let i=0;i<8;i++){
        const xx=(t*.043+i*.015+.25)%1.3-.12,yy=.18+.03*Math.sin(i*17)+.024*Math.cos(t+i)
        const flap=.006*Math.sin(5*t+i*1.7)
        ctx.beginPath();ctx.moveTo(xx-.009,yy-flap)
        ctx.quadraticCurveTo(xx-.006,yy-.004,xx,yy+.001)
        ctx.quadraticCurveTo(xx+.003,yy-.005,xx+.009,yy-flap)
        ctx.lineTo(xx,yy+.003);ctx.fill()
      }
    }
  }
  ctx.globalCompositeOperation='lighter'
  for(const [a,b,c] of dust){
    const xx=a+.027*Math.sin(t*.79+c*22), yy=(b+2-(t*(.018+c*.024))%1)%1
    const pulse=(.5+.5*Math.cos(c*18+t*1.5))*.65
    ctx.fillStyle=`rgba(${tint},${pulse})`
    ctx.beginPath();ctx.arc(xx,yy,.0007+.0018*c,0,TAU);ctx.fill()
  }
  ctx.globalCompositeOperation='source-over'
}

const active=new Map()
let raf=0,clock=0,last=0
function draw(now) {
  raf=0
  if(!active.size||document.hidden||document.body.classList.contains('stop-motion'))return
  if(now-last>=40) {
    clock+=Math.min(100,now-last)*.001;last=now
    for(const [el,{canvas,ctx,px,py}] of active){
      const profile=studies[el.dataset.paint]
      const w=el.clientWidth,h=el.clientHeight
      if(!w||!h)continue
      const scale=Math.min(1.35,1200/w)
      if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
        canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
      }
      ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
      const iw=Math.max(canvas.width,canvas.height*profile.ratio),ih=iw/profile.ratio
      ctx.setTransform(iw,0,0,ih,(canvas.width-iw)*px,(canvas.height-ih)*py)
      animate(ctx,profile,clock)
    }
  }
  start()
}
function start(){
  if(!raf&&active.size&&!document.hidden)raf=requestAnimationFrame(draw)
}
function attach(el){
  if(active.has(el))return
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  canvas.style.cssText='display:block;width:100%;height:100%;pointer-events:none'
  const {backgroundPositionX,backgroundPositionY}=getComputedStyle(el)
  el.append(canvas)
  active.set(el,{canvas,ctx:canvas.getContext('2d'),px:parseFloat(backgroundPositionX)/100,py:parseFloat(backgroundPositionY)/100})
  start()
}
function detach(el){
  active.get(el)?.canvas.remove();active.delete(el)
}
export function animatePaintings(){
  const paintings=[...document.querySelectorAll('.art[data-paint]')]
  const watch=new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?attach(e.target):detach(e.target)))
  paintings.forEach(el=>{if(studies[el.dataset.paint])watch.observe(el)})
  addEventListener('valley-state',start)
  document.addEventListener('visibilitychange',start)
}
