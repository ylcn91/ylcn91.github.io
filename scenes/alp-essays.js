import * as T from 'three'
import {box,group,cyl,shape,sphere,cord,label,display,dial,batch,black,cream,bone,orange,teal,amber} from './kit.js'
import {decal,loadObject} from './object.js'
import {shade} from './memoirs.js'

const brass=new T.MeshStandardMaterial({color:0xbb8039,metalness:.78,roughness:.31})
const chrome=new T.MeshStandardMaterial({color:0xcfc9b6,metalness:.86,roughness:.27})
const light=color=>new T.MeshBasicMaterial({color,toneMapped:false})

async function players(root){
 const pc=await loadObject('basic')
 root.add(pc)
 shade(root,0,0,6.45,7.2)
 const screen=document.createElement('canvas')
 screen.width=640
 screen.height=456
 const ink=screen.getContext('2d'),map=new T.CanvasTexture(screen)
 map.colorSpace=T.SRGBColorSpace
 root.add(decal(pc,0,2.38,2.74,1.95,new T.MeshBasicMaterial({map,transparent:true,toneMapped:false}),24))
 const sticks=[-1,1].map((s,i)=>{
   const color=i?teal:orange
   const pad=group(root,s*1.65,0,3.37)
   pad.rotation.y=-s*.14
   shade(root,s*1.65,3.37,4.1,2.9)
   box(pad,black,0,.15,0,2.48,.25,1.63,.12)
   box(pad,bone,0,.34,0,2.46,.31,1.61,.12)
   box(pad,0x343538,0,.488,0,2.25,.052,1.38,.028)
   label(pad,.55,.52,-.395,.77,.25,'P'+(i+1),true)
   for(let j=0;j<3;j++)cyl(pad,black,-.48,.53+j*.07,0,.46-j*.085,.091)
   const stick=group(pad,-.48,.63,0)
   cyl(stick,chrome,0,.38,0,.082,.82)
   sphere(stick,color,0,.88,0,.31)
   for(const x of [.32,.83]){
     cyl(pad,black,x,.54,.19,.226,.07)
     cyl(pad,x>.6?cream:color,x,.61,.19,.18,.11)
   }
   cord(root,black,[[s*1.75,.25,2.66],[s*2.45,.095,2.24],[s*2.6,.12,1.33],[s*1.8,.24,.9]],.044)
   batch(pad)
   return stick
 })
 let last=''
 return {w:8.6,h:6.0,y:1.82,z:.91,pitch:.31,yaw:-.16,
  states:['One branch · Take turns','Two branches · Work at the same time'],
  motion(t,k,i){
    sticks.forEach((stick,n)=>stick.rotation.z=(i||n===0)?.21*Math.sin(t*3+n*2):0)
    const key=i+'-'+k.toFixed(2)+'-'+Math.floor(t*6)%6
    if(key===last)return true
    last=key
    ink.save()
    ink.beginPath()
    ink.roundRect(0,0,640,456,86)
    ink.clip()
    ink.fillStyle='#0d2523'
    ink.fillRect(0,0,640,456)
    ink.fillStyle='#fff1b8'
    ink.font='bold 54px monospace'
    ink.textAlign='center'
    ink.fillText(i?'MULTIPLAYER':'TAKE TURNS',320,105)
    for(let n=0;n<2;n++){
      const y=265+(n?1:-1)*74*k
      ink.strokeStyle=ink.fillStyle=n?'#72f7cb':'#ff9e58'
      ink.beginPath()
      ink.moveTo(93,265)
      ink.lineTo(193,y)
      ink.lineTo(541,y)
      ink.lineWidth=10
      ink.stroke()
      for(let j=0;j<6;j++){
        if(!i&&j%2!==n)continue
        ink.beginPath()
        ink.arc(93+j*89,j?y:265,Math.floor(t*3)%6===j?26:17,0,2*Math.PI)
        ink.fill()
      }
    }
    ink.fillStyle='#07171336'
    for(let y=0;y<456;y+=5)ink.fillRect(0,y,640,1.4)
    ink.restore()
    map.needsUpdate=true
    return true
  }}
}

