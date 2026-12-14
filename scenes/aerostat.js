import * as T from 'three'
import {loadObject,decal} from './object.js'

// The gold signature is projected on the silk after loading so it stays legible.
function monogram(){
 const c=document.createElement('canvas');c.width=c.height=512
 const p=c.getContext('2d')
 p.translate(256,256);p.transform(.81,0,-.17,.81,0,0);p.translate(-476,-498)
 p.lineWidth=38;p.strokeStyle='#ffe09e';p.lineJoin=p.lineCap='round'
 for(const path of document.querySelectorAll('symbol#alp path'))p.stroke(new Path2D(path.getAttribute('d')))
 for(const x of [296,656]){p.beginPath();p.ellipse(x,500,87,83,0,0,2*Math.PI);p.stroke()}
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
}
export function flight(scene,redraw){
 const ship=new T.Group()
 scene.add(ship)
 const sun=new T.DirectionalLight(0xffe6b3,2.65);sun.position.set(-2,4,2)
 scene.add(sun,new T.HemisphereLight(0xffedd3,0xf59761,1.51))
 const glow=new T.PointLight(0xffa854,0,0);glow.position.set(0,-.89,.5);ship.add(glow)
 loadObject('aerostat',2).then(model=>{
   const signature=decal(model,0,2.26,.69,.69,monogram(),16)
   model.position.y=signature.position.y=-1.84
   ship.add(model,signature)
   redraw()
 }).catch(()=>{ /* The valley, birds, clouds and motion control run independently. */ })
 return (t,dx,dy,cx,cy,w,h)=>{
   const phone=window.innerWidth<=680
   const lift=Math.min(1,window.scrollY/Math.max(1,innerHeight))
   const scale=Math.min(w*.154,h*(phone?.074:.136))*(1+.024*Math.sin(.47*t)+lift*.18)
   ship.scale.setScalar(scale)
   ship.position.set(cx+w*((phone?.112:.245)+.05*Math.sin(t*.26)+dx*.041),
      cy+h*((phone?.25:.05)+(phone?.013:.027)*Math.sin(.72*t)+dy*.02+lift*.36),207)
   ship.rotation.set(-.06+dy*.11,.17*Math.sin(t*.51)-.13+dx*.54,.045*Math.sin(.67*t)-.041*dx)
   glow.intensity=scale*scale*(.03+.62*Math.pow(.5+.5*Math.sin(1.92*t),5))
 }
}
