// All positions are in each illustration's original coordinate space.
// Keep the image (including all text) intact below the moving artwork.
const tau=Math.PI*2
const amber='#bc5128',pine='#275c50',cream='#fff9d6'
const bound=x=>Math.max(0,Math.min(1,x))
const ease=x=>x*x*(3-2*x)
const pulse=(v,start,end,edge=.18)=>bound(Math.min(v-start,end-v)/edge)

function dot(ctx,x,y,r,color){
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.arc(x,y,r,0,tau)
  ctx.fill()
}
function halo(ctx,x,y,r,alpha){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba(255,249,194,'+alpha+')')
  g.addColorStop(1,'rgba(255,199,95,0)')
  dot(ctx,x,y,r,g)
}
function line(ctx,path,color,width){
  ctx.strokeStyle=color
  ctx.lineWidth=width
  ctx.stroke(path)
}
function typing(ctx,x,y,t,r){
  for(let j=0;j<3;j++){
    const beat=Math.sin(t*8-j*1.12)
    dot(ctx,x+(j-1)*3.15*r,y-beat*r*.55,r,pine)
  }
}

// Sample curves once, including the curved return along the bottom of the building.
function route(d){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d',d)
  const length=path.getTotalLength()
  const points=Array.from({length:501},(_,i)=>path.getPointAtLength(length*i/500))
  const track=new Path2D(d)
  return (ctx,u,color,r,tail=0.07,trace=false)=>{
    const end=bound(u)*500,index=Math.min(499,Math.floor(end))
    const a=points[index],b=points[index+1]
    const x=a.x+(b.x-a.x)*(end-index),y=a.y+(b.y-a.y)*(end-index)
    ctx.save()
    ctx.globalAlpha*=pulse(u,0,1,.035)
    if(trace)line(ctx,track,color+'55',2.2)
    const steps=Math.ceil(tail*500)
    for(let j=steps;j>0;j-=2){
      const point=points[Math.max(0,index-j)]
      const f=1-j/steps
      dot(ctx,point.x,point.y,r*.66*f,color+'50')
    }
    halo(ctx,x,y,r*4,.86)
    dot(ctx,x,y,r,color)
    dot(ctx,x,y,r*.58,cream)
    ctx.restore()
  }
}

function conversations(){
  const bubbles=[[498,98],[562,141],[684,229],[679,397],[642,548],[573,634],
    [494,659],[340,633],[256,543],[218,396],[217,229],[334,142]]
  const paths=bubbles.map(([x,y])=>{
    const dx=x-450,dy=y-450,len=Math.hypot(dx,dy)
    const point=d=>[450+dx*d/len,450+dy*d/len]
    return route('M'+point(len-26)+' Q'+(450+dx*.49-dy*.09)+','+(450+dy*.49+dx*.09)+' '+point(58))
  })
  return (ctx,t)=>{
    const period=2.9
    const q=t/period
    for(let n=0;n<2;n++){
      const k=Math.floor(q+n*.45),i=(k*5+n*3)%12
      const f=(q+n*.45)%1
      ctx.save()
      ctx.globalAlpha=pulse(f,0,.97,.09)
      typing(ctx,...bubbles[i],t,3.8)
      if(f>.18&&f<.91){
        const u=(f-.18)/.73
        const trip=u<.51?u/.51:(1-u)/.49
        paths[i](ctx,trip,u<.51?amber:pine,7,.22,true)
      }
      ctx.restore()
    }
    const beat=1+Math.sin(t*2.14)*.055
    halo(ctx,450,450,129*beat,.7)
    // Project the edges of two rotating rings at different depths.
    const rings=[-1,1].map(side=>Array.from({length:5},(_,i)=>{
      const a=t*.43+i*tau/5+(side===1?Math.PI/5:0)
      const z=43*Math.sin(a),scale=290/(290-z)
      return [450+scale*52*Math.cos(a),450+(side*33+z*.42)*scale]
    }))
    for(let i=0;i<5;i++){
      for(let side=0;side<2;side++){
        const [x,y]=rings[side][i]
        const v=rings[side][(i+1)%5],w=rings[1-side][(i+side)%5]
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(...v);ctx.lineTo(...w);ctx.closePath()
        ctx.fillStyle=side?'#f0af5632':'#fffbed6e'
        ctx.fill();ctx.strokeStyle='#fffef3ba';ctx.lineWidth=1.6;ctx.stroke()
      }
    }
  }
}