async function queue(root){
 const bot=await loadObject('watch')
 bot.scale.multiplyScalar(3.85/bot.userData.size.y)
 bot.position.set(2.57,0,.2)
 root.add(bot)
 const rack=group(root,-1.04,0,0)
 shade(root,-1,0,7.5,3.7)
 shade(root,2.57,.2,3.8,3.2)
 for(const x of [-2,2])box(rack,black,x,.12,0,.62,.22,1.66,.09)
 box(rack,bone,0,1.78,0,4.96,3.23,1.67,.16)
 box(rack,0x293633,0,1.79,.84,4.66,2.94,.14,.07)
 for(const s of [-1,1]){
   for(let j=0;j<9;j++)box(rack,black,2.48*s,1.36+j*.18,0,.012,.072,1.05)
   for(const y of [.5,3.09])cyl(rack,chrome,2.15*s,y,.921,.06,.04,true)
 }
 const lights=[]
 for(let j=0;j<20;j++){
   const x=j%5*.82-1.64,y=2.87-Math.floor(j/5)*.51
   box(rack,black,x,y,.93,.75,.457,.09,.05)
   const lamp=light(0)
   lights.push(lamp)
   box(rack,lamp,x,y,.993,.64,.35,.077,.045)
 }
 const read=display(rack,0,.757,.941,2.61,.48)
 dial(rack,-1.82,.76,.94,.247)
 dial(rack,1.82,.76,.94,.247)
 batch(rack)
 return {w:8.6,h:4.81,y:1.87,pitch:.22,yaw:-.25,
  states:['2 admitted · 18 waiting for a slot','19 verified · Last check returned 503','20 verified · Integration can start'],
  actions:{1:'Retry last check'},
  motion(t,k,i){
   bot.rotation.y=-.39+Math.sin(t*1.65)*.11
   read([['02 / 20','HTTP 503','20 / 20'][i]])
   lights.forEach((m,n)=>{
    const live=i===0&&n<2,failed=i===1&&n===19
    m.color.setHex(live?0xffbd51:failed?0xff4521:i===0?0x48504b:0x68dcaa)
    if(live||failed)m.color.multiplyScalar(.87+.13*Math.cos(t*5+n))
   })
   return true
  }}
}

