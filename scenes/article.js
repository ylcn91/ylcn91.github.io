import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {loadObject} from './object.js'
import {basic,timers,receipt,shade} from './memoirs.js'
import {exhibit} from './exhibits.js'

const host=document.querySelector('[data-model]')
const id=host.dataset.model
const canvas=host.querySelector('canvas'),action=host.querySelector('[data-next]')
const orbit=host.querySelector('.orbit'),prev=host.querySelector('.previous')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const now=()=>performance.now()/1000
async function start(){
if(!canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))return
const root=new T.Group()
const model=async()=>{
 if(id==='basic'){const pc=await loadObject(id);root.add(pc);return basic(root,pc)}
 if(id==='receipt'){root.add(await loadObject(id));return receipt(root)}
 if(id==='camera')return timers(root)
 return exhibit(id,root,host)
}
const request=model()
const frame=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.05,70)

const r=new T.WebGLRenderer({alpha:true,canvas,antialias:true,powerPreference:'low-power'})
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.09
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
const sun=new T.DirectionalLight(0xfff3df,2.25)
sun.position.set(-3,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.radius=5;sun.shadow.normalBias=.007;sun.shadow.bias=-.0003
Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:.2,far:24})
const rim=new T.DirectionalLight(0xffedd6,2.3);rim.position.set(2,5,-5)
const fill=new T.DirectionalLight(0xddefff,.7);fill.position.set(6,4,4)
frame.add(sun,rim,fill,new T.HemisphereLight(0xfff8f0,0xe6d1b5,.77))
const pmrem=new T.PMREMGenerator(r),room=new RoomEnvironment()
frame.environment=pmrem.fromScene(room,.04).texture;frame.environmentIntensity=.55;room.dispose();pmrem.dispose()

const floor=new T.Mesh(new T.PlaneGeometry(50,50),new T.ShadowMaterial({opacity:.11,color:0x342418}))
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;frame.add(floor)
floor.material.onBeforeCompile=s=>{s.uniforms.res={value:new T.Vector2(canvas.width,canvas.height)};floor.userData.res=s.uniforms.res.value;s.fragmentShader='uniform vec2 res;\n'+s.fragmentShader.replace('#include <tonemapping_fragment>','vec2 q=abs(gl_FragCoord.xy/res-0.5);gl_FragColor.a*=1.-smoothstep(.37,.499,max(q.x,q.y));\n#include <tonemapping_fragment>')}

frame.add(root)
const item=await request
let angle=item.yaw,pitch=item.pitch,spin=false,last=0,drag=null,raf=0,visible=true,context=true
function update(){if(!raf&&visible&&context&&!document.hidden)raf=requestAnimationFrame(draw)}
function draw(ms){
 raf=0
 if(!visible||document.hidden||!context)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 if(ms-last*1000<23 && !reduce.matches && (spin||item.motion)){
  update()
  return
 }
 const t=ms/1000,dt=Math.min(.08,Math.max(0,t-last));last=t
 if(spin)angle+=dt*.58
 const changing=item.tick(now(),dt)
 const off=angle-item.yaw
 let field=Math.max(item.h,item.w*h/w)
 if(id==='basic'||id==='receipt'){
   field+=Math.min(1,Math.abs(Math.sin(off)))*Math.max(0,(id==='basic'?9.6:7.55)*h/w-field)
   field=Math.max(field,item.h+Math.max(0,pitch-item.pitch)*(id==='basic'?6.8:4.6)+.95*Math.sin(off)**2)
 }else field+=Math.max(0,Math.sin(pitch)*Math.abs(Math.sin(angle))*item.w*.75-item.h*.15)
 const y=item.y,z=(item.z||0)*Math.cos(off)
 cam.top=field/2;cam.bottom=-cam.top;cam.right=field*w/h/2;cam.left=-cam.right
 cam.position.set(Math.sin(angle)*Math.cos(pitch)*15,y+15*Math.sin(pitch),z+Math.cos(angle)*Math.cos(pitch)*15)
 cam.lookAt(0,y,z);cam.updateProjectionMatrix()
 floor.userData.res?.set(canvas.width,canvas.height)
 r.render(frame,cam)
 if(!host.classList.contains('ready')){
   if(r.getContext().getError()!==0)return
   host.classList.add('ready')
   canvas.tabIndex=0
 }
 if(changing||spin)update()
}
function rotate(flag){spin=flag;orbit.setAttribute('aria-pressed',String(flag));update()}
function reset(){rotate(false);angle=item.yaw;pitch=item.pitch}
function fire(step=1){reset();item.action(now(),step);update()}
action.onclick=()=>fire()
if(prev)prev.onclick=()=>fire(-1)
orbit.onclick=()=>rotate(!spin)
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);rotate(false);drag=[e.clientX,e.clientY,angle,pitch]}
canvas.onpointermove=e=>{
 if(!drag)return
 angle=drag[2]+(drag[0]-e.clientX)*.012;pitch=Math.min(.94,Math.max(.01,drag[3]+(e.clientY-drag[1])*.009));update()
}
canvas.onpointerup=e=>{
 if(!drag)return
 const distance=Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)
 drag=null
 if(distance>6)return
 if(!item.tap){fire();return}
 const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-2*(e.clientY-rect.top)/rect.height),cam)
 item.tap(ray,now());update()
}
canvas.onpointercancel=()=>drag=null
canvas.onkeydown=e=>{
 if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)fire()}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();rotate(false);angle+=e.key==='ArrowLeft'?-.31:.31;update()}
 if(e.key==='Escape')reset()
}
item.reset()
if(id==='receipt')window.addEventListener('hashchange',()=>{item.reset();update()})
if(id==='basic'){
 setInterval(()=>{if(item.idle()&&!reduce.matches)update()},500)
 document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===document.body&&visible&&!e.repeat)fire()})
}
new ResizeObserver(()=>{
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 r.setPixelRatio(Math.min(2,devicePixelRatio,1100/w));r.setSize(w,h,false);update()
}).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(canvas)
document.addEventListener('visibilitychange',update)
reduce.addEventListener('change',()=>rotate(false))
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();context=false;host.classList.remove('ready')})
canvas.addEventListener('webglcontextrestored',()=>{context=true;update()})
}
start().catch(error=>{host.classList.remove('ready');console.warn('Static illustration in use',error)})
