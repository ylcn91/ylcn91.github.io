import {labModels} from './sabah-lab.js'
import * as T from 'three'
import {box,cyl,shape,group,label,display,cord,black,bone,teal,orange,batch} from './kit.js'
import {loadObject,decal,joint} from './object.js'
import {makeBase} from './devbox.js'
import {shade} from './memoirs.js'
import {build} from './illustrations.js'
import {alpEssays} from './alp-essays.js'

const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const v=(x,y,z)=>new T.Vector3(x,y,z)
const light=(color)=>new T.MeshBasicMaterial({color,toneMapped:false})
function sign(obj,caption,x,y,z,w,h){
 const read=display(obj,x,y,z,w,h)
 read([caption],'#153b35','#fff0c3')
 return read
}
async function devbox(root){
 const agents=await Promise.all(['review','qa','watch'].map(id=>loadObject(id)))
 const deck=makeBase()
 root.add(deck)
 shade(root,0,0,10.6,3.8)
 agents.forEach((bot,i)=>{
   bot.scale.multiplyScalar([3,2.69,3.33][i]/bot.userData.size.y)
   bot.position.set((i-1)*2.61,1.055,0)
   root.add(bot)
 })
 const tint=root.children.find(m=>m.isMesh)
 return {
  h:5.25,w:9.04,y:2.13,pitch:.23,yaw:-.24,
  pick(ray){
   return agents.findIndex(agent=>agent.visible&&ray.intersectObject(agent).length)
  },
  focus(n){
   deck.visible=tint.visible=n<0
   agents.forEach((bot,i)=>{
     bot.visible=n<0||i===n
     bot.position.set(n<0?(i-1)*2.61:0,n<0?1.055:0,0)
   })
   return n<0?{h:5.25,w:9.04,y:2.13}:{h:3.9,w:4.25,y:1.57}
  },
  states:['Review, test and monitor on one machine','Median time in Test fell from 8.2 to 2.2 hours'],
  motion(t,k){
    agents.forEach((bot,i)=>bot.rotation.y=[.27,.02,-.12][i]+k*[.52,.19,-.51][i]+.07*Math.sin(t*1.25+i))
  }
 }
}

// Print only the ink on the faceplate. Its centre sits right of the model
// origin because the push-to-talk switch extends past the left edge.
function handsetPrint(phone,text){
 const canvas=document.createElement('canvas')
 canvas.width=640;canvas.height=160
 const ctx=canvas.getContext('2d')
 ctx.font='bold 114px Arial, sans-serif'
 ctx.fillStyle='#fff1ce'
 ctx.textAlign='center'
 ctx.textBaseline='middle'
 ctx.fillText(text,320,85)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false})
 return decal(phone,.08,1.15,1.19,.2975,ink,12)
}

async function handsets(root){
 const phone=await loadObject('chat',1.67)
 const left=group(root,-1.25),right=group(root,1.25)
 // Sample the unrotated, local model before placing either radio.
 const names=['LazHuni','TemelReis'].map(name=>handsetPrint(phone,name))
 const lamp=document.createElement('canvas')
 lamp.width=lamp.height=64
 const ctx=lamp.getContext('2d'),glow=ctx.createRadialGradient(32,32,0,32,32,32)
 glow.addColorStop(0,'#ffffda')
 glow.addColorStop(.48,'#adffa7')
 glow.addColorStop(.62,'#74ff95aa')
 glow.addColorStop(1,'#74ff9500')
 ctx.fillStyle=glow;ctx.fillRect(0,0,64,64)
 const lit=new T.MeshBasicMaterial({map:new T.CanvasTexture(lamp),transparent:true,depthWrite:false,toneMapped:false})
 const led=decal(phone,.398,1.785,.178,.178,lit,6)
 const leds=[led,led.clone()]
 left.add(leds[0]);right.add(leds[1])
 left.add(phone,names[0]);right.add(phone.clone(),names[1])
 left.rotation.y=.23;right.rotation.y=-.23
 const waves=[0,1,2].map(i=>shape(root,new T.TorusGeometry(.26+i*.16,.024,8,36,1.52),light(0xc44313),0,3.55,0))
 for(const x of [-1.25,1.25])shade(root,x,0,2.9,1.81)
 return {
  h:5.45,w:6.2,y:2.32,yaw:0,pitch:.118,
  states:['LazHuni · Marketing','TemelReis · Customer service','No mention · Both agents stay quiet'],
  motion(t,k,i){
   leds.forEach((m,n)=>m.visible=n===i)
   waves.forEach((m,n)=>{
    m.visible=i!==2&&(reduce.matches||n<=Math.floor(t*3.3)%4)
    m.position.x=i===0?-.69:.69
    m.rotation.z=(i===0?0:Math.PI)-.76
   })
  }
 }
}

