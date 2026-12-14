import * as T from 'three'
import {batch,box,cyl,group,label,panel,steel,black,dark,cream} from './kit.js'
export function makeBase(){
 const assembly=new T.Group()
 const body=panel(assembly,8.14,2.32,.68)
 for(const s of [-1,1]){
   for(let i=0;i<10;i++)box(assembly,dark,-4.07,.62,(i-4.5)*.15,.01,.34,.043,.004)
   for(let i=0;i<12;i++)box(assembly,black,s*(2.5+i*.109),.62,-1.16,.055,.32,.01,.005)
 }
 box(assembly,black,0,.62,-1.16,2,.35,.04)
 for(const s of [-1,1])for(let i=0;i<3;i++)box(assembly,steel,s*(.21+.28*i),.62,-1.19,.2,.1,.04)
 const tops=[0xcf4e1a,0xf6af21,0x287b67]
 for(let i=0;i<3;i++){
   const x=(i-1)*2.61
   box(body,black,x,0,.005,2.28,.517,.047,.052)
   label(body,x+.09,0,.033,1.69,.46,['REVIEW','QA','WATCH'][i],false,'#151f20','#fff2d7')
   cyl(body,tops[i],x-.88,0,.04,.081,.038,true)
   cyl(assembly,steel,x,.975,0,1.016,.044)
   cyl(assembly,black,x,1.005,0,.963,.039)
   cyl(assembly,tops[i],x,1.03,0,.915,.021)
   cyl(assembly,dark,x,1.043,0,.87,.022)
 }
 batch(assembly)
 return assembly
}

