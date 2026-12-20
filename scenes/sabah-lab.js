import {racing,tape,clocks} from './instruments.js'
import * as T from 'three'
import {box,group,cyl,shape,sphere,cord,label,display,batch,black,cream,bone,orange,steel} from './kit.js'
import {loadObject} from './object.js'
import {shade} from './memoirs.js'

const gold=new T.MeshStandardMaterial({color:0xd49542,metalness:.74,roughness:.28})
const brass=new T.MeshStandardMaterial({color:0xa45d26,metalness:.7,roughness:.39})
const enamel=new T.MeshStandardMaterial({color:0x0b4948,metalness:.24,roughness:.32})
const walnut=0x76321a,ink=0x102230,red=0xb32412
const tau=Math.PI*2
const lit=color=>new T.MeshBasicMaterial({color,toneMapped:false})
const oval=(g,c,x,y,z,w,h,d)=>sphere(g,c,x,y,z,1).scale.set(w,h,d)
const ring=(g,c,x,y,z,r,tube)=>shape(g,new T.TorusGeometry(r,tube,8,64),c,x,y,z)
const trim=(g,c,y,r,h)=>cyl(g,c,0,y,0,r,h)
function rod(g,c,a,b,r){
 const start=new T.Vector3(...a),end=new T.Vector3(...b)
 const delta=end.clone().sub(start)
 const bar=cyl(g,c,...start.lerp(end,.5).toArray(),r,delta.length())
 bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
 return bar
}
function seal(g,x,y,z,r){
 const wax=group(g,x,y,z)
 cyl(wax,red,0,0,0,r,.07,true)
 ring(wax,0x8f150c,0,0,.038,r*.78,.018)
 for(let i=0;i<10;i++){
   const a=tau*i/10
   sphere(wax,red,Math.cos(a)*r*.93,Math.sin(a)*r*.93,0,r*.19)
 }
 rod(wax,gold,[-.48*r,0,.05],[-.14*r,-.33*r,.05],.022)
 rod(wax,gold,[-.14*r,-.33*r,.05],[.44*r,.38*r,.05],.022)
}
function documentRoll(g){
 const scroll=group(g,0,.76,.01)
 scroll.rotation.x=-.22
 scroll.rotation.y=.13
 box(scroll,cream,0,0,0,1.38,1.34,.045)
 for(const s of [-1,1]){
   const rod=group(scroll,0,s*.658,0)
   rod.rotation.z=Math.PI/2
   cyl(rod,0xf8dc9b,0,0,0,.117,1.52)
   cyl(rod,brass,0,0,0,.07,1.69)
   for(const end of [-1,1])sphere(rod,gold,0,end*.86,0,.09)
 }
 label(scroll,0,.323,.027,1.15,.335,'DONE',false,'#fff0ca','#142e34')
 for(let i=0;i<4;i++)box(scroll,brass,-.15,.062-.12*i,.032,.74-i*.075,.023,.016,0)
 seal(scroll,.34,-.245,.1,.235)
}

