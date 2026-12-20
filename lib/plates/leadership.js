import {ink,muted,orange,pine,pale,series,rect,dot,path,text,move,show,tag} from './ink.js'

const heading=str=>text(280,49,str,29,ink,'middle','serif')
const rowLabel=(y,str)=>text(36,y,str,21,ink,'start')
const reveal=(n,body)=>show(6+n*18,100,body)
function reach(){
  return heading('One file changed')+['0 routes','1–99 routes','100+ routes'].map((label,i)=>{
    const y=102+i*65
    return rowLabel(y+7,label)+series([12,12,8][i],n=>
      show(6+i*21+n*2,100,rect(193+n*27,y-15,19,30,[muted,pine,orange][i],3)))
  }).join('')+text(280,278,'Each block is one plan',19,muted)
}
function previews(){
  return heading('Which build is ready?')+series(3,i=>{
    const x=220+i*126
    return reveal(i,tag(x,94,104,'PR '+(i?'B':'A'))+
      [i===2?'B':'A',i?'B':'—'].map((v,j)=>tag(x,152+j*51,104,v,v===(i?'B':'A')?pine:orange)).join('')+
      text(x,263,['Waiting','Stale','Ready'][i],21,i===2?pine:orange))
  })+rowLabel(159,'Target 1')+rowLabel(210,'Target 2')
}
function queue(){
  return heading('Five jobs arrive at once')+series(5,i=>{
    const y=80+i*39
    return rowLabel(y+8,'#'+(i+1))+rect(104,y-11,350,22,pale,2)+
      show(5+i*14,100,rect(104+70*i,y-11,70,22,pine,2))+
      show(19+i*14,100,text(532,y+8,(i+1)*3+' min',20,ink,'end'))
  })+move('x',[[0,104],[5,104],[75,454],[100,454]],path('M0 61v196',orange,3)+dot(0,61,4,orange))
}
function apartment(lateWrite){
  const a=lateWrite?'Remove':'Save',b=lateWrite?'Save':'Remove'
  return heading(lateWrite?'Delay the save request':'Delay the save reply')+
    rowLabel(104,'Tap')+rowLabel(164,'Write')+rowLabel(224,'Reply')+
    series(2,i=>{
      const x=237+i*197
      return show(4+i*10,100,tag(x,97,146,i?'Remove':'Save'))+
        show(25+i*15,100,tag(x,157,146,i?b:a,lateWrite?orange:pine))+
        show(55+i*15,100,tag(x,217,146,i?'Save':'Remove',orange))
    })+show(77,100,text(280,274,'After reload · '+(lateWrite?'saved':'removed'),23,lateWrite?orange:pine))
}

export const leadership={
  reach:['Route counts in 32 plans',9,reach],
  previews:['Two previews catch up with a change',8,previews],
  'queue-cost':['Five jobs finish at three-minute intervals',10,queue],
  reply:['A delayed reply changes the heart',10,()=>apartment(false)],
  write:['A delayed request changes the stored preference',10,()=>apartment(true)]
}
