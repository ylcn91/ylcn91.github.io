import * as T from 'three'
import {bone,cream,black,dark,steel,orange,amber,teal,mint,white,group,shape,box,cyl,sphere,cord,display,label,dial,panel} from './kit.js'
const tau=Math.PI*2
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
function feet(g,w,d){
  for(const x of [-1,1])for(const z of [-1,1])box(g,dark,w*.37*x,.09,d*.37*z,.37,.18,.34,.05)
}
function bolt(g,x,y,z){
  cyl(g,steel,x,y,z,.064,.035,true)
  box(g,black,x,y,z+.018,.08,.018,.009,0).rotation.z=.6
}
function printer(g){
  const face=panel(g,3.48,2.41,1.12)
  box(face,dark,0,.08,0,2.92,.63,.05,.06)
  label(face,-.38,.09,.028,1.77,.39,'RECEIPTS / 16')
  dial(face,1.11,.07,.046,.17,orange)
  for(let i=0;i<4;i++)box(face,teal,.64,.25-.12*i,.13,.26,.061,.105)
  box(g,steel,0,1.46,-.3,2.96,.2,1.14,.08)
  box(g,dark,0,1.56,-.27,2.86,.17,.42,.08)
  cyl(g,teal,0,1.65,-.33,.16,2.68).rotation.z=Math.PI/2
  const paper=group(g,0,1.59,-.12)
  const geo=new T.PlaneGeometry(2.14,2.3,1,48)
  const pos=geo.attributes.position
  const c=document.createElement('canvas')
  c.width=560;c.height=600
  const pen=c.getContext('2d')
  pen.fillStyle='#fff6de';pen.fillRect(0,0,560,600)
  pen.fillStyle='#22221f';pen.font='bold 56px monospace'
  pen.fillText('696 PRs',48,108)
  pen.font='34px monospace';pen.fillText('10 WEEKS / REVIEW',48,167)
  pen.fillText('----------------------',48,220)
  pen.fillText('QA SENT BACK',48,285)
  pen.font='bold 57px monospace';pen.fillText('1 IN 5',48,360)
  seq(82,i=>pen.fillRect(48+5.48*i,418,(i*17)%5,69))
  seq(16,i=>{pen.fillStyle='#c4bdae';for(const x of [13,546])pen.fillRect(x,i*38,9,16)})
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  shape(paper,geo,new T.MeshStandardMaterial({map,side:T.DoubleSide}),0,0,0)
  g.userData.lift=.46;g.userData.room=1.26
  return (t,k)=>{
    const ht=1.14+k*1.13+.05*Math.sin(t*2)
    for(let i=0;i<pos.count;i++){
      const u=geo.attributes.uv.getY(i)
      pos.setY(i,u*ht);pos.setZ(i,-u*u*(.74+.14*Math.cos(t*2)))
    }
    map.repeat.y=ht/2.3;map.offset.y=1-map.repeat.y
    pos.needsUpdate=true;geo.computeVertexNormals()
  }
}
function camera(g){
  feet(g,3.8,2.2)
  box(g,black,0,.48,0,3.88,.72,2.4,.16)
  box(g,cream,0,1.55,-.06,3.77,1.62,2.13,.21)
  box(g,dark,0,1.56,1.01,3.31,1.21,.17,.11)
  box(g,bone,-.1,2.49,-.3,2.93,.56,1.35,.14)
  box(g,dark,-.78,2.49,.38,1,.35,.08,.05)
  box(g,mint,-.78,2.49,.43,.83,.24,.04)
  const exposure=display(g,.59,2.5,.385,1.29,.28)
  cyl(g,orange,-1.22,1.5,1.15,.225,.19,true)
  for(const [r,z,c] of [[.72,1.14,steel],[.655,1.24,black],[.56,1.32,dark],[.47,1.4,teal],[.38,1.43,black],[.24,1.45,0x21423e]])cyl(g,c,0,1.56,z,r,.12,true)
  sphere(g,white,-.14,1.68,1.52,.068)
  seq(32,i=>{const a=i*tau/32;box(g,steel,.61*Math.cos(a),1.56+.61*Math.sin(a),1.31,.05,.019,.04,0).rotation.z=a})
  for(let i=0;i<5;i++)box(g,[orange,amber,cream,teal,mint][i],.98+i*.1,1.57,1.108,.102,.88,.03,0)
  box(g,steel,0,.43,1.19,2.86,.18,.07)
  box(g,black,0,.43,1.235,2.68,.112,.027)
  const out=group(g,0,.43,1.22)
  out.rotation.x=.13
  box(out,white,0,0,.87,2.35,.028,2.14,0)
  box(out,steel,0,.017,.78,2.16,.01,1.75,0)
  const photo=group(out,0,.03,.78)
  box(photo,teal,0,0,0,2.15,.014,1.73,0)
  cyl(photo,amber,.54,.02,-.35,.236,.012)
  for(const [x,z,s,c] of [[-.34,.03,1.16,dark],[.39,.22,.9,black]]){
    const path=new T.Shape()
    path.moveTo(x-s*.58,0);path.lineTo(x,s*.78);path.lineTo(x+s*.58,0)
    shape(photo,new T.ShapeGeometry(path),c,0,.039+z*.02,.8).rotation.x=-Math.PI/2
  }
  const placeholder=group(out,0,.04,.72)
  box(placeholder,0xe1ded4,0,0,0,2.14,.014,1.57,0)
  label(placeholder,0,.018,0,1.7,.38,'LOADING...',true,'#e1ded4','#56534c')
  return (t,k)=>{
    exposure([k<.48?'LOADING':'PHOTO READY'],'#ded3bb','#332f29')
    out.position.z=1.05+(k-1)*.69+.07*Math.sin(t*2)
    placeholder.visible=k<.48;photo.visible=k>=.48
  }
}
function rack(g,type){
  const count=type==='debt'?4:3
  const labels=type==='debt'?['LEGACY','DATA','MODEL','DEBT']:['DATA','LLM','APPS']
  const units=seq(count,i=>{
    const part=group(g,0,.08+i*.73,0)
    box(part,black,0,.085,0,3.72,.17,2.29,.08)
    box(part,i===count-1?orange:bone,0,.4,0,3.82,.58,2.41,.085)
    label(part,-1.07,.41,1.209,1.04,.296,labels[i])
    for(let j=0;j<13;j++)box(part,dark,-.25+j*.102,.409,1.21,.048,.274,.022,0)
    cyl(part,mint,1.32,.402,1.22,.071,.039,true)
    bolt(part,1.66,.41,1.227)
    seq(16,j=>box(part,black,1.91,.43,(j-7.5)*.114,.016,.269,.044,0))
    if(type==='debt')cord(part,[orange,dark,teal,bone][i],[[1.88,.42,.51],[2.32,.35,.65],[2.48,.17,-.36],[1.88,.42,-.59]],.051)
    return part
  })
  g.userData.room=1.17;g.userData.lift=.25
  return (t,k)=>units.forEach((part,i)=>{
    part.position.y=.06+i*(.74+.35*k)+.038*i*Math.sin(t*1.8+i)
    part.rotation.y=type==='debt'?(.22*Math.sin(i*5+t*.51)*(1-k)):.08*k*i
  })
}
function patch(g){
  const face=panel(g,4,1.66,2.34)
  const read=display(face,0,.85,.01,2.1,.32)
  const pulse=sphere(face,new T.MeshBasicMaterial({color:0xffc24c}),0,0,0,.096)
  pulse.userData.mobile=true
  const wires=seq(5,i=>{
    const x=(i-2)*.63
    const socket=group(face,x,-.69,.04)
    for(const [parent,dy] of [[face,.42],[socket,0]]){
      const u=parent===face?x:0
      cyl(parent,black,u,dy,.034,.17,.12,true)
      cyl(parent,steel,u,dy,.11,.105,.12,true)
    }
    return {x,socket,color:[orange,teal,black,amber,dark][i]}
  })
  let old=-1
  return (t,k)=>{
    const stage=Math.floor(t*.8)%3
    read([k<.5?'PATCH / I-O':['01  PLAN','02  BUILD','03  REVIEW'][stage]])
    pulse.visible=k>.56
    if(pulse.visible)pulse.position.copy(wires[stage*2].socket.wire.geometry.parameters.path.getPointAt(t*.8%1))
    if(Math.abs(old-k)<.004)return
    old=k
    wires.forEach(({x,socket,color},i)=>{
      const end=x*(2*k-1)
      socket.position.x=end
      if(socket.wire){face.remove(socket.wire);socket.wire.geometry.dispose()}
      socket.wire=cord(face,color,[[x,.42,.15],[x,.29,.4],[(x+end)/2,-.17,.51+i*.094],[end,-.72,.35],[end,-.69,.21]],.067)
      socket.wire.userData.mobile=true
    })
  }
}
function computer(g,type){
  const game=type==='console'
  const h=game?3.42:2.93,w=game?2.46:3.78
  feet(g,w,1.44)
  box(g,dark,0,h/2+.1,-.28,w,h,game?.61:1.61,.22)
  box(g,game?teal:bone,0,h/2+.12,.46,w+.08,h,.83,.19)
  const y=game?2.3:1.68
  box(g,dark,0,y,.87,w-.34,game?1.77:2.16,.19,.15)
  const read=display(g,0,y,.98,w-.6,game?1.42:1.86)
  if(game){
    box(g,black,-.57,.76,.918,.62,.171,.095)
    box(g,black,-.57,.76,.923,.18,.63,.09)
    for(let i=0;i<2;i++)cyl(g,i?orange:amber,.4+i*.396,.68+i*.15,.93,.17,.15,true)
    for(let i=0;i<8;i++)box(g,black,.5+i*.07,.32,.878,.036,.18,.02,0)
  }else{
    label(g,-.92,.4,.883,1.1,.22,'BASIC  01')
    dial(g,1.32,.418,.88,.114,orange)
    const keyboard=group(g,0,.176,1.7)
    keyboard.rotation.x=.11
    box(keyboard,bone,0,0,0,3.84,.2,1.36,.055)
    for(let r=0;r<4;r++)for(let i=0;i<13;i++)
      box(keyboard,r===2&&i===12?orange:i%12===0?dark:cream,(i-6)*.278,.17,(r-1.5)*.295,.257,.135,.26,.03)
  }
  return (t,k)=>{
    const cursor=t%1.1<.55?'_':' '
    if(game){
      const path=k>.5?'##  . . .  ##':' .   #.#   . '
      read([' SEARCH 0'+(k>.5?2:1),path,' .  '+'.'.repeat(Math.floor(t*4)%7)+'  . ','---  >'+cursor],'#afbf81','#162a24')
    }else read(k<.5?['10 PRINT "HELLO, WORLD!"','20 GOTO 10','> RUN'+cursor]:seq(4,i=>i===3?'HELLO, WORLD!'.slice(0,Math.floor(t*16)%15):'HELLO, WORLD!'),'#152927','#9fffaa')
  }
}
function radar(g){
  const face=panel(g,3.54,2.1,.71)
  label(face,-.32,0,.01,1.83,.36,'NEWS RADAR')
  dial(face,1.12,0,.03,.18,orange)
  cyl(g,black,0,1,0,.71,.22);cyl(g,teal,0,1.31,0,.29,.6)
  const head=group(g,0,2.28,0)
  const parabola=new T.LatheGeometry(seq(25,i=>new T.Vector2(i*.065,i*i*.00123)),64)
  const dish=shape(head,parabola,cream,0,0,0)
  dish.material.side=T.DoubleSide
  shape(head,new T.TorusGeometry(1.56,.045,8,60),orange,0,.709,0).rotation.x=Math.PI/2
  for(let i=0;i<6;i++){
    const a=i*tau/6
    cord(head,steel,[[1.55*Math.cos(a),.7,1.55*Math.sin(a)],[0,1.43,0]],.021)
  }
  cyl(head,dark,0,1.45,0,.118,.27)
  sphere(head,orange,0,1.61,0,.112)
  head.rotation.x=.77
  return (t,k)=>{head.rotation.order='YXZ';head.rotation.y=Math.sin(t*1.12)*1.16*(1-k)+k*.12}
}
function store(g){
  const stand=panel(g,3.64,2.4,.36)
  box(g,bone,0,1.6,-.3,3.17,2.25,1.67,.08)
  box(g,teal,0,1.43,.56,2.8,1.49,.078)
  for(const x of [-1.37,-.43,.43,1.37])box(g,black,x,1.43,.62,.068,1.5,.05)
  box(g,dark,0,2.87,-.21,3.49,.52,1.98,.068)
  label(g,0,2.87,.79,2.27,.34,'SOLO SOFTWARE')
  const awning=group(g,0,2.57,.53)
  for(let i=0;i<11;i++){
    const x=(i-5)*.31,col=i%2?white:orange
    box(awning,col,x,0,.51,.31,.074,1.06,.02)
    cyl(awning,col,x,-.041,1.03,.144,.11,true)
  }
  const notice=display(stand,0,0,.02,1.2,.26)
  return (t,k)=>{awning.rotation.x=1.42-k*1.13+.04*Math.cos(t*2.3);notice([k>.6?'OPEN':'CLOSED'],k>.6?'#16664b':'#2a2b24')}
}
function office(g){
  const face=panel(g,3.72,2.24,.46)
  label(face,0,0,.015,1.64,.25,'ORG CHART')
  const floors=seq(4,i=>{
    const floor=group(g)
    const w=3.38-i*.44
    box(floor,i===3?orange:steel,0,.25,0,w,.48,1.94,.032)
    box(floor,cream,0,.52,0,w+.21,.098,2.07)
    seq(8-i,j=>box(floor,j===i?amber:dark,(j-(7-i)/2)*.38,.25,.98,.29,.31,.026,.013))
    seq(4,j=>box(floor,teal,w/2,.25,(j-1.5)*.41,.037,.32,.29))
    return floor
  })
  return (t,k)=>floors.forEach((floor,i)=>{
    floor.position.y=.77+i*(.59-.371*k)+.04*Math.sin(i+t)*i
    floor.position.x=(i-1.5)*.49*k
  })
}

