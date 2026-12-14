import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {box,group,cyl,shape,label,batch} from './kit.js'

const jokes=[['git blame','It was me.'],['Job title','Wizard.']]
const pi=Math.PI
const finish=(color,roughness,metalness)=>new T.MeshStandardMaterial({color,roughness,metalness})
const enamel=finish(0x115d56,.36,.34)
const dark=finish(0x172021,.56,.27)
const chrome=finish(0xd7d1c2,.26,.91)
const gold=finish(0xe9ac54,.34,.75)
const red=finish(0xd43812,.35,.08)
const cap=finish(0xffeaca,.56,.02)

function build(root){
  const chassis=group(root)
  const carriage=group(root,0,1.48,-1.05)
  const brassRod=(parent,x,y,z,r,w,material=chrome)=>{
    const shaft=cyl(parent,material,x,y,z,r,w)
    shaft.rotation.z=pi/2
    return shaft
  }
  for(const x of [-1.68,1.68])for(const z of [-1.35,1.34]){
    cyl(chassis,dark,x,.116,z,.189,.22)
  }
  box(chassis,dark,0,.226,0,4.27,.23,3.44,.104)
  box(chassis,enamel,0,.365,0,4.31,.285,3.51,.123)
  box(chassis,chrome,0,.438,0,4.305,.04,3.484,.018)
  box(chassis,enamel,0,.735,-.899,4.28,.974,1.81,.175)
  box(chassis,dark,0,1.155,-.868,4.12,.29,1.55,.128)
  box(chassis,enamel,0,.97,-.155,4.28,.688,.75,.165)
  box(chassis,gold,0,1.008,.221,3.95,.024,.025)
  for(let i=0;i<39;i++){
    const a=(i-19)*.066
    const stem=box(chassis,chrome,Math.sin(a)*1.38,1.333,-.996+.69*Math.cos(a),.031,.12,.368,.008)
    stem.rotation.y=a
  }
  for(const s of [-1,1]){
    box(chassis,enamel,s*1.992,.627,.922,.302,.51,1.83,.092).rotation.x=.177
    for(let j=0;j<9;j++)box(chassis,dark,s*2.142,.77,-.49-.125*j,.02,.39,.058,.009)
    cyl(chassis,chrome,1.767*s,1.018,.213,.047,.036,true)
    cyl(chassis,dark,s*1.169,1.377,-.512,.338,.09)
    cyl(chassis,red,s*1.169,1.435,-.512,.29,.06)
    cyl(chassis,dark,s*1.169,1.483,-.512,.345,.049)
    cyl(chassis,chrome,s*1.169,1.526,-.512,.067,.062)
    box(chassis,chrome,s*.096,1.558,-.69,.048,.275,.078)
  }
  box(chassis,red,0,1.50,-.59,2.4,.091,.046)
  box(chassis,dark,0,.55,.903,3.87,.18,1.55,.06).rotation.x=.161
  box(chassis,enamel,0,.533,1.72,4.198,.343,.21,.086)
  box(chassis,gold,0,.532,1.828,3.95,.026,.018,.008)
  box(chassis,gold,0,.53,1.848,.54,.286,.043,.032)
  label(chassis,0,.53,1.872,.482,.245,'91',false,'#182421','#ffdf95')
  // The paper, platen, guide rail and return handle move as a unit.
  box(carriage,enamel,0,-.12,-.264,4.29,.578,.82,.094)
  brassRod(carriage,0,0,0,.259,4.21,dark)
  brassRod(carriage,0,.209,.313,.031,4.28)
  box(carriage,chrome,0,-.031,.285,4.08,.124,.032)
  for(let j=-22;j<=22;j++)box(carriage,dark,j*.09,-.021,.308,.017,j%5?.048:.098,.01,0)
  for(const s of [-1,1]){
    box(carriage,enamel,s*2.125,.008,-.033,.143,.56,.643,.058)
    brassRod(carriage,s*2.278,0,0,.088,.25)
    brassRod(carriage,s*2.426,0,0,.184,.229,dark)
    brassRod(carriage,s*2.552,0,0,.111,.025)
    for(let i=0;i<3;i++)brassRod(carriage,s*(2.357+i*.063),0,0,.193,.021)
    brassRod(carriage,s*1.28,.20,.328,.082,.18,dark)
  }
  const handle=group(carriage,-2.08,.22,0)
  box(handle,chrome,-.163,.119,0,.468,.065,.1).rotation.z=-.62
  box(handle,chrome,-.362,.257,.464,.08,.065,1.05)
  box(handle,red,-.366,.26,1.051,.233,.111,.37,.048)
  batch(chassis)
  // One small atlas for all of the key legends.
  const atlas=document.createElement('canvas')
  atlas.width=atlas.height=512
  const ink=atlas.getContext('2d')
  ink.font='bold 47px monospace'
  ink.textBaseline='middle';ink.textAlign='center';ink.fillStyle='#212825'
  const map=new T.CanvasTexture(atlas);map.anisotropy=4
  const legends=new T.MeshBasicMaterial({map,transparent:true})
  const keys=new Map()
  let index=0
  for(const [row,letters] of ['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM.,'].entries()){
    for(const [j,ch] of [...letters].entries()){
      const x=(j-(letters.length-1)/2)*.351
      const key=group(root,x,.965-row*.092,.406+row*.321)
      keys.set(ch,key)
      cyl(key,chrome,0,-.112,0,.037,.213)
      cyl(key,dark,0,0,0,.154,.116)
      cyl(key,chrome,0,.061,0,.155,.039)
      cyl(key,cap,0,.09,0,.129,.035)
      const geo=new T.PlaneGeometry(.18,.18)
      const u=index%8,v=Math.floor(index/8)
      ink.fillText(ch,u*64+32,v*64+34)
      for(let i=0;i<4;i++){
        const uv=geo.attributes.uv
        uv.setXY(i,(u+uv.getX(i))/8,(7-v+uv.getY(i))/8)
      }
      const letter=shape(key,geo,legends,0,.111,0)
      letter.castShadow=false;letter.rotation.x=-pi/2
      index++
    }
  }
  const space=group(root,0,.745,1.619)
  box(space,cap,0,0,0,2.58,.13,.221,.052)
  keys.set(' ',space)
  const sheet=document.createElement('canvas')
  sheet.width=900;sheet.height=495
  const paper=new T.CanvasTexture(sheet);paper.colorSpace=T.SRGBColorSpace
  const ctx=sheet.getContext('2d')
  const page=new T.PlaneGeometry(3.06,1.69,1,24)
  const pos=page.attributes.position
  for(let i=0;i<pos.count;i++){
    const t=page.attributes.uv.getY(i)
    pos.setXYZ(i,pos.getX(i),t*1.69,.265-.16*t-.32*t*t)
  }
  page.computeVertexNormals()
  const pageMesh=shape(carriage,page,new T.MeshStandardMaterial({map:paper,side:T.DoubleSide,roughness:1}),0,.07,0)
  pageMesh.castShadow=false
  const feed=group(root,0,1.35,-.33)
  box(feed,chrome,0,0,-.214,.037,.051,.52)
  box(feed,dark,0,.028,-.472,.081,.07,.106)
  const offsets=new Map([...keys].map(([ch,key])=>[ch,key.position.y]))
  let printed=''
  return (joke,elapsed)=>{
    const [prompt,answer]=jokes[joke]
    const step=.155
    const tick=elapsed/step
    const returning=tick<prompt.length+3
    const line=returning?prompt:answer
    const cursor=returning?tick:tick-prompt.length-3
    const n=Math.min(line.length,Math.floor(cursor+.45))
    const roll=T.MathUtils.smoothstep(tick,prompt.length,prompt.length+2.55)
    const travel=T.MathUtils.smoothstep(tick,prompt.length,prompt.length+2.9)
    const letter=cursor<line.length?line[Math.floor(cursor)].toUpperCase():''
    const hit=Math.sin(pi*(cursor%1))**2
    const x=(line.length/2-n)*.212
    const rest=T.MathUtils.smoothstep(cursor,line.length+.2,line.length+2.6)
    carriage.position.x=returning?T.MathUtils.lerp(x,answer.length*.106,travel):x*(1-rest)
    root.position.x=-carriage.position.x*.28
    handle.rotation.y=.35*Math.sin(travel*pi)
    feed.rotation.x=letter&&letter!==' '?hit*1.02:0
    for(const [ch,key] of keys)key.position.y=offsets.get(ch)-(ch===letter?hit*.092:0)
    const first=returning?prompt.slice(0,n):prompt, second=returning?'':answer.slice(0,n)
    const stamp=first+second+roll.toFixed(2)
    if(stamp===printed)return
    printed=stamp
    ctx.fillStyle='#fff9e6';ctx.fillRect(0,0,900,495)
    ctx.fillStyle='#b54428';ctx.fillRect(59,0,4,495)
    ctx.fillStyle='#232822';ctx.font='bold 104px monospace';ctx.textBaseline='middle'
    ctx.fillText(first,450-prompt.length*31,302-158*roll)
    ctx.fillStyle='#ac361b';ctx.fillText(second,450-answer.length*31,302)
    paper.needsUpdate=true
  }
}

