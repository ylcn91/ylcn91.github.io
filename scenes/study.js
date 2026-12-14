import * as T from 'three'

// Pixel measurements in the two uncropped source frames, in clockwise order.
const landscape={width:1923,height:818,glass:[[1329,320],[1560,323],[1553,523],[1306,514]],bay:[770,1768,124]}
const portrait={width:1086,height:1448,glass:[[584,303],[833,309],[828,526],[562,516]],bay:[143,955,151]}
export function composition(mobile){return mobile?portrait:landscape}

export function terminal(scene,button){
  const surface=document.createElement('canvas')
  surface.width=768;surface.height=630
  const ctx=surface.getContext('2d')
  const map=new T.CanvasTexture(surface)
  map.minFilter=T.LinearFilter;map.generateMipmaps=false
  const shape=new T.PlaneGeometry(1,1,22,16)
  const glass=new T.Mesh(shape,new T.ShaderMaterial({
    uniforms:{tube:{value:map}},transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 screen;
    void main(){screen=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform sampler2D tube; varying vec2 screen;
    void main(){
      vec2 p=screen*2.-1.;
      float edge=pow(abs(p.x),7.)+pow(abs(p.y),7.);
      float fade=1.-smoothstep(.39,.95,edge);
      vec4 light=texture2D(tube,screen);
      gl_FragColor=vec4(light.rgb,light.a*fade);
    }`
  }))
  glass.renderOrder=3;glass.frustumCulled=false;scene.add(glass)
  let offset=.8,lastFrame=-1,manual=false
  const program=['10 PRINT "HELLO, WORLD!"','20 GOTO 10','RUN']
  function draw(time,reduce){
    const phase=(time+offset+16)%16
    if(phase>=14.75)manual=false
    const t=reduce&&!manual?4.7:phase
    const tick=Math.floor(t*16)
    if(lastFrame===tick)return
    lastFrame=tick
    ctx.clearRect(0,0,768,630)
    ctx.save()
    const closing=t>14.75
    const sy=closing?Math.max(0,1-(t-14.75)*4):Math.min(1,.05+t*5)
    ctx.translate(384,315);ctx.scale(1,sy);ctx.translate(-384,-315)
    const green=ctx.createRadialGradient(371,303,26,384,310,375)
    green.addColorStop(0,'#144833a0');green.addColorStop(1,'#112b2100')
    ctx.fillStyle=green;ctx.fillRect(0,0,768,630)
    ctx.fillStyle='#b4ffad';ctx.font='bold 45px monospace'
    ctx.textBaseline='middle';ctx.shadowColor='#62ff86';ctx.shadowBlur=11
    let chars=Math.floor(t*14)
    const lines=[]
    for(const row of program){
      lines.push(row.slice(0,chars))
      chars-=row.length+3
      if(chars<0)break
    }
    const count=Math.max(0,Math.floor((t-3.4)*1.58))
    for(let n=0;n<count;n++)lines.push('HELLO, WORLD!')
    const visible=lines.slice(-8)
    visible.forEach((s,i)=>ctx.fillText(s,58,81+66*i,651))
    if(tick%16<10||reduce){
      const x=Math.min(693,63+ctx.measureText(visible.at(-1)).width)
      ctx.fillRect(x,63+66*(visible.length-1),21,37)
    }
    ctx.shadowBlur=0;ctx.fillStyle='#0e271f42'
    for(let y=0;y<630;y+=7)ctx.fillRect(0,y,768,2)
    ctx.restore()
    if(closing&&t<15.26){
      const length=Math.min(620,(15.26-t)*2000)
      ctx.fillStyle='#daffce';ctx.fillRect(384-length/2,312,length,5)
    }
    map.needsUpdate=true
  }
  function align(layout,rect){
    const {glass:[lt,rt,rb,lb],width,height}=layout
    const {position,uv}=shape.attributes
    for(let i=0;i<position.count;i++){
      const x=uv.getX(i),y=1-uv.getY(i)
      const at=j=>T.MathUtils.lerp(T.MathUtils.lerp(lt[j],rt[j],x),T.MathUtils.lerp(lb[j],rb[j],x),y)
      const curve=(.5-y)*Math.sin(x*Math.PI)*5
      position.setXYZ(i,2*at(0)/width-1,1-2*(at(1)-curve)/height,0)
    }
    position.needsUpdate=true
    Object.assign(button.style,{left:rect.x+rect.scale*lt[0]+'px',top:rect.y+rect.scale*lt[1]+'px',
      width:(rt[0]-lt[0])*rect.scale+'px',height:(lb[1]-lt[1])*rect.scale+'px'})
  }
  return {
    draw,align,
    replay(time,requested){offset=-time;manual=requested;lastFrame=-1},
    cancel(){manual=false;lastFrame=-1},
    playing:()=>manual
  }
}

// A small flock banks across the bay. Each wing has a shoulder and a folding tip.
export function gulls(scene){
  const flock=new T.Group()
  scene.add(flock)
  const plumage=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false,
    vertexShader:`varying float shade;
    void main(){
      vec3 n=normalize(normalMatrix*normal);
      shade=.28+.59*abs(dot(n,normalize(vec3(-.42,.92,.26))));
      gl_Position=modelMatrix*vec4(position,1.);
      gl_Position.z=0.;
    }`,
    fragmentShader:`varying float shade;
    void main(){gl_FragColor=vec4(mix(vec3(.09,.106,.126),vec3(.98,.90,.75),shade*shade),.81);}`})
  function feather(w,span,tip,sweep){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([w,0,0,-w,0,0,sweep+tip,0,span,sweep-tip,0,span],3))
    geo.setIndex([0,1,2,2,1,3]);geo.computeVertexNormals()
    return new T.Mesh(geo,plumage)
  }
  const birds=[0,1,2].map(i=>{
    const body=new T.Group(),torso=new T.Mesh(new T.SphereGeometry(1,10,6),plumage)
    torso.scale.set(.51,.104,.138);body.add(torso)
    const wings=[-1,1].map(side=>{
      const arm=feather(.22,.55,.13,.12),tip=feather(.133,.55,.008,-.29)
      tip.position.set(.12,0,.55)
      arm.scale.z=side;arm.add(tip);body.add(arm)
      return {arm,tip,side}
    })
    body.traverse(m=>{m.frustumCulled=false;m.renderOrder=2})
    flock.add(body)
    return {body,wings,i}
  })
  return (layout,time)=>{
    const {width,height,bay:[left,right,level]}=layout
    flock.scale.set(2/width,2/height,2/width)
    for(const {body,wings,i} of birds){
      const flight=(time+3.5-i*.96)%27/15,x=left+flight*(right-left)
      body.visible=x>left+19&&x<right-25
      if(!body.visible)continue
      const y=level+[0,-23,31][i]+35*Math.sin(flight*4.5+i*.22)
      body.position.set(x-width/2,height/2-y,0)
      body.scale.setScalar([16,11,13][i])
      body.rotation.set(.36+.23*Math.sin(time*.8+i),-.54+i*.07,.07*Math.cos(time*.53))
      const phase=time*(13.4-i*.7)+i
      const beat=Math.max(0,Math.sin(time*1.02+i*4))**2
      for(const {arm,tip,side} of wings){
        arm.rotation.x=-side*(.29+beat*.54*Math.sin(phase))
        tip.rotation.x=.36-.51*beat*Math.sin(phase-.85)
      }
    }
  }
}