function inspector(g,type){
  const testing=type==='test'
  const face=panel(g,4.14,2.4,.63)
  const text=display(face,-.27,0,.02,2.38,.37)
  dial(face,1.44,0,.014,.16,orange)
  box(g,dark,0,1,0,3.68,.22,2.12)
  box(g,white,0,1.15,0,2.8,.069,1.87,.045)
  seq(7,i=>box(g,i===3?orange:teal,-.34+Math.sin(i*7)*.24,1.195,(i-3)*.218,1.85-i%3*.32,.015,.093,0))
  if(testing){
    for(let x of [-1.62,1.62])cyl(g,steel,x,1.96,-.42,.102,2.14)
    box(g,teal,0,3.07,-.42,3.65,.38,.61,.084)
    const press=group(g,0,2.32,0)
    cyl(press,dark,0,.61,-.42,.22,1.37)
    box(press,bone,0,0,0,2.46,.55,1.74,.11)
    const gate=box(press,orange,0,0,.89,1.95,.22,.07)
    gate.material=gate.material.clone()
    gate.userData.mobile=true
    const badge=display(press,0,0,.918,1.44,.18)
    return (t,k,phase=0)=>{
      badge([['FAIL','PASS','PASS'][phase]],k<.5?'#bf3414':'#19655c','#ffffff')
      gate.material.color.set(k<.5?orange:teal)
      press.position.y=2.36-.82*k+.1*Math.sin(t*3)
      text([['RED / FAIL','GREEN / PASS','REFACTOR'][phase]])
    }
  }
  const lens=group(g,-.22,1.93,.24)
  lens.rotation.x=-.55
  shape(lens,new T.TorusGeometry(.94,.119,12,64),black,0,0,0)
  shape(lens,new T.TorusGeometry(.84,.031,8,64),steel,0,0,.026)
  const glass=new T.MeshPhongMaterial({color:0x82ecde,transparent:true,opacity:.29,shininess:75,side:T.DoubleSide})
  cyl(lens,glass,0,0,0,.83,.058,true)
  const ring=group(lens);ring.rotation.z=.88
  cyl(ring,orange,0,-1.64,0,.166,1.33)
  cyl(ring,steel,0,-1.09,0,.18,.18)
  const page=document.createElement('canvas')
  page.width=1024;page.height=680
  const ctx=page.getContext('2d')
  ctx.fillStyle='#fff9e8';ctx.fillRect(0,0,1024,680)
  ctx.font='bold 64px monospace'
  for(const [i,row] of ['function accept(n) {','  const max = 100','  return n < max','}','test(100)'].entries()){
    ctx.fillStyle=i===2?'#b43913':'#17473e'
    ctx.fillText(row,91,110+i*116)
  }
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace
  const paper=shape(g,new T.PlaneGeometry(2.8,1.87),new T.MeshBasicMaterial({map,toneMapped:false}),0,1.212,0)
  paper.rotation.x=-Math.PI/2
  const loupe=map.clone()
  loupe.repeat.set(.42,.62)
  const zoom=shape(lens,new T.CircleGeometry(.827,72),new T.MeshBasicMaterial({map:loupe,toneMapped:false}),0,0,.039)
  zoom.castShadow=false
  const shine=shape(lens,new T.CircleGeometry(.825,72),new T.MeshBasicMaterial({color:0x83ffdd,transparent:true,opacity:.095}),0,0,.053)
  shine.castShadow=false
  return (t,k)=>{
    lens.position.x=-.28+.61*Math.sin(1.53*t)*(1-k)
    lens.position.y=1.98+.24*k
    loupe.offset.set(.30+.23*lens.position.x+.023*k,.255)
    loupe.repeat.set(.42-.085*k,.62-.125*k)
    text([k<.5?'CHECK DIFF':'100 < 100 ?'])
  }
}
function robot(g,x,y,z,color,size=1){
  const body=group(g,x,y,z);body.scale.setScalar(size)
  box(body,dark,0,.225,0,.78,.42,.68,.14)
  box(body,color,0,.34,0,.93,.47,.74,.128)
  box(body,black,0,.65,0,.43,.23,.43)
  const head=group(body,0,1.04,0)
  box(head,bone,0,0,0,1.18,.91,.887,.225)
  box(head,black,0,.03,.413,1.04,.63,.161,.16)
  const eyes=group(head,0,.065,.513)
  for(let side of [-1,1]){
    box(eyes,mint,side*.225,0,0,.118,.232,.051,.026)
    cyl(head,color,.592*side,.03,0,.198,.14).rotation.z=Math.PI/2
    box(body,dark,.55*side,.31,0,.191,.38,.42,.074)
  }
  cyl(head,steel,-.34,.55,0,.032,.285)
  sphere(head,color,-.34,.72,0,.088)
  return (t,talk)=>{
    head.rotation.y=.44*Math.sin(t*1.47)*talk
    head.position.y=1.04+.055*Math.cos(t*3.5)*talk
    eyes.scale.y=.08+.92*Math.min(1,Math.abs(Math.sin(.75+t*1.21))*13)
  }
}
function agents(g,type){
  const shared=type==='relay',dev=type==='devbox'
  const face=panel(g,4.82,2.42,.67)
  const read=display(face,0,0,.017,3.36,.417)
  const bots=shared?[robot(g,0,.96,-.25,orange,1.24)]:
    seq(dev?3:2,i=>robot(g,(i-(dev?1:.5))*1.49,.96,0,[orange,teal,amber][i],dev?.94:1))
  const status=group(g,0,2.94,0)
  if(dev){
    for(let i=0;i<3;i++)label(g,(i-1)*1.49,.98,.829,1.23,.38,['REVIEW','QA','WATCH'][i],true)
  }else if(shared){
    for(let i=0;i<6;i++){
      const a=i*tau/6
      const x=Math.cos(a)*2,z=Math.sin(a)*.95
      box(g,steel,x,1.14,z,.43,.35,.46,.055)
      box(g,teal,x,1.34,z,.36,.063,.39)
      cord(g,black,[[0,1,-.24],[x*.52,1.1,z*.52],[x,1.2,z]],.032)
    }
    sphere(status,orange,0,0,0,.16)
  }else{
    box(status,teal,0,0,0,1.31,.66,.35,.158)
    for(let i=0;i<3;i++)sphere(status,white,(i-1)*.296,0,.181,.066)
    box(status,teal,-.34,-.285,0,.245,.245,.15).rotation.z=Math.PI/4
  }
  return (t,k)=>{
    bots.forEach((bob,i)=>bob(t+i*1.8,type==='chat'?1-k:1))
    if(dev)read([k<.5?'REVIEW / QA / WATCH':'MEDIAN TEST   8.2h > 2.2h'])
    else if(shared){
      read([k<.5?'ONE AGENT / 32 ROOMS':'PERSON + ROOM ACCESS'])
      const i=Math.floor(t/1.4)%6,a=tau*i/6,r=(t%1.4)/1.4
      status.position.set(2*r*Math.cos(a),1.55+Math.sin(r*Math.PI)*.62,.95*r*Math.sin(a))
      status.visible=k>.5
    }else{
      status.position.set(Math.sin(t*1.94)*.84,3.09+.078*Math.cos(t*3),0)
      status.scale.setScalar(1-k)
      read([k<.5?'CHANNEL OPEN':'MUTED'])
    }
  }
}
function dispatcher(g){
  const face=panel(g,4.9,2.61,.88)
  const read=display(face,-.25,0,.026,3.32,.53)
  dial(face,1.97,0,.05,.17,orange)
  for(const x of [-1.9,1.9]){
    box(g,steel,x,1.9,0,.74,1.56,1.9,.092)
    box(g,bone,x,1.94,.114,.746,1.53,1.83,.091)
    for(let i=0;i<5;i++)box(g,dark,x,1.44+i*.237,1.04,.47,.075,.035)
  }
  for(let row=0;row<2;row++){
    const y=1.59+row*.697
    box(g,steel,0,y-.155,0,3.06,.067,.95)
    for(let j=0;j<16;j++)cyl(g,black,(j-7.5)*.188,y-.101,0,.072,.84,true)
    for(const s of [-1,1])box(g,teal,0,y-.1,s*.46,3.1,.17,.056)
  }
  const slots=seq(5,i=>{
    const y=1.65
    box(g,black,0,y,0,3.09,.046,.18,.02)
    const p=group(g,0,y,0)
    box(p,i%2?orange:teal,0,0,0,.29,.18,.47,.043)
    return p
  })
  const parcel=group(g,0,2.53,0)
  box(parcel,teal,0,0,0,.92,.548,.87,.065)
  label(parcel,0,0,.44,.82,.36,'SCRIPT')
  return (t,k)=>{
    const wave=(.5+t*.43)%1
    slots.forEach((p,i)=>{
      p.position.x=-1.5+3*((wave+i*.205*(1-k))%1)
      p.scale.setScalar(1-.52*k)
    })
    parcel.position.x=(wave-.5)*2.24
    parcel.scale.setScalar(.58+.42*k)
    read([k<.5?'MCP / DIRECT  48 s':'MCP / SCRIPT  32 s'])
  }
}
export function build(g,type){
  switch(type){
    case 'camera':return camera(g)
    case 'debt':case 'enterprise':return rack(g,type)
    case 'patch':return patch(g)
    case 'receipt':return printer(g)
    case 'basic':case 'console':return computer(g,type)
    case 'radar':return radar(g)
    case 'office':return office(g)
    case 'store':return store(g)
    case 'proof':case 'test':return inspector(g,type)
    case 'devbox':case 'chat':case 'relay':return agents(g,type)
    case 'batch':return dispatcher(g)
    default:throw new Error('Unknown essay model '+type)
  }
}
