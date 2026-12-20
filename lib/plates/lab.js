import {ink,muted,pine,orange,paper,brass,line,series,path,dot,rect,text,move,show,at,wheel} from './ink.js'

const blue='#18354c', sea='#207c81', sun='#ffc857', coral='#e34d23', ice='#92dad3'
const navy='#14293f', sand='#efe0bd', rust='#9c331f'
const fill=(d,c,stroke='none',sw=1.5)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`
const ellipse=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`
const rotate=(angle,body)=>`<g transform="rotate(${angle})">${body}</g>`
const size=(scale,body)=>`<g transform="scale(${scale})">${body}</g>`
const mono=(x,y,str,c=ink,n=19,align='middle')=>text(x,y,str,n,c,align,'mono')
const heading=(str,c=ink)=>text(280,42,str,29,c,'middle','serif')
const cue=(start,end,str,c=ink)=>show(start,end,text(280,277,str,22,c))
const travel=(xs,ys,body)=>move('x',xs,move('y',ys,body))
const star=(x,y,r,c)=>at(x,y,size(r/10,fill('M0 -12Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12',c)))
const screw=(x,y)=>dot(x,y,4,brass,ink)+path('M'+(x-2)+' '+(y+2)+'l4 -4',ink,1)
const stripes=(x,y,w,h,c)=>series(Math.floor(w/8),i=>path('M'+(x+i*8)+' '+(y+h)+'l5 -'+h,c,1.4))

// I. The post office. A change in the order changes the verdict on two identical parcels.
function parcel(x,name,c){
  return at(x,165,fill('M-77 -42L-48 -65H76L47 -42Z',sand,ink)+fill('M47 -42L76 -65V17L47 41Z',c,ink)+
    rect(-77,-42,124,83,paper,1,ink)+path('M-15 40V-42L14 -65M-76 -4H47L75 -28',brass,9)+
    rect(-64,-23,99,39,c,2,ink)+mono(-14,4,name,paper,21)+stripes(-68,25,43,9,muted))
}
function stamp(x,y,word,color){
  return at(x,y,rotate(-17,dot(0,0,41,paper,color,3)+dot(0,0,34,'none',color)+
    series(12,i=>rotate(i*30,dot(0,-29,1.65,color)))+
    rect(-48,-15,96,30,paper,2,color)+mono(0,6,word,color,18)))
}
function scope(){
 return heading('One dispatch. Two addresses.')+
    ellipse(272,210,218,9,'#d5c6a6')+
    show(1,100,move('y',[[1,-30],[14,4],[17,0]],parcel(163,'STAGE',pine)))+
    show(14,100,move('y',[[14,-30],[27,4],[30,0]],parcel(408,'DEMO',rust)))+
    show(32,65,stamp(451,120,'DENIED',rust))+
    show(31,100,stamp(206,120,'OK',pine))+show(66,100,stamp(451,120,'OK',pine))+
    cue(0,30,'Both destinations appear in the log')+cue(31,65,'Only staging was authorised',rust)+
    cue(66,100,'Change the order to allow both',pine)
}
function approvals(){
 return heading('Sixteen records on one strip')+
   rect(18,66,524,156,ink,6)+rect(21,69,518,150,sand,4)+
   series(2,j=>series(28,i=>dot(36+i*18,81+j*125,4.6,ink)))+
   series(16,i=>{
     const x=71+i%8*60,y=i<8?116:172
     const pass=!!(i&2)&&(!(i&8)||!!(i&4))
     return dot(x,y,23,paper,line)+(i%2?
       show(4+i*2,48,dot(x,y,20,pine)+path(`M${x-10} ${y}l7 7 13 -15`,paper,4))+
       show(49,100,dot(x,y,20,pass?pine:rust)+path(pass?`M${x-10} ${y}l7 7 13 -15`:`M${x-7} ${y-7}l14 14m-14 0l14 -14`,paper,4)):
       path('M'+(x-9)+' '+y+'h18',muted,4))
   })+show(0,46,move('x',[[1,24],[42,532]],rect(-3,68,6,152,coral)))+
   cue(0,48,'8 reports match the journal',pine)+cue(49,100,'3 also pass scope and coverage',pine)
}
function plane(c){
 return fill('M-44 -21L41 -1L-18 8Z',paper,ink)+fill('M-18 8L41 -1L-15 20Z',c,ink)+
   fill('M-41 20L41 -1L-8 -4Z',c,ink)+path('M-41 20L-18 8',ink,1.4)
}
function attempts(){
 return rect(0,0,560,300,'#c2dfdd')+dot(382,126,68,'#ffe7ae')+heading('A retry overtakes the original')+
   fill('M0 253V212L75 198L120 217L283 188L383 220L518 195L560 211V253Z','#7fafa5')+
   fill('M0 253V228L103 218L258 242L426 207L560 231V253Z',pine)+
   rect(0,249,560,51,ink)+path('M442 63V242',ink,4)+
   series(9,i=>rect(442,67+i*18,12,9,paper)+rect(454,76+i*18,12,9,paper)+rect(454,67+i*18,12,9,ink)+rect(442,76+i*18,12,9,ink))+
   ['#1','#2'].map((name,j)=>{
    const y=j?179:104,c=j?rust:pine
    return path('M77 '+y+'H424',muted,1.5,'stroke-dasharray="6 6"')+mono(36,y+5,name,ink,22)+
     move('x',[[j?20:1,101],[j?52:77,491]],at(0,y,plane(j?coral:sea)))+
     show(j?53:78,100,rect(300,y-18,104,36,c,4)+mono(352,y+7,j?'FAIL':'PASS',paper,22))
   }).join('')+cue(0,52,'We need the result of attempt 2',paper)+cue(53,77,'Attempt 2 fails first',paper)+cue(78,100,'The late pass belongs to attempt 1',paper)
}