function screen(obj,root){
 const c=document.createElement('canvas');c.width=384;c.height=344
 const ctx=c.getContext('2d'),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map,toneMapped:false})
 const lcd=decal(obj,0,4.79,2.56,2.26,material,16)
 root.add(lcd)
 const names=['AlphaEvolve','Codex Cloud','Claude Code','AZR']
 const jobs=['Scheduling','Parallel PRs','CLI patches','Self-play']
 let prior=''
 return {states:names.map((name,i)=>name+' · '+jobs[i]),motion(t,k,i){
  const step=Math.floor(t*4)%12
  if(prior===i+'-'+step)return
  prior=i+'-'+step
  ctx.fillStyle='#b7c584';ctx.fillRect(0,0,384,344);ctx.fillStyle='#1e351f'
  ctx.font='bold 32px monospace';ctx.textAlign='center';ctx.fillText('0'+(i+1)+' / 04',192,53)
  ctx.font='bold 46px monospace';ctx.fillText(names[i],192,135,351)
  for(let j=0;j<12;j++){
    const d=14+9*((j*(i+1)+5)%7)
    ctx.fillRect(32+j*27,247-d,18,d)
  }
  ctx.fillStyle='#b7c584';ctx.fillRect(32+step*27,168,18,84)
  ctx.fillStyle='#1e351f';ctx.font='bold 36px monospace';ctx.fillText(jobs[i],192,309)
  map.needsUpdate=true
 }}
}

function detail(id,obj,root){
 if(id==='console')return screen(obj,root)
 if(id==='store'){
  const read=sign(root,'OPEN',-.01,2.315,1.035,1.43,.216)
  const queue=Array.from({length:6},(_,i)=>{
   const p=group(root,-.71+(i%3)*.53,.39+Math.floor(i/3)*.37,1.3)
   box(p,i%2?0xad713b:0xd3a268,0,0,0,.49,.343,.37,.019)
   box(p,bone,0,0,0,.082,.347,.378,.006)
   return p
  })
  return {states:['One operator · Orders automated','Six decisions waiting on one person'],motion(t,k,i){
   read([i?'ON HOLD':'OPEN'],'#16443a','#fff1ba')
   queue.forEach((m,j)=>m.scale.setScalar(Math.max(.001,Math.min(1,k*3.5-j*.5))))
  }}
 }
 if(id==='radar'){
  const dish=joint(obj,p=>p.y>1.647,v(0,1.646,-.28))
  root.add(dish)
  return {states:['December 2025 · Scanning','Claude Code','Codex','Gemini 3'],motion(t,k,i){
   dish.rotation.y=i?[0,-.98,-.3,.18][i]:-.46+.62*Math.sin(t*.79)
  }}
 }
 if(id==='debt'){
  // The cast housing and the flywheel share triangles. Leave that casting intact
  // and animate the driven gear on the front spindle.
  const wheel=group(obj.parent,-.075,1.24,.535)
  const brass=new T.MeshStandardMaterial({color:0xbc8746,roughness:.53,metalness:.62})
  const iron=new T.MeshStandardMaterial({color:0x42372b,roughness:.64,metalness:.58})
  cyl(wheel,iron,0,0,0,.326,.078,true)
  cyl(wheel,brass,0,0,.029,.28,.059,true)
  cyl(wheel,iron,0,0,.048,.233,.045,true)
  cyl(wheel,brass,0,0,.071,.146,.05,true)
  cyl(wheel,iron,0,0,.11,.077,.043,true)
  for(let j=0;j<26;j++){
   const a=j*Math.PI/13
   box(wheel,brass,.332*Math.sin(a),.332*Math.cos(a),.01,.052,.083,.097,.009).rotation.z=-a
   if(j%2===0)cyl(wheel,brass,.195*Math.cos(a),.195*Math.sin(a),.075,.015,.013,true)
  }
  batch(wheel)
  let phase=0
  return {states:['Fresh inputs · Steady throughput','Stale inputs · Model drift'],motion(t,k,i,dt){
   phase+=dt*(1.3*(1-k)+k*.21)
   wheel.rotation.z=phase+k*.09*Math.sin(t*22)
   obj.position.x=k*.012*Math.sin(t*21)
  }}
 }
 if(id==='office'){
  const roof=joint(obj,p=>p.y>2.31,v(0,0,0))
  const top=joint(obj,p=>p.y>1.14,v(0,0,0))
  const cap=roof.clone()
  top.add(cap)
  cap.visible=false
  root.add(roof,top)
  return {states:['Four floors · One reporting chain','Two floors · Two teams working in parallel'],motion(t,k){
    top.position.set(4.12*k,-1.13*k,0);roof.position.y=-1.17*k
    root.position.x=-2.06*k;cap.visible=k>.03
  },w2:9.24,lower:.56}
 }
 if(id==='relay'){
  const patch=group(root)
  const plug=light(0xffb347)
  const hubs=[-1.12,.25,1.34].map((x,i)=>{
    const y=[3.68,3.4,3.93][i]
    const point=cyl(root,light(0x472011),x,y,-.32,.081,.18,true)
    return {point,x,y}
  })
  const line=display(root,0,.91,.648,2.4,.414)
  let shown=-1
  const moving=shape(root,new T.SphereGeometry(.076,12,10),plug,0,0,0)
  return {states:['Finance room · Finance data available','Marketing room · Finance data blocked','Management office · Finance data available'],motion(t,k,i){
    if(shown!==i){
     shown=i
     if(patch.wire){patch.wire.geometry.dispose();patch.remove(patch.wire)}
     const {x,y}=hubs[i]
     patch.wire=cord(patch,orange,[[x,y,-.33],[x,y-.12,.19],[x*.85,2.56,.42],[.25,2.13,.64],[.08,1.78,.49]],.045)
     line([[ 'FINANCE','MARKETING','MANAGEMENT'][i]])
     hubs.forEach(({point},j)=>point.material.color.setHex(i===j?i===1?0xff562a:0xffd567:0x472011))
    }
    moving.position.copy(patch.wire.geometry.parameters.path.getPointAt(1-(t*.61)%1))
    moving.visible=i!==1
  }}
 }
 if(id==='enterprise'){
  const reels=[-.88,.89].map(x=>joint(obj,p=>p.z>1.04&&Math.hypot(p.x-x,p.y-4.85)<.838,v(x,4.85,1.19)))
  root.add(...reels)
  const read=display(root,0,1.024,1.32,2.5,.52)
  return {states:['Data · Retrieve records','Model · Interpret the request','Application · Return the answer'],motion(t,k,i){
   reels.forEach((g,j)=>g.rotation.z=t*(.82+i*.36)*(j?-1:1))
   read([['DATA','MODEL','APPLICATION'][i]])
  }}
 }
}