// Each pilot lamp represents one required abstention. The score includes
// the questions with answers as well, so its denominator changes by run.
async function brain(root){
 const sculpture=await loadObject('memory',3.56)
 sculpture.position.y=1.46
 root.add(sculpture)
 const bench=group(root)
 shade(root,0,0,9.1,5.15)
 const enamel=0x143e3a
 for(const s of [-1,1])for(const z of [-1,1]){
   cyl(bench,black,s*2.39,.13,z,.28,.23)
   cyl(bench,brass,s*2.39,.245,z,.27,.065)
 }
 box(bench,enamel,0,.83,0,6.12,1.22,2.86,.21)
 for(const y of [.34,1.31])box(bench,brass,0,y,0,6.135,.048,2.88,.024)
 box(bench,0x20332f,0,1.41,0,5.9,.10,2.66,.05)
 box(bench,brass,0,.816,1.433,5.62,.88,.085,.042)
 box(bench,0x201f1c,0,.816,1.48,5.51,.79,.055,.026)
 const score=display(bench,-1.69,.815,1.518,1.67,.525)
 const lights=[]
 for(let j=0;j<10;j++){
   const x=-.436+j*.304
   cyl(bench,brass,x,.83,1.54,.141,.087,true)
   cyl(bench,black,x,.83,1.59,.115,.032,true)
   const bulb=light(0x76ffb3)
   sphere(bench,bulb,x,.83,1.61,.096)
   lights.push(bulb)
 }
 for(const s of [-1,1]){
   for(const y of [.55,1.08])cyl(bench,chrome,s*2.61,y,1.51,.046,.044,true)
   for(let j=0;j<8;j++)box(bench,black,s*3.062,.83,(j-3.5)*.238,.012,.61,.09)
 }
 const wires=[]
 const glass=new T.MeshPhysicalMaterial({color:0xb6ebe8,roughness:.17,metalness:.3,transparent:true,opacity:.21,depthWrite:false})
 for(const s of [-1,1]){
   const x=s*2.43
   const socket=group(bench,x,1.46,.02)
   for(const [y,r,h,c] of [[.09,.39,.18,black],[.21,.33,.12,brass],[.318,.25,.139,black],[.79,.12,.96,0xb44818],[1.31,.243,.08,brass],[1.42,.145,.17,black]]){
     cyl(socket,c,0,y,0,r,h)
   }
   const filament=light(0xffad40)
   for(let n=0;n<7;n++)cyl(socket,filament,0,.42+n*.123,0,.168,.062)
   cyl(socket,glass,0,.81,0,.274,.985).castShadow=false
   for(const z of [-.068,.068])cyl(socket,brass,-s*.212,.81,z,.022,.947)
   const path=[[x,2.9,.02],[x+s*.075,3.24,.02],[s*2.05,3.66,.12],[s*1.42,3.55,.25]]
   const lead=cord(bench,s<0?0xc43e16:0x183431,path,.065)
   const pulse=sphere(root,light(0xffe495),0,0,0,.09)
   wires.push({pulse,filament,path:lead.geometry.parameters.path})
   cyl(bench,brass,s*1.65,3.594,.204,.11,.27).rotation.z=Math.PI/2
 }
 batch(bench)
 let previous=0,started=-2
 return {w:8.2,h:5.83,y:2.29,z:.09,pitch:.20,yaw:.23,
  states:['Pilot · Correctly left 10 of 10 unanswered','Challenge · 8 unsupported answers','Retest · Correctly left 10 of 10 unanswered'],
  actions:{1:'Check the evidence'},
  motion(t,k,i,dt){
   if(previous!==i){
     started=t
     previous=i
   }
   if(!dt)started=-2
   const checked=Math.min(10,Math.floor((t-started)*12))
   const failed=i===1
   score([checked<10?'TEST': ['50/50','12/20','20/20'][i]],'#151c18',failed?'#ff7546':'#ffde92')
   lights.forEach((m,n)=>{
     if(n>=checked){
       m.color.setHex(n===checked?0xffce60:0x42352b)
       return
     }
     m.color.setHex(failed&&n>=2?0xff3218:0x64ffac)
     if(failed&&n>=2)m.color.multiplyScalar(.82+.18*Math.cos(t*5))
   })
   wires.forEach(({pulse,path,filament},n)=>{
     const progress=(t*.69+n*.5)%1
     pulse.position.copy(path.getPointAt(progress))
     filament.color.setHex(failed?0xff561c:0xffc45c).multiplyScalar(.8+.2*Math.sin(t*4+n))
   })
   return true
  }}
}

async function voice(root){
 const deck=group(root)
 const mic=await loadObject('microphone')
 mic.scale.multiplyScalar(4.5/mic.userData.size.y)
 mic.position.set(-1.52,0,-.12)
 root.add(mic)
 shade(root,-1.52,0,4.6,3.96)
 cord(deck,black,[[-1.52,.17,-.06],[-.31,.12,-1.42],[1.94,.08,-1.51],[2.89,.098,-.72],[2.31,.24,-.17]],.061)
 const meter=group(deck,1.35,0,.66)
 meter.rotation.y=-.15
 shade(root,1.35,.75,4.7,3.07)
 box(meter,black,0,.16,0,2.95,.21,1.48,.07)
 box(meter,teal,0,1,0,3.06,1.66,1.51,.15)
 box(meter,black,0,1.24,.79,2.71,.83,.14,.086)
 const bars=[]
 for(let j=0;j<23;j++){
   const bar=box(meter,light(j>18?orange:amber),(j-11)*.106,1.23,.88,.066,.6,.04)
   bar.userData.mobile=true
   bars.push(bar)
 }
 for(const x of [-1.12,1.12])dial(meter,x,.562,.78,.188)
 const read=display(meter,0,.56,.773,1.69,.368)
 batch(deck)
 return {w:7.45,h:5.31,y:2.17,pitch:.242,yaw:.289,
  states:['Caption · 0.00006%','Speech · Six millionths of one percent','Playback interrupted · Reply incomplete'],
  actions:{1:'Simulate interruption'},
  motion(t,k,i){
   read([['0.00006%','6 × 10⁻⁶ %','PAUSED'][i]])
   bars.forEach((bar,j)=>bar.scale.y=i===2?.069:.15+.85*Math.abs(Math.cos(j*.48-t*3)*Math.sin(t*4+j*.25)))
   return i!==2
  }}
}

