import {ink,paper,muted,pale,pine,mint,orange,brass,line,rect,at,dot,path,text,tag,ticks,series,move,show,wheel,lamp} from './ink.js'

function branch(){
  const commit=(x,y,name,c)=>dot(x,y+4,24,ink)+dot(x,y,24,paper,c,3)+text(x,y+9,name,26,c,'middle','mono')
  const lead=(y,c)=>path('M95 144H169C226 144 211 '+y+' 273 '+y+'H446',c,5)
  return text(77,94,'Base',23)+lead(78,pine)+lead(214,orange)+
    commit(77,144,'A',ink)+commit(446,78,'B',pine)+commit(446,214,'C',orange)+
    text(333,55,'Shared branch',21,pine)+text(333,257,'Local commit',21,orange)+
    show(9,62,move('x',[[10,107],[24,169],[43,272],[61,418]],move('y',[[23,144],[43,78]],
      dot(0,0,12,brass,ink,2)+dot(0,0,4,ink))))+
    show(64,100,tag(370,145,268,'A → B   safe to move',pine))+
    show(70,100,path('M227 194l19 19m0 -19l-19 19',paper,11)+path('M227 194l19 19m0 -19l-19 19',orange,5))+
    show(0,60,tag(370,145,226,'Checking history'))
}
function monitor(x,name,content){
  return at(x,0,rect(-87,66,174,132,ink,12)+rect(-87,61,174,131,pale,12,ink)+
    rect(-76,72,152,89,ink,9)+dot(-64,177,4,pine)+series(6,i=>path('M'+(29+i*7)+' 172v8',muted,3))+
    rect(-63,197,126,12,muted,2,ink)+rect(-85,211,170,17,paper,4,ink)+
    series(17,i=>path('M'+(-74+i*9)+' 216v6',line,4))+text(0,44,name,23)+content)
}
function requests(){
  const packet=(name,color,y,frames)=>move('x',frames,tag(0,y,44,name,color))
  return path('M189 105H371M189 160H371',line,3)+
    path('M207 100l-9 5 9 5m0 45l-9 5 9 5',ink)+
    show(9,87,packet('A',orange,105,[[10,344],[23,297],[68,297],[87,216]]))+
    show(22,48,packet('B',pine,160,[[22,344],[48,216]]))+
    show(24,67,text(280,65,'Hold A',22,orange))+
    monitor(108,'Browser',text(0,108,'RESULT',18,mint,'middle','mono')+
      show(0,48,text(0,142,'…',28,paper))+show(49,87,text(0,143,'B',32,mint,'middle','mono'))+
      show(88,100,text(0,143,'A',32,'#ff9d68','middle','mono'))) +
    monitor(452,'API',text(0,110,'A   200',22,paper,'middle','mono')+text(0,143,'B   200',22,mint,'middle','mono'))+
    show(0,48,text(280,271,'Two requests leave in order',23))+
    show(49,87,text(280,271,'B arrives first',23,pine))+
    show(88,100,text(280,271,'The older reply replaces B',23,orange))
}
function slots(){
  const belt=rect(32,95,496,106,pale,50,ink)+rect(39,102,482,92,ink,46)+
    series(9,i=>wheel(77+i*51,148,19,2))
  const card=(id,x,y,c)=>at(x,y,rect(-31,-23,62,52,ink,5)+rect(-31,-28,62,52,c,5,ink)+
    text(0,7,id,26,paper,'middle','mono')+path('M-21 -18h42',paper,1))
  return text(114,52,'Queue',25)+show(0,41,text(373,52,'Two slots',25))+show(61,100,text(373,52,'Two slots',25))+belt+
    series(2,i=>rect(266+i*126,78,103,140,paper,7,ink)+
      text(317+i*126,110,i?'B':'A',21,muted,'middle','mono')+ticks(277+i*126,198,11,8,9))+
    show(0,59,move('y',[[42,0],[59,-124]],card('01',317,153,pine)))+
    card('02',443,153,pine)+
    move('x',[[63,0],[85,122]],card('03',195,153,orange)+card('04',102,153,muted)+show(76,100,card('05',9,153,muted)))+
    show(0,28,text(280,265,'18 workers waiting',24))+
    show(29,60,text(280,265,'01 finished. Its machine is retiring.',22,orange))+
    show(61,84,text(280,265,'Slot A is free',24,pine))+
    show(85,100,text(280,265,'03 starts once. 02 keeps running.',22,pine))
}
function receipts(){
  const check=series(20,i=>{
    const x=66+i%5*46,y=91+Math.floor(i/5)*43
    return dot(x,y,13,pale,line)+ (i===19?
      show(39,67,lamp(x,y,false))+show(68,100,lamp(x,y,true)):show(3+i*1.8,100,lamp(x,y,true)))
  })
  return text(158,42,'Output checks',24)+rect(33,61,250,188,paper,5,ink)+check+
    path('M283 156H365',ink,4)+dot(321,156,8,brass,ink)+
    at(321,156,move('angle',[[66,0],[76,90]],path('M0 -37V37',ink,10)+path('M0 -37V37',brass,6)))+
    rect(362,99,165,117,ink,8)+rect(371,108,147,99,pale,4)+
    text(445,42,'Integration',24)+text(445,151,'HTTP',22,ink,'middle','mono')+
    show(0,38,text(445,188,'···',26))+show(39,67,text(445,190,'503',34,orange,'middle','mono'))+
    show(68,100,text(445,190,'200',34,pine,'middle','mono'))+
    show(0,38,text(280,281,'Verifying each URL',22))+
    show(39,67,text(280,281,'19 of 20 verified. Wait.',22,orange))+
    show(68,100,text(280,281,'20 of 20 verified. Release the result.',22,pine))
}
function watch(){
  const phases=[['Open',pine],['No data',orange],['Open',pine],['Merged',pine]]
  return path('M50 139H512',line,3)+
    phases.map(([name,color],i)=>{
      const x=76+i*136
      return text(x,67,name,22,color)+dot(x,139,19,paper,ink)+
        show(5+i*22,100,i===1?text(x,148,'?',26,orange):lamp(x,139,true))+
        path('M'+x+' 166v17',line,2)
    }).join('')+
    move('x',[[5,76],[17,76],[27,212],[39,212],[49,348],[61,348],[71,484]],
      path('M-9 97L0 107L9 97Z',ink,3,'style="fill:#dba64e"'))+
    text(282,214,'Last verified value',21,muted)+
    show(0,70,tag(280,251,144,'OPEN',pine))+show(71,100,tag(280,251,226,'MERGED · STOP',pine))
}
function volume(){
  const row=(y,label,percent,color,from)=>{
    const end=percent*4.8
    return text(39,y-23,label,23,ink,'start')+text(521,y-23,percent+'%',26,color,'end','mono')+
      rect(40,y,480,38,paper,2,ink)+
      `<clipPath id="bar-${from}"><rect x="40" y="${y}" width="480" height="38"/></clipPath>
       <g clip-path="url(#bar-${from})">`+
      move('x',[[from,-480],[from+25,end-480]],rect(40,y,480,38,color))+'</g>'+
      ticks(40,y+40,51,9.6,9)
  }
  return row(76,'All scheduled runs',77,orange,2)+row(198,'Without the busiest one',2,pine,47)+
    text(280,281,'Share skipped · Rounded',19,muted,'middle','mono')
}
export const systems={
  branch:['Two histories from one commit',9,branch],
  requests:['Two replies in reverse order',10,requests],
  slots:['Two workers share a queue',9,slots],
  receipts:['The last check holds the integration',10,receipts],
  watch:['A watch keeps its last verified value',11,watch],
  volume:['How one schedule changes the skip rate',9,volume]
}