// II. Factory inspection cards.
function factory(){
 return rect(0,0,560,300,blue)+series(14,i=>path('M'+(i*44)+' 0V300','#23445a',1))+
   series(7,i=>path('M0 '+i*44+'H560','#23445a',1))+
   series(4,i=>screw(i%2?544:16,i<2?16:284))
}
function stages(){
 const stops=['Scope','Page','Heading','Schema','Contracts','Types']
 return factory()+heading('Where did it stop?',paper)+
   path('M86 96H464V117M464 164V194H275',ice,7)+path('M251 194H86',muted,3,'stroke-dasharray="5 7"')+
   series(6,i=>{
    const x=[86,275,464,464,275,86][i],y=i<3?96:194
    const end=i===5,fail=i===4
    return at(x,y,dot(0,0,25,blue,ice,3)+mono(0,7,'0'+(i+1),ice)+
      text(0,i<3?53:51,stops[i],19,paper)+
      (end?'':show(4+i*14,100,dot(0,0,24,fail?coral:ice)+
      path(fail?'M-9 -9l18 18m-18 0l18 -18':'M-11 0l8 8 14 -17',fail?paper:ink,4))))
   })+show(1,60,travel([[4,86],[32,464],[46,464],[60,275]],[[32,96],[46,194]],dot(0,0,8,sun,ink)))+
   cue(0,59,'Inject a grouped price',paper)+cue(60,100,'Contracts rejects it. Types never runs.',sun)
}
function duck(){
 return fill('M-36 -8Q-55 -9 -57 -3L-35 4Z',coral,ink)+
   fill('M-7 5 Q-1 -5 -7 -17A19 19 0 1 0 -36 6Q-48 42 0 40Q43 40 43 1L30 9Q13 2 -7 5Z',sun,ink,2)+
   dot(-28,-12,3,ink)+fill('M-42 -25L-39 -35L-6 -39L-7 -28Z',paper,ink)+path('M-41 -24L-7 -28',blue,5)+
   path('M-6 24q19 15 36 -5',brass,3)+mono(7,20,',,',ink,26)
}
function belt(){
 return factory()+heading('Same duck, two rejections',paper)+
   rect(32,172,496,49,paper,23,ink)+series(10,i=>wheel(63+i*48,196,18,2))+
   path('M281 170V84',ice,2,'stroke-dasharray="5 5"')+
   series(2,i=>show(i?49:0,i?100:48,
     move('x',[[i?49:0,81],[i?75:26,281]],at(0,130,duck()))+
     show(i?75:26,100,at(430,101,rotate(-6,rect(-99,-23,198,46,i?ice:coral,2)+mono(0,7,i?'TITLE_GROUPING':'OTHER',i?ink:paper,20))))))+
   cue(0,48,'Wrong reason · No proof',paper)+cue(49,100,'Expected error · Title check confirmed',sun)
}
function scores(){
 return factory()+heading('Eight cases at the gate',paper)+
   ['Exit code','Stages','Paired run'].map((key,j)=>{
     const n=[2,5,7][j],y=91+j*62
     return text(26,y+7,key,21,paper,'start')+series(8,i=>{
       const x=158+i*40
       return at(x,y,rect(-17,-21,34,42,ink,4,'#8ea0a9')+path('M-15 0H15',muted,1)+
         (i<n?show(j*24+i*2+3,100,move('y',[[j*24+i*2+3,-9],[j*24+i*2+7,0]],rect(-16,-20,32,40,ice,3)+
           path('M-8 0l6 6 10 -12',ink,3)+path('M-16 0H16','#44998d',1))):''))
     })+show(22+j*24,100,mono(500,y+8,n+'/8',sun,24))
   }).join('')+cue(0,100,'Correct verdicts per method',paper)
}