async function tester(root){
 const stand=group(root),beam=group(root,0,4.53,0)
 shade(root,0,0,8,4)
 for(const [c,y,r,h] of [[walnut,.14,1.74,.28],[gold,.30,1.7,.075],[enamel,.45,1.56,.25],[gold,.59,1.39,.072],[black,.665,1.25,.08]]){
   trim(stand,c,y,r,h).scale.z=.79
 }
 cyl(stand,gold,0,2.55,0,.117,3.94,false,.23)
 for(const y of [.71,.83,3.66,3.77,4.22,4.76])trim(stand,brass,y,.267,.094)
 for(const s of [-1,1]){
   cord(stand,gold,[[0,.57,0],[s*.92,.76,0],[s*.68,1.68,0],[s*.36,2.1,0],[0,2.68,0]],.078)
   const arc=cord(beam,gold,[[0,.18,0],[s*.73,.24,0],[s*1.91,-.095,0],[s*2.77,.04,0]],.087)
   arc.castShadow=true
   cord(beam,brass,[[0,-.19,0],[s*.95,-.21,0],[s*1.87,-.12,0],[s*2.77,.04,0]],.057)
   for(let n=1;n<=4;n++)sphere(beam,gold,s*n*.366,0,0,.236-n*.037)
   sphere(beam,gold,s*2.77,.05,0,.145)
 }
 cyl(beam,enamel,0,0,0,.385,.32,true)
 ring(beam,gold,0,0,.161,.32,.051)
 cyl(beam,brass,0,0,.219,.145,.092,true)
 sphere(stand,gold,0,4.976,0,.18)
 const gauge=await loadObject('tester',1.44)
 gauge.position.set(0,.38,.71)
 root.add(gauge)
 const pans=[-1,1].map(s=>{
   const pan=group(beam,s*2.77,.04,0),tray=group(pan,0,-2.92,0)
   ring(pan,gold,0,-.14,0,.12,.032)
   for(const angle of [0,Math.PI,Math.PI/2]){
     const x=Math.cos(angle)*1.16,z=-Math.sin(angle)*1.16
     rod(pan,brass,[0,-.26,0],[x,-2.89,z],.025)
     sphere(pan,gold,x,-2.89,z,.067)
   }
   cyl(tray,brass,0,-.115,0,1.208,.213,false,.74)
   trim(tray,gold,.008,1.214,.075)
   trim(tray,0x6c3a20,.056,1.106,.036)
   sphere(tray,brass,0,-.25,0,.14)
   if(s<0)documentRoll(tray)
   else for(let i=0;i<2;i++){
     const parcel=group(tray,0,.4+i*.649,0)
     parcel.rotation.y=i?-.13:.14
     const w=i?1.21:1.52,d=i?.95:1.19
     box(parcel,i?0xc7451b:enamel,0,0,0,w,.65,d,.047)
     box(parcel,gold,0,.01,0,.143,.664,d+.012,.012)
     box(parcel,gold,0,0,0,w+.015,.67,.135,.009)
     label(parcel,0,0,d*.5+.011,w*.85,.325,i?'DEMO':'STAGE',false,i?'#9c2d15':'#113f3b')
   }
   return pan
 })
 batch(stand);batch(beam)
 return {w:8.95,h:6.35,y:2.58,pitch:.205,yaw:.19,
   states:['Both writes match the report','The demo copy exceeds the request'],
   motion(t,k,i,dt){
     const angle=-.238*k+(dt?.045*Math.sin(t*1.79):0)
     beam.rotation.z=angle
     pans.forEach(p=>p.rotation.z=-angle)
     return true
   }}
}

