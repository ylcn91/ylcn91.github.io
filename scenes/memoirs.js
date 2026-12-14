import * as T from 'three'
import {group,box,cyl,cord,batch,shape,cream,bone,orange,black,teal} from './kit.js'
const play=document.querySelector('.model [data-next] span'),ticker=document.querySelector('.model .readout')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const pi=Math.PI,clamp=v=>Math.min(1,Math.max(0,v)),metal=new T.MeshStandardMaterial({color:0xe2d8c6,metalness:.91,roughness:.26})

function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return {tex,ctx:c.getContext('2d'),mat:new T.MeshBasicMaterial({map:tex,toneMapped:false})}
}
export function shade(parent,x,z,w,d,alpha=.47){
 const {ctx,mat}=surface(128,128),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [k,a] of [[0,1],[.48,.83],[.74,.38],[1,0]])grad.addColorStop(k,'rgba(44,29,14,'+a+')')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);mat.transparent=true;mat.opacity=alpha;mat.depthWrite=false
 const m=shape(parent,new T.PlaneGeometry(w,d),mat,x,.006,z);m.rotation.x=-pi/2;m.castShadow=false
}

export function basic(root,a){
 shade(root,0,0,6.45,7.2);shade(root,0,3.73,6,2.75,.44)
 const {tex,ctx,mat}=surface(960,700)
 mat.transparent=true
 const geo=new T.PlaneGeometry(2.74,1.95,38,28),pos=geo.attributes.position,ray=new T.Raycaster()
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i)+2.38
  ray.set(new T.Vector3(x,y,5),new T.Vector3(0,0,-1))
  const hit=ray.intersectObject(a)[0]
  pos.setXYZ(i,x,y,(hit?.point.z??2)+.009)
 }
 const glass=shape(root,geo,mat,0,0,0);glass.castShadow=false
 const kb=group(root,0,.173,3.74);kb.rotation.x=.086
 box(kb,bone,0,0,0,4.63,.19,1.76,.085)
 box(kb,0x504737,0,.09,-.055,4.42,.044,1.45,.03)
 const keys=group(kb),ret=group(kb,1.858,.157,-.025)
 const sets=['~1234567890-=←',' QWERTYUIOP[]',' ASDFGHJKL;',' ZXCVBNM,./','']
 const legends=surface(1600,540),ink=legends.ctx
 ink.font='600 31px monospace';ink.textAlign='center';ink.textBaseline='middle'
 const key=(p,x,z,w,c)=>box(p,c,x,.165,z,w,.138,.253,.037)
 for(let j=0;j<5;j++){
  const z=-.602+j*.275
  let x=-2.155
  const add=(size,ch,col)=>{
   const cx=x+size*.5;key(keys,cx,z,size-.018,col)
   ink.fillStyle=col===cream?'#3b3833':'#fff9df'
   ink.fillText(ch,(cx/4.4+.5)*1600,(z/1.46+.5)*540)
   x+=size
  }
  if(j===4){add(.59,'Ctrl',0x86765d);add(.5,'Alt',0x86765d);add(2.22,'',cream);add(.5,'Alt',0x86765d);add(.5,'→',0x86765d);continue}
  for(const [i,ch] of [...sets[j]].entries()){
   const size=i===0?[.307,.464,.552,.666][j]:.307
   add(size,ch===' '?['','Tab','Caps','Shift'][j]:ch,ch===' '?0x938366:(j===0&&i===0)?orange:cream)
  }
  if(j!==2&&x<1.94)add(2.15-x,'',0x90846b)
  if(j===2)add(1.533-x,'',cream)
 }
 batch(keys)
 legends.mat.transparent=true
 const decal=shape(kb,new T.PlaneGeometry(4.4,1.46),legends.mat,0,.237,0);decal.rotation.x=-pi/2;decal.castShadow=false
 box(ret,0xc1370c,0,0,0,.57,.194,.26,.036)
 const legend=surface(256,96);legend.ctx.font='bold 56px monospace';legend.ctx.fillStyle='#fff6e4';legend.ctx.fillText('ENTER',39,66);legend.mat.transparent=true
 const top=shape(ret,new T.PlaneGeometry(.54,.21),legend.mat,0,.098,0);top.rotation.x=-pi/2;top.castShadow=false
 cord(root,0x554e42,[[1.82,.25,3.04],[2.36,.19,2.66],[2.45,.13,1.69],[2.13,.2,.95],[1.91,.22,.88]],.045)
 let start=-1,stamp='',mode='ready'
 function draw(lines,sy,blink){
  const tag=lines.join('|')+blink+sy.toFixed(2)
  if(tag===stamp)return
  stamp=tag;ctx.clearRect(0,0,960,700)
  ctx.save();ctx.beginPath();ctx.roundRect(0,0,960,700,130);ctx.clip()
  ctx.translate(480,350);ctx.scale(1,sy);ctx.translate(-480,-350)
  const bg=ctx.createRadialGradient(470,340,30,480,330,562)
  bg.addColorStop(0,'#12392c');bg.addColorStop(.73,'#0b221b');bg.addColorStop(1,'#0a150f00')
  ctx.fillStyle=bg;ctx.fillRect(0,0,960,700)
  ctx.font='bold 55px monospace';ctx.fillStyle='#aeffb0';ctx.shadowColor='#4fff79';ctx.shadowBlur=10
  for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],62,128+i*80,841)
  if(blink)ctx.fillRect(189,328,32,51)
  ctx.shadowBlur=0;ctx.fillStyle='#07171348'
  for(let y=0;y<700;y+=6)ctx.fillRect(0,y,960,1.9)
  ctx.restore()
  if(sy<.2&&sy>0){ctx.fillStyle='#dbffe1';ctx.fillRect(480-430*sy*5,349,860*sy*5,3)}
  tex.needsUpdate=true
 }
 return {y:1.78,z:.86,h:6.28,w:7.7,yaw:-.34,pitch:.27,
 reset(){start=-1;mode='ready';play.textContent='Press Enter';ticker.textContent='10 PRINT “HELLO, WORLD!”  ·  20 GOTO 10'},
 action(t){
   if(mode==='run'||mode==='off'){this.reset();return}
   start=t;mode='run';ticker.textContent='The Enter key broke.';play.textContent='Reset'
 },
 tick(t){
  const d=reduce.matches&&mode==='run'?2.5:(t-start)
  if(mode==='run'&&d>=3.5){mode='off';ticker.textContent='My parents pulled the plug.';play.textContent='Power on'}
  const running=mode==='run'
  ret.position.y=running?.146:.26;ret.rotation.z=running?.012:-.305
  const lines=['10 PRINT "HELLO, WORLD!"','20 GOTO 10','','RUN']
  if(running)for(let i=0;i<Math.floor(d*7);i++)lines.push('HELLO, WORLD!')
  draw(lines.slice(-7),mode==='off'?0:running?clamp((3.46-d)*3):1,mode==='ready'&&!reduce.matches&&Math.floor(t*2)%2)
  return running&&!reduce.matches
 },idle:()=>mode==='ready'}
}
const evidence=[
 ['CODE REVIEW','696 PRs','10 weeks'],
 ['TEST CONTRACT','CI passed','Jest never ran'],
 ['FIRST ESTIMATE','64% faster','2 min stuck in shell'],
 ['WRONG QUESTION','Paid clicks','Counted as organic'],
 ['CLI TO GUI','CLI engine','Chat on top'],
 ['COMPANY CHAT','38 people','3 weeks in Teams'],
 ['HANDOFF','2 decisions','Approve and merge'],
 ['PERMISSIONS','193 calls','Asked to stop at 10'],
 ['ONE TEAM','One owner','Build and operate'],
 ['DOMAIN KNOWLEDGE','5x faster?','Wrong end point'],
 ['THE FACTORY','Free runs?','Cost was hidden'],
 ['HUMAN TASTE','Empty rows','4 headless runs passed'],
 ['SMALL TEAMS','9 releases','4 days in preprod'],
 ['SHORTER JOBS','129 long runs','35% of top-tier tokens'],
 ['TOKEN COST','86–93%','Prompt cache reads'],
 ['GOOD CODE','Small modules','Less context']
]
export function receipt(root){
 shade(root,0,0,6.3,7.5)
 const ids=Array.from(document.querySelectorAll('.prose h2[id]'),e=>e.id)
 const {ctx,tex,mat}=surface(768,870)
 mat.side=T.DoubleSide
 const geom=new T.PlaneGeometry(2.32,2.64,48,72),pos=geom.attributes.position,uv=geom.attributes.uv
 const slip=shape(root,geom,mat,0,0,0);slip.castShadow=false;slip.frustumCulled=false
 let index=0,start=-1
 const link=document.createElement('a')
 function print(){
  const n=String(index+1).padStart(2,'0'),[name,claim,note]=evidence[index]
  link.textContent=n+' / 16  ·  '+name+' ↗';link.href='#'+ids[index]
  ticker.replaceChildren(link)
  ctx.fillStyle='#fffae8';ctx.fillRect(0,0,768,870)
  ctx.fillStyle='#312a20';ctx.textAlign='center'
  const line=(s,y,size)=>{ctx.font='bold '+size+'px monospace';ctx.fillText(s,384,y,692)}
  line('DOKSANBIR    /    '+n,104,46)
  line('-------------------------',168,44)
  line(name,264,57)
  line(claim,404,105)
  line(note,512,55)
  line('-------------------------',593,44)
  let x=116
  while(x<650){const step=3+(x*57+index)%11;ctx.fillRect(x,624,step,73);x+=step+6}
  line('06  11  26     ·     '+n,781,39)
  const fog=ctx.createLinearGradient(0,0,0,870);fog.addColorStop(0,'#ffdcb435');fog.addColorStop(.13,'#fffaf300');fog.addColorStop(.83,'#efe8cc06');fog.addColorStop(1,'#472e1377')
  ctx.fillStyle=fog;ctx.fillRect(0,0,768,870);tex.needsUpdate=true
 }
 const bend=t=>{
  for(let i=0;i<pos.count;i++){
   const v=uv.getY(i),p=v*t
   pos.setY(i,1.953+2.65*p-.25*p*p+(v===1&&i%2?.04:0))
   pos.setZ(i,1.246+.38*Math.sin(p*3.9)-.19*p+.019*Math.cos(8*p+pos.getX(i)*2))
   uv.setY(i,v)
  }
  pos.needsUpdate=true;geom.computeBoundingSphere()
  tex.repeat.y=t;tex.offset.y=0
 }
 return {h:6.04,w:6.6,y:2.10,z:.32,pitch:.305,yaw:-.33,
 reset(){index=Math.max(0,ids.indexOf(location.hash.slice(1)));print();bend(1);play.textContent='Print next receipt'},
 action(t,step=1){index=(index+step+16)%16;start=t;print()},
 tap(ray,t){if(ray.intersectObject(slip).length)link.click();else this.action(t)},
 tick(t){if(start<0)return false
 const amount=reduce.matches?1:clamp((t-start)*1.1)
 bend(.015+.985*(Math.floor(amount*22)+Math.pow(amount*22%1,.42))/22)
 if(amount>=1)start=-1
 return start>=0}}
}
export function timers(root){
 const deep=0x164943,red=0xe74117,brass=new T.MeshStandardMaterial({color:0xdfab58,roughness:.32,metalness:.81})
 const housing=group(root)
 shade(root,0,0,10.8,3.6,.42)
 box(housing,black,0,.183,0,7.37,.35,1.7,.13)
 box(housing,deep,0,.465,0,7.62,.46,1.81,.145)
 box(housing,brass,0,.617,0,7.52,.048,1.83,.02)
 box(housing,bone,0,.759,0,7.54,.22,1.79,.08)
 const logo=surface(960,100);logo.ctx.fillStyle='#f4e8bf';logo.ctx.font='bold 78px monospace';logo.ctx.textAlign='center';logo.ctx.fillText('D O K S A N B I R   /   9 1',480,76,900);logo.mat.transparent=true
 shape(housing,new T.PlaneGeometry(2.88,.293),logo.mat,0,.43,.921)
 for(const s of [-1,1]){
  for(let j=0;j<8;j++)box(housing,black,s*(2.55+j*.119),.448,.912,.057,.187,.02,.009)
  for(const x of [1.86,3.59]){cyl(housing,metal,x*s,.423,.916,.079,.034,true);box(housing,black,x*s,.423,.935,.111,.015,.011,0).rotation.z=.51}
 }
 const gauges=[-1,1].map((sgn,i)=>{
  const x=sgn*1.856
  const caseG=group(housing,x,2.4,0)
  caseG.rotation.x=-.11
  const disc=(radius,z,d,color)=>cyl(caseG,color,0,0,z,radius,d,true)
  const ring=(rad,z,bevel,color)=>shape(caseG,new T.TorusGeometry(rad,bevel,12,128),color,0,0,z)
  disc(1.746,0,.94,deep);disc(1.755,-.44,.114,metal);disc(1.772,.356,.154,brass)
  disc(1.74,.477,.19,metal);disc(1.671,.555,.12,black)
  ring(1.668,.569,.067,metal);ring(1.594,.61,.033,brass)
  for(let j=0;j<96;j++){
    const ang=pi*2*j/96
    box(caseG,metal,1.76*Math.sin(ang),1.76*Math.cos(ang),.4,.028,.036,.116,0).rotation.z=-ang
  }
  cyl(caseG,brass,0,1.802,0,.202,.265)
  cyl(caseG,metal,0,1.978,0,.267,.232)
  cyl(caseG,i?red:deep,0,2.126,0,.252,.1)
  for(let j=0;j<32;j++)cyl(caseG,metal,.27*Math.cos(j*pi/16),1.99,.27*Math.sin(j*pi/16),.014,.197)
  for(const v of [-1,1]){
   const lever=group(caseG);lever.rotation.z=.64*v
   cyl(lever,metal,0,1.82,0,.138,.253);cyl(lever,black,0,1.969,0,.186,.126)
  }
  const {ctx,tex,mat}=surface(1024,1024)
  shape(caseG,new T.CircleGeometry(1.574,128),mat,0,0,.619).castShadow=false
  const ink=i?'#fff2ce':'#223b36',paper=i?'#103e3d':'#fff0ce'
  function paint(max,amount){
   ctx.fillStyle=paper;ctx.fillRect(0,0,1024,1024);ctx.textAlign='center';ctx.textBaseline='middle'
   for(let k=0;k<=100;k++){
    const a=(-.78+k*.0156)*pi,L=k%10===0?61:k%5===0?47:22
    ctx.fillStyle=k>85?'#e85725':ink
    ctx.save();ctx.translate(512,512);ctx.rotate(a);ctx.fillRect(-3,-490,k%5?4:9,L);ctx.restore()
    if(k%10===0){ctx.font='bold 62px monospace';ctx.fillText(String(max*k/100),512+369*Math.sin(a),512-369*Math.cos(a))}
   }
   ctx.fillStyle=ink;ctx.font='bold 65px monospace';ctx.fillText(i?'AFTER':'BEFORE',512,320)
   ctx.font='bold 40px monospace';ctx.fillText('SECONDS',512,393)
   ctx.fillStyle='#151d19';ctx.beginPath();ctx.roundRect(245,700,534,140,23);ctx.fill()
   ctx.fillStyle='#ffdaa3';ctx.font='bold 101px monospace';ctx.fillText(Math.round(amount*1000)+' ms',512,776)
   ctx.fillStyle=ink;ctx.font='bold 39px monospace';ctx.fillText('TIMER   0'+(i+1),512,910)
   tex.needsUpdate=true
  }
  const arm=group(caseG,0,0,.696)
  box(arm,red,0,.52,0,.049,1.80,.037,.015)
  box(arm,red,0,-.23,0,.116,.31,.052,.025)
  disc(.164,.743,.122,black);disc(.105,.811,.042,brass);disc(.056,.844,.033,metal)
  const shine=surface(512,512),grad=shine.ctx.createLinearGradient(200,0,323,512)
  grad.addColorStop(0,'#ffffff4c');grad.addColorStop(.38,'#ffffff08');grad.addColorStop(.39,'#ffffff00');grad.addColorStop(.93,'#fffef00c');grad.addColorStop(1,'#ffebc43d')
  shine.ctx.fillStyle=grad;shine.ctx.fillRect(0,0,512,512);shine.mat.transparent=true;shine.mat.depthWrite=false
  shape(caseG,new T.CircleGeometry(1.566,100),shine.mat,0,0,.87).castShadow=false
  return {arm,paint}
 })
 batch(housing)
 let real=false,start=-1
 function set(){
  ticker.textContent=real?'Gallery ready · 375 → 1,070 ms with third parties blocked':'First report · 4.20 → 0.84 s · Stopped at placeholder'
  play.textContent=real?'Show initial report':'Time the actual gallery'
 }
 return {y:2.29,z:0,h:5.55,w:8.61,pitch:.177,yaw:-.181,
  reset(){real=false;start=-1;set()},
  action(t){real=!real;start=t;set()},
  tick(t){
   const max=real?2:5,values=real?[.375,1.07]:[4.2,.84]
   let active=false
   for(const [j,gauge] of gauges.entries()){
    const v=reduce.matches||start<0?values[j]:Math.min(values[j],(t-start))
    gauge.arm.rotation.z=(.78-1.56*v/max)*pi
    if(gauge.value!==v){gauge.paint(max,v);gauge.value=v}
    if(v<values[j])active=true
   }
   return active
  }}
}

