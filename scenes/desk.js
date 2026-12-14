import {loadObject,decal} from './object.js'
import * as T from 'three'
import { monitor } from './monitor.js'
import { hardware,batch } from './hardware.js'

async function mount(){
const frame=document.querySelector('.machine')
const surface=frame.querySelector('canvas')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const screen=monitor()
const scene=new T.Scene()
const camera=new T.OrthographicCamera(-4,4,3,-3,.1,48)
const renderer=new T.WebGLRenderer({canvas:surface,alpha:true,antialias:true,powerPreference:'low-power'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const {root,disk,steam}=hardware(scene)
batch(root)
const monitorBody=await loadObject('basic')
const tube=decal(monitorBody,0,2.38,2.74,1.95,new T.MeshBasicMaterial({map:screen.texture}),26)
const assembly=new T.Group()
assembly.add(monitorBody,tube)
assembly.scale.set(.87,.82,.591)
assembly.position.set(0,.864,-.08)
root.add(assembly)
scene.add(new T.HemisphereLight(0xfff8e8,0xf3ceac,1.56))
const key=new T.DirectionalLight(0xfff6e8,2.24)
key.position.set(-4,8,5)
key.castShadow=true
key.shadow.mapSize.set(1536,1536)
Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.2,far:22})
key.shadow.normalBias=.008
key.shadow.bias=-.00035
key.shadow.radius=4
scene.add(key)
const rim=new T.DirectionalLight(0xffe2b7,1.15)
rim.position.set(1,4,-6)
scene.add(rim)
const floor=new T.Mesh(new T.PlaneGeometry(28,28),new T.ShadowMaterial({opacity:.065,color:0x483625}))
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
floor.material.onBeforeCompile = shader => {
  shader.fragmentShader = shader.fragmentShader.replace("#include <tonemapping_fragment>", "gl_FragColor.a *= 1.0-smoothstep(2.1,3.85,length(vShadowGround));\n#include <tonemapping_fragment>")
  shader.vertexShader = "varying vec2 vShadowGround;\n"+shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vShadowGround=position.xy;")
  shader.fragmentShader="varying vec2 vShadowGround;\n"+shader.fragmentShader
}
function contact(x,z,w,d,opacity,y=.006) {
  const c=document.createElement('canvas')
  c.width=c.height=160
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(80,80,2,80,80,80)
  g.addColorStop(0,'#291403');g.addColorStop(.4,'#291403cf');g.addColorStop(.72,'#29140345');g.addColorStop(1,'#29140300')
  ctx.fillStyle=g;ctx.fillRect(0,0,160,160)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const shade=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}))
  shade.rotation.x=-Math.PI/2;shade.position.set(x,y,z);scene.add(shade)
}
contact(0,.15,7,5,.41);contact(.15,0,5.9,3.4,.57);contact(-.2,2.68,5.5,1.82,.55)
contact(2.46,1.97,1.16,1.44,.47);contact(-2.49,.43,1.37,1.36,.54);contact(2.38,-.85,1.82,1.8,.47)
contact(0,0,3.85,2.45,.56,.862)
const pages=Array.from(document.querySelectorAll('.featured a'),(a,i)=>({title:a.querySelector('h3').textContent,index:'0'+(i+1),href:a.href}))
const home={href:'/alp/',title:'Alp'}
const link=frame.querySelector('.screen-link')
let current=0,angle=.86,aim=.48,pitch=.44,targetPitch=.31,down,visible=true,clock=0,previous=0,raf,changed=true
let swap=-2
function select(n){
  if(current!==n&&!motion.matches) swap=clock
  current=(n+pages.length+1)%(pages.length+1)
  const item=pages[current-1]||home
  link.href=item.href;link.textContent=item.title
  surface.setAttribute('aria-label','Open '+item.title)
  frame.dataset.disk=current
  changed=true
  start()
}
function pointer(e){
  const b=surface.getBoundingClientRect()
  return new T.Vector2((e.clientX-b.left)*2/b.width-1,1-(e.clientY-b.top)*2/b.height)
}
function draw(now){
  raf=0
  if(!visible||document.hidden)return
  const dt=Math.min(.08,(now-previous)/1000)
  if(dt<1/65 && !changed){start();return}
  previous=now
  if(!motion.matches)clock+=dt
  const easing=motion.matches?1:1-Math.exp(-dt*8)
  angle+=(aim-angle)*easing
  pitch+=(targetPitch-pitch)*easing
  const yaw=angle+(motion.matches?0:.074*Math.sin(clock*.49))
  camera.zoom=1-.12*Math.max(0,(pitch-.35)/.30)
  camera.updateProjectionMatrix()
  camera.position.set(14*Math.sin(yaw)*Math.cos(pitch),1.94+14*Math.sin(pitch),.62+14*Math.cos(yaw)*Math.cos(pitch))
  camera.lookAt(0,1.94,.62)
  const age=clock-swap
  disk.visible=age<.78
  disk.position.z=1.0+.8*Math.sin(Math.PI*Math.max(0,Math.min(1,age/.78)))
  steam.material.uniforms.now.value=clock
  steam.visible=!motion.matches
  screen.show(clock,pages[current-1])
  changed=false
  renderer.render(scene,camera)
  if(!frame.classList.contains('ready')){frame.classList.add('ready');surface.tabIndex=0}
  if(!motion.matches)start()
}
function start(){
  if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(draw)
}
new ResizeObserver(()=>{
  const {clientWidth:w,clientHeight:h}=surface
  if(!w||!h)return
  const height=Math.max(5.72,7.86*h/w)
  camera.left=-height*w/h/2;camera.right=-camera.left
  camera.top=height/2;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,1480/w))
  renderer.setSize(w,h,false);changed=true;start()
}).observe(frame)
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;start()
}).observe(frame)
document.addEventListener('visibilitychange',start)
motion.addEventListener('change',()=>{changed=true;start()})
surface.addEventListener('pointerdown',e=>{
  down={x:e.clientX,y:e.clientY,a:aim,p:targetPitch}
  surface.setPointerCapture(e.pointerId)
})
surface.addEventListener('pointermove',e=>{
  if(down) {
    aim=T.MathUtils.clamp(down.a+(down.x-e.clientX)*.009,-1.15,1.16)
    targetPitch=T.MathUtils.clamp(down.p+(e.clientY-down.y)*.004,.12,.65)
  }else if(!motion.matches&&e.pointerType==='mouse'){
    const p=pointer(e)
    const ray=new T.Raycaster()
    ray.setFromCamera(p,camera)
    surface.style.cursor=ray.intersectObject(tube).length?'pointer':'grab'
    aim=.48+p.x*.33;targetPitch=.31+p.y*.15
  }
  changed=true;start()
})
surface.addEventListener('pointercancel',()=>{down=null})
surface.addEventListener('pointerup',e=>{
  if(down && Math.hypot(down.x-e.clientX,down.y-e.clientY)<6){
    const ray=new T.Raycaster()
    ray.setFromCamera(pointer(e),camera)
    if(ray.intersectObject(tube).length)link.click()
    else select(current+1)
  }
  down=null
})
surface.addEventListener('pointerleave',()=>{if(!down){aim=.48;targetPitch=.31;changed=true;start()}})
surface.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.key===' ') {e.preventDefault();link.click()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')select(current+(e.key==='ArrowLeft'?-1:1))
})
frame.querySelectorAll('button').forEach(b=>b.onclick=()=>select(current+Number(b.value)))
surface.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  visible=false;surface.tabIndex=-1;frame.classList.remove('ready')
})
surface.addEventListener('webglcontextrestored',()=>{
  visible=true;changed=true;renderer.shadowMap.needsUpdate=true;start()
})
select(0)


}
mount().catch(error=>console.warn('Static workstation in use',error))
