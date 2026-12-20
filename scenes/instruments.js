import * as T from 'three'
import {box,group,cyl,shape,sphere,cord,display,label,batch,black,cream} from './kit.js'
import {loadObject} from './object.js'
import {shade} from './memoirs.js'

const brass=new T.MeshStandardMaterial({color:0xd6933e,metalness:.76,roughness:.29})
const enamel=0x0e5251, wood=0x76331d, ruby=0xac3019, blue=0x172e45
const tau=Math.PI*2
const rim=(g,c,x,y,z,r,w)=>shape(g,new T.TorusGeometry(r,w,8,52),c,x,y,z)

function base(root,width,depth){
 const body=group(root)
 for(const s of [-1,1])for(const e of [-1,1])cyl(body,black,s*(width/2-.34),.106,e*(depth/2-.29),.2,.2)
 for(const [color,y,w,h] of [[wood,.235,0,.23],[brass,.359,.04,.065],[enamel,.59,.12,.43],[brass,.802,.07,.053],[wood,.876,.015,.12]]){
   box(body,color,0,y,0,width-w,h,depth-w,.06)
 }
 for(const s of [-1,1])for(const y of [.48,.68])cyl(body,brass,s*(width/2-.32),y,depth/2-.04,.038,.046,true)
 batch(body)
 shade(root,0,0,width*1.48,depth*1.82)
 return display(root,0,.597,depth/2-.043,width*.52,.353)
}
function cog(parent,x,y,z,r,n=15){
 const wheel=group(parent,x,y,z)
 rim(wheel,brass,0,0,0,r,.062)
 for(let j=0;j<n;j++){
   const a=tau*j/n
   box(wheel,brass,r*Math.sin(a),r*Math.cos(a),0,.118,.282,.122,.012).rotation.z=-a
 }
 for(let j=0;j<4;j++)box(wheel,brass,0,0,0,.07,2*r,.073).rotation.z=tau*j/8
 cyl(wheel,black,0,0,.066,.16,.1,true)
 cyl(wheel,brass,0,0,.126,.087,.07,true)
 batch(wheel)
 return wheel
}