// An electromechanical alarm clock. The minute dial continues across
// a missed check while the window holds the last verified state.
function alarm(root){
 const body=group(root)
 shade(root,0,0,8.5,4.4)
 const enamel=0x125046
 for(const x of [-1.94,1.94])for(const z of [-.73,.73])cyl(body,black,x,.18,z,.255,.29,false,.29)
 box(body,enamel,0,1.68,0,5.75,2.94,2.38,.46)
 box(body,brass,0,1.68,.21,5.78,2.93,.12,.055)
 box(body,bone,0,1.68,.92,5.56,2.76,.91,.395)
 const cx=-1.28,cy=1.68
 cyl(body,brass,cx,cy,1.354,1.235,.127,true)
 cyl(body,black,cx,cy,1.43,1.159,.056,true)
 cyl(body,cream,cx,cy,1.465,1.10,.036,true)
 const face=group(body,cx,cy,1.491)
 for(let j=0;j<60;j++){
   const a=Math.PI*j/30
   const hand=box(face,j===0?orange:black,Math.sin(a)*.984,Math.cos(a)*.984,0,j%5?.017:.055,j%5?.065:.16,.023,.004)
   hand.rotation.z=-a
 }
 const hour=group(root,cx,cy,1.526),minute=group(root,cx,cy,1.56)
 box(hour,black,0,.268,0,.125,.72,.033)
 box(minute,orange,0,.346,0,.067,1.01,.031)
 cyl(body,brass,cx,cy,1.599,.114,.084,true)
 cyl(body,black,cx,cy,1.655,.058,.024,true)
 box(body,black,1.26,2.1,1.385,2.29,1.04,.134,.065)
 const read=display(body,1.26,2.1,1.46,2.08,.83)
 for(let j=0;j<3;j++){
   const x=.48+.776*j
   box(body,enamel,x,1.027,1.387,.686,.601,.083,.05)
   box(body,[cream,amber,orange][j],x,1.046,1.52,.574,.481,.223,.046)
 }
 for(const sign of [-1,1]){
   for(let j=0;j<7;j++)box(body,black,sign*2.874,1.64+(j-3)*.23,-.32,.02,.078,.86)
   const bell=group(body,sign*1.46,3.14,0)
   bell.rotation.z=sign*-.24
   cyl(bell,chrome,0,.16,0,.132,.41)
   const dome=shape(bell,new T.SphereGeometry(.9,48,20,0,Math.PI*2,0,Math.PI/2),brass,0,.26,0)
   dome.scale.y=.78
   cyl(bell,brass,0,.26,0,.938,.084)
   cyl(bell,black,0,1.006,0,.128,.119)
   cyl(bell,brass,0,1.067,0,.078,.066)
 }
 const striker=group(root,0,3.12,0)
 cyl(striker,chrome,0,.39,0,.041,.82)
 cyl(striker,orange,0,.8,0,.155,.56).rotation.z=Math.PI/2
 cord(body,chrome,[[-1.16,3.19,-.38],[-.93,4.37,-.38],[0,4.69,-.38],[.93,4.37,-.38],[1.16,3.19,-.38]],.065)
 batch(body)
 let dialTurn=0
 return {w:7.45,h:5.62,y:2.23,pitch:.23,yaw:.308,
  states:['09:00 · Open · Save the first reading','09:15 · Unavailable · Keep the last value','09:30 · Still open · Stay quiet','09:45 · Merged · Report once and stop'],
  actions:{1:'Check again',2:'Merge the PR'},
  motion(t,k,i,dt){
   const target=-i*Math.PI/2
   dialTurn=dt?T.MathUtils.damp(dialTurn,target,7,dt):target
   hour.rotation.z=Math.PI/2+dialTurn/12
   minute.rotation.z=dialTurn
   striker.rotation.z=i===3?.48*Math.sin(22*t):0
   read([[ 'OPEN','OPEN','OPEN','MERGED'][i]],'#192420',i===3?'#ffba64':'#a8ffd5')
   return i===3||Math.abs(dialTurn-target)>.001
  }}
}

export const alpEssays={players,queue,brain,voice,alarm}
