import {leadership} from './leadership.js'
import {experiments} from './experiments.js'
import {lab} from './lab.js'
import {series,rect,path,line} from './ink.js'
import {systems} from './systems.js'
import {measurements} from './measurements.js'

const plates={...leadership,...systems,...measurements,...lab,...experiments}
const register=series(4,i=>path(`M${i%2?535:13} ${i<2?18:282}h12m-6 -6v12`,line,1))
function drawing(id,caption){
  const plate=plates[id]
  if(!plate)throw new Error('Unknown illustration '+id)
  const [title,seconds,draw]=plate
  const pattern='grid-'+id
  return `<figure id="figure-${id}" class="plate" data-plate="${id}" data-seconds="${seconds}">
    <svg class="engraving" viewBox="0 0 560 300" role="img" aria-label="${title}" aria-describedby="${id}-caption">
    <defs><pattern id="${pattern}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r=".86" fill="#bcaf93" opacity=".5"/></pattern></defs>
    ${rect(0,0,560,300,'url(#'+pattern+')')}${register}${draw()}</svg>
    <figcaption id="${id}-caption">${caption}</figcaption></figure>`
}
// The source caption stays in Atom. The animated illustration is page-only.
export function illustrate(content){
  return content.replace(/<figure data-plate="([a-z-]+)"><figcaption>(.*?)<\/figcaption><\/figure>/g,
    (_,id,caption)=>drawing(id,caption))
}
