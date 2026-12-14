import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
// All objects use a common frame. The ground is y=0, with +Z facing the reader.
export async function loadObject(name,width=4){
 const {scene}=await loader.loadAsync('/assets/objects/'+name+'.glb')
 const bounds=new T.Box3().setFromObject(scene)
 const size=bounds.getSize(new T.Vector3())
 const center=bounds.getCenter(new T.Vector3())
 const k=width/size.x
 const obj=new T.Group()
 scene.position.sub(new T.Vector3(center.x,bounds.min.y,center.z))
 obj.scale.setScalar(k)
 obj.add(scene)
 obj.userData.size=size.multiplyScalar(k)
 obj.traverse(m=>{
  if(!m.isMesh)return
  m.castShadow=m.receiveShadow=true
  if(m.material.map)m.material.map.anisotropy=4
 })
 obj.updateMatrixWorld(true)
 return obj
}

// Conform a screen or badge to the front surface, including its curvature.
export function decal(obj,x,y,w,h,material,segments=10){
 const g=new T.PlaneGeometry(w,h,segments,segments)
 const p=g.attributes.position
 const ray=new T.Raycaster()
 const dir=new T.Vector3(0,0,-1)
 const offset=new T.Vector3()
 for(let i=0;i<p.count;i++){
  const vx=p.getX(i)+x,vy=p.getY(i)+y
  ray.set(offset.set(vx,vy,10),dir)
  const hit=ray.intersectObject(obj)[0]
  p.setXYZ(i,vx,vy,(hit?.point.z??0)+.012)
 }
 g.computeVertexNormals()
 const badge=new T.Mesh(g,material)
 return badge
}

// Cut along a mechanical joint. Each triangle keeps its UVs and original material.
export function joint(obj,choose,origin){
 obj.updateMatrixWorld(true)
 const m=obj.getObjectByProperty('isMesh',true),g=m.geometry
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 const fixed=[],moving=[]
 for(let i=0;i<g.index.count;i+=3){
  const ia=g.index.getX(i),ib=g.index.getX(i+1),ic=g.index.getX(i+2)
  a.fromBufferAttribute(g.attributes.position,ia)
  b.fromBufferAttribute(g.attributes.position,ib)
  c.fromBufferAttribute(g.attributes.position,ic)
  a.add(b).add(c).multiplyScalar(1/3).applyMatrix4(m.matrixWorld)
  ;(choose(a)?moving:fixed).push(ia,ib,ic)
 }
 const pivot=new T.Group()
 pivot.position.copy(origin)
 const part=m.clone()
 part.geometry=g.clone()
 part.geometry.setIndex(moving)
 g.setIndex(fixed)
 part.matrixAutoUpdate=false
 part.matrix.makeTranslation(-origin.x,-origin.y,-origin.z).multiply(m.matrixWorld)
 pivot.add(part)
 return pivot
}

