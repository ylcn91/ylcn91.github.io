import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const [bone,cream,black,dark,steel,orange,amber,teal,mint,white]=
  [0xe2d5bc,0xffefd2,0x192225,0x354340,0x948975,0xef491c,0xf8a632,0x247b75,0x87cfb1,0xfffbeb]
const materials=new Map()
export function paint(color){
  if(typeof color==='object')return color
  if(!materials.has(color)){
    materials.set(color,new T.MeshStandardMaterial({color,roughness:color===steel?.36:.63,metalness:color===steel?.58:.03}))
  }
  return materials.get(color)
}
export function group(parent,x=0,y=0,z=0){
  const obj=new T.Group()
  parent.add(obj);obj.position.set(x,y,z)
  return obj
}
export function shape(g,geo,color,x,y,z){
  const m=new T.Mesh(geo,paint(color))
  m.position.set(x,y,z)
  m.receiveShadow=m.castShadow=true
  g.add(m)
  return m
}
export function box(g,c,x,y,z,w,h,d,r=.026){
  return shape(g,r?new RoundedBoxGeometry(w,h,d,r>.08?3:1,r):new T.BoxGeometry(w,h,d),c,x,y,z)
}
export function cyl(g,c,x,y,z,r,h,front=false,b=r){
  const m=shape(g,new T.CylinderGeometry(r,b,h,48),c,x,y,z)
  if(front)m.rotation.x=Math.PI/2
  return m
}
export function sphere(g,c,x,y,z,r){
  return shape(g,new T.SphereGeometry(r,20,16),c,x,y,z)
}
export function cord(g,color,arr,r=.04){
  const path=new T.CatmullRomCurve3(arr.map(a=>new T.Vector3(...a)))
  return shape(g,new T.TubeGeometry(path,36,r,9),color,0,0,0)
}
export function display(g,x,y,z,w,h,flat=false){
  const c=document.createElement('canvas')
  c.width=640;c.height=Math.round(640*h/w)
  const ctx=c.getContext('2d'),map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const m=shape(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z)
  m.castShadow=false
  if(flat)m.rotation.x=-Math.PI/2
  let previous
  return (lines,bg='#162923',fg='#ffedba')=>{
    const key=lines.join() + bg + fg
    if(previous===key)return
    previous=key
    ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height)
    ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
    const row=c.height/lines.length
    ctx.font='bold '+Math.min(row*.74,930/Math.max(...lines.map(l=>l.length)))+'px monospace'
    lines.forEach((line,i)=>ctx.fillText(line,320,row*(i+.5),606))
    map.needsUpdate=true
  }
}
export function label(g,x,y,z,w,h,title,flat=false,bg='#252b25',fg='#fff3cf'){
  display(g,x,y,z,w,h,flat)([title],bg,fg)
}
export function dial(g,x,y,z,r=.125,c=black){
  const knob=group(g,x,y,z)
  cyl(knob,steel,0,0,0,r*1.11,.054,true)
  cyl(knob,c,0,0,.065,r,.13,true)
  box(knob,cream,0,r*.59,.132,r*.12,r*.5,.01,0)
  return knob
}
export function panel(g,w=4,d=2,h=.6){
  for(const s of [-1,1])for(const q of [-1,1])box(g,dark,s*w*.39,.085,q*d*.35,.34,.17,.32,.06)
  box(g,steel,0,.19,0,w-.13,.16,d-.11,.04)
  box(g,black,0,.265,0,w-.06,.075,d-.05)
  box(g,bone,0,.28+h/2,0,w,h,d,.09)
  for(let i=0;i<10;i++){
    box(g,dark,w/2,.28+h/2,(i-4.5)*d*.065,.01,h*.50,.043,.004)
  }
  const face=group(g,0,.28+h/2,d/2)
  for(const side of [-1,1])cyl(face,steel,side*(w/2-.14),0,.001,.045,.012,true)
  return face
}
// Merge only fixed parts of each rigid assembly. Articulated groups remain separate.
export function batch(group){
  const map=new Map()
  for(const m of group.children){
    if(m.isGroup)batch(m)
    if(!m.isMesh||m.material.map||m.userData.mobile)continue
    if(!map.has(m.material))map.set(m.material,[])
    map.get(m.material).push(m)
  }
  for(const [mat,items] of map) {
    if(items.length<2)continue
    const parts=items.map(m=>{
      m.updateMatrix()
      const part=m.geometry.index?m.geometry.toNonIndexed():m.geometry
      m.removeFromParent()
      return part.applyMatrix4(m.matrix)
    })
    shape(group,mergeGeometries(parts),mat,0,0,0)
    parts.forEach(p=>p.dispose())
  }
}
