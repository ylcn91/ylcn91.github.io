// Coordinates are in a 560 × 300 print. Keyframe times are percentages of a
// single pass. The last value is also the still seen without JavaScript.
export const ink='#23332e', muted='#645f50', line='#a9a48e', paper='#fffaf0', brass='#dba64e',
  orange='#c0441c', pine='#166455', mint='#9ed6b6', pale='#e6deca'
export const series=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
export const rect=(x,y,w,h,fill=paper,r=0,stroke='none',attrs='')=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.6" ${attrs}/>`
export const dot=(x,y,r,fill=ink,stroke='none',sw=1.5)=>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
export const path=(d,stroke=ink,sw=2,extra='')=>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`
export const text=(x,y,str,size=21,color=ink,align='middle',font='sans')=>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${align}" class="plate-${font}">${str}</text>`
export function move(property,frames,body){
  const value=frames.at(-1)[1]
  const transform=property==='x'?`translate(${value} 0)`:property==='y'?`translate(0 ${value})`:`rotate(${value})`
  const initial=property==='opacity'?`opacity="${value}"`:`transform="${transform}"`
  return `<g data-track="${property} ${frames.flat().join(' ')}" ${initial}>${body}</g>`
}
export function show(start,end,body){
  const frames=start===0?[[0,1]]:[[start-1,0],[start,1]]
  if(end<100)frames.push([end,1],[end+1,0])
  return move('opacity',frames,body)
}
export const at=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`
export const ticks=(x,y,n,pitch,h,color=line)=>series(n,i=>path(`M${x+pitch*i} ${y}v${i%5?h*.52:h}`,color,1.2))
export function wheel(x,y,r,turns=1){
  const spokes=series(6,i=>`<g transform="rotate(${i*60})">${dot(0,-r*.61,r*.215,ink)}${dot(0,-r*.61,r*.145,muted)}</g>`)
  return at(x,y,dot(0,3,r,ink)+dot(0,0,r,brass,ink,2)+dot(0,0,r-4,paper,ink)+
    move('angle',[[0,0],[100,360*turns]],spokes+path('M0 -3V-'+(r-4),orange,3))+dot(0,0,r*.21,ink)+dot(0,0,r*.1,brass))
}
export function lamp(x,y,good){
  return dot(x,y,12,good?pine:orange,ink)+path(good?`M${x-6} ${y}l4 4 8 -9`:`M${x-4} ${y-4}l8 8m0 -8l-8 8`,paper,2.7)
}
export function tag(x,y,w,str,color=ink){
  return rect(x-w/2,y-18,w,36,color,3)+text(x,y+7,str,19,paper,'middle','mono')
}
