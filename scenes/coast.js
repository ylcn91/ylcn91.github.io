import {composition,terminal,gulls} from './study.js'
import * as T from 'three'
import atmosphere from './atmosphere.glsl'
import sea from './black-sea.glsl'
import swell from './swell.glsl'

const stage=document.querySelector('.coast')
const plate=stage.querySelector('img')
const canvas=stage.querySelector('canvas')

async function study(){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'})
  if(!gl)return
  await plate.decode()
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true})
  const scene=new T.Scene(), camera=new T.Camera()
  // Keep the photograph in the browser's native image layer. The transparent
  // surface adds the terminal, birds, light, reflections and steam.
  renderer.setClearColor(0,0)
  // A repeatable noise tile provides band-limited ripples without random frame jumps.
  const noise=new Uint8Array(256*256)
  let seed=91
  for(let i=0;i<noise.length;i++) {
    seed=seed*48271%2147483647
    noise[i]=seed&255
  }
  const grain=new T.DataTexture(noise,256,256,T.RedFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter
  grain.generateMipmaps=true;grain.needsUpdate=true
  const pointer=new T.Vector2(),aim=new T.Vector2()
  const portrait=matchMedia('(max-width:700px)')
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  const button=document.querySelector('.run-basic')
  const computer=terminal(scene,button)
  const flight=gulls(scene)
  const uniforms={mobile:{value:portrait.matches},noiseMap:{value:grain},clock:{value:0},pointer:{value:pointer}}
  function layer(geo,vertexShader,fragmentShader,order){
    const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
      depthTest:order===1,depthWrite:order===1,side:T.DoubleSide})
    const mesh=new T.Mesh(geo,material)
    mesh.frustumCulled=false;mesh.renderOrder=order
    scene.add(mesh)
  }
  layer(new T.PlaneGeometry(2,2),`
    varying vec2 screen;
    void main(){screen=vec2(uv.x,1.-uv.y);gl_Position=vec4(position.xy,0.,1.);}
  `,atmosphere,0)
  // Displace the sea in world space before projecting into the window.
  layer(new T.PlaneGeometry(2,2,140,58),swell,sea,1)
  let visible=true,request=0,previous=0,dirty=true
  function setSize(){
    const w=stage.clientWidth,h=stage.clientHeight
    if(!w||!h)return
    const mobile=portrait.matches
    const layout=composition(mobile)
    const scale=Math.max(w/layout.width,h/layout.height)
    const x=(w-layout.width*scale)*(mobile?.54:.60)
    const y=(h-layout.height*scale)*(mobile?.42:.48)
    uniforms.mobile.value=mobile
    const pixel=Math.min(mobile?1.2:1.1,scale*Math.min(2,devicePixelRatio))
    renderer.setSize(Math.round(layout.width*pixel),Math.round(layout.height*pixel),false)
    computer.align(layout,{x,y,scale})
    dirty=true
    wake()
  }
  function wake(){
    if(visible&&!document.hidden&&!request)request=requestAnimationFrame(render)
  }
  function render(ms){
    request=0
    if(!visible||document.hidden)return
    const dt=Math.min((ms-previous)/1000,.16)
    if(dt<1/32&&!dirty){wake();return}
    previous=ms
    if(!reduced.matches||computer.playing())uniforms.clock.value+=dt
    pointer.lerp(aim,1-Math.exp(-dt*2.1))
    const t=uniforms.clock.value
    computer.draw(t,reduced.matches)
    flight(composition(portrait.matches),reduced.matches?0:t)
    renderer.render(scene,camera)
    dirty=false
    if(!stage.classList.contains('live')){
      if(gl.getError()!==gl.NO_ERROR)return
      stage.classList.add('live')
      button.hidden=false
    }
    if(!reduced.matches||computer.playing())wake()
  }
  button.addEventListener('click',()=>{
    computer.replay(uniforms.clock.value,reduced.matches)
    dirty=true
    wake()
  })
  reduced.addEventListener('change',()=>{computer.cancel();setSize()})
  portrait.addEventListener('change',setSize)
  stage.parentElement.addEventListener('pointermove',e=>{
    const b=stage.getBoundingClientRect()
    aim.set(T.MathUtils.clamp((e.clientX-b.left)/b.width-.5,-.5,.5),T.MathUtils.clamp((e.clientY-b.top)/b.height-.5,-.5,.5))
  })
  stage.parentElement.addEventListener('pointerleave',()=>aim.set(0,0))
  new ResizeObserver(setSize).observe(stage)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(stage)
  document.addEventListener('visibilitychange',wake)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();button.hidden=true;stage.classList.remove('live');cancelAnimationFrame(request);request=0})
  canvas.addEventListener('webglcontextrestored',setSize)
  setSize()
}
study().catch(()=>stage.classList.remove('live'))