function rooms(){
  const flow=route('M389 208 C470 222 470 254 617 216 S810 207 704 323 Q611 430 471 377 Q375 330 220 413 C79 494 341 572 419 567 S616 510 664 510 C805 510 761 714 610 742 C504 770 462 678 340 693 S239 616 162 588')
  return (ctx,t)=>{
    const progress=(t%13)/13
    // Brickwork stays in front of the moving light.
    ctx.save()
    ctx.beginPath()
    for(let row=0;row<4;row++)for(let col=row===0?1:0;col<3;col++){
      const left=[80,307,602][col],top=[103,280,454,629][row]
      ctx.rect(left,top,[218,287,218][col],[167,166,165,158][row])
    }
    ctx.clip()
    flow(ctx,progress,'#f6a936',10,.045)
    flow(ctx,(progress+.50)%1,'#ffca6b',8,.034)
    ctx.restore()
  }
}

function gear(ctx,x,y,r,angle,paint){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(angle)
  const outline=new Path2D()
  for(let i=0;i<8;i++)for(const [phase,height] of [[-.5,.8],[-.22,.8],[-.16,1],[.16,1],[.22,.8],[.5,.8]]){
    const a=(i+phase)*tau/8
    outline.lineTo(Math.cos(a)*r*height,Math.sin(a)*r*height)
  }
  outline.closePath()
  outline.moveTo(.402*r,0);outline.arc(0,0,r*.402,0,tau)
  ctx.fillStyle=paint;ctx.fill(outline,'evenodd')
  line(ctx,outline,'#473c30',1.25)
  ctx.restore()
}

function relay(){
  const inPath=route('M32 191 C182 321 215 78 337 189 S477 115 542 136')
  const outPath=route('M592 191 C657 192 646 129 717 129')
  const mark=new Path2D('M744 124L761 141L807 90')
  return (ctx,t)=>{
    const time=t%7
    ctx.save()
    ctx.globalAlpha=pulse(time,0,2.5,.35)
    typing(ctx,145,149,t,6)
    ctx.restore()
    inPath(ctx,time/3.6,amber,6)
    ctx.fillStyle='#314230'
    for(let i=0;i<3;i++){
      const size=bound((time-1.84-i*.18)*3)
      ctx.fillRect(318,146+i*10,[42,56,39][i]*size,2.5)
    }
    // Replace the static cogs locally. The new teeth mesh in opposite directions.
    dot(ctx,527,196,46,'#f4e6c5')
    dot(ctx,592,139,39,'#f4e6c5')
    const angle=ease(bound((time-2.94)/2.2))*Math.PI
    gear(ctx,527,196,47.5,angle,'#d38b69')
    gear(ctx,592,139,47.5,-angle+.53,'#393733')
    outPath(ctx,(time-4.25)/1.34,pine,6,.17)
    ctx.save()
    ctx.globalAlpha=pulse(time,5.38,7,.36)
    halo(ctx,771,128,65,.45)
    ctx.setLineDash([105,108]);ctx.lineDashOffset=105*(1-bound((time-5.4)/.62))
    line(ctx,mark,pine,10)
    ctx.restore()
  }
}
function grants(){
  const lens=new Path2D('M180 55.132 A105 105 0 0 1 180 244.868 A105 105 0 0 1 180 55.132Z')
  return (ctx,t)=>{
    const s=t%7
    for(const [i,x] of [135,225].entries()){
      const clock=s-1.3*i
      ctx.save()
      ctx.globalAlpha=pulse(clock,0,4,.42)
      ctx.beginPath()
      ctx.arc(x,150,105,-Math.PI/2,-Math.PI/2+tau*ease(bound(clock/1.4)))
      ctx.lineWidth=3;ctx.strokeStyle=i?amber:pine;ctx.stroke()
      ctx.restore()
    }
    ctx.save()
    ctx.globalAlpha=pulse(s,2.68,6.9,.7)
    ctx.fillStyle='#ffcc5040';ctx.fill(lens)
    line(ctx,lens,'#946322',2)
    for(const [i,y] of [106,209].entries()){
      const u=bound((s-3.1-i*.48)*2)
      dot(ctx,180,y,8*u,pine)
      if(u>.5)line(ctx,new Path2D('M176 '+y+'l3 3 5 -6'),cream,1.9)
    }
    ctx.restore()
  }
}