function handmade(id,root){
 const base=group(root),tick=build(base,id)
 batch(base);tick(0,0)
 const b=new T.Box3().setFromObject(base),s=b.getSize(new T.Vector3())
 shade(root,0,0,s.x*1.55,s.z*1.77)
 const descriptions={
  patch:['Five crossed connections','Plan → Implement → Review'],
  batch:['MCP fan-out · 48 s median','Script · 32 s median'],
  proof:['A plausible change','Check the boundary case'],
  test:['Red · The test fails','Green · The test passes','Refactor · Keep the test green']
 }
 return {w:Math.hypot(s.x,s.z)*1.09,h:s.y+s.z*.39+.32,y:s.y/2,pitch:.34,yaw:.33,
 states:descriptions[id],motion(t,k,i){tick(t,k,i)}}
}

export async function exhibit(id,root,host){
 let spec
 if(labModels[id])spec=await labModels[id](root)
 else if(alpEssays[id])spec=await alpEssays[id](root)
 else if(id==='devbox')spec=await devbox(root)
 else if(id==='chat')spec=await handsets(root)
 else if(['proof','batch','test','patch'].includes(id))spec=handmade(id,root)
 else{
   const obj=await loadObject(id)
   root.add(obj)
   const {y,z}=obj.userData.size
   shade(root,0,0,6.28,z*1.77)
   spec={y:y/2,h:y+z*.26+.51,w:Math.hypot(4,z)*1.1,yaw:id==='console'?.16:.32,pitch:id==='console'?.11:.21,...detail(id,obj,root)}
 }
 const label=host.querySelector('button[data-next]'),text=label.querySelector('span'),out=host.querySelector('.readout')
 let index=0,k=0,t=.2,focus=-1
 function describe(){
  if(focus>=0){
    text.textContent='Show all three'
    out.textContent=['Review · Pull requests','QA · Test results','Watch · Production alerts'][focus]
    return
  }
  text.textContent=spec.actions?.[index]??(index===spec.states.length-1?label.dataset.back:label.dataset.next)
  out.textContent=spec.states[index]
 }
 const {y,w}=spec
 return {...spec,
   reset(){index=0;describe()},
   tap:spec.pick?function(ray){
     const picked=spec.pick(ray)
     if(picked<0||focus>=0){this.action();return}
     focus=picked
     Object.assign(this,spec.focus(focus))
     describe()
   }:null,
   action(){
     if(focus>=0){
       focus=-1
       Object.assign(this,spec.focus(focus))
     }else index=(index+1)%spec.states.length
     describe()
   },
   tick(time,dt){
    if(!reduce.matches)t+=dt
    const target=Number(index>0)
    k=reduce.matches?target:T.MathUtils.lerp(k,target,1-Math.exp(-6*dt))
    if(spec.w2){this.w=T.MathUtils.lerp(w,spec.w2,k);this.y=y-k*spec.lower}
    const moving=spec.motion(t,k,index,reduce.matches?0:dt)
    return !reduce.matches&&(moving===true||['patch','proof','batch','test','devbox','chat','console','relay','debt','enterprise','radar'].includes(id)||Math.abs(k-target)>.002)
   }}
}