function duck(parent){
 const g=group(parent)
 const yellow=new T.MeshStandardMaterial({color:0xffae00,roughness:.41})
 oval(g,yellow,0,.42,0,.738,.438,.517)
 oval(g,yellow,.64,.59,0,.258,.198,.242)
 oval(g,yellow,-.336,.96,0,.473,.463,.443)
 oval(g,orange,-.796,.901,0,.267,.117,.276)
 oval(g,0xc34312,-.766,.826,0,.206,.056,.226)
 for(const s of [-1,1]){
   sphere(g,ink,-.546,1.062,s*.383,.09)
   sphere(g,lit(cream),-.581,1.095,s*.449,.025)
   oval(g,0xf3920b,.16,.474,s*.425,.385,.211,.096)
 }
 const cap=group(g,-.30,1.315,0)
 cap.rotation.z=-.18
 cyl(cap,ink,0,0,0,.337,.122,false,.301)
 cyl(cap,cream,0,.106,0,.384,.112,false,.325)
 cyl(cap,cream,0,.171,0,.38,.03)
 cyl(cap,gold,0,.02,0,.342,.024)
 sphere(cap,red,0,.195,0,.062)
 const fault=group(g,0,0,0)
 for(const x of [-.09,.215]){
   sphere(fault,ink,x,.53,.535,.078)
   cord(fault,ink,[[x+.05,.53,.535],[x+.026,.407,.535],[x-.06,.33,.535]],.029)
 }
 batch(g)
 return {g,fault}
}
async function inspector(root){
 const gate=await loadObject('inspector',3.72)
 const base=group(root,-.63,0,0)
 const rotor=group(root,-.63,0,0)
 const radius=2.21
 root.add(gate)
 gate.position.set(radius-.63,.86,0)
 const pier=group(base,radius+1.49,0,0)
 box(pier,enamel,0,.46,0,.86,.79,1.78,.116)
 box(pier,brass,0,.805,0,.926,.097,1.82,.036)
 box(pier,black,0,.104,0,.806,.194,1.59,.044)
 for(let n=0;n<4;n++)box(pier,black,.429,.469,(n-1.5)*.27,.031,.316,.088,.014)
 shade(root,-.4,0,11,9.34)
 for(const [color,y,r,h] of [[black,.13,3.04,.206],[gold,.247,3.15,.077],[enamel,.46,3.25,.4],[brass,.681,3.25,.072],[black,.75,3.163,.08]]){
   trim(base,color,y,r,h)
 }
 for(let i=0;i<13;i++)trim(rotor,i%2?0x245061:0x203a49,.797,3.08-i*.151,.018+i*.003)
 trim(rotor,orange,.846,1.12,.096)
 trim(rotor,gold,.907,.935,.035)
 trim(rotor,enamel,.958,.88,.084)
 trim(rotor,brass,1.095,.108,.26)
 label(rotor,0,1.012,.407,1.16,.46,'91',true,'#103d3a')
 for(let i=0;i<45;i++){
   const a=i*tau/45
   box(rotor,gold,3.066*Math.cos(a),.834,3.066*Math.sin(a),.051,.026,.127,.01).rotation.y=-a
 }
 const ducks=Array.from({length:6},(_,i)=>{
   const item=duck(rotor)
   const a=i*tau/6
   item.g.position.set(radius*Math.cos(a),.86,radius*Math.sin(a))
   item.g.rotation.y=tau/4-a
   return item
 })
 const scan=group(root,radius-.63,0,.54)
 const laser=box(scan,new T.MeshBasicMaterial({transparent:true,opacity:.19,depthWrite:false}),0,2.17,0,2.06,2.52,.025)
 laser.castShadow=false
 const beam=box(scan,lit(0x26fbd8),0,.9,0,2.06,.036,.038)
 const badge=group(base,0,.452,0)
 badge.rotation.y=.395
 box(badge,brass,0,0,3.23,1.99,.422,.08,.038)
 const readout=display(badge,0,0,3.274,1.89,.35)
 batch(base)
 let turn=.44
 return {w:9.47,h:6.53,y:2.18,pitch:.37,yaw:.51,
  states:['Clean title · Pass','Two commas · Rejected at contracts','Rule removed · Same duck gets through'],
  actions:{1:'Remove the rule'},
  motion(t,k,i,dt){
    if(i===1)turn=Math.round((turn-.21)*6/tau)*tau/6+.21
    else if(!dt)turn=.48
    else turn+=dt*.4
    rotor.rotation.y=-turn
    ducks.forEach(({fault})=>fault.visible=i>0)
    const color=i===1?0xf52a0c:0x25dcaf
    scan.position.z=.54+.31*Math.sin(t*3)
    laser.material.color.setHex(color)
    beam.material.color.setHex(color)
    readout([['PASS','REJECT','MISSED'][i]])
    return true
  }}
}
// A globe on a spindle, with an equatorial belt. The landscape turns behind
// the belt so that the trees never intersect the robot's stride.
function pine(g,x,z,h){
 cyl(g,walnut,x,h*.2,z,h*.072,h*.39)
 for(const j of [0,1,2]){
   const geo=new T.ConeGeometry(h*(.27-.044*j),h*.5,8)
   shape(g,geo,[0x134933,0x2d7446,0x70a14f][j],x,h*(.43+.174*j),z)
 }
}
function village(g){
 box(g,0xfcd692,0,.23,0,.52,.46,.43)
 for(const s of [-1,1]){
   box(g,red,s*.15,.55,0,.402,.074,.547).rotation.z=-s*.693
   box(g,ink,s*.163,.261,.22,.080,.13,.017)
 }
 box(g,enamel,0,.127,.22,.123,.25,.025)
 box(g,walnut,.148,.64,-.09,.09,.27,.125)
}
function cloud(g,x,y,z,scale){
 const puff=group(g,x,y,z)
 const china=0xe4f1f3
 oval(puff,china,0,0,0,.81,.163,.247)
 oval(puff,china,-.35,.097,0,.294,.21,.225)
 oval(puff,china,.055,.17,0,.34,.306,.297)
 oval(puff,china,.402,.065,0,.217,.178,.208)
 puff.scale.setScalar(scale)
 batch(puff)
 return puff
}
function globeShell(g){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=768
 const ctx=canvas.getContext('2d')
 ctx.scale(3,3)
 ctx.fillStyle='#126478'
 ctx.fillRect(0,0,256,256)
 ctx.strokeStyle='#b6ddcf'
 ctx.lineWidth=.51
 for(let j=1;j<6;j++){
   ctx.beginPath()
   ctx.ellipse(128,128,22*j,128,0,0,tau)
   ctx.stroke()
   ctx.beginPath()
   ctx.ellipse(128,128,128,j*22,0,0,tau)
   ctx.stroke()
 }
 const shore=[
  'M12 58L43 29 58 34 74 31 98 52 94 62 81 60 86 73 68 78 53 95 43 94 48 116 55 125 40 123 32 106 19 94Z',
  'M53 126L65 117 83 122 90 137 108 141 105 153 88 171 77 193 67 204 71 216 64 211 60 192 60 161 49 146Z',
  'M92 21L127 13 137 26 125 41 115 42 105 54 93 49Z',
  'M153 58L167 42 201 38 232 54 253 87 232 113 213 105 203 132 196 126 190 108 178 103 184 116 169 119 159 108 153 108 155 99 142 94 143 85 131 89 136 73 154 68Z',
  'M131 95L144 96 147 104 163 108 173 126 188 130 178 145 166 152 163 170 147 183 137 178 130 148 116 142 114 119Z',
  'M187 157L191 169 178 185 174 173Z M217 165L228 158 238 165 224 196 200 205 195 184Z',
  'M131 65L128 57 135 50 139 64Z M212 145L222 146 234 152 217 153Z'
 ]
 ctx.lineJoin='round'
 for(const d of shore){
   const region=new Path2D(d)
   ctx.strokeStyle='#e6cc7a'
   ctx.lineWidth=3
   ctx.stroke(region)
   ctx.fillStyle='#75a953'
   ctx.fill(region)
   ctx.save();ctx.clip(region)
   ctx.strokeStyle='#497650'
   ctx.lineWidth=.7
   for(let x=-256;x<260;x+=4)ctx.stroke(new Path2D('M'+x+' 0l256 256'))
   ctx.restore()
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const geo=new T.SphereGeometry(1.88,64,40)
 const {position,uv}=geo.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/3.76,.5+position.getY(i)/3.76)
 shape(g,geo,new T.MeshStandardMaterial({map,roughness:.43}),0,0,0)
}
function globe(root){
 const hub=group(root,0,2.37,0)
 const ringRoad=group(hub)
 cyl(ringRoad,0x203c43,0,0,0,1.835,1.1,true)
 for(let n=0;n<34;n++){
   const a=tau*n/34
   const tile=box(ringRoad,n%2?0x3e4b45:0x35464a,1.832*Math.sin(a),1.832*Math.cos(a),0,.322,.036,1.08,.008)
   tile.rotation.z=-a
 }
 for(const s of [-1,1]){
   ring(ringRoad,gold,0,0,s*.55,1.836,.038)
   for(let n=0;n<20;n++){
     const a=n*tau/20
     box(ringRoad,cream,1.854*Math.sin(a),1.854*Math.cos(a),s*.44,.255,.016,.053,.006).rotation.z=-a
   }
 }
 const world=group(hub)
 globeShell(world)
 for(let j=0;j<15;j++){
   const a=(j-7)*.27
   const site=group(world)
   site.rotation.z=a
   site.rotation.x=-.49
   const land=group(site,0,1.818,0)
   oval(land,0x639744,0,-.016,0,.495,.148,.328)
   if(j%5===4)village(land)
   else pine(land,0,0,.53+.45*(.5+.5*Math.cos(5*j)))
 }
 batch(world);batch(ringRoad)
 return {world,ringRoad}
}
async function runner(root){
 const bot=await loadObject('runner',2.03)
 const body=group(root)
 body.rotation.y=.87
 body.add(bot)
 const {world,ringRoad}=globe(root)
 const support=group(root)
 for(const [color,y,r,h] of [[walnut,.092,1.68,.18],[gold,.20,1.58,.052],[enamel,.32,1.48,.194],[brass,.442,1.31,.05]]){
   trim(support,color,y,r,h)
 }
 const plinth=group(support,0,2.37,0)
 cyl(plinth,gold,0,0,0,.432,4.18,true)
 cyl(plinth,enamel,0,0,2.13,.377,.142,true)
 ring(plinth,gold,0,0,2.202,.332,.024)
 const counter=display(plinth,0,0,2.208,.459,.474)
 const clouds=[cloud(root,-2.93,5.68,-.64,1.2),cloud(root,3.03,4.65,.36,.95),cloud(root,2.59,7.13,-.54,.67)]
 const legs=[]
 for(const s of [-1,1]){
   const hip=group(root,0,0,s*.31),knee=group(hip,0,-.66,0),foot=group(knee,0,-.66,0)
   for(const pivot of [hip,knee]){
     cyl(pivot,steel,0,-.33,0,.136,.66)
     cyl(pivot,black,0,0,0,.194,.36,true)
     cyl(pivot,gold,0,0,s*.187,.133,.055,true)
     cyl(pivot,orange,0,-.32,0,.18,.29)
   }
   box(foot,black,.095,-.14,0,.68,.143,.47,.055)
   box(foot,enamel,.09,-.026,0,.656,.22,.442,.075)
   const arm=group(body,s*.74,.804,0)
   sphere(arm,gold,0,0,0,.218)
   cyl(arm,steel,0,-.33,0,.102,.67)
   cyl(arm,black,0,-.65,0,.154,.26,true)
   box(arm,cream,0,-.69,.25,.25,.23,.51,.071)
   sphere(arm,orange,0,-.68,.55,.177)
   legs.push({hip,knee,foot,arm,s})
 }
 batch(support)
 shade(root,0,0,7,4.9)
 return {w:10.78,h:8.88,y:4.04,pitch:.112,yaw:.14,
  states:['Six calls · One fact','Turn four · New evidence arrives'],
  motion(t,k,i){
   const phase=t*5.42+1.89
   const lift=5.436+.055*Math.cos(2*phase)
   const x=-.31+.62*k
   body.position.set(x,lift,0)
   body.rotation.z=-.075+.032*Math.sin(phase)
   // The stance foot follows the arc of the road at belt speed.
   for(const {hip,knee,foot,arm,s} of legs){
     const a=(phase+(s<0?Math.PI:0))%tau
     const step=a<Math.PI?1-2*a/Math.PI:-Math.cos(a-Math.PI)
     const swing=Math.max(0,-Math.sin(a))
     const angle=x/2+.315*step
     const dx=1.858*Math.sin(angle)-x+s*.12
     const dy=lift-(2.37+1.858*Math.cos(angle)+.213+.36*swing)
     hip.position.set(x-s*.12,lift,hip.position.z)
     const bend=Math.acos(Math.min(1,Math.hypot(dx,dy)/1.32))
     hip.rotation.z=Math.atan2(dx,dy)+bend
     knee.rotation.z=-2*bend
     foot.rotation.z=-angle-knee.rotation.z-hip.rotation.z
     arm.rotation.x=s*.74*Math.cos(phase)
   }
   ringRoad.rotation.z=phase*.63/Math.PI
   world.rotation.z=.19*Math.sin(t*1.72)-.39*k
   clouds.forEach((p,j)=>p.position.x=[-2.93,3.03,2.59][j]+.25*Math.sin(t*.65+j))
   counter([i?'B':'A'])
   return true
  }}
}