// Tin horses cut to a curved silhouette. Each pair of legs pivots separately.
function horse(parent,color,name){
 const horse=group(parent)
 const profile=new T.Shape()
 profile.moveTo(-.68,.01)
 profile.bezierCurveTo(-.87,.63,-.17,.22,.19,.37)
 profile.bezierCurveTo(.43,.48,.31,1.08,.7,1.07)
 profile.lineTo(.76,1.25);profile.lineTo(.83,1.04);profile.lineTo(1.11,.71)
 profile.quadraticCurveTo(1.12,.57,.96,.55)
 profile.lineTo(.7,.655);profile.lineTo(.56,.19)
 profile.bezierCurveTo(.5,-.32,-.54,-.33,-.68,.01)
 const shell=group(horse)
 shape(shell,new T.ExtrudeGeometry(profile,{depth:.18,bevelSegments:2,bevelThickness:.036,bevelSize:.035}),color,0,0,-.09)
 cord(shell,black,[[.75,1.08,0],[.5,1.02,0],[.35,.75,0],[.18,.5,0]],.081)
 cord(shell,black,[[-.53,.27,0],[-.82,.26,0],[-.995,-.1,0],[-1.18,-.26,0]],.099)
 for(const s of [-1,1]){
   sphere(shell,cream,.765,.914,s*.123,.070)
   sphere(shell,black,.781,.909,s*.168,.045)
   cord(shell,brass,[[.885,.924,s*.141],[.746,.697,s*.142],[.33,.39,s*.143],[-.02,.464,s*.153]],.023)
   box(shell,blue,-.047,.143,s*.14,.609,.413,.066,.051)
 }
 const badge=display(shell,-.047,.153,.182,.546,.256)
 badge([name])
 box(shell,wood,-.066,.402,0,.569,.124,.477,.047)
 batch(shell)
 const legs=[]
 for(const s of [-1,1])for(const side of [-1,1]){
   const hip=group(horse,.456*s,-.037,.109*side)
   cyl(hip,brass,0,0,.033*side,.083,.113,true)
   box(hip,color,0,-.236,0,.12,.47,.112,.035)
   const knee=group(hip,0,-.43,0)
   box(knee,color,0,-.159,0,.099,.39,.092)
   box(knee,black,.025,-.371,0,.168,.144,.14,.026)
   legs.push({s,side,hip,knee})
 }
 return {horse,legs,badge}
}
export function racing(root){
 const deck=base(root,7.7,4.42)
 const fixed=group(root)
 const lanes=['FIX','PATH','AIM'].map((name,i)=>{
   const z=(i-1)*1.397
   box(fixed,black,0,.955,z,7.29,.055,.131,.012)
   for(const s of [-1,1])box(fixed,brass,0,.948,z+s*.545,7.39,.046,.061,.018)
   const cart=group(root,0,1,z)
   cyl(cart,brass,0,.77,0,.05,1.51)
   cyl(cart,brass,0,.056,0,.203,.095)
   return {cart,...horse(cart,[0xffc454,0xe55227,0x6bc7b5][i],name)}
 })
 for(const s of [-1,1]){
   cyl(fixed,brass,3.13,2.34,s*1.94,.059,2.83)
   sphere(fixed,brass,3.13,3.79,s*1.94,.118)
 }
 for(let i=0;i<12;i++)for(let y=0;y<2;y++)
   box(fixed,(i+y)%2?cream:black,3.13,3.15+y*.277,(i-5.5)*.321,.048,.279,.323,0)
 batch(fixed)
 return {w:9.64,h:6.03,y:1.79,pitch:.455,yaw:-.315,
   states:['Single files · Path wins, 12 of 12','Side effects · Map finds 8 of 11 faults'],
   motion(t,k,i){
     const phase=t*5
     for(const [j,{cart,horse,legs,badge}] of lanes.entries()){
       if(j===2)badge([i?'MAP':'AIM'])
       const a=phase+j*1.84
       const start=[-2.17,1.83,-.75],end=[-2.17,-.46,1.83]
       cart.position.x=T.MathUtils.lerp(start[j],end[j],k)+.09*Math.sin(a)
       horse.position.y=1.23+.102*Math.sin(a*2)
       horse.rotation.z=.075*Math.sin(a)
       for(const {s,side,hip,knee} of legs){
         hip.rotation.z=s*(.33+.545*Math.cos(a+side*.4))
         knee.rotation.z=-s*(.38+.398*Math.sin(a))
       }
     }
     deck([i?'SIDE EFFECTS':'SINGLE FILES'])
     return true
   }}
}