// III. A journey measured in observations.
function tree(x,y,h){
 return at(x,y,size(h/50,path('M0 0V-20',ink,4)+fill('M0 -50L-14 -24H-10L-19 -9H19L10 -24H14Z',pine)+
  fill('M0 -50L14 -24H10L19 -9H0Z',ink)))
}
function hills(){
 return rect(0,0,560,300,'#e9ebd8')+dot(432,100,57,'#ffaf47')+
  fill('M0 218V88L74 143L154 70L292 184L368 129L443 173L560 94V218Z','#98c6ba')+
  fill('M0 241V162L96 113L185 197L275 123L332 158L405 121L488 188L560 159V241Z','#509487')+
  fill('M0 254V208Q110 142 239 206T560 190V254Z','#23685a')+
  series(12,i=>tree(4+i*52,237,42+26*Math.cos(i*627)))+rect(0,245,560,55,ink)
}
function treadmill(){
 const orbit=series(6,i=>rotate(i*60,at(0,-84,dot(0,0,8,paper,ink,2))))
 return hills()+heading('Six calls, one fact')+
   at(280,147,ringTrack(84)+move('angle',[[0,0],[96,360]],orbit+
     at(0,-84,rect(-17,-10,34,20,coral,5,ink)+rect(-8,-8,15,16,paper,2)+dot(12,-6,3,sun)+dot(12,6,3,sun)))+
     dot(0,0,54,ink)+mono(0,-17,'CALL',ice,17)+
     series(6,i=>show(i*16,i===5?100:(i+1)*16-1,mono(0,26,'0'+(i+1),paper,42))))+
   cue(0,100,'The build still says “queued”',paper)
}
function ringTrack(r){
 return dot(0,0,r,'none',paper,29)+dot(0,0,r,'none',ink,23)+
   series(36,i=>rotate(i*10,path('M-3 -'+r+'h6',paper,1.4)))
}
function evidence(){
 return heading('What changes on each turn?')+
   ['Loop','Progress','Waiting'].map((name,r)=>{
     const y=92+r*56
     return text(28,y+8,name,21,ink,'start')+path('M149 '+y+'h377',ink,8)+
       series(6,i=>{
         const x=179+i*62
         const color=r===1||i===0?pine:r===0?rust:muted
         return at(x,y,rect(-24,-22,48,44,paper,3,ink)+
           show(4+i*12,100,move('y',[[4+i*12,-9],[10+i*12,0]],
            rect(-23,-21,46,42,color,3)+mono(0,9,r===2&&i?'·':r===1?String.fromCharCode(65+i):'A',paper,25)+
            path('M-23 0H23','#f7edc661',1))))
       })
   }).join('')+cue(0,100,'A letter is a fact. A dot is a wait.')
}
function late(){
 const train=rect(-47,-27,94,40,coral,5,ink)+rect(-44,-55,49,32,rust,3,ink)+
   rect(-48,-60,57,7,ink,2)+rect(-34,-50,28,20,ice,2,ink)+rect(24,-48,12,21,ink)+rect(19,-51,22,7,ink)+
   wheel(-25,10,16,2)+wheel(22,12,13,2)+mono(-20,-34,'B',ink,17)
 return hills()+heading('What if we stop at three?')+
   path('M0 203H560',ink,10)+path('M0 201H560',sand,2,'stroke-dasharray="9 9"')+
   series(5,i=>at(68+i*106,227,rect(-34,-18,68,33,ink,4)+mono(0,6,'T'+(i+1),paper,19)))+
   path('M280 199V88',ink,6)+dot(280,87,21,ink)+
   show(0,37,dot(280,87,13,ice))+show(38,58,dot(280,87,13,coral)+mono(279,94,'!',paper,18))+
   show(59,100,dot(280,87,13,ice))+
   move('x',[[0,74],[38,209],[46,218],[60,386],[100,490]],at(0,172,train))+
   cue(0,37,'A comes back again',paper)+cue(38,58,'Warning issued · B is still on its way',sun)+cue(59,100,'A new fact arrives on turn four',paper)
}

