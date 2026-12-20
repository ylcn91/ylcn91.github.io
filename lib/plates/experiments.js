import {ink,pine,paper,brass,orange,muted,line,rect,text,series,path,move,dot,at,show,wheel,tag} from './ink.js'

const navy='#172e45', cream='#f7ebce', aqua='#91d6c7', coral='#f87646', red='#af371f'
const title=(str,c=ink)=>text(280,42,str,28,c,'middle','serif')
const cue=(a,b,str,c=ink)=>show(a,b,text(280,276,str,21,c))
const mono=(x,y,str,c=ink,n=20)=>text(x,y,str,n,c,'middle','mono')
const fill=(d,c)=>`<path d="${d}" fill="${c}"/>`
const ellipse=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
const dark=rect(0,0,560,300,navy)
const badge=(name,c)=>rect(-53,-18,106,36,c,4)+mono(0,7,name,paper,19)
function horse(c){
  return fill('M-35 4Q-45 -5 -51 10L-48 -6Q-41 -12 -25 -8L-6 -7Q3 -7 9 -24L16 -34L26 -35L28 -42L36 -26L45 -18L38 -11L25 -17L17 1L27 15L37 19L35 24L20 20L9 9L3 23L-8 23L-5 17L-5 7L-23 8L-16 19L-18 24L-28 18L-34 10L-42 22L-49 21L-35 4Z',c)+
    path('M-22 -8V4H-6V-7',navy,4)+dot(27,-27,2.3,ink)+path('M11 -24Q4 -23 1 -12',ink,4)
}
function probe(){
  return title('Which rule did we test?')+
    [0,1].map(i=>at(149+i*260,140,rect(-109,-65,219,142,paper,6,ink)+rect(-108,-64,217,28,i?pine:navy,4)+
      series(3,n=>dot(-92+n*13,-50,3.4,cream))+mono(0,-3,i?'Canonical':'Title')+
      (i?mono(0,38,'noindex: true',red):mono(0,38,'12,500,000',red)))).join('')+
    move('x',[[0,149],[39,149],[61,409]],at(0,174,dot(0,0,85,'none',brass,5)+path('M61 61l30 30',ink,9)))+
    cue(0,44,'The title probe catches commas')+cue(45,100,'A different fault tests the second rule',pine)
}
function course(){
  const rows=[['Fixed',6,4],['Path',12,6],['Request',8,8]]
  return dark+show(0,48,title('Thursday · Correct verdicts',paper))+show(49,100,title('Friday · Faults found',paper))+
    rows.map(([name,a,b],i)=>{
      const y=88+i*65
      const x1=178+226*a/12,x2=178+226*b/11
      return (i<2?text(28,y+7,name,21,paper,'start'):show(0,48,text(28,y+7,name,21,paper,'start'))+show(49,100,text(28,y+7,'Map',21,paper,'start')))+
        path('M27 '+(y+28)+'H528','#a18658',2)+
        move('x',[[0,173],[30,x1],[48,x1],[52,173],[82,x2]],at(0,y,horse([brass,coral,aqua][i])))+
        show(30,48,mono(494,y+7,a+'/12',paper))+show(82,100,mono(494,y+7,b+'/11',paper))
    }).join('')+cue(0,48,'A single file per change',aqua)+cue(49,100,'Now check a known dependency',aqua)
}
function detour(){
  const nodes=['Route','Sitemap','Mobile']
  return title('Where a change can travel')+
    path('M114 143H448',line,3,'stroke-dasharray="5 8"')+
    series(3,i=>at(100+i*179,146,dot(0,0,60,cream,ink,2)+
      (i===0?path('M-25 0H20l-16 -16M20 0L4 16',pine,7):
       i===1?path('M0 -26V0H-29V22M0 0H29V22',pine,5)+dot(0,-22,9,pine)+dot(29,22,9,pine)+dot(-29,22,9,pine):
       rect(-20,-36,40,72,navy,6)+rect(-16,-29,32,48,paper,2)+dot(0,27,3,paper))+
      mono(0,87,nodes[i])))+
    move('x',[[5,100],[34,279],[60,279],[84,458]],at(0,72,fill('M-10 -11H10L0 3Z',red)))+
    show(84,100,at(458,146,path('M-10 -14L10 6M10 -14L-10 6',red,4)))+
    cue(0,58,'Two checks cover the known link')+cue(59,100,'The screen was outside both checks',red)
}
function evict(){
  return title('Eight calls on a loop')+
    rect(59,81,442,135,cream,60,ink)+rect(114,108,332,81,paper,37,ink)+
    wheel(107,149,47,2)+wheel(453,149,47,-2)+
    series(8,j=>at(182+j%4*66,j<4?94:203,rect(-23,-19,46,38,paper,3,line)+
      show(j*10+1,100,rect(-23,-19,46,38,j%2?red:pine,3)+mono(0,7,j%2?'B':'A',paper,22))))+
    mono(280,156,'A or B',navy,27)+cue(0,100,'One record fits at a time',red)
}
function room(){
  const row=(y,label,count,color)=>text(27,y+7,label,21,paper,'start')+
    series(5,j=>rect(154+j*73,y-28,65,56,'none',4,aqua))+
    show(7,100,rect(154,y-28,73*count-8,56,color,4)+mono(150+count*36.5,y+8,'A',navy,24))
  return dark+title('Five units to spend',paper)+row(102,'Full',4,brass)+row(195,'Short',2,aqua)+
    show(35,100,rect(300,167,138,56,coral,4)+mono(369,203,'B',navy,24))+
    show(35,100,path('M461 87l32 30m0 -30l-32 30',coral,6))+
    cue(0,34,'The first read takes four or two units',paper)+cue(35,100,'Only the short pair fits',aqua)
}
function third(){
 return title('The sixth job needs three facts')+
   series(6,j=>show(j===5?56:0,100,rect(49+j*78,96,70,94,cream,4,ink)+mono(84+j*78,219,String(j+1),muted)))+
   series(3,i=>move('x',i===2?[[0,467],[49,467],[69,396]]:[[0,84+i*156]],
      at(0,144,rect(-34,-30,145,60,[pine,navy,red][i],3)+mono(39,8,'ABC'[i],paper,24))))+
   show(0,55,rect(438,91,122,111,'#f0ebde')+at(489,144,badge('C ?',red)))+
   cue(0,55,'Five units · C would evict A',red)+cue(56,100,'Six units · All three fit',pine)
}
function crossing(){
 return dark+title('Read the file, then read the row',paper)+
   ['Build','Report'].map((name,i)=>{
    const y=i?192:105,split=i?350:228
    return text(23,y+7,name,21,paper,'start')+rect(120,y-26,split-120,52,aqua,3)+
      rect(split+3,y-26,520-split,52,coral,3)+mono((split+120)/2,y+7,i?'Old':'A')+mono((split+520)/2,y+7,i?'New':'B')
   }).join('')+
   move('x',[[3,132],[18,170],[76,452],[98,518]],path('M0 65V235',paper,2))+
   show(18,100,rect(123,75,98,60,'none',4,paper,'style="stroke-width:4"'))+
   show(76,100,rect(353,162,167,60,'none',4,paper,'style="stroke-width:4"'))+
   cue(0,75,'The build changes first',paper)+cue(76,100,'A and New never overlap',paper)
}
function counters(){
 return title('A second writer in the room')+
  at(108,139,badge('Writer',pine))+at(452,139,badge('Reader',navy))+
  path('M163 139H395',line,3,'stroke-dasharray="6 8"')+
  show(1,44,move('x',[[1,163],[44,267]],dot(0,139,8,red)))+
  rect(225,97,110,84,cream,4,ink)+ellipse(280,97,55,12,brass)+
  show(0,44,mono(280,148,'OLD'))+show(45,100,mono(280,148,'NEW',red))+
  mono(452,201,'+0',navy,24)+show(45,100,mono(108,201,'+1',pine,24))+
  cue(0,44,'One connection updates a row')+cue(45,100,'The other counter stays put',red)
}
function revision(){
 return title('The round trip')+path('M95 155Q280 -12 465 155',line,3)+
   series(3,j=>at(92+j*188,j===1?93:160,dot(0,0,39,paper,ink,2)+
     show(j*33,100,dot(0,0,35,j===1?red:pine)+mono(0,10,j===1?'B':'A',paper,30))+
     mono(0,68,['First','Change','Last'][j],ink)))+
   show(74,100,path('M150 169H410',pine,3,'stroke-dasharray="5 7"'))+
   cue(0,64,'A change can be temporary')+cue(65,100,'Equal endpoints hide the change',red)
}
export const experiments={
 probe:['Title or canonical',10,probe],course:['Two different test courses',13,course],detour:['A missed consumer',10,detour],
 evict:['Reading the same two files',10,evict],room:['Two ways to store the same facts',9,room],third:['The cost of a third fact',9,third],
 crossing:['An impossible pair of observations',11,crossing],counters:['A connection-local counter',10,counters],revision:['An edit followed by a revert',9,revision]
}
