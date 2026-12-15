import {ink,muted,paper,pine,orange,line,brass,mint,pale,rect,tag,text,at,ticks,dot,path,series,move,show,wheel,lamp} from './ink.js'

function challenge(){
  const row=(y,name,n,start)=>text(31,y+7,name,22,ink,'start')+
    series(10,i=>dot(177+i*34,y,12,paper,line)+show(start+i*1.75,100,lamp(177+i*34,y,i<n)))+
    show(start+17,100,text(534,y+7,String(n),21,ink,'end','mono'))
  return text(280,44,'When the answer is missing',28,ink,'middle','serif')+
    row(94,'Pilot',10,2)+row(148,'Challenge',2,28)+row(202,'Retest',10,55)+
    path('M30 236H530',line,1)+lamp(70,265,true)+text(91,272,'Withheld',20,pine,'start')+
    lamp(266,265,false)+text(289,272,'Returned a passage',20,orange,'start')
}

function evidence(){
  const card=(y,heading,body)=>at(45,y,
    rect(5,5,470,94,'#d9d0b8',3)+rect(0,0,470,94,paper,3,ink)+
    series(3,j=>dot(16,22+j*25,4,pale,line))+
    path('M34 1V93M35 45H469',line,1)+text(53,32,heading,22,ink,'start')+body)
  return card(32,'What percentage did WebP save?',
      text(54,76,'Bandwidth saving',21,muted,'start','mono')+text(422,76,'?',23,orange))+
    card(151,'80% of users are on slow networks.',
      text(54,76,'Share of users',21,muted,'start','mono')+text(412,76,'80%',23,pine,'middle','mono'))+
    move('y',[[5,0],[18,0],[42,-119],[59,-119],[81,0]],
      rect(415,198,83,40,'none',3,orange)+show(20,79,tag(457,218,82,'80%',orange)))+
    show(0,19,text(280,281,'A percentage in the source',21))+
    show(20,66,text(280,281,'Right unit. Wrong quantity.',22,orange))+
    show(67,100,text(280,281,'Bandwidth saving still unknown',22,pine))
}

function tape(){
  const width=490,cut=8.387/21.08
  function wave(x,y,fraction,color){
    const end=x+width*fraction
    return series(140,i=>{
      const px=x+3.5*i
      if(px>end)return ''
      const h=2+Math.abs(Math.sin(i*.46))*(6+19*Math.abs(Math.sin(i*1.21)))
      return path('M'+px+' '+(y-h)+'v'+(h*2),color,2.4)
    })
  }
  const cursor=(y,end)=>move('x',[[3,35],[3+72*end,35+width*end]],
    path('M0 '+(y-32)+'v64',ink,2)+dot(0,y-32,4,orange))
  const number=(y,limit,color)=>series(limit,i=>show(3+i*3.6,i+1===limit?100:5.6+i*3.6,
    text(525,y,String(i+1),28,color,'end','mono')))
  return text(35,47,'Caption',22,ink,'start')+number(47,20,pine)+
    wave(35,89,1,pine)+cursor(89,1)+ticks(35,127,51,9.8,9)+
    text(35,174,'Audio',22,ink,'start')+number(174,9,orange)+
    wave(35,212,1,'#d3cbb9')+wave(35,212,cut,orange)+cursor(212,cut)+
    show(32,100,tag(375,213,206,'12.693 s lost',orange))+
    text(35,272,'0 s',18,muted,'start','mono')+text(525,272,'21.080 s',18,muted,'end','mono')
}

function relay(){
  const spool=wheel(116,135,46,2)+wheel(240,135,46,-2)
  const signal=series(15,i=>{
    const h=6+25*Math.abs(Math.cos(i*.79))
    return path(`M${413+i*6} ${135-h}v${h*2}`,mint,3)
  })
  return text(178,44,'Voice relay',23)+text(455,44,'Device',23)+
    rect(31,70,294,144,ink,12)+rect(38,77,280,130,pale,8)+
    path('M70 134L104 191H251L286 134',ink,3)+spool+rect(162,178,32,21,ink,3)+
    path('M325 135H396',ink,3)+rect(396,59,118,161,ink,15)+rect(402,68,106,135,pine,9)+
    rect(435,74,39,5,ink,3)+dot(455,211,4,brass)+
    show(0,28,text(455,146,'…',30,paper))+
    show(29,68,signal)+show(69,100,lamp(455,135,true))+
    show(6,29,move('x',[[6,325],[29,396]],dot(0,135,8,orange,ink)))+
    show(69,89,move('x',[[69,396],[89,325]],dot(0,135,8,mint,ink)))+
    show(0,28,text(280,266,'Audio sent',23))+
    show(29,68,text(280,266,'Scheduled on the device',23))+
    show(69,89,text(280,266,'Playback finished',23,pine))+
    show(90,100,text(280,266,'Confirmation received',23,pine))
}
export const measurements={
 challenge:['Ten questions with no answer',10,challenge],
 evidence:['Two different percentages',10,evidence],
 tape:['Caption and audio fall out of sync',12,tape],
 relay:['From the relay to the listener and back',10,relay]
}