// IV. An illustrated star atlas. Two observation posts can share a chart.
function night(){
 return rect(0,0,560,300,navy)+series(89,i=>{
   const x=10+i*199%540,y=56+(i*127)%181
   return i%12?dot(x,y,.7+i%3*.26,'#8aacb6'):star(x,y,4,sand)
 })+path('M24 251H536','#46606c',1)
}
function telescope(x,y,s){
 return at(x,y,path('M-32 44L0 -4L32 44M0 -4V44',brass,5)+
   rotate(-s*31,rect(-40,-7,80,14,brass,3,ink)+rect(s===1?-10:-61,-13,71,26,sea,4,ink)+
    rect(s===1?48:-61,-17,14,34,brass,2,ink)+rect(s===1?-45:36,-11,10,22,brass,2,ink))+
   dot(0,4,9,sand,ink,3)+dot(0,4,3.8,ink))
}
function saturn(x,y,c){
 return at(x,y,rotate(-18,dot(0,0,35,c)+
   path('M-33 -8Q0 -1 33 -8M-29 -17Q0 -12 29 -17M-25 24Q0 29 25 24',navy,1.5)+
   path('M-35 -8C-114 2 -18 24 46 9Q91 -1 35 -8',sand,5)))
}
function copies(){
 return night()+heading('Two readers, one source',paper)+
   path('M99 193L280 91L461 193',ice,1.3,'stroke-dasharray="4 6"')+
   series(2,i=>travel([[15,280],[65,i?461:99]],[[15,91],[65,193]],star(0,0,7,sun)))+
   saturn(280,95,coral)+telescope(99,192,1)+telescope(461,192,-1)+
   show(64,100,mono(186,210,'A',sun,30)+mono(374,210,'A',sun,30))+
   cue(0,63,'Both look at the same source',paper)+cue(64,100,'One wrong reading, repeated twice',sun)
}
function split(){
 return night()+heading('Two independent readings',paper)+
   saturn(142,109,coral)+dot(418,108,37,ice)+dot(399,94,9,sea)+dot(428,121,13,sea)+dot(439,94,6,sea)+
   telescope(237,196,-1)+telescope(323,196,1)+
   travel([[12,142],[57,212]],[[12,109],[57,180]],star(0,0,7,sun))+
   travel([[12,418],[57,348]],[[12,109],[57,180]],star(0,0,7,paper))+
   show(58,100,at(280,115,dot(0,0,29,paper)+mono(0,12,'?',ink,36)))+
   cue(0,57,'A second source can disagree',paper)+cue(58,100,'Disagreement sends this case to review',sun)
}
function trade(){
 const bar=(y,label,n,c,start)=>{
   const end=284*n/777
   return text(24,y+7,label,20,paper,'start')+rect(163,y-14,284,28,'#2f4859',1)+
     series(Math.ceil(end/6),i=>show(start+i*.48,100,rect(163+i*6,y-14,Math.min(5,end-i*6),28,c)))+
     show(start+24,100,mono(532,y+8,n,c,24,'end'))
 }
 return night()+heading('The price of a second source',paper)+
   bar(93,'Copy errors',412,'#ff946d',1)+bar(147,'Pair errors',50,ice,28)+bar(201,'Withheld',777,sun,54)+
   cue(0,100,'4,000 trials · First source error 10%',paper)
}
export const lab={
 'job-scope':['Two parcels and a change of permission',10,scope],attempts:['A retry overtakes the original',10,attempts],approvals:['Sixteen records on a tape',10,approvals],
 stages:['Hook stage order',9,stages],rejection:['A failure for the wrong reason',10,belt],scores:['Three scoring rules',9,scores],
 treadmill:['A repeating worker',10,treadmill],facts:['Six turns of three workers',10,evidence],late:['A late observation',11,late],
 copies:['Two copies of an error',9,copies],sources:['Disagreement and abstention',9,split],trade:['Errors and withheld decisions',10,trade]
}
