import { flight } from './aerostat.js'
import { animatePaintings } from './atmosphere.js'
import * as T from 'three'
import fragmentShader from './sierra.glsl'

const canvas=document.querySelector('#valley')
const frame=canvas.parentElement
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const still=document.querySelector('#still')
let paused=reduce.matches
function update(){
  document.body.classList.toggle('stop-motion',paused)
  still.setAttribute('aria-label',paused?'Play landscape':'Pause landscape')
  still.title=still.getAttribute('aria-label')
  still.querySelector('path').setAttribute('d',paused?'M7 4l12 8-12 8Z':'M8 5v14M16 5v14')
  window.dispatchEvent(new Event('valley-state'))
}
still.onclick=()=>{paused=!paused;update()}
reduce.addEventListener('change',()=>{paused=reduce.matches;update()})
animatePaintings()
update()

function flock(scene){
  // Birds bank as a group. The shoulder lifts first, the tips follow.
  const color=new T.MeshBasicMaterial({color:0x372817,side:T.DoubleSide})
  const birds=Array.from({length:11},(_,i)=>{
    const bird=new T.Group()
    const torso=new T.Mesh(new T.SphereGeometry(.7,8,5),color)
    torso.scale.set(2.8,.78,.85)
    bird.add(torso)
    const wings=[-1,1].map(sign=>{
      const geo=new T.BufferGeometry()
      const limb=new T.BufferAttribute(new Float32Array(18),3)
      geo.setAttribute('position',limb)
      geo.setIndex([0,1,2,1,2,3,2,3,4,3,4,5])
      const wing=new T.Mesh(geo,color);wing.frustumCulled=false
      bird.add(wing)
      return (t,s)=>{
        const f=sign
        limb.setXYZ(0,-1.1,0,0);limb.setXYZ(1,1.1,0,0)
        limb.setXYZ(2,-1,Math.sin(t)*2.7,3.1*f);limb.setXYZ(3,1.1,Math.sin(t)*2.7,3.1*f)
        limb.setXYZ(4,.7,Math.sin(t)*2.7+Math.sin(t-.65)*s,6.5*f)
        limb.setXYZ(5,2.2,Math.sin(t)*2.7+Math.sin(t-.65)*s,7*f)
        limb.needsUpdate=true
      }
    })
    scene.add(bird)
    return {bird,wings}
  })
  return t=>birds.forEach(({bird,wings},i)=>{
    const a=t*.26+i*.37
    const x=(t*19+272)%1070-115
    bird.position.set(400-x-i*14,123+Math.sin(a)*10+(i%2?1:-1)*(i*2.4),58+i*3)
    bird.rotation.x=.24+Math.sin(a)*.3
    bird.rotation.y=.84+.32*Math.cos(a)
    bird.scale.setScalar(.66+.28*Math.cos(i*27+t*.3))
    const glide=Math.pow(Math.max(0,Math.sin(i+t*1.3)),3)
    wings.forEach(move=>move(Math.sin(t*9.1+i*3.1)*(1-glide)+.35,3))
  })
}

async function valley(){
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'})
  if(!context)throw new Error('WebGL2 unavailable')
  const renderer=new T.WebGLRenderer({canvas,context,alpha:false,antialias:true,powerPreference:'low-power'})
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-400,400,239,-239,.1,1800)
  const source=frame.querySelector('img')
  await source.decode()
  const map=new T.Texture(source)
  map.needsUpdate=true
  source.addEventListener('load',()=>{map.needsUpdate=true})
  map.flipY=false
  const uniforms={paint:{value:map},clock:{value:0}}
  const land=new T.PlaneGeometry(800,478,240,150)
  const pos=land.attributes.position
  // Depth profile traced from the cliffs, valley, water and dark tree line.
  const ramp=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)+400,y=239-pos.getY(i)
    const left=1-ramp(x,144+.25*y,197+.35*y)
    const right=ramp(x,651-.45*(y-115),701-.41*(y-115))
    const ridge=ramp(y,190-119*left-75*right,340)
    const cliff=left*ramp(y,51+x*.24,91+x*.31)
    const trees=right*ramp(y,110+Math.sin(x*.075)*14,207)
    const shore=ramp(y,368,478)
    pos.setZ(i,30*ridge+52*cliff+75*trees+54*shore)
  }
  const mountain=new T.Mesh(land,new T.ShaderMaterial({
    uniforms,fragmentShader,vertexShader:`varying vec2 st;
      void main(){st=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
  }))
  scene.add(mountain)
  const fly=flock(scene)
  const float=flight(scene,()=>{if(width&&height)render(performance.now(),true)})
  const motes=new T.BufferGeometry()
  let seed=233
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
  const dust=Array.from({length:180},()=>[rnd()*880-440,rnd()*410-170,40+rnd()*240])
  const xyz=new T.Float32BufferAttribute(dust.flat(),3)
  motes.setAttribute('position',xyz)
  const particles=new T.Points(motes,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`uniform float clock; varying float alpha;
      void main(){
        vec3 v=position;
        v.x+=sin(clock*.7+position.z)*8.;
        v.y=mod(position.y+240.+clock*(1.+position.z*.02),478.)-239.;
        alpha=.18+.5*pow(.5+.5*sin(position.z+clock*1.6),3.);
        gl_PointSize=1.6+pow(position.z/280.,3.)*7.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
      }`,
    fragmentShader:`varying float alpha;
      void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.78,.44,alpha*(1.-smoothstep(.04,.5,d)));}`
  }))
  scene.add(particles)
  let width,height
  let mx=0,my=0,dx=0,dy=0,last=0,t=0,raf=0,visible=true,scale=1.025
  function resize(){
    const w=frame.clientWidth,h=frame.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(1.6,devicePixelRatio,1900/w))
    renderer.setSize(w,h,false)
    width=Math.min(800,w/h*478);height=width*h/w
    render(performance.now(),true)
  }
  function start(){
    if(!raf&&visible&&!paused&&!document.hidden)raf=requestAnimationFrame(render)
  }
  function render(now,force=false){
    if(!force)raf=0
    if(!force&&(paused||!visible||document.hidden))return
    const dt=Math.min(.12,(now-last)/1000)
    if(!force&&dt<.016){start();return}
    last=now
    if(!paused)t+=dt
    const smooth=1-Math.exp(-dt*3.7)
    dx+=(mx-dx)*smooth;dy+=(my-dy)*smooth
    const focus=1.035*scale+.019*Math.sin(t*.37)+Math.min(.065,scrollY*.00011)
    const cx=(800-width)*(.048+.042*Math.sin(t*.2)+dx*.09)+3*dx
    const cy=-.08*(478-height)+dy*3
    camera.left=-width/(2*focus);camera.right=-camera.left
    camera.top=height/(2*focus);camera.bottom=-camera.top
    camera.position.set(cx+dx*42+22*Math.sin(t*.31),cy+dy*23+9*Math.cos(t*.39),800)
    camera.lookAt(cx,cy,33);camera.updateProjectionMatrix()
    uniforms.clock.value=t
    fly(t)
    float(t,dx,dy,cx,cy,width/focus,height/focus)
    renderer.render(scene,camera)
    canvas.classList.add('visible')
    start()
  }
  document.querySelector('.hero').addEventListener('pointermove',e=>{
    mx=e.clientX/innerWidth*2-1;my=1-e.clientY/frame.clientHeight*2
  })
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(frame)
  new ResizeObserver(resize).observe(frame)
  document.addEventListener('visibilitychange',start)
  window.addEventListener('valley-state',start)
  resize()
}
valley().catch(()=>{
  canvas.remove()
  frame.classList.add('fallback-pan')
})