function star(parent,x,y,z,r,c){
 const profile=new T.Shape()
 for(let n=0;n<10;n++){
   const a=n*tau/10,rad=r*(n%2?.46:1)
   const point=[Math.sin(a)*rad,Math.cos(a)*rad]
   if(!n)profile.moveTo(...point)
   else profile.lineTo(...point)
 }
 profile.closePath()
 shape(parent,new T.ExtrudeGeometry(profile,{depth:.04,bevelSize:.012,bevelThickness:.01,bevelSegments:1}),c,x,y,z)
}
function atlas(root){
 const book=group(root,0,.414,.18)
 for(const s of [-1,1]){
   const leaf=group(book)
   leaf.rotation.z=s*.085
   box(leaf,walnut,1.92*s,-.166,0,3.92,.26,3.32,.084)
   for(let n=0;n<5;n++)box(leaf,n===4?cream:n%2?0xf8d9a2:0xd8aa6b,1.91*s,n*.081,0,3.72,.088,3.11,.022)
   box(leaf,ink,1.91*s,.365,0,3.57,.021,2.95,.01)
   for(const z of [-1.35,1.35])box(leaf,gold,1.91*s,.385,z,3.38,.016,.022,.005)
   for(const x of [.225,3.59])box(leaf,gold,x*s,.385,0,.025,.017,2.73,.005)
   for(let j=0;j<27;j++){
     const x=(.3+3.18*((j*.618)%1))*s,z=Math.sin(j*347.36)*1.25
     sphere(leaf,brass,x,.39,z,j%5?.024:.052)
   }
   const latitudes=group(leaf,1.87*s,.396,.08)
   latitudes.rotation.x=Math.PI/2
   for(let j=0;j<4;j++)ring(latitudes,brass,0,0,0,.46+.211*j,.011)
   for(let j=0;j<12;j++){
     const a=j*tau/12
     box(latitudes,gold,0,0,0,2.26,.013,.016,.003).rotation.z=a
   }
 }
 cyl(book,walnut,0,.019,0,.343,3.39,true)
 for(const z of [-1.59,-1.28,1.28,1.59])cyl(book,gold,0,.019,z,.354,.09,true)
 batch(book)
}
function cosmos(root,night){
 const sky=group(root)
 const globe=group(sky)
 sphere(globe,night?0x127ba1:0xd95919,0,0,0,.816)
 for(let j=-2;j<=2;j++){
   const y=.21*j
   ring(globe,j%2?gold:night?0x57d9bf:0xffb836,0,y,0,Math.sqrt(.816**2-y*y),j===0?.053:.027).rotation.x=tau/4
 }
 globe.rotation.z=night?-.445:.33
 if(night){
   for(let j=0;j<9;j++){
     const a=j*2.4
     star(globe,.58*Math.sin(a),.47*Math.cos(a),.65,.109,cream)
   }
 }else{
   for(let j=0;j<3;j++)ring(globe,[gold,brass,gold][j],0,0,0,1.055+j*.124,.059).rotation.x=tau/4
 }
 const orbit=group(sky)
 orbit.rotation.z=night?-.42:.315
 const radius=1.57
 ring(orbit,gold,0,0,0,radius,.012).rotation.x=Math.PI/2
 const moon=group(orbit)
 sphere(moon,night?0xc9a675:cream,radius,0,0,.195)
 return {sky,moon}
}
async function scholar(root){
 const robot=await loadObject('scholar',1.63)
 const pair=[robot,robot.clone()]
 atlas(root)
 shade(root,0,0,11.2,5.72)
 const arch=group(root)
 for(const side of [-1,1]){
   const x=side*2.35
   const plinth=group(arch,x,.96,.094)
   trim(plinth,brass,0,.774,.138)
   trim(plinth,enamel,.107,.696,.088)
   const bot=pair[side<0?0:1]
   bot.position.set(x,1.106,.094)
   root.add(bot)
 }
 const orbs=[cosmos(root,false),cosmos(root,true)]
 for(const [x,y,s] of [[-3.47,4.43,.192],[-1.51,4.768,.24],[-1.688,3.78,.109],[1.67,4.52,.168],[1.45,3.73,.09],[3.57,4.66,.24],[.57,5.05,.123],[-.88,5.17,.087]]){
   rod(arch,brass,[x,.87,-1],[x,y,-1],.014)
   star(arch,x,y,-1,s,gold)
 }
 const reel=group(arch,0,.85,.024)
 for(const [c,h,r,d] of [[enamel,.15,.62,.26],[gold,.31,.53,.097],[brass,.43,.334,.19]])trim(reel,c,h,r,d)
 cyl(arch,gold,0,1.66,0,.075,1.16)
 const arms=[-1,1].map(s=>{
   const arm=group(root,0,1.87,0)
   rod(arm,brass,[0,0,0],[0,.87,0],.067)
   return arm
 })
 batch(arch)
 return {w:8.94,h:6.23,y:2.48,pitch:.302,yaw:.112,
  states:['Both read A · Both repeat its error','A and B disagree · Ask for review'],
  motion(t,k){
    pair.forEach((bot,j)=>{
      bot.rotation.y=(j?-1:1)*(.67-.33*k+.069*Math.sin(t*1.1))
      bot.rotation.x=.07+.045*Math.cos(t*1.9+j)
    })
    orbs.forEach(({sky,moon},j)=>{
      const s=j?1:-1
      sky.position.set(s*.98*k,2.79+.22*k,0)
      sky.scale.setScalar(j?Math.max(.001,k*.61):1-.39*k)
      sky.visible=!j||k>.02
      moon.rotation.y=t*(j?1.1:-.81)
      const arm=arms[j]
      arm.rotation.z=-s*Math.atan2(.98*k,.92+.22*k)
      arm.scale.y=Math.hypot(.98*k,.92+.22*k)/.87
    })
    return true
  }}
}
export const labModels={tester,inspector,runner,scholar,racing,tape,clocks}