function paperLoop(){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=2048
 const c=canvas.getContext('2d')
 c.fillStyle='#ffefc7';c.fillRect(0,0,256,2048)
 for(let n=0;n<64;n++){
   c.fillStyle='#b98757'
   for(const x of [14,242]){c.beginPath();c.arc(x,32*n+16,6,0,tau);c.fill()}
   c.fillStyle=n%8===0?'#b83b20':'#2b4544'
   if(n%8===0){c.font='bold 50px monospace';c.fillText(n%16?'B':'A',108,n*32+51)}
   if(n%8>2)c.fillRect(38,n*32+6,n%3?179:123,11)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.wrapT=T.RepeatWrapping
 // Racetrack path with tangent semicircles; equal path length per texture row.
 const positions=[],uv=[],indices=[]
 const r=.64,x=2.28,length=4*x+tau*r
 for(let j=0;j<=144;j++){
   const d=length*j/144
   const side=d<length/2?1:-1
   const u=d%(length/2)
   const a=Math.max(0,(u-2*x)/r)
   const px=side*(u<2*x?u-x:x+Math.sin(a)*r),py=side*r*Math.cos(a)
   for(let edge=0;edge<=1;edge++){
     positions.push(px,py,(edge-.5)*1.12)
     uv.push(edge,j/72)
   }
   const q=2*j
   if(j<144)indices.push(q,q+1,q+2,q+1,q+3,q+2)
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 return {geo,map,length,r,x}
}
export async function tape(root){
 const deck=base(root,7.2,3.51)
 const robot=await loadObject('scholar',1.94)
 root.add(robot)
 robot.position.set(0,.945,-.65)
 robot.rotation.x=.14
 const rack=group(root)
 const {geo,map,length,r,x}=paperLoop()
 shape(rack,geo,new T.MeshStandardMaterial({map,side:T.DoubleSide}),0,2.22,.97)
 const reels=[-1,1].map(s=>{
   box(rack,enamel,s*x,1.63,.155,.422,1.403,.42,.104)
   cyl(rack,brass,s*x,2.22,.838,r-.042,1.49,true)
   cyl(rack,blue,s*x,2.22,1.565,.568,.112,true)
   const gear=cog(root,s*x,2.22,1.687,.459,12)
   for(const [radius,y,c] of [[.359,.995,enamel],[.25,1.22,brass],[.162,1.37,black]])cyl(rack,c,s*2.91,y,-.926,radius,.29)
   return gear
 })
 const notes=[-1,1].map(s=>{
   const g=group(root,1.38*s,1.48,1.672)
   box(g,s<0?enamel:ruby,0,0,0,.863,.957,.106,.063)
   label(g,0,0,.059,.7,.72,s<0?'A':'B',false,s<0?'#0f4742':'#962e16')
   return g
 })
 batch(rack)
 return {w:9.17,h:6.49,y:2.26,pitch:.30,yaw:-.268,
  states:['Full records · A evicts B and B evicts A','Short notes · Both fit in five units'],
  motion(t,k,i,dt){
   const rate=2.19*(1-k)
   map.offset.y=(map.offset.y-dt*rate*2/length)%1
   for(const reel of reels)reel.rotation.z+=dt*rate/r
   robot.rotation.y=.51*Math.cos(t*2.03)*(1-k)
   robot.rotation.x=.12+.063*Math.sin(t*4.06)*(1-k)
   notes.forEach((g,n)=>{
     g.position.y=1.47+1.35*k
     g.visible=k>.03
     g.scale.setScalar(Math.max(.001,k))
     g.rotation.z=(n?-.12:.12)*k
   })
   deck([i?'2 READS':'A B A B A B A B'])
   return k<.999
  }}
}

// Twin clock faces with engraved tick marks and a crown on each case.
export function clocks(root){
 const deck=base(root,7.97,2.2)
 const fixed=group(root)
 const hands=[-1,1].map(s=>{
   const x=s*1.91, y=2.826, color=s<0?enamel:ruby
   const dial=group(fixed,x,y,0)
   for(const [radius,z,d,c] of [[1.877,0,.73,color],[1.801,.369,.102,brass],[1.704,.434,.072,blue],[1.603,.48,.041,cream]]){
     cyl(dial,c,0,0,z,radius,d,true)
   }
   rim(dial,brass,0,0,.482,1.63,.061)
   rim(dial,brass,0,2.284,0,.338,.074)
   cyl(dial,brass,0,1.944,0,.202,.271)
   for(let j=0;j<60;j++){
     const a=tau*j/60, major=j%5===0
     box(dial,blue,Math.sin(a)*1.46,Math.cos(a)*1.46,.518,major?.058:.019,major?.224:.083,.023,.006).rotation.z=-a
   }
   label(dial,0,-.431,.517,1.444,.294,s<0?'GIT':'SQLITE',false,'#fff0cf',s<0?'#073f3c':'#942c19')
   const face=display(dial,0,-.94,.523,1.22,.45)
   const hour=group(root,x,y,.552),minute=group(root,x,y,.595)
   box(hour,blue,0,.373,0,.11,1.02,.048,.043)
   box(minute,color,0,.51,0,.084,1.58,.047,.034)
   cyl(dial,brass,0,0,.677,.147,.149,true)
   cyl(dial,black,0,0,.757,.065,.049,true)
   for(const j of [-1,1])cyl(fixed,brass,x+j*.974,1.12,0,.12,.697)
   return {hour,minute,face}
 })
 batch(fixed)
 const gears=[cog(root,-.337,1.34,.49,.314,10),cog(root,.337,1.34,.51,.314,10)]
 return {w:9.37,h:6.49,y:2.79,pitch:.163,yaw:.204,
   states:['Separate reads · A and new never coexisted','One instant after the update · B and new'],
   motion(t,k,i){
     hands.forEach(({hour,minute,face},j)=>{
       const minutes=10+40*(j?1:k)
       hour.rotation.z=-(10+minutes/60)*tau/12
       minute.rotation.z=-minutes*tau/60
       face([j?'NEW':k>.74?'B':'A'],j?'#8a2c1c':'#104643')
     })
     gears.forEach((g,j)=>g.rotation.z=t*(j?-1:1)*.55+j*.31)
     deck([i?'B + NEW':'A + NEW ?'])
     return true
   }}
}
