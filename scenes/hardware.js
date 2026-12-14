import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function hardware(scene) {
  const root=new T.Group()
  scene.add(root)
  const plastic=(color,r=.66,metalness=.03)=>new T.MeshStandardMaterial({color,roughness:r,metalness})
  const shell=plastic(0xe4d8be),ivory=plastic(0xfff2d5),edge=plastic(0xc8bca3),base=plastic(0xaea48f)
  const dark=plastic(0x373831),black=plastic(0x181b18),vent=plastic(0x554f43),red=plastic(0xe44318),steel=plastic(0x989893,.33,.48)
  const keyGrey=plastic(0x938a78),green=new T.MeshBasicMaterial({color:0xb9eb64})
  function group(parent,x,y,z){
    const g=new T.Group()
    g.position.set(x,y,z);parent.add(g)
    return g
  }
  function mesh(group,geometry,mat,x,y,z){
    const m=new T.Mesh(geometry,mat)
    m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m)
    return m
  }
  function box(g,mat,x,y,z,w,h,d,r=.012){
    const geometry=r?new RoundedBoxGeometry(w,h,d,r>.05?4:1,r):new T.BoxGeometry(w,h,d)
    return mesh(g,geometry,mat,x,y,z)
  }
  function cylinder(g,m,x,y,z,top,bottom,length){
    return mesh(g,new T.CylinderGeometry(top,bottom,length,48),m,x,y,z)
  }
  function wire(g,m,pts,r){
    const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
    return mesh(g,new T.TubeGeometry(path,Math.max(30,pts.length*6),r,8,false),m,0,0,0)
  }
  // All keycaps and case plates share a single atlas and a single draw call.
  const atlas=document.createElement('canvas')
  atlas.width=atlas.height=1024
  const ink=atlas.getContext('2d')
  const printTexture=new T.CanvasTexture(atlas)
  printTexture.colorSpace=T.SRGBColorSpace;printTexture.anisotropy=4
  const print=new T.MeshStandardMaterial({map:printTexture})
  let line=0
  function decal(g,x,y,z,w,h,text,bg,fg,flat=false){
    const col=(line%8)*128, row=Math.floor(line/8)*96
    line++
    ink.fillStyle=bg;ink.fillRect(col,row,128,96)
    ink.fillStyle=fg;ink.font='900 58px monospace'
    ink.textAlign='center';ink.textBaseline='middle';ink.fillText(text,col+64,row+49,108)
    const geo=new T.PlaneGeometry(w,h)
    const uv=geo.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,(col+3+122*uv.getX(i))/1024,1-(row+3+90*(1-uv.getY(i)))/1024)
    const label=mesh(g,geo,print,x,y,z)
    if(flat)label.rotation.x=-Math.PI/2
    label.castShadow=false
    return label
  }
  // Rounded rectangular sections let the shell taper behind the tube.
  const pc=group(root,0,0,0)
  for(const x of [-1.5,1.5])for(const z of [-1,1])box(pc,black,x,.065,z,.43,.13,.36,.045)
  box(pc,base,0,.205,0,3.73,.23,2.55,.07)
  box(pc,dark,0,.305,0,3.78,.07,2.6)
  box(pc,edge,0,.59,-.05,3.82,.54,2.5,.055)
  box(pc,shell,0,.514,1.27,3.83,.70,.30,.055)
  box(pc,base,0,.52,1.42,3.56,.48,.015,.02)
  box(pc,shell,0,.521,1.429,3.52,.438,.016,.015)
  for(let i=0;i<21;i++)if(i<3||i>17)box(pc,vent,-1.55+i*.068,.51,1.441,.027,.26,.016,.006)
  for(let i=0;i<21;i++)box(pc,vent,1.91,.55,-.95+i*.067,.018,.28,.03,.005)
  box(pc,black,.89,.535,1.45,1.51,.31,.058,.025)
  box(pc,dark,.89,.535,1.484,1.47,.268,.04,.016)
  box(pc,black,.85,.57,1.505,1.22,.058,.035,.012)
  box(pc,edge,1.42,.461,1.517,.26,.063,.073,.012)
  box(pc,green,.29,.46,1.508,.082,.022,.01,0)
  decal(pc,-.86,.51,1.461,.87,.12,'DOKSANBIR 91','#353c37','#faf4d8')
  // Keyboard. Individual sculpted rows, modifier keys and printed legends.
  const keyboard=group(root,-.19,.126,2.62)
  keyboard.rotation.x=.103;keyboard.rotation.y=.05
  box(keyboard,base,0,0,0,3.96,.186,1.303,.063)
  box(keyboard,shell,0,.073,0,3.99,.166,1.32,.056)
  box(keyboard,vent,0,.151,.004,3.75,.031,1.107,.024)
  const rows=[
    ['ESC','1','2','3','4','5','6','7','8','9','0','-','=','←','7','8','9'],
    ['TAB','Q','W','E','R','T','Y','U','I','O','P','[',']','4','5','6'],
    ['CTRL','A','S','D','F','G','H','J','K','L',';',"'","RET",'1','2','3'],
    ['SHIFT','Z','X','C','V','B','N','M',',','.','/','SHIFT','0','.','+'],
    ['ALT','CMD',' ','CMD','ALT','←','↑','↓','→']
  ]
  rows.forEach((row,j)=>{
    const weight=k=>k===' '?7.18:k==='SHIFT'?1.95:k==='RET'?1.5:k.length>1?1.35:1
    const unit=3.69/row.reduce((n,k)=>n+weight(k),0)
    let x=-1.845
    for(const k of row){
      const w=weight(k)*unit,z=(j-2)*.211
      const m=['RET','ESC'].includes(k)?red:k.length>1||j===4&&k!==' '?keyGrey:ivory
      box(keyboard,base,x+w/2,.201,z,w-.013,.078,.199,.013)
      box(keyboard,m,x+w/2,.252,z,w-.029,.072,.177,.021)
      if(k!==' ')decal(keyboard,x+w/2,.289,z,Math.min(w-.048,.185),.105,k,m===red?'#e44318':m===ivory?'#fff2d5':'#938a78',m===red?'#ffffff':'#332f29',true)
      x+=w
    }
  })
  wire(root,vent,[[-1.75,.22,1.98],[-2.18,.05,1.92],[-2.32,.05,1.57],[-2.05,.12,1.35],[-1.861,.38,1.02]],.032)
  const mouse=group(root,2.414,.12,1.96);mouse.rotation.y=-.14
  box(mouse,base,0,-.029,0,.575,.145,.914,.099)
  box(mouse,shell,0,.045,.16,.584,.228,.613,.096)
  for(let i of [-1,1])box(mouse,edge,.143*i,.052,-.288,.273,.162,.32,.044)
  wire(root,base,[[2.47,.157,1.55],[2.49,.05,1.32],[2.97,.038,.92],[3.15,.038,.3],[2.72,.04,.07],[2.06,.2,.425],[1.9,.47,.4]],.024)
  // The orange ceramic coffee mug with a glazed lip and coffee meniscus.
  const mug=group(root,-2.54,.02,.422);mug.rotation.y=.34
  const glaze=plastic(0xcd3914,.18)
  const profile=[[0,0],[.33,0],[.39,.036],[.414,.09],[.425,.843],[.42,.862],[.406,.875],[.39,.866],[.385,.842],[.37,.14],[0,.14]]
  mesh(mug,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),60),glaze,0,0,0)
  cylinder(mug,plastic(0x27170e,.16),0,.777,0,.382,.382,.01)
  wire(mug,glaze,[[-.37,.685,0],[-.62,.708,0],[-.72,.53,0],[-.663,.296,0],[-.4,.208,0]],.065)
  for(let k=0;k<3;k++){
    const floppy=group(root,2.35,.049+k*.086,-.85)
    floppy.rotation.y=k*.23-.15
    box(floppy,[red,dark,black][k],0,0,0,1.01,.078,1.025,.023)
    box(floppy,steel,0,.041,-.317,.56,.015,.35,.008)
    box(floppy,black,.12,.05,-.317,.1,.006,.26,0)
    decal(floppy,0,.042,.183,.811,.265,['TEST','REVIEW','ALP v.01'][k],'#f4eacb','#252c24',true)
    box(floppy,red,0,.044,.36,.8,.005,.063,0)
  }
  // The disk travels inside the front slot on a selection change.
  const disk=group(scene,.85,.57,1.3)
  box(disk,black,0,0,0,.96,.043,.98,.016)
  box(disk,red,0,.023,.18,.76,.004,.36,0)
  box(disk,ivory,0,.026,.151,.73,.004,.245,0)
  const steam = mesh(mug,new T.PlaneGeometry(.82,1.19), new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{now:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float now;
    void main(){
      float y=v.y;
      float a=0.;
      for(int j=0;j<4;j++){
        float z=float(j);
        float phase=8.*y-2.1*now+z*1.5;
        float x=v.x-.36-z*.096-.096*sin(phase)*y-.05*sin(phase*1.6);
        a+=exp(-abs(x)*13.)*(.57+.43*cos(phase));
      }
      gl_FragColor=vec4(.62,.56,.48,.22*a*smoothstep(0.,.13,y)*(1.-smoothstep(.2,.97,y)));
    }`
  }),0,1.41,0)
  steam.castShadow=false
  return {root,disk,steam}
}

// Batch stationary geometry by surface. Textured labels retain their own UVs.
export function batch(root){
  root.updateMatrixWorld(true)
  const byMaterial=new Map()
  root.traverse(o=>{
    if(!o.isMesh||o.material.isMeshBasicMaterial||o.material.isShaderMaterial)return
    if(!byMaterial.has(o.material))byMaterial.set(o.material,[])
    byMaterial.get(o.material).push(o)
  })
  for(const [mat,list] of byMaterial){
    if(list.length<2)continue
    const parts=list.map(m=>{
      const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry
      geo.applyMatrix4(m.matrixWorld);m.removeFromParent()
      return geo
    })
    const result=new T.Mesh(mergeGeometries(parts),mat)
    result.castShadow=!mat.map; result.receiveShadow=true
    root.add(result)
    for(const p of parts)p.dispose()
  }
}
