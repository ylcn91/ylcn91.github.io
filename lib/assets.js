import { imageSizes } from './metadata.js'
import { outputDir } from './publication.js'
import {openSync} from 'fontkit'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import sharp from 'sharp'
const mark=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <title>91.</title>
  <rect width="32" height="32" rx="5" fill="#24241e"/>
  <g fill="#f8f6ef">
    <path fill-rule="evenodd" d="M8.6 6C4.6 6 2 8.8 2 13c0 4.1 2.4 6.4 5.8 6.4.9 0 1.7-.2 2.4-.6C9 21 7 22.2 4.6 22.6V26c6.3-.4 10.7-6.3 10.7-13.1C15.3 8.7 12.8 6 8.6 6Zm0 3.7c1.8 0 2.6 1.2 2.6 3.2s-1 3.2-2.6 3.2S6 14.9 6 13s.9-3.3 2.6-3.3Z"/>
    <path d="M16 10.2 20.4 6H23v20h-4V11.6l-3 2.6Z"/>
  </g>
  <path d="M25 21h5v5h-5z" fill="#e3491e"/>
</svg>`
import {load} from 'cheerio'
const dir=outputDir+'/media'
// Render local font outlines so CI and personal machines use the same type.
const sans=openSync('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2')
const heading=sans.getVariation({wght:650})
const mono=openSync('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2')
function outline(font,text,x,y,px,width) {
  const {glyphs,positions,advanceWidth}=font.layout(text)
  const scale=Math.min(px/font.unitsPerEm,width/advanceWidth)
  let cursor=0
  const paths=glyphs.map((glyph,i)=>{
    const {xOffset,yOffset,xAdvance}=positions[i]
    const path=`<path transform="translate(${cursor+xOffset} ${yOffset})" d="${glyph.path.toSVG()}"/>`
    cursor+=xAdvance
    return path
  })
  return `<g transform="translate(${x} ${y}) scale(${scale} ${-scale})">${paths.join('')}</g>`
}
function social(title,hasObject) {
  const rows=['']
  for(const word of title.split(' ')) {
    const candidate=(rows.at(-1)+' '+word).trim()
    if(rows.at(-1) && heading.layout(candidate).advanceWidth*60/heading.unitsPerEm>680)rows.push(word)
    else rows[rows.length-1]=candidate
  }
  const size=Math.min(64,310/rows.length)
  const lines=rows.map((s,i)=>outline(heading,s,70,318+(i-(rows.length-1)/2)*size*1.14,size,680)).join('')
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#f8f6ef"/>
    <g fill="#24241e">${lines}${outline(sans,'Yalçın Doksanbir',70,551,32,680)}</g>
    <g fill="#b63815">${outline(mono,'doksanbir.blog',70,85,26,680)}</g>
    <g transform="translate(818 205) scale(6)">${hasObject?'':mark.replace('viewBox','width="32" height="32" viewBox')}</g>
  </svg>`)
}
export async function makeAssets({results}){
  await mkdir(dir,{recursive:true})
  await writeFile(outputDir+'/favicon.svg',mark)
  await sharp('src/assets/workstation.webp').resize(720).webp({quality:84}).toFile(outputDir+'/assets/desk-720.webp')
  const covers = new Map([['alp','Alp']])
  const objects = JSON.parse(await readFile('src/_data/models.json','utf8'))
  for (const item of results.filter(i=>i.outputPath.endsWith('.html'))) {
    const $=load(item.content ?? await readFile(item.outputPath,'utf8'))
    const cover=$('meta[property="og:image"]').attr('content')
    if (cover && item.url!='/404.html') covers.set(cover.split('/').pop().slice(0,-4),$('meta[property="og:title"]').attr('content'))
  }
  for (const [slug,title] of covers) {
    const image=objects[slug]? 'models/'+objects[slug][0] : slug==='home'?'workstation':null
    const cover=sharp(social(title,!!image))
    if(objects[slug]){
      // Fit the entire illustration, including labels, into each frame.
      const source = sharp('src/assets/'+image+'.webp')
      await Promise.all(imageSizes.map(([w,h])=>source.clone()
        .resize(w,h,{fit:'contain',background:'#f8f6ef'})
        .webp({quality:88}).toFile(`${dir}/${slug}-${w}x${h}.webp`)))
    }
    if(image){
      const input=await sharp('src/assets/'+image+'.webp').resize({width:405}).png().toBuffer()
      cover.composite([{input,left:768,top:171,blend:'darken'}])
    }
    await cover.png({palette:true}).toFile(`${dir}/${slug}.png`)
  }
}