function architecture(){
  const sources=[70,180,290].map(x=>route('M'+x+' 88V112'))
  const shared=[route('M180 260V284'),route('M180 357V380')]
  const branches=[95,265].map(x=>route('M180 458V476H'+x+'V494'))
  const chain=[542,602,658,714,770,826].map(y=>route('M265 '+y+'v16'))
  const closed=route('M95 542V560')
  function box(ctx,coords,alpha,color){
    if(!alpha)return
    ctx.save();ctx.globalAlpha=alpha
    const rect=new Path2D()
    rect.roundRect(...coords,10)
    ctx.fillStyle=color+'10';ctx.fill(rect)
    line(ctx,rect,color,2.8);ctx.restore()
  }
  return (ctx,t)=>{
    const s=t%12
    const input=Math.floor(t/12)%3
    box(ctx,[20+110*input,36,100,52],pulse(s,0,1.35),amber)
    sources[input](ctx,(s-.55)/.6,amber,3.6)
    for(const [i,coords] of [[20,114,320,146],[20,286,320,70],[20,382,320,76]].entries()){
      const start=1+i*1.2
      box(ctx,coords,pulse(s,start,start+1.4),amber)
      shared[i]?.(ctx,(s-start-.81)/.55,amber,3.6)
    }
    for(const [i,x] of [20,190].entries()){
      const color=i?amber:pine
      branches[i](ctx,(s-4.3)/1.0,color,3.8)
      box(ctx,[x,496,150,46],pulse(s,5.15,6.35),color)
    }
    closed(ctx,(s-5.75)/.4,pine,3.2)
    box(ctx,[20,562,150,104],pulse(s,6,8.78,.33),pine)
    for(const [i,arrow] of chain.entries()){
      const start=5.75+i*.86
      arrow(ctx,(s-start)/.4,amber,3.2)
      box(ctx,[190,562+i*56,150,i===5?56:40],pulse(s,start+.26,i===5?11.95:start+1.25),i===5?pine:amber)
    }
  }
}

const scenes={'hero.webp':conversations,'rooms.webp':rooms,'relay.webp':relay,
  'architecture.svg':architecture,'access.svg':grants}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const dialog=document.querySelector('dialog')

export function animateFigure(frame,image){
  const build=scenes[image.getAttribute('src').split('/').pop()]
  if(!build||!window.IntersectionObserver||!window.ResizeObserver)return
  const paint=build()
  const width=Number(image.getAttribute('width')),height=Number(image.getAttribute('height'))
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  if(!ctx||!ctx.roundRect||!width||!height)return
  canvas.setAttribute('aria-hidden','true')
  frame.append(canvas)
  const enlarged=Boolean(frame.closest('dialog'))
  let visible=false,request=0,previous=0,elapsed=0
  function running(){
    return visible && !document.hidden && !reduced.matches && dialog.open===enlarged && image.complete && image.naturalWidth>0
  }
  function activity(){
    canvas.hidden=reduced.matches
    if(running()){
      if(!request)request=requestAnimationFrame(render)
    }else{
      cancelAnimationFrame(request)
      previous=request=0
    }
  }
  function render(time){
    request=0
    if(!running()){activity();return}
    if(!previous||time-previous>=1000/30-1){
      if(previous)elapsed+=Math.min((time-previous)/1000,.1)
      previous=time
      ctx.clearRect(0,0,width,height)
      ctx.lineCap=ctx.lineJoin='round'
      paint(ctx,elapsed)
    }
    request=requestAnimationFrame(render)
  }
  const resizer=new ResizeObserver(()=>{
    const w=Math.min(1800,Math.ceil(frame.clientWidth*Math.min(2,devicePixelRatio)))
    if(!w)return
    canvas.width=w
    canvas.height=Math.round(w*height/width)
    ctx.setTransform(w/width,0,0,canvas.height/height,0,0)
    activity()
  })
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    activity()
  })
  resizer.observe(frame)
  observer.observe(frame)
  // The enlarged copy is transient. Keep just the active copy painting.
  const events=new AbortController()
  const {signal}=events
  reduced.addEventListener('change',activity,{signal})
  document.addEventListener('visibilitychange',activity,{signal})
  image.addEventListener('load',activity,{signal})
  dialog.addEventListener('illustrationchange',activity,{signal})
  if(enlarged)dialog.addEventListener('close',()=>{
    cancelAnimationFrame(request)
    events.abort()
    resizer.disconnect()
    observer.disconnect()
  },{once:true})
}