export function mount(button){
  const canvas=button.querySelector('canvas')
  const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'})
  if(!context)return
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.07
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  const scene=new T.Scene()
  const env=new RoomEnvironment()
  const pmrem=new T.PMREMGenerator(renderer)
  scene.environment=pmrem.fromScene(env,.045).texture
  scene.environmentIntensity=.60
  env.dispose();pmrem.dispose()
  const key=new T.DirectionalLight(0xfff6e4,2.22)
  key.position.set(-4,8,5);key.castShadow=true
  key.shadow.mapSize.set(1024,1024);key.shadow.radius=4;key.shadow.normalBias=.012;key.shadow.bias=-.00025
  const rim=new T.DirectionalLight(0xffecc6,2.14);rim.position.set(3,5,-4)
  scene.add(key,rim,new T.HemisphereLight(0xfffaf0,0xdecbb2,1.1))
  const floor=new T.Mesh(new T.PlaneGeometry(18,18),new T.ShadowMaterial({color:0x312317,opacity:.13}))
  floor.rotation.x=-pi/2;floor.receiveShadow=true
  floor.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',
      'gl_FragColor.a*=1.-smoothstep(.68,.97,abs(vClipX));\n#include <tonemapping_fragment>')
    shader.fragmentShader='varying float vClipX;\n'+shader.fragmentShader
    shader.vertexShader='varying float vClipX;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nvClipX=gl_Position.x;')
  }
  const shadow=new T.Mesh(new T.PlaneGeometry(7.1,5.66),new T.ShaderMaterial({
    vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 st;void main(){vec2 p=abs(st*2.-1.);float d=pow(pow(p.x,4.)+pow(p.y,4.),.25);gl_FragColor=vec4(.17,.12,.07,.52*(1.-smoothstep(.34,.88,d)));}',
    transparent:true,depthWrite:false
  }))
  shadow.rotation.x=-pi/2;shadow.position.y=.003
  scene.add(floor,shadow)
  const root=group(scene)
  const type=build(root)
  const cam=new T.OrthographicCamera(-3.63,3.63,2.904,-2.904,.1,45)
  cam.position.set(3.2,6.7,12);cam.lookAt(0,1.37,0)
  let visible=false,frame=0,last=0,joke=0,elapsed=0,lost=false
  function schedule(){
    if(visible&&!document.hidden&&!frame&&!lost)frame=requestAnimationFrame(render)
  }
  function render(now){
    frame=0
    if(!visible||document.hidden)return
    if(last&&now-last<31){schedule();return}
    elapsed+=last?Math.min(.14,(now-last)/1000):0
    last=now
    const done=elapsed>4.1||reduce.matches
    if(done)elapsed=8
    type(joke,done?8:elapsed)
    renderer.render(scene,cam)
    button.disabled=false
    if(!done)schedule()
  }
  button.onclick=()=>{
    joke=1-joke
    document.getElementById('typed-note').textContent=jokes[joke].join('. ')
    elapsed=last=0;schedule()
  }
  new ResizeObserver(()=>{
    const w=button.clientWidth,h=button.clientHeight
    if(w&&h){
      renderer.setPixelRatio(Math.min(2.5,devicePixelRatio))
      renderer.setSize(w,h,false)
      schedule()
    }
  }).observe(button)
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    last=0;schedule()
  }).observe(button)
  document.addEventListener('visibilitychange',schedule)
  reduce.addEventListener('change',schedule)
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    lost=true;cancelAnimationFrame(frame);frame=0;button.disabled=true
  })
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;schedule()})
}
